<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    
    public function up(): void
    {
        Schema::create('loyalty_messages', function (Blueprint $t) {
            $t->id();
            $t->string('template')->nullable();
            $t->text('body');
            $t->string('channel')->default('sms');
            $t->unsignedInteger('recipients')->default(0);
            $t->foreignId('sent_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
        });
    }

    
    public function down(): void
    {
        Schema::dropIfExists('loyalty_messages');
    }
};
