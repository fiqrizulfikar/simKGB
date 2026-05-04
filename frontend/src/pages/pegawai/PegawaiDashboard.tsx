import React, { useEffect, useState } from 'react';
import { User, Briefcase, Clock, Bell, ChevronRight, Download } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import { Link } from 'react-router-dom';

const PegawaiDashboard: React.FC = () => {
    const { user } = useAuth();
    const [promotions, setPromotions] = useState<any>(null);
    const [history, setHistory] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDashboardData = async () => {
            try {
                const [promoRes, historyRes] = await Promise.all([
                    api.get('/my-promotions'),
                    api.get('/pegawai/riwayat-kenaikan')
                ]);
                setPromotions(promoRes.data);
                setHistory(historyRes.data.data || []);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();
    }, []);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    const emp = user?.employee;
    const gaji = promotions?.gaji;

    const formatDate = (date: string) => {
        if (!date || date === '-') return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    // Card 2 Status Logic
    const getGajiStatus = (status: string) => {
        switch (status) {
            case 'upcoming': return { text: 'Masih berjalan', color: 'text-blue-600', bg: 'bg-blue-50' };
            case 'due': return { text: 'Segera naik', color: 'text-orange-600', bg: 'bg-orange-50' };
            case 'overdue': return { text: 'Sudah waktunya naik', color: 'text-rose-600', bg: 'bg-rose-50' };
            default: return { text: '-', color: 'text-slate-400', bg: 'bg-slate-50' };
        }
    };

    const gajiStatus = getGajiStatus(gaji?.status);
    const hasNotification = gaji?.status === 'due' || gaji?.status === 'overdue';

    // Get latest SK if available in history
    const latestSK = history?.find(h => h.file_sk_url);

    const handleDownloadSK = async (historyId: number) => {
        try {
            const response = await api.get(`/promotions/history/${historyId}/download-sk`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `SK_Kenaikan_${emp?.nip}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Download SK failed', error);
        }
    };

    return (
        <div className="space-y-8 pb-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
            {/* Header Title */}
            <div>
                <h1 className="text-2xl font-black text-slate-800 tracking-tight">Dashboard Pegawai</h1>
                <p className="text-slate-500 font-medium text-sm">Selamat datang kembali, {user?.name}.</p>
            </div>

            {/* 3 Main Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Card 1: Profil Singkat */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center">
                            <User size={20} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Profil Singkat</h3>
                    </div>
                    <div className="space-y-4 flex-1">
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nama Lengkap</p>
                            <p className="font-bold text-slate-800 truncate">{user?.name}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nomor Induk Pegawai (NIP)</p>
                            <p className="font-bold text-slate-800">{emp?.nip || '-'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Jabatan Sekarang</p>
                            <p className="font-bold text-slate-800 truncate">{emp?.jabatan?.nama || '-'}</p>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Unit Kerja / Divisi</p>
                            <p className="font-bold text-slate-800 truncate">{emp?.unit?.nama || '-'}</p>
                        </div>
                    </div>
                </div>

                {/* Card 2: Informasi Kenaikan Gaji */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                            <Briefcase size={20} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Kenaikan Gaji</h3>
                    </div>
                    <div className="space-y-5 flex-1">
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5">
                                <Clock size={12} /> Kenaikan Terakhir
                            </p>
                            <p className="font-black text-slate-800">{formatDate(gaji?.tmt_terkait)}</p>
                        </div>
                        <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1.5 flex items-center gap-1.5 text-primary-600">
                                <Clock size={12} /> Kenaikan Berikutnya
                            </p>
                            <p className="font-black text-slate-800">{formatDate(gaji?.target_date)}</p>
                        </div>
                        <div className={`mt-auto p-4 rounded-2xl ${gajiStatus.bg} border border-current border-opacity-10 text-center`}>
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">Status Kenaikan</p>
                            <p className={`font-black text-lg ${gajiStatus.color}`}>{gajiStatus.text}</p>
                        </div>
                    </div>
                </div>

                {/* Card 3: Notifikasi */}
                <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col hover:shadow-md transition-shadow">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-10 h-10 bg-amber-50 text-amber-600 rounded-xl flex items-center justify-center">
                            <Bell size={20} strokeWidth={2.5} />
                        </div>
                        <h3 className="text-sm font-black text-slate-800 uppercase tracking-wider">Notifikasi</h3>
                    </div>
                    <div className="flex-1 flex flex-col">
                        <div className={`p-6 rounded-3xl border-2 border-dashed flex flex-col items-center justify-center text-center gap-4 h-full ${hasNotification ? 'bg-rose-50 border-rose-200' : 'bg-slate-50 border-slate-200'
                            }`}>
                            <div className={`w-14 h-14 rounded-full flex items-center justify-center ${hasNotification ? 'bg-rose-100 text-rose-600 animate-bounce' : 'bg-slate-200 text-slate-400'
                                }`}>
                                <Bell size={28} />
                            </div>
                            <div className="space-y-1">
                                <p className={`font-black text-lg ${hasNotification ? 'text-rose-700' : 'text-slate-500'}`}>
                                    {hasNotification ? 'Anda memiliki kenaikan gaji!' : 'Tidak ada notifikasi'}
                                </p>
                                <p className="text-xs font-medium text-slate-400 px-4">
                                    {hasNotification
                                        ? 'Segera hubungi bagian kepegawaian untuk proses administrasi SK.'
                                        : 'Sistem akan memberitahu jika ada jadwal kenaikan gaji Anda.'
                                    }
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Quick Access Area */}
            <div className="pt-4">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-4 pl-1">Akses Cepat</h3>
                <div className="flex flex-wrap gap-4">
                    <Link
                        to="/my-promotions"
                        className="group bg-slate-900 hover:bg-slate-800 text-white px-8 py-5 rounded-[2rem] flex items-center gap-4 transition-all shadow-xl shadow-slate-900/10 active:scale-95"
                    >
                        <div className="w-10 h-10 bg-white/10 rounded-full flex items-center justify-center transition-transform group-hover:scale-110">
                            <Briefcase size={18} className="text-primary-400" />
                        </div>
                        <div className="text-left">
                            <p className="text-[10px] font-black uppercase tracking-widest text-primary-300 mb-0.5">Riwayat Kenaikan</p>
                            <span className="font-bold text-sm">Lihat Daftar Lengkap</span>
                        </div>
                        <ChevronRight size={20} className="ml-4 opacity-50 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    {latestSK && (
                        <button
                            onClick={() => handleDownloadSK(latestSK.id)}
                            className="group bg-white hover:bg-slate-50 text-slate-900 px-8 py-5 rounded-[2rem] flex items-center gap-4 transition-all shadow-lg border border-slate-100 active:scale-95"
                        >
                            <div className="w-10 h-10 bg-emerald-50 rounded-full flex items-center justify-center transition-transform group-hover:scale-110">
                                <Download size={18} className="text-emerald-600" />
                            </div>
                            <div className="text-left">
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-600/60 mb-0.5">Administrasi SK</p>
                                <span className="font-bold text-sm">Download Surat SK</span>
                            </div>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default PegawaiDashboard;
