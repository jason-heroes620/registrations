<?php

namespace App\Http\Controllers\Guest;

use App\Http\Controllers\Controller;
use App\Http\Requests\Guest\StoreEventRegistrationRequest;
use App\Mail\NewRegistrationAdminMail;
use App\Mail\RegistrationReceivedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\Pet;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Str;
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
            $isPaid = EventRegistration::query()
                ->select('payment_status', 'id')
                ->where('event_id', $event->id)
                ->where('email', $validated['email'])
                ->orWhere('contact_no', $validated['contact_no'])
                ->first();

            if ($isPaid->payment_status === 'paid') {
                return back()
                    ->withErrors(['duplicate' => 'You have already registered.']);
            }

            return redirect()
            ->route('events.thank-you', [
                'event' => $event->slug,
                'registration' => $isPaid->id,
            ])
            ->with('registered_id', $isPaid->id);
        }

        $isFree = (float) $event->price <= 0;

        try {
            $registration = DB::transaction(function () use ($event, $validated, $isFree) {
                $registration = EventRegistration::create([
                    'event_id' => $event->id,
                    'name' => $validated['name'],
                    'email' => $validated['email'],
                    'contact_no' => $validated['contact_no'],
                    'has_pet' => $validated['has_pet'],
                    'pet_id' => $validated['pet_id'],
                    'pet_name' => $validated['pet_name'],
                    'pet_age' => $validated['pet_age'] ?? null,
                    'payment_status' => $isFree
                        ? EventRegistration::PAYMENT_STATUS_PAID
                        : EventRegistration::PAYMENT_STATUS_PENDING,
                ]);

                Order::create([
                    'order_no' => $this->generateOrderNo(),
                    'event_registration_id' => $registration->id,
                    'event_id' => $event->id,
                    'description' => 'Registration for '.$event->name,
                    'sub_total' => $event->price,
                    'discount_price' => 0,
                    'charges_total' => 0,
                    'total_price' => $event->price,
                    'is_paid' => $isFree,
                    'is_active' => true,
                ]);

                return $registration;
            });
        } catch (QueryException $exception) {
            if ($this->isUniqueConstraintViolation($exception)) {
                return back()
                    ->withErrors(['duplicate' => 'You have already registered.'])
                    ->withInput($request->except('payment_receipt'));
            }

            throw $exception;
        }

        $this->queueRegistrationNotifications($registration, $event);

        return redirect()
            ->route('events.thank-you', [
                'event' => $event->slug,
                'registration' => $registration->id,
            ])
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
        $order = null;

        $registeredId = $request->integer('registration') ?: $request->session()->get('registered_id');

        if ($registeredId) {
            $record = EventRegistration::query()
                ->with(['pet:id,name', 'latestOrder'])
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
                    'pet_age' => $record->pet_age,
                    'payment_status' => $record->payment_status,
                ];

                $latestOrder = $record->latestOrder;

                if ($latestOrder) {
                    $order = [
                        'order_no' => $latestOrder->order_no,
                        'total_price' => $latestOrder->total_price,
                        'is_paid' => $latestOrder->is_paid,
                        'pay_url' => route('payments.pay', $record->id),
                    ];
                }
            }
        }

        return Inertia::render('Guest/Events/ThankYou', [
            'event' => $this->serializeEvent($event),
            'registration' => $registration,
            'order' => $order,
        ]);
    }

    private function generateOrderNo(): string
    {
        do {
            $orderNo = Str::upper(Str::random(10));
        } while (Order::query()->where('order_no', $orderNo)->exists());

        return $orderNo;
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
