<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('customer_groups', function (Blueprint $t) {
            $t->string('description')->nullable();
            $t->decimal('discount_percent', 5, 2)->default(0);
            $t->decimal('points_multiplier', 4, 2)->default(1);
            $t->string('color', 7)->default('#2563eb');
            $t->boolean('is_active')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('customer_groups', fn (Blueprint $t) =>
            $t->dropColumn(['description', 'discount_percent', 'points_multiplier', 'color', 'is_active']));
    }
};