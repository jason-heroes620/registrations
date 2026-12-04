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
        Schema::create('event_registrations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->string('name');
            $table->string('email');
            $table->string('contact_no', 50);
            $table->boolean('has_pet')->default(false);
            $table->foreignId('pet_id')->nullable()->constrained('pets')->nullOnDelete();
            $table->string('pet_name')->nullable();
            $table->string('payment_status', 20)->default('paid')->index();
            $table->string('payment_receipt_path');
            $table->string('payment_receipt_original_name')->nullable();
            $table->string('payment_receipt_mime', 100)->nullable();
            $table->timestamps();

            $table->unique(['event_id', 'email']);
            $table->unique(['event_id', 'contact_no']);
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('event_registrations');
    }
};
