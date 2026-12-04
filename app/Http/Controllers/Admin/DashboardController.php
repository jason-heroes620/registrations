<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Event;
use App\Models\EventRegistration;
use Inertia\Inertia;
use Inertia\Response;

class DashboardController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('Dashboard', [
            'stats' => [
                'active_events' => Event::active()->count(),
                'total_registrations' => EventRegistration::count(),
                'paid_registrations' => EventRegistration::paid()->count(),
            ],
        ]);
    }
}
