<?php

namespace App\Services;

use App\Models\Employee;
use Carbon\Carbon;

class PromotionService
{
    /**
     * Calculate gaji (salary) increment for an employee
     */
    public function calculateGajiPromotion(Employee $employee)
    {
        $baseDate = $employee->tmt_gaji_terakhir;

        // Fallback logic
        if (!$baseDate) {
            if ($employee->status_pegawai === 'PPPK') {
                $baseDate = $employee->tmt_pppk;
            } elseif ($employee->status_pegawai === 'Outsourcing') {
                $baseDate = $employee->tgl_mulai_kontrak;
            }
        }

        if (!$baseDate) {
            return null;
        }

        $targetDate = Carbon::parse($baseDate)->addYears(2);
        return $this->formatPromotionResponse($employee, $targetDate, 'Gaji');
    }

    /**
     * Format the promotion response with status and remaining time
     */
    private function formatPromotionResponse(Employee $employee, Carbon $targetDate, $type)
    {
        $now = Carbon::now()->startOfDay();
        $target = $targetDate->copy()->startOfDay();

        // Notification Level logic:
        // overdue: < today
        // reminder_3_bulan: <= 3 months
        // reminder_6_bulan: <= 6 months
        // upcoming: > 6 months
        $monthsToTarget = $now->diffInMonths($target, false);

        if ($target->lessThan($now)) {
            $status = 'overdue';
            $notificationLevel = 'overdue';
        } elseif ($monthsToTarget <= 3) {
            $status = 'due';
            $notificationLevel = 'due';
        } else {
            $status = 'upcoming';
            $notificationLevel = 'upcoming';
        }

        // Time remaining formatting
        $diff = $now->diff($target);
        $years = $diff->y;
        $months = $diff->m;
        $days = $diff->d;

        $timeStr = "";
        if ($years > 0)
            $timeStr .= "{$years} thn ";
        if ($months > 0)
            $timeStr .= "{$months} bln ";
        if ($timeStr === "" && $days > 0)
            $timeStr .= "{$days} hari ";
        if ($timeStr === "")
            $timeStr = "Hari ini";

        if ($target->isPast() && !$target->isToday()) {
            $sisaWaktu = "Terlambat " . trim($timeStr);
        } elseif ($target->isToday()) {
            $sisaWaktu = "Hari ini";
        } else {
            $sisaWaktu = trim($timeStr) . " lagi";
        }

        // TMT Terkait
        $tmtTerkait = $employee->tmt_gaji_terakhir;
        if (!$tmtTerkait) {
            if ($employee->status_pegawai === 'PPPK') {
                $tmtTerkait = $employee->tmt_pppk;
            } elseif ($employee->status_pegawai === 'Outsourcing') {
                $tmtTerkait = $employee->tgl_mulai_kontrak;
            }
        }

        return [
            'id' => $employee->id,
            'nip' => $employee->nip,
            'nama' => $employee->nama,
            'status_pegawai' => $employee->status_pegawai,
            'golongan' => $employee->golongan ?? '-',
            'jabatan' => $employee->jabatan ? $employee->jabatan->nama : '-',
            'unit' => $employee->unit ? $employee->unit->nama : '-',
            'tmt_terkait' => $tmtTerkait ? $tmtTerkait->format('Y-m-d') : '-',
            'target_date' => $targetDate->format('Y-m-d'),
            'sisa_waktu' => $sisaWaktu,
            'status' => $status,
            'notification_level' => $notificationLevel,
            'type' => $type
        ];
    }
}
