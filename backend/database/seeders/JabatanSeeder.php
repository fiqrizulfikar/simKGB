<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class JabatanSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $data = [
            'Fungsional Dosen' => [
                'Wakil Direktur I',
                'Wakil Direktur II',
                'Lektor',
                'Direktur Politeknik Keselamatan Transportasi Jalan',
                'Wakil Direktur III',
                'Asisten Ahli',
                'Asisten Ahli Dosen',
                'Dosen Lektor'
            ],
            'Fungsional Tertentu' => [
                'Kepala Unit Laboratorium',
                'Dokter Ahli Madya',
                'Pranata Hubungan Masyarakat Ahli Muda',
                'Pengembang Teknologi Pembelajaran Ahli Muda',
                'Analis Sumber Daya Manusia Aparatur Ahli Muda',
                'Kepala Bagian Keuangan Umum dan Kerja Sama',
                'Kepala Bagian Administrasi Akademik dan Ketarunaan',
                'Perawat Ahli Muda',
                'Kepala Unit Perpustakaan',
                'Kepala Satuan Pemeriksaan Intern',
                'Dokter Gigi Ahli Pertama',
                'Analis Sumber Daya Manusia Aparatur Ahli Pertama',
                'Kepala Unit Asrama',
                'Kepala Unit Pengembangan Usaha',
                'Ketua Kelompok Kerja Pendidikan dan Pelatihan',
                'Perawat Ahli Pertama',
                'Arsiparis Ahli Pertama',
                'Pelaksana Lanjutan Mahir Perawat',
                'Perencana Ahli Pertama',
                'Instruktur Ahli Pertama',
                'Pranata Laboratorium Pendidikan Ahli Pertama',
                'Pustakawan Terampil',
                'Pranata Hubungan Masyarakat Terampil',
                'Instruktur Terampil',
                'Pranata Laboratorium Pendidikan Terampil'
            ],
            'Fungsional Umum' => [
                'Penelaah Teknis Kebijakan',
                'Penata Layanan Operasional',
                'Pengasuh Praja',
                'Teknisi Laboratorium',
                'Pengelola Layanan Operasional',
                'Pengolah Data dan Informasi'
            ],
            'PPPK' => [
                'Apoteker Ahli Pertama',
                'Perawat Ahli Pertama',
                'Asisten Ahli',
                'Dokter Gigi Ahli Pertama',
                'Dokter Ahli Pertama',
                'Pranata Laboratorium Pendidikan Ahli Pertama',
                'Pranata Hubungan Masyarakat Ahli Pertama',
                'Arsiparis Ahli Pertama',
                'Pengembang Teknologi Pembelajaran Ahli Pertama',
                'Pranata Komputer Ahli Pertama',
                'Terapis Gigi dan Mulut Ahli Pertama',
                'Penata Layanan Operasional',
                'Perawat Terampil',
                'Pranata Komputer Terampil',
                'Pranata Laboratorium Pendidikan Terampil',
                'Asisten Apoteker Terampil',
                'Perekam Medis Terampil',
                'Nutrisionis Terampil',
                'Pengelola Layanan Operasional',
                'Pengadministrasi Perkantoran',
                'Operator Layanan Operasional'
            ]
        ];

        $allJobNames = [];

        foreach ($data as $nomenklatur => $jabatans) {
            foreach ($jabatans as $nama) {
                \App\Models\Jabatan::updateOrCreate(
                    ['nama' => $nama],
                    [
                        'nomenklatur_jabatan' => $nomenklatur,
                        'ikhtisar' => 'Jabatan ' . $nama . ' pada kategori ' . $nomenklatur
                    ]
                );
                $allJobNames[] = $nama;
            }
        }

        // Cleanup: Remove jobs not in the new list
        \App\Models\Jabatan::whereNotIn('nama', $allJobNames)->delete();
    }
}
