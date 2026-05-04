<?php

use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Mail;

Route::get('/test-email', function () {
    Mail::raw('Test Email SIMPEG berhasil dikirim', function ($message) {
        $message->to('test@example.com')
            ->subject('Test Email SIMPEG');
    });

    return "Email berhasil dikirim";
});

Route::get('/{any}', function () {
    return File::get(public_path('index.html'));
})->where('any', '.*');
