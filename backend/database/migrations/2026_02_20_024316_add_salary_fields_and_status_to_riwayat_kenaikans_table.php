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
        Schema::table('riwayat_kenaikans', function (Blueprint $table) {
            $table->bigInteger('gaji_lama')->nullable()->after('golongan_baru');
            $table->bigInteger('gaji_baru')->nullable()->after('gaji_lama');
            $table->string('status')->default('selesai')->after('keterangan');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('riwayat_kenaikans', function (Blueprint $table) {
            $table->dropColumn(['gaji_lama', 'gaji_baru', 'status']);
        });
    }
};
