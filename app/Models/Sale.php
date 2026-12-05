<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Sale extends Model
{
    protected $fillable = ['customer_id', 'invoice_no', 'amount', 'points_earned', 'created_by'];

    public function customer() { return $this->belongsTo(Customer::class); }
}