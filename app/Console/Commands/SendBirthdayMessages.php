<?php

namespace App\Console\Commands;

use App\Models\MessageLog;
use App\Models\MessageTemplate;
use App\Services\MessageService;
use Illuminate\Console\Command;

class SendBirthdayMessages extends Command
{
    protected $signature = 'loyalty:send-birthdays';
    protected $description = 'Ada dawase birthday thiyena customers ta birthday SMS yawanawa';

    public function handle(MessageService $svc): int
    {
        $tpl = MessageTemplate::where('type', 'birthday')->where('is_active', true)->first();
        if (!$tpl) { $this->warn('Active birthday template ekak nehe'); return self::SUCCESS; }

        // eka dawasata ekakata dedenekata yawanna epa
        $already = MessageLog::where('kind', 'birthday')->whereDate('sent_at', today())->pluck('customer_id');

        $customers = $svc->audience('birthday_today')->reject(fn ($c) => $already->contains($c->id));

        $res = $svc->dispatch($customers, $tpl->body, 'sms', $tpl->id, 'birthday');
        $this->info("Birthday messages: {$res['sent']} sent, {$res['failed']} failed");

        return self::SUCCESS;
    }
}