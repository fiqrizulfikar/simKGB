<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::rename('riwayat_kenaikans', 'promotion_histories');

        Schema::table('promotion_histories', function (Blueprint $table) {
            $table->enum('jenis_kenaikan_new', ['Pangkat', 'Gaji', 'Jabatan', 'Kenaikan Gaji Berkala'])->after('jenis_kenaikan');
        });

        // Copy data to new enum column
        DB::table('promotion_histories')->update([
            'jenis_kenaikan_new' => DB::raw('jenis_kenaikan')
        ]);

        Schema::table('promotion_histories', function (Blueprint $table) {
            $table->dropColumn('jenis_kenaikan');
            $table->renameColumn('jenis_kenaikan_new', 'jenis_kenaikan');
        });
    }

    public function down(): void
    {
        Schema::table('promotion_histories', function (Blueprint $table) {
            $table->renameColumn('jenis_kenaikan', 'jenis_kenaikan_new');
        });

        Schema::table('promotion_histories', function (Blueprint $table) {
            $table->enum('jenis_kenaikan', ['Pangkat', 'Gaji', 'Jabatan'])->after('jenis_kenaikan_new');
        });

        DB::table('promotion_histories')->update([
            'jenis_kenaikan' => DB::raw('jenis_kenaikan_new')
        ]);

        Schema::table('promotion_histories', function (Blueprint $table) {
            $table->dropColumn('jenis_kenaikan_new');
        });

        Schema::rename('promotion_histories', 'riwayat_kenaikans');
    }
};
