<?php

namespace App\Http\Controllers;

use App\Models\Location;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;

class UserManagementController extends Controller
{
    private function shape(User $u): array
    {
        return [
            'id'          => $u->id,
            'name'        => $u->name,
            'email'       => $u->email,
            'is_active'   => (bool) $u->is_active,
            'location_id' => $u->location_id,
            'location'    => $u->location?->name,
            'role'        => $u->roles->first()?->name,
            'avatar_url'  => $u->avatar_url ?? null,
            'created_at'  => $u->created_at,
        ];
    }

    // roles saha locations (select walata)
    public function meta()
    {
        return [
            'roles' => Role::withCount('permissions')->orderBy('name')->get()->map(fn ($r) => [
                'id'                => $r->id,
                'name'              => $r->name,
                'permissions_count' => $r->permissions_count,
            ]),
            'locations' => Location::orderBy('name')->get(['id', 'name']),
        ];
    }

    public function index(Request $request)
    {
        return User::with(['roles', 'location'])
            ->when($request->query('search'), fn ($q, $s) => $q->where(fn ($w) => $w->where('name', 'like', "%$s%")->orWhere('email', 'like', "%$s%")))
            ->when($request->query('role'), fn ($q, $r) => $q->role($r))
            ->orderBy('name')->get()
            ->map(fn ($u) => $this->shape($u));
    }

    private function rules(?User $user = null): array
    {
        return [
            'name'        => 'required|string|max:120',
            'email'       => ['required', 'email', 'max:150', Rule::unique('users', 'email')->ignore($user?->id)],
            'password'    => [$user ? 'nullable' : 'required', 'string', 'min:8', 'max:100'],
            'role'        => 'required|string|exists:roles,name',
            'location_id' => 'nullable|exists:locations,id',
            'is_active'   => 'required|boolean',
        ];
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());

        $user = User::create([
            'name'        => $data['name'],
            'email'       => $data['email'],
            'password'    => Hash::make($data['password']),
            'location_id' => $data['location_id'] ?? null,
            'is_active'   => $data['is_active'],
        ]);
        $user->syncRoles([$data['role']]);

        return $this->shape($user->fresh(['roles', 'location']));
    }

    public function update(Request $request, User $user)
    {
        $data = $request->validate($this->rules($user));

        if ($user->id === $request->user()->id && !$data['is_active']) {
            abort(422, 'Oyage account eka oyatama deactivate karanna bae.');
        }

        $user->fill([
            'name'        => $data['name'],
            'email'       => $data['email'],
            'location_id' => $data['location_id'] ?? null,
            'is_active'   => $data['is_active'],
        ]);
        if (!empty($data['password'])) $user->password = Hash::make($data['password']);
        $user->save();

        $user->syncRoles([$data['role']]);
        if (!$user->is_active) $user->tokens()->delete();

        return $this->shape($user->fresh(['roles', 'location']));
    }

    public function status(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) abort(422, 'Oyage account eka oyatama deactivate karanna bae.');

        $user->update(['is_active' => !$user->is_active]);
        if (!$user->is_active) $user->tokens()->delete();

        return $this->shape($user->fresh(['roles', 'location']));
    }

    public function destroy(Request $request, User $user)
    {
        if ($user->id === $request->user()->id) abort(422, 'Oyage account eka oyatama delete karanna bae.');

        $user->tokens()->delete();
        $user->delete();

        return response()->noContent();
    }
}