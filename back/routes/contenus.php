<?php

use App\Http\Controllers\Api\ContenuController;
use Illuminate\Support\Facades\Route;

Route::prefix('api/v1/administration/contenus')->middleware('auth:sanctum')->controller(ContenuController::class)->group(function () {
    Route::get('/', 'index');
    Route::put('/{cle}', 'enregistrer')->where('cle', '[a-z0-9-]+');
    Route::post('/{cle}/publication', 'publier')->where('cle', '[a-z0-9-]+');
});
