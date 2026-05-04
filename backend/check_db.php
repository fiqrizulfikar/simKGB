<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\Employee;
use App\Models\Unit;
use App\Models\Jabatan;

echo "Total Employees: " . Employee::count() . "\n";
echo "Total Units: " . Unit::count() . "\n";
echo "Total Jabatans: " . Jabatan::count() . "\n";
?>