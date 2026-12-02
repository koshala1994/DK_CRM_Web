<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Spatie\Permission\Models\Permission;
use Spatie\Permission\Models\Role;
use Spatie\Permission\PermissionRegistrar;

class RolePermissionSeeder extends Seeder
{
    public static function leaves(array $nodes): array
    {
        $out = [];
        foreach ($nodes as $n) {
            if (!empty($n['children'])) $out = array_merge($out, self::leaves($n['children']));
            else $out[] = $n['key'];
        }
        return $out;
    }

    public function run(): void
    {
        app()[PermissionRegistrar::class]->forgetCachedPermissions();

        foreach (self::leaves(config('permission_tree')) as $key) {
            Permission::firstOrCreate(['name' => $key, 'guard_name' => 'web']);
        }

        $super = Role::firstOrCreate(['name' => 'Super Admin', 'guard_name' => 'web']);

        $manager = Role::firstOrCreate(['name' => 'Manager', 'guard_name' => 'web']);
        $manager->syncPermissions(['dashboard.view','customers.view','customers.create','customers.edit','loyalty.view','loyalty.points.add','reports.view']);

        $admin = User::firstOrCreate(
            ['email' => 'koshala@gmail.com'],
            ['name' => 'D.R. Koshala', 'password' => Hash::make('koshala@1994')]
        );
        $admin->assignRole($super);
    }
}