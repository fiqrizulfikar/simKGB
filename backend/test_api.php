<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$kernel = $app->make(Illuminate\Contracts\Console\Kernel::class);
$kernel->bootstrap();

use App\Models\User;
use Illuminate\Support\Facades\Auth;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\PromotionController;
use Illuminate\Http\Request;

// Mock an admin user
$user = User::where('role', 'admin')->first();
Auth::login($user);

$employeeController = app()->make(EmployeeController::class);
$stats = $employeeController->stats();
echo "EMPLOYEE STATS:\n";
print_r($stats->getData());

$promotionController = app()->make(PromotionController::class);
$promoStats = $promotionController->getStatistikKenaikan(new Request());
echo "\nPROMOTION STATS:\n";
print_r($promoStats->getData());
?>