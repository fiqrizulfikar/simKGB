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
            $table->date('tmt_pppk')->nullable()->after('status_pegawai');
            $table->integer('lama_kontrak')->nullable()->after('tmt_pppk'); // For PPPK
            $table->date('tgl_mulai_kontrak')->nullable()->after('lama_kontrak'); // For Outsourcing
            $table->date('tgl_selesai_kontrak')->nullable()->after('tgl_mulai_kontrak'); // For Outsourcing
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->dropColumn(['tmt_pppk', 'lama_kontrak', 'tgl_mulai_kontrak', 'tgl_selesai_kontrak']);
        });
    }
};
