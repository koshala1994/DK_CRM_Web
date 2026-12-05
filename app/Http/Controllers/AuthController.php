<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

class AuthController extends Controller
{
    private function payload(User $user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'avatar_url' => $user->avatar ? asset('storage/' . $user->avatar) : null,
            'roles' => $user->getRoleNames(),
            'permissions' => $user->getAllPermissions()->pluck('name'),
        ];
    }

    public function uploadAvatar(Request $r)
    {
        $r->validate(['avatar' => 'required|image|max:2048']);

        $user = $r->user();
        if ($user->avatar) \Illuminate\Support\Facades\Storage::disk('public')->delete($user->avatar);

        $user->avatar = $r->file('avatar')->store('avatars', 'public');
        $user->save();

        return $this->payload($user);
    }

    public function login(Request $r)
    {
        $data = $r->validate(['email' => 'required|email', 'password' => 'required']);
        $user = User::where('email', $data['email'])->first();

        if (!$user || !Hash::check($data['password'], $user->password) || !$user->is_active) {
            throw ValidationException::withMessages(['email' => 'Invalid credentials']);
        }

        return [
            'token' => $user->createToken('crm')->plainTextToken,
            'user' => $this->payload($user),
        ];
    }

    public function me(Request $r) { return $this->payload($r->user()); }

    public function logout(Request $r)
    {
        $r->user()->currentAccessToken()->delete();
        return response()->noContent();
    }
}