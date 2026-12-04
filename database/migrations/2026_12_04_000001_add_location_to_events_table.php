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
        if (! Schema::hasColumn('events', 'location_name')) {
            Schema::table('events', function (Blueprint $table) {
                $table->string('location_name', 255)->nullable()->after('description');
            });
        }

        if (! Schema::hasColumn('events', 'location_url')) {
            Schema::table('events', function (Blueprint $table) {
                $table->string('location_url', 2048)->nullable()->after('location_name');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('events', 'location_url')) {
            Schema::table('events', function (Blueprint $table) {
                $table->dropColumn('location_url');
            });
        }

        if (Schema::hasColumn('events', 'location_name')) {
            Schema::table('events', function (Blueprint $table) {
                $table->dropColumn('location_name');
            });
        }
    }
};
