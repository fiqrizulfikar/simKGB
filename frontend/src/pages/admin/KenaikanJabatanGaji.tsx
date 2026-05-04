import React, { useEffect, useState, useMemo } from 'react';
import {
    Search,
    Calendar,
    Info,
    TrendingUp,
    DollarSign,
    Filter,
    ChevronLeft,
    ChevronRight,
    ArrowUpDown,
    Upload,
    FileText,
    Check,
    AlertCircle,
    Eye,
    Download
} from 'lucide-react';
import api from '../../services/api';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../contexts/AuthContext';

const KenaikanJabatanGaji: React.FC = () => {
    const { user } = useAuth();
    const [upcoming, setUpcoming] = useState<any[]>([]);
    const [stats, setStats] = useState<any>(null);
    const [units, setUnits] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    // Filters & Search
    const [searchQuery, setSearchQuery] = useState('');
    const [unitFilter, setUnitFilter] = useState('all');

    // Sort & Pagination
    const [sortConfig, setSortConfig] = useState<{ key: string, direction: 'asc' | 'desc' } | null>({ key: 'tanggal', direction: 'asc' });
    const [currentPage, setCurrentPage] = useState(1);
    const [itemsPerPage] = useState(10);

    // New Scan SK & History states
    const [activeTab, setActiveTab] = useState<'upcoming' | 'history'>('upcoming');
    const [history, setHistory] = useState<any[]>([]);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [selectedHistory, setSelectedHistory] = useState<any | null>(null);
    const [uploadLoading, setUploadLoading] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);

    const fetchData = async () => {
        try {
            setLoading(true);
            const [promoRes, statsRes, unitsRes] = await Promise.all([
                api.get('/promotions/upcoming'),
                api.get('/promotions/stats'),
                api.get('/units')
            ]);
            setUpcoming(promoRes.data);
            setStats(statsRes.data);
            setUnits(unitsRes.data);

            // If we are on history tab, fetch history too
            if (activeTab === 'history') {
                fetchHistory();
            }
        } catch (error) {
            console.error('Failed to fetch data', error);
        } finally {
            setLoading(false);
        }
    };

    const fetchHistory = async () => {
        try {
            const res = await api.get('/promotions/history', { params: { search: searchQuery, limit: 100 } });
            setHistory(res.data.data);
        } catch (error) {
            console.error('Failed to fetch history', error);
        }
    };

    useEffect(() => {
        fetchData();
    }, [activeTab]);

    // Filtered Data for Main Table
    const filteredData = useMemo(() => {
        return upcoming.filter(item => {
            const matchesSearch = item.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
                item.nip.includes(searchQuery);
            const matchesUnit = unitFilter === 'all' || item.unit_nama === unitFilter;

            return matchesSearch && matchesUnit;
        });
    }, [upcoming, searchQuery, unitFilter]);

    // Sorted Data
    const sortedData = useMemo(() => {
        let sortableItems = [...filteredData];
        if (sortConfig !== null) {
            sortableItems.sort((a, b) => {
                const aValue = a[sortConfig.key];
                const bValue = b[sortConfig.key];
                if (aValue < bValue) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (aValue > bValue) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return sortableItems;
    }, [filteredData, sortConfig]);

    // Paginated Data
    const paginatedData = useMemo(() => {
        const firstPageIndex = (currentPage - 1) * itemsPerPage;
        const lastPageIndex = firstPageIndex + itemsPerPage;
        return sortedData.slice(firstPageIndex, lastPageIndex);
    }, [sortedData, currentPage]);

    const totalPages = Math.ceil(sortedData.length / itemsPerPage);

    const handleSort = (key: string) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const handleProcess = async (employeeId: number) => {
        if (user?.role === 'pimpinan') return;
        if (!window.confirm('Proses kenaikan gaji berkala untuk pegawai ini?')) return;

        try {
            await api.post(`/promotions/process/${employeeId}`);
            fetchData(); // Refresh all data
            alert('Kenaikan gaji berkala berhasil diproses. Data kini tersedia di tab Riwayat.');
        } catch (error: any) {
            console.error('Failed to process promotion', error);
            alert(error.response?.data?.message || 'Gagal memproses kenaikan gaji.');
        }
    };

    const handleUploadClick = (item: any) => {
        setSelectedHistory(item);
        setSelectedFile(null);
        setIsUploadModalOpen(true);
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 2 * 1024 * 1024) {
                alert('Ukuran file maksimal 2MB');
                return;
            }
            setSelectedFile(file);
        }
    };

    const handleUploadSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedFile || !selectedHistory) return;

        const formData = new FormData();
        formData.append('file', selectedFile);

        try {
            setUploadLoading(true);
            await api.post(`/promotions/history/${selectedHistory.id}/upload-sk`, formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert('File SK berhasil diupload');
            setIsUploadModalOpen(false);
            fetchHistory();
        } catch (error: any) {
            console.error('Upload error', error);
            alert(error.response?.data?.message || 'Gagal mengupload file.');
        } finally {
            setUploadLoading(false);
        }
    };

    const handleDownload = async (item: any) => {
        try {
            const response = await api.get(`/promotions/history/${item.id}/download-sk`, {
                responseType: 'blob'
            });

            // Extract extension
            const extension = item.file_sk ? item.file_sk.split('.').pop()?.toLowerCase() : 'pdf';
            const fileName = `SK-Gaji-${item.employee?.nip}.${extension}`;

            const url = window.URL.createObjectURL(new Blob([response.data], { type: response.headers['content-type'] }));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (error) {
            console.error('Download error', error);
            alert('Gagal mendownload file.');
        }
    };

    const getStatusBadge = (level: string) => {
        if (level === 'overdue') {
            return (
                <span className="px-3 py-1 bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                    Overdue
                </span>
            );
        }
        if (level === 'due' || level === 'reminder_3_bulan') {
            return (
                <span className="px-3 py-1 bg-amber-100 text-amber-700 border border-amber-200 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                    Due
                </span>
            );
        }
        return (
            <span className="px-3 py-1 bg-blue-100 text-blue-700 border border-blue-200 rounded-lg text-[10px] font-black uppercase tracking-widest shadow-sm">
                Upcoming
            </span>
        );
    };

    const StatCard = ({ title, value, color, icon: Icon }: any) => (
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-5 hover:shadow-md transition-all duration-300">
            <div className={`p-4 rounded-2xl ${color} bg-opacity-10 text-${color.split('-')[1]}-600`}>
                <Icon size={24} />
            </div>
            <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{title}</p>
                <p className="text-2xl font-black text-slate-900 mt-0.5">{value || 0}</p>
            </div>
        </div>
    );

    return (
        <div className="max-w-7xl mx-auto space-y-8 pb-20">
            {/* Header */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-black text-slate-900 tracking-tight text-center md:text-left">Notifikasi Gaji Berkala</h1>
                    <p className="text-slate-500 font-medium mt-1 text-center md:text-left">
                        {activeTab === 'upcoming'
                            ? 'Monitoring jadwal kenaikan gaji berkala pegawai berdasarkan periode 2 tahunan.'
                            : 'Daftar riwayat kenaikan gaji yang telah diproses dan manajemen scan SK.'}
                    </p>
                </div>
                <div className="flex border-2 border-slate-100 bg-slate-50 p-1.5 rounded-[2rem] shadow-inner">
                    <button
                        onClick={() => setActiveTab('upcoming')}
                        className={`px-8 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'upcoming' ? 'bg-white text-primary-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Upcoming
                    </button>
                    <button
                        onClick={() => setActiveTab('history')}
                        className={`px-8 py-2.5 rounded-[1.5rem] text-[10px] font-black uppercase tracking-widest transition-all duration-300 ${activeTab === 'history' ? 'bg-white text-primary-600 shadow-md' : 'text-slate-400 hover:text-slate-600'}`}
                    >
                        Riwayat
                    </button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard
                    title="Total Kenaikan Gaji"
                    value={stats?.total_kenaikan.kenaikan_gaji}
                    color="bg-amber-500"
                    icon={DollarSign}
                />
                <StatCard
                    title="Status Overdue"
                    value={stats?.status_notifikasi.overdue}
                    color="bg-rose-500"
                    icon={Calendar}
                />
                <StatCard
                    title="Status Due"
                    value={stats?.status_notifikasi.due}
                    color="bg-orange-500"
                    icon={TrendingUp}
                />
                <StatCard
                    title="Status Upcoming"
                    value={stats?.status_notifikasi.upcoming}
                    color="bg-blue-500"
                    icon={Info}
                />
            </div>

            {/* Main Content Card */}
            <div className="bg-white rounded-[2.5rem] border border-slate-100 shadow-xl shadow-slate-200/40 overflow-hidden">
                {/* Filters & Actions */}
                <div className="p-6 flex flex-col md:flex-row gap-4 items-center justify-between border-b border-slate-50">
                    <div className="flex flex-1 items-center gap-4 w-full">
                        <div className="relative flex-1 group">
                            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary-500 transition-colors" size={18} />
                            <input
                                type="text"
                                placeholder="Cari Nama atau NIP..."
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-bold focus:ring-4 focus:ring-primary-500/5 transition-all outline-none"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </div>
                        <div className="relative w-full md:w-64">
                            <Filter className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                            <select
                                className="w-full pl-11 pr-4 py-3 bg-slate-50 border-none rounded-2xl text-sm font-bold appearance-none outline-none focus:ring-4 focus:ring-primary-500/5 transition-all"
                                value={unitFilter}
                                onChange={(e) => setUnitFilter(e.target.value)}
                            >
                                <option value="all">Semua Unit Kerja</option>
                                {units.map(u => (
                                    <option key={u.id} value={u.nama}>{u.nama}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50/30 text-[10px] text-slate-400 font-black uppercase tracking-widest border-b border-slate-100">
                                <th className="px-8 py-5">Nama Pegawai</th>
                                <th className="px-8 py-5">NIP</th>
                                <th className="px-8 py-5">Unit Kerja</th>
                                <th className="px-8 py-5">{activeTab === 'upcoming' ? 'Status Pegawai' : 'Kenaikan'}</th>
                                <th className="px-8 py-5">{activeTab === 'upcoming' ? 'TMT Gaji Terakhir' : 'Gaji Lama'}</th>
                                <th className="px-8 py-5 cursor-pointer hover:bg-slate-50 transition-colors" onClick={() => handleSort('tanggal')}>
                                    <div className="flex items-center gap-2">
                                        {activeTab === 'upcoming' ? 'Target Berikutnya' : 'Berlaku Sejak'}
                                        <ArrowUpDown size={12} className="text-slate-300" />
                                    </div>
                                </th>
                                <th className="px-8 py-5">{activeTab === 'upcoming' ? 'Status' : 'Scan SK'}</th>
                                <th className="px-8 py-5 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-50">
                            {loading ? (
                                Array(5).fill(0).map((_, i) => (
                                    <tr key={i} className="animate-pulse">
                                        <td colSpan={8} className="px-8 py-6"><div className="h-5 bg-slate-100 rounded-lg w-full"></div></td>
                                    </tr>
                                ))
                            ) : (activeTab === 'upcoming' ? paginatedData : history).length === 0 ? (
                                <tr>
                                    <td colSpan={8} className="px-8 py-20 text-center">
                                        <div className="flex flex-col items-center gap-3">
                                            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center text-slate-200">
                                                <Calendar size={32} />
                                            </div>
                                            <p className="font-bold text-slate-400">
                                                {activeTab === 'upcoming' ? 'Tidak ada data kenaikan gaji ditemukan.' : 'Belum ada riwayat kenaikan gaji.'}
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                (activeTab === 'upcoming' ? paginatedData : history).map((item: any, idx: number) => (
                                    <tr key={idx} className="hover:bg-slate-50/50 transition-all duration-200 group">
                                        <td className="px-8 py-5">
                                            <p className="font-black text-slate-700 text-sm group-hover:text-primary-600 transition-colors uppercase tracking-tight">
                                                {activeTab === 'upcoming' ? item.nama : item.employee?.nama}
                                            </p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className="font-mono text-xs font-bold text-slate-400">{activeTab === 'upcoming' ? item.nip : item.employee?.nip}</span>
                                        </td>
                                        <td className="px-8 py-5">
                                            <p className="text-sm font-bold text-slate-600">
                                                {activeTab === 'upcoming' ? item.unit_nama : item.employee?.unit?.nama || '-'}
                                            </p>
                                        </td>
                                        <td className="px-8 py-5">
                                            <span className={`px-3 py-1 rounded-lg text-[10px] font-black uppercase tracking-widest ${item.status_pegawai === 'PNS' || item.employee?.status_pegawai === 'PNS' ? 'bg-blue-50 text-blue-600' :
                                                item.status_pegawai === 'PPPK' || item.employee?.status_pegawai === 'PPPK' ? 'bg-emerald-50 text-emerald-600' :
                                                    'bg-slate-50 text-slate-600'
                                                }`}>
                                                {activeTab === 'upcoming' ? item.status_pegawai : (item.gaji_baru ? 'Gaji Berkala' : item.jenis_kenaikan)}
                                            </span>
                                        </td>
                                        <td className="px-8 py-5 text-xs font-bold text-slate-500">
                                            {activeTab === 'upcoming' ? (item.tmt_terakhir || '-') : (item.gaji_lama ? `Rp ${item.gaji_lama.toLocaleString('id-ID')}` : '-')}
                                        </td>
                                        <td className="px-8 py-5">
                                            <div className="flex flex-col">
                                                <div className="flex items-center gap-2 text-slate-700">
                                                    <Calendar size={14} className="text-primary-400" />
                                                    <p className="text-sm font-black">
                                                        {activeTab === 'upcoming' ? item.tanggal : new Date(item.tanggal_berlaku).toLocaleDateString('id-ID')}
                                                    </p>
                                                </div>
                                                <p className="text-[10px] font-bold text-slate-400 mt-0.5 uppercase tracking-wider">
                                                    {activeTab === 'upcoming' ? item.sisa_waktu : 'Diterapkan'}
                                                </p>
                                            </div>
                                        </td>
                                        <td className="px-8 py-5">
                                            {activeTab === 'upcoming' ? (
                                                getStatusBadge(item.notification_level)
                                            ) : (
                                                <div className="flex items-center gap-2">
                                                    {item.file_sk ? (
                                                        <span className="flex items-center gap-1.5 px-2 py-1 bg-emerald-50 text-emerald-600 rounded-lg text-[10px] font-black uppercase tracking-widest border border-emerald-100 shadow-sm">
                                                            <Check size={12} /> Tersedia
                                                        </span>
                                                    ) : (
                                                        <span className="flex items-center gap-1.5 px-2 py-1 bg-slate-50 text-slate-400 rounded-lg text-[10px] font-black uppercase tracking-widest border border-slate-100">
                                                            <AlertCircle size={12} /> Belum Upload
                                                        </span>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-8 py-5 text-center">
                                            {activeTab === 'upcoming' ? (
                                                (item.notification_level === 'due' || item.notification_level === 'overdue') && (
                                                    <button
                                                        onClick={() => handleProcess(item.pegawai_id)}
                                                        className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-widest rounded-xl transition-all shadow-lg shadow-emerald-600/20 active:scale-95"
                                                    >
                                                        Proses
                                                    </button>
                                                )
                                            ) : (
                                                <div className="flex justify-center gap-2">
                                                    {!item.file_sk ? (
                                                        user?.role !== 'pimpinan' && (
                                                            <button
                                                                onClick={() => handleUploadClick(item)}
                                                                className="p-2.5 bg-primary-600 hover:bg-primary-700 text-white rounded-xl transition-all shadow-lg shadow-primary-200"
                                                                title="Upload SK"
                                                            >
                                                                <Upload size={14} />
                                                            </button>
                                                        )
                                                    ) : (
                                                        <>
                                                            <a
                                                                href={item.file_sk_url}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-xl transition-all shadow-lg shadow-blue-200"
                                                                title="Lihat SK"
                                                            >
                                                                <Eye size={14} />
                                                            </a>
                                                            <button
                                                                onClick={() => handleDownload(item)}
                                                                className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-xl transition-all shadow-lg shadow-emerald-200"
                                                                title="Download SK"
                                                            >
                                                                <Download size={14} />
                                                            </button>
                                                            {user?.role !== 'pimpinan' && (
                                                                <button
                                                                    onClick={() => handleUploadClick(item)}
                                                                    className="p-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl transition-all"
                                                                    title="Ganti SK"
                                                                >
                                                                    <Upload size={14} />
                                                                </button>
                                                            )}
                                                        </>
                                                    )}
                                                </div>
                                            )}
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="p-6 bg-slate-50/30 border-t border-slate-50 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-sm font-bold text-slate-400">
                        Menampilkan <span className="text-slate-900">{paginatedData.length}</span> dari <span className="text-slate-900">{sortedData.length}</span> data
                    </p>
                    <div className="flex items-center gap-2">
                        <button
                            disabled={currentPage === 1}
                            onClick={() => setCurrentPage(p => p - 1)}
                            className="p-2 bg-white border border-slate-100 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-all"
                        >
                            <ChevronLeft size={18} />
                        </button>
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                                key={page}
                                onClick={() => setCurrentPage(page)}
                                className={`w-10 h-10 rounded-xl text-sm font-black transition-all ${currentPage === page
                                    ? 'bg-primary-600 text-white shadow-lg shadow-primary-600/20'
                                    : 'bg-white border border-slate-100 text-slate-500 hover:bg-slate-50'
                                    }`}
                            >
                                {page}
                            </button>
                        ))}
                        <button
                            disabled={currentPage === totalPages}
                            onClick={() => setCurrentPage(p => p + 1)}
                            className="p-2 bg-white border border-slate-100 rounded-xl text-slate-500 hover:bg-slate-50 disabled:opacity-50 transition-all"
                        >
                            <ChevronRight size={18} />
                        </button>
                    </div>
                </div>
            </div>

            <Modal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                title={`Upload Scan SK - ${selectedHistory?.employee?.nama}`}
                size="sm"
            >
                <form onSubmit={handleUploadSubmit} className="space-y-6">
                    <div className="p-6 bg-slate-50 rounded-[2rem] border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-center group hover:border-primary-300 transition-colors relative overflow-hidden">
                        {selectedFile ? (
                            <div className="space-y-3 relative z-10">
                                <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-emerald-100">
                                    <FileText size={32} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900 truncate max-w-[200px]">{selectedFile.name}</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSelectedFile(null)}
                                    className="text-[10px] font-black text-rose-500 uppercase tracking-widest hover:text-rose-600"
                                >
                                    Ganti File
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3 relative z-10">
                                <div className="w-16 h-16 bg-primary-50 text-primary-600 rounded-2xl flex items-center justify-center mx-auto shadow-lg shadow-primary-50 group-hover:scale-110 transition-transform">
                                    <Upload size={32} strokeWidth={2.5} />
                                </div>
                                <div>
                                    <p className="text-sm font-black text-slate-900">Pilih File Scan SK</p>
                                    <p className="text-[10px] font-bold text-slate-400 uppercase mt-1">PDF, JPG, PNG (Max 2MB)</p>
                                </div>
                                <input
                                    type="file"
                                    accept=".pdf,.jpg,.jpeg,.png"
                                    onChange={handleFileChange}
                                    className="absolute inset-0 opacity-0 cursor-pointer"
                                />
                            </div>
                        )}
                        <div className="absolute top-0 right-0 p-8 -mr-8 -mt-8 bg-primary-500/5 rounded-full blur-2xl"></div>
                    </div>

                    <div className="flex flex-col gap-3 pt-2">
                        <button
                            type="submit"
                            disabled={!selectedFile || uploadLoading}
                            className="btn btn-primary w-full py-4 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-primary-200"
                        >
                            {uploadLoading ? (
                                <>
                                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                                    <span>Mengupload...</span>
                                </>
                            ) : (
                                <>
                                    <Check size={18} />
                                    <span>Simpan Scan SK</span>
                                </>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsUploadModalOpen(false)}
                            className="btn bg-slate-50 text-slate-500 hover:bg-slate-100 w-full py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest"
                        >
                            Batal
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default KenaikanJabatanGaji;
