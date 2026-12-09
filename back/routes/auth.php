<?php

use App\Http\Controllers\Api\CompteController;
use App\Http\Controllers\Api\MotDePasseController;
use App\Http\Controllers\Api\SessionController;
use Illuminate\Support\Facades\Route;

Route::get('session', [SessionController::class, 'consulter']);
Route::post('session', [SessionController::class, 'ouvrir'])->middleware('throttle:connexion');
Route::delete('session', [SessionController::class, 'fermer'])->middleware('auth:sanctum');
Route::post('mot-de-passe/oublie', [MotDePasseController::class, 'envoyer'])->middleware('throttle:mot-de-passe');
Route::post('mot-de-passe/reinitialiser', [MotDePasseController::class, 'reinitialiser'])->middleware('throttle:mot-de-passe');
Route::post('administration/comptes', CompteController::class)->middleware('auth:sanctum');
