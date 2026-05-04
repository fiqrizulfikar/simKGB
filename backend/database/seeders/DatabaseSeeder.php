<?php

namespace Database\Seeders;

use App\Models\Employee;
use App\Models\Jabatan;
use App\Models\Unit;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create Admin User
        $adminUser = User::create([
            'name' => 'Administrator',
            'username' => '000001', // Changed to username format
            'email' => 'admin@simpeg.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Create Pimpinan User
        $pimpinanUser = User::create([
            'name' => 'Direktur Utama',
            'username' => '000002', // Changed to username format
            'email' => 'pimpinan@simpeg.com',
            'password' => Hash::make('password'),
            'role' => 'pimpinan',
        ]);

        // Create Master Data
        $jabatans = ['Kepala Divisi', 'Manajer', 'Staff IT', 'HR Specialist', 'Accounting'];
        foreach ($jabatans as $nama) {
            Jabatan::create(['nama' => $nama]);
        }

        $units = ['Divisi Teknologi', 'Divisi SDM', 'Divisi Keuangan'];
        foreach ($units as $nama) {
            Unit::create(['nama' => $nama]);
        }

        // Create Gaji Master Data
        $gajiData = [
            ['golongan' => 'III/a', 'masa_kerja' => 0, 'nominal' => 2579400],
            ['golongan' => 'III/a', 'masa_kerja' => 2, 'nominal' => 2660700],
            ['golongan' => 'III/b', 'masa_kerja' => 0, 'nominal' => 2688500],
            ['golongan' => 'III/c', 'masa_kerja' => 0, 'nominal' => 2802300],
            ['golongan' => 'IV/a', 'masa_kerja' => 0, 'nominal' => 3044300],
        ];
        foreach ($gajiData as $gd) {
            \App\Models\GajiMaster::create($gd);
        }

        // Create a specific Pegawai User for testing
        $pegawaiUser = User::create([
            'name' => 'Ahmad Pegawai',
            'username' => '199001012020011001',
            'email' => 'pegawai@simpeg.com',
            'password' => Hash::make('password'),
            'role' => 'pegawai',
        ]);

        // Create Employee for the pegawai user (Due for rank promotion)
        Employee::create([
            'nip' => '199001012020011001',
            'nama' => 'Ahmad Pegawai',
            'jenis_kelamin' => 'Laki-laki',
            'status_pegawai' => 'PNS',
            'tanggal_cpns' => '2020-01-01',
            'tmt_pangkat' => Carbon::now()->subYears(4)->format('Y-m-d'), // Exactly 4 years ago (Due)
            'tmt_jabatan' => Carbon::now()->subYears(3)->format('Y-m-d'), // 3 years ago (Upcoming)
            'tmt_gaji_terakhir' => Carbon::now()->subYears(2)->format('Y-m-d'), // Exactly 2 years ago (Due)
            'jabatan_id' => 3,
            'unit_id' => 1,
            'golongan' => 'III/a',
            'gaji_pokok' => 2579400,
            'user_id' => $pegawaiUser->id,
        ]);

        // Create more employees
        $employees = [
            [
                'nip' => '199505052021011002',
                'nama' => 'Budi Santoso',
                'jenis_kelamin' => 'Laki-laki',
                'status_pegawai' => 'PNS',
                'tanggal_cpns' => '2021-01-01',
                'tmt_pangkat' => Carbon::now()->subYears(2)->format('Y-m-d'), // Upcoming
                'tmt_jabatan' => Carbon::now()->subYears(4)->subMonths(1)->format('Y-m-d'), // Overdue for Jabatan
                'tmt_gaji_terakhir' => Carbon::now()->subYears(1)->format('Y-m-d'), // Upcoming
                'jabatan_id' => 1,
                'unit_id' => 1,
                'golongan' => 'IV/a',
                'gaji_pokok' => 5000000,
            ],
            [
                'nip' => '199203032018011003',
                'nama' => 'Siti Aminah',
                'jenis_kelamin' => 'Perempuan',
                'status_pegawai' => 'PNS',
                'tanggal_cpns' => '2018-01-01',
                'tmt_pangkat' => Carbon::now()->subYears(3)->subMonths(11)->format('Y-m-d'), // Due for Pangkat
                'tmt_jabatan' => '2018-01-01',
                'tmt_gaji_terakhir' => '2018-01-01',
                'jabatan_id' => 2,
                'unit_id' => 2,
                'golongan' => 'III/b',
                'gaji_pokok' => 4000000,
            ]
        ];

        foreach ($employees as $data) {
            Employee::create($data);
        }
    }
}
