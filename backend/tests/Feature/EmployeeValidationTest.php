<?php

namespace Tests\Feature;

use App\Models\Jabatan;
use App\Models\Unit;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class EmployeeValidationTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_create_pppk_without_tanggal_cpns()
    {
        $this->withoutMiddleware();
        $jabatan = Jabatan::create(['nama' => 'Staff IT']);
        $unit = Unit::create(['nama' => 'IT Dept']);

        $response = $this->postJson('/api/employees', [
            'nip' => '1234567890',
            'nama' => 'John Doe',
            'jenis_kelamin' => 'Laki-laki',
            'jabatan_id' => $jabatan->id,
            'unit_id' => $unit->id,
            'status_pegawai' => 'PPPK',
            'tmt_pppk' => '2024-01-01',
            'lama_kontrak' => 5,
        ]);

        $response->assertStatus(201);
        $this->assertDatabaseHas('employees', [
            'nip' => '1234567890',
            'status_pegawai' => 'PPPK',
            'tanggal_cpns' => null
        ]);
    }

    public function test_requires_tanggal_cpns_for_pns()
    {
        $this->withoutMiddleware();
        $jabatan = Jabatan::create(['nama' => 'Staff IT']);
        $unit = Unit::create(['nama' => 'IT Dept']);

        $response = $this->postJson('/api/employees', [
            'nip' => '1234567891',
            'nama' => 'Jane Doe',
            'jenis_kelamin' => 'Perempuan',
            'jabatan_id' => $jabatan->id,
            'unit_id' => $unit->id,
            'status_pegawai' => 'PNS',
            'golongan' => 'III/a',
            'gaji_pokok' => 5000000,
            // tanggal_cpns missing
        ]);

        $response->assertStatus(422);
        $response->assertJsonValidationErrors(['tanggal_cpns']);
    }
}
