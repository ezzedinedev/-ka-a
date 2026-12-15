<?php

use App\Http\Controllers\Api\ContenuController;
use App\Http\Controllers\Api\MediaController;
use Illuminate\Support\Facades\Route;

Route::prefix('api/v1/administration/contenus')->middleware('auth:sanctum')->controller(ContenuController::class)->group(function () {
    Route::get('/', 'index');
    Route::post('/projets', 'creerProjet');
    Route::delete('/{cle}', 'supprimer')->where('cle', 'ajout-[a-z0-9-]+');
    Route::put('/{cle}', 'enregistrer')->where('cle', '[a-z0-9-]+');
    Route::post('/{cle}/publication', 'publier')->where('cle', '[a-z0-9-]+');
});

Route::post('api/v1/administration/medias', [MediaController::class, 'deposer'])->middleware(['auth:sanctum', 'throttle:medias']);
