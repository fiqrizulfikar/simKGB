import React, { useEffect, useState } from 'react';
import { Plus, Edit, Trash2, Building2, Loader2 } from 'lucide-react';
import api from '../../services/api';
import type { Unit } from '../../types';
import Modal from '../../components/common/Modal';

const UnitManagement: React.FC = () => {
    const [units, setUnits] = useState<Unit[]>([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUnit, setEditingUnit] = useState<Unit | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState({ nama: '' });

    const fetchUnits = async () => {
        try {
            setLoading(true);
            const response = await api.get('/units');
            setUnits(response.data);
        } catch (error) {
            console.error('Failed to fetch units', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUnits();
    }, []);

    const handleOpenModal = (unit: Unit | null = null) => {
        setEditingUnit(unit);
        setFormData({ nama: unit?.nama || '' });
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            setIsSubmitting(true);
            if (editingUnit) {
                const response = await api.put(`/units/${editingUnit.id}`, formData);
                setUnits(units.map(u => u.id === editingUnit.id ? response.data : u));
            } else {
                const response = await api.post('/units', formData);
                setUnits([...units, response.data]);
            }
            setIsModalOpen(false);
        } catch (error: any) {
            alert(error.response?.data?.message || 'Gagal menyimpan data.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id: number) => {
        if (window.confirm('Yakin ingin menghapus unit ini?')) {
            try {
                await api.delete(`/units/${id}`);
                setUnits(units.filter(u => u.id !== id));
            } catch (error) {
                alert('Gagal menghapus data.');
            }
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">Manajemen Unit Kerja</h2>
                    <p className="text-slate-500">Kelola daftar unit/divisi perusahaan Anda.</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="btn btn-primary w-full sm:w-auto flex items-center justify-center gap-2"
                >
                    <Plus size={18} />
                    <span>Tambah Unit</span>
                </button>
            </div>

            <div className="card shadow-md overflow-hidden bg-white max-w-2xl">
                <div className="overflow-x-auto">
                    <table className="w-full text-left whitespace-nowrap">
                        <thead>
                            <tr className="bg-slate-50 text-slate-500 text-xs uppercase tracking-wider font-bold">
                                <th className="px-6 py-4">Nama Unit</th>
                                <th className="px-6 py-4 text-center">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {loading ? (
                                <tr><td colSpan={2} className="px-6 py-12 text-center text-slate-400">Memuat data...</td></tr>
                            ) : units.length === 0 ? (
                                <tr><td colSpan={2} className="px-6 py-12 text-center text-slate-400">Belum ada data unit.</td></tr>
                            ) : (
                                units.map((u) => (
                                    <tr key={u.id} className="hover:bg-slate-50/50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                                    <Building2 size={18} />
                                                </div>
                                                <span className="font-bold text-slate-700">{u.nama}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 text-center">
                                            <div className="flex justify-center gap-2">
                                                <button
                                                    onClick={() => handleOpenModal(u)}
                                                    className="p-2 text-primary-500 hover:bg-primary-50 rounded-lg transition-colors"
                                                >
                                                    <Edit size={18} />
                                                </button>
                                                <button
                                                    onClick={() => handleDelete(u.id)}
                                                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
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

            <Modal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                title={editingUnit ? 'Ubah Unit Kerja' : 'Tambah Unit Kerja'}
                size="sm"
            >
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Nama Unit</label>
                        <input
                            type="text"
                            required
                            className="input"
                            placeholder="Contoh: Divisi Keuangan"
                            value={formData.nama}
                            onChange={(e) => setFormData({ nama: e.target.value })}
                        />
                    </div>
                    <div className="flex flex-col sm:flex-row justify-end pt-4 border-t border-slate-50 gap-3">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn btn-primary px-8 py-3 flex items-center justify-center gap-2 w-full sm:w-auto"
                        >
                            {isSubmitting && <Loader2 className="animate-spin" size={18} />}
                            Simpan
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default UnitManagement;
