<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Jabatan extends Model
{
    use HasFactory, SoftDeletes;

    protected $fillable = ['nama', 'ikhtisar', 'nomenklatur_jabatan'];

    /**
     * Relationship with Employees
     */
    public function employees()
    {
        return $this->hasMany(Employee::class);
    }
}
