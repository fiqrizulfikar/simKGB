import React, { useEffect, useState, useMemo } from 'react';
import api from '../../../services/api';
import type { Employee, Jabatan, Unit } from '../../../types';
import { Loader2, Camera, X } from 'lucide-react';

interface EmployeeFormProps {
    initialData?: Employee | null;
    onSubmit: (data: any) => void;
    loading: boolean;
    apiErrors?: Record<string, string[]>;
}

const EmployeeForm: React.FC<EmployeeFormProps> = ({ initialData, onSubmit, loading, apiErrors }) => {
    const [jabatans, setJabatans] = useState<Jabatan[]>([]);
    const [units, setUnits] = useState<Unit[]>([]);
    const [loadingData, setLoadingData] = useState(true);
    const [selectedNomenklatur, setSelectedNomenklatur] = useState('');

    const [formData, setFormData] = useState({
        nip: '',
        nama: '',
        jenis_kelamin: '',
        tempat_lahir: '',
        tanggal_lahir: '',
        alamat: '',
        tanggal_cpns: '',
        jabatan_id: '',
        unit_id: '',
        golongan: '', // Empty default
        gaji_pokok: '',
        // New Fields
        tmt_pangkat: '',
        tmt_jabatan: '',
        masa_kerja_tahun: '',
        masa_kerja_bulan: '',
        latihan_jabatan_nama: '',
        latihan_jabatan_tahun: '',
        latihan_jabatan_jam: '',
        pendidikan_nama: '',
        pendidikan_jurusan: '',
        pendidikan_tahun_lulus: '',
        pendidikan_tk_ijazah: '',
        telepon: '',
        email: '', // For account
        role: 'pegawai', // For account
        status_pegawai: '', // Empty default
        // PPPK & Outsourcing
        tmt_pppk: '',
        lama_kontrak: '',
        tgl_mulai_kontrak: '',
        tgl_selesai_kontrak: '',
        tmt_gaji_terakhir: '',
        golongan_pppk: '',
        foto: null as File | null,
    });
    const [preview, setPreview] = useState<string | null>(null);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const alphaSpaceRegex = /^[A-Za-z\s.,'-]*$/;

    useEffect(() => {
        const fetchMasterData = async () => {
            try {
                const [jabatanRes, unitRes] = await Promise.all([
                    api.get('/jabatans'),
                    api.get('/units')
                ]);
                setJabatans(jabatanRes.data);
                setUnits(unitRes.data);
            } catch (error) {
                console.error('Failed to fetch master data', error);
            } finally {
                setLoadingData(false);
            }
        };

        fetchMasterData();
    }, []);

    useEffect(() => {
        if (initialData) {
            console.log('Initial Status (Edit Mode):', initialData.status_pegawai);
            setFormData({
                nip: initialData.nip,
                nama: initialData.nama,
                jenis_kelamin: initialData.jenis_kelamin || '',
                tempat_lahir: initialData.tempat_lahir || '',
                tanggal_lahir: initialData.tanggal_lahir ? initialData.tanggal_lahir.substring(0, 10) : '',
                alamat: initialData.alamat || '',
                tanggal_cpns: initialData.tanggal_cpns ? (typeof initialData.tanggal_cpns === 'string' ? initialData.tanggal_cpns.split('T')[0] : '') : '',
                jabatan_id: initialData.jabatan_id?.toString() || '',
                unit_id: initialData.unit_id?.toString() || '',
                golongan: initialData.golongan || '',
                gaji_pokok: initialData.gaji_pokok?.toString() || '',
                // New Fields
                tmt_pangkat: initialData.tmt_pangkat ? initialData.tmt_pangkat.substring(0, 10) : '',
                tmt_jabatan: initialData.tmt_jabatan ? initialData.tmt_jabatan.substring(0, 10) : '',
                masa_kerja_tahun: initialData.masa_kerja_tahun?.toString() || '',
                masa_kerja_bulan: initialData.masa_kerja_bulan?.toString() || '',
                latihan_jabatan_nama: initialData.latihan_jabatan_nama || '',
                latihan_jabatan_tahun: initialData.latihan_jabatan_tahun?.toString() || '',
                latihan_jabatan_jam: initialData.latihan_jabatan_jam?.toString() || '',
                pendidikan_nama: initialData.pendidikan_nama || '',
                pendidikan_jurusan: initialData.pendidikan_jurusan || '',
                pendidikan_tahun_lulus: initialData.pendidikan_tahun_lulus || '',
                pendidikan_tk_ijazah: initialData.pendidikan_tk_ijazah || '',
                telepon: initialData.telepon || initialData.no_hp || '',
                email: initialData.email || initialData.user?.email || '',
                role: initialData.user?.role || 'pegawai',
                status_pegawai: initialData.status_pegawai || '',
                tmt_pppk: initialData.tmt_pppk ? initialData.tmt_pppk.substring(0, 10) : '',
                lama_kontrak: initialData.lama_kontrak?.toString() || '',
                tgl_mulai_kontrak: initialData.tgl_mulai_kontrak ? initialData.tgl_mulai_kontrak.substring(0, 10) : '',
                tgl_selesai_kontrak: initialData.tgl_selesai_kontrak ? initialData.tgl_selesai_kontrak.substring(0, 10) : '',
                tmt_gaji_terakhir: initialData.tmt_gaji_terakhir ? initialData.tmt_gaji_terakhir.substring(0, 10) : '',
                golongan_pppk: initialData.golongan_pppk || '',
                foto: null,
            });
            if (initialData.foto_url) {
                setPreview(initialData.foto_url);
            }
        }
    }, [initialData]);

    // Auto-calculate MK for PNS
    useEffect(() => {
        if (formData.status_pegawai === 'PNS' && formData.tanggal_cpns) {
            const cpnsDate = new Date(formData.tanggal_cpns);
            const now = new Date();
            if (!isNaN(cpnsDate.getTime())) {
                let years = now.getFullYear() - cpnsDate.getFullYear();
                let months = now.getMonth() - cpnsDate.getMonth();

                if (months < 0) {
                    years--;
                    months += 12;
                }

                setFormData(prev => ({
                    ...prev,
                    masa_kerja_tahun: years.toString(),
                    masa_kerja_bulan: months.toString()
                }));
            }
        }
    }, [formData.tanggal_cpns, formData.status_pegawai]);

    // Handle Nomenklatur Selection & Filtering
    useEffect(() => {
        if (initialData?.jabatan_id && jabatans.length > 0) {
            const currentJabatan = jabatans.find(j => j.id === initialData.jabatan_id);
            if (currentJabatan?.nomenklatur_jabatan) {
                setSelectedNomenklatur(currentJabatan.nomenklatur_jabatan);
            }
        }
    }, [initialData, jabatans]);

    const filteredJabatans = useMemo(() => {
        if (!selectedNomenklatur) return [];
        return jabatans.filter(j => j.nomenklatur_jabatan === selectedNomenklatur);
    }, [jabatans, selectedNomenklatur]);

    const validate = (name: string, value: string) => {
        let error = '';
        if (['nama', 'pendidikan_nama', 'pendidikan_jurusan', 'latihan_jabatan_nama'].includes(name)) {
            if (!alphaSpaceRegex.test(value)) {
                error = 'Hanya boleh berisi huruf dan spasi';
            }
        }

        if (name === 'nip') {
            if (value && (value.length < 10 || value.length > 20)) {
                error = 'NIP harus 10-20 digit';
            }
        }

        if (['pendidikan_tahun_lulus', 'latihan_jabatan_tahun'].includes(name)) {
            if (value && value.length !== 4) {
                error = 'Tahun harus 4 digit';
            }
        }

        if (name === 'email' && value) {
            const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
            if (!emailRegex.test(value)) {
                error = 'Format email tidak valid (contoh: name@gmail.com)';
            }
        }

        setErrors(prev => ({ ...prev, [name]: error }));
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        let newValue = value;

        if (type === 'file') {
            const fileInput = e.target as HTMLInputElement;
            if (fileInput.files && fileInput.files[0]) {
                const file = fileInput.files[0];
                setFormData(prev => ({ ...prev, foto: file }));
                const reader = new FileReader();
                reader.onloadend = () => {
                    setPreview(reader.result as string);
                };
                reader.readAsDataURL(file);
            }
            return;
        }

        // Realtime Cleanup when Status changes
        if (name === 'status_pegawai') {
            const newStatus = value;
            console.log('Status Kepegawaian Change:', newStatus);

            setFormData(prev => ({
                ...prev,
                status_pegawai: newStatus,
                // Clear and ensure null/empty for non-applicable fields
                tanggal_cpns: newStatus === 'PNS' ? prev.tanggal_cpns : '',
                golongan: newStatus === 'PNS' ? (prev.golongan || 'III/a') : '',
                tmt_pangkat: newStatus === 'PNS' ? prev.tmt_pangkat : '',
                masa_kerja_tahun: newStatus === 'PNS' ? prev.masa_kerja_tahun : '',
                masa_kerja_bulan: newStatus === 'PNS' ? prev.masa_kerja_bulan : '',

                tmt_pppk: newStatus === 'PPPK' ? prev.tmt_pppk : '',
                lama_kontrak: newStatus === 'PPPK' ? prev.lama_kontrak : '',
                golongan_pppk: newStatus === 'PPPK' ? prev.golongan_pppk : '',

                tgl_mulai_kontrak: newStatus === 'Outsourcing' ? prev.tgl_mulai_kontrak : '',
                tgl_selesai_kontrak: newStatus === 'Outsourcing' ? prev.tgl_selesai_kontrak : '',
                tmt_gaji_terakhir: prev.tmt_gaji_terakhir,
            }));

            // CLEAR STALE ERRORS when status changes
            setErrors({});
            return;
        }

        // Strict cleaning for numeric fields
        if (['nip', 'gaji_pokok', 'masa_kerja_tahun', 'masa_kerja_bulan', 'latihan_jabatan_jam', 'pendidikan_tahun_lulus', 'latihan_jabatan_tahun', 'lama_kontrak'].includes(name)) {
            newValue = value.replace(/\D/g, '');
        }

        setFormData(prev => ({ ...prev, [name]: newValue }));
        validate(name, newValue);
    };

    const isFormInvalid = () => {
        const hasErrors = Object.values(errors).some(err => err !== '');
        const baseRequired = ['nip', 'nama', 'jenis_kelamin', 'jabatan_id', 'unit_id', 'status_pegawai'];
        let statusRequired: string[] = [];

        if (formData.status_pegawai === 'PNS') {
            statusRequired = ['tanggal_cpns', 'golongan', 'gaji_pokok'];
        } else if (formData.status_pegawai === 'PPPK') {
            statusRequired = ['tmt_pppk', 'lama_kontrak', 'golongan_pppk'];
        } else if (formData.status_pegawai === 'Outsourcing') {
            statusRequired = ['tgl_mulai_kontrak', 'tgl_selesai_kontrak'];
        }

        const missingRequired = [...baseRequired].some(field => !formData[field as keyof typeof formData]) ||
            statusRequired.some(field => !formData[field as keyof typeof formData]);
        return hasErrors || missingRequired;
    };

    const getError = (fieldName: string) => {
        return errors[fieldName] || (apiErrors && apiErrors[fieldName] ? apiErrors[fieldName][0] : '');
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();



        const data = new FormData();
        Object.entries(formData).forEach(([key, value]) => {
            let finalValue = value;

            // Define status-specific field groups
            const pnsFields = ['tanggal_cpns', 'golongan', 'gaji_pokok', 'tmt_pangkat', 'tmt_jabatan', 'masa_kerja_tahun', 'masa_kerja_bulan'];
            const pppkFields = ['tmt_pppk', 'lama_kontrak', 'golongan_pppk'];
            const outsourcingFields = ['tgl_mulai_kontrak', 'tgl_selesai_kontrak'];

            // NULLIFY fields that don't belong to the current status
            if (formData.status_pegawai !== 'PNS' && pnsFields.includes(key)) {
                finalValue = null;
            } else if (formData.status_pegawai !== 'PPPK' && pppkFields.includes(key)) {
                finalValue = null;
            } else if (formData.status_pegawai !== 'Outsourcing' && outsourcingFields.includes(key)) {
                finalValue = null;
            }

            // Append all fields - foto handled separately, others sent as empty string if null
            if (key === 'foto') {
                if (finalValue) data.append(key, finalValue as any);
            } else {
                data.append(key, (finalValue ?? '') as string);
            }
        });

        onSubmit(data);
    };

    if (loadingData) {
        return (
            <div className="flex flex-col items-center justify-center py-12 text-slate-400">
                <Loader2 className="animate-spin mb-2" size={32} />
                <p>Memuat data jabatan & unit...</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {/* Photo Upload Section */}
            <div className="flex flex-col items-center justify-center pb-6 border-b border-slate-100">
                <div className="relative group">
                    <div className="w-32 h-32 rounded-3xl bg-slate-100 border-2 border-dashed border-slate-300 flex items-center justify-center overflow-hidden transition-all group-hover:border-primary-400">
                        {preview ? (
                            <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                        ) : (
                            <div className="text-center p-4">
                                <Camera className="mx-auto text-slate-400 mb-1" size={24} />
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Foto</span>
                            </div>
                        )}
                    </div>
                    <label className="absolute -bottom-2 -right-2 w-10 h-10 bg-primary-600 text-white rounded-2xl flex items-center justify-center cursor-pointer shadow-lg shadow-primary-200 hover:bg-primary-700 transition-colors">
                        <Camera size={20} />
                        <input type="file" name="foto" className="hidden" accept="image/*" onChange={handleChange} />
                    </label>
                    {preview && (
                        <button
                            type="button"
                            onClick={() => { setPreview(null); setFormData(p => ({ ...p, foto: null })); }}
                            className="absolute -top-2 -right-2 w-8 h-8 bg-white text-red-500 rounded-xl flex items-center justify-center shadow-md hover:bg-red-50 transition-colors border border-red-100"
                        >
                            <X size={16} />
                        </button>
                    )}
                </div>
                <p className={`text-[11px] mt-4 font-medium italic ${apiErrors?.foto ? 'text-red-600 font-bold' : 'text-slate-400'}`}>
                    Format: JPG, PNG (Maks. 2MB)
                    {apiErrors?.foto && <span className="block mt-1 font-bold text-red-600">Terjadi kesalahan: {apiErrors.foto[0]}</span>}
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* NIP */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">NIP</label>
                    <input
                        type="text"
                        inputMode="numeric"
                        name="nip"
                        required
                        className={`input ${getError('nip') ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Contoh: 199001012020011001"
                        value={formData.nip}
                        onChange={handleChange}
                    />
                    {getError('nip') && <p className="text-xs text-red-500 ml-1">{getError('nip')}</p>}
                </div>

                {/* Nama */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Nama Lengkap</label>
                    <input
                        type="text"
                        name="nama"
                        required
                        className={`input ${getError('nama') ? 'border-red-500 focus:ring-red-500' : ''}`}
                        placeholder="Nama Lengkap Tanpa Gelar"
                        value={formData.nama}
                        onChange={handleChange}
                    />
                    {getError('nama') && <p className="text-xs text-red-500 ml-1">{getError('nama')}</p>}
                </div>

                {/* Jenis Kelamin */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Jenis Kelamin <span className="text-red-400">*</span></label>
                    <select
                        name="jenis_kelamin"
                        required
                        className={`input ${getError('jenis_kelamin') ? 'border-red-500' : ''}`}
                        value={formData.jenis_kelamin}
                        onChange={handleChange}
                    >
                        <option value="">Pilih Jenis Kelamin</option>
                        <option value="Laki-laki">Laki-laki</option>
                        <option value="Perempuan">Perempuan</option>
                    </select>
                    {getError('jenis_kelamin') && <p className="text-xs text-red-500 ml-1">{getError('jenis_kelamin')}</p>}
                </div>

                {/* TTL & Alamat */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Tempat Lahir</label>
                    <input
                        type="text"
                        name="tempat_lahir"
                        className="input"
                        placeholder="Contoh: Jakarta"
                        value={formData.tempat_lahir}
                        onChange={handleChange}
                    />
                </div>
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Tanggal Lahir</label>
                    <input
                        type="date"
                        name="tanggal_lahir"
                        className="input"
                        value={formData.tanggal_lahir}
                        onChange={handleChange}
                    />
                </div>
                <div className="md:col-span-2 space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Alamat Lengkap</label>
                    <input
                        type="text"
                        name="alamat"
                        className="input"
                        placeholder="Alamat Lengkap"
                        value={formData.alamat}
                        onChange={handleChange}
                    />
                </div>

                {/* Status Pegawai - Moved up to control others */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Status Kepegawaian <span className="text-red-400">*</span></label>
                    <select
                        name="status_pegawai"
                        value={formData.status_pegawai}
                        onChange={handleChange}
                        className={`input ${getError('status_pegawai') ? 'border-red-500' : 'border-slate-200'}`}
                    >
                        <option value="">Pilih Status</option>
                        <option value="PNS">PNS</option>
                        <option value="PPPK">PPPK</option>
                        <option value="Outsourcing">Outsourcing</option>
                    </select>
                    {getError('status_pegawai') && <p className="text-xs text-red-500 ml-1">{getError('status_pegawai')}</p>}
                </div>

                {/* Conditional Fields: PNS */}
                {formData.status_pegawai === 'PNS' && (
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">
                            Tanggal CPNS <span className="text-red-400">*</span>
                        </label>
                        <input
                            type="date"
                            name="tanggal_cpns"
                            required
                            className={`input border-primary-200 ${getError('tanggal_cpns') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                            value={formData.tanggal_cpns}
                            onChange={handleChange}
                        />
                        {getError('tanggal_cpns') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('tanggal_cpns')}</p>}
                    </div>
                )}

                {formData.status_pegawai === 'PNS' && (
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">
                            Golongan <span className="text-red-400">*</span>
                        </label>
                        <select
                            name="golongan"
                            required={true}
                            className="input border-primary-200"
                            value={formData.golongan}
                            onChange={handleChange}
                        >
                            <option value="I/a">I/a</option>
                            <option value="I/b">I/b</option>
                            <option value="I/c">I/c</option>
                            <option value="I/d">I/d</option>
                            <option value="II/a">II/a</option>
                            <option value="II/b">II/b</option>
                            <option value="II/c">II/c</option>
                            <option value="II/d">II/d</option>
                            <option value="III/a">III/a</option>
                            <option value="III/b">III/b</option>
                            <option value="III/c">III/c</option>
                            <option value="III/d">III/d</option>
                            <option value="IV/a">IV/a</option>
                            <option value="IV/b">IV/b</option>
                            <option value="IV/c">IV/c</option>
                            <option value="IV/d">IV/d</option>
                            <option value="IV/e">IV/e</option>
                        </select>
                    </div>
                )}

                {/* Conditional Fields: PPPK */}
                {formData.status_pegawai === 'PPPK' && (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">
                                TMT PPPK <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="date"
                                name="tmt_pppk"
                                required={true}
                                className={`input border-blue-200 ${getError('tmt_pppk') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                                value={formData.tmt_pppk}
                                onChange={handleChange}
                            />
                            {getError('tmt_pppk') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('tmt_pppk')}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">
                                Lama Kontrak (Tahun) <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="number"
                                name="lama_kontrak"
                                required={true}
                                className={`input border-blue-200 ${getError('lama_kontrak') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                                placeholder="Contoh: 5"
                                value={formData.lama_kontrak}
                                onChange={handleChange}
                            />
                            {getError('lama_kontrak') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('lama_kontrak')}</p>}
                        </div>
                    </>
                )}

                {/* Golongan PPPK Dropdown */}
                {formData.status_pegawai === 'PPPK' && (
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">
                            Golongan PPPK <span className="text-red-400">*</span>
                        </label>
                        <select
                            name="golongan_pppk"
                            required={true}
                            className="input border-blue-200"
                            value={formData.golongan_pppk}
                            onChange={handleChange}
                        >
                            <option value="">Pilih Golongan PPPK</option>
                            {['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII'].map(g => (
                                <option key={g} value={g}>{g}</option>
                            ))}
                        </select>
                        {getError('golongan_pppk') && <p className="text-xs text-red-500 ml-1">{getError('golongan_pppk')}</p>}
                    </div>
                )}

                {/* Conditional Fields: Outsourcing */}
                {formData.status_pegawai === 'Outsourcing' && (
                    <>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">
                                Tanggal Mulai Kerja <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="date"
                                name="tgl_mulai_kontrak"
                                required={true}
                                className={`input border-amber-200 ${getError('tgl_mulai_kontrak') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                                value={formData.tgl_mulai_kontrak}
                                onChange={handleChange}
                            />
                            {getError('tgl_mulai_kontrak') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('tgl_mulai_kontrak')}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">
                                Tanggal Selesai Kontrak <span className="text-red-400">*</span>
                            </label>
                            <input
                                type="date"
                                name="tgl_selesai_kontrak"
                                required={true}
                                className={`input border-amber-200 ${getError('tgl_selesai_kontrak') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                                value={formData.tgl_selesai_kontrak}
                                onChange={handleChange}
                            />
                            {getError('tgl_selesai_kontrak') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('tgl_selesai_kontrak')}</p>}
                        </div>
                    </>
                )}

                {/* Nomenklatur Jabatan */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Nomenklatur Jabatan <span className="text-red-400">*</span></label>
                    <select
                        className="input border-primary-200"
                        value={selectedNomenklatur}
                        onChange={(e) => {
                            setSelectedNomenklatur(e.target.value);
                            setFormData(prev => ({ ...prev, jabatan_id: '' }));
                        }}
                    >
                        <option value="">Pilih Nomenklatur</option>
                        <option value="Fungsional Dosen">Fungsional Dosen</option>
                        <option value="Fungsional Tertentu">Fungsional Tertentu</option>
                        <option value="Fungsional Umum">Fungsional Umum</option>
                        <option value="PPPK">PPPK</option>
                    </select>
                </div>

                {/* Jabatan */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Jabatan <span className="text-red-400">*</span></label>
                    <select
                        name="jabatan_id"
                        required
                        disabled={!selectedNomenklatur}
                        className={`input ${getError('jabatan_id') ? 'border-red-500 ring-2 ring-red-100' : 'border-primary-200'} ${!selectedNomenklatur ? 'bg-slate-50 opacity-60' : ''}`}
                        value={formData.jabatan_id}
                        onChange={handleChange}
                    >
                        <option value="">{selectedNomenklatur ? 'Pilih Jabatan' : 'Pilih Nomenklatur Dahulu'}</option>
                        {filteredJabatans.map((j: Jabatan) => (
                            <option key={j.id} value={j.id}>{j.nama}</option>
                        ))}
                    </select>
                    {getError('jabatan_id') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('jabatan_id')}</p>}
                </div>

                {/* Unit */}
                <div className="space-y-2">
                    <label className="text-sm font-semibold text-slate-700 ml-1">Unit Kerja</label>
                    <select
                        name="unit_id"
                        required
                        className={`input ${getError('unit_id') ? 'border-red-500 ring-2 ring-red-100' : 'border-primary-200'}`}
                        value={formData.unit_id}
                        onChange={handleChange}
                    >
                        <option value="">Pilih Unit Kerja (Wajib)</option>
                        {units.map(u => (
                            <option key={u.id} value={u.id}>{u.nama}</option>
                        ))}
                    </select>
                    {getError('unit_id') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('unit_id')}</p>}
                </div>

            </div>

            {/* Gaji Pokok & TMT Gaji — All Statuses */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Informasi Gaji</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">
                            Gaji Pokok {formData.status_pegawai === 'PNS' && <span className="text-red-400">*</span>}
                        </label>
                        <input
                            type="number"
                            name="gaji_pokok"
                            required={formData.status_pegawai === 'PNS'}
                            className={`input border-primary-200 ${getError('gaji_pokok') ? 'border-red-500 ring-2 ring-red-100' : ''}`}
                            placeholder="0"
                            value={formData.gaji_pokok}
                            onChange={handleChange}
                        />
                        {getError('gaji_pokok') && <p className="text-xs text-red-500 ml-1 font-bold">{getError('gaji_pokok')}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">
                            TMT Gaji Terakhir
                        </label>
                        <input
                            type="date"
                            name="tmt_gaji_terakhir"
                            className="input border-primary-200"
                            value={formData.tmt_gaji_terakhir}
                            onChange={handleChange}
                        />
                        <p className="text-[10px] text-slate-400 ml-1 uppercase font-bold tracking-wider">
                            {formData.status_pegawai === 'PNS'
                                ? 'Opsional: Jika kosong akan disamakan dengan TMT Pangkat'
                                : 'Input TMT Gaji Terakhir untuk perhitungan notifikasi berkala'}
                        </p>
                    </div>
                </div>
            </div>



            {/* Data Pendidikan */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Pendidikan Terakhir</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Nama Sekolah/Univ</label>
                        <input type="text" name="pendidikan_nama" className={`input ${errors.pendidikan_nama ? 'border-red-500' : ''}`} placeholder="Nama Sekolah/Kampus" value={formData.pendidikan_nama} onChange={handleChange} />
                        {errors.pendidikan_nama && <p className="text-xs text-red-500 ml-1">{errors.pendidikan_nama}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Jurusan</label>
                        <input type="text" name="pendidikan_jurusan" className={`input ${errors.pendidikan_jurusan ? 'border-red-500' : ''}`} placeholder="Jurusan" value={formData.pendidikan_jurusan} onChange={handleChange} />
                        {errors.pendidikan_jurusan && <p className="text-xs text-red-500 ml-1">{errors.pendidikan_jurusan}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Tahun Lulus</label>
                        <input type="text" name="pendidikan_tahun_lulus" className={`input ${errors.pendidikan_tahun_lulus ? 'border-red-500' : ''}`} placeholder="YYYY" value={formData.pendidikan_tahun_lulus} onChange={handleChange} />
                        {errors.pendidikan_tahun_lulus && <p className="text-xs text-red-500 ml-1">{errors.pendidikan_tahun_lulus}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Tingkat Ijazah</label>
                        <input type="text" name="pendidikan_tk_ijazah" className="input" placeholder="SD/SMP/SMA/S1/..." value={formData.pendidikan_tk_ijazah} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* Data Latihan Jabatan */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Latihan Jabatan (Diklat)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                    <div className="space-y-2 sm:col-span-2 md:col-span-3">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Nama Latihan</label>
                        <input type="text" name="latihan_jabatan_nama" className={`input ${errors.latihan_jabatan_nama ? 'border-red-500' : ''}`} placeholder="Nama Diklat/Pelatihan" value={formData.latihan_jabatan_nama} onChange={handleChange} />
                        {errors.latihan_jabatan_nama && <p className="text-xs text-red-500 ml-1">{errors.latihan_jabatan_nama}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Tahun</label>
                        <input type="text" name="latihan_jabatan_tahun" className={`input ${errors.latihan_jabatan_tahun ? 'border-red-500' : ''}`} placeholder="YYYY" value={formData.latihan_jabatan_tahun} onChange={handleChange} />
                        {errors.latihan_jabatan_tahun && <p className="text-xs text-red-500 ml-1">{errors.latihan_jabatan_tahun}</p>}
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Jumlah Jam</label>
                        <input type="number" name="latihan_jabatan_jam" className="input" placeholder="Jam" value={formData.latihan_jabatan_jam} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {/* Kontak */}
            <div className="pt-4 border-t border-slate-100 space-y-4">
                <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Kontak</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-semibold text-slate-700 ml-1">Nomor HP / WhatsApp (Aktif)</label>
                        <input type="text" name="telepon" className="input" placeholder="Contoh: 08123456789" value={formData.telepon} onChange={handleChange} />
                    </div>
                </div>
            </div>

            {!initialData && (
                <div className="pt-6 border-t border-slate-100 mt-6 space-y-6">
                    <h4 className="text-sm font-bold text-slate-900 uppercase tracking-wider">Akun Pengguna (Opsional)</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                className={`input ${errors.email ? 'border-red-500' : ''}`}
                                placeholder="email@perusahaan.com"
                                value={formData.email}
                                onChange={handleChange}
                            />
                            {errors.email && <p className="text-xs text-red-500 ml-1">{errors.email}</p>}
                        </div>
                        <div className="space-y-2">
                            <label className="text-sm font-semibold text-slate-700 ml-1">Role</label>
                            <select
                                name="role"
                                className="input"
                                value={formData.role}
                                onChange={handleChange}
                            >
                                <option value="pegawai">Pegawai</option>
                                <option value="admin">Admin</option>
                                <option value="pimpinan">Pimpinan</option>
                            </select>
                        </div>
                    </div>
                    <p className="text-xs text-slate-400 italic">*Jika email diisi, akun akan dibuat otomatis dengan password default: 'password'</p>
                </div>
            )}

            <div className="flex flex-col sm:flex-row justify-end gap-3 pt-6 border-t border-slate-100">
                <button
                    type="submit"
                    disabled={loading || isFormInvalid()}
                    className="btn btn-primary w-full sm:w-auto px-8 py-3 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {loading && <Loader2 className="animate-spin" size={18} />}
                    {initialData ? 'Simpan Perubahan' : 'Tambah Pegawai'}
                </button>
            </div>
        </form>
    );
};

export default EmployeeForm;
