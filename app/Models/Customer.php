<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Customer extends Model
{
    protected $fillable = [
        'name', 'nic', 'birthday', 'gender', 'phone', 'whatsapp', 'email', 'address',
        'customer_group_id', 'total_spent', 'points', 'is_loyalty', 'status', 'sms_opt_in',
    ];

    protected $casts = [
        'birthday' => 'date:Y-m-d',
        'is_loyalty' => 'boolean',
        'sms_opt_in' => 'boolean',
    ];

    public function group() { return $this->belongsTo(CustomerGroup::class, 'customer_group_id'); }
    public function transactions() { return $this->hasMany(LoyaltyTransaction::class); }
}