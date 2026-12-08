<?php

namespace App\Http\Controllers;

use App\Models\Company;
use App\Models\Location;

class SupportProfileController extends Controller
{
    public function show()
    {
        $company = Company::first();

        if (!$company) {
            return response()->json(['message' => 'Settings eke company details add karala nehe'], 404);
        }

        return [
            'company'   => $company->name,
            'contact'   => $company->contact_no,
            'locations' => Location::orderBy('name')->get(['id', 'name', 'address']),
        ];
    }
}