<?php

namespace Tests\Feature\Guest;

use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PaymentReturnTest extends TestCase
{
    use RefreshDatabase;

    private function makeOrder(string $orderNo): Order
    {
        $event = Event::factory()->create(['name' => 'Gala Night', 'price' => 88]);
        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Customer',
            'email' => 'customer@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
        ]);

        return Order::create([
            'order_no' => $orderNo,
            'event_registration_id' => $registration->id,
            'event_id' => $event->id,
            'description' => 'Registration for '.$event->name,
            'sub_total' => 88,
            'discount_price' => 0,
            'charges_total' => 0,
            'total_price' => 88,
            'is_paid' => false,
            'is_active' => true,
        ]);
    }

    public function test_status_one_renders_success_with_order_details(): void
    {
        $this->makeOrder('REF123');

        $this->get(route('payments.return', ['refNo' => 'REF123', 'status' => '1']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Payments/Return')
                ->where('refNo', 'REF123')
                ->where('status', '1')
                ->where('success', true)
                ->has('order')
                ->where('order.event_name', 'Gala Night')
            );
    }

    public function test_non_success_status_renders_failure_without_order(): void
    {
        $this->get(route('payments.return', ['refNo' => 'UNKNOWN', 'status' => '0']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Payments/Return')
                ->where('refNo', 'UNKNOWN')
                ->where('status', '0')
                ->where('success', false)
                ->where('order', null)
            );
    }
}
