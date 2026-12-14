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
        return Role::with('permissions:id,name')->orderBy('name')->get()->map(function ($r) {
            return [
                'id'          => $r->id,
                'name'        => $r->name,
                'users_count' => \DB::table(config('permission.table_names.model_has_roles'))
                                    ->where('role_id', $r->id)->count(),
                'permissions' => $r->permissions->pluck('name')->values(),
            ];
        });
    }

   public function store(Request $request)
    {
        $data = $request->validate([
            'name'          => 'required|string|max:60|unique:roles,name',
            'permissions'   => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role = Role::create(['name' => $data['name'], 'guard_name' => 'web']);
        $role->syncPermissions($data['permissions'] ?? []);

        return $role->load('permissions:id,name');
    }

    public function update(Request $request, Role $role)
    {
        if ($role->name === 'Super Admin') abort(422, 'Super Admin role eka wenas karanna bae.');

        $data = $request->validate([
            'name'          => 'required|string|max:60|unique:roles,name,' . $role->id,
            'permissions'   => 'array',
            'permissions.*' => 'string|exists:permissions,name',
        ]);

        $role->update(['name' => $data['name']]);
        $role->syncPermissions($data['permissions'] ?? []);

        return $role->load('permissions:id,name');
    }

    public function destroy(Role $role)
    {
        if ($role->name === 'Super Admin') abort(422, 'Super Admin role eka delete karanna bae.');
        if ($role->users()->count() > 0) abort(422, 'Me role eka userslata assign wela thiyenawa.');

        $role->delete();
        return response()->noContent();
    }
}