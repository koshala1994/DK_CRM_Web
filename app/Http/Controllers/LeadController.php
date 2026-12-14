<?php

namespace App\Http\Controllers;

use App\Models\Lead;
use App\Models\Location;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class LeadController extends Controller
{
    const STATUSES = ['new', 'contacted', 'qualified', 'proposal', 'won', 'lost'];
    const SOURCES  = ['walk-in', 'phone', 'facebook', 'whatsapp', 'website', 'referral', 'other'];

    private function shape(Lead $l): array
    {
        return [
            'id'           => $l->id,
            'name'         => $l->name,
            'phone'        => $l->phone,
            'email'        => $l->email,
            'source'       => $l->source,
            'status'       => $l->status,
            'assigned_to'  => $l->assigned_to,
            'assignee'     => $l->assignee?->name,
            'location_id'  => $l->location_id,
            'location'     => $l->location?->name,
            'follow_up_at' => $l->follow_up_at?->format('Y-m-d'),
            'notes'        => $l->notes,
            'created_at'   => $l->created_at,
        ];
    }

    public function meta()
    {
        return [
            'statuses'  => self::STATUSES,
            'sources'   => self::SOURCES,
            'users'     => User::where('is_active', true)->orderBy('name')->get(['id', 'name']),
            'locations' => Location::orderBy('name')->get(['id', 'name']),
        ];
    }

    public function index(Request $request)
    {
        $q = Lead::with(['assignee', 'location'])
            ->when($request->query('search'), fn ($q, $s) => $q->where(fn ($w) =>
                $w->where('name', 'like', "%$s%")->orWhere('phone', 'like', "%$s%")->orWhere('email', 'like', "%$s%")))
            ->when($request->query('status'), fn ($q, $v) => $q->where('status', $v))
            ->when($request->query('source'), fn ($q, $v) => $q->where('source', $v))
            ->when($request->query('assigned_to'), fn ($q, $v) => $q->where('assigned_to', $v))
            ->when($request->query('location_id'), fn ($q, $v) => $q->where('location_id', $v));

        return [
            'leads'  => $q->latest()->get()->map(fn ($l) => $this->shape($l)),
            // status chips walata (filter nathuwa total counts)
            'counts' => Lead::selectRaw('status, count(*) as c')->groupBy('status')->pluck('c', 'status'),
        ];
    }

    private function rules(): array
    {
        return [
            'name'         => 'required|string|max:120',
            'phone'        => 'nullable|string|max:30',
            'email'        => 'nullable|email|max:150',
            'source'       => ['required', Rule::in(self::SOURCES)],
            'status'       => ['required', Rule::in(self::STATUSES)],
            'assigned_to'  => 'nullable|exists:users,id',
            'location_id'  => 'nullable|exists:locations,id',
            'follow_up_at' => 'nullable|date',
            'notes'        => 'nullable|string|max:2000',
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        $data['created_by'] = $request->user()->id;

        return $this->shape(Lead::create($data)->load(['assignee', 'location']));
    }

    public function update(Request $request, Lead $lead)
    {
        $lead->update($request->validate($this->rules()));
        return $this->shape($lead->fresh(['assignee', 'location']));
    }

    public function status(Request $request, Lead $lead)
    {
        $data = $request->validate(['status' => ['required', Rule::in(self::STATUSES)]]);
        $lead->update($data);
        return $this->shape($lead->fresh(['assignee', 'location']));
    }

    public function destroy(Lead $lead)
    {
        $lead->delete();
        return response()->noContent();
    }
}