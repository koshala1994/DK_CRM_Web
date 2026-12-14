<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Lead extends Model
{
    protected $fillable = [
        'name', 'phone', 'email', 'source', 'status',
        'assigned_to', 'location_id', 'created_by', 'follow_up_at', 'notes',
    ];

    protected $casts = ['follow_up_at' => 'date:Y-m-d'];

    public function assignee() { return $this->belongsTo(User::class, 'assigned_to'); }
    public function location() { return $this->belongsTo(Location::class); }
}