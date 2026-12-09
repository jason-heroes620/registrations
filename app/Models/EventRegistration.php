<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;

class EventRegistration extends Model
{
    use HasFactory;

    public const PAYMENT_STATUS_PAID = 'paid';
    public const PAYMENT_STATUS_PENDING = 'pending';

    protected $fillable = [
        'event_id',
        'name',
        'email',
        'contact_no',
        'has_pet',
        'pet_id',
        'pet_name',
        'pet_age',
        'payment_status',
        'payment_receipt_path',
        'payment_receipt_original_name',
        'payment_receipt_mime',
    ];

    protected function casts(): array
    {
        return [
            'has_pet' => 'boolean',
        ];
    }

    public static function normalizeEmail(string $email): string
    {
        return mb_strtolower(trim($email));
    }

    public static function normalizeContactNo(string $contactNo): string
    {
        return (string) preg_replace('/[\s\-().]+/', '', trim($contactNo));
    }

    /**
     * Scope a query to only include paid registrations.
     */
    public function scopePaid(Builder $query): Builder
    {
        return $query->where('payment_status', self::PAYMENT_STATUS_PAID);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
    }

    public function pet(): BelongsTo
    {
        return $this->belongsTo(Pet::class);
    }

    public function orders(): HasMany
    {
        return $this->hasMany(Order::class);
    }

    public function latestOrder(): HasOne
    {
        return $this->hasOne(Order::class)->latestOfMany();
    }
}
