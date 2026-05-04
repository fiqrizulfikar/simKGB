<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\PromotionHistory;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Carbon\Carbon;

class PromotionProcessTest extends TestCase
{
    use RefreshDatabase;

    public function test_can_process_gaji_promotion()
    {
        $user = User::factory()->create(['role' => 'admin']);

        // Create employee who is due for salary raise (2 years ago)
        $employee = Employee::factory()->create([
            'status_pegawai' => 'PNS',
            'golongan' => 'III/a',
            'gaji_pokok' => 3000000,
            'tmt_pangkat' => Carbon::now()->subYears(2)->format('Y-m-d'),
            'tmt_gaji_terakhir' => Carbon::now()->subYears(2)->format('Y-m-d'),
        ]);

        $response = $this->actingAs($user)->postJson("/api/promotions/process/{$employee->id}");

        $response->assertStatus(200)
            ->assertJson(['message' => 'Kenaikan gaji berkala berhasil diproses']);

        $this->assertDatabaseHas('employees', [
            'id' => $employee->id,
            'tmt_gaji_terakhir' => Carbon::now()->startOfDay()->toDateTimeString(),
        ]);

        $this->assertDatabaseHas('promotion_histories', [
            'employee_id' => $employee->id,
            'jenis_kenaikan' => 'Kenaikan Gaji Berkala',
            'status' => 'confirmed',
        ]);
    }
}
