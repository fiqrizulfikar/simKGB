<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;

use App\Models\Employee;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $query = Employee::with(['jabatan', 'unit']);

        if ($request->search) {
            $query->where('nama', 'like', '%' . $request->search . '%')
                ->orWhere('nip', 'like', '%' . $request->search . '%');
        }

        return response()->json($query->paginate(10));
    }

    public function show(Employee $employee)
    {
        return response()->json($employee->load(['jabatan', 'unit', 'user']));
    }

    public function exportEmployeesPDF()
    {
        $employees = Employee::with(['jabatan', 'unit'])->get();
        $pdf = \Barryvdh\DomPDF\Facade\Pdf::loadView('reports.employees_pdf', compact('employees'));

        return $pdf->download('laporan-pegawai-' . date('Y-m-d') . '.pdf');
    }

    public function exportEmployeesExcel(Request $request)
    {
        return \Maatwebsite\Excel\Facades\Excel::download(
            new \App\Exports\EmployeesExport($request->all()),
            'laporan-pegawai-' . date('Y-m-d') . '.xlsx'
        );
    }

}
