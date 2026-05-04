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
        // Sync data
        // Sync data - Skip for SQLite (testing) as syntax differs
        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('UPDATE users u JOIN employees e ON e.user_id = u.id SET u.username = e.nip');
            DB::statement("UPDATE users SET username = LPAD(id, 6, '0') WHERE username IS NULL");
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable(false)->change();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable()->change();
        });
    }
};
