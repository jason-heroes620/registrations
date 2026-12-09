<?php

namespace Tests\Feature\Guest;

use App\Mail\NewRegistrationAdminMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\Pet;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Mail;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventRegistrationTest extends TestCase
{
    use RefreshDatabase;

    public function test_guest_can_view_active_event_and_inactive_event_returns_404(): void
    {
        $activeEvent = Event::factory()->create(['slug' => 'summer-fest', 'status' => Event::STATUS_ACTIVE]);
        $inactiveEvent = Event::factory()->inactive()->create(['slug' => 'hidden-fest']);

        Pet::factory()->create(['name' => 'Dog', 'is_active' => true]);
        Pet::factory()->create(['name' => 'Archived Pet', 'is_active' => false]);

        $this->get(route('events.show', $activeEvent->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Events/Show')
                ->where('event.slug', 'summer-fest')
                ->has('pets', 1)
                ->where('pets.0.name', 'Dog')
            );

        $this->get(route('events.show', $inactiveEvent->slug))
            ->assertNotFound();
    }

    public function test_guest_registration_creates_pending_order_and_redirects_to_thank_you(): void
    {
        Mail::fake();
        $event = Event::factory()->create(['slug' => 'carnival', 'price' => 50]);
        $pet = Pet::factory()->create(['name' => 'Cat', 'is_active' => true]);

        $response = $this->post(route('events.register', $event->slug), [
            'name' => 'John Doe',
            'email' => 'JOHN@example.com',
            'contact_no' => '012-345 6789',
            'has_pet' => true,
            'pet_id' => $pet->id,
            'pet_name' => 'Mochi',
        ]);

        $registration = EventRegistration::where('event_id', $event->id)->firstOrFail();

        $response->assertRedirectContains(route('events.thank-you', $event->slug));
        $this->assertSame('john@example.com', $registration->email);
        $this->assertSame('0123456789', $registration->contact_no);
        $this->assertSame(EventRegistration::PAYMENT_STATUS_PENDING, $registration->payment_status);
        $this->assertSame('Mochi', $registration->pet_name);

        $order = Order::where('event_registration_id', $registration->id)->firstOrFail();
        $this->assertFalse($order->is_paid);
        $this->assertTrue($order->is_active);
        $this->assertEquals(50, $order->total_price);

        Mail::assertQueued(NewRegistrationAdminMail::class, function (NewRegistrationAdminMail $mail) use ($registration) {
            return $mail->hasTo('admin@bonbon.com.my')
                && $mail->hasTo('felicia.n@bonbon.com.my')
                && $mail->registration->is($registration);
        });

        Mail::assertQueued(RegistrationReceivedMail::class, function (RegistrationReceivedMail $mail) use ($registration) {
            return $mail->hasTo('john@example.com')
                && $mail->registration->is($registration);
        });

        $this->get(route('events.thank-you', ['event' => $event->slug, 'registration' => $registration->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Events/ThankYou')
                ->where('event.slug', 'carnival')
                ->where('order.order_no', $order->order_no)
                ->where('order.is_paid', false)
            );
    }

    public function test_free_event_registration_is_marked_paid_without_payment(): void
    {
        Mail::fake();
        $event = Event::factory()->create(['slug' => 'free-fest', 'price' => 0]);

        $this->post(route('events.register', $event->slug), [
            'name' => 'Free User',
            'email' => 'free@example.com',
            'contact_no' => '0121112222',
            'has_pet' => false,
        ]);

        $registration = EventRegistration::where('event_id', $event->id)->firstOrFail();
        $this->assertSame(EventRegistration::PAYMENT_STATUS_PAID, $registration->payment_status);

        $order = Order::where('event_registration_id', $registration->id)->firstOrFail();
        $this->assertTrue($order->is_paid);
    }

    public function test_duplicate_email_or_contact_is_rejected_with_exact_message(): void
    {
        $event = Event::factory()->create(['slug' => 'duplicate-test', 'price' => 20]);
        $otherEvent = Event::factory()->create(['slug' => 'other-event', 'price' => 20]);

        EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Existing User',
            'email' => 'existing@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
        ]);

        // Duplicate by email
        $emailDupResponse = $this->from(route('events.show', $event->slug))
            ->post(route('events.register', $event->slug), [
                'name' => 'Another Name',
                'email' => 'EXISTING@example.com',
                'contact_no' => '0199999999',
                'has_pet' => false,
            ]);

        $emailDupResponse
            ->assertRedirect(route('events.show', $event->slug))
            ->assertSessionHasErrors(['duplicate' => 'You have already registered.']);

        // Duplicate by normalized contact no
        $contactDupResponse = $this->from(route('events.show', $event->slug))
            ->post(route('events.register', $event->slug), [
                'name' => 'Another Name',
                'email' => 'new@example.com',
                'contact_no' => '012-345 6789',
                'has_pet' => false,
            ]);

        $contactDupResponse
            ->assertRedirect(route('events.show', $event->slug))
            ->assertSessionHasErrors(['duplicate' => 'You have already registered.']);

        // Same user can still register for a different event
        $otherEventResponse = $this->post(route('events.register', $otherEvent->slug), [
            'name' => 'Existing User',
            'email' => 'existing@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
        ]);

        $otherEventResponse->assertRedirectContains(route('events.thank-you', $otherEvent->slug));
    }

    public function test_pet_selection_requires_pet_name(): void
    {
        $event = Event::factory()->create(['slug' => 'pet-validation']);
        $pet = Pet::factory()->create(['name' => 'Dog', 'is_active' => true]);

        $response = $this->from(route('events.show', $event->slug))
            ->post(route('events.register', $event->slug), [
                'name' => 'Pet Owner',
                'email' => 'owner@example.com',
                'contact_no' => '0128887777',
                'has_pet' => true,
                'pet_id' => $pet->id,
                'pet_name' => '',
            ]);

        $response->assertSessionHasErrors(['pet_name']);
    }

    public function test_thank_you_renders_error_when_registration_does_not_belong_to_event(): void
    {
        $event = Event::factory()->create(['slug' => 'event-a', 'price' => 20]);
        $otherEvent = Event::factory()->create(['slug' => 'event-b', 'price' => 20]);

        $registration = EventRegistration::create([
            'event_id' => $otherEvent->id,
            'name' => 'Someone',
            'email' => 'someone@example.com',
            'contact_no' => '0120001111',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
        ]);

        $this->get(route('events.thank-you', [
            'event' => $event->slug,
            'registration' => $registration->id,
        ]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Events/Error')
            );
    }

    public function test_thank_you_renders_error_without_a_registration(): void
    {
        $event = Event::factory()->create(['slug' => 'event-c', 'price' => 20]);

        $this->get(route('events.thank-you', $event->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Events/Error')
            );
    }
}
