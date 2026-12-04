<?php

namespace Tests\Feature\Admin;

use App\Models\Event;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class EventManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_list_search_filter_and_sort_events(): void
    {
        $admin = User::factory()->create();
        Event::factory()->create(['name' => 'Alpha Run', 'slug' => 'alpha-run', 'status' => Event::STATUS_ACTIVE]);
        Event::factory()->create(['name' => 'Beta Walk', 'slug' => 'beta-walk', 'status' => Event::STATUS_INACTIVE]);

        $response = $this->actingAs($admin)->get(route('admin.events.index', [
            'search' => 'Alpha',
            'status' => 'active',
        ]));

        $response->assertOk()->assertInertia(fn (Assert $page) => $page
            ->component('Admin/Events/Index')
            ->has('events.data', 1)
            ->where('events.data.0.slug', 'alpha-run')
        );
    }

    public function test_admin_can_create_update_and_delete_event_with_image(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create();

        $image = UploadedFile::fake()->image('poster.jpg', 800, 600);

        $createResponse = $this->actingAs($admin)->post(route('admin.events.store'), [
            'name' => 'Pet Gala 2026',
            'slug' => '',
            'description' => 'Fun gathering',
            'start_at' => '2026-12-10 09:00:00',
            'end_at' => '2026-12-10 17:00:00',
            'status' => Event::STATUS_ACTIVE,
            'price' => '45.50',
            'image' => $image,
        ]);

        $createResponse->assertRedirect();

        $event = Event::where('slug', 'pet-gala-2026')->firstOrFail();
        $this->assertNotNull($event->image_path);
        Storage::disk('public')->assertExists($event->image_path);
        $oldImagePath = $event->image_path;

        $updateResponse = $this->actingAs($admin)->put(route('admin.events.update', $event), [
            'name' => 'Pet Gala Updated',
            'slug' => 'pet-gala-updated',
            'description' => 'Updated description',
            'start_at' => '2026-12-11 09:00:00',
            'end_at' => '2026-12-11 18:00:00',
            'status' => Event::STATUS_INACTIVE,
            'price' => '60.00',
            'remove_image' => true,
        ]);

        $updateResponse->assertRedirect();
        $event->refresh();
        $this->assertSame('pet-gala-updated', $event->slug);
        $this->assertNull($event->image_path);
        Storage::disk('public')->assertMissing($oldImagePath);

        $deleteResponse = $this->actingAs($admin)->delete(route('admin.events.destroy', $event));
        $deleteResponse->assertRedirect();
        $this->assertDatabaseMissing('events', ['id' => $event->id]);
    }
}
