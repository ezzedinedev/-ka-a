<?php

use App\Http\Controllers\Api\AffectationController;
use App\Http\Controllers\Api\ChantierController;
use App\Http\Controllers\Api\DocumentChantierController;
use App\Http\Controllers\Api\ObservationController;
use App\Http\Controllers\Api\RapportChantierController;
use App\Http\Controllers\Api\VisiteController;
use Illuminate\Support\Facades\Route;

/*
 * Suivi de chantier. Toutes les routes exigent une session ; les droits sont dans ChantierPolicy.
 * « administration » : l'équipe KAÏA. « portail » : les clients et entreprises membres.
 */
Route::prefix('api/v1')
    ->middleware(['auth:sanctum', 'cache.headers:private;no_store'])
    ->where(['chantier' => '[0-9]+', 'visite' => '[0-9]+', 'document' => '[0-9]+'])
    ->group(function () {
        Route::prefix('administration/chantiers')->group(function () {
            Route::get('/', [ChantierController::class, 'index']);
            Route::post('/', [AffectationController::class, 'creer']);
            Route::get('comptes', [AffectationController::class, 'comptes']);
            Route::put('{chantier}', [ChantierController::class, 'plan']);
            Route::put('{chantier}/membres', [AffectationController::class, 'membres']);
            Route::post('{chantier}/publication', [ChantierController::class, 'publier']);
            Route::post('{chantier}/documents', [DocumentChantierController::class, 'store']);
            Route::scopeBindings()->group(function () {
                Route::post('{chantier}/visites', [VisiteController::class, 'store']);
                Route::put('{chantier}/visites/{visite}', [VisiteController::class, 'update']);
                Route::delete('{chantier}/visites/{visite}', [VisiteController::class, 'destroy']);
            });
        });

        Route::get('portail/chantiers', [ChantierController::class, 'portail']);
        Route::post('portail/chantiers/{chantier}/observations', [ObservationController::class, 'store'])
            ->middleware('throttle:20,1');
        Route::get('portail/chantiers/documents/{document}', [DocumentChantierController::class, 'telecharger'])
            ->middleware('signed:relative')
            ->name('portail.document');

        Route::get('chantiers/{chantier}/rapport', RapportChantierController::class)->name('chantiers.rapport');
    });
