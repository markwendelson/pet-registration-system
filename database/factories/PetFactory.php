<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Pet>
 */
class PetFactory extends Factory
{

    public function modelName(): string
    {
        return \App\Models\Pet::class;
    }

    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $genders = ['male', 'female', 'unknown'];
        $species = $this->faker->randomElement(['Dog','Cat','Bird','Rabbit','Other']);
        return [
            'name' => $this->faker->firstName,
            'species' => $species,
            'breed' => $this->faker->optional()->word,
            'age' => $this->faker->numberBetween(0, 20),
            'gender' => $this->faker->randomElement($genders),
            'owner_name' => $this->faker->name,
            'owner_contact' => $this->faker->phoneNumber,
            'vaccinated' => $this->faker->boolean(60),
            'vaccination_date' => $this->faker->optional()->date(),
            'notes' => $this->faker->optional()->sentence(),
        ];
    }
}
