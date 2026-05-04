<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\JabatanController;
use App\Http\Controllers\Api\PromotionController;
use App\Http\Controllers\Api\ReportController;
use App\Http\Controllers\Api\UnitController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

// Public routes
Route::post('/login', [AuthController::class, 'login']);
Route::post('/verify-identity', [AuthController::class, 'verifyIdentity']);
Route::post('/reset-password-by-nip', [AuthController::class, 'resetPasswordByNip']);

// Protected routes
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Admin Only (Write & Export Operations)
    Route::middleware('role:admin')->group(function () {
        // Employee Management Writes
        Route::post('employees', [EmployeeController::class, 'store']);
        Route::match(['put', 'patch'], 'employees/{employee}', [EmployeeController::class, 'update']);
        Route::delete('employees/{employee}', [EmployeeController::class, 'destroy']);

        Route::post('employees/{employee}/reset-password', [EmployeeController::class, 'resetPassword']);

        // Jabatans & Units Writes
        Route::apiResource('jabatans', JabatanController::class)->except(['index', 'show']);
        Route::apiResource('units', UnitController::class)->except(['index', 'show']);

        // Reports Export (Excel)
        Route::get('reports/export-excel', [ReportController::class, 'exportEmployeesExcel']);

        // Promotion Management (Admin Only)
        Route::get('promotions/gaji', [PromotionController::class, 'getGajiPromotions']);
        Route::get('promotions/upcoming', [PromotionController::class, 'getUpcomingDue']);

        Route::post('promotions/process/{employee}', [PromotionController::class, 'processGaji']);

        Route::get('promotions/history', [PromotionController::class, 'getHistory']);
        Route::post('promotions/history/{history}/upload-sk', [PromotionController::class, 'uploadSK']);
    });

    // Admin & Pimpinan (Read Operations & Actionable Items for Pimpinan)
    Route::middleware('role:admin,pimpinan')->group(function () {
        // Employee Management Reads
        Route::get('employees', [EmployeeController::class, 'index']);
        Route::get('employees-stats', [EmployeeController::class, 'stats']);
        Route::get('employees/{employee}', [EmployeeController::class, 'show']);
        Route::get('employees/{employee}/export-pdf', [EmployeeController::class, 'exportPDF']);

        // Jabatans & Units Reads
        Route::apiResource('jabatans', JabatanController::class)->only(['index', 'show']);
        Route::apiResource('units', UnitController::class)->only(['index', 'show']);

        // Reports
        Route::get('reports/employees', [ReportController::class, 'index']);
        Route::get('reports/employees/{employee}', [ReportController::class, 'show']);
        Route::get('reports/export-pdf', [ReportController::class, 'exportEmployeesPDF']);
        Route::get('promotions/stats', [PromotionController::class, 'getStatistikKenaikan']);


    });

    // All Authenticated (Pegawai can see their own)
    Route::get('my-promotions', [PromotionController::class, 'getMyPromotions']);
    Route::get('promotions/history/{history}/download-sk', [PromotionController::class, 'downloadSK']);

    // Pegawai Panel Specific
    Route::prefix('pegawai')->group(function () {
        Route::get('profile', [\App\Http\Controllers\Api\PegawaiController::class, 'getProfile']);
        Route::get('riwayat-kenaikan', [\App\Http\Controllers\Api\PegawaiController::class, 'getRiwayatKenaikan']);
        Route::get('export-biodata', [\App\Http\Controllers\Api\PegawaiController::class, 'exportBiodataPDF']);
        Route::get('export-riwayat', [\App\Http\Controllers\Api\PegawaiController::class, 'exportRiwayatPDF']);
    });
});
