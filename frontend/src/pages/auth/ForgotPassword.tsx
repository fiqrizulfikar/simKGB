import React, { useState } from 'react';
import { Shield, CalendarDays, Loader2, ArrowLeft, CheckCircle2, Lock, AlertTriangle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';

const ForgotPassword: React.FC = () => {
    const navigate = useNavigate();

    // Step 1: Verify Identity | Step 2: Reset Password
    const [step, setStep] = useState<1 | 2>(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    // Step 1 fields
    const [nip, setNip] = useState('');
    const [tanggalLahir, setTanggalLahir] = useState('');

    // Step 2 fields
    const [resetToken, setResetToken] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');

    const handleNipChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, '');
        setNip(value);
    };

    const handleVerify = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/verify-identity', {
                nip,
                tanggal_lahir: tanggalLahir,
            });
            setResetToken(response.data.reset_token);
            setStep(2);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.errors?.nip?.[0] ||
                err.response?.data?.errors?.tanggal_lahir?.[0] ||
                'Gagal memverifikasi data.'
            );
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password.length < 6) {
            setError('Password minimal 6 karakter.');
            return;
        }

        if (password !== passwordConfirmation) {
            setError('Konfirmasi password tidak cocok.');
            return;
        }

        setLoading(true);

        try {
            const response = await api.post('/reset-password-by-nip', {
                reset_token: resetToken,
                password,
                password_confirmation: passwordConfirmation,
            });
            setSuccess(response.data.message);
            setTimeout(() => navigate('/login'), 3000);
        } catch (err: any) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.errors?.password?.[0] ||
                'Gagal mereset kata sandi.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden p-8">
                <Link to="/login" className="flex items-center gap-2 text-slate-500 hover:text-primary-600 font-semibold mb-6 transition-colors">
                    <ArrowLeft size={20} />
                    Kembali ke Login
                </Link>

                {/* Success State */}
                {success ? (
                    <div className="text-center py-8 animate-in fade-in zoom-in duration-300">
                        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="text-2xl font-bold text-slate-900 mb-2">Berhasil!</h2>
                        <p className="text-slate-500 mb-4">{success}</p>
                        <p className="text-sm text-slate-400">Anda akan diarahkan ke halaman login...</p>
                    </div>
                ) : (
                    <>
                        {/* Header */}
                        <div className="text-center mb-8">
                            <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-600">
                                {step === 1 ? <Shield size={32} /> : <Lock size={32} />}
                            </div>
                            <h2 className="text-2xl font-bold text-slate-900">
                                {step === 1 ? 'Lupa Kata Sandi?' : 'Reset Kata Sandi'}
                            </h2>
                            <p className="text-slate-500 mt-2">
                                {step === 1
                                    ? 'Masukkan NIP dan tanggal lahir Anda untuk verifikasi.'
                                    : 'Buat kata sandi baru untuk akun Anda.'}
                            </p>

                            {/* Step Indicator */}
                            <div className="flex items-center justify-center gap-3 mt-6">
                                <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${step === 1 ? 'text-primary-600' : 'text-emerald-500'}`}>
                                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-white text-[11px] font-bold ${step === 1 ? 'bg-primary-600' : 'bg-emerald-500'}`}>
                                        {step === 1 ? '1' : '✓'}
                                    </span>
                                    Verifikasi
                                </div>
                                <div className={`w-8 h-0.5 ${step === 2 ? 'bg-primary-600' : 'bg-slate-200'}`} />
                                <div className={`flex items-center gap-2 text-xs font-bold uppercase tracking-wider ${step === 2 ? 'text-primary-600' : 'text-slate-300'}`}>
                                    <span className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold ${step === 2 ? 'bg-primary-600 text-white' : 'bg-slate-100 text-slate-400'}`}>
                                        2
                                    </span>
                                    Reset
                                </div>
                            </div>
                        </div>

                        {/* Error */}
                        {error && (
                            <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 flex items-center gap-3 mb-6">
                                <AlertTriangle size={18} className="shrink-0" />
                                {error}
                            </div>
                        )}

                        {/* Step 1: Verify Identity */}
                        {step === 1 && (
                            <form onSubmit={handleVerify} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">NIP</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                            <Shield size={18} />
                                        </div>
                                        <input
                                            type="text"
                                            required
                                            className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                            placeholder="Masukkan NIP (angka saja)"
                                            value={nip}
                                            onChange={handleNipChange}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Tanggal Lahir</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                            <CalendarDays size={18} />
                                        </div>
                                        <input
                                            type="date"
                                            required
                                            className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                            value={tanggalLahir}
                                            onChange={(e) => setTanggalLahir(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn btn-primary w-full py-3 font-bold flex items-center justify-center gap-2 mt-2"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : 'Cek Data'}
                                </button>
                            </form>
                        )}

                        {/* Step 2: Reset Password */}
                        {step === 2 && (
                            <form onSubmit={handleReset} className="space-y-5">
                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Kata Sandi Baru</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                            placeholder="Min. 6 karakter"
                                            value={password}
                                            onChange={(e) => setPassword(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-sm font-semibold text-slate-700 ml-1">Konfirmasi Kata Sandi</label>
                                    <div className="relative group">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                            <Lock size={18} />
                                        </div>
                                        <input
                                            type="password"
                                            required
                                            className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                            placeholder="Ulangi kata sandi baru"
                                            value={passwordConfirmation}
                                            onChange={(e) => setPasswordConfirmation(e.target.value)}
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={loading}
                                    className="btn btn-primary w-full py-3 font-bold flex items-center justify-center gap-2 mt-2"
                                >
                                    {loading ? <Loader2 className="animate-spin" size={20} /> : 'Simpan Password Baru'}
                                </button>
                            </form>
                        )}
                    </>
                )}
            </div>
        </div>
    );
};

export default ForgotPassword;
