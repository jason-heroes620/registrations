<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    protected $model = Event::class;

    public function definition(): array
    {
        $name = fake()->unique()->words(3, true);
        $startAt = now()->addDays(7);

        return [
            'name' => Str::title($name),
            'slug' => Str::slug($name).'-'.fake()->unique()->numberBetween(100, 999),
            'description' => fake()->paragraph(),
            'start_at' => $startAt,
            'end_at' => (clone $startAt)->addHours(4),
            'status' => Event::STATUS_ACTIVE,
            'price' => fake()->randomFloat(2, 0, 150),
            'image_path' => null,
        ];
    }

    public function inactive(): static
    {
        return $this->state(fn () => ['status' => Event::STATUS_INACTIVE]);
    }
}
