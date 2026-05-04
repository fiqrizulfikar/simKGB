<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            // Pangkat & Jabatan Details
            $table->date('tmt_pangkat')->nullable()->after('golongan');
            $table->date('tmt_jabatan')->nullable()->after('jabatan_id');

            // Masa Kerja (Calculated/Manual Override)
            $table->integer('masa_kerja_tahun')->nullable()->after('tmt_jabatan');
            $table->integer('masa_kerja_bulan')->nullable()->after('masa_kerja_tahun');

            // Latihan Jabatan
            $table->string('latihan_jabatan_nama')->nullable()->after('masa_kerja_bulan');
            $table->string('latihan_jabatan_tahun')->nullable()->after('latihan_jabatan_nama');
            $table->integer('latihan_jabatan_jam')->nullable()->after('latihan_jabatan_tahun');

            // Pendidikan
            $table->string('pendidikan_nama')->nullable()->after('latihan_jabatan_jam'); // Nama Sekolah/Univ
            $table->string('pendidikan_jurusan')->nullable()->after('pendidikan_nama');
            $table->string('pendidikan_tahun_lulus')->nullable()->after('pendidikan_jurusan');
            $table->string('pendidikan_tk_ijazah')->nullable()->after('pendidikan_tahun_lulus'); // SMA, S1, S2, etc.

            // Contact
            $table->string('email')->nullable()->after('pendidikan_tk_ijazah');
            $table->string('telepon')->nullable()->after('email');
            $table->string('no_hp')->nullable()->after('telepon');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn([
                'tmt_pangkat',
                'tmt_jabatan',
                'masa_kerja_tahun',
                'masa_kerja_bulan',
                'latihan_jabatan_nama',
                'latihan_jabatan_tahun',
                'latihan_jabatan_jam',
                'pendidikan_nama',
                'pendidikan_jurusan',
                'pendidikan_tahun_lulus',
                'pendidikan_tk_ijazah',
                'email',
                'telepon',
                'no_hp'
            ]);
        });
    }
};
