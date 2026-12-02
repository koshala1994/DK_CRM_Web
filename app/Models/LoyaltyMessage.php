<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class LoyaltyMessage extends Model
{
    protected $fillable = ['template','body','channel','recipients','sent_by'];
}
