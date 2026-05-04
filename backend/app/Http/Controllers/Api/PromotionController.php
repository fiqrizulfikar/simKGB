<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\PromotionHistory;
use App\Services\PromotionService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Carbon\Carbon;

class PromotionController extends Controller
{
    protected $promotionService;

    public function __construct(PromotionService $promotionService)
    {
        $this->promotionService = $promotionService;
    }

    public function getGajiPromotions(Request $request)
    {
        $request->validate(['status' => 'required|in:due,overdue']);

        $employees = Employee::with(['jabatan', 'unit'])
            ->whereIn('status_pegawai', ['PNS', 'PPPK', 'Outsourcing'])
            ->get();

        $promotions = $employees->map(function (Employee $employee) {
            return $this->promotionService->calculateGajiPromotion($employee);
        })->filter()->values();

        $promotions = $promotions->where('status', $request->status)->values();

        // Sort by target_date ascending
        $promotions = $promotions->sortBy('target_date')->values();

        return response()->json($promotions);
    }

    public function getMyPromotions(Request $request)
    {
        $user = $request->user();
        if (!$user->employee) {
            return response()->json(['message' => 'Data pegawai tidak ditemukan'], 404);
        }

        $employee = $user->employee->load(['jabatan', 'unit']);

        return response()->json([
            'gaji' => $this->promotionService->calculateGajiPromotion($employee),
        ]);
    }

    public function getUpcomingDue(Request $request)
    {
        $employees = Employee::with(['jabatan', 'unit'])
            ->whereIn('status_pegawai', ['PNS', 'PPPK', 'Outsourcing'])
            ->get();

        $groupedUpcoming = [];

        foreach ($employees as $employee) {
            /** @var Employee $employee */
            $gaji = $this->promotionService->calculateGajiPromotion($employee);

            if (!$gaji) {
                continue;
            }

            $groupedUpcoming[] = [
                'pegawai_id' => $employee->id,
                'nama' => $employee->nama,
                'nip' => $employee->nip,
                'status_pegawai' => $employee->status_pegawai,
                'unit_nama' => $employee->unit?->nama ?? '-',
                'jenis_due' => ['Kenaikan Gaji Berkala'],
                'tanggal' => $gaji['target_date'],
                'tmt_terakhir' => $gaji['tmt_terkait'],
                'sisa_waktu' => $gaji['sisa_waktu'],
                'status' => $gaji['status'],
                'notification_level' => $gaji['notification_level'],
                'is_bersamaan' => false
            ];
        }

        // Sort by nearest date
        usort($groupedUpcoming, function ($a, $b) {
            return strcmp($a['tanggal'], $b['tanggal']);
        });

        return response()->json($groupedUpcoming);
    }

    public function processGaji(Request $request, Employee $employee)
    {
        $gajiInfo = $this->promotionService->calculateGajiPromotion($employee);

        if (!$gajiInfo || ($gajiInfo['status'] !== 'due' && $gajiInfo['status'] !== 'overdue')) {
            return response()->json(['message' => 'Pegawai tidak dalam masa kenaikan gaji berkala'], 400);
        }

        DB::beginTransaction();
        try {
            // 1. Save History
            PromotionHistory::create([
                'employee_id' => $employee->id,
                'jenis_kenaikan' => 'Kenaikan Gaji Berkala',
                'golongan_lama' => $employee->golongan,
                'golongan_baru' => $employee->golongan, // Gaji berkala doesn't change rank
                'tanggal_berlaku' => $gajiInfo['target_date'],
                'keterangan' => 'Diproses oleh sistem',
                'status' => 'confirmed'
            ]);

            // 2. Update Employee
            $employee->tmt_gaji_terakhir = $gajiInfo['target_date'];
            $employee->save();

            DB::commit();
            return response()->json(['message' => 'Kenaikan gaji berkala berhasil diproses']);
        } catch (\Exception $e) {
            DB::rollBack();
            return response()->json(['message' => 'Gagal memproses kenaikan gaji: ' . $e->getMessage()], 500);
        }
    }


    public function getStatistikKenaikan(Request $request)
    {
        $employees = Employee::whereIn('status_pegawai', ['PNS', 'PPPK', 'Outsourcing'])->get();

        $stats = [
            'total_kenaikan' => [
                'kenaikan_gaji' => 0,
            ],
            'status_notifikasi' => [
                'overdue' => 0,
                'due' => 0,
                'upcoming' => 0,
            ],
            'kenaikan_bersamaan' => 0
        ];

        foreach ($employees as $employee) {
            /** @var Employee $employee */
            $gaji = $this->promotionService->calculateGajiPromotion($employee);

            if ($gaji) {
                $stats['total_kenaikan']['kenaikan_gaji']++;
                $stats['status_notifikasi'][$gaji['notification_level']]++;
            }
        }

        return response()->json($stats);
    }

    public function getHistory(Request $request)
    {
        $query = PromotionHistory::with(['employee.unit', 'employee.jabatan'])
            ->orderBy('tanggal_berlaku', 'desc');

        if ($request->has('search')) {
            $search = $request->search;
            $query->whereHas('employee', function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        return response()->json($query->paginate($request->get('limit', 10)));
    }

    public function uploadSK(Request $request, PromotionHistory $history)
    {
        $request->validate([
            'file' => 'required|file|mimes:pdf,jpg,png|max:2048',
        ]);

        if ($request->hasFile('file')) {
            // Delete old file if exists
            if ($history->file_sk) {
                Storage::disk('public')->delete($history->file_sk);
            }

            $file = $request->file('file');
            $filename = 'sk_' . Str::random(10) . '_' . time() . '.' . $file->getClientOriginalExtension();
            $path = $file->storeAs('sk', $filename, 'public');

            $history->update(['file_sk' => $path]);

            return response()->json([
                'message' => 'File SK berhasil diupload',
                'file_url' => asset('storage/' . $path)
            ]);
        }

        return response()->json(['message' => 'Tidak ada file yang diupload'], 400);
    }

    public function downloadSK(PromotionHistory $history)
    {
        if (!$history->file_sk || !Storage::disk('public')->exists($history->file_sk)) {
            return response()->json(['message' => 'File tidak ditemukan'], 404);
        }

        // Security check for non-admin
        $user = auth()->user();
        if ($user->role !== 'admin' && (!$user->employee || $user->employee->id !== $history->employee_id)) {
            return response()->json(['message' => 'Unauthorized'], 403);
        }

        return response()->download(storage_path('app/public/' . $history->file_sk));
    }
}
