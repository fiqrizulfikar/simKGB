import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Briefcase, Loader2, FileText } from 'lucide-react';
import api from '../../services/api';
import type { Jabatan } from '../../types';
import Modal from '../../components/common/Modal';

const JabatanManagement: React.FC = () => {
    const [jabatans, setJabatans] = useState<Jabatan[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingJabatan, setEditingJabatan] = useState<Jabatan | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ nama: '', ikhtisar: '', nomenklatur_jabatan: '' });
    const [selectedIkhtisar, setSelectedIkhtisar] = useState<Jabatan | null>(null);
    const [filterNomenklatur, setFilterNomenklatur] = useState('all');

    const fetchJabatans = async () => {
        try {
            setLoading(true);
            const response = await api.get('/jabatans');
            setJabatans(response.data);
        } catch (error) {
            console.error('Failed to fetch jabatans', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchJabatans();
    }, []);

    const handleOpenModal = (jabatan: Jabatan | null = null) => {
        setEditingJabatan(jabatan);
        setFormData({
            nama: jabatan?.nama || '',
            ikhtisar: jabatan?.ikhtisar || '',
            nomenklatur_jabatan: jabatan?.nomenklatur_jabatan || ''
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            if (editingJabatan) {
                const response = await api.put(`/jabatans/${editingJabatan.id}`, formData);
                setJabatans(jabatans.map(j => j.id === editingJabatan.id ? response.data : j));
            } else {
                const response = await api.post('/jabatans', formData);
                setJabatans([...jabatans, response.data]);
            }
            setIsModalOpen(false);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal menyimpan data.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Yakin ingin menghapus jabatan ini?')) {
            try {
                await api.delete(`/jabatans/${id}`);
                setJabatans(jabatans.filter(j => j.id !== id));
            } catch (error) {
                alert('Gagal menghapus data.');
            }
        }
    };

    const truncateText = (text: string, limit: number) => {
        if (!text) return '-';
        return text.length > limit ? text.substring(0, limit) + '...' : text;
    };

    const NOMENKLATUR_OPTIONS = ['Fungsional Dosen', 'Fungsional Tertentu', 'Fungsional Umum', 'PPPK'];

    const filteredJabatans = jabatans.filter(j =>
        filterNomenklatur === 'all' || j.nomenklatur_jabatan === filterNomenklatur
    );

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Manajemen Jabatan</h2>
                    <p className="text-slate-500">Kelola daftar jabatan yang tersedia di sistem.</p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3">
                    <select
                        className="input min-w-[200px]"
                        value={filterNomenklatur}
                        onChange={(e) => setFilterNomenklatur(e.target.value)}
                    >
                        <option value="all">Semua Nomenklatur</option>
                        {NOMENKLATUR_OPTIONS.map(opt => (
                            <option key={opt} value={opt}>{opt}</option>
                        ))}
                    </select>
                    <button
                        onClick={() => handleOpenModal()}
                        className="btn btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                    >
                        <Plus size={18} />
                        <span>Tambah Jabatan</span>
                    </button>
                </div>
            </div>

            <div className="card shadow-md overflow-hidden bg-white max-w-4xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                                <th className="px-6 py-4">Nomenklatur</th>
                                <th className="px-6 py-4 w-1/3">Nama Jabatan</th>
                                <th className="px-6 py-4">Ikhtisar Jabatan</th>
                                <th className="px-6 py-4 text-center w-32">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={3} className="px-6 py-12 text-center text-slate-400">Memuat data...</td></tr>
                            ) : filteredJabatans.length === 0 ? (
                                <tr><td colSpan={4} className="px-6 py-12 text-center text-slate-400">Tidak ada data jabatan untuk kategori ini.</td></tr>
                            ) : (
                                filteredJabatans.map((j) => (
                                    <tr key={j.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-6 py-4 align-top">
                                            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[10px] font-black uppercase tracking-widest whitespace-nowrap">
                                                {j.nomenklatur_jabatan || 'Uncategorized'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-lg">
                                                    <Briefcase size={18} />
                                                </div>
                                                <span className="font-bold text-slate-700">{j.nama}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 align-top">
                                            <div className="space-y-1">
                                                <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                                    {truncateText(j.ikhtisar || '', 80)}
                                                </p>
                                                {j.ikhtisar && j.ikhtisar.length > 80 && (
                                                    <button
                                                        onClick={() => setSelectedIkhtisar(j)}
                                                        className="text-[11px] font-bold text-primary-600 hover:text-primary-700 uppercase tracking-wider flex items-center gap-1"
                                                    >
                                                        Lihat Detail
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center align-top">
                                            <div className="flex justify-center gap-1">
                                                <button
                                                    onClick={() => handleOpenModal(j)}
                                                    className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                                                    title="Edit"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(j.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Hapus"
                                                >
                                                    <Trash2 size={18} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Modal Form */}
            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingJabatan ? 'Ubah Jabatan' : 'Tambah Jabatan'}
                size="md"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1 uppercase tracking-wider">Nama Jabatan</label>
                        <input
                            type="text"
                            required
                            className="input"
                            placeholder="Contoh: Manager IT"
                            value={formData.nama}
                            onChange={(e) => setFormData({ ...formData, nama: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1 uppercase tracking-wider">Nomenklatur Jabatan</label>
                        <select
                            required
                            className="input"
                            value={formData.nomenklatur_jabatan}
                            onChange={(e) => setFormData({ ...formData, nomenklatur_jabatan: e.target.value })}
                        >
                            <option value="">Pilih Kategori</option>
                            {NOMENKLATUR_OPTIONS.map(opt => (
                                <option key={opt} value={opt}>{opt}</option>
                            ))}
                        </select>
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1 uppercase tracking-wider">Ikhtisar Jabatan</label>
                        <textarea
                            required
                            rows={6}
                            maxLength={1000}
                            className="input min-h-[150px] resize-none"
                            placeholder="Ringkasan tugas, tanggung jawab, dan fungsi jabatan..."
                            value={formData.ikhtisar}
                            onChange={(e) => setFormData({ ...formData, ikhtisar: e.target.value })}
                        />
                        <div className="flex justify-between px-1">
                            <span className="text-[10px] text-slate-400 font-medium">Contoh: Mengelola administrasi keuangan, menyusun laporan anggaran...</span>
                            <span className={`text-[10px] font-bold ${formData.ikhtisar.length > 900 ? 'text-red-500' : 'text-slate-400'}`}>
                                {formData.ikhtisar.length}/1000
                            </span>
                        </div>
                    </div>
                    <div className="flex flex-col sm:flex-row justify-end pt-4 border-t border-slate-100 gap-3">
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(false)}
                            className="btn bg-slate-100 text-slate-600 hover:bg-slate-200 px-6 w-full sm:w-auto"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn btn-primary px-8 py-3 flex items-center justify-center gap-2 shadow-lg shadow-primary-200 w-full sm:w-auto"
                        >
                            {isSubmitting && <Loader2 className="animate-spin" size={18} />}
                            Simpan Jabatan
                        </button>
                    </div>
                </form>
            </Modal>

            {/* Modal Detail Ikhtisar */}
            <Modal
                isOpen={!!selectedIkhtisar}
                onClose={() => setSelectedIkhtisar(null)}
                title={`Ikhtisar Jabatan: ${selectedIkhtisar?.nama}`}
                size="md"
            >
                <div className="space-y-4">
                    <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                        <div className="flex items-start gap-4">
                            <div className="p-3 bg-white rounded-xl text-primary-600 shadow-sm border border-slate-100">
                                <FileText size={24} />
                            </div>
                            <div className="flex-1">
                                <p className="text-slate-700 leading-relaxed whitespace-pre-wrap font-medium">
                                    {selectedIkhtisar?.ikhtisar}
                                </p>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end">
                        <button
                            onClick={() => setSelectedIkhtisar(null)}
                            className="btn btn-primary px-6"
                        >
                            Tutup
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default JabatanManagement;
