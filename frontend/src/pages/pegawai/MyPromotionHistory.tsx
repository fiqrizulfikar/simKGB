import React, { useEffect, useState } from 'react';
import { Download, TrendingUp, Calendar, FileText, Clock, Shield } from 'lucide-react';
import api from '../../services/api';

interface RiwayatPNS {
    id: number;
    jenis_kenaikan: string;
    golongan_lama: string;
    golongan_baru: string;
    tanggal_berlaku: string;
    keterangan: string;
    file_sk_url: string | null;
}

interface RiwayatNonPNS {
    id: number;
    jenis_kenaikan: string;
    gaji_lama: number | null;
    gaji_baru: number | null;
    tanggal_berlaku: string;
    keterangan: string;
    file_sk_url: string | null;
}

const MyPromotionHistory: React.FC = () => {
    const [riwayats, setRiwayats] = useState<(RiwayatPNS | RiwayatNonPNS)[]>([]);
    const [loading, setLoading] = useState(true);
    const [notification, setNotification] = useState<any>(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [riwayatRes, notifyRes] = await Promise.all([
                api.get('/pegawai/riwayat-kenaikan'),
                api.get('/my-promotions')
            ]);
            setRiwayats(riwayatRes.data.data || []);
            setNotification(notifyRes.data.gaji);
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleExportPDF = async () => {
        try {
            const response = await api.get('/pegawai/export-riwayat', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'notifikasi-kenaikan-gaji.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export PDF failed', error);
        }
    };

    const handleDownloadSK = async (riwayat: RiwayatPNS | RiwayatNonPNS, nip: string) => {
        try {
            const response = await api.get(`/promotions/history/${riwayat.id}/download-sk`, { responseType: 'blob' });
            const extension = riwayat.file_sk_url ? riwayat.file_sk_url.split('.').pop()?.toLowerCase() : 'pdf';
            const fileName = `SK_Kenaikan_${nip}.${extension}`;
            const downloadUrl = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            const link = document.createElement('a');
            link.href = downloadUrl;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(downloadUrl);
        } catch (error) {
            console.error('Download SK failed', error);
        }
    };

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    const getStatusTheme = (level: string) => {
        if (level === 'overdue') return { color: 'text-rose-600', bg: 'bg-rose-50', border: 'border-rose-100', icon: <Clock className="text-rose-500" />, label: 'Overdue' };
        if (level === 'due') return { color: 'text-amber-600', bg: 'bg-amber-50', border: 'border-amber-100', icon: <Clock className="text-amber-500" />, label: 'Segera Naik' };
        return { color: 'text-primary-600', bg: 'bg-primary-50', border: 'border-primary-100', icon: <Clock className="text-primary-500" />, label: 'Dalam Proses' };
    };

    const statusTheme = getStatusTheme(notification?.notification_level || 'upcoming');

    return (
        <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-700 pb-20">
            {/* Minimalist Header */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 px-1">
                <div className="space-y-1">
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Status Kenaikan Gaji</h1>
                    <p className="text-slate-500 font-medium text-sm">Monitor jadwal dan riwayat administratif kenaikan berkala Anda.</p>
                </div>
                <button
                    onClick={handleExportPDF}
                    className="group bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-black uppercase text-xs tracking-widest shadow-xl shadow-slate-900/10 active:scale-95"
                >
                    <Download size={18} className="text-primary-400 group-hover:-translate-y-0.5 transition-transform" />
                    Export PDF
                </button>
            </div>

            {/* Smart Monitoring Card */}
            {notification && (
                <div className="bg-white rounded-[2.5rem] p-1 shadow-sm border border-slate-100 relative overflow-hidden group">
                    {/* Background blur elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-primary-100/30 rounded-full blur-3xl -mr-32 -mt-32"></div>

                    <div className="relative z-10 flex flex-col md:flex-row divide-y md:divide-y-0 md:divide-x divide-slate-50">
                        {/* Main Status Section */}
                        <div className="p-8 md:p-10 md:w-2/5 flex flex-col justify-center items-center md:items-start text-center md:text-left space-y-6">
                            <div className="flex items-center gap-6">
                                <div className="w-16 h-16 bg-primary-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-primary-200 group-hover:scale-105 transition-transform">
                                    <TrendingUp size={28} strokeWidth={2.5} />
                                </div>
                                <div className="space-y-1">
                                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Estimasi Waktu</h3>
                                    <p className="text-3xl font-black text-slate-900 tracking-tight">{notification.sisa_waktu}</p>
                                </div>
                            </div>
                            <div className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${statusTheme.bg} ${statusTheme.color} ${statusTheme.border} border`}>
                                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse"></span>
                                {statusTheme.label}
                            </div>
                        </div>

                        {/* Details Grid - Simple & Clean */}
                        <div className="flex-1 p-8 md:p-10 grid grid-cols-1 sm:grid-cols-2 gap-10">
                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Calendar size={14} className="text-primary-500" /> Kenaikan Terakhir
                                </p>
                                <p className="text-xl font-black text-slate-800">{new Date(notification.tmt_terkait).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                                <p className="text-[11px] text-slate-400 font-bold italic">TMT Gaji Terakhir Anda</p>
                            </div>
                            <div className="space-y-2">
                                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                                    <Clock size={14} className="text-indigo-500" /> Target Berikutnya
                                </p>
                                <p className="text-2xl font-black text-primary-600 tracking-tight">{new Date(notification.target_date).toLocaleDateString('id-ID', { dateStyle: 'long' })}</p>
                                <p className="text-[11px] text-slate-400 font-bold italic">Jadwal estimasi sistem berikutnya</p>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* History Table Refinement */}
            <div className="space-y-6 pt-4">
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-xl font-black text-slate-900 tracking-tight uppercase flex items-center gap-3">
                        <div className="w-1.5 h-6 bg-primary-600 rounded-full"></div>
                        Riwayat Administrasi
                    </h3>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-slate-100 px-3 py-1 rounded-full">
                        {riwayats.length} Entri Ditemukan
                    </span>
                </div>

                <div className="bg-white rounded-[2.5rem] shadow-sm border border-slate-100 overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-slate-50/50 border-b border-slate-100">
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest w-20 text-center">No</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Tipe & Jenis</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Waktu Berlaku</th>
                                    <th className="px-8 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">Keterangan</th>
                                    <th className="px-10 py-6 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center w-40">Administrasi SK</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {riwayats.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="px-8 py-20 text-center">
                                            <div className="flex flex-col items-center gap-6">
                                                <div className="w-20 h-20 bg-slate-50 rounded-[2.5rem] flex items-center justify-center text-slate-200">
                                                    <TrendingUp size={40} />
                                                </div>
                                                <div className="space-y-2">
                                                    <p className="text-slate-900 font-extrabold text-lg">Belum Ada Riwayat Tercatat</p>
                                                    <p className="text-slate-400 text-sm max-w-xs mx-auto font-medium">Jadwal kenaikan gaji pertama Anda akan muncul di sini setelah diproses oleh sistem.</p>
                                                </div>
                                            </div>
                                        </td>
                                    </tr>
                                ) : (
                                    riwayats.map((r, index) => (
                                        <tr key={r.id} className="hover:bg-slate-50/70 transition-all group">
                                            <td className="px-10 py-6 text-center">
                                                <span className="text-slate-300 font-black text-xs font-mono">{String(index + 1).padStart(2, '0')}</span>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="space-y-1.5">
                                                    <span className={`inline-block px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest border ${r.jenis_kenaikan.includes('Gaji')
                                                        ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
                                                        : 'bg-indigo-50 text-indigo-600 border-indigo-100'
                                                        }`}>
                                                        {r.jenis_kenaikan}
                                                    </span>
                                                    <p className="text-xs font-bold text-slate-700 capitalize">Administrasi Rutin</p>
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <div className="flex items-center gap-2.5 text-slate-900 font-black text-sm">
                                                    <Calendar size={14} className="text-slate-400" />
                                                    {new Date(r.tanggal_berlaku).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                                                </div>
                                            </td>
                                            <td className="px-8 py-6">
                                                <p className="text-slate-500 text-xs font-medium leading-relaxed max-w-xs">{r.keterangan || '-'}</p>
                                            </td>
                                            <td className="px-10 py-6 text-center">
                                                {r.file_sk_url ? (
                                                    <button
                                                        onClick={() => handleDownloadSK(r, notification?.nip || 'Pegawai')}
                                                        className="inline-flex items-center gap-2.5 px-6 py-2.5 bg-white hover:bg-slate-900 text-slate-900 hover:text-white rounded-2xl text-[9px] font-black uppercase tracking-widest border border-slate-200 transition-all shadow-sm active:scale-95"
                                                    >
                                                        <FileText size={14} />
                                                        Download SK
                                                    </button>
                                                ) : (
                                                    <div className="flex flex-col items-center gap-1 opacity-40">
                                                        <Clock size={16} />
                                                        <span className="text-[8px] font-black uppercase tracking-widest">Pending SK</span>
                                                    </div>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Premium Info Panel */}
            <div className="bg-slate-900 rounded-[3rem] p-10 md:p-12 text-white relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] -mr-48 -mt-48 transition-transform duration-1000 group-hover:scale-110"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-20 h-20 bg-white/10 backdrop-blur-xl rounded-[2rem] flex items-center justify-center text-primary-400 shrink-0 border border-white/10 ring-8 ring-white/5">
                        <FileText size={36} />
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-2xl font-black tracking-tight">Informasi Kebijakan Kenaikan Gaji</h4>
                        <p className="text-slate-400 text-base font-medium leading-relaxed max-w-3xl">
                            Sistem simKGB memproses kenaikan gaji berkala secara otomatis setiap <strong className="text-white">2 tahun sekali</strong> berdasarkan TMT terakhir.
                            Notifikasi <strong className="text-amber-400">Segera Naik</strong> akan muncul 3 bulan sebelum jadwal TMT Berikutnya.
                            Pastikan data Anda tervalidasi untuk kelancaran administrasi penerbitan SK.
                        </p>
                        <div className="flex items-center gap-4 pt-2">
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-primary-200">
                                <TrendingUp size={14} /> Otomatisasi Sistem
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[10px] font-black uppercase tracking-widest text-emerald-200">
                                <Shield size={14} /> Data Aman
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MyPromotionHistory;
