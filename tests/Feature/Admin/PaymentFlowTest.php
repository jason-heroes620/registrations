<?php

namespace Tests\Feature\Admin;

use App\Mail\PaymentConfirmedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\Payment;
use App\Models\User;
use App\Services\Ipay88Service;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PaymentFlowTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();

        config([
            'services.ipay88.host_url' => 'http://localhost',
            'services.ipay88.merchant_code' => 'M45081',
            'services.ipay88.merchant_key' => 'ZdQSLC3U9z',
            'services.ipay88.currency' => 'MYR',
        ]);
    }

    private function makeOrder(array $overrides = []): Order
    {
        $event = Event::factory()->create(['price' => 50, 'status' => Event::STATUS_ACTIVE]);
        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Customer',
            'email' => 'customer@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
        ]);

        return Order::create(array_merge([
            'order_no' => 'ABC1234567',
            'event_registration_id' => $registration->id,
            'event_id' => $event->id,
            'description' => 'Registration for '.$event->name,
            'sub_total' => 50,
            'discount_price' => 0,
            'charges_total' => 0,
            'total_price' => 50,
            'is_paid' => false,
            'is_active' => true,
        ], $overrides));
    }

    private function signedPayload(Order $order, string $status): array
    {
        $service = app(Ipay88Service::class);
        $amount = number_format((float) $order->total_price, 2, '.', '');
        $currency = $service->currency();

        return [
            'MerchantCode' => $service->merchantCode(),
            'RefNo' => $order->order_no,
            'Amount' => $amount,
            'Currency' => $currency,
            'Status' => $status,
            'Signature' => $service->signature($order->order_no, $amount, $currency),
            'TranDate' => now()->format('Ymd His'),
            'TransId' => 'TEST123',
            'S_bankname' => 'TEST BANK',
        ];
    }

    public function test_admin_can_view_orders_index_and_detail(): void
    {
        $admin = User::factory()->create();
        $order = $this->makeOrder();

        $this->actingAs($admin)
            ->get(route('admin.orders.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Index')
                ->has('orders.data', 1)
                ->where('orders.data.0.order_no', $order->order_no)
                ->where('orders.data.0.customer_name', 'Customer')
            );

        $this->actingAs($admin)
            ->get(route('admin.orders.show', $order))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Orders/Show')
                ->where('order.order_no', $order->order_no)
                ->where('registration.email', 'customer@example.com')
            );
    }

    public function test_admin_can_view_payments_index(): void
    {
        $admin = User::factory()->create();
        $order = $this->makeOrder();

        $this->actingAs($admin)
            ->get(route('admin.payments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Payments/Index')
                ->has('payments.data', 0)
            );

        Payment::create([
            'order_id' => $order->id,
            'order_no' => $order->order_no,
            'transaction_id' => 'TX1',
            'payment_amount' => 50,
            'payment_date' => now(),
            'payment_method' => 'iPay88',
            'payment_status' => true,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.payments.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('payments.data', 1)
                ->where('payments.data.0.transaction_id', 'TX1')
                ->where('payments.data.0.payment_status', true)
            );
    }

    public function test_webhook_success_marks_order_paid_and_records_payment(): void
    {
        Mail::fake();
        $order = $this->makeOrder();

        $response = $this->post(route('ipay88.backend'), $this->signedPayload($order, '1'));

        $response->assertOk();
        $this->assertSame('RECEIVEOK', $response->getContent());

        $this->assertTrue($order->fresh()->is_paid);
        $this->assertSame(
            EventRegistration::PAYMENT_STATUS_PAID,
            $order->registration->fresh()->payment_status,
        );

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'transaction_id' => 'TEST123',
            'payment_status' => true,
        ]);

        Mail::assertQueued(PaymentConfirmedMail::class, function (PaymentConfirmedMail $mail) use ($order) {
            return $mail->hasTo('customer@example.com')
                && $mail->registration->is($order->registration);
        });
    }

    public function test_webhook_failure_records_failed_payment_without_confirming(): void
    {
        Mail::fake();
        $order = $this->makeOrder();

        $response = $this->post(route('ipay88.backend'), $this->signedPayload($order, '0'));

        $response->assertOk();
        $this->assertSame('RECEIVEOK', $response->getContent());

        $this->assertFalse($order->fresh()->is_paid);
        $this->assertSame(
            EventRegistration::PAYMENT_STATUS_PENDING,
            $order->registration->fresh()->payment_status,
        );

        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'payment_status' => false,
        ]);

        Mail::assertNothingQueued();
    }

    public function test_webhook_rejects_invalid_signature(): void
    {
        $order = $this->makeOrder();

        $payload = $this->signedPayload($order, '1');
        $payload['Signature'] = str_repeat('a', 128);

        $response = $this->post(route('ipay88.backend'), $payload);

        $response->assertStatus(400);
        $this->assertSame('INVALID', $response->getContent());
        $this->assertFalse($order->fresh()->is_paid);
        $this->assertDatabaseCount('payments', 0);
    }

    public function test_payment_simulator_success_marks_order_paid(): void
    {
        Mail::fake();
        $admin = User::factory()->create();
        $order = $this->makeOrder();

        $this->actingAs($admin)
            ->get(route('admin.payment-simulator.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/PaymentSimulator/Index')
                ->where('configured', true)
                ->has('orders', 1)
            );

        $this->actingAs($admin)
            ->post(route('admin.payment-simulator.run'), [
                'order_no' => $order->order_no,
                'outcome' => 'success',
            ])
            ->assertRedirect();

        $this->assertTrue($order->fresh()->is_paid);
        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'payment_status' => true,
        ]);
    }

    public function test_payment_simulator_failure_records_failed_payment(): void
    {
        Mail::fake();
        $admin = User::factory()->create();
        $order = $this->makeOrder();

        $this->actingAs($admin)
            ->post(route('admin.payment-simulator.run'), [
                'order_no' => $order->order_no,
                'outcome' => 'failure',
            ])
            ->assertRedirect();

        $this->assertFalse($order->fresh()->is_paid);
        $this->assertDatabaseHas('payments', [
            'order_id' => $order->id,
            'payment_status' => false,
        ]);
    }

    public function test_guest_pay_returns_ipay88_redirect_form(): void
    {
        $order = $this->makeOrder();

        $response = $this->get(route('payments.pay', $order->event_registration_id));

        $response->assertOk()->assertSee('MerchantCode');
        $response->assertSee($order->order_no);
    }

    public function test_payment_simulator_requires_authentication(): void
    {
        $this->get(route('admin.payment-simulator.index'))->assertRedirect(route('login'));
    }
}
