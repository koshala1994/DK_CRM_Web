<?php

namespace App\Http\Controllers;

use App\Models\LoyaltySetting;
use Illuminate\Http\Request;

class LoyaltySettingController extends Controller
{
    public function show()
    {
        return LoyaltySetting::current();
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'program_enabled'      => 'required|boolean',
            'rupees_per_point'     => 'required|integer|min:1|max:1000000',
            'silver_multiplier'    => 'required|numeric|min:1|max:10',
            'gold_multiplier'      => 'required|numeric|min:1|max:10',
            'point_value'          => 'required|numeric|min:0|max:100000',
            'min_redeem_points'    => 'required|integer|min:0|max:10000000',
            'max_redeem_percent'   => 'required|integer|min:1|max:100',
            'points_expiry_months' => 'required|integer|min:0|max:120',
            'welcome_points'       => 'required|integer|min:0|max:1000000',
            'birthday_points'      => 'required|integer|min:0|max:1000000',
            'silver_min_points'    => 'required|integer|min:1',
            'gold_min_points'      => 'required|integer|gt:silver_min_points',
            'birthday_sms_enabled' => 'required|boolean',
        ]);

        $settings = LoyaltySetting::current();
        $settings->update($data);

        return $settings->fresh();
    }
}