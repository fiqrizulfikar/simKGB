<?php

namespace App\Exports;

use App\Models\Employee;
use Maatwebsite\Excel\Concerns\FromQuery;
use Maatwebsite\Excel\Concerns\WithHeadings;
use Maatwebsite\Excel\Concerns\WithMapping;
use Maatwebsite\Excel\Concerns\WithColumnFormatting;
use Maatwebsite\Excel\Concerns\Exportable;
use PhpOffice\PhpSpreadsheet\Style\NumberFormat;

class EmployeesExport implements FromQuery, WithHeadings, WithMapping, WithColumnFormatting
{
    use Exportable;

    protected $filters;

    public function __construct(array $filters = [])
    {
        $this->filters = $filters;
    }

    public function query()
    {
        $query = Employee::query()->with(['jabatan', 'unit', 'user']);

        if (!empty($this->filters['search'])) {
            $search = $this->filters['search'];
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        if (!empty($this->filters['status_pegawai'])) {
            $query->where('status_pegawai', $this->filters['status_pegawai']);
        }

        return $query->orderBy('created_at', 'desc');
    }


    public function headings(): array
    {
        return [
            'No',
            'Pegawai',
            'Status',
            'Jenis Kelamin (L/P)',
            'Tempat/Tgl Lahir',
            'Alamat',
            'NIP',
            'Pangkat - Gol',
            'Pangkat - TMT',
            'Jabatan - Nama',
            'Jabatan - TMT',
            'Unit Kerja',
            'Masa Kerja - Thn',
            'Masa Kerja - Bln',
            'Latihan Jabatan - Nama',
            'Latihan Jabatan - Thn',
            'Latihan Jabatan - Bln/Jam',
            'Pendidikan - Nama',
            'Pendidikan - Jurusan',
            'Pendidikan - Th Lulus',
            'Pendidikan - Tk Ijazah',
            'PPPK - TMT',
            'PPPK - Lama (Thn)',
            'Kontrak - Mulai',
            'Kontrak - Selesai',
            'Nomor HP',
            'Email',
        ];
    }


    private int $rowNumber = 0;

    public function map($employee): array
    {
        $this->rowNumber++;

        // Format NIP with single quote to prevent scientific notation in Excel
        $nip = "'" . (string) $employee->nip;

        return [
            $this->rowNumber, // A
            $employee->nama, // B
            $employee->status_pegawai, // C
            $employee->jenis_kelamin === 'Laki-laki' ? 'L' : ($employee->jenis_kelamin === 'Perempuan' ? 'P' : '-'), // D
            ($employee->tempat_lahir ?? '-') . ($employee->tanggal_lahir ? ', ' . \Carbon\Carbon::parse($employee->tanggal_lahir)->format('id-ID') : ''), // E
            $employee->alamat ?? '-', // F
            $nip, // G
            $employee->status_pegawai === 'PNS' ? ($employee->golongan ?? '-') : ($employee->status_pegawai === 'PPPK' ? ($employee->golongan_pppk ?? '-') : '-'), // H
            $employee->tmt_pangkat ? \Carbon\Carbon::parse($employee->tmt_pangkat)->format('d-m-Y') : '-', // I
            $employee->jabatan?->nama ?? '-', // J
            $employee->tmt_jabatan ? \Carbon\Carbon::parse($employee->tmt_jabatan)->format('d-m-Y') : '-', // K
            $employee->unit?->nama ?? '-', // L
            $employee->masa_kerja_tahun ?? '-', // M
            $employee->masa_kerja_bulan ?? '-', // N
            $employee->latihan_jabatan_nama ?? '-', // O
            $employee->latihan_jabatan_tahun ?? '-', // P
            $employee->latihan_jabatan_jam ?? '-', // Q
            $employee->pendidikan_nama ?? '-', // R
            $employee->pendidikan_jurusan ?? '-', // S
            $employee->pendidikan_tahun_lulus ?? '-', // T
            $employee->pendidikan_tk_ijazah ?? '-', // U
            $employee->tmt_pppk ? \Carbon\Carbon::parse($employee->tmt_pppk)->format('d-m-Y') : '-', // V
            $employee->lama_kontrak ?? '-', // W
            $employee->tgl_mulai_kontrak ? \Carbon\Carbon::parse($employee->tgl_mulai_kontrak)->format('d-m-Y') : '-', // X
            $employee->tgl_selesai_kontrak ? \Carbon\Carbon::parse($employee->tgl_selesai_kontrak)->format('d-m-Y') : '-', // Y
            $employee->telepon ?? $employee->no_hp ?? '-', // Z
            $employee->email ?? '-', // AA
        ];
    }


    public function columnFormats(): array
    {
        return [
            'G' => NumberFormat::FORMAT_TEXT, // NIP column
        ];
    }

}
