import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Search, Download, Edit, Trash2, Eye } from 'lucide-react';
import api from '../../services/api';
import type { Employee } from '../../types';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/common/Modal';
import EmployeeForm from './components/EmployeeForm';

const EmployeeManagement: React.FC = () => {

    const { user } = useAuth();
    const isPimpinan = user?.role === 'pimpinan';
    const isAdmin = user?.role === 'admin';

    const [employees, setEmployees] = useState<Employee[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [apiErrors, setApiErrors] = useState<Record<string, string[]> | undefined>(undefined);

    const fetchEmployees = async () => {
        try {
            setLoading(true);
            const response = await api.get('/employees', {
                params: { search, status_pegawai: statusFilter, limit: 500 }
            });
            setEmployees(response.data.data);
        } catch (error) {
            console.error('Failed to fetch employees', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchEmployees();
    }, [search, statusFilter]);

    const handleCreate = () => {
        setEditingEmployee(null);
        setApiErrors(undefined);
        setIsModalOpen(true);
    };

    const handleEdit = (employee: Employee) => {
        setEditingEmployee(employee);
        setApiErrors(undefined);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Apakah Anda yakin ingin menghapus data pegawai ini?')) {
            try {
                await api.delete(`/employees/${id}`);
                setEmployees(employees.filter((emp: Employee) => emp.id !== id));
            } catch (error) {
                console.error('Failed to delete employee', error);
                alert('Gagal menghapus pegawai.');
            }
        }
    };



    const handleFormSubmit = async (formData: any) => {
        try {
            setIsSubmitting(true);
            setApiErrors(undefined);
            if (editingEmployee) {
                // Laravel hack: Multipart PUT is only supported via POST with _method spoofing
                if (formData instanceof FormData) {
                    formData.append('_method', 'PUT');
                }
                const response = await api.post(`/employees/${editingEmployee.id}`, formData);
                setEmployees(employees.map((emp: Employee) => emp.id === editingEmployee.id ? response.data : emp));
            } else {
                const response = await api.post('/employees', formData);
                setEmployees([response.data, ...employees]);
            }
            setIsModalOpen(false);
        } catch (error: any) {
            console.error('Form submission error details:', error.response || error);
            if (error.response?.status === 422) {
                setApiErrors(error.response.data.errors);
            } else {
                const errorMsg = error.response?.data?.message || error.message || 'Terjadi kesalahan saat menyimpan data.';
                alert(`Error: ${errorMsg}`);
            }
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/reports/export-excel', {
                params: { search, status_pegawai: statusFilter },
                responseType: 'blob',
            });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `data-pegawai-${new Date().toISOString().split('T')[0]}.xlsx`);
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Failed to export data', error);
            alert('Gagal mengekspor data. Pastikan Anda memiliki izin.');
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <div className="flex items-center gap-3">
                        <h2 className="text-2xl font-bold text-slate-800">Manajemen Pegawai</h2>
                        {isPimpinan && (
                            <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-[10px] font-black uppercase tracking-wider rounded-lg">
                                Mode Pimpinan (View Only)
                            </span>
                        )}
                    </div>
                    <p className="text-slate-500">
                        {isPimpinan
                            ? 'Lihat data pegawai secara detail di sini.'
                            : 'Tambah, ubah, atau hapus data pegawai Anda di sini.'
                        }
                    </p>
                </div>
                {isAdmin && (
                    <div className="flex flex-wrap items-center gap-3">

                        <button
                            onClick={handleExport}
                            className="btn btn-secondary flex-1 md:flex-none flex items-center justify-center gap-2"
                        >
                            <Download size={18} />
                            <span>Export</span>
                        </button>
                        <button
                            onClick={handleCreate}
                            className="btn btn-primary w-full md:w-auto flex items-center justify-center gap-2"
                        >
                            <Plus size={18} />
                            <span>Tambah Pegawai</span>
                        </button>
                    </div>
                )}
            </div>

            <div className="card bg-white shadow-md">
                <div className="p-4 border-b border-slate-100 bg-slate-50/30 flex flex-col sm:flex-row gap-4">
                    <div className="relative flex-1">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                        <input
                            type="text"
                            placeholder="Cari NIP atau Nama..."
                            className="input pl-10 h-11"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>
                    <div className="sm:w-48">
                        <select
                            className="input h-11"
                            value={statusFilter}
                            onChange={(e) => setStatusFilter(e.target.value)}
                        >
                            <option value="">Semua Status</option>
                            <option value="PNS">PNS</option>
                            <option value="PPPK">PPPK</option>
                            <option value="Outsourcing">Outsourcing</option>
                        </select>
                    </div>
                </div>

                <div className="overflow-x-auto" style={{ maxWidth: '100%' }}>
                    <table className="w-full text-left whitespace-nowrap text-sm border-collapse" style={{ minWidth: isPimpinan ? '1600px' : '1700px' }}>
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold border-b border-slate-200">
                                <th rowSpan={2} className="px-4 py-3 text-center border-r border-slate-200 align-bottom">No</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Pegawai</th>
                                <th rowSpan={2} className="px-4 py-3 text-center border-r border-slate-200 align-bottom">Status</th>
                                <th rowSpan={2} className="px-4 py-3 text-center border-r border-slate-200 align-bottom">L/P</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Tempat/Tgl Lahir</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Alamat</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">NIP</th>
                                <th colSpan={2} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Pangkat</th>
                                <th colSpan={2} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Jabatan</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Unit Kerja</th>
                                <th colSpan={2} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Masa Kerja</th>
                                <th colSpan={3} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Latihan Jabatan</th>
                                <th colSpan={4} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Pendidikan</th>
                                <th colSpan={2} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">PPPK</th>
                                <th colSpan={2} className="px-4 py-2 text-center border-r border-slate-200 border-b border-slate-200">Kontrak</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Nomor HP</th>
                                <th rowSpan={2} className="px-4 py-3 border-r border-slate-200 align-bottom">Email</th>
                                {isAdmin && <th rowSpan={2} className="px-4 py-3 text-center align-bottom">Aksi</th>}
                            </tr>
                            <tr className="bg-slate-50/80 text-slate-400 text-[10px] uppercase tracking-wider font-bold border-b border-slate-200">
                                {/* Pangkat sub */}
                                <th className="px-3 py-2 text-center border-r border-slate-200">Gol</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">TMT</th>
                                {/* Jabatan sub */}
                                <th className="px-3 py-2 border-r border-slate-200">Nama</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">TMT</th>
                                {/* Masa Kerja sub */}
                                <th className="px-3 py-2 text-center border-r border-slate-200">Thn</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Bln</th>
                                {/* Latihan Jabatan sub */}
                                <th className="px-3 py-2 border-r border-slate-200">Nama</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Thn</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Bln / Jam</th>
                                {/* Pendidikan sub */}
                                <th className="px-3 py-2 border-r border-slate-200">Nama</th>
                                <th className="px-3 py-2 border-r border-slate-200">Jurusan</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Th Lulus</th>
                                <th className="px-3 py-2 border-r border-slate-200">Tk Ijazah</th>
                                {/* PPPK sub */}
                                <th className="px-3 py-2 text-center border-r border-slate-200">TMT</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Lama (Thn)</th>
                                {/* Kontrak sub */}
                                <th className="px-3 py-2 text-center border-r border-slate-200">Mulai</th>
                                <th className="px-3 py-2 text-center border-r border-slate-200">Selesai</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr>
                                    <td colSpan={isAdmin ? 30 : 28} className="px-6 py-12 text-center text-slate-400 font-medium">
                                        Memuat data...
                                    </td>
                                </tr>
                            ) : employees.length === 0 ? (
                                <tr>
                                    <td colSpan={isAdmin ? 30 : 28} className="px-6 py-12 text-center text-slate-400 font-medium">
                                        Tidak ada data pegawai ditemukan.
                                    </td>
                                </tr>
                            ) : (
                                employees.map((emp, index) => (
                                    <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-4 py-3 text-center text-slate-500 font-medium">{index + 1}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                <div className="w-9 h-9 rounded-xl overflow-hidden bg-slate-100 flex-shrink-0 border border-slate-200">
                                                    <img
                                                        src={emp.foto_url}
                                                        alt={emp.nama}
                                                        className="w-full h-full object-cover"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = `https://ui-avatars.com/api/?name=${encodeURIComponent(emp.nama)}&color=7F9CF5&background=EBF4FF`;
                                                        }}
                                                    />
                                                </div>
                                                <span className="font-bold text-slate-900">{emp.nama}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center">
                                            <div className="flex items-center justify-center gap-1.5">
                                                <span className={`min-w-[85px] px-2 py-1 rounded-full text-[9px] font-black uppercase tracking-widest text-center ${emp.status_pegawai === 'Outsourcing'
                                                    ? 'bg-amber-100 text-amber-700'
                                                    : emp.status_pegawai === 'PPPK'
                                                        ? 'bg-blue-100 text-blue-700'
                                                        : 'bg-emerald-100 text-emerald-700'
                                                    }`}>
                                                    {emp.status_pegawai}
                                                </span>
                                                {emp.user && (
                                                    <span className={`px-2 py-0.5 rounded-full text-[8px] font-bold uppercase tracking-tight ${emp.user.role === 'admin'
                                                        ? 'bg-rose-50 text-rose-600 border border-rose-100'
                                                        : emp.user.role === 'pimpinan'
                                                            ? 'bg-purple-50 text-purple-600 border border-purple-100'
                                                            : 'bg-slate-50 text-slate-500 border border-slate-200'
                                                        }`}>
                                                        {emp.user.role}
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-center text-slate-700">{emp.jenis_kelamin === 'Laki-laki' ? 'L' : emp.jenis_kelamin === 'Perempuan' ? 'P' : '-'}</td>
                                        <td className="px-4 py-3 text-slate-700">
                                            {emp.tempat_lahir || '-'}{emp.tanggal_lahir ? `, ${new Date(emp.tanggal_lahir).toLocaleDateString('id-ID')}` : ''}
                                        </td>
                                        <td className="px-4 py-3 text-slate-700 max-w-[200px] truncate" title={emp.alamat || ''}>
                                            {emp.alamat || '-'}
                                        </td>
                                        <td className="px-4 py-3 font-mono text-xs text-slate-600">{emp.nip}</td>
                                        {/* Pangkat */}
                                        <td className="px-3 py-3 text-center">
                                            {emp.status_pegawai === 'PNS' && (
                                                <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-md text-xs font-bold">{emp.golongan}</span>
                                            )}
                                            {emp.status_pegawai === 'PPPK' && emp.golongan_pppk && (
                                                <span className="px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-md text-xs font-bold">{emp.golongan_pppk}</span>
                                            )}
                                        </td>
                                        <td className="px-3 py-3 text-xs text-slate-600 text-center">{emp.tmt_pangkat ? new Date(emp.tmt_pangkat).toLocaleDateString('id-ID') : '-'}</td>
                                        {/* Jabatan */}
                                        <td className="px-3 py-3 text-sm text-slate-700">{emp.jabatan?.nama || '-'}</td>
                                        <td className="px-3 py-3 text-xs text-slate-600 text-center">{emp.tmt_jabatan ? new Date(emp.tmt_jabatan).toLocaleDateString('id-ID') : '-'}</td>
                                        {/* Unit Kerja */}
                                        <td className="px-3 py-3 text-sm text-slate-700">{emp.unit?.nama || '-'}</td>
                                        {/* Masa Kerja */}
                                        <td className="px-3 py-3 text-center text-slate-700">{emp.masa_kerja_tahun ?? '-'}</td>
                                        <td className="px-3 py-3 text-center text-slate-700">{emp.masa_kerja_bulan ?? '-'}</td>
                                        {/* Latihan Jabatan */}
                                        <td className="px-3 py-3 text-slate-700">{emp.latihan_jabatan_nama || '-'}</td>
                                        <td className="px-3 py-3 text-center text-slate-600">{emp.latihan_jabatan_tahun || '-'}</td>
                                        <td className="px-3 py-3 text-center text-slate-600">{emp.latihan_jabatan_jam ?? '-'}</td>
                                        {/* Pendidikan */}
                                        <td className="px-3 py-3 text-slate-700">{emp.pendidikan_nama || '-'}</td>
                                        <td className="px-3 py-3 text-slate-700">{emp.pendidikan_jurusan || '-'}</td>
                                        <td className="px-3 py-3 text-center text-slate-600">{emp.pendidikan_tahun_lulus || '-'}</td>
                                        <td className="px-3 py-3 text-slate-700">{emp.pendidikan_tk_ijazah || '-'}</td>
                                        {/* PPPK */}
                                        <td className="px-3 py-3 text-xs text-slate-600 text-center">{emp.tmt_pppk ? new Date(emp.tmt_pppk).toLocaleDateString('id-ID') : '-'}</td>
                                        <td className="px-3 py-3 text-center text-slate-700">{emp.lama_kontrak ?? '-'}</td>
                                        {/* Kontrak */}
                                        <td className="px-3 py-3 text-xs text-slate-600 text-center">{emp.tgl_mulai_kontrak ? new Date(emp.tgl_mulai_kontrak).toLocaleDateString('id-ID') : '-'}</td>
                                        <td className="px-3 py-3 text-xs text-slate-600 text-center">{emp.tgl_selesai_kontrak ? new Date(emp.tgl_selesai_kontrak).toLocaleDateString('id-ID') : '-'}</td>
                                        {/* Kontak */}
                                        <td className="px-3 py-3 text-slate-600">{emp.telepon || emp.no_hp || '-'}</td>
                                        <td className="px-3 py-3 text-xs text-slate-600">{emp.email || '-'}</td>
                                        {/* Aksi */}
                                        {isAdmin && (
                                            <td className="px-3 py-3 text-center">
                                                <div className="flex justify-center gap-1">
                                                    <Link
                                                        to={`/employees/${emp.id}`}
                                                        title="Lihat Detail"
                                                        className="p-1.5 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                                                    >
                                                        <Eye size={16} />
                                                    </Link>

                                                    <button
                                                        onClick={() => handleEdit(emp)}
                                                        className="p-1.5 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(emp.id)}
                                                        className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        )}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                        Menampilkan <span className="font-semibold text-slate-900">{employees.length}</span> data
                    </p>
                </div>
            </div>

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingEmployee ? 'Ubah Data Pegawai' : 'Tambah Pegawai Baru'}
                size="lg"
            >
                <EmployeeForm
                    initialData={editingEmployee}
                    apiErrors={apiErrors}
                    onSubmit={handleFormSubmit}
                    loading={isSubmitting}
                />
            </Modal>


        </div>
    );
};

export default EmployeeManagement;
