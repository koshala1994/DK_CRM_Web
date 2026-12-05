<?php

namespace App\Http\Controllers;

use App\Models\Customer;
use App\Models\CustomerGroup;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class CustomerController extends Controller
{
    private function rules(?int $id = null): array
    {
        return [
            'name'              => 'required|string|max:120',
            'nic'               => ['nullable', 'regex:/^([0-9]{9}[vVxX]|[0-9]{12})$/', Rule::unique('customers', 'nic')->ignore($id)],
            'birthday'          => 'nullable|date|before:today',
            'gender'            => 'nullable|in:male,female,other',
            'phone'             => ['required', 'string', 'max:20', Rule::unique('customers', 'phone')->ignore($id)],
            'whatsapp'          => 'nullable|string|max:20',
            'email'             => 'nullable|email|max:120',
            'address'           => 'nullable|string|max:255',
            'customer_group_id' => 'nullable|exists:customer_groups,id',
            'is_loyalty'        => 'boolean',
            'sms_opt_in'        => 'boolean',
            'status'            => 'in:active,inactive',
        ];
    }

    public function groups()
    {
        return CustomerGroup::orderBy('name')->get(['id', 'name']);
    }

    public function index(Request $r)
    {
        return Customer::with('group:id,name')
            ->when($r->search, fn ($q) => $q->where(fn ($w) => $w
                ->where('name', 'like', "%{$r->search}%")
                ->orWhere('phone', 'like', "%{$r->search}%")
                ->orWhere('nic', 'like', "%{$r->search}%")
                ->orWhere('email', 'like', "%{$r->search}%")))
            ->latest()
            ->paginate(10);
    }

    public function show(Customer $customer)
    {
        return $customer->load('group:id,name');
    }

    public function store(Request $r)
    {
        $data = $r->validate($this->rules());
        return response()->json(Customer::create($data), 201);
    }

    public function update(Request $r, Customer $customer)
    {
        $customer->update($r->validate($this->rules($customer->id)));
        return $customer;
    }

    public function destroy(Customer $customer)
    {
        $customer->delete();
        return response()->noContent();
    }
}