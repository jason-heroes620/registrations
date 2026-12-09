<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('order_id')->constrained('orders')->cascadeOnDelete();
            $table->string('order_no');
            $table->string('transaction_id', 50)->nullable();
            $table->decimal('payment_amount', 8, 2);
            $table->dateTime('payment_date')->nullable();
            $table->string('payment_method')->nullable();
            $table->string('issuing_bank')->nullable();
            $table->string('cc_name')->nullable();
            $table->string('cc_number')->nullable();
            $table->boolean('payment_status')->default(false)->index();
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};
