<!DOCTYPE html>
<html>

<head>
    <title>Notifikasi Kenaikan Gaji</title>
    <style>
        body {
            font-family: sans-serif;
            font-size: 11px;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
        }

        .info {
            margin-bottom: 20px;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        th,
        td {
            border: 1px solid #ccc;
            padding: 8px;
            text-align: left;
        }

        th {
            background-color: #f9f9f9;
            font-weight: bold;
        }

        .footer {
            position: fixed;
            bottom: 0;
            right: 0;
            font-size: 9px;
            color: #999;
        }
    </style>
</head>

<body>
    <div class="header">
        <h2 style="margin:0; color: #1e293b; text-transform: uppercase;">NOTIFIKASI KENAIKAN GAJI BERKALA</h2>
        <p style="margin:5px 0;">SISTEM INFORMASI MANAJEMEN KEPEGAWAIAN (SIMPEG)</p>
    </div>

    <div class="info">
        <table>
            <tr>
                <td style="border:none; width:100px;">Nama</td>
                <td style="border:none; width:10px;">:</td>
                <td style="border:none; font-weight:bold;">{{ $employee->nama }}</td>
            </tr>
            <tr>
                <td style="border:none;">NIP</td>
                <td style="border:none;">:</td>
                <td style="border:none;">{{ $employee->nip }}</td>
            </tr>
        </table>
    </div>

    <table>
        <thead>
            <tr>
                <th style="width:30px;">No</th>
                <th>Jenis Kenaikan</th>
                @if($employee->status_pegawai === 'PNS')
                    <th>Gol. Lama</th>
                    <th>Gol. Baru</th>
                @else
                    <th>Gaji Lama</th>
                    <th>Gaji Baru</th>
                @endif
                <th>Tanggal Berlaku</th>
                <th>Keterangan</th>
            </tr>
        </thead>
        <tbody>
            @forelse($riwayats as $index => $r)
                <tr>
                    <td>{{ $index + 1 }}</td>
                    <td>{{ $r->jenis_kenaikan }}</td>
                    @if($employee->status_pegawai === 'PNS')
                        <td>{{ $r->golongan_lama ?: '-' }}</td>
                        <td>{{ $r->golongan_baru ?: '-' }}</td>
                    @else
                        <td>{{ $r->gaji_lama ? 'Rp ' . number_format($r->gaji_lama, 0, ',', '.') : '-' }}</td>
                        <td>{{ $r->gaji_baru ? 'Rp ' . number_format($r->gaji_baru, 0, ',', '.') : '-' }}</td>
                    @endif
                    <td>{{ $r->tanggal_berlaku->format('d/m/Y') }}</td>
                    <td>{{ $r->keterangan ?: '-' }}</td>
                </tr>
            @empty
                <tr>
                    <td colspan="6" style="text-align:center; padding:20px;">Belum ada riwayat kenaikan.</td>
                </tr>
            @endforelse
        </tbody>
    </table>

    <div class="footer">
        Dicetak pada: {{ date('d/m/Y H:i:s') }}
    </div>
</body>

</html>