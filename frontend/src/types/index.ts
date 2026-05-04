export type UserRole = 'admin' | 'pimpinan' | 'pegawai';

export interface User {
    id: number;
    name: string;
    email: string;
    role: UserRole;
    employee?: Employee;
}

export interface Jabatan {
    id: number;
    nama: string;
    ikhtisar?: string;
    nomenklatur_jabatan?: string;
}

export interface Unit {
    id: number;
    nama: string;
}

export interface Employee {
    id: number;
    nip: string;
    nama: string;
    jenis_kelamin?: 'Laki-laki' | 'Perempuan';
    foto?: string;
    foto_url?: string;
    tempat_lahir?: string;
    tanggal_lahir?: string;
    alamat?: string;
    tanggal_cpns?: string;
    jabatan_id: number;
    unit_id: number;
    golongan?: string;
    gaji_pokok?: number;
    // New Detailed Fields
    tmt_pangkat?: string;
    tmt_jabatan?: string;
    masa_kerja_tahun?: number;
    masa_kerja_bulan?: number;
    latihan_jabatan_nama?: string;
    latihan_jabatan_tahun?: string;
    latihan_jabatan_jam?: number;
    pendidikan_nama?: string;
    pendidikan_jurusan?: string;
    pendidikan_tahun_lulus?: string;
    pendidikan_tk_ijazah?: string;
    email?: string;
    telepon?: string;
    no_hp?: string;
    status_pegawai?: 'PNS' | 'PPPK' | 'Outsourcing';
    tmt_pppk?: string;
    lama_kontrak?: number;
    golongan_pppk?: string;
    tgl_mulai_kontrak?: string;
    tgl_selesai_kontrak?: string;
    tmt_gaji_terakhir?: string;
    sisa_kontrak?: string;
    user_id?: number | null;
    jabatan?: Jabatan;
    unit?: Unit;
    user?: User;
}

export interface Promotion {
    id: number;
    nip: string;
    nama: string;
    golongan: string;
    jabatan: string;
    unit: string;
    tmt_terkait: string;
    target_date: string;
    sisa_waktu: string;
    status: 'upcoming' | 'due' | 'overdue' | 'normal';
    status_pegawai: 'PNS' | 'PPPK' | 'Outsourcing';
    type: 'Pangkat' | 'Jabatan' | 'Gaji';
    is_bersamaan?: boolean;
}

export interface AuthResponse {
    access_token: string;
    token_type: string;
    user: User;
}
