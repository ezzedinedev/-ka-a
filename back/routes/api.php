<?php

use App\Http\Controllers\Api\ContenuController;
use App\Http\Controllers\Api\DemandeController;
use App\Http\Controllers\Api\MediaController;
use App\Http\Controllers\Api\MessageController;
use App\Http\Middleware\PotDeMiel;
use Illuminate\Support\Facades\Route;

Route::get('v1/contenus', [ContenuController::class, 'publications']);
Route::get('v1/medias/{fichier}', [MediaController::class, 'afficher'])->where('fichier', '[0-9a-f-]{36}\.jpg');

/*
 * API du site public KAÏA. Préfixe /api ajouté par bootstrap/app.php.
 * Le frein (throttle) passe avant le pot de miel : un robot insistant est freiné lui aussi.
 */
Route::prefix('v1')->middleware('throttle:formulaires')->group(function () {
    Route::post('demandes', DemandeController::class)->middleware(PotDeMiel::class.':D')->name('demandes.store');
    Route::post('messages', MessageController::class)->middleware(PotDeMiel::class.':M')->name('messages.store');
});
