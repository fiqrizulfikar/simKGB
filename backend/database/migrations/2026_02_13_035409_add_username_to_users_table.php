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
        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->unique()->after('id')->nullable();
        });

        // Sync data
        if (DB::getDriverName() !== 'sqlite') {
            DB::statement('UPDATE users u JOIN employees e ON e.user_id = u.id SET u.username = e.nip');
            DB::statement("UPDATE users SET username = LPAD(id, 6, '0') WHERE username IS NULL");
        }

        Schema::table('users', function (Blueprint $table) {
            $table->string('username', 30)->nullable(false)->change();
            if (Schema::hasColumn('users', 'nip')) {
                if (DB::getDriverName() !== 'sqlite') {
                    $table->dropColumn('nip');
                }
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn('username');
            $table->string('nip')->nullable()->unique()->after('name');
        });
    }
};
