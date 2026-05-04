<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

/**
 * @property \Carbon\Carbon|null $tanggal_cpns
 * @property \Carbon\Carbon|null $tanggal_lahir
 * @property \Carbon\Carbon|null $tmt_pangkat
 * @property \Carbon\Carbon|null $tmt_jabatan
 * @property \Carbon\Carbon|null $next_salary_raise
 * @property \Carbon\Carbon|null $next_promotion
 * @property \Carbon\Carbon|null $tmt_pppk
 * @property \Carbon\Carbon|null $tgl_mulai_kontrak
 * @property \Carbon\Carbon|null $tgl_selesai_kontrak
 * @property \Carbon\Carbon|null $tmt_gaji_terakhir
 */
class Employee extends Model
{
    use HasFactory;
    use SoftDeletes;

    protected $fillable = [
        'nip',
        'nama',
        'jenis_kelamin',
        'foto',
        'tempat_lahir',
        'tanggal_lahir',
        'alamat',
        'tanggal_cpns',
        'jabatan_id',
        'unit_id',
        'golongan',
        'golongan_pppk',
        'gaji_pokok',
        'user_id',
        // New Fields
        'tmt_pangkat',
        'tmt_jabatan',
        'masa_kerja_tahun',
        'masa_kerja_bulan',
        'latihan_jabatan_nama',
        'latihan_jabatan_tahun',
        'latihan_jabatan_jam',
        'pendidikan_nama',
        'pendidikan_jurusan',
        'pendidikan_tahun_lulus',
        'pendidikan_tk_ijazah',
        'email',
        'telepon',
        'no_hp',
        'status_pegawai',
        'next_salary_raise',
        'next_promotion',
        // PPPK & Outsourcing Fields
        'tmt_pppk',
        'lama_kontrak',
        'tgl_mulai_kontrak',
        'tgl_selesai_kontrak',
        'tmt_gaji_terakhir',
    ];

    /**
     * The attributes that should be cast.
     *
     * @var array<string, string>
     */
    protected $casts = [
        'tanggal_cpns' => 'date',
        'tanggal_lahir' => 'date',
        'tmt_pangkat' => 'date',
        'tmt_jabatan' => 'date',
        'next_salary_raise' => 'date',
        'next_promotion' => 'date',
        'tmt_pppk' => 'date',
        'tgl_mulai_kontrak' => 'date',
        'tgl_selesai_kontrak' => 'date',
        'tmt_gaji_terakhir' => 'date',
        'lama_kontrak' => 'integer',
        'masa_kerja_tahun' => 'integer',
        'masa_kerja_bulan' => 'integer',
        'gaji_pokok' => 'integer',
    ];

    protected $appends = ['foto_url', 'sisa_kontrak', 'target_pangkat', 'target_jabatan', 'target_gaji'];

    /**
     * Relationship with Jabatan
     */
    public function jabatan()
    {
        return $this->belongsTo(Jabatan::class);
    }

    /**
     * Relationship with Unit
     */
    public function unit()
    {
        return $this->belongsTo(Unit::class);
    }

    /**
     * Relationship with User
     */
    public function user()
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Relationship with Promotion History
     */
    public function promotionHistories()
    {
        return $this->hasMany(PromotionHistory::class);
    }
    protected static function booted()
    {
        static::saving(function ($employee) {
            if ($employee->status_pegawai === 'PNS') {
                $employee->calculateNextDueDates();
                $employee->calculateMasaKerja();
            } else {
                // Clear promotion dates (Pangkat & Jabatan) if not PNS
                $employee->next_promotion = null;
                $employee->masa_kerja_tahun = null;
                $employee->masa_kerja_bulan = null;

                // Always calculate next salary raise if tmt_gaji_terakhir exists
                if (!empty($employee->tmt_gaji_terakhir)) {
                    $employee->next_salary_raise = \Carbon\Carbon::parse($employee->tmt_gaji_terakhir)->addYears(2);
                } else {
                    $employee->next_salary_raise = null;
                }

                if ($employee->status_pegawai === 'PPPK') {
                    $employee->tanggal_cpns = null;
                    $employee->golongan = null;
                    $employee->tmt_pangkat = null;
                } elseif ($employee->status_pegawai === 'Outsourcing') {
                    $employee->tanggal_cpns = null;
                    $employee->golongan = null;
                    $employee->tmt_pangkat = null;
                    $employee->tmt_pppk = null;
                    $employee->lama_kontrak = null;
                }
            }
        });
    }

    public function calculateMasaKerja()
    {
        if ($this->tanggal_cpns) {
            $cpnsDate = \Carbon\Carbon::parse($this->tanggal_cpns);
            $now = \Carbon\Carbon::now();
            $diff = $now->diff($cpnsDate);
            $this->masa_kerja_tahun = $diff->y;
            $this->masa_kerja_bulan = $diff->m;
        }
    }

    public function calculateNextDueDates()
    {
        // 1. Initial Case: If tmt_gaji_terakhir is empty, set it to tmt_pangkat (PNS only)
        if ($this->status_pegawai === 'PNS' && empty($this->tmt_gaji_terakhir) && !empty($this->tmt_pangkat)) {
            $this->tmt_gaji_terakhir = $this->tmt_pangkat;
        }

        // Logika target disimpan di appends untuk monitoring dinamis, 
        // tapi kita tetap update fields existing jika perlu (legacy support)
        if ($this->status_pegawai === 'PNS' && !empty($this->tmt_pangkat)) {
            $this->next_promotion = \Carbon\Carbon::parse($this->tmt_pangkat)->addYears(4);
        }

        if (!empty($this->tmt_gaji_terakhir)) {
            $this->next_salary_raise = \Carbon\Carbon::parse($this->tmt_gaji_terakhir)->addYears(2);
        }
    }

    public function getTargetPangkatAttribute()
    {
        if ($this->status_pegawai === 'PNS' && $this->tmt_pangkat) {
            return \Carbon\Carbon::parse($this->tmt_pangkat)->addYears(4);
        }
        return null;
    }

    public function getTargetJabatanAttribute()
    {
        if ($this->status_pegawai === 'PNS' && $this->tmt_jabatan) {
            return \Carbon\Carbon::parse($this->tmt_jabatan)->addYears(4);
        }
        return null;
    }

    public function getTargetGajiAttribute()
    {
        if ($this->tmt_gaji_terakhir) {
            return \Carbon\Carbon::parse($this->tmt_gaji_terakhir)->addYears(2);
        }
        return null;
    }

    public function getSisaKontrakAttribute()
    {
        if ($this->status_pegawai === 'PPPK' && $this->tmt_pppk && $this->lama_kontrak) {
            $expiry = \Carbon\Carbon::parse($this->tmt_pppk)->addYears((int) $this->lama_kontrak);
            $now = \Carbon\Carbon::now();
            if ($now->greaterThan($expiry))
                return 'Kontrak Berakhir';

            $diff = $now->diff($expiry);
            return "{$diff->y} Thn, {$diff->m} Bln, {$diff->d} Hari";
        }

        if ($this->status_pegawai === 'Outsourcing' && $this->tgl_selesai_kontrak) {
            $expiry = \Carbon\Carbon::parse($this->tgl_selesai_kontrak);
            $now = \Carbon\Carbon::now();
            if ($now->greaterThan($expiry))
                return 'Kontrak Berakhir';

            $diff = $now->diff($expiry);
            return "{$diff->y} Thn, {$diff->m} Bln, {$diff->d} Hari";
        }

        return null;
    }

    public function getFotoUrlAttribute()
    {
        if ($this->foto) {
            return asset('storage/' . $this->foto);
        }
        return 'https://ui-avatars.com/api/?name=' . urlencode($this->nama) . '&color=7F9CF5&background=EBF4FF';
    }
}
