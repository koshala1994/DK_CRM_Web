<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\CustomerGroupController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LeadController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\LoyaltyController;
use App\Http\Controllers\LoyaltySettingController;
use App\Http\Controllers\MessageTemplateController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\SalesController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\SupportProfileController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\UserManagementController;
use App\Http\Controllers\SupportTicketController;   // udama, ekak witharak
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {

    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/me/avatar', [AuthController::class, 'uploadAvatar']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->middleware('permission:dashboard.view');
    Route::get('/dashboard/trend', [DashboardController::class, 'trend'])->middleware('permission:dashboard.view');

    // Admin: users (role select)
    Route::prefix('admin/users')->middleware('permission:users.view')->group(function () {
        Route::get('/meta', [UserManagementController::class, 'meta']);
        Route::get('/', [UserManagementController::class, 'index']);
        Route::post('/', [UserManagementController::class, 'store']);
        Route::put('/{user}', [UserManagementController::class, 'update']);
        Route::patch('/{user}/status', [UserManagementController::class, 'status']);
        Route::delete('/{user}', [UserManagementController::class, 'destroy']);
    });

    // Admin: roles (permission tree)
    Route::prefix('admin/roles')->group(function () {
        Route::get('/meta', [RoleController::class, 'meta']);
        Route::get('/', [RoleController::class, 'index']);
        Route::post('/', [RoleController::class, 'store']);
        Route::put('/{role}', [RoleController::class, 'update']);
        Route::delete('/{role}', [RoleController::class, 'destroy']);
    });

    // Users (old)
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{user}', [UserController::class, 'update'])->middleware('permission:users.edit');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->middleware('permission:users.delete');

    // Customers
    Route::get('/customers', [CustomerController::class, 'index'])->middleware('permission:customers.view');
    Route::get('/customers/{customer}', [CustomerController::class, 'show'])->middleware('permission:customers.view');
    Route::post('/customers', [CustomerController::class, 'store'])->middleware('permission:customers.create');
    Route::put('/customers/{customer}', [CustomerController::class, 'update'])->middleware('permission:customers.edit');
    Route::delete('/customers/{customer}', [CustomerController::class, 'destroy'])->middleware('permission:customers.delete');

    // Customer groups
    Route::get('/customer-groups', [CustomerGroupController::class, 'options'])->middleware('permission:customers.view');
    Route::middleware('permission:customer_groups.view')->get('/groups', [CustomerGroupController::class, 'index']);
    Route::middleware('permission:customer_groups.manage')->group(function () {
        Route::post('/groups', [CustomerGroupController::class, 'store']);
        Route::put('/groups/{group}', [CustomerGroupController::class, 'update']);
        Route::delete('/groups/{group}', [CustomerGroupController::class, 'destroy']);
    });

    // Message templates
    Route::middleware('permission:loyalty.templates.manage')->group(function () {
        Route::get('/message-templates', [MessageTemplateController::class, 'index']);
        Route::post('/message-templates', [MessageTemplateController::class, 'store']);
        Route::put('/message-templates/{template}', [MessageTemplateController::class, 'update']);
        Route::delete('/message-templates/{template}', [MessageTemplateController::class, 'destroy']);
    });

    // Loyalty
    Route::prefix('loyalty')->group(function () {
        Route::middleware('permission:loyalty.view')->group(function () {
            Route::get('/summary', [LoyaltyController::class, 'summary']);
            Route::get('/customers', [LoyaltyController::class, 'customers']);
            Route::get('/customer-options', [LoyaltyController::class, 'customerOptions']);
            Route::get('/groups', [LoyaltyController::class, 'groups']);
            Route::get('/chart', [LoyaltyController::class, 'chart']);
            Route::get('/activity', [LoyaltyController::class, 'activity']);
            Route::get('/templates', [LoyaltyController::class, 'templates']);
            Route::get('/audience-count', [LoyaltyController::class, 'audienceCount']);
        });
        Route::post('/points/add', [LoyaltyController::class, 'addPoints'])->middleware('permission:loyalty.points.add');
        Route::post('/points/redeem', [LoyaltyController::class, 'redeem'])->middleware('permission:loyalty.points.redeem');
        Route::post('/message/send', [LoyaltyController::class, 'sendMessage'])->middleware('permission:loyalty.message.send');

        // Loyalty settings
        Route::get('/settings', [LoyaltySettingController::class, 'show']);
        Route::put('/settings', [LoyaltySettingController::class, 'update'])->middleware('permission:loyalty.settings');
    });

    // Settings
    Route::get('/settings/company', [SettingsController::class, 'company']);
    Route::put('/settings/company', [SettingsController::class, 'updateCompany']);
    Route::apiResource('settings/locations', LocationController::class)->except('show');
    Route::get('/support/profile', [SupportProfileController::class, 'show']);

    // Sales
    Route::get('/sales/overview', [SalesController::class, 'overview']);

    // Reports
    Route::prefix('reports')->middleware('permission:reports.view')->group(function () {
        Route::get('/sales', [ReportController::class, 'sales']);
        Route::get('/loyalty', [ReportController::class, 'loyalty']);
        Route::get('/customers', [ReportController::class, 'customers']);
    });

    // Leads
    Route::prefix('leads')->group(function () {
        Route::get('/meta', [LeadController::class, 'meta']);
        Route::get('/', [LeadController::class, 'index']);
        Route::post('/', [LeadController::class, 'store']);
        Route::put('/{lead}', [LeadController::class, 'update']);
        Route::patch('/{lead}/status', [LeadController::class, 'status']);
        Route::delete('/{lead}', [LeadController::class, 'destroy']);
    });

        // Support tickets
    Route::get('/support/tickets', [SupportTicketController::class, 'index']);
    Route::post('/support/tickets', [SupportTicketController::class, 'store']);
    Route::post('/support/tickets/{ticket}/feedback', [SupportTicketController::class, 'feedback']);
    Route::get('/support/tickets/{ticket}/messages', [SupportTicketController::class, 'messages']);
    Route::post('/support/tickets/{ticket}/messages', [SupportTicketController::class, 'sendMessage']);
});