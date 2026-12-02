<?php

namespace App\Services;

use App\Models\Customer;
use App\Models\MessageLog;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MessageService
{
    /** {name}, {first_name} wage placeholders replace karanawa */
    public static function render(string $body, Customer $c): string
    {
        $first = explode(' ', trim($c->name))[0];

        return strtr($body, [
            '{name}'       => $c->name,
            '{first_name}' => $first,
            '{points}'     => (string) $c->points,
            '{phone}'      => $c->phone,
            '{nic}'        => (string) $c->nic,
        ]);
    }

    /** Kawuruta yawannada kiyala customers list eka */
    public function audience(string $audience, $groupId = null): Collection
    {
        $q = Customer::where('is_loyalty', true)
            ->where('status', 'active')
            ->where('sms_opt_in', true);

        if ($audience === 'birthday_today') {
            $q->whereNotNull('birthday')
              ->whereMonth('birthday', now()->month)
              ->whereDay('birthday', now()->day);
        } elseif ($audience === 'group') {
            $q->where('customer_group_id', $groupId);
        }

        return $q->get();
    }

    public function dispatch(Collection $customers, string $body, string $channel, ?int $templateId, string $kind): array
    {
        $sent = 0;
        $failed = 0;

        foreach ($customers as $c) {
            $text = self::render($body, $c);
            $to = $channel === 'whatsapp' && $c->whatsapp ? $c->whatsapp : $c->phone;

            try {
                $this->send($to, $text, $channel);
                $status = 'sent'; $error = null; $sent++;
            } catch (\Throwable $e) {
                $status = 'failed'; $error = $e->getMessage(); $failed++;
            }

            MessageLog::create([
                'customer_id' => $c->id, 'template_id' => $templateId, 'kind' => $kind,
                'channel' => $channel, 'phone' => $to, 'body' => $text,
                'status' => $status, 'error' => $error, 'sent_at' => now(),
            ]);
        }

        return ['sent' => $sent, 'failed' => $failed];
    }

    private function normalize(string $phone): string
    {
        $p = preg_replace('/\D/', '', $phone);
        if (str_starts_with($p, '0')) $p = '94' . substr($p, 1);
        return $p; // 94771234567
    }

    private function send(string $to, string $message, string $channel): void
    {
        $cfg = config('services.sms');

        if ($channel === 'whatsapp' || $cfg['driver'] === 'log') {
            // WhatsApp ekata Meta WhatsApp Cloud API / Twilio connect karanna one. Dan log eka witharai.
            Log::info("[{$channel}] to {$to}: {$message}");
            return;
        }

        if ($cfg['driver'] === 'notify_lk') {
            $res = Http::asForm()->post('https://app.notify.lk/api/v1/send', [
                'user_id'   => $cfg['user_id'],
                'api_key'   => $cfg['api_key'],
                'sender_id' => $cfg['sender_id'],
                'to'        => $this->normalize($to),
                'message'   => $message,
            ]);
            if (!$res->ok() || ($res->json('status') ?? '') !== 'success') {
                throw new \RuntimeException($res->body());
            }
        }
    }
}