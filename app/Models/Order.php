<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Order extends Model
{
    use HasFactory;

    protected $fillable = [
        'order_no',
        'event_registration_id',
        'event_id',
        'description',
        'sub_total',
        'discount_price',
        'charges_total',
        'total_price',
        'is_paid',
        'is_active',
    ];

    protected function casts(): array
    {
        return [
            'sub_total' => 'float',
            'discount_price' => 'float',
            'charges_total' => 'float',
            'total_price' => 'float',
            'is_paid' => 'boolean',
            'is_active' => 'boolean',
        ];
    }

    public function registration(): BelongsTo
    {
        return $this->belongsTo(EventRegistration::class, 'event_registration_id');
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(Payment::class);
    }
}
