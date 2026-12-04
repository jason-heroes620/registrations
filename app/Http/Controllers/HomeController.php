<?php

namespace App\Http\Controllers;

use App\Models\Event;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Inertia\Response;

class HomeController extends Controller
{
    /**
     * Display the public landing page with upcoming events.
     */
    public function index(Request $request): Response
    {
        $upcomingEvents = Event::query()
            ->active()
            ->where('end_at', '>=', now())
            ->orderBy('start_at')
            ->get()
            ->map(fn (Event $event) => $this->serializeEvent($event));

        return Inertia::render('Home', [
            'canLogin' => Route::has('login'),
            'canRegister' => Route::has('register'),
            'upcomingEvents' => $upcomingEvents,
        ]);
    }

    /**
     * Shape an event for the public landing page payload.
     */
    private function serializeEvent(Event $event): array
    {
        return [
            'id' => $event->id,
            'code' => $event->code,
            'name' => $event->name,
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
}
