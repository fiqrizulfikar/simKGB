<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\PromotionHistory;
use Illuminate\Http\Request;
use Barryvdh\DomPDF\Facade\Pdf;

class PegawaiController extends Controller
{
    public function getProfile(Request $request)
    {
        $user = $request->user();
        if (!$user->employee) {
            return response()->json(['message' => 'Data pegawai tidak ditemukan'], 404);
        }

        return response()->json($user->employee->load(['jabatan', 'unit']));
    }

    public function getRiwayatKenaikan(Request $request)
    {
        $user = $request->user();
        if (!$user->employee) {
            return response()->json(['message' => 'Data pegawai tidak ditemukan'], 404);
        }

        $employee = $user->employee;
        $statusPegawai = $employee->status_pegawai;

        $riwayats = PromotionHistory::where('employee_id', $employee->id)
            ->orderBy('tanggal_berlaku', 'desc')
            ->get();

        // Return different fields based on status_pegawai
        $mapped = $riwayats->map(function ($r) use ($statusPegawai) {
            $base = [
                'id' => $r->id,
                'jenis_kenaikan' => $r->jenis_kenaikan,
                'tanggal_berlaku' => $r->tanggal_berlaku,
                'keterangan' => $r->keterangan,
                'file_sk_url' => $r->file_sk_url,
            ];

            if ($statusPegawai === 'PNS') {
                $base['golongan_lama'] = $r->golongan_lama;
                $base['golongan_baru'] = $r->golongan_baru;
            } else {
                // PPPK and Outsourcing: salary fields only
                $base['gaji_lama'] = $r->gaji_lama;
                $base['gaji_baru'] = $r->gaji_baru;
            }

            return $base;
        });

        return response()->json([
            'status_pegawai' => $statusPegawai,
            'data' => $mapped->values(),
        ]);
    }

    public function exportBiodataPDF(Request $request)
    {
        $user = $request->user();
        if (!$user->employee) {
            return response()->json(['message' => 'Data pegawai tidak ditemukan'], 404);
        }

        $employee = $user->employee->load(['jabatan', 'unit']);
        $pdf = Pdf::loadView('reports.pegawai_biodata_pdf', compact('employee'));

        return $pdf->download('biodata-' . $employee->nip . '.pdf');
    }

    public function exportRiwayatPDF(Request $request)
    {
        $user = $request->user();
        if (!$user->employee) {
            return response()->json(['message' => 'Data pegawai tidak ditemukan'], 404);
        }

        $employee = $user->employee;
        $riwayats = PromotionHistory::where('employee_id', $employee->id)
            ->orderBy('tanggal_berlaku', 'desc')
            ->get();

        $pdf = Pdf::loadView('reports.pegawai_riwayat_pdf', compact('employee', 'riwayats'));

        return $pdf->download('riwayat-kenaikan-' . $employee->nip . '.pdf');
    }
}
