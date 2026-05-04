import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Lock, Loader2, KeyRound } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import api from '../../services/api';

const Login: React.FC = () => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const { login, isAuthenticated } = useAuth();
    const navigate = useNavigate();

    React.useEffect(() => {
        if (isAuthenticated) {
            navigate('/dashboard');
        }
    }, [isAuthenticated, navigate]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        try {
            const response = await api.post('/login', { username, password });
            login(response.data);
            navigate('/dashboard');
        } catch (err: any) {
            setError(err.response?.data?.message || 'Login gagal. Silakan periksa kredensial Anda.');
        } finally {
            setLoading(false);
        }
    };

    const handleUsernameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value.replace(/\D/g, ''); // 0-9 only
        setUsername(value);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-primary-600 to-primary-800 flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden transform transition-all">
                <div className="p-8 text-center bg-white border-b border-slate-50">
                    <div className="w-16 h-16 bg-primary-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-primary-600">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-3xl font-bold text-slate-900">simKGB</h2>
                    <p className="text-slate-500 mt-2">Masuk ke Sistem Kepegawaian</p>
                </div>

                <form onSubmit={handleSubmit} className="p-8 space-y-6">
                    {error && (
                        <div className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-medium border border-red-100 flex items-center gap-3">
                            <span className="w-2 h-2 bg-red-600 rounded-full animate-pulse"></span>
                            {error}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Username</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="text"
                                required
                                className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                placeholder="Hanya angka 0-9"
                                value={username}
                                onChange={handleUsernameChange}
                            />
                        </div>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Kata Sandi</label>
                        <div className="relative group">
                            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                                <Lock size={18} />
                            </div>
                            <input
                                type="password"
                                required
                                className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <Link
                            to="/forgot-password"
                            className="flex items-center gap-2 text-sm font-semibold text-primary-600 hover:text-primary-700 transition-colors py-1 px-2 rounded-lg hover:bg-primary-50"
                        >
                            <KeyRound size={16} />
                            Lupa Password?
                        </Link>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="btn btn-primary w-full py-4 text-lg font-bold flex items-center justify-center gap-2 mt-4 hover:shadow-primary-200"
                    >
                        {loading ? (
                            <Loader2 className="animate-spin" size={20} />
                        ) : (
                            'Masuk Sekarang'
                        )}
                    </button>
                </form>

                <div className="px-8 pb-8 text-center">
                    <p className="text-sm text-slate-400">
                        © 2026 simKGB Fullstack. All rights reserved.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Login;
