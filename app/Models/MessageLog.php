<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class MessageLog extends Model
{
    protected $fillable = ['customer_id', 'template_id', 'kind', 'channel', 'phone', 'body', 'status', 'error', 'sent_at'];
}