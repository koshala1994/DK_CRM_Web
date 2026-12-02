<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MessageTemplate extends Model
{
    protected $fillable = ['name', 'body', 'type', 'audience', 'is_active', 'created_by'];
    protected $casts = ['is_active' => 'boolean'];
}