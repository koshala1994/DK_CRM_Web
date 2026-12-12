<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LoyaltySetting extends Model
{
    protected $guarded = ['id'];

    protected $casts = [
        'program_enabled'      => 'boolean',
        'birthday_sms_enabled' => 'boolean',
        'silver_multiplier'    => 'float',
        'gold_multiplier'      => 'float',
        'point_value'          => 'float',
    ];

    // hama welawema meka use karanna: LoyaltySetting::current()
    public static function current(): self
    {
        return static::first() ?? static::create([]);
    }

    public function tierFor(int $lifetimePoints): string
    {
        if ($lifetimePoints >= $this->gold_min_points) return 'Gold';
        if ($lifetimePoints >= $this->silver_min_points) return 'Silver';
        return 'Bronze';
    }

    // bill ekakata ena points (tier eka anuwa multiplier)
    public function pointsFor(float $amount, string $tier = 'Bronze'): int
    {
        if (!$this->program_enabled) return 0;

        $mult = match ($tier) {
            'Gold'   => $this->gold_multiplier,
            'Silver' => $this->silver_multiplier,
            default  => 1.0,
        };

        return (int) floor(($amount / max(1, $this->rupees_per_point)) * $mult);
    }
}