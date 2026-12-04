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
        if (! Schema::hasColumn('event_registrations', 'pet_age')) {
            Schema::table('event_registrations', function (Blueprint $table) {
                $table->string('pet_age', 50)->nullable()->after('pet_name');
            });
        }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        if (Schema::hasColumn('event_registrations', 'pet_age')) {
            Schema::table('event_registrations', function (Blueprint $table) {
                $table->dropColumn('pet_age');
            });
        }
    }
};
