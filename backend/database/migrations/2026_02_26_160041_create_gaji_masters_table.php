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
        Schema::create('gaji_masters', function (Blueprint $table) {
            $table->id();
            $table->string('golongan');
            $table->integer('masa_kerja');
            $table->decimal('nominal', 15, 2);
            $table->timestamps();

            $table->unique(['golongan', 'masa_kerja']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('gaji_masters');
    }
};
