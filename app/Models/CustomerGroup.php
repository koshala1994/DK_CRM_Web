<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class CustomerGroup extends Model
{
    protected $fillable = ['name', 'description', 'discount_percent', 'points_multiplier', 'color', 'is_active'];

    protected $casts = ['is_active' => 'boolean'];

    public function customers() { return $this->hasMany(Customer::class); }
}