<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('loyalty_settings', function (Blueprint $t) {
            $t->id();
            $t->boolean('program_enabled')->default(true);

            // earn
            $t->unsignedInteger('rupees_per_point')->default(100);   // Rs 100 = 1 point
            $t->decimal('silver_multiplier', 4, 2)->default(1.25);
            $t->decimal('gold_multiplier', 4, 2)->default(1.50);

            // redeem
            $t->decimal('point_value', 8, 2)->default(1);            // 1 point = Rs 1
            $t->unsignedInteger('min_redeem_points')->default(100);
            $t->unsignedTinyInteger('max_redeem_percent')->default(50); // bill eke % ekak witharai
            $t->unsignedSmallInteger('points_expiry_months')->default(0); // 0 = nathi wenne na

            // bonuses
            $t->unsignedInteger('welcome_points')->default(100);
            $t->unsignedInteger('birthday_points')->default(50);

            // tiers (lifetime points)
            $t->unsignedInteger('silver_min_points')->default(1000);
            $t->unsignedInteger('gold_min_points')->default(5000);

            // messaging
            $t->boolean('birthday_sms_enabled')->default(true);

            $t->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('loyalty_settings');
    }
};
