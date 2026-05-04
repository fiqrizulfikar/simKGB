<?php

namespace Tests\Feature;

use App\Models\Employee;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;
use Carbon\Carbon;

class SalaryNotificationTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;

    protected function setUp(): void
    {
        parent::setUp();
        $this->admin = User::factory()->create(['role' => 'admin']);
    }

    public function test_pangkat_and_jabatan_only_for_pns()
    {
        // Create a PPPK employee who would be 'due' for promotion if they were PNS
        Employee::factory()->create([
            'status_pegawai' => 'PPPK',
            'tanggal_cpns' => Carbon::now()->subYears(4)->format('Y-m-d'),
        ]);

        $responsePangkat = $this->actingAs($this->admin)->getJson('/api/promotions/pangkat?status=due');
        $responsePangkat->assertStatus(200)->assertJsonCount(0);

        $responseJabatan = $this->actingAs($this->admin)->getJson('/api/promotions/jabatan?status=due');
        $responseJabatan->assertStatus(200)->assertJsonCount(0);
    }

    public function test_salary_notification_includes_all_statuses()
    {
        // PNS Overdue (TMT 2.5 years ago)
        Employee::factory()->create([
            'nama' => 'PNS Overdue',
            'status_pegawai' => 'PNS',
            'tmt_gaji_terakhir' => Carbon::now()->subMonths(30)->format('Y-m-d'),
        ]);

        // PPPK Due (TMT 1.5 years ago -> due in 6 months, but target is today + 6 months >= today)
        // Wait, the logic is target = TMT + 2 years.
        // If TMT is 1 year ago, target is 1 year from now. 1 year from now >= today -> Due.
        // If TMT is 3 years ago, target was 1 year ago. 1 year ago < today -> Overdue.

        Employee::factory()->create([
            'nama' => 'PPPK Due',
            'status_pegawai' => 'PPPK',
            'tmt_gaji_terakhir' => Carbon::now()->subYear()->format('Y-m-d'),
        ]);

        // Outsourcing Overdue
        Employee::factory()->create([
            'nama' => 'Outsourcing Overdue',
            'status_pegawai' => 'Outsourcing',
            'tmt_gaji_terakhir' => Carbon::now()->subYears(3)->format('Y-m-d'),
        ]);

        // Test Overdue
        $responseOverdue = $this->actingAs($this->admin)->getJson('/api/promotions/gaji?status=overdue');
        $responseOverdue->assertStatus(200)
            ->assertJsonCount(2)
            ->assertJsonFragment(['nama' => 'PNS Overdue'])
            ->assertJsonFragment(['nama' => 'Outsourcing Overdue']);

        // Test Due
        $responseDue = $this->actingAs($this->admin)->getJson('/api/promotions/gaji?status=due');
        $responseDue->assertStatus(200)
            ->assertJsonCount(1)
            ->assertJsonFragment(['nama' => 'PPPK Due']);
    }

    public function test_salary_notification_validation_rejects_upcoming()
    {
        $response = $this->actingAs($this->admin)->getJson('/api/promotions/gaji?status=upcoming');
        $response->assertStatus(422);
    }
}
