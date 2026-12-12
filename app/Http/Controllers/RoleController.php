<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Validation\Rule;
use Spatie\Permission\Models\Role;
use Spatie\Permission\Models\Permission;

class RoleController extends Controller
{
    public function tree() { return config('permission_tree'); }

     public function meta()
    {
        return [
            'tree'        => config('permission_tree'),
            'permissions' => Permission::orderBy('name')->pluck('name'),
        ];
    }

    public function index()
    {
        return Role::with('permissions:id,name')->withCount('users')->get()->map(fn ($r) => [
            'id' => $r->id,
            'name' => $r->name,
            'users_count' => $r->users_count,
            'permissions' => $r->permissions->pluck('name'),
        ]);
    }

    public function store(Request $r)
    {
        $data = $r->validate([
            'name' => 'required|string|unique:roles,name',
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);
        $role = Role::create(['name' => $data['name'], 'guard_name' => 'web']);
        $role->syncPermissions($data['permissions'] ?? []);
        return response()->json($role, 201);
    }

    public function update(Request $r, Role $role)
    {
        abort_if($role->name === 'Super Admin', 403, 'Super Admin role eka edit karanna ba');
        $data = $r->validate([
            'name' => ['required', 'string', Rule::unique('roles', 'name')->ignore($role->id)],
            'permissions' => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);
        $role->update(['name' => $data['name']]);
        $role->syncPermissions($data['permissions'] ?? []);
        return $role;
    }

    public function destroy(Role $role)
    {
        abort_if($role->name === 'Super Admin', 403, 'Super Admin role eka delete karanna ba');
        abort_if($role->users()->count() > 0, 422, 'Meka user kenekta assign wela thiyenawa');
        $role->delete();
        return response()->noContent();
    }
}