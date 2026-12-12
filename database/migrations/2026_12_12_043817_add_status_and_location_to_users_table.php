<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $t) {
            if (!Schema::hasColumn('users', 'is_active')) $t->boolean('is_active')->default(true);
            if (!Schema::hasColumn('users', 'location_id')) {
                $t->foreignId('location_id')->nullable()->constrained()->nullOnDelete();
            }
        });
    }

    public function down(): void {}
};