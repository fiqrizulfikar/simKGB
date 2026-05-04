<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Employee;
use App\Models\Jabatan;
use App\Models\Unit;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;



class EmployeeController extends Controller
{
    public function index(Request $request)
    {
        $query = Employee::with(['jabatan', 'unit', 'user']);

        if ($request->has('search')) {
            $search = $request->search;
            $query->where(function ($q) use ($search) {
                $q->where('nama', 'like', "%{$search}%")
                    ->orWhere('nip', 'like', "%{$search}%");
            });
        }

        if ($request->has('jabatan_id')) {
            $query->where('jabatan_id', $request->jabatan_id);
        }

        if ($request->has('unit_id')) {
            $query->where('unit_id', $request->unit_id);
        }

        if ($request->has('status_pegawai') && $request->status_pegawai != '') {
            $query->where('status_pegawai', $request->status_pegawai);
        }

        // Sort by newest first so imported data appears top
        $query->orderBy('created_at', 'desc');

        $employees = $query->paginate($request->get('limit', 500));

        return response()->json($employees);
    }

    public function store(Request $request)
    {
        // Normalize empty strings to null (FormData sends '' for empty fields)
        $fieldsToNullify = [
            'tanggal_cpns',
            'golongan',
            'gaji_pokok',
            'tmt_pangkat',
            'tmt_jabatan',
            'masa_kerja_tahun',
            'masa_kerja_bulan',
            'tmt_pppk',
            'lama_kontrak',
            'tgl_mulai_kontrak',
            'tgl_selesai_kontrak',
            'golongan_pppk',
            'tempat_lahir',
            'tanggal_lahir',
            'alamat',
            'email',
            'telepon',
            'no_hp',
            'latihan_jabatan_nama',
            'latihan_jabatan_tahun',
            'latihan_jabatan_jam',
            'pendidikan_nama',
            'pendidikan_jurusan',
            'pendidikan_tahun_lulus',
            'pendidikan_tk_ijazah',
            'foto',
        ];
        foreach ($fieldsToNullify as $field) {
            if ($request->has($field) && $request->input($field) === '') {
                $request->merge([$field => null]);
            }
        }

        $rules = [
            'nip' => 'required|digits_between:10,20|unique:employees,nip',
            'nama' => ['required', 'string', 'max:255'],
            'jenis_kelamin' => 'required|in:Laki-laki,Perempuan',
            'jabatan_id' => 'required|exists:jabatans,id',
            'unit_id' => 'required|exists:units,id',
            'status_pegawai' => 'required|in:PNS,PPPK,Outsourcing',
            'foto' => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
            'tempat_lahir' => 'nullable|string|max:255',
            'tanggal_lahir' => 'nullable|date',
            'alamat' => 'nullable|string',
            'email' => 'nullable|email:rfc|unique:users,email',
            'role' => 'nullable|in:admin,pegawai,pimpinan',

            // Optional/Universal Fields
            'tmt_pangkat' => 'nullable|date',
            'tmt_jabatan' => 'nullable|date',
            'masa_kerja_tahun' => 'nullable|integer',
            'masa_kerja_bulan' => 'nullable|integer',
            'latihan_jabatan_nama' => 'nullable|string',
            'latihan_jabatan_tahun' => 'nullable|digits:4',
            'latihan_jabatan_jam' => 'nullable|integer',
            'pendidikan_nama' => 'nullable|string',
            'pendidikan_jurusan' => 'nullable|string',
            'pendidikan_tahun_lulus' => 'nullable|digits:4',
            'pendidikan_tk_ijazah' => 'nullable|string',
            'telepon' => 'nullable|regex:/^[0-9\-\s]+$/',
            'no_hp' => 'nullable|regex:/^[0-9\-\s]+$/',
            'tmt_gaji_terakhir' => 'nullable|date',
        ];

        // Conditional validation based on status
        if ($request->status_pegawai === 'PNS') {
            $rules['tanggal_cpns'] = 'required|date';
            $rules['golongan'] = 'required|string';
            $rules['gaji_pokok'] = 'required|numeric';
        } else {
            $rules['tanggal_cpns'] = 'nullable';
            $rules['golongan'] = 'nullable';
            $rules['gaji_pokok'] = 'nullable|numeric';
        }

        if ($request->status_pegawai === 'PPPK') {
            $rules['tmt_pppk'] = 'required|date';
            $rules['lama_kontrak'] = 'required|integer';
            $rules['golongan_pppk'] = 'required|in:I,II,III,IV,V,VI,VII,VIII,IX,X,XI,XII,XIII,XIV,XV,XVI,XVII';
        } else {
            $rules['tmt_pppk'] = 'nullable|date';
            $rules['lama_kontrak'] = 'nullable|integer';
            $rules['golongan_pppk'] = 'nullable|in:I,II,III,IV,V,VI,VII,VIII,IX,X,XI,XII,XIII,XIV,XV,XVI,XVII';
        }

        if ($request->status_pegawai === 'Outsourcing') {
            $rules['tgl_mulai_kontrak'] = 'required|date';
            $rules['tgl_selesai_kontrak'] = 'required|date';
        } else {
            $rules['tgl_mulai_kontrak'] = 'nullable|date';
            $rules['tgl_selesai_kontrak'] = 'nullable|date';
        }

        $messages = [
            'tanggal_cpns.required' => 'Tanggal CPNS wajib diisi untuk status PNS.',
            'golongan.required' => 'Golongan wajib diisi untuk status PNS.',
            'gaji_pokok.required' => 'Gaji Pokok wajib diisi untuk status PNS.',
            'tmt_pppk.required' => 'TMT PPPK wajib diisi untuk status PPPK.',
            'lama_kontrak.required' => 'Lama kontrak wajib diisi untuk status PPPK.',
            'golongan_pppk.required' => 'Golongan PPPK wajib diisi untuk status PPPK.',
            'golongan_pppk.in' => 'Golongan PPPK harus berupa angka Romawi I sampai XVII.',
            'tgl_mulai_kontrak.required' => 'Tanggal mulai kontrak wajib diisi untuk status Outsourcing.',
            'tgl_selesai_kontrak.required' => 'Tanggal selesai kontrak wajib diisi untuk status Outsourcing.',
            'nip.digits_between' => 'NIP harus berupa angka antara 10 sampai 20 digit.',
            'nip.unique' => 'NIP sudah terdaftar.',
            'gaji_pokok.numeric' => 'Gaji Pokok harus berupa angka.',
        ];

        $validated = $request->validate($rules, $messages);

        // Ensure database consistency: null out fields that don't belong to this status
        if ($request->status_pegawai === 'PNS') {
            // PNS keep their fields
        } else if ($request->status_pegawai === 'PPPK') {
            // Nullify PNS specific fields but keep universal ones
            $validated['tanggal_cpns'] = null;
            $validated['golongan'] = null;
            $validated['tmt_pangkat'] = null;
            $validated['tmt_jabatan'] = null;
            $validated['masa_kerja_tahun'] = null;
            $validated['masa_kerja_bulan'] = null;

            // Set default tmt_gaji_terakhir if empty
            if (empty($validated['tmt_gaji_terakhir']) && !empty($validated['tmt_pppk'])) {
                $validated['tmt_gaji_terakhir'] = $validated['tmt_pppk'];
            }
        } else if ($request->status_pegawai === 'Outsourcing') {
            // Nullify PNS & PPPK specific fields
            $validated['tanggal_cpns'] = null;
            $validated['golongan'] = null;
            $validated['tmt_pangkat'] = null;
            $validated['tmt_jabatan'] = null;
            $validated['masa_kerja_tahun'] = null;
            $validated['masa_kerja_bulan'] = null;
            $validated['tmt_pppk'] = null;
            $validated['lama_kontrak'] = null;
            $validated['golongan_pppk'] = null;

            // Set default tmt_gaji_terakhir if empty
            if (empty($validated['tmt_gaji_terakhir']) && !empty($validated['tgl_mulai_kontrak'])) {
                $validated['tmt_gaji_terakhir'] = $validated['tgl_mulai_kontrak'];
            }
        }

        // Final cleanup for fields that definitely don't belong
        if ($request->status_pegawai !== 'PPPK') {
            if ($request->status_pegawai !== 'Outsourcing') {
                $validated['tmt_pppk'] = null;
                $validated['lama_kontrak'] = null;
                $validated['golongan_pppk'] = null;
            }
        }
        if ($request->status_pegawai !== 'Outsourcing') {
            $validated['tgl_mulai_kontrak'] = null;
            $validated['tgl_selesai_kontrak'] = null;
        }

        return DB::transaction(function () use ($request, $validated) {
            $userId = null;
            if ($request->email) {
                $user = User::create([
                    'name' => $validated['nama'],
                    'username' => $validated['nip'],
                    'email' => $request->email,
                    'password' => Hash::make('password'),
                    'role' => $request->role ?? 'pegawai',
                ]);
                $userId = $user->id;
            }

            $fotoPath = null;
            if ($request->hasFile('foto')) {
                $fotoPath = $request->file('foto')->store('photos', 'public');
            }

            $employee = Employee::create([
                'nip' => $validated['nip'],
                'nama' => $validated['nama'],
                'jenis_kelamin' => $validated['jenis_kelamin'],
                'foto' => $fotoPath,
                'jabatan_id' => $validated['jabatan_id'],
                'unit_id' => $validated['unit_id'],
                'status_pegawai' => $validated['status_pegawai'],
                'tempat_lahir' => $validated['tempat_lahir'] ?? null,
                'tanggal_lahir' => !empty($validated['tanggal_lahir']) ? \Carbon\Carbon::parse($validated['tanggal_lahir'])->format('Y-m-d') : null,
                'alamat' => $validated['alamat'] ?? null,
                'email' => $request->email,
                'telepon' => $validated['telepon'] ?? null,
                'no_hp' => $validated['no_hp'] ?? null,
                'user_id' => $userId,

                // PNS fields (null-enforced above)
                'tanggal_cpns' => !empty($validated['tanggal_cpns']) ? \Carbon\Carbon::parse($validated['tanggal_cpns'])->format('Y-m-d') : null,
                'golongan' => $validated['golongan'] ?? null,
                'gaji_pokok' => $validated['gaji_pokok'] ?? null,
                'tmt_pangkat' => !empty($validated['tmt_pangkat']) ? \Carbon\Carbon::parse($validated['tmt_pangkat'])->format('Y-m-d') : null,
                'tmt_jabatan' => !empty($validated['tmt_jabatan']) ? \Carbon\Carbon::parse($validated['tmt_jabatan'])->format('Y-m-d') : null,
                'masa_kerja_tahun' => $validated['masa_kerja_tahun'] ?? null,
                'masa_kerja_bulan' => $validated['masa_kerja_bulan'] ?? null,

                // PPPK & Outsourcing fields (null-enforced above)
                'tmt_pppk' => !empty($validated['tmt_pppk']) ? \Carbon\Carbon::parse($validated['tmt_pppk'])->format('Y-m-d') : null,
                'lama_kontrak' => $validated['lama_kontrak'] ?? null,
                'golongan_pppk' => $validated['golongan_pppk'] ?? null,
                'tgl_mulai_kontrak' => !empty($validated['tgl_mulai_kontrak']) ? \Carbon\Carbon::parse($validated['tgl_mulai_kontrak'])->format('Y-m-d') : null,
                'tgl_selesai_kontrak' => !empty($validated['tgl_selesai_kontrak']) ? \Carbon\Carbon::parse($validated['tgl_selesai_kontrak'])->format('Y-m-d') : null,

                // Universal fields
                'latihan_jabatan_nama' => $validated['latihan_jabatan_nama'] ?? null,
                'latihan_jabatan_tahun' => $validated['latihan_jabatan_tahun'] ?? null,
                'latihan_jabatan_jam' => $validated['latihan_jabatan_jam'] ?? null,
                'pendidikan_nama' => $validated['pendidikan_nama'] ?? null,
                'pendidikan_jurusan' => $validated['pendidikan_jurusan'] ?? null,
                'pendidikan_tahun_lulus' => $validated['pendidikan_tahun_lulus'] ?? null,
                'pendidikan_tk_ijazah' => $validated['pendidikan_tk_ijazah'] ?? null,
                'tmt_gaji_terakhir' => !empty($validated['tmt_gaji_terakhir']) ? \Carbon\Carbon::parse($validated['tmt_gaji_terakhir'])->format('Y-m-d') : null,
            ]);

            return response()->json($employee->load(['jabatan', 'unit', 'user']), 201);
        });
    }

    public function show(Employee $employee)
    {
        return response()->json($employee->load(['jabatan', 'unit', 'user']));
    }

    public function update(Request $request, Employee $employee)
    {
        // Normalize empty strings to null (FormData sends '' for empty fields)
        $fieldsToNullify = [
            'tanggal_cpns',
            'golongan',
            'gaji_pokok',
            'tmt_pangkat',
            'tmt_jabatan',
            'masa_kerja_tahun',
            'masa_kerja_bulan',
            'tmt_pppk',
            'lama_kontrak',
            'tgl_mulai_kontrak',
            'tgl_selesai_kontrak',
            'tempat_lahir',
            'tanggal_lahir',
            'alamat',
            'email',
            'telepon',
            'no_hp',
            'latihan_jabatan_nama',
            'latihan_jabatan_tahun',
            'latihan_jabatan_jam',
            'pendidikan_nama',
            'pendidikan_jurusan',
            'pendidikan_tahun_lulus',
            'pendidikan_tk_ijazah',
            'foto',
        ];
        foreach ($fieldsToNullify as $field) {
            if ($request->has($field) && $request->input($field) === '') {
                $request->merge([$field => null]);
            }
        }

        $rules = [
            'nip' => 'required|unique:employees,nip,' . $employee->id . '|digits_between:10,20',
            'nama' => ['required', 'string', 'max:255'],
            'jenis_kelamin' => 'required|in:Laki-laki,Perempuan',
            'jabatan_id' => 'required|exists:jabatans,id',
            'unit_id' => 'required|exists:units,id',
            'status_pegawai' => 'required|in:PNS,PPPK,Outsourcing',
            'foto' => 'nullable|image|mimes:jpeg,png,jpg|max:2048',
            'tempat_lahir' => 'nullable|string|max:255',
            'tanggal_lahir' => 'nullable|date',
            'alamat' => 'nullable|string',
            'email' => 'nullable|email:rfc',

            'tmt_pangkat' => 'nullable|date',
            'tmt_jabatan' => 'nullable|date',
            'masa_kerja_tahun' => 'nullable|integer',
            'masa_kerja_bulan' => 'nullable|integer',
            'latihan_jabatan_nama' => 'nullable|string',
            'latihan_jabatan_tahun' => 'nullable|digits:4',
            'latihan_jabatan_jam' => 'nullable|integer',
            'pendidikan_nama' => 'nullable|string',
            'pendidikan_jurusan' => 'nullable|string',
            'pendidikan_tahun_lulus' => 'nullable|digits:4',
            'pendidikan_tk_ijazah' => 'nullable|string',
            'telepon' => 'nullable|regex:/^[0-9\-\s]+$/',
            'no_hp' => 'nullable|regex:/^[0-9\-\s]+$/',
            'tmt_gaji_terakhir' => 'nullable|date',
        ];

        // Conditional validation based on status
        if ($request->status_pegawai === 'PNS') {
            $rules['tanggal_cpns'] = 'required|date';
            $rules['golongan'] = 'required|string';
            $rules['gaji_pokok'] = 'required|numeric';
        } else {
            $rules['tanggal_cpns'] = 'nullable';
            $rules['golongan'] = 'nullable';
            $rules['gaji_pokok'] = 'nullable|numeric';
        }

        if ($request->status_pegawai === 'PPPK') {
            $rules['tmt_pppk'] = 'required|date';
            $rules['lama_kontrak'] = 'required|integer';
            $rules['golongan_pppk'] = 'required|in:I,II,III,IV,V,VI,VII,VIII,IX,X,XI,XII,XIII,XIV,XV,XVI,XVII';
        } else {
            $rules['tmt_pppk'] = 'nullable|date';
            $rules['lama_kontrak'] = 'nullable|integer';
            $rules['golongan_pppk'] = 'nullable|in:I,II,III,IV,V,VI,VII,VIII,IX,X,XI,XII,XIII,XIV,XV,XVI,XVII';
        }

        if ($request->status_pegawai === 'Outsourcing') {
            $rules['tgl_mulai_kontrak'] = 'required|date';
            $rules['tgl_selesai_kontrak'] = 'required|date';
        } else {
            $rules['tgl_mulai_kontrak'] = 'nullable|date';
            $rules['tgl_selesai_kontrak'] = 'nullable|date';
        }

        $messages = [
            'tanggal_cpns.required' => 'Tanggal CPNS wajib diisi untuk status PNS.',
            'golongan.required' => 'Golongan wajib diisi untuk status PNS.',
            'gaji_pokok.required' => 'Gaji Pokok wajib diisi untuk status PNS.',
            'tmt_pppk.required' => 'TMT PPPK wajib diisi untuk status PPPK.',
            'lama_kontrak.required' => 'Lama kontrak wajib diisi untuk status PPPK.',
            'golongan_pppk.required' => 'Golongan PPPK wajib diisi untuk status PPPK.',
            'golongan_pppk.in' => 'Golongan PPPK harus berupa angka Romawi I sampai XVII.',
            'tgl_mulai_kontrak.required' => 'Tanggal mulai kontrak wajib diisi untuk status Outsourcing.',
            'tgl_selesai_kontrak.required' => 'Tanggal selesai kontrak wajib diisi untuk status Outsourcing.',
            'nip.unique' => 'NIP sudah terdaftar.',
        ];

        $validated = $request->validate($rules, $messages);

        $data = $request->only([
            'nip',
            'nama',
            'jenis_kelamin',
            'jabatan_id',
            'unit_id',
            'golongan',
            'gaji_pokok',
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
            'tempat_lahir',
            'alamat',
            'tmt_gaji_terakhir',
            'golongan_pppk',
        ]);

        if ($request->hasFile('foto')) {
            if ($employee->foto) {
                Storage::disk('public')->delete($employee->foto);
            }
            $data['foto'] = $request->file('foto')->store('photos', 'public');
        }

        // Parse date fields safely
        $data['tanggal_lahir'] = !empty($request->tanggal_lahir) ? \Carbon\Carbon::parse($request->tanggal_lahir)->format('Y-m-d') : null;

        // Ensure database consistency: null out fields that don't belong to this status
        if ($request->status_pegawai === 'PNS') {
            $data['tanggal_cpns'] = !empty($request->tanggal_cpns) ? \Carbon\Carbon::parse($request->tanggal_cpns)->format('Y-m-d') : null;
            $data['tmt_pangkat'] = !empty($request->tmt_pangkat) ? \Carbon\Carbon::parse($request->tmt_pangkat)->format('Y-m-d') : null;
            $data['tmt_jabatan'] = !empty($request->tmt_jabatan) ? \Carbon\Carbon::parse($request->tmt_jabatan)->format('Y-m-d') : null;
            $data['masa_kerja_tahun'] = $request->masa_kerja_tahun;
            $data['masa_kerja_bulan'] = $request->masa_kerja_bulan;
        } else {
            $data['tanggal_cpns'] = null;
            $data['golongan'] = null;
            // $data['gaji_pokok'] is kept from $request if provided
            $data['tmt_pangkat'] = null;
            $data['tmt_jabatan'] = null;
            $data['masa_kerja_tahun'] = null;
            $data['masa_kerja_bulan'] = null;
        }

        if ($request->status_pegawai === 'PPPK') {
            $data['tmt_pppk'] = !empty($request->tmt_pppk) ? \Carbon\Carbon::parse($request->tmt_pppk)->format('Y-m-d') : null;
            $data['lama_kontrak'] = $request->lama_kontrak;
            $data['golongan_pppk'] = $request->golongan_pppk;
        } else {
            $data['tmt_pppk'] = null;
            $data['lama_kontrak'] = null;
            $data['golongan_pppk'] = null;
        }

        if ($request->status_pegawai === 'Outsourcing') {
            $data['tgl_mulai_kontrak'] = !empty($request->tgl_mulai_kontrak) ? \Carbon\Carbon::parse($request->tgl_mulai_kontrak)->format('Y-m-d') : null;
            $data['tgl_selesai_kontrak'] = !empty($request->tgl_selesai_kontrak) ? \Carbon\Carbon::parse($request->tgl_selesai_kontrak)->format('Y-m-d') : null;
        } else {
            $data['tgl_mulai_kontrak'] = null;
            $data['tgl_selesai_kontrak'] = null;
        }

        if (empty($data['tmt_gaji_terakhir'])) {
            if ($request->status_pegawai === 'PNS' && !empty($data['tmt_pangkat'])) {
                $data['tmt_gaji_terakhir'] = $data['tmt_pangkat'];
            } else if ($request->status_pegawai === 'PPPK' && !empty($data['tmt_pppk'])) {
                $data['tmt_gaji_terakhir'] = $data['tmt_pppk'];
            } else if ($request->status_pegawai === 'Outsourcing' && !empty($data['tgl_mulai_kontrak'])) {
                $data['tmt_gaji_terakhir'] = $data['tgl_mulai_kontrak'];
            }
        }

        if (!empty($data['tmt_gaji_terakhir'])) {
            $data['tmt_gaji_terakhir'] = \Carbon\Carbon::parse($data['tmt_gaji_terakhir'])->format('Y-m-d');
        }

        $employee->update($data);

        // Update associated User account if it exists
        if ($employee->user) {
            $employee->user->update([
                'name' => $employee->nama,
                'username' => $employee->nip,
                'email' => $employee->email,
            ]);
        }

        return response()->json($employee->load(['jabatan', 'unit', 'user']));
    }

    public function destroy(Employee $employee)
    {
        $employee->delete();
        return response()->json(['message' => 'Pegawai berhasil dihapus']);
    }



    public function stats()
    {
        return response()->json([
            'total_employees' => Employee::count(),
            'total_units' => Unit::count(),
            'total_jabatans' => Jabatan::count(),
            'by_golongan' => Employee::select('golongan', DB::raw('count(*) as count'))
                ->groupBy('golongan')
                ->get(),
            'by_gender' => Employee::select('jenis_kelamin', DB::raw('count(*) as count'))
                ->groupBy('jenis_kelamin')
                ->get(),
            'by_nomenklatur' => DB::table('employees')
                ->join('jabatans', 'employees.jabatan_id', '=', 'jabatans.id')
                ->select('jabatans.nomenklatur_jabatan', DB::raw('count(*) as count'))
                ->whereNotNull('jabatans.nomenklatur_jabatan')
                ->groupBy('jabatans.nomenklatur_jabatan')
                ->get(),
        ]);
    }

    public function resetPassword(Request $request, Employee $employee)
    {
        $request->validate([
            'password' => 'required|min:8|confirmed'
        ]);

        $user = $employee->user;

        if (!$user) {
            return response()->json(['message' => 'Pegawai ini tidak memiliki akun user.'], 404);
        }

        $user->password = Hash::make($request->password);
        $user->save();

        return response()->json(['message' => 'Password pegawai berhasil direset.']);
    }

    public function exportPDF(Employee $employee)
    {
        $employee->load(['jabatan', 'unit', 'user']);
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.pegawai_biodata_pdf', compact('employee'));
        return $pdf->download('biodata-' . $employee->nip . '.pdf');
    }
}
