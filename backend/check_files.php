<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

foreach (App\Models\PromotionHistory::whereNotNull('file_sk')->get() as $h) {
    echo $h->id . ': ' . $h->file_sk . ' (NIP: ' . $h->employee->nip . ")\n";
}
