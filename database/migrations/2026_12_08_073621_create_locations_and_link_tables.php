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
    { Schema::create('locations', function (Blueprint $t) {
        $t->id();
        $t->string('name');      // Maharagama, Piliyandala, Homagama
        $t->string('address');
        $t->timestamps();
    });

    // company eke location eka dan locations table ekata giya
    if (Schema::hasColumn('companies', 'location')) {
        Schema::table('companies', fn (Blueprint $t) => $t->dropColumn('location'));
    }

    foreach (['sales', 'loyalty_transactions'] as $tbl) {
        if (Schema::hasTable($tbl) && !Schema::hasColumn($tbl, 'location_id')) {
            Schema::table($tbl, function (Blueprint $t) {
                $t->foreignId('location_id')->nullable()->constrained()->nullOnDelete();
            });
        }
    }
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('locations');
    }
};
