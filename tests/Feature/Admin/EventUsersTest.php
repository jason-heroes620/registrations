<?php

namespace Tests\Feature\Admin;

use App\Models\Event;
use App\Models\EventRegistration;
use App\Models\Order;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventUsersTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_filter_event_users_and_see_order_link(): void
    {
        $admin = User::factory()->create();
        $eventOne = Event::factory()->create(['name' => 'Event One']);
        $eventTwo = Event::factory()->create(['name' => 'Event Two']);

        $regOne = EventRegistration::create([
            'event_id' => $eventOne->id,
            'name' => 'Charlie',
            'email' => 'charlie@example.com',
            'contact_no' => '0111222333',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
        ]);

        $orderOne = Order::create([
            'order_no' => 'ORDER00001',
            'event_registration_id' => $regOne->id,
            'event_id' => $eventOne->id,
            'description' => 'Registration for Event One',
            'sub_total' => 50,
            'discount_price' => 0,
            'charges_total' => 0,
            'total_price' => 50,
            'is_paid' => true,
            'is_active' => true,
        ]);

        EventRegistration::create([
            'event_id' => $eventTwo->id,
            'name' => 'Dana',
            'email' => 'dana@example.com',
            'contact_no' => '0199887766',
            'has_pet' => false,
            'payment_status' => EventRegistration::PAYMENT_STATUS_PAID,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.event-users.index', ['event_id' => $eventOne->id]))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/EventUsers/Index')
                ->has('registrations.data', 1)
                ->where('registrations.data.0.email', 'charlie@example.com')
                ->where('registrations.data.0.order_no', $orderOne->order_no)
                ->where('registrations.data.0.order_url', route('admin.orders.show', $orderOne->id))
            );
    }

    public function test_guest_cannot_access_admin_event_users_page(): void
    {
        $this->get(route('admin.event-users.index'))
            ->assertRedirect(route('login'));
    }
}
