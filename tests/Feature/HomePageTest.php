<?php

namespace Tests\Feature;

use App\Models\Event;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class HomePageTest extends TestCase
{
    use RefreshDatabase;

    public function test_landing_page_lists_upcoming_events(): void
    {
        Event::factory()->create([
            'slug' => 'pet-carnival',
            'start_at' => now()->addWeek(),
            'end_at' => now()->addWeek()->addHours(3),
            'status' => Event::STATUS_ACTIVE,
            'location_name' => 'Taman Botani Perdana',
        ]);

        Event::factory()->inactive()->create([
            'slug' => 'closed-fest',
            'start_at' => now()->addWeek(),
            'end_at' => now()->addWeek()->addHours(3),
        ]);

        $this->get('/')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Home')
                ->has('upcomingEvents', 1)
                ->where('upcomingEvents.0.slug', 'pet-carnival')
                ->where('upcomingEvents.0.location_name', 'Taman Botani Perdana')
                ->missing('pastEvents')
            );
    }
}
