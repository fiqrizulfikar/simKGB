import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
    ChevronLeft,
    Download,
    User,
    Briefcase,
    GraduationCap,
    Phone,
    Mail,
    MapPin,
    Calendar,
    Shield,
    Award,
    Clock,
    Printer,
    FileText
} from 'lucide-react';
import api from '../../services/api';
import type { Employee } from '../../types';

const EmployeeDetail: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [employee, setEmployee] = useState<Employee | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchEmployee = async () => {
            try {
                setLoading(true);
                const response = await api.get(`/employees/${id}`);
                setEmployee(response.data);
            } catch (error) {
                console.error('Failed to fetch employee details', error);
                alert('Gagal mengambil data pegawai.');
                navigate('/employees');
            } finally {
                setLoading(false);
            }
        };

        fetchEmployee();
    }, [id, navigate]);

    const handleExportPDF = async () => {
        if (!employee) return;
        try {
            const response = await api.get(`/employees/${employee.id}/export-pdf`, {
                responseType: 'blob'
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `biodata-${employee.nip}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export PDF error', error);
            alert('Gagal mengunduh biodata PDF.');
        }
    };

    if (loading) {
        return (
            <div className="min-h-[400px] flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-primary-200 border-t-primary-600 rounded-full animate-spin"></div>
            </div>
        );
    }

    if (!employee) return null;

    return (
        <div className="max-w-6xl mx-auto space-y-8 pb-12">
            {/* Header & Navigation */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate('/employees')}
                        className="p-2.5 bg-white border border-slate-200 rounded-2xl hover:bg-slate-50 transition-colors shadow-sm"
                    >
                        <ChevronLeft size={20} className="text-slate-600" />
                    </button>
                    <div>
                        <h1 className="text-2xl font-black text-slate-900 tracking-tight">Detail Pegawai</h1>
                        <p className="text-sm text-slate-500 font-medium">Informasi lengkap dan riwayat pegawai</p>
                    </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-3">
                    <button
                        onClick={handleExportPDF}
                        className="btn bg-white border-slate-200 text-slate-700 hover:bg-slate-50 flex-1 sm:flex-none flex items-center justify-center gap-2 shadow-sm w-full sm:w-auto"
                    >
                        <Printer size={18} />
                        <span className="whitespace-nowrap">Cetak</span>
                    </button>
                    <button
                        onClick={handleExportPDF}
                        className="btn btn-primary flex-1 sm:flex-none flex items-center justify-center gap-2 shadow-lg shadow-primary-100 w-full sm:w-auto"
                    >
                        <Download size={18} />
                        <span className="whitespace-nowrap">Ekspor PDF</span>
                    </button>
                </div>
            </div>

            {/* Profile Hero */}
            <div className="relative overflow-hidden bg-gradient-to-br from-primary-600 to-primary-800 rounded-[2.5rem] p-8 md:p-12 text-white shadow-2xl shadow-primary-200">
                <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-blue-400/10 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-40 h-40 md:w-52 md:h-52 rounded-[2rem] bg-white/20 backdrop-blur-md p-2 border border-white/30 shadow-2xl">
                        <div className="w-full h-full rounded-[1.5rem] bg-slate-100 overflow-hidden ring-4 ring-white/10">
                            <img
                                src={employee.foto_url}
                                alt={employee.nama}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                    (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(employee.nama)}&size=200&color=7F9CF5&background=EBF4FF`;
                                }}
                            />
                        </div>
                    </div>
                    <div className="text-center md:text-left space-y-4">
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mb-2">
                                <span className={`px-3 py-1 backdrop-blur-md rounded-full text-[10px] font-black uppercase tracking-widest border ${employee.status_pegawai === 'PNS'
                                    ? 'bg-blue-500/20 border-blue-200 text-blue-100'
                                    : employee.status_pegawai === 'PPPK'
                                        ? 'bg-emerald-500/20 border-emerald-200 text-emerald-100'
                                        : 'bg-slate-500/20 border-slate-200 text-slate-100'
                                    }`}>
                                    {employee.status_pegawai}
                                </span>
                                {employee.status_pegawai === 'PNS' && (
                                    <span className="px-3 py-1 bg-amber-400 text-amber-950 rounded-full text-[10px] font-black uppercase tracking-widest">
                                        {employee.golongan}
                                    </span>
                                )}
                                {employee.status_pegawai === 'PPPK' && employee.golongan_pppk && (
                                    <span className="px-3 py-1 bg-blue-400 text-blue-950 rounded-full text-[10px] font-black uppercase tracking-widest">
                                        Gol. {employee.golongan_pppk}
                                    </span>
                                )}
                            </div>
                            <h2 className="text-4xl md:text-5xl font-black tracking-tight leading-tight">{employee.nama}</h2>
                            <p className="text-lg md:text-xl text-primary-100 font-medium opacity-90">{employee.nip}</p>
                        </div>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-6 pt-2">
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
                                    <Briefcase size={18} className="text-primary-200" />
                                </div>
                                <span className="font-semibold">{employee.jabatan?.nama || '-'}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm">
                                    <MapPin size={18} className="text-primary-200" />
                                </div>
                                <span className="font-semibold">{employee.unit?.nama || '-'}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Personal & Contact */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Personal Stats Card */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover:opacity-[0.08] transition-all transform rotate-12 pointer-events-none">
                            <User size={100} />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 border-b border-slate-50 pb-4 flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                <User size={18} strokeWidth={2.5} />
                            </div>
                            Personal
                        </h3>
                        <div className="space-y-3 relative z-10">
                            {[
                                { label: 'Tempat Lahir', value: employee.tempat_lahir || '-', icon: <MapPin size={14} className="text-rose-500" /> },
                                { label: 'Tanggal Lahir', value: employee.tanggal_lahir ? new Date(employee.tanggal_lahir).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-', icon: <Calendar size={14} className="text-indigo-500" /> },
                                { label: 'Jenis Kelamin', value: employee.jenis_kelamin || '-', icon: <User size={14} className="text-purple-500" /> },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center py-2.5 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-2">
                                        {item.icon}
                                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{item.label}</span>
                                    </div>
                                    <span className="font-bold text-slate-800 text-sm text-right">{item.value}</span>
                                </div>
                            ))}
                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <MapPin size={12} className="text-slate-400" />
                                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Alamat Lengkap</span>
                                </div>
                                <p className="font-bold text-slate-600 text-[13px] leading-relaxed italic bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                                    {employee.alamat || '-'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Contact Stats Card */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5">
                        <h3 className="text-lg font-black text-slate-800 border-b border-slate-50 pb-4 flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                <Phone size={18} strokeWidth={2.5} />
                            </div>
                            Kontak & Akun
                        </h3>
                        <div className="space-y-4">
                            {[
                                { label: 'Email Address', value: employee.email || employee.user?.email || '-', color: 'blue', icon: <Mail size={16} /> },
                                { label: 'No. HP / WhatsApp', value: employee.telepon || employee.no_hp || '-', color: 'emerald', icon: <Phone size={16} /> },
                                { label: 'Role Akses Sistem', value: employee.user?.role || 'Guest', color: 'amber', icon: <Shield size={16} /> },
                            ].map((item, i) => (
                                <div key={i} className="flex items-center gap-3.5 group/item">
                                    <div className={`p-3 bg-${item.color}-50 text-${item.color}-600 rounded-xl ring-2 ring-${item.color}-50 group-hover/item:scale-110 transition-transform`}>
                                        {item.icon}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest mb-0.5">{item.label}</p>
                                        <p className="font-bold text-slate-800 text-sm truncate uppercase tracking-tight">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Center & Right Column: Job, Education, History */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Kepegawaian Card */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden group">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-all transform pointer-events-none">
                            <Briefcase size={140} />
                        </div>
                        <h3 className="text-lg font-black text-slate-800 border-b border-slate-100 pb-5 flex items-center gap-2.5">
                            <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                <Briefcase size={18} strokeWidth={2.5} />
                            </div>
                            Detail Kepegawaian
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-6">
                            <div className="space-y-1.5 p-4 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100">
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-2">
                                    <Clock size={12} className="text-primary-500" />
                                    Total Masa Kerja
                                </p>
                                <p className="text-xl font-black text-slate-900 tracking-tight">
                                    {employee.masa_kerja_tahun || 0} <span className="text-xs font-bold text-slate-400 uppercase">Thn</span> {employee.masa_kerja_bulan || 0} <span className="text-xs font-bold text-slate-400 uppercase">Bln</span>
                                </p>
                            </div>
                            {employee.status_pegawai === 'PNS' && (
                                <div className="space-y-1.5 p-4 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100">
                                    <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-2">
                                        <Calendar size={12} className="text-indigo-500" /> Tanggal CPNS
                                    </p>
                                    <p className="text-lg font-black text-slate-900 tracking-tight">
                                        {employee.tanggal_cpns ? new Date(employee.tanggal_cpns).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : '-'}
                                    </p>
                                </div>
                            )}
                            <div className="space-y-1.5 p-4 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100">
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-2">
                                    <Shield size={12} className="text-emerald-500" /> Status Pegawai
                                </p>
                                <div className="flex items-center gap-2">
                                    <span className="text-lg font-black text-slate-900 uppercase tracking-tight">{employee.status_pegawai}</span>
                                    <span className="px-2 py-0.5 bg-primary-100 text-primary-700 rounded text-[10px] font-black uppercase">{employee.golongan || employee.golongan_pppk || '-'}</span>
                                </div>
                            </div>
                        </div>

                        {/* Ikhtisar Jabatan within Kepegawaian Card */}
                        <div className="mt-8 pt-6 border-t border-slate-100">
                            <h4 className="text-[11px] font-black text-slate-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                                <FileText size={14} className="text-primary-500" />
                                Ikhtisar Jabatan
                            </h4>
                            <div className="bg-slate-50/80 rounded-2xl p-5 border border-slate-100">
                                <p className="text-slate-600 leading-relaxed font-medium italic text-sm">
                                    {employee.jabatan?.ikhtisar || 'Informasi ikhtisar jabatan belum tersedia untuk posisi ini.'}
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Pendidikan & Diklat Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Pendidikan */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5 relative overflow-hidden">
                            <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary-100/30 rounded-full blur-3xl"></div>
                            <h3 className="text-lg font-black text-slate-800 border-b border-slate-50 pb-4 flex items-center gap-2.5">
                                <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                    <GraduationCap size={18} strokeWidth={2.5} />
                                </div>
                                Pendidikan
                            </h3>
                            <div className="space-y-5 relative z-10">
                                <div className="p-5 bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl text-white shadow-lg shadow-primary-100">
                                    <p className="text-[9px] font-black uppercase tracking-widest opacity-70 mb-1.5">Pendidikan Terakhir</p>
                                    <h6 className="font-black text-lg leading-tight mb-1.5 uppercase">{employee.pendidikan_nama || '-'}</h6>
                                    <p className="text-xs font-bold opacity-90">{employee.pendidikan_jurusan || '-'}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Tk. Ijazah</p>
                                        <p className="font-black text-slate-800 text-sm">{employee.pendidikan_tk_ijazah || '-'}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Thn Lulus</p>
                                        <p className="font-black text-slate-800 text-sm">{employee.pendidikan_tahun_lulus || '-'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Diklat */}
                        <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5 relative overflow-hidden h-full">
                            <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-100/30 rounded-full blur-3xl"></div>
                            <h3 className="text-lg font-black text-slate-800 border-b border-slate-50 pb-4 flex items-center gap-2.5">
                                <div className="w-9 h-9 bg-primary-50 rounded-lg flex items-center justify-center text-primary-600 shadow-sm">
                                    <Award size={18} strokeWidth={2.5} />
                                </div>
                                Diklat / Pelatihan
                            </h3>
                            {employee.latihan_jabatan_nama ? (
                                <div className="space-y-5 relative z-10">
                                    <div className="p-5 bg-white rounded-2xl border-2 border-primary-50 shadow-sm border-dashed">
                                        <p className="text-[9px] font-black text-primary-500 uppercase tracking-widest mb-1.5">Pelatihan Terakhir</p>
                                        <h6 className="font-black text-slate-900 text-lg leading-tight mb-1 uppercase">{employee.latihan_jabatan_nama}</h6>
                                        <span className="inline-block mt-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-md text-[9px] font-black uppercase tracking-wider">Tersertifikasi</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Tahun</p>
                                            <p className="font-black text-slate-800 text-sm">{employee.latihan_jabatan_tahun}</p>
                                        </div>
                                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Durasi</p>
                                            <p className="font-black text-slate-800 text-sm">{employee.latihan_jabatan_jam} Jam</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                                    <Award size={32} className="opacity-40" />
                                    <p className="text-[10px] font-black uppercase mt-3 tracking-widest">Belum ada data</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

        </div>
    );
};

export default EmployeeDetail;
