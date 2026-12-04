<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\TestEmailRequest;
use App\Mail\NewRegistrationAdminMail;
use App\Mail\PaymentConfirmedMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Mail;
use Inertia\Inertia;
use Inertia\Response;

class TestEmailController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Admin/TestEmails/Index');
    }

    public function send(TestEmailRequest $request): RedirectResponse
    {
        $email = (string) $request->string('email');
        $type = (string) $request->string('mail_type');

        [$event, $registration] = $this->sampleData($email, $type);

        $mailable = match ($type) {
            'new_registration' => new NewRegistrationAdminMail($registration, $event),
            'registration_received' => new RegistrationReceivedMail($registration, $event),
            'payment_confirmed' => new PaymentConfirmedMail($registration, $event),
        };

        Mail::to($email)->send($mailable);

        return back()->with('success', "Test email sent to {$email}.");
    }

    /**
     * Build throwaway in-memory models so the email templates can be previewed
     * without touching real events or registrations.
     *
     * @return array{0: Event, 1: EventRegistration}
     */
    private function sampleData(string $email, string $type): array
    {
        $event = new Event([
            'name' => 'BonBon Sample Event',
            'slug' => 'bonbon-sample-event',
            'description' => 'A sample event used for testing email templates.',
            'start_at' => now()->addDays(14),
            'end_at' => now()->addDays(14)->addHours(3),
            'status' => Event::STATUS_ACTIVE,
            'price' => 50,
        ]);

        $registration = new EventRegistration([
            'name' => 'Sample Attendee',
            'email' => $email,
            'contact_no' => '0123456789',
            'has_pet' => true,
            'pet_name' => 'Coco',
            'pet_age' => '2 years',
            'payment_status' => $type === 'payment_confirmed'
                ? EventRegistration::PAYMENT_STATUS_PAID
                : EventRegistration::PAYMENT_STATUS_PENDING,
        ]);
        $registration->created_at = now();

        return [$event, $registration];
    }
}
