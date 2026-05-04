import React, { useState } from 'react';
import { User, Briefcase, Clock, GraduationCap, Award, MapPin, Mail, Phone, Key, Printer, FileText } from 'lucide-react';
import api from '../../services/api';
import { useAuth } from '../../contexts/AuthContext';
import Modal from '../../components/common/Modal';

const EmployeeProfile: React.FC = () => {
    const { user } = useAuth();
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({ current_password: '', new_password: '', new_password_confirmation: '' });
    const [passwordError, setPasswordError] = useState('');
    const [passwordSuccess, setPasswordSuccess] = useState('');
    const [isSubmittingPassword, setIsSubmittingPassword] = useState(false);

    const handlePasswordChange = async (e: React.FormEvent) => {
        e.preventDefault();
        setPasswordError('');
        setPasswordSuccess('');

        if (passwordData.new_password !== passwordData.new_password_confirmation) {
            setPasswordError('Konfirmasi kata sandi baru tidak cocok.');
            return;
        }

        setIsSubmittingPassword(true);
        try {
            await api.post('/change-password', {
                current_password: passwordData.current_password,
                new_password: passwordData.new_password,
                new_password_confirmation: passwordData.new_password_confirmation
            });
            setPasswordSuccess('Kata sandi berhasil diubah.');
            setPasswordData({ current_password: '', new_password: '', new_password_confirmation: '' });
            setTimeout(() => setIsPasswordModalOpen(false), 2000);
        } catch (err: any) {
            setPasswordError(err.response?.data?.message || err.response?.data?.errors?.current_password?.[0] || 'Gagal mengubah kata sandi.');
        } finally {
            setIsSubmittingPassword(false);
        }
    };

    const handlePrintBiodata = async () => {
        try {
            const response = await api.get('/pegawai/export-biodata', { responseType: 'blob' });
            const url = window.URL.createObjectURL(new Blob([response.data]));
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', 'biodata.pdf');
            document.body.appendChild(link);
            link.click();
            link.remove();
        } catch (error) {
            console.error('Print Biodata failed', error);
        }
    };

    const formatCurrency = (amount: any) => {
        if (!amount) return 'Rp 0';
        return new Intl.NumberFormat('id-ID', {
            style: 'currency',
            currency: 'IDR',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (date: any) => {
        if (!date) return '-';
        return new Date(date).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric'
        });
    };

    if (!user) return null;

    const emp = user?.employee;

    return (
        <div className="max-w-5xl mx-auto space-y-6 pb-20">
            {/* Header / Hero Section */}
            <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-3xl p-8 md:p-10 text-white shadow-xl shadow-primary-100 relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-80 h-80 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl opacity-50"></div>
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-primary-400/20 rounded-full translate-y-1/2 -translate-x-1/2 blur-3xl opacity-30"></div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
                    <div className="w-32 h-32 md:w-44 md:h-44 rounded-2xl bg-white/20 backdrop-blur-md p-1.5 border border-white/30 shadow-2xl shrink-0 overflow-hidden group-hover:scale-105 transition-transform">
                        {emp?.foto_url ? (
                            <img src={emp.foto_url} alt={user?.name} className="w-full h-full object-cover rounded-xl" />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-white text-5xl font-black bg-primary-500 rounded-xl">
                                {user?.name?.[0] || '?'}
                            </div>
                        )}
                    </div>
                    <div className="text-center md:text-left space-y-4 flex-1">
                        <div className="space-y-1.5">
                            <h2 className="text-3xl md:text-4xl font-black text-white tracking-tight">{user?.name}</h2>
                            <div className="flex flex-wrap items-center justify-center md:justify-start gap-3 text-primary-50">
                                <span className="bg-white/20 px-3 py-1 rounded-lg text-sm font-bold border border-white/20">{emp?.nip || '-'}</span>
                                <span className="w-1.5 h-1.5 bg-white/40 rounded-full"></span>
                                <span className="font-medium">{emp?.jabatan?.nama || '-'}</span>
                                <span className="w-1.5 h-1.5 bg-white/40 rounded-full"></span>
                                <span className="font-medium">{emp?.unit?.nama || '-'}</span>
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 pt-1">
                            <span className="px-3 py-1 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest border border-white/10">
                                {emp?.status_pegawai || 'Pegawai'}
                            </span>
                            <span className="px-3 py-1 bg-amber-400 text-amber-950 rounded-full text-[10px] font-black uppercase tracking-widest">
                                {emp?.status_pegawai === 'PPPK' ? (emp?.golongan_pppk || '-') : (emp?.golongan || '-')}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Left Column: Personal & Contact */}
                <div className="lg:col-span-4 space-y-6">
                    {/* Personal Stats Card */}
                    <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 space-y-5 relative overflow-hidden group/card">
                        <div className="absolute top-0 right-0 p-4 opacity-[0.03] group-hover/card:opacity-[0.08] transition-all transform rotate-12 pointer-events-none">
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
                                { label: 'Tempat Lahir', value: emp?.tempat_lahir || '-', icon: <MapPin size={14} className="text-rose-500" /> },
                                { label: 'Tanggal Lahir', value: emp?.tanggal_lahir ? formatDate(emp.tanggal_lahir) : '-', icon: <Clock size={14} className="text-indigo-500" /> },
                                { label: 'Jenis Kelamin', value: emp?.jenis_kelamin || '-', icon: <User size={14} className="text-purple-500" /> },
                            ].map((item, i) => (
                                <div key={i} className="flex justify-between items-center py-2.5 border-b border-slate-50 last:border-0">
                                    <div className="flex items-center gap-2">
                                        {item.icon}
                                        <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">{item.label}</span>
                                    </div>
                                    <span className="font-bold text-slate-800 text-sm">{item.value}</span>
                                </div>
                            ))}
                            <div className="pt-2">
                                <div className="flex items-center gap-2 mb-2">
                                    <MapPin size={12} className="text-slate-400" />
                                    <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-widest">Alamat Lengkap</span>
                                </div>
                                <p className="font-bold text-slate-600 text-[13px] leading-relaxed italic bg-slate-50 p-3.5 rounded-2xl border border-slate-100">
                                    {emp?.alamat || 'Alamat belum dilengkapi.'}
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
                                { label: 'Alamat Email', value: emp?.email || '-', color: 'blue', icon: <Mail size={16} /> },
                                { label: 'WhatsApp / HP', value: emp?.telepon || emp?.no_hp || '-', color: 'emerald', icon: <Phone size={16} /> },
                                { label: 'Role Akses', value: user?.role || '-', color: 'amber', icon: <User size={16} /> },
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

                {/* Right Column: Kepegawaian, Education, Training */}
                <div className="lg:col-span-8 space-y-6">
                    {/* Kepegawaian Card */}
                    <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 relative overflow-hidden group/card">
                        <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover/card:opacity-[0.05] transition-all transform pointer-events-none">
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
                                    {emp?.masa_kerja_tahun || 0} <span className="text-xs font-bold text-slate-400 uppercase">Thn</span> {emp?.masa_kerja_bulan || 0} <span className="text-xs font-bold text-slate-400 uppercase">Bln</span>
                                </p>
                            </div>
                            <div className="space-y-1.5 p-4 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100 text-left">
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-2">
                                    <Clock size={12} className="text-indigo-500" /> Tanggal CPNS
                                </p>
                                <p className="text-lg font-black text-slate-900 tracking-tight">
                                    {emp?.tanggal_cpns ? formatDate(emp.tanggal_cpns) : '-'}
                                </p>
                            </div>
                            <div className="space-y-1.5 p-4 bg-gradient-to-br from-slate-50 to-white rounded-2xl border border-slate-100">
                                <p className="text-[9px] text-slate-400 font-extrabold uppercase tracking-widest flex items-center gap-2">
                                    <Briefcase size={12} className="text-emerald-500" /> Gaji Pokok
                                </p>
                                <p className="text-lg font-bold text-emerald-600 tracking-tight">
                                    {formatCurrency(emp?.gaji_pokok)}
                                </p>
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
                                    {emp?.jabatan?.ikhtisar || 'Informasi ikhtisar jabatan belum tersedia.'}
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
                                    <h6 className="font-black text-lg leading-tight mb-1.5 uppercase">{emp?.pendidikan_nama || '-'}</h6>
                                    <p className="text-xs font-bold opacity-90">{emp?.pendidikan_jurusan || '-'}</p>
                                </div>
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Tk. Ijazah</p>
                                        <p className="font-black text-slate-800 text-sm uppercase">{emp?.pendidikan_tk_ijazah || '-'}</p>
                                    </div>
                                    <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                        <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Thn Lulus</p>
                                        <p className="font-black text-slate-800 text-sm">{emp?.pendidikan_tahun_lulus || '-'}</p>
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
                            {emp?.latihan_jabatan_nama ? (
                                <div className="space-y-5 relative z-10">
                                    <div className="p-5 bg-white rounded-2xl border-2 border-primary-50 shadow-sm border-dashed">
                                        <p className="text-[9px] font-black text-primary-500 uppercase tracking-widest mb-1.5">Pelatihan Terakhir</p>
                                        <h6 className="font-black text-slate-900 text-lg leading-tight mb-1 uppercase">{emp?.latihan_jabatan_nama}</h6>
                                        <span className="inline-block mt-1 px-2 py-0.5 bg-amber-100 text-amber-700 rounded-md text-[9px] font-black uppercase tracking-wider">Tersertifikasi</span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Tahun</p>
                                            <p className="font-black text-slate-800 text-sm">{emp?.latihan_jabatan_tahun}</p>
                                        </div>
                                        <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                                            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">Durasi</p>
                                            <p className="font-black text-slate-800 text-sm">{emp?.latihan_jabatan_jam} Jam</p>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 text-slate-300">
                                    <Award size={32} className="opacity-40" />
                                    <p className="text-[10px] font-bold uppercase mt-3 tracking-widest">Belum ada data</p>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Footer Controls */}
                    <div className="pt-4">
                        <div className="flex flex-col sm:flex-row gap-4">
                            <button
                                onClick={handlePrintBiodata}
                                className="flex-1 bg-white hover:bg-slate-50 text-slate-900 border border-slate-200 px-6 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-black uppercase text-xs tracking-widest shadow-sm"
                            >
                                <Printer size={18} className="text-primary-600" />
                                Cetak Biodata PDF
                            </button>
                            <button
                                onClick={() => setIsPasswordModalOpen(true)}
                                className="flex-1 bg-primary-600 hover:bg-primary-700 text-white px-6 py-4 rounded-2xl flex items-center justify-center gap-3 transition-all font-black uppercase text-xs tracking-widest shadow-xl shadow-primary-900/20"
                            >
                                <Key size={18} />
                                Keamanan Akun
                            </button>
                        </div>
                    </div>
                </div>
            </div>



            <Modal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                title="Ganti Kata Sandi"
                size="sm"
            >
                <form onSubmit={handlePasswordChange} className="space-y-4">
                    {passwordError && (
                        <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm border border-red-100">
                            {passwordError}
                        </div>
                    )}
                    {passwordSuccess && (
                        <div className="bg-emerald-50 text-emerald-600 p-3 rounded-lg text-sm border border-emerald-100">
                            {passwordSuccess}
                        </div>
                    )}

                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Kata Sandi Saat Ini</label>
                        <input
                            type="password"
                            required
                            className="input"
                            value={passwordData.current_password}
                            onChange={(e) => setPasswordData({ ...passwordData, current_password: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Kata Sandi Baru</label>
                        <input
                            type="password"
                            required
                            className="input"
                            placeholder="Min. 8 karakter"
                            value={passwordData.new_password}
                            onChange={(e) => setPasswordData({ ...passwordData, new_password: e.target.value })}
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700">Konfirmasi Kata Sandi Baru</label>
                        <input
                            type="password"
                            required
                            className="input"
                            value={passwordData.new_password_confirmation}
                            onChange={(e) => setPasswordData({ ...passwordData, new_password_confirmation: e.target.value })}
                        />
                    </div>

                    <div className="flex justify-end pt-4 border-t border-slate-50 mt-6">
                        <button
                            type="submit"
                            disabled={isSubmittingPassword}
                            className="btn btn-primary px-6 py-2 flex items-center gap-2"
                        >
                            {isSubmittingPassword ? 'Menyimpan...' : 'Simpan Password'}
                        </button>
                    </div>
                </form>
            </Modal>
        </div>
    );
};

export default EmployeeProfile;
