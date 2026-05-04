import React, { useState } from 'react';
import { Upload, FileSpreadsheet, CheckCircle2, AlertCircle, Loader2, ArrowLeft, XCircle, AlertTriangle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface RowError {
    row: number;
    nip: string;
    nama: string;
    messages: string[];
}

interface ImportResult {
    success_count: number;
    failed_count: number;
    errors: RowError[];
    message: string;
}

const ImportPage: React.FC = () => {
    const navigate = useNavigate();
    const [file, setFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [result, setResult] = useState<ImportResult | null>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFile(e.target.files[0]);
            setStatus('idle');
            setResult(null);
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setLoading(true);
        setResult(null);
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await api.post('/employees/import', formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            const data: ImportResult = response.data;
            setResult(data);
            setStatus(data.failed_count > 0 && data.success_count === 0 ? 'error' : 'success');
            setMessage(data.message);
        } catch (error: any) {
            setStatus('error');
            setMessage(error.response?.data?.message || 'Gagal mengupload file.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-4xl mx-auto space-y-6">
            <button
                onClick={() => navigate('/employees')}
                className="flex items-center gap-2 text-slate-500 hover:text-slate-800 transition-colors font-medium"
            >
                <ArrowLeft size={18} />
                Kembali ke Manajemen Pegawai
            </button>

            <div className="card bg-white p-8 shadow-md">
                <div className="text-center space-y-2 mb-10">
                    <div className="w-16 h-16 bg-primary-100 text-primary-600 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                        <Upload size={32} />
                    </div>
                    <h2 className="text-2xl font-bold text-slate-800">Import Data Pegawai</h2>
                    <p className="text-slate-500">Unggah file Excel (.xlsx, .xls) atau CSV untuk memasukkan data pegawai secara massal.</p>
                </div>

                <div className="space-y-6">
                    <div
                        className={`border-2 border-dashed rounded-3xl p-12 text-center transition-all ${file ? 'border-primary-300 bg-primary-50/30' : 'border-slate-200 hover:border-primary-400 hover:bg-slate-50'
                            }`}
                    >
                        <input
                            type="file"
                            id="file-upload"
                            className="hidden"
                            accept=".xlsx,.xls,.csv"
                            onChange={handleFileChange}
                        />
                        <label htmlFor="file-upload" className="cursor-pointer space-y-4 block">
                            <div className="flex justify-center">
                                <FileSpreadsheet size={48} className={file ? 'text-primary-600' : 'text-slate-300'} />
                            </div>
                            <div>
                                {file ? (
                                    <p className="text-lg font-bold text-slate-800">{file.name}</p>
                                ) : (
                                    <>
                                        <p className="text-lg font-bold text-slate-700">Klik untuk pilih file</p>
                                        <p className="text-sm text-slate-400">atau drag and drop file di sini</p>
                                    </>
                                )}
                            </div>
                        </label>
                    </div>

                    {/* Column Guide */}
                    <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100">
                        <h4 className="text-sm font-bold text-slate-700 mb-3 uppercase tracking-wider">Petunjuk Kolom Excel:</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs text-slate-500">
                            <div>
                                <p className="font-bold text-slate-700 mb-1">Kolom Wajib:</p>
                                <ul className="space-y-1 list-disc ml-4">
                                    <li><span className="font-bold text-slate-700">nip</span> — NIP Pegawai</li>
                                    <li><span className="font-bold text-slate-700">nama</span> — Nama Lengkap</li>
                                    <li><span className="font-bold text-slate-700">status_pegawai</span> — PNS / PPPK / Outsourcing</li>
                                </ul>
                            </div>
                            <div>
                                <p className="font-bold text-slate-700 mb-1">Wajib per Status:</p>
                                <ul className="space-y-1 list-disc ml-4">
                                    <li>PNS → <span className="font-bold text-slate-700">golongan</span></li>
                                    <li>PPPK → <span className="font-bold text-slate-700">lama_kontrak</span></li>
                                    <li>Outsourcing → <span className="font-bold text-slate-700">tgl_mulai_kontrak</span></li>
                                </ul>
                            </div>
                            <div className="md:col-span-2">
                                <p className="font-bold text-slate-700 mb-1">Kolom Opsional:</p>
                                <p className="leading-relaxed">
                                    jenis_kelamin, tempat_lahir, tanggal_lahir, alamat, email, no_hp, unit_id,
                                    gaji_pokok, tanggal_cpns, tmt_jabatan, tmt_pangkat, tmt_pppk,
                                    tgl_selesai_kontrak, pendidikan_nama, pendidikan_jurusan,
                                    pendidikan_tahun_lulus, foto
                                </p>
                            </div>
                            <div className="md:col-span-2">
                                <p className="font-bold text-amber-600 mb-1">⚠ Catatan Foto:</p>
                                <p>Kolom <span className="font-bold">foto</span> berisi nama file saja (contoh: <span className="font-mono bg-slate-100 px-1 rounded">pegawai.jpg</span>). File harus ada di folder <span className="font-mono bg-slate-100 px-1 rounded">public/photos/</span> di server.</p>
                            </div>
                        </div>
                    </div>

                    {/* Result Summary */}
                    {result && (
                        <div className="space-y-4">
                            <div className="flex gap-4">
                                <div className="flex-1 bg-emerald-50 border border-emerald-100 rounded-2xl p-4 flex items-center gap-3">
                                    <CheckCircle2 size={24} className="text-emerald-600 shrink-0" />
                                    <div>
                                        <p className="text-2xl font-bold text-emerald-700">{result.success_count}</p>
                                        <p className="text-xs font-bold text-emerald-600 uppercase tracking-wider">Berhasil</p>
                                    </div>
                                </div>
                                {result.failed_count > 0 && (
                                    <div className="flex-1 bg-red-50 border border-red-100 rounded-2xl p-4 flex items-center gap-3">
                                        <XCircle size={24} className="text-red-600 shrink-0" />
                                        <div>
                                            <p className="text-2xl font-bold text-red-700">{result.failed_count}</p>
                                            <p className="text-xs font-bold text-red-600 uppercase tracking-wider">Gagal</p>
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Error Table */}
                            {result.errors.length > 0 && (
                                <div className="bg-red-50/50 border border-red-100 rounded-2xl overflow-hidden">
                                    <div className="px-5 py-3 bg-red-100/50 border-b border-red-100 flex items-center gap-2">
                                        <AlertTriangle size={16} className="text-red-600" />
                                        <h4 className="text-sm font-bold text-red-800">Detail Error Per Baris</h4>
                                    </div>
                                    <div className="max-h-72 overflow-y-auto">
                                        <table className="w-full text-sm">
                                            <thead>
                                                <tr className="text-left text-xs uppercase tracking-wider text-red-700 border-b border-red-100">
                                                    <th className="px-5 py-2 w-16">Baris</th>
                                                    <th className="px-5 py-2 w-32">NIP</th>
                                                    <th className="px-5 py-2 w-40">Nama</th>
                                                    <th className="px-5 py-2">Error</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {result.errors.map((err, i) => (
                                                    <tr key={i} className="border-b border-red-50 last:border-0">
                                                        <td className="px-5 py-2 font-bold text-red-700">{err.row}</td>
                                                        <td className="px-5 py-2 font-mono text-slate-600 text-xs">{err.nip}</td>
                                                        <td className="px-5 py-2 text-slate-700">{err.nama}</td>
                                                        <td className="px-5 py-2">
                                                            <ul className="space-y-1">
                                                                {err.messages.map((msg, j) => (
                                                                    <li key={j} className="text-red-600 text-xs flex items-start gap-1">
                                                                        <AlertCircle size={12} className="mt-0.5 shrink-0" />
                                                                        {msg}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Simple status messages (for upload errors) */}
                    {status === 'success' && !result && (
                        <div className="flex items-center gap-3 p-4 bg-emerald-50 text-emerald-700 rounded-2xl border border-emerald-100">
                            <CheckCircle2 size={20} />
                            <p className="font-bold">{message}</p>
                        </div>
                    )}

                    {status === 'error' && !result && (
                        <div className="flex items-center gap-3 p-4 bg-red-50 text-red-700 rounded-2xl border border-red-100">
                            <AlertCircle size={20} />
                            <p className="font-bold">{message}</p>
                        </div>
                    )}

                    <button
                        onClick={handleUpload}
                        disabled={!file || loading}
                        className="w-full btn btn-primary py-4 text-lg font-bold shadow-xl shadow-primary-200 disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-3"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : <Upload size={22} />}
                        {loading ? 'Sedang Memproses...' : 'Import Sekarang'}
                    </button>

                    {result && result.success_count > 0 && (
                        <button
                            onClick={() => navigate('/employees')}
                            className="w-full btn bg-slate-100 hover:bg-slate-200 text-slate-700 py-3 font-bold border-transparent"
                        >
                            Lihat Data Pegawai →
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ImportPage;
