<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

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
            ->with(['event:id,name,slug', 'pet:id,name', 'latestOrder:id,event_registration_id,order_no,total_price,is_paid'])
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
                'search' => $search,
                'sort' => $sort,
                'direction' => $direction,
                'per_page' => $perPage,
            ],
        ]);
    }
}
