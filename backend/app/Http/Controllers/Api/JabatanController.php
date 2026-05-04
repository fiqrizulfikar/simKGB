<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Jabatan;
use Illuminate\Http\Request;

class JabatanController extends Controller
{
    public function index(Request $request)
    {
        $query = Jabatan::query();

        if ($request->has('nomenklatur')) {
            $query->where('nomenklatur_jabatan', $request->nomenklatur);
        }

        return response()->json($query->get());
    }

    public function store(Request $request)
    {
        $request->validate([
            'nama' => 'required|string|unique:jabatans,nama',
            'ikhtisar' => 'required|string|max:1000',
            'nomenklatur_jabatan' => 'required|string|in:Fungsional Dosen,Fungsional Tertentu,Fungsional Umum,PPPK'
        ]);
        $jabatan = Jabatan::create($request->all());
        return response()->json($jabatan, 201);
    }

    public function show(Jabatan $jabatan)
    {
        return response()->json($jabatan);
    }

    public function update(Request $request, Jabatan $jabatan)
    {
        $request->validate([
            'nama' => 'required|string|unique:jabatans,nama,' . $jabatan->id,
            'ikhtisar' => 'required|string|max:1000',
            'nomenklatur_jabatan' => 'required|string|in:Fungsional Dosen,Fungsional Tertentu,Fungsional Umum,PPPK'
        ]);
        $jabatan->update($request->all());
        return response()->json($jabatan);
    }

    public function destroy(Jabatan $jabatan)
    {
        $jabatan->delete();
        return response()->json(['message' => 'Jabatan berhasil dihapus']);
    }
}
