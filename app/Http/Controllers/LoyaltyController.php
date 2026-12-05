<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\CustomerGroup;
use App\Models\LoyaltyMessage;
use App\Models\LoyaltyTransaction;
use App\Models\MessageTemplate;
use App\Services\MessageService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class LoyaltyController extends Controller
{
    private function growth($now, $prev): float
    {
        return $prev > 0 ? round((($now - $prev) / $prev) * 100, 1) : ($now > 0 ? 100 : 0);
    }

    public function summary()
    {
        $m  = now()->startOfMonth();
        $pm = now()->subMonth()->startOfMonth();

        $custNow  = Customer::where('is_loyalty', true)->where('created_at', '>=', $m)->count();
        $custPrev = Customer::where('is_loyalty', true)->whereBetween('created_at', [$pm, $m])->count();

        $earn = fn ($from, $to = null) => (int) LoyaltyTransaction::where('type', 'earn')
            ->where('created_at', '>=', $from)->when($to, fn ($q) => $q->where('created_at', '<', $to))->sum('points');
        $redeem = fn ($from, $to = null) => (int) LoyaltyTransaction::where('type', 'redeem')
            ->where('created_at', '>=', $from)->when($to, fn ($q) => $q->where('created_at', '<', $to))->sum('points');

        $spent = (float) Customer::sum('total_spent');
        $earned = (int) LoyaltyTransaction::where('type', 'earn')->sum('points');
        $rate = $spent > 0 ? round($earned / $spent * 100, 1) : 0;

        return [
            'loyalty_customers' => Customer::where('is_loyalty', true)->count(),
            'customers_growth'  => $this->growth($custNow, $custPrev),
            'total_points'      => (int) Customer::sum('points'),
            'points_growth'     => $this->growth($earn($m), $earn($pm, $m)),
            'points_redeemed'   => (int) LoyaltyTransaction::where('type', 'redeem')->sum('points'),
            'redeemed_growth'   => $this->growth($redeem($m), $redeem($pm, $m)),
            'reward_rate'       => $rate,
            'rate_growth'       => 0,
        ];
    }

    public function groups()
    {
        return CustomerGroup::orderBy('name')->get(['id', 'name']);
    }

    public function customers(Request $r)
    {
        return Customer::with('group:id,name')
            ->where('is_loyalty', true)
            ->when($r->group, fn ($q) => $q->where('customer_group_id', $r->group))
            ->when($r->search, fn ($q) => $q->where(fn ($w) =>
                $w->where('name', 'like', "%{$r->search}%")->orWhere('phone', 'like', "%{$r->search}%")))
            ->orderByDesc('points')
            ->paginate(5);
    }

    // dropdown walata (okkoma loyalty customers)
    public function customerOptions()
    {
        return Customer::where('is_loyalty', true)->orderBy('name')->get(['id', 'name']);
    }

    public function chart(Request $r)
    {
        $months = (int) ($r->months ?? 6);
        $out = [];
        for ($i = $months - 1; $i >= 0; $i--) {
            $end = now()->subMonths($i)->endOfMonth();
            $earn   = LoyaltyTransaction::where('type', 'earn')->where('created_at', '<=', $end)->sum('points');
            $redeem = LoyaltyTransaction::where('type', 'redeem')->where('created_at', '<=', $end)->sum('points');
            $out[] = ['month' => $end->format('M'), 'points' => (int) ($earn - $redeem)];
        }
        return $out;
    }

    public function activity()
    {
        $tx = LoyaltyTransaction::with('customer:id,name')->latest()->limit(5)->get()->map(fn ($t) => [
            'kind' => $t->type,
            'text' => $t->type === 'earn'
                ? "{$t->points} points added to {$t->customer?->name}"
                : "Redeemed {$t->points} points" . ($t->reason ? " - {$t->reason}" : ''),
            'sub'  => $t->type === 'redeem' ? $t->customer?->name : $t->reason,
            'at'   => $t->created_at,
        ]);

        $msg = LoyaltyMessage::latest()->limit(5)->get()->map(fn ($m) => [
            'kind' => 'message',
            'text' => "Loyalty message sent to {$m->recipients} customers",
            'sub'  => null,
            'at'   => $m->created_at,
        ]);

        return $tx->concat($msg)->sortByDesc('at')->take(5)->values();
    }

    public function templates()
    {
        return \App\Models\MessageTemplate::where('is_active', true)->orderBy('type')->orderBy('name')->get();
    }

    public function audienceCount(Request $r, MessageService $svc)
    {
        return ['count' => $svc->audience($r->audience ?? 'all', $r->group_id)->count()];
    }

    public function sendMessage(Request $r, MessageService $svc)
    {
        $data = $r->validate([
            'template_id' => 'nullable|exists:message_templates,id',
            'body'        => 'required|string|max:640',
            'channel'     => 'required|in:sms,whatsapp',
            'audience'    => 'required|in:all,birthday_today,group',
            'group_id'    => 'nullable|required_if:audience,group|exists:customer_groups,id',
        ]);

        $customers = $svc->audience($data['audience'], $data['group_id'] ?? null);
        abort_if($customers->isEmpty(), 422, 'Yawanna customers kenek nehe (birthday ada nathi wenna puluwan)');

        $kind = $data['audience'] === 'birthday_today' ? 'birthday' : 'general';
        $res = $svc->dispatch($customers, $data['body'], $data['channel'], $data['template_id'] ?? null, $kind);

        LoyaltyMessage::create([
            'template' => $data['template_id'] ?? null, 'body' => $data['body'],
            'channel' => $data['channel'], 'recipients' => $res['sent'], 'sent_by' => auth()->id(),
        ]);

        return ['message' => "{$res['sent']} sent, {$res['failed']} failed"];
    }

    public function addPoints(Request $r)
    {
        $data = $r->validate([
            'customer_id' => 'required|exists:customers,id',
            'points'      => 'required|integer|min:1',
            'reason'      => 'nullable|string|max:255',
        ]);

        DB::transaction(function () use ($data) {
            Customer::where('id', $data['customer_id'])->increment('points', $data['points']);
            LoyaltyTransaction::create($data + ['type' => 'earn', 'created_by' => auth()->id()]);
        });

        return ['message' => 'Points added'];
    }

    public function redeem(Request $r)
    {
        $data = $r->validate([
            'customer_id' => 'required|exists:customers,id',
            'points'      => 'required|integer|min:1',
            'reason'      => 'nullable|string|max:255',
        ]);

        DB::transaction(function () use ($data) {
            $c = Customer::lockForUpdate()->findOrFail($data['customer_id']);
            abort_if($c->points < $data['points'], 422, 'Customer ta madi points naha');
            $c->decrement('points', $data['points']);
            LoyaltyTransaction::create($data + ['type' => 'redeem', 'created_by' => auth()->id()]);
        });

        return ['message' => 'Points redeemed'];
    }
}