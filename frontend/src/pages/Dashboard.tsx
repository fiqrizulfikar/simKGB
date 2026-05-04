import React, { useEffect, useState } from 'react';
import { Users, Building2, TrendingUp, ChevronRight, Briefcase } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import PegawaiDashboard from './pegawai/PegawaiDashboard';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, Legend } from 'recharts';
import { Link } from 'react-router-dom';

const Dashboard: React.FC = () => {
    const { user } = useAuth();
    const [stats, setStats] = useState<any>(null);
    const [promoStats, setPromoStats] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    const fetchData = async () => {
        try {
            const [statsRes, promoStatsRes] = await Promise.all([
                api.get('/employees-stats'),
                api.get('/promotions/stats')
            ]);
            setStats(statsRes.data);
            setPromoStats(promoStatsRes.data);
        } catch (error) {
            console.error('Failed to fetch dashboard data', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (user?.role === 'pegawai') {
            setLoading(false);
            return;
        }


        fetchData();
        const interval = setInterval(fetchData, 5 * 60 * 1000);
        return () => clearInterval(interval);
    }, [user?.role]);

    if (loading) return (
        <div className="flex items-center justify-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
        </div>
    );

    if (user?.role === 'pegawai') {
        return <PegawaiDashboard />;
    }


    // Gender Chart Data
    const genderData = stats?.by_gender?.map((item: any) => ({
        name: (item.jenis_kelamin === 'L' || item.jenis_kelamin === 'Laki-laki') ? 'Laki-laki' : 'Perempuan',
        value: item.count,
        color: (item.jenis_kelamin === 'L' || item.jenis_kelamin === 'Laki-laki') ? '#3b82f6' : '#ec4899'
    })) || [];

    // Nomenklatur Jabatan Chart Data
    const NOMENKLATUR_CATEGORIES = ['Fungsional Dosen', 'Fungsional Tertentu', 'Fungsional Umum', 'PPPK'];
    const nomenklaturData = NOMENKLATUR_CATEGORIES.map(category => {
        const item = stats?.by_nomenklatur?.find((n: any) => n.nomenklatur_jabatan === category);
        return {
            name: category,
            count: item ? item.count : 0
        };
    });

    const statCards = [
        { name: 'Total Pegawai', value: stats?.total_employees || 0, icon: Users, color: 'bg-blue-500' },
        { name: 'Total Unit Kerja', value: stats?.total_units || 0, icon: Building2, color: 'bg-indigo-500' },
        { name: 'Nomenklatur Jabatan', value: stats?.total_jabatans || 0, icon: Briefcase, color: 'bg-emerald-500' },
    ];

    return (
        <div className="space-y-8 pb-10">
            <div>
                <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Ringkasan Statistik</h2>
                <p className="text-slate-500 text-sm">Monitor data kepegawaian dan distribusi jabatan.</p>
            </div>

            {/* Top Stat Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {statCards.map((card) => (
                    <div key={card.name} className="card p-6 flex items-center gap-5 border border-slate-100/60 shadow-sm hover:shadow-md transition-all duration-300">
                        <div className={`${card.color} p-4 rounded-2xl text-white shadow-lg shadow-opacity-10`}>
                            <card.icon size={24} />
                        </div>
                        <div>
                            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{card.name}</p>
                            <h3 className="text-2xl font-black text-slate-900 mt-0.5">{card.value}</h3>
                        </div>
                    </div>
                ))}
            </div>

            {/* Charts Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Bar Chart - Nomenklatur */}
                <div className="lg:col-span-2 card p-8 bg-white border border-slate-100/60 shadow-sm">
                    <div className="flex items-center justify-between mb-8">
                        <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                            <Briefcase className="text-primary-500" size={20} />
                            Statistik Nomenklatur Jabatan
                        </h3>
                    </div>
                    <div className="h-[300px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={nomenklaturData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 700 }} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#94a3b8', fontSize: 12 }} />
                                <Tooltip
                                    cursor={{ fill: '#f8fafc' }}
                                    contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }}
                                />
                                <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={50}>
                                    {nomenklaturData.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={index === 0 ? '#3b82f6' : index === 1 ? '#10b981' : index === 2 ? '#f59e0b' : '#a855f7'} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                {/* Pie Chart - Gender */}
                <div className="card p-8 bg-white border border-slate-100/60 shadow-sm">
                    <h3 className="text-lg font-bold text-slate-800 mb-8 flex items-center gap-2">
                        <Users className="text-pink-500" size={20} />
                        Distribusi Gender Pegawai
                    </h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie
                                    data={genderData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={80}
                                    paddingAngle={8}
                                    dataKey="value"
                                >
                                    {genderData.map((entry: any, index: number) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} />
                                    ))}
                                </Pie>
                                <Tooltip />
                                <Legend verticalAlign="bottom" height={36} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Summary Action Section */}
            <div className="card p-10 bg-slate-900 text-white border-none shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-96 h-96 bg-primary-500/10 rounded-full blur-[100px] -mr-48 -mt-48 transition-transform duration-1000 group-hover:scale-110"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-indigo-500/10 rounded-full blur-[100px] -ml-32 -mb-32"></div>

                <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-10">
                    <div className="space-y-6 text-center lg:text-left max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 backdrop-blur-md rounded-full border border-white/20">
                            <TrendingUp size={14} className="text-primary-400" />
                            <span className="text-[10px] font-black uppercase tracking-widest text-primary-100">Status Monitoring Kenaikan</span>
                        </div>
                        <h3 className="text-3xl md:text-4xl font-black tracking-tight leading-tight">Pantau Jadwal Kenaikan <br className="hidden md:block" /> Secara Real-Time</h3>
                        <p className="text-slate-400 text-base font-medium">Sistem notifikasi otomatis membantu Anda mengelola administrasi kenaikan pangkat, jabatan, dan gaji berkala tanpa melewatkan tenggat waktu.</p>

                        <div className="flex flex-wrap justify-center lg:justify-start gap-6 pt-4">
                            <div className="px-8 py-5 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 text-center min-w-[140px] group/stat hover:bg-white/10 transition-colors">
                                <p className="text-[10px] font-black text-rose-400 uppercase tracking-widest mb-1">Overdue</p>
                                <p className="text-4xl font-black text-white group-hover/stat:scale-110 transition-transform">{promoStats?.status_notifikasi.overdue || 0}</p>
                            </div>
                            <div className="px-8 py-5 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 text-center min-w-[140px] group/stat hover:bg-white/10 transition-colors">
                                <p className="text-[10px] font-black text-orange-400 uppercase tracking-widest mb-1">Due</p>
                                <p className="text-4xl font-black text-white group-hover/stat:scale-110 transition-transform">{promoStats?.status_notifikasi.due || 0}</p>
                            </div>
                        </div>
                    </div>

                    <Link
                        to="/promotions"
                        className="group/btn flex items-center gap-4 px-10 py-5 bg-white text-slate-900 hover:bg-primary-50 rounded-[2rem] font-black transition-all duration-300 shadow-xl shadow-white/5 active:scale-95 whitespace-nowrap"
                    >
                        Buka Monitoring Tabel
                        <ChevronRight className="transition-transform duration-300 group-hover/btn:translate-x-1" size={24} />
                    </Link>
                </div>
            </div>
        </div>
    );
};

export default Dashboard;
