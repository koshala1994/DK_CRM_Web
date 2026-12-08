<?php
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\LoyaltyController;
use App\Http\Controllers\MessageTemplateController;
use App\Http\Controllers\RoleController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\CustomerGroupController;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SupportProfileController;
use App\Http\Controllers\LocationController;
use App\Http\Controllers\SalesController;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    // Auth
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/me/avatar', [AuthController::class, 'uploadAvatar']);
    Route::post('/logout', [AuthController::class, 'logout']);

    // Dashboard
    Route::get('/dashboard', [DashboardController::class, 'index'])->middleware('permission:dashboard.view');
    Route::get('/dashboard/trend', [DashboardController::class, 'trend'])->middleware('permission:dashboard.view');
    // Roles
    Route::get('/permission-tree', [RoleController::class, 'tree'])->middleware('permission:roles.view');
    Route::get('/roles', [RoleController::class, 'index'])->middleware('permission:roles.view');
    Route::post('/roles', [RoleController::class, 'store'])->middleware('permission:roles.create');
    Route::put('/roles/{role}', [RoleController::class, 'update'])->middleware('permission:roles.edit');
    Route::delete('/roles/{role}', [RoleController::class, 'destroy'])->middleware('permission:roles.delete');

    // Users
    Route::get('/users', [UserController::class, 'index'])->middleware('permission:users.view');
    Route::post('/users', [UserController::class, 'store'])->middleware('permission:users.create');
    Route::put('/users/{user}', [UserController::class, 'update'])->middleware('permission:users.edit');
    Route::delete('/users/{user}', [UserController::class, 'destroy'])->middleware('permission:users.delete');

    // Customers
    Route::get('/customer-groups', [CustomerController::class, 'groups'])->middleware('permission:customers.view');
    Route::get('/customers', [CustomerController::class, 'index'])->middleware('permission:customers.view');
    Route::get('/customers/{customer}', [CustomerController::class, 'show'])->middleware('permission:customers.view');
    Route::post('/customers', [CustomerController::class, 'store'])->middleware('permission:customers.create');
    Route::put('/customers/{customer}', [CustomerController::class, 'update'])->middleware('permission:customers.edit');
    Route::delete('/customers/{customer}', [CustomerController::class, 'destroy'])->middleware('permission:customers.delete');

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
    });

    // Customer groups
    Route::get('/customer-groups', [CustomerGroupController::class, 'options'])->middleware('permission:customers.view');
    Route::middleware('permission:customer_groups.view')->get('/groups', [CustomerGroupController::class, 'index']);
    Route::middleware('permission:customer_groups.manage')->group(function () {
        Route::post('/groups', [CustomerGroupController::class, 'store']);
        Route::put('/groups/{group}', [CustomerGroupController::class, 'update']);
        Route::delete('/groups/{group}', [CustomerGroupController::class, 'destroy']);
    });

    //settings
    Route::get('/settings/company', [SettingsController::class, 'company']);
    Route::put('/settings/company', [SettingsController::class, 'updateCompany']);
    Route::get('/support/profile', [SupportProfileController::class, 'show']);
    Route::apiResource('settings/locations', LocationController::class)->except('show');
    Route::get('/sales/overview', [SalesController::class, 'overview']);
});