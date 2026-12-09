<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('orders', function (Blueprint $table) {
            $table->id();
            $table->string('order_no', 20)->unique();
            $table->foreignId('event_registration_id')->constrained('event_registrations')->cascadeOnDelete();
            $table->foreignId('event_id')->constrained('events')->cascadeOnDelete();
            $table->string('description')->nullable();
            $table->decimal('sub_total', 8, 2)->default(0);
            $table->decimal('discount_price', 8, 2)->default(0);
            $table->decimal('charges_total', 10, 2)->default(0);
            $table->decimal('total_price', 8, 2)->default(0);
            $table->boolean('is_paid')->default(false)->index();
            $table->boolean('is_active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('orders');
    }
};
