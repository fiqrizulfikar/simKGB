<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Employee;
use App\Models\Jabatan;
use App\Models\Unit;
use Carbon\Carbon;
use Illuminate\Foundation\Testing\RefreshDatabase;

class EmployeeTest extends TestCase
{
    use RefreshDatabase;

    public function test_upcoming_due_calculation_logic()
    {
        // Set Today to 2026-02-01 as per user requirement
        Carbon::setTestNow(Carbon::create(2026, 2, 1));

        $jabatan = Jabatan::create(['nama' => 'Staff IT']);
        $unit = Unit::create(['nama' => 'IT Dept']);

        // Data Uji: cpns_date = 2024-02-10
        $employee = new Employee([
            'nip' => '123456789',
            'nama' => 'Test Employee',
            'tanggal_cpns' => '2024-02-10',
            'jabatan_id' => $jabatan->id,
            'unit_id' => $unit->id,
            'golongan' => 'IV/c',
            'gaji_pokok' => 5000000,
            'tmt_pangkat' => '2022-02-10',
            'status_pegawai' => 'PNS',
        ]);

        $employee->save();

        // expected next_salary_raise = 2026-02-10
        /** @var \Carbon\Carbon $nextRaise */
        $nextRaise = $employee->next_salary_raise;
        $this->assertEquals('2026-02-10', $nextRaise->format('Y-m-d'));

        // expected next_promotion = tmt_pangkat + 4 years = 2026-02-10
        /** @var \Carbon\Carbon $nextPromo */
        $nextPromo = $employee->next_promotion;
        $this->assertEquals('2026-02-10', $nextPromo->format('Y-m-d'));

        // Check if visible in upcoming logic
        $today = Carbon::today();
        $limit = Carbon::today()->addDays(90);

        $this->assertTrue($nextRaise->between($today, $limit));

        // Reset Carbon
        Carbon::setTestNow();
    }

    public function test_tanggal_cpns_cleared_for_non_pns()
    {
        $jabatan = Jabatan::create(['nama' => 'Staff IT']);
        $unit = Unit::create(['nama' => 'IT Dept']);

        // Data Uji: Create as PNS first
        $employee = Employee::create([
            'nip' => '111222333',
            'nama' => 'Test Clearing',
            'tanggal_cpns' => '2024-01-01',
            'jabatan_id' => $jabatan->id,
            'unit_id' => $unit->id,
            'golongan' => 'III/a',
            'gaji_pokok' => 4000000,
            'status_pegawai' => 'PNS',
        ]);

        $this->assertNotNull($employee->tanggal_cpns);

        // Update to PPPK
        $employee->status_pegawai = 'PPPK';
        $employee->tmt_pppk = '2025-01-01';
        $employee->lama_kontrak = 5;
        $employee->save();

        $this->assertNull($employee->refresh()->tanggal_cpns);
        $this->assertNull($employee->golongan);
    }
}
