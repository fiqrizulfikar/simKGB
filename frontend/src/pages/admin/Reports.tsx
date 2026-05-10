import React, { useState, useEffect } from 'react';
import {
    Search,
    FileText,
    Download,
    Eye,
    ChevronLeft,
    ChevronRight,
    Filter,
    User,
    Mail,
    Phone,
    MapPin,
    Briefcase,
    GraduationCap,
    Award,
    Calendar,
    Clock
} from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';

interface EmployeeDetail {
    id: number;
    nip: string;
    nama: string;
    jenis_kelamin?: string;
    tempat_lahir?: string;
    tanggal_lahir?: string;
    alamat?: string;
    foto_url?: string;
    email: string;
    telepon: string;
    no_hp: string;
    tanggal_cpns: string;
    golongan: string;
    gaji_pokok: number;
    status_pegawai: string;
    tmt_pangkat: string;
    tmt_jabatan: string;
    masa_kerja_tahun: number;
    masa_kerja_bulan: number;
    latihan_jabatan_nama: string;
    latihan_jabatan_tahun: string;
    latihan_jabatan_jam: number;
    pendidikan_nama: string;
    pendidikan_jurusan: string;
    pendidikan_tahun_lulus: string;
    pendidikan_tk_ijazah: string;
    jabatan?: {
        nama: string;
        ikhtisar: string;
    };
    unit?: {
        nama: string;
    };
}

const Reports: React.FC = () => {
    const [employees, setEmployees] = useState<EmployeeDetail[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [statusFilter, setStatusFilter] = useState('');
    const [selectedEmployee, setSelectedEmployee] = useState<EmployeeDetail | null>(null);
    const [detailModalOpen, setDetailModalOpen] = useState(false);
    const [isExporting, setIsExporting] = useState(false);

    useEffect(() => {
        fetchEmployees();
    }, [page, search, statusFilter]);

    const fetchEmployees = async () => {
        setLoading(true);
        try {
            const response = await api.get('/reports/employees', {
                params: {
                    page,
                    search,
                    status_pegawai: statusFilter
                }
            });
            setEmployees(response.data.data);
            setTotalPages(response.data.last_page);
        } catch (error) {
            console.error('Error fetching reports:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDetail = async (id: number) => {
        try {
            const response = await api.get(`/reports/employees/${id}`);
            setSelectedEmployee(response.data);
            setDetailModalOpen(true);
        } catch (error) {
            console.error('Error fetching details:', error);
        }
    };



    const handleExportSinglePDF = async (id: number, nip: string) => {
        try {
            const response = await api.get(`/employees/${id}/export-pdf`, { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `biodata-${nip}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Export single PDF failed:', error);
            alert('Gagal mengunduh biodata PDF.');
        }
    };

    const handleExportExcel = async () => {
        try {
            setIsExporting(true);
            const response = await api.get('/reports/export-excel', {
                params: { search, status_pegawai: statusFilter },
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `laporan-pegawai-${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export excel', error);
            alert('Gagal mengekspor Excel. Pastikan Anda memiliki izin.');
        } finally {
            setIsExporting(false);
        }
    };

    const handleExportBulkPDF = async () => {
        try {
            setIsExporting(true);
            const response = await api.get('/reports/export-pdf', {
                params: { search, status_pegawai: statusFilter },
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `laporan-pegawai-${new Date().toISOString().split('T')[0]}.pdf`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export PDF', error);
            alert('Gagal mengekspor PDF.');
        } finally {
            setIsExporting(false);
        }
    };



    const formatCurrency = (amount: number) => {
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (dateString: string | null) => {
        if (!dateString) return '-';
        return new Date(dateString).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    return (
        <div className="p-8 max-w-full mx-auto space-y-8 animate-in fade-in duration-500">
            {/* Header Area */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight">Laporan Pegawai</h1>
                    <p className="text-slate-500 mt-1 font-medium">Data lengkap kepegawaian dan ikhtisar jabatan</p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={handleExportExcel}
                        disabled={isExporting}
                        className="btn bg-emerald-50 text-emerald-700 border-emerald-100 hover:bg-emerald-100 flex items-center gap-2 shadow-sm disabled:opacity-50"
                    >
                        <Download size={18} />
                        <span className="hidden sm:inline">Export Excel</span>
                    </button>
                    <button
                        onClick={handleExportBulkPDF}
                        disabled={isExporting}
                        className="btn bg-rose-50 text-rose-700 border-rose-100 hover:bg-rose-100 flex items-center gap-2 shadow-sm disabled:opacity-50"
                    >
                        <FileText size={18} />
                        <span className="hidden sm:inline">Export PDF</span>
                    </button>
                </div>
            </div>

            {/* Stats & Filter Bar */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
                <div className="relative w-full md:w-96 group">
                    <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-primary-500 transition-colors">
                        <Search size={18} />
                    </div>
                    <input
                        type="text"
                        placeholder="Cari NIP atau Nama..."
                        className="input pl-11 group-hover:border-slate-300 transition-all font-medium py-3"
                        value={search}
                        onChange={(e) => {
                            setSearch(e.target.value);
                            setPage(1);
                        }}
                    />
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto">
                    <div className="relative w-full md:w-48">
                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                            <Filter size={16} />
                        </div>
                        <select
                            className="input pl-11 py-3 font-medium cursor-pointer appearance-none"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setPage(1);
                            }}
                        >
                            <option value="">Semua Status</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="Outsourcing">Outsourcing</option>
                        </select>
                    </div>
                </div>
            </div>

            {/* Table Area */}
            <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse text-sm">
                        <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">No</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Pegawai</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">NIP</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Golongan</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Jabatan</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Unit Kerja</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Status</th>
                                <th className="px-6 py-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={8} className="px-6 py-6">
                                            <div className="h-4 bg-slate-100 rounded-full w-full"></div>
                                        </td>
                                    </tr>
                                ))
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-6 py-12 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                                                <Search size={32} />
                                            </div>
                                            <p className="text-slate-500 font-medium">Data pegawai tidak ditemukan.</p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                employees.map((emp, index) => (
                                    <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 text-center text-slate-500 font-medium">{(page - 1) * 10 + index + 1}</td>
                                        <td className="px-6 py-4 font-bold text-slate-900 whitespace-nowrap">{emp.nama}</td>
                                        <td className="px-6 py-4 font-mono text-xs text-slate-600 whitespace-nowrap">{emp.nip}</td>
                                        <td className="px-6 py-4">
                                            <span className="px-2.5 py-1 bg-blue-50 text-blue-700 rounded-lg text-xs font-bold">{emp.golongan}</span>
                                        </td>
                                        <td className="px-6 py-4 text-slate-700">{emp.jabatan?.nama || '-'}</td>
                                        <td className="px-6 py-4 text-slate-700">{emp.unit?.nama || '-'}</td>
                                        <td className="px-6 py-4 text-center">
                                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider ${emp.status_pegawai === 'Outsourcing'
                                                ? 'bg-amber-100 text-amber-700'
                                                : emp.status_pegawai === 'PPPK'
                                                    ? 'bg-blue-100 text-blue-700'
                                                    : 'bg-emerald-100 text-emerald-700'
                                                }`}>
                                                {emp.status_pegawai || 'PNS'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex justify-center">
                                                <button
                                                    onClick={() => handleDetail(emp.id)}
                                                    className="p-2 text-primary-500 hover:bg-primary-50 rounded-xl transition-all flex items-center gap-1.5 text-xs font-semibold"
                                                    title="Lihat Detail"
                                                >
                                                    <Eye size={18} />
                                                    <span className="hidden md:inline">Detail</span>
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {!loading && totalPages > 1 && (
                    <div className="px-8 py-6 border-t border-slate-50 bg-slate-50/30 flex items-center justify-between">
                        <p className="text-sm text-slate-500 font-medium">
                            Halaman <span className="text-slate-900 font-bold">{page}</span> dari <span className="text-slate-900 font-bold">{totalPages}</span>
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(p => Math.max(1, p - 1))}
                                disabled={page === 1}
                                className="p-2 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 disabled:opacity-30 disabled:pointer-events-none transition-all"
                            >
                                <ChevronLeft size={20} />
                            </button>
                            <button
                                onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                                disabled={page === totalPages}
                                className="p-2 rounded-xl hover:bg-white hover:shadow-sm border border-transparent hover:border-slate-200 disabled:opacity-30 disabled:pointer-events-none transition-all"
                            >
                                <ChevronRight size={20} />
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* Detail Modal */}
            <Modal
                isOpen={detailModalOpen}
                onClose={() => setDetailModalOpen(false)}
                title="Rincian Data Pegawai"
                size="xl"
            >
                {selectedEmployee && (
                    <div className="space-y-8 pb-6">
                        {/* Export Button Bar */}
                        <div className="flex justify-end gap-2 -mt-2">
                            <button
                                onClick={() => handleExportSinglePDF(selectedEmployee.id, selectedEmployee.nip)}
                                className="btn bg-gradient-to-r from-primary-500 to-primary-600 text-white hover:from-primary-600 hover:to-primary-700 flex items-center gap-2 text-sm shadow-lg shadow-primary-200 border-none"
                            >
                                <Download size={16} />
                                Ekspor PDF Pegawai Ini
                            </button>
                        </div>

                        {/* Profile Header */}
                        <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-6 md:p-8 text-white mb-6 shadow-xl shadow-primary-100 relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl"></div>
                            <div className="absolute bottom-0 left-0 w-48 h-48 bg-primary-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-2xl"></div>

                            <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                                <div className="w-28 h-28 md:w-32 md:h-32 rounded-2xl bg-white/20 backdrop-blur-md p-1.5 border border-white/30 shadow-2xl shrink-0">
                                    <div className="w-full h-full rounded-xl bg-slate-100 overflow-hidden ring-2 ring-white/10">
                                        {selectedEmployee.foto_url ? (
                                            <img
                                                src={selectedEmployee.foto_url}
                                                alt={selectedEmployee.nama}
                                                className="w-full h-full object-cover"
                                                onError={(e) => { (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(selectedEmployee.nama)}&size=200&color=7F9CF5&background=EBF4FF`; }}
                                            />
                                        ) : (
                                            <div className="w-full h-full flex items-center justify-center bg-white/10">
                                                <User size={32} className="text-white/60" />
                                            </div>
                                        )}
                                    </div>
                                </div>
                                <div className="text-center md:text-left flex-1 space-y-2">
                                    <h4 className="text-2xl font-black tracking-tight leading-tight">{selectedEmployee.nama}</h4>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-sm">
                                        <span className="bg-white/20 px-2.5 py-0.5 rounded-lg font-bold border border-white/20 backdrop-blur-sm">{selectedEmployee.nip}</span>
                                        <span className="w-1 h-1 bg-white/40 rounded-full"></span>
                                        <span className="font-medium opacity-90">{selectedEmployee.jabatan?.nama || '-'}</span>
                                        <span className="w-1 h-1 bg-white/40 rounded-full"></span>
                                        <span className="font-medium opacity-90">{selectedEmployee.unit?.nama || '-'}</span>
                                    </div>
                                    <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
                                        <span className="px-2.5 py-0.5 bg-white/15 rounded-full text-[10px] font-bold border border-white/10 uppercase tracking-wider">{selectedEmployee.status_pegawai || 'PNS'}</span>
                                        <span className="px-2.5 py-0.5 bg-amber-400 text-amber-950 rounded-full text-[10px] font-black uppercase tracking-wider">{selectedEmployee.golongan}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Content Sections */}
                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                            {/* Main Info Row */}
                            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Informasi Kepegawaian */}
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2.5 px-1">
                                        <div className="w-9 h-9 bg-primary-100/50 rounded-lg flex items-center justify-center text-primary-700">
                                            <Briefcase size={18} strokeWidth={2.5} />
                                        </div>
                                        <h5 className="text-sm font-black text-slate-800 tracking-tight uppercase">Informasi Kepegawaian</h5>
                                    </div>
                                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden divide-y divide-slate-50">
                                        {[
                                            { label: 'Golongan / Pangkat', value: selectedEmployee.golongan, icon: <Award size={14} className="text-amber-500" /> },
                                            { label: 'Gaji Pokok', value: formatCurrency(selectedEmployee.gaji_pokok), icon: <Briefcase size={14} className="text-emerald-500" /> },
                                            { label: 'Status Pegawai', value: selectedEmployee.status_pegawai || 'PNS', icon: <User size={14} className="text-blue-500" /> },
                                            { label: 'Tanggal CPNS', value: formatDate(selectedEmployee.tanggal_cpns), icon: <Calendar size={14} className="text-indigo-500" /> },
                                            { label: 'Masa Kerja', value: `${selectedEmployee.masa_kerja_tahun || 0} Thn, ${selectedEmployee.masa_kerja_bulan || 0} Bln`, icon: <Clock size={14} className="text-rose-500" /> },
                                        ].map((item, i) => (
                                            <div key={i} className="flex justify-between items-center px-5 py-3 hover:bg-slate-50 transition-colors">
                                                <div className="flex items-center gap-2.5">
                                                    {item.icon}
                                                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{item.label}</span>
                                                </div>
                                                <span className="font-bold text-slate-900 text-sm">{item.value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </section>

                                {/* Kontak & Personal */}
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2.5 px-1">
                                        <div className="w-9 h-9 bg-primary-100/50 rounded-lg flex items-center justify-center text-primary-700">
                                            <User size={18} strokeWidth={2.5} />
                                        </div>
                                        <h5 className="text-sm font-black text-slate-800 tracking-tight uppercase">Kontak & Personal</h5>
                                    </div>
                                    <div className="bg-white rounded-3xl p-4 border border-slate-100 shadow-sm space-y-2.5">
                                        {[
                                            { label: 'Email Address', value: selectedEmployee.email || '-', color: 'blue', icon: <Mail size={16} /> },
                                            { label: 'WhatsApp / HP', value: selectedEmployee.no_hp || '-', color: 'emerald', icon: <Phone size={16} /> },
                                            { label: 'Tempat, Tgl Lahir', value: `${selectedEmployee.tempat_lahir || '-'}${selectedEmployee.tanggal_lahir ? `, ${formatDate(selectedEmployee.tanggal_lahir)}` : ''}`, color: 'rose', icon: <MapPin size={16} /> },
                                            { label: 'Jenis Kelamin', value: selectedEmployee.jenis_kelamin || '-', color: 'purple', icon: <User size={16} /> },
                                        ].map((item, i) => (
                                            <div key={i} className="flex items-center gap-3.5 p-3 rounded-2xl bg-slate-50 border border-slate-100/50">
                                                <div className={`w-9 h-9 bg-${item.color}-100/50 text-${item.color}-600 rounded-lg flex items-center justify-center flex-shrink-0`}>
                                                    {item.icon}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-[9px] font-black text-slate-400 uppercase mb-0.5 tracking-wider">{item.label}</p>
                                                    <p className="font-bold text-slate-800 text-xs truncate">{item.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                        {selectedEmployee.alamat && (
                                            <div className="flex gap-3 px-3 py-2 bg-slate-100/50 rounded-xl">
                                                <MapPin size={14} className="text-slate-400 mt-0.5 shrink-0" />
                                                <p className="text-[11px] font-bold text-slate-600 leading-snug italic line-clamp-1">{selectedEmployee.alamat}</p>
                                            </div>
                                        )}
                                    </div>
                                </section>
                            </div>

                            {/* Education Row */}
                            <div className="lg:col-span-12 grid grid-cols-1 md:grid-cols-2 gap-6">
                                {/* Pendidikan */}
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2.5 px-1">
                                        <div className="w-9 h-9 bg-primary-100/50 rounded-lg flex items-center justify-center text-primary-700">
                                            <GraduationCap size={18} strokeWidth={2.5} />
                                        </div>
                                        <h5 className="text-sm font-black text-slate-800 tracking-tight uppercase">Pendidikan Terakhir</h5>
                                    </div>
                                    <div className="bg-gradient-to-br from-white to-slate-50 rounded-3xl p-6 border border-slate-100 shadow-sm relative overflow-hidden">
                                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-primary-100/30 rounded-full blur-2xl"></div>
                                        <div className="relative z-10 space-y-4">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Institusi / Sekolah</p>
                                                <h6 className="font-black text-slate-900 text-lg leading-tight">{selectedEmployee.pendidikan_nama || '-'}</h6>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200/50 text-xs font-bold text-slate-700">
                                                <div>
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Jurusan</p>
                                                    {selectedEmployee.pendidikan_jurusan || '-'}
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Ijazah / Gelar</p>
                                                    <span className="px-2 py-0.5 bg-primary-600 text-white rounded-md text-[10px] font-black uppercase">{selectedEmployee.pendidikan_tk_ijazah || '-'}</span>
                                                </div>
                                            </div>
                                            <div className="flex justify-between items-center bg-white/60 px-4 py-2.5 rounded-xl border border-slate-100">
                                                <span className="text-[9px] font-black text-slate-400 uppercase">Thn Lulus</span>
                                                <span className="font-black text-primary-600 text-sm">{selectedEmployee.pendidikan_tahun_lulus || '-'}</span>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                {/* Pelatihan */}
                                <section className="space-y-3">
                                    <div className="flex items-center gap-2.5 px-1">
                                        <div className="w-9 h-9 bg-primary-100/50 rounded-lg flex items-center justify-center text-primary-700">
                                            <Award size={18} strokeWidth={2.5} />
                                        </div>
                                        <h5 className="text-sm font-black text-slate-800 tracking-tight uppercase">Diklat / Pelatihan</h5>
                                    </div>
                                    <div className="bg-gradient-to-br from-white to-slate-50 rounded-3xl p-6 border border-slate-100 shadow-sm relative overflow-hidden h-full">
                                        <div className="absolute -top-10 -right-10 w-24 h-24 bg-amber-100/30 rounded-full blur-2xl"></div>
                                        <div className="relative z-10 space-y-4">
                                            <div>
                                                <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">Nama Pelatihan</p>
                                                <h6 className="font-black text-slate-900 text-lg leading-tight uppercase tracking-tight">{selectedEmployee.latihan_jabatan_nama || '-'}</h6>
                                            </div>
                                            <div className="grid grid-cols-2 gap-4 pt-3 border-t border-slate-200/50">
                                                <div>
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Tahun Diklat</p>
                                                    <p className="font-bold text-slate-700 text-xs">{selectedEmployee.latihan_jabatan_tahun || '-'}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[8px] font-bold text-slate-400 uppercase mb-1">Durasi</p>
                                                    <span className="font-black text-slate-900 text-xs">{selectedEmployee.latihan_jabatan_jam ? selectedEmployee.latihan_jabatan_jam + ' Jam' : '-'}</span>
                                                </div>
                                            </div>
                                            {!selectedEmployee.latihan_jabatan_nama && (
                                                <div className="flex flex-col items-center justify-center py-4 text-slate-300">
                                                    <Award className="opacity-40" size={24} />
                                                    <p className="text-[10px] font-bold uppercase mt-2">Belum ada data</p>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </section>
                            </div>

                            {/* Job Description Info */}
                            <section className="lg:col-span-12 space-y-3">
                                <div className="flex items-center gap-2.5 px-1">
                                    <div className="w-9 h-9 bg-slate-100 rounded-lg flex items-center justify-center text-slate-600">
                                        <FileText size={18} strokeWidth={2.5} />
                                    </div>
                                    <h5 className="text-sm font-black text-slate-800 tracking-tight uppercase">Ikhtisar Jabatan</h5>
                                </div>
                                <div className="bg-white rounded-3xl p-8 border border-slate-100 shadow-sm relative overflow-hidden group">
                                    <div className="absolute top-0 right-0 p-8 opacity-[0.03] group-hover:opacity-[0.06] transition-opacity pointer-events-none transform -rotate-12 translate-x-4">
                                        <Briefcase size={120} />
                                    </div>
                                    <div className="relative z-10 flex items-start gap-6">
                                        <div className="hidden md:flex w-12 h-12 bg-primary-50 rounded-xl items-center justify-center text-primary-400 flex-shrink-0">
                                            <FileText size={24} />
                                        </div>
                                        <p className="text-slate-600 leading-relaxed text-sm md:text-base whitespace-pre-wrap font-medium">
                                            {selectedEmployee.jabatan?.ikhtisar || 'Informasi ikhtisar jabatan belum diisi atau tidak tersedia untuk jabatan ini.'}
                                        </p>
                                    </div>
                                </div>
                            </section>
                        </div>


                    </div>
                )}
            </Modal>
        </div>
    );
};

export default Reports;
