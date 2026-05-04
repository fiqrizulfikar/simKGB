<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PromotionHistory extends Model
{
    protected $table = 'promotion_histories';

    protected $fillable = [
        'employee_id',
        'jenis_kenaikan',
        'golongan_lama',
        'golongan_baru',
        'gaji_lama',
        'gaji_baru',
        'tanggal_berlaku',
        'keterangan',
        'status',
        'file_sk',
    ];

    protected $appends = ['file_sk_url'];

    protected $casts = [
        'tanggal_berlaku' => 'date',
    ];

    public function employee()
    {
        return $this->belongsTo(Employee::class);
    }

    public function getFileSkUrlAttribute()
    {
        if ($this->file_sk) {
            return asset('storage/' . $this->file_sk);
        }
        return null;
    }
}
