<?php

namespace Database\Seeders;

use App\Models\Pet;
use Illuminate\Database\Seeder;

class PetSeeder extends Seeder
{
    /**
     * Seed default pet types for the registration dropdown.
     */
    public function run(): void
    {
        $pets = ['Dog', 'Cat', 'Rabbit', 'Bird', 'Other'];

        foreach ($pets as $name) {
            Pet::firstOrCreate(
                ['name' => $name],
                ['is_active' => true],
            );
        }
    }
}
