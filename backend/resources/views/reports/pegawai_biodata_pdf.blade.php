<!DOCTYPE html>
<html>

<head>
    <title>Biodata Pegawai</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 12px;
            line-height: 1.6;
        }

        .header {
            text-align: center;
            margin-bottom: 30px;
            border-bottom: 2px solid #000;
            padding-bottom: 10px;
        }

        .section-title {
            background: #f4f4f4;
            padding: 5px 10px;
            font-weight: bold;
            margin-top: 20px;
            border-left: 4px solid #333;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 10px;
        }

        td {
            padding: 5px;
            vertical-align: top;
        }

        .label {
            width: 180px;
            color: #666;
        }

        .dots {
            width: 10px;
        }

        .value {
            font-weight: bold;
            color: #000;
        }

        .footer {
            position: fixed;
            bottom: 0;
            right: 0;
            font-size: 10px;
            color: #999;
        }

        .photo-container {
            float: right;
            width: 120px;
            height: 150px;
            border: 1px solid #ddd;
            padding: 5px;
            text-align: center;
            margin-top: 20px;
        }

        .photo-container img {
            max-width: 100%;
            max-height: 100%;
            object-fit: cover;
        }

        .clearfix::after {
            content: "";
            clear: both;
            display: table;
        }
    </style>
</head>

<body>
    <div class="header">
        <h2 style="margin:0;">SISTEM INFORMASI MANAJEMEN KEPEGAWAIAN (SIMPEG)</h2>
        <h3 style="margin:5px 0 0 0;">BIODATA PEGAWAI</h3>
    </div>

    <div class="clearfix">
        <div class="photo-container">
            @if($employee->foto)
                <img src="{{ public_path('storage/' . $employee->foto) }}">
            @else
                <div style="padding-top: 60px; color: #ccc;">Pas Foto</div>
            @endif
        </div>

        <div style="margin-right: 150px;">
            <div class="section-title">I. INFORMASI PRIBADI</div>
            <table style="width: 100%;">
            <tr>
                <td class="label">Nama Lengkap</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->nama }}</td>
            </tr>
            <tr>
                <td class="label">NIP</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->nip }}</td>
            </tr>
            <tr>
                <td class="label">Status Kepegawaian</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->status_pegawai }}</td>
            </tr>
            <tr>
                <td class="label">Jenis Kelamin</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->jenis_kelamin }}</td>
            </tr>
            <tr>
                <td class="label">Tempat, Tanggal Lahir</td>
                <td class="dots">:</td>
                <td class="value">
                    {{ $employee->tempat_lahir ?: '-' }}, {{ $employee->tanggal_lahir ? \Carbon\Carbon::parse($employee->tanggal_lahir)->format('d F Y') : '-' }}
                </td>
            </tr>
            <tr>
                <td class="label">Alamat</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->alamat ?: '-' }}</td>
            </tr>
            <tr>
                <td class="label">Tanggal CPNS</td>
                <td class="dots">:</td>
                <td class="value">
                    {{ $employee->tanggal_cpns ? \Carbon\Carbon::parse($employee->tanggal_cpns)->format('d F Y') : '-' }}
                </td>
            </tr>
        </table>
    </div>
</div>

<div class="section-title">II. JABATAN & UNIT KERJA</div>
<table>
            <tr>
                <td class="label">Jabatan</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->jabatan?->nama ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Unit Kerja</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->unit?->nama ?? '-' }}</td>
            </tr>
            <tr>
                <td class="label">Golongan</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->golongan }}</td>
            </tr>
            <tr>
                <td class="label">TMT Jabatan</td>
                <td class="dots">:</td>
                <td class="value">
                    {{ $employee->tmt_jabatan ? \Carbon\Carbon::parse($employee->tmt_jabatan)->format('d F Y') : '-' }}
                </td>
            </tr>
            <tr>
                <td class="label">TMT Pangkat</td>
                <td class="dots">:</td>
                <td class="value">
                    {{ $employee->tmt_pangkat ? \Carbon\Carbon::parse($employee->tmt_pangkat)->format('d F Y') : '-' }}
                </td>
            </tr>
        </table>

        <div class="section-title">III. PENDIDIKAN & DIKLAT</div>
        <table>
            <tr>
                <td class="label">Pendidikan Terakhir</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->pendidikan_nama }} ({{ $employee->pendidikan_tk_ijazah }})</td>
            </tr>
            <tr>
                <td class="label">Jurusan</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->pendidikan_jurusan }}</td>
            </tr>
            <tr>
                <td class="label">Tahun Lulus</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->pendidikan_tahun_lulus }}</td>
            </tr>
            <tr>
                <td class="label">Diklat Terakhir</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->latihan_jabatan_nama ?: 'Belum ada data' }}</td>
            </tr>
        </table>

        <div class="section-title">IV. KONTAK</div>
        <table>
            <tr>
                <td class="label">Email</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->email ?: ($employee->user?->email ?: '-') }}</td>
            </tr>
            <tr>
                <td class="label">No. HP</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->no_hp ?: '-' }}</td>
            </tr>
            <tr>
                <td class="label">Telepon</td>
                <td class="dots">:</td>
                <td class="value">{{ $employee->telepon ?: '-' }}</td>
            </tr>
        </table>

        <div class="footer">
            Dicetak pada: {{ date('d/m/Y H:i:s') }}
        </div>
</body>

</html>