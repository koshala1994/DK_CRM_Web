<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\CustomerGroup;
use App\Models\LoyaltyMessage;
use App\Models\LoyaltyTransaction;
use App\Models\Sale;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    private function ranges(string $p): array
    {
        return match ($p) {
            'last_month' => [
                now()->subMonthNoOverflow()->startOfMonth(), now()->subMonthNoOverflow()->endOfMonth(),
                now()->subMonthsNoOverflow(2)->startOfMonth(), now()->subMonthsNoOverflow(2)->endOfMonth(),
            ],
            'year' => [
                now()->startOfYear(), now()->endOfYear(),
                now()->subYear()->startOfYear(), now()->subYear()->endOfYear(),
            ],
            default => [
                now()->startOfMonth(), now()->endOfMonth(),
                now()->subMonthNoOverflow()->startOfMonth(), now()->subMonthNoOverflow()->endOfMonth(),
            ],
        };
    }

    private function growth($now, $prev): float
    {
        return $prev > 0 ? round((($now - $prev) / $prev) * 100, 1) : ($now > 0 ? 100.0 : 0.0);
    }

    public function index(Request $r)
    {
        [$from, $to, $pFrom, $pTo] = $this->ranges($r->period ?? 'month');

        // ---- stat cards ----
        $newCust  = Customer::whereBetween('created_at', [$from, $to])->count();
        $prevCust = Customer::whereBetween('created_at', [$pFrom, $pTo])->count();

        $newLoy  = Customer::where('is_loyalty', true)->whereBetween('created_at', [$from, $to])->count();
        $prevLoy = Customer::where('is_loyalty', true)->whereBetween('created_at', [$pFrom, $pTo])->count();

        $sales     = (float) Sale::whereBetween('created_at', [$from, $to])->sum('amount');
        $prevSales = (float) Sale::whereBetween('created_at', [$pFrom, $pTo])->sum('amount');

        $earn     = (int) LoyaltyTransaction::where('type', 'earn')->whereBetween('created_at', [$from, $to])->sum('points');
        $prevEarn = (int) LoyaltyTransaction::where('type', 'earn')->whereBetween('created_at', [$pFrom, $pTo])->sum('points');

        $totalCustomers = Customer::count();
        $loyaltyMembers = Customer::where('is_loyalty', true)->count();

        // ---- loyalty overview ----
        $groups = CustomerGroup::withCount('customers')->orderByDesc('customers_count')->limit(3)->get()
            ->map(fn ($g) => [
                'id' => $g->id, 'name' => $g->name, 'color' => $g->color,
                'count' => $g->customers_count,
                'percent' => $totalCustomers ? round($g->customers_count / $totalCustomers * 100) : 0,
            ]);

        // ---- top customers ----
        $top = Customer::where('is_loyalty', true)->orderByDesc('points')->limit(3)->get(['id', 'name', 'phone', 'points']);

        return [
            'stats' => [
                'total_customers' => $totalCustomers,
                'customers_growth' => $this->growth($newCust, $prevCust),
                'loyalty_members' => $loyaltyMembers,
                'loyalty_growth' => $this->growth($newLoy, $prevLoy),
                'total_sales' => $sales,
                'sales_growth' => $this->growth($sales, $prevSales),
                'total_points' => (int) Customer::sum('points'),
                'points_growth' => $this->growth($earn, $prevEarn),
            ],
            'overview' => [
                'loyalty_rate' => $totalCustomers ? round($loyaltyMembers / $totalCustomers * 100) : 0,
                'groups' => $groups,
            ],
            'top_customers' => $top,
            'activity' => $this->activity(),
        ];
    }

    public function trend(Request $r)
    {
        $months = in_array((int) $r->months, [6, 12]) ? (int) $r->months : 6;
        $out = [];

        for ($i = $months - 1; $i >= 0; $i--) {
            $start = now()->startOfMonth()->subMonthsNoOverflow($i);
            $end = $start->copy()->endOfMonth();

            $out[] = [
                'month'  => $start->format('M'),
                'sales'  => (float) Sale::whereBetween('created_at', [$start, $end])->sum('amount'),
                'points' => (int) LoyaltyTransaction::where('type', 'earn')->whereBetween('created_at', [$start, $end])->sum('points'),
            ];
        }
        return $out;
    }

    private function activity()
    {
        $sales = Sale::with('customer:id,name')->latest()->limit(4)->get()->map(fn ($s) => [
            'kind' => 'sale',
            'title' => 'New sale – Rs. ' . number_format($s->amount),
            'sub' => 'by ' . ($s->customer?->name ?? 'Walk-in customer'),
            'at' => $s->created_at,
        ]);

        $tx = LoyaltyTransaction::with('customer:id,name')->latest()->limit(6)->get()->map(fn ($t) => [
            'kind' => $t->type === 'earn' ? 'points' : 'redeem',
            'title' => $t->type === 'earn' ? "Points Added – {$t->points} pts" : "Reward Redeemed – {$t->points} pts",
            'sub' => ($t->type === 'earn' ? 'to ' : 'by ') . ($t->customer?->name ?? '-'),
            'at' => $t->created_at,
        ]);

        $msg = LoyaltyMessage::latest()->limit(3)->get()->map(fn ($m) => [
            'kind' => 'message',
            'title' => 'Loyalty Message Sent',
            'sub' => "{$m->recipients} customers • " . strtoupper($m->channel),
            'at' => $m->created_at,
        ]);

        return $sales->concat($tx)->concat($msg)->sortByDesc('at')->take(4)->values();
    }
}