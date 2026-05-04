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
            $table->date('tanggal_cpns')->nullable()->change();
            $table->string('golongan')->nullable()->change();
            $table->decimal('gaji_pokok', 15, 2)->nullable()->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('employees', function (Blueprint $table) {
            $table->date('tanggal_cpns')->nullable(false)->change();
            $table->string('golongan')->nullable(false)->change();
            $table->decimal('gaji_pokok', 15, 2)->nullable(false)->change();
        });
    }
};
