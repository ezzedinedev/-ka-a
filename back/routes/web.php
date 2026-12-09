<?php

use Illuminate\Support\Facades\Route;

/* L'API ne sert pas de pages : la racine dit seulement ce qu'elle est. */
Route::get('/', fn () => response()->json(['service' => 'API du site KAÏA', 'version' => 'v1']));

require __DIR__.'/contenus.php';
require __DIR__.'/reception.php';
require __DIR__.'/chantiers.php';
