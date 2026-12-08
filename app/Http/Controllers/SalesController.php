<?php

namespace App\Http\Controllers;

use App\Models\Location;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

class SalesController extends Controller
{
    public function overview(Request $request)
    {
        $from = ($request->query('from') ?: now()->startOfMonth()->toDateString()) . ' 00:00:00';
        $to   = ($request->query('to')   ?: now()->toDateString()) . ' 23:59:59';

        // sales amount column eka auto
        $amountCol = collect(['total', 'amount', 'grand_total', 'total_amount'])
            ->first(fn ($c) => Schema::hasColumn('sales', $c)) ?? 'total';

        $sales = DB::table('sales')
            ->whereBetween('created_at', [$from, $to])
            ->selectRaw("location_id, COUNT(*) as cnt, COALESCE(SUM($amountCol),0) as total")
            ->groupBy('location_id')->get()->keyBy('location_id');

        $points = DB::table('loyalty_transactions')
            ->whereBetween('created_at', [$from, $to])
            ->selectRaw("location_id,
                COALESCE(SUM(CASE WHEN type IN ('earn','earned','add') THEN ABS(points) ELSE 0 END),0) as earned,
                COALESCE(SUM(CASE WHEN type IN ('redeem','redeemed') THEN ABS(points) ELSE 0 END),0) as redeemed")
            ->groupBy('location_id')->get()->keyBy('location_id');

        $row = fn ($id, $name, $address) => [
            'id'          => $id,
            'name'        => $name,
            'address'     => $address,
            'sales_count' => (int) ($sales[$id]->cnt ?? 0),
            'sales_total' => (float) ($sales[$id]->total ?? 0),
            'earned'      => (int) ($points[$id]->earned ?? 0),
            'redeemed'    => (int) ($points[$id]->redeemed ?? 0),
        ];

        $locations = Location::orderBy('name')->get()->map(fn ($l) => $row($l->id, $l->name, $l->address))->values();

        // location nathi sales (unassigned)
        if (isset($sales[null]) || isset($points[null])) {
            $locations->push($row(null, 'Unassigned', ''));
        }

        $recent = DB::table('sales')
            ->leftJoin('locations', 'locations.id', '=', 'sales.location_id')
            ->whereBetween('sales.created_at', [$from, $to])
            ->when($request->query('location_id'), fn ($q, $id) => $q->where('sales.location_id', $id))
            ->orderByDesc('sales.created_at')->limit(15)
            ->select('sales.id', DB::raw("sales.$amountCol as total"), 'sales.created_at', 'locations.name as location')
            ->get();

        return [
            'locations' => $locations,
            'recent'    => $recent,
            'totals'    => [
                'sales_total' => $locations->sum('sales_total'),
                'sales_count' => $locations->sum('sales_count'),
                'earned'      => $locations->sum('earned'),
                'redeemed'    => $locations->sum('redeemed'),
            ],
        ];
    }
}