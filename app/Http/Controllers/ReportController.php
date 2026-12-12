<?php

namespace App\Http\Controllers;

use App\Models\LoyaltySetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class ReportController extends Controller
{
    private const EARN   = "('earn','earned','add')";
    private const REDEEM = "('redeem','redeemed')";

    private function range(Request $r): array
    {
        $from = ($r->query('from') ?: now()->startOfMonth()->toDateString()) . ' 00:00:00';
        $to   = ($r->query('to') ?: now()->toDateString()) . ' 23:59:59';
        return [$from, $to];
    }

    private function col(string $table, array $candidates): ?string
    {
        foreach ($candidates as $c) {
            if (Schema::hasColumn($table, $c)) return $c;
        }
        return null;
    }

    private function nameOf($r): string
    {
        $n = trim(($r->first_name ?? '') . ' ' . ($r->last_name ?? ''));
        return $n !== '' ? $n : ($r->name ?? $r->full_name ?? '—');
    }

    private function phoneOf($r): string
    {
        foreach (['contact_no', 'contact', 'phone', 'mobile'] as $c) {
            if (!empty($r->$c)) return (string) $r->$c;
        }
        return '';
    }

    // ---------------- SALES ----------------
    public function sales(Request $request)
    {
        [$from, $to] = $this->range($request);
        $amt = $this->col('sales', ['total', 'amount', 'grand_total', 'total_amount']) ?? 'total';
        $loc = $request->query('location_id');

        $daily = DB::table('sales')
            ->whereBetween('created_at', [$from, $to])
            ->when($loc, fn ($q) => $q->where('location_id', $loc))
            ->selectRaw("DATE(created_at) as d, COUNT(*) as cnt, COALESCE(SUM($amt),0) as total")
            ->groupBy('d')->orderBy('d')->get();

        $byLocation = DB::table('sales')
            ->leftJoin('locations', 'locations.id', '=', 'sales.location_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->selectRaw("COALESCE(locations.name,'Unassigned') as name, COUNT(*) as cnt, COALESCE(SUM(sales.$amt),0) as total")
            ->groupBy('locations.name')->orderByDesc('total')->get();

        $total = (float) $daily->sum('total');
        $count = (int) $daily->sum('cnt');
        $best  = $daily->sortByDesc('total')->first();

        return [
            'daily'       => $daily,
            'by_location' => $byLocation,
            'totals'      => [
                'total'    => $total,
                'count'    => $count,
                'average'  => $count ? round($total / $count, 2) : 0,
                'best_day' => $best ? ['date' => $best->d, 'total' => (float) $best->total] : null,
            ],
        ];
    }

    // ---------------- LOYALTY ----------------
    public function loyalty(Request $request)
    {
        [$from, $to] = $this->range($request);
        $loc = $request->query('location_id');
        $E = self::EARN;
        $R = self::REDEEM;

        $earnedExpr   = "COALESCE(SUM(CASE WHEN type IN $E THEN ABS(points) ELSE 0 END),0)";
        $redeemedExpr = "COALESCE(SUM(CASE WHEN type IN $R THEN ABS(points) ELSE 0 END),0)";

        $daily = DB::table('loyalty_transactions')
            ->whereBetween('created_at', [$from, $to])
            ->when($loc, fn ($q) => $q->where('location_id', $loc))
            ->selectRaw("DATE(created_at) as d, $earnedExpr as earned, $redeemedExpr as redeemed")
            ->groupBy('d')->orderBy('d')->get();

        $byLocation = DB::table('loyalty_transactions as t')
            ->leftJoin('locations as l', 'l.id', '=', 't.location_id')
            ->whereBetween('t.created_at', [$from, $to])
            ->selectRaw("COALESCE(l.name,'Unassigned') as name,
                COALESCE(SUM(CASE WHEN t.type IN $E THEN ABS(t.points) ELSE 0 END),0) as earned,
                COALESCE(SUM(CASE WHEN t.type IN $R THEN ABS(t.points) ELSE 0 END),0) as redeemed")
            ->groupBy('l.name')->orderByDesc('earned')->get();

        // top customers (range eke)
        $topRows = DB::table('loyalty_transactions')
            ->whereBetween('created_at', [$from, $to])
            ->when($loc, fn ($q) => $q->where('location_id', $loc))
            ->selectRaw("customer_id, $earnedExpr as earned, $redeemedExpr as redeemed")
            ->groupBy('customer_id')->orderByDesc('earned')->limit(10)->get();

        $customers = DB::table('customers')->whereIn('id', $topRows->pluck('customer_id'))->get()->keyBy('id');
        $top = $topRows->map(fn ($r) => [
            'name'     => isset($customers[$r->customer_id]) ? $this->nameOf($customers[$r->customer_id]) : '—',
            'phone'    => isset($customers[$r->customer_id]) ? $this->phoneOf($customers[$r->customer_id]) : '',
            'earned'   => (int) $r->earned,
            'redeemed' => (int) $r->redeemed,
        ]);

        // tiers (lifetime points, all time) - Loyalty Settings walin
        $s = LoyaltySetting::current();
        $life = DB::table('loyalty_transactions')
            ->selectRaw("customer_id, $earnedExpr as life")->groupBy('customer_id')->get();
        $tiers = ['Bronze' => 0, 'Silver' => 0, 'Gold' => 0];
        foreach ($life as $row) $tiers[$s->tierFor((int) $row->life)]++;
        $tiers['Bronze'] += max(0, DB::table('customers')->count() - $life->count());

        $earned   = (int) $daily->sum('earned');
        $redeemed = (int) $daily->sum('redeemed');

        return [
            'daily'       => $daily,
            'by_location' => $byLocation,
            'top'         => $top,
            'tiers'       => collect($tiers)->map(fn ($v, $k) => ['name' => $k, 'value' => $v])->values(),
            'totals'      => [
                'earned'   => $earned,
                'redeemed' => $redeemed,
                'net'      => $earned - $redeemed,
                'rate'     => $earned ? round($redeemed / $earned * 100, 1) : 0,
            ],
        ];
    }

    // ---------------- CUSTOMERS ----------------
    public function customers(Request $request)
    {
        [$from, $to] = $this->range($request);
        $gc = $this->col('customers', ['customer_group_id', 'group_id']);

        $daily = DB::table('customers')
            ->whereBetween('created_at', [$from, $to])
            ->selectRaw('DATE(created_at) as d, COUNT(*) as cnt')
            ->groupBy('d')->orderBy('d')->get();

        $byGroup = collect();
        $groups = collect();
        if ($gc && Schema::hasTable('customer_groups')) {
            $groups = DB::table('customer_groups')->pluck('name', 'id');
            $byGroup = DB::table('customers')
                ->leftJoin('customer_groups', 'customer_groups.id', '=', "customers.$gc")
                ->whereBetween('customers.created_at', [$from, $to])
                ->selectRaw("COALESCE(customer_groups.name,'No group') as name, COUNT(*) as cnt")
                ->groupBy('customer_groups.name')->orderByDesc('cnt')->get();
        }

        $recent = DB::table('customers')
            ->whereBetween('created_at', [$from, $to])
            ->orderByDesc('created_at')->limit(100)->get()
            ->map(fn ($c) => [
                'name'   => $this->nameOf($c),
                'phone'  => $this->phoneOf($c),
                'group'  => $gc ? ($groups[$c->$gc] ?? '') : '',
                'joined' => $c->created_at,
            ]);

        return [
            'daily'    => $daily,
            'by_group' => $byGroup,
            'recent'   => $recent,
            'totals'   => [
                'new'   => (int) $daily->sum('cnt'),
                'total' => DB::table('customers')->count(),
            ],
        ];
    }
}