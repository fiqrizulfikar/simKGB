<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

class EmployeeFactory extends Factory
{
    public function definition(): array
    {
        return [
            'nip' => $this->faker->unique()->numerify('##################'),
            'nama' => $this->faker->name(),
            'jabatan_id' => \App\Models\Jabatan::factory(),
            'unit_id' => \App\Models\Unit::factory(),
            'golongan' => 'III/a',
            'gaji_pokok' => 3000000,
            'tanggal_cpns' => $this->faker->date(),
            'status_pegawai' => 'PNS',
            'jenis_kelamin' => $this->faker->randomElement(['Laki-laki', 'Perempuan']),
        ];
    }
}
