<?php

return [
    ['key' => 'dashboard', 'label' => 'Dashboard', 'children' => [
        ['key' => 'dashboard.view', 'label' => 'View Dashboard'],
    ]],

    ['key' => 'customers', 'label' => 'Customers', 'children' => [
        ['key' => 'customers.view',   'label' => 'View Customers'],
        ['key' => 'customers.create', 'label' => 'Add Customer'],
        ['key' => 'customers.edit',   'label' => 'Edit Customer'],
        ['key' => 'customers.delete', 'label' => 'Delete Customer'],
        ['key' => 'customer_groups', 'label' => 'Customer Groups', 'children' => [
            ['key' => 'customer_groups.view',   'label' => 'View Groups'],
            ['key' => 'customer_groups.manage', 'label' => 'Manage Groups'],
        ]],
    ]],

    ['key' => 'sales', 'label' => 'Sales', 'children' => [
        ['key' => 'sales.view',   'label' => 'View Sales'],
        ['key' => 'sales.create', 'label' => 'Create Sale'],
        ['key' => 'sales.delete', 'label' => 'Delete Sale'],
    ]],

    ['key' => 'leads', 'label' => 'Leads', 'children' => [
        ['key' => 'leads.view',   'label' => 'View Leads'],
        ['key' => 'leads.create', 'label' => 'Create Lead'],
        ['key' => 'leads.edit',   'label' => 'Edit Lead'],
        ['key' => 'leads.delete', 'label' => 'Delete Lead'],
    ]],

    ['key' => 'loyalty', 'label' => 'Loyalty', 'children' => [
        ['key' => 'loyalty.view', 'label' => 'View Loyalty Customers'],
        ['key' => 'loyalty_points', 'label' => 'Point Management', 'children' => [
            ['key' => 'loyalty.points.add',    'label' => 'Add Points'],
            ['key' => 'loyalty.points.redeem', 'label' => 'Redeem Points'],
            ['key' => 'loyalty.templates.manage', 'label' => 'Manage Message Templates'],
        ]],
        ['key' => 'loyalty.message.send', 'label' => 'Send Loyalty Messages'],
        ['key' => 'loyalty.settings',     'label' => 'Loyalty Settings'],
    ]],

    ['key' => 'reports', 'label' => 'Reports', 'children' => [
        ['key' => 'reports.view',   'label' => 'View Reports'],
        ['key' => 'reports.export', 'label' => 'Export Reports'],
    ]],

    ['key' => 'settings', 'label' => 'Settings', 'children' => [
        ['key' => 'users', 'label' => 'Users', 'children' => [
            ['key' => 'users.view',   'label' => 'View Users'],
            ['key' => 'users.create', 'label' => 'Create User'],
            ['key' => 'users.edit',   'label' => 'Edit User'],
            ['key' => 'users.delete', 'label' => 'Delete User'],
        ]],
        ['key' => 'roles', 'label' => 'Roles & Permissions', 'children' => [
            ['key' => 'roles.view',   'label' => 'View Roles'],
            ['key' => 'roles.create', 'label' => 'Create Role'],
            ['key' => 'roles.edit',   'label' => 'Edit Role'],
            ['key' => 'roles.delete', 'label' => 'Delete Role'],
        ]],
    ]],
];