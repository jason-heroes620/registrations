<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Http\Requests\Guest\StoreEventRegistrationRequest;
use App\Mail\NewRegistrationAdminMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Pet;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;

class EventRegistrationController extends Controller
{
    public function show(Event $event): Response
    {
        abort_unless($event->status === Event::STATUS_ACTIVE, 404);

        $pets = Pet::active()
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('Guest/Events/Show', [
            'event' => $this->serializeEvent($event),
            'pets' => $pets,
        ]);
    }

    public function store(StoreEventRegistrationRequest $request, Event $event): RedirectResponse
    {
        abort_unless($event->status === Event::STATUS_ACTIVE, 404);

        $validated = $request->validated();

        $duplicateExists = EventRegistration::query()
            ->where('event_id', $event->id)
            ->where(function ($query) use ($validated) {
                $query->where('email', $validated['email'])
                    ->orWhere('contact_no', $validated['contact_no']);
            })
            ->exists();

        if ($duplicateExists) {
            return back()
                ->withErrors(['duplicate' => 'You have already registered.'])
                ->withInput($request->except('payment_receipt'));
        }

        $receiptFile = $request->file('payment_receipt');
        $receiptPath = $receiptFile->store("receipts/{$event->id}", 'local');

        try {
            $registration = DB::transaction(fn () => EventRegistration::create([
                'event_id' => $event->id,
                'name' => $validated['name'],
                'email' => $validated['email'],
                'contact_no' => $validated['contact_no'],
                'has_pet' => $validated['has_pet'],
                'pet_id' => $validated['pet_id'],
                'pet_name' => $validated['pet_name'],
                'pet_age' => $validated['pet_age'] ?? null,
                'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
                'payment_receipt_path' => $receiptPath,
                'payment_receipt_original_name' => $receiptFile->getClientOriginalName(),
                'payment_receipt_mime' => $receiptFile->getClientMimeType(),
            ]));
        } catch (QueryException $exception) {
            Storage::disk('local')->delete($receiptPath);

            if ($this->isUniqueConstraintViolation($exception)) {
                return back()
                    ->withErrors(['duplicate' => 'You have already registered.'])
                    ->withInput($request->except('payment_receipt'));
            }

            throw $exception;
        }

        $this->queueRegistrationNotifications($registration, $event);

        return redirect()
            ->route('events.thank-you', $event->slug)
            ->with('registered_id', $registration->id);
    }

    /**
     * Queue the admin and guest notification emails one minute after registration.
     */
    private function queueRegistrationNotifications(EventRegistration $registration, Event $event): void
    {
        $registration->loadMissing('pet');

        $recipients = config('registration.admin_recipients');

        Mail::to((array) $recipients)
            ->later(now()->addMinute(), new NewRegistrationAdminMail($registration, $event));

        Mail::to($registration->email)
            ->later(now()->addMinute(), new RegistrationReceivedMail($registration, $event));
    }

    public function thankYou(Request $request, Event $event): Response
    {
        abort_unless($event->status === Event::STATUS_ACTIVE, 404);

        $registration = null;
        $registeredId = $request->session()->get('registered_id');

        if ($registeredId) {
            $record = EventRegistration::query()
                ->with('pet:id,name')
                ->where('event_id', $event->id)
                ->find($registeredId);

            if ($record) {
                $registration = [
                    'id' => $record->id,
                    'name' => $record->name,
                    'email' => $record->email,
                    'contact_no' => $record->contact_no,
                    'has_pet' => $record->has_pet,
                    'pet_type' => $record->pet?->name,
                    'pet_name' => $record->pet_name,
                    'payment_status' => $record->payment_status,
                ];
            }
        }

        return Inertia::render('Guest/Events/ThankYou', [
            'event' => $this->serializeEvent($event),
            'registration' => $registration,
        ]);
    }

    private function serializeEvent(Event $event): array
    {
        return [
            'id' => $event->id,
            'name' => $event->name,
            'code' => $event->code,
            'slug' => $event->slug,
            'description' => $event->description,
            'start_at' => $event->start_at?->toISOString(),
            'end_at' => $event->end_at?->toISOString(),
            'status' => $event->status,
            'price' => $event->price,
            'image_url' => $event->image_url,
            'location_name' => $event->location_name,
            'location_url' => $event->location_url,
        ];
    }

    private function isUniqueConstraintViolation(QueryException $exception): bool
    {
        $sqlState = $exception->errorInfo[0] ?? null;

        return in_array($sqlState, ['23000', '23505'], true);
    }
}
