<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Mail\PaymentConfirmedMail;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class EventUserController extends Controller
{
    private const SORTABLE_COLUMNS = [
        'name',
        'email',
        'contact_no',
        'payment_status',
        'created_at',
    ];

    public function index(Request $request): Response
    {
        $events = Event::query()
            ->orderByDesc('start_at')
            ->get(['id', 'name', 'slug', 'status']);

        $eventId = $request->filled('event_id') && $request->input('event_id') !== 'all'
            ? (int) $request->input('event_id')
            : null;
        $search = trim((string) $request->input('search', ''));
        $sort = in_array($request->input('sort'), self::SORTABLE_COLUMNS, true)
            ? (string) $request->input('sort')
            : 'created_at';
        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';
        $perPage = min(max((int) $request->input('per_page', 10), 5), 50);

        $registrations = EventRegistration::query()
            ->with(['event:id,name,slug', 'pet:id,name'])
            ->when($eventId !== null, fn ($query) => $query->where('event_id', $eventId))
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('contact_no', 'like', "%{$search}%")
                        ->orWhere('pet_name', 'like', "%{$search}%");
                });
            })
            ->orderBy($sort, $direction)
            ->paginate($perPage)
            ->withQueryString()
            ->through(fn (EventRegistration $registration) => [
                'id' => $registration->id,
                'event_id' => $registration->event_id,
                'event' => $registration->event,
                'name' => $registration->name,
                'email' => $registration->email,
                'contact_no' => $registration->contact_no,
                'has_pet' => $registration->has_pet,
                'pet' => $registration->pet,
                'pet_name' => $registration->pet_name,
                'payment_status' => $registration->payment_status,
                'payment_receipt_original_name' => $registration->payment_receipt_original_name,
                'payment_receipt_mime' => $registration->payment_receipt_mime,
                'receipt_url' => route('admin.registrations.receipt', $registration),
                'created_at' => $registration->created_at?->toISOString(),
            ]);

        return Inertia::render('Admin/EventUsers/Index', [
            'events' => $events,
            'registrations' => $registrations,
            'filters' => [
                'event_id' => $eventId ? (string) $eventId : 'all',
                'search' => $search,
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
            ],
        ]);
    }

    public function verifyPayment(EventRegistration $registration): RedirectResponse
    {
        $registration->update([
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
        ]);

        $registration->loadMissing('event');

        Mail::to($registration->email)
            ->later(now()->addMinute(), new PaymentConfirmedMail($registration, $registration->event));

        return back()->with('success', 'Payment verified. A confirmation email has been queued.');
    }

    public function receipt(EventRegistration $registration): BinaryFileResponse
    {
        $disk = Storage::disk('local');

        if (! $registration->payment_receipt_path || ! $disk->exists($registration->payment_receipt_path)) {
            abort(404, 'Payment receipt not found.');
        }

        $path = $disk->path($registration->payment_receipt_path);
        $mime = $registration->payment_receipt_mime ?: $disk->mimeType($registration->payment_receipt_path) ?: 'application/octet-stream';
        $filename = $registration->payment_receipt_original_name ?: basename($registration->payment_receipt_path);

        return response()->file($path, [
            'Content-Type' => $mime,
            'Content-Disposition' => 'inline; filename="'.addslashes($filename).'"',
        ]);
    }
}
