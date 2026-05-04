<!DOCTYPE html>
<html>

<head>
    <title>Laporan Data Pegawai</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 9px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 20px;
        }

        th,
        td {
            border: 1px solid #333;
            padding: 4px 6px;
            text-align: left;
            vertical-align: top;
        }

        th {
            background-color: #f4f4f4;
            font-weight: bold;
            text-align: center;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
        }

        .header h2 {
            margin: 0;
        }

        .footer {
            position: fixed;
            bottom: -20px;
            left: 0px;
            right: 0px;
            height: 50px;
            text-align: right;
            font-size: 9px;
        }

        .text-center {
            text-align: center;
        }
    </style>
</head>

<body>
    <div class="header">
        <h2>SISTEM INFORMASI MANAJEMEN KEPEGAWAIAN (SIMPEG)</h2>
        <h3>LAPORAN DATA PEGAWAI</h3>
        <p>Tanggal Cetak: {{ date('d F Y') }}</p>
    </div>

    <table>
        <thead>
            <tr>
                <th rowspan="2">No</th>
                <th rowspan="2">Pegawai</th>
                <th rowspan="2">NIP</th>
                <th rowspan="2">Nomenklatur</th>
                <th colspan="2">Pangkat</th>
                <th colspan="2">Jabatan</th>
                <th colspan="2">Masa Kerja</th>
                <th colspan="3">Latihan Jabatan</th>
                <th colspan="4">Pendidikan</th>
                <th rowspan="2">Telepon</th>
                <th rowspan="2">HP</th>
                <th rowspan="2">Email</th>
            </tr>
            <tr>
                <th>Gol</th>
                <th>TMT</th>
                <th>Nama</th>
                <th>TMT</th>
                <th>Thn</th>
                <th>Bln</th>
                <th>Nama</th>
                <th>Thn</th>
                <th>Bln / Jam</th>
                <th>Nama</th>
                <th>Jurusan</th>
                <th>Th Lulus</th>
                <th>Tk Ijazah</th>
            </tr>
        </thead>
        <tbody>
            @foreach($employees as $index => $emp)
                <tr>
                    <td class="text-center">{{ $index + 1 }}</td>
                    <td>{{ $emp->nama }}</td>
                    <td>{{ $emp->nip }}</td>
                    <td class="text-center">{{ $emp->jabatan?->nomenklatur_jabatan ?? '-' }}</td>
                    <td class="text-center">{{ $emp->golongan }}</td>
                    <td>{{ $emp->tmt_pangkat ? \Carbon\Carbon::parse($emp->tmt_pangkat)->format('d-m-Y') : '-' }}</td>
                    <td>{{ $emp->jabatan?->nama ?? '-' }}</td>
                    <td>{{ $emp->tmt_jabatan ? \Carbon\Carbon::parse($emp->tmt_jabatan)->format('d-m-Y') : '-' }}</td>
                    <td class="text-center">{{ $emp->masa_kerja_tahun ?? '-' }}</td>
                    <td class="text-center">{{ $emp->masa_kerja_bulan ?? '-' }}</td>
                    <td>{{ $emp->latihan_jabatan_nama ?? '-' }}</td>
                    <td class="text-center">{{ $emp->latihan_jabatan_tahun ?? '-' }}</td>
                    <td class="text-center">{{ $emp->latihan_jabatan_jam ?? '-' }}</td>
                    <td>{{ $emp->pendidikan_nama ?? '-' }}</td>
                    <td>{{ $emp->pendidikan_jurusan ?? '-' }}</td>
                    <td class="text-center">{{ $emp->pendidikan_tahun_lulus ?? '-' }}</td>
                    <td>{{ $emp->pendidikan_tk_ijazah ?? '-' }}</td>
                    <td>{{ $emp->telepon ?? '-' }}</td>
                    <td>{{ $emp->no_hp ?? '-' }}</td>
                    <td>{{ $emp->email ?? '-' }}</td>
                </tr>
            @endforeach
        </tbody>
    </table>

    <div class="footer">
        Halaman <span class="pagenum"></span>
    </div>
</body>

</html>