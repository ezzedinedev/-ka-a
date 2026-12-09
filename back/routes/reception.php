<?php

use App\Http\Controllers\Api\ReceptionController;
use Illuminate\Support\Facades\Route;

Route::prefix('api/v1/administration/reception')
    ->middleware(['auth:sanctum', 'cache.headers:private;no_store'])
    ->group(function () {
        Route::get('pieces/{piece}', [ReceptionController::class, 'telecharger'])
            ->whereNumber('piece')->middleware('signed:relative')->name('reception.piece');
        Route::get('{collection}', [ReceptionController::class, 'index'])
            ->whereIn('collection', ['messages', 'demandes']);
        Route::get('{collection}/{id}', [ReceptionController::class, 'lire'])
            ->whereIn('collection', ['messages', 'demandes'])->whereNumber('id');
        Route::patch('{collection}/{id}/traiter', [ReceptionController::class, 'traiter'])
            ->whereIn('collection', ['messages', 'demandes'])->whereNumber('id');
    });
