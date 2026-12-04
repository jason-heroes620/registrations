<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        if (! Schema::hasColumn('events', 'code')) {
            Schema::table('events', function (Blueprint $table) {
                $table->string('code', 3)->nullable()->after('slug');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('events', 'code')) {
            Schema::table('events', function (Blueprint $table) {
                $table->dropColumn('code');
            });
        }
    }
};
