<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class GajiMaster extends Model
{
    protected $fillable = [
        'golongan',
        'masa_kerja',
        'nominal',
    ];
}
