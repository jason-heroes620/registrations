<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Payment extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_id',
        'order_no',
        'transaction_id',
        'payment_amount',
        'payment_date',
        'payment_method',
        'issuing_bank',
        'cc_name',
        'cc_number',
        'payment_status',
    ];

    protected function casts(): array
    {
        return [
            'payment_amount' => 'float',
            'payment_date' => 'datetime',
            'payment_status' => 'boolean',
        ];
    }

    public function order(): BelongsTo
    {
        return $this->belongsTo(Order::class);
    }
}
