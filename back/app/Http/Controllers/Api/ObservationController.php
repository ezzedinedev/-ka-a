<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Chantiers\ObservationRequest;
use App\Models\Chantier;
use Illuminate\Http\JsonResponse;

/** Une entreprise membre signale un point à l'équipe KAÏA ; l'observation reste interne. */
class ObservationController
{
    public function store(ObservationRequest $request, Chantier $chantier): JsonResponse
    {
        $observation = $chantier->observations()->make($request->validated());
        $observation->auteur()->associate($request->user());
        $observation->save();

        return response()->json([
            'id' => $observation->id,
            'texte' => $observation->texte,
            'date' => $observation->created_at->toISOString(),
        ], 201);
    }
}
