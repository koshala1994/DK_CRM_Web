<?php

namespace App\Http\Controllers;

use App\Models\Company;
use Illuminate\Http\Request;

class SettingsController extends Controller
{
    private function shape(?Company $c): array
    {
        return ['name' => $c->name ?? '', 'contact_no' => $c->contact_no ?? ''];
    }

    public function company()
    {
        return $this->shape(Company::first());
    }

    public function updateCompany(Request $request)
    {
        $data = $request->validate([
            'name'       => 'required|string|max:150',
            'contact_no' => ['required', 'regex:/^[0-9+\-\s]{7,15}$/'],
        ]);

        $company = Company::first() ?? new Company();
        $company->fill($data)->save();

        return $this->shape($company);
    }
}