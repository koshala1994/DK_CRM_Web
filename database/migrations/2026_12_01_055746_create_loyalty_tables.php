<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {Schema::table('users', fn (Blueprint $t) => $t->boolean('is_active')->default(true));

    Schema::create('customer_groups', function (Blueprint $t) {
        $t->id();
        $t->string('name');
        $t->timestamps();
    });

    Schema::create('customers', function (Blueprint $t) {
        $t->id();
        $t->string('name');
        $t->string('phone')->unique();
        $t->string('email')->nullable();
        $t->foreignId('customer_group_id')->nullable()->constrained()->nullOnDelete();
        $t->decimal('total_spent', 14, 2)->default(0);
        $t->integer('points')->default(0);
        $t->boolean('is_loyalty')->default(true);
        $t->enum('status', ['active', 'inactive'])->default('active');
        $t->timestamps();
    });

    Schema::create('loyalty_transactions', function (Blueprint $t) {
        $t->id();
        $t->foreignId('customer_id')->constrained()->cascadeOnDelete();
        $t->enum('type', ['earn', 'redeem', 'adjust']);
        $t->integer('points');
        $t->string('reason')->nullable();
        $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
        $t->timestamps();
    });
    }

    
    public function down(): void
    {
        Schema::dropIfExists('loyalty_tables');
    }
};
