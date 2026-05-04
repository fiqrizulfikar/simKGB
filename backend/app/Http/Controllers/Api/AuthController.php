<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use App\Models\Employee;
use Carbon\Carbon;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'username' => 'required|numeric|exists:users,username',
            'password' => 'required',
        ]);

        $user = User::where('username', $request->username)->first();

        if (!$user || !Hash::check($request->password, $user->password)) {
            throw ValidationException::withMessages([
                'username' => ['Kredensial yang diberikan salah.'],
            ]);
        }

        $token = $user->createToken('auth_token')->plainTextToken;

        return response()->json([
            'access_token' => $token,
            'token_type' => 'Bearer',
            'user' => $user->load('employee.jabatan', 'employee.unit'),
        ]);
    }

    public function logout(Request $request)
    {
        $request->user()->currentAccessToken()->delete();

        return response()->json([
            'message' => 'Berhasil logout'
        ]);
    }

    public function me(Request $request)
    {
        return response()->json($request->user()->load('employee.jabatan', 'employee.unit'));
    }

    public function changePassword(Request $request)
    {
        $request->validate([
            'current_password' => 'required',
            'new_password' => 'required|min:8|confirmed',
        ]);

        $user = $request->user();

        if (!Hash::check($request->current_password, $user->password)) {
            throw ValidationException::withMessages([
                'current_password' => ['Kata sandi saat ini salah.'],
            ]);
        }

        $user->password = Hash::make($request->new_password);
        $user->save();

        return response()->json(['message' => 'Kata sandi berhasil diubah.']);
    }

    public function verifyIdentity(Request $request)
    {
        $request->validate([
            'nip' => 'required|numeric',
            'tanggal_lahir' => 'required|date',
        ], [
            'nip.required' => 'NIP wajib diisi.',
            'nip.numeric' => 'NIP harus berupa angka.',
            'tanggal_lahir.required' => 'Tanggal lahir wajib diisi.',
            'tanggal_lahir.date' => 'Format tanggal lahir tidak valid.',
        ]);

        // Rate limiting: max 3 attempts per 10 minutes per IP
        $key = 'verify-identity:' . $request->ip();
        if (RateLimiter::tooManyAttempts($key, 3)) {
            $seconds = RateLimiter::availableIn($key);
            return response()->json([
                'message' => 'Terlalu banyak percobaan. Silakan coba lagi dalam ' . ceil($seconds / 60) . ' menit.',
            ], 429);
        }

        $employee = Employee::where('nip', $request->nip)
            ->whereDate('tanggal_lahir', Carbon::parse($request->tanggal_lahir)->format('Y-m-d'))
            ->first();

        if (!$employee || !$employee->user_id) {
            RateLimiter::hit($key, 600); // 10 minutes decay
            return response()->json([
                'message' => 'Data tidak ditemukan. Pastikan NIP dan tanggal lahir sesuai.',
            ], 404);
        }

        // Generate a temporary token
        $token = Str::random(60);
        Cache::put('reset-password:' . $token, $employee->user_id, now()->addMinutes(10));

        // Clear rate limiter on success
        RateLimiter::clear($key);

        return response()->json([
            'message' => 'Data ditemukan. Silakan buat kata sandi baru.',
            'reset_token' => $token,
        ]);
    }

    public function resetPasswordByNip(Request $request)
    {
        $request->validate([
            'reset_token' => 'required|string',
            'password' => 'required|min:6|confirmed',
        ], [
            'reset_token.required' => 'Token reset tidak ditemukan.',
            'password.required' => 'Password baru wajib diisi.',
            'password.min' => 'Password minimal 6 karakter.',
            'password.confirmed' => 'Konfirmasi password tidak cocok.',
        ]);

        $userId = Cache::get('reset-password:' . $request->reset_token);

        if (!$userId) {
            return response()->json([
                'message' => 'Sesi reset telah berakhir. Silakan ulangi verifikasi data.',
            ], 422);
        }

        $user = User::find($userId);

        if (!$user) {
            return response()->json([
                'message' => 'User tidak ditemukan.',
            ], 404);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        // Remove the token from cache
        Cache::forget('reset-password:' . $request->reset_token);

        return response()->json([
            'message' => 'Kata sandi berhasil direset. Silakan login dengan kata sandi baru.',
        ]);
    }
}
