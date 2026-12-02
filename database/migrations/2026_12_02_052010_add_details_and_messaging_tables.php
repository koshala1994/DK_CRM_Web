<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('customers', function (Blueprint $t) {
            $t->string('nic', 12)->nullable()->unique();
            $t->date('birthday')->nullable()->index();
            $t->enum('gender', ['male', 'female', 'other'])->nullable();
            $t->string('address')->nullable();
            $t->string('whatsapp')->nullable();
            $t->boolean('sms_opt_in')->default(true);
        });

        Schema::create('message_templates', function (Blueprint $t) {
            $t->id();
            $t->string('name');
            $t->text('body');
            $t->enum('type', ['general', 'birthday'])->default('general');
            $t->enum('audience', ['all', 'birthday_today', 'group'])->default('all');
            $t->boolean('is_active')->default(true);
            $t->foreignId('created_by')->nullable()->constrained('users')->nullOnDelete();
            $t->timestamps();
        });

        Schema::create('message_logs', function (Blueprint $t) {
            $t->id();
            $t->foreignId('customer_id')->constrained()->cascadeOnDelete();
            $t->foreignId('template_id')->nullable()->constrained('message_templates')->nullOnDelete();
            $t->string('kind')->default('general'); // general | birthday
            $t->string('channel')->default('sms');
            $t->string('phone');
            $t->text('body');
            $t->string('status')->default('sent'); // sent | failed
            $t->text('error')->nullable();
            $t->timestamp('sent_at')->nullable();
            $t->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('message_logs');
        Schema::dropIfExists('message_templates');
        Schema::table('customers', fn (Blueprint $t) =>
            $t->dropColumn(['nic', 'birthday', 'gender', 'address', 'whatsapp', 'sms_opt_in']));
    }
};