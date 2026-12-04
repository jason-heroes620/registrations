<?php

namespace Tests\Feature\Admin;

use App\Mail\PaymentConfirmedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventUsersTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_event_users_and_view_receipt(): void
    {
        Storage::fake('local');
        $admin = User::factory()->create();
        $eventOne = Event::factory()->create(['name' => 'Event One']);
        $eventTwo = Event::factory()->create(['name' => 'Event Two']);

        $receiptPath = UploadedFile::fake()
            ->create('receipt.pdf', 100, 'application/pdf')
            ->store("receipts/{$eventOne->id}", 'local');

        $regOne = EventRegistration::create([
            'event_id' => $eventOne->id,
            'name' => 'Charlie',
            'email' => 'charlie@example.com',
            'contact_no' => '0111222333',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
            'payment_receipt_path' => $receiptPath,
            'payment_receipt_original_name' => 'receipt.pdf',
            'payment_receipt_mime' => 'application/pdf',
        ]);

        EventRegistration::create([
            'event_id' => $eventTwo->id,
            'name' => 'Dana',
            'email' => 'dana@example.com',
            'contact_no' => '0199887766',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
            'payment_receipt_path' => 'receipts/2/other.jpg',
        ]);

        $this->actingAs($admin)
            ->get(route('admin.event-users.index', ['event_id' => $eventOne->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/EventUsers/Index')
                ->has('registrations.data', 1)
                ->where('registrations.data.0.email', 'charlie@example.com')
            );

        $this->actingAs($admin)
            ->get(route('admin.registrations.receipt', $regOne))
            ->assertOk();
    }

    public function test_guest_cannot_access_admin_receipt_endpoint(): void
    {
        $event = Event::factory()->create();
        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Eve',
            'email' => 'eve@example.com',
            'contact_no' => '0122334455',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
            'payment_receipt_path' => 'receipts/1/eve.jpg',
        ]);

        $this->get(route('admin.registrations.receipt', $registration))
            ->assertRedirect(route('login'));
    }

    public function test_admin_can_verify_payment_and_guest_is_notified(): void
    {
        Mail::fake();
        Storage::fake('local');
        $admin = User::factory()->create();
        $event = Event::factory()->create();

        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Frank',
            'email' => 'frank@example.com',
            'contact_no' => '0127778888',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
            'payment_receipt_path' => 'receipts/1/frank.jpg',
        ]);

        $this->actingAs($admin)
            ->patch(route('admin.registrations.verify-payment', $registration))
            ->assertRedirect();

        $this->assertSame(
            EventRegistration::PAYMENT_STATUS_PAID,
            $registration->fresh()->payment_status,
        );

        Mail::assertQueued(PaymentConfirmedMail::class, function (PaymentConfirmedMail $mail) use ($registration) {
            return $mail->hasTo('frank@example.com')
                && $mail->registration->is($registration);
        });
    }

    public function test_guest_cannot_verify_payment(): void
    {
        $event = Event::factory()->create();
        $registration = EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Gina',
            'email' => 'gina@example.com',
            'contact_no' => '0129990000',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
            'payment_receipt_path' => 'receipts/1/gina.jpg',
        ]);

        $this->patch(route('admin.registrations.verify-payment', $registration))
            ->assertRedirect(route('login'));

        $this->assertSame(
            EventRegistration::PAYMENT_STATUS_PENDING,
            $registration->fresh()->payment_status,
        );
    }
}
