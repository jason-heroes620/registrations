<?php

namespace Tests\Feature\Admin;

use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_dashboard_displays_event_and_registration_stats(): void
    {
        $admin = User::factory()->create();
        $activeEvent = Event::factory()->create(['status' => Event::STATUS_ACTIVE]);
        Event::factory()->inactive()->create();

        EventRegistration::create([
            'event_id' => $activeEvent->id,
            'name' => 'Alice',
            'email' => 'alice@example.com',
            'contact_no' => '0123456789',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
            'payment_receipt_path' => 'receipts/1/a.jpg',
        ]);

        EventRegistration::create([
            'event_id' => $activeEvent->id,
            'name' => 'Bob',
            'email' => 'bob@example.com',
            'contact_no' => '0198765432',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PENDING,
            'payment_receipt_path' => 'receipts/1/b.jpg',
        ]);

        $response = $this->actingAs($admin)->get('/dashboard');

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Dashboard')
            ->where('stats.active_events', 1)
            ->where('stats.total_registrations', 2)
            ->where('stats.paid_registrations', 1)
        );
    }
}
