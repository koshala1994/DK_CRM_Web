<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\LoyaltyTransaction;

class DashboardController extends Controller
{
    public function index()
    {
        return [
            'customers'      => Customer::count(),
            'loyalty'        => Customer::where('is_loyalty', true)->count(),
            'total_points'   => (int) Customer::sum('points'),
            'redeemed'       => (int) LoyaltyTransaction::where('type', 'redeem')->sum('points'),
            'total_spent'    => (float) Customer::sum('total_spent'),
            'top_customers'  => Customer::orderByDesc('points')->limit(5)->get(['id','name','phone','points']),
            'recent'         => LoyaltyTransaction::with('customer:id,name')->latest()->limit(5)->get(),
        ];
    }
}