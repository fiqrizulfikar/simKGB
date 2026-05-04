<?php

namespace App\Console\Commands;

use App\Models\Employee;
use Illuminate\Console\Command;

class RecalculatePromotions extends Command
{
    protected $signature = 'employees:recalculate';
    protected $description = 'Recalculate next_salary_raise and next_promotion for all employees';

    public function handle()
    {
        $employees = Employee::whereNull('next_salary_raise')
            ->orWhereNull('next_promotion')
            ->get();

        $count = 0;

        foreach ($employees as $employee) {
            /** @var Employee $employee */
            // If tmt_pangkat is null, default to tanggal_cpns
            if (!$employee->tmt_pangkat && $employee->tanggal_cpns) {
                $employee->tmt_pangkat = $employee->tanggal_cpns;
            }

            $employee->calculateNextDueDates();
            $employee->saveQuietly(); // avoid re-triggering boot events
            $count++;
        }

        $this->info("Recalculated {$count} employee(s).");

        // Also recalculate employees that already have values (to fix any wrong calculations)
        $all = Employee::whereNotNull('next_salary_raise')
            ->whereNotNull('next_promotion')
            ->get();

        $fixCount = 0;
        foreach ($all as $employee) {
            /** @var Employee $employee */
            if (!$employee->tmt_pangkat && $employee->tanggal_cpns) {
                $employee->tmt_pangkat = $employee->tanggal_cpns;
            }
            $employee->calculateNextDueDates();
            $employee->saveQuietly();
            $fixCount++;
        }

        $this->info("Re-verified {$fixCount} employee(s) with existing values.");
        $this->info('Done!');

        return 0; // Success
    }
}
