<?php

namespace App\Http\Controllers;

use App\Models\CustomerGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CustomerGroupController extends Controller
{
    private function rules(?int $id = null): array
    {
        return [
            'name'              => ['required', 'string', 'max:60', Rule::unique('customer_groups', 'name')->ignore($id)],
            'description'       => 'nullable|string|max:255',
            'discount_percent'  => 'required|numeric|min:0|max:100',
            'points_multiplier' => 'required|numeric|min:0|max:10',
            'color'             => ['required', 'regex:/^#[0-9a-fA-F]{6}$/'],
            'is_active'         => 'boolean',
        ];
    }

    // dropdown walata (customer form, loyalty filter)
    public function options()
    {
        return CustomerGroup::where('is_active', true)->orderBy('name')->get(['id', 'name']);
    }

    public function index()
    {
        return CustomerGroup::withCount('customers')->orderBy('name')->get();
    }

    public function store(Request $r)
    {
        return response()->json(CustomerGroup::create($r->validate($this->rules())), 201);
    }

    public function update(Request $r, CustomerGroup $group)
    {
        $group->update($r->validate($this->rules($group->id)));
        return $group;
    }

    public function destroy(CustomerGroup $group)
    {
        abort_if($group->customers()->count() > 0, 422, 'Me group eke customers innawa. Kalin ewa wena group ekakata move karanna.');
        $group->delete();
        return response()->noContent();
    }
}