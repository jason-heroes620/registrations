<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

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

        $eventId = $this->resolveEventId($request);
        $paymentStatus = $this->resolvePaymentStatus($request);
        $search = trim((string) $request->input('search', ''));
        [$sort, $direction] = $this->resolveSort($request);
        $perPage = min(max((int) $request->input('per_page', 10), 5), 50);

        $registrations = $this->filteredQuery($request)
            ->with([
                'event:id,name,slug',
                'pet:id,name',
                'latestOrder:id,event_registration_id,order_no,total_price,is_paid',
            ])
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
                'order_id' => $registration->latestOrder?->id,
                'order_no' => $registration->latestOrder?->order_no,
                'order_total' => $registration->latestOrder?->total_price,
                'order_url' => $registration->latestOrder
                    ? route('admin.orders.show', $registration->latestOrder->id)
                    : null,
                'created_at' => $registration->created_at?->toISOString(),
            ]);

        return Inertia::render('Admin/EventUsers/Index', [
            'events' => $events,
            'registrations' => $registrations,
            'filters' => [
                'event_id' => $eventId ? (string) $eventId : 'all',
                'payment_status' => $paymentStatus ?? 'all',
                'search' => $search,
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
            ],
        ]);
    }

    /**
     * Stream the filtered registrations as a CSV download.
     */
    public function export(Request $request): StreamedResponse
    {
        [$sort, $direction] = $this->resolveSort($request);

        $registrations = $this->filteredQuery($request)
            ->with(['event:id,name', 'pet:id,name', 'latestOrder:id,event_registration_id,order_no,total_price'])
            ->orderBy($sort, $direction)
            ->get();

        $filename = 'event-users-'.now()->format('Ymd-His').'.csv';

        return response()->streamDownload(function () use ($registrations) {
            $handle = fopen('php://output', 'w');

            // UTF-8 BOM so Excel opens the file with the correct encoding.
            fwrite($handle, "\xEF\xBB\xBF");

            fputcsv($handle, [
                'Name',
                'Email',
                'Contact',
                'Event',
                'Pet',
                'Pet Name',
                'Payment Status',
                'Order No',
                'Order Total',
                'Registered At',
            ]);

            foreach ($registrations as $registration) {
                fputcsv($handle, [
                    $registration->name,
                    $registration->email,
                    $registration->contact_no,
                    $registration->event?->name ?? '',
                    $registration->has_pet ? ($registration->pet?->name ?? 'Pet') : '',
                    $registration->pet_name ?? '',
                    $registration->payment_status,
                    $registration->latestOrder?->order_no ?? '',
                    $registration->latestOrder?->total_price ?? '',
                    $registration->created_at?->toDateTimeString() ?? '',
                ]);
            }

            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv']);
    }

    /**
     * Base query shared by the listing and the CSV export.
     */
    private function filteredQuery(Request $request): Builder
    {
        $eventId = $this->resolveEventId($request);
        $paymentStatus = $this->resolvePaymentStatus($request);
        $search = trim((string) $request->input('search', ''));

        return EventRegistration::query()
            ->when($eventId !== null, fn ($query) => $query->where('event_id', $eventId))
            ->when($paymentStatus !== null, fn ($query) => $query->where('payment_status', $paymentStatus))
            ->when($search !== '', function ($query) use ($search) {
                $query->where(function ($sub) use ($search) {
                    $sub->where('name', 'like', "%{$search}%")
                        ->orWhere('email', 'like', "%{$search}%")
                        ->orWhere('contact_no', 'like', "%{$search}%")
                        ->orWhere('pet_name', 'like', "%{$search}%");
                });
            });
    }

    private function resolveEventId(Request $request): ?int
    {
        return $request->filled('event_id') && $request->input('event_id') !== 'all'
            ? (int) $request->input('event_id')
            : null;
    }

    private function resolvePaymentStatus(Request $request): ?string
    {
        $status = $request->input('payment_status');

        return in_array($status, [
            EventRegistration::PAYMENT_STATUS_PAID,
            EventRegistration::PAYMENT_STATUS_PENDING,
        ], true)
            ? $status
            : null;
    }

    /**
     * @return array{0: string, 1: string}
     */
    private function resolveSort(Request $request): array
    {
        $sort = in_array($request->input('sort'), self::SORTABLE_COLUMNS, true)
            ? (string) $request->input('sort')
            : 'created_at';

        $direction = $request->input('direction') === 'asc' ? 'asc' : 'desc';

        return [$sort, $direction];
    }
}
