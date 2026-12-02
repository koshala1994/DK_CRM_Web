<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;

class UserController extends Controller
{
    public function index()
    {
        return User::with('roles:id,name')->latest()->paginate(15);
    }

    public function store(Request $r)
    {
        $data = $r->validate([
            'name' => 'required',
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8',
            'role' => 'required|exists:roles,name',
        ]);
        $user = User::create([
            'name' => $data['name'],
            'email' => $data['email'],
            'password' => Hash::make($data['password']),
        ]);
        $user->assignRole($data['role']);
        return response()->json($user->load('roles:id,name'), 201);
    }

    public function update(Request $r, User $user)
    {
        $data = $r->validate([
            'name' => 'required',
            'role' => 'required|exists:roles,name',
            'is_active' => 'boolean',
            'password' => 'nullable|min:8',
        ]);
        $user->fill(['name' => $data['name'], 'is_active' => $data['is_active'] ?? true]);
        if (!empty($data['password'])) $user->password = Hash::make($data['password']);
        $user->save();
        $user->syncRoles([$data['role']]);
        return $user->load('roles:id,name');
    }

    public function destroy(User $user)
    {
        abort_if($user->id === auth()->id(), 422, 'Oyage account eka delete karanna ba');
        $user->delete();
        return response()->noContent();
    }
}