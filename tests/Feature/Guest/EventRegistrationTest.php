<?php

namespace Tests\Feature\Guest;

use App\Mail\NewRegistrationAdminMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Pet;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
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

    public function test_guest_registration_marks_pending_queues_notifications_and_redirects_to_thank_you(): void
    {
        Mail::fake();
        Storage::fake('local');
        $event = Event::factory()->create(['slug' => 'carnival']);
        $pet = Pet::factory()->create(['name' => 'Cat', 'is_active' => true]);

        $receipt = UploadedFile::fake()->image('slip.png', 400, 400);

        $response = $this->post(route('events.register', $event->slug), [
            'name' => 'John Doe',
            'email' => 'JOHN@example.com',
            'contact_no' => '012-345 6789',
            'has_pet' => true,
            'pet_id' => $pet->id,
            'pet_name' => 'Mochi',
            'payment_receipt' => $receipt,
        ]);

        $response->assertRedirect(route('events.thank-you', $event->slug));

        $registration = EventRegistration::where('event_id', $event->id)->firstOrFail();
        $this->assertSame('john@example.com', $registration->email);
        $this->assertSame('0123456789', $registration->contact_no);
        $this->assertSame(EventRegistration::PAYMENT_STATUS_PENDING, $registration->payment_status);
        $this->assertSame('Mochi', $registration->pet_name);
        Storage::disk('local')->assertExists($registration->payment_receipt_path);

        Mail::assertQueued(NewRegistrationAdminMail::class, function (NewRegistrationAdminMail $mail) use ($registration) {
            return $mail->hasTo('admin@bonbon.com.my')
                && $mail->hasTo('felicia.n@bonbon.com.my')
                && $mail->registration->is($registration);
        });

        Mail::assertQueued(RegistrationReceivedMail::class, function (RegistrationReceivedMail $mail) use ($registration) {
            return $mail->hasTo('john@example.com')
                && $mail->registration->is($registration);
        });

        $this->get(route('events.thank-you', $event->slug))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Guest/Events/ThankYou')
                ->where('event.slug', 'carnival')
            );
    }

    public function test_duplicate_email_or_contact_is_rejected_with_exact_message(): void
    {
        Storage::fake('local');
        $event = Event::factory()->create(['slug' => 'duplicate-test']);
        $otherEvent = Event::factory()->create(['slug' => 'other-event']);

        EventRegistration::create([
            'event_id' => $event->id,
            'name' => 'Existing User',
            'email' => 'existing@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
            'payment_receipt_path' => 'receipts/1/old.jpg',
        ]);

        // Duplicate by email
        $emailDupResponse = $this->from(route('events.show', $event->slug))
            ->post(route('events.register', $event->slug), [
                'name' => 'Another Name',
                'email' => 'EXISTING@example.com',
                'contact_no' => '0199999999',
                'has_pet' => false,
                'payment_receipt' => UploadedFile::fake()->create('r1.pdf', 50, 'application/pdf'),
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
                'payment_receipt' => UploadedFile::fake()->image('r2.jpg'),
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
            'payment_receipt' => UploadedFile::fake()->image('r3.jpg'),
        ]);

        $otherEventResponse->assertRedirect(route('events.thank-you', $otherEvent->slug));
    }

    public function test_pet_selection_requires_pet_name(): void
    {
        Storage::fake('local');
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
                'payment_receipt' => UploadedFile::fake()->image('r.jpg'),
            ]);

        $response->assertSessionHasErrors(['pet_name']);
    }
}
