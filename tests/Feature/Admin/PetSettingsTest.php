<?php

namespace Tests\Feature\Admin;

use App\Models\Pet;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PetSettingsTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_crud_pets(): void
    {
        $admin = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.pets.store'), ['name' => 'Hamster', 'is_active' => true])
            ->assertRedirect();

        $pet = Pet::where('name', 'Hamster')->firstOrFail();

        $this->actingAs($admin)
            ->get(route('admin.settings.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Settings/Index')
                ->has('pets.data', 1)
                ->where('pets.data.0.name', 'Hamster')
            );

        $this->actingAs($admin)
            ->put(route('admin.pets.update', $pet), ['name' => 'Guinea Pig', 'is_active' => false])
            ->assertRedirect();

        $this->assertDatabaseHas('pets', [
            'id' => $pet->id,
            'name' => 'Guinea Pig',
            'is_active' => false,
        ]);

        $this->actingAs($admin)
            ->delete(route('admin.pets.destroy', $pet))
            ->assertRedirect();

        $this->assertDatabaseMissing('pets', ['id' => $pet->id]);
    }
}
