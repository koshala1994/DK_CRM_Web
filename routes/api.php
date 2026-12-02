<?php

use App\Http\Controllers\{AuthController, RoleController, UserController, LoyaltyController};
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/logout', [AuthController::class, 'logout']);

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

    //Dashboad
    Route::get('/dashboard', [\App\Http\Controllers\DashboardController::class, 'index'])->middleware('permission:dashboard.view');

    // Customers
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


});