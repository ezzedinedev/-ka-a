<?php

namespace App\Http\Controllers\Api;

use App\Actions\EnregistrerDemande;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDemandeRequest;
use Illuminate\Http\JsonResponse;

/** POST /api/v1/demandes : demande de prestation de la page « Parlons de votre projet ». */
class DemandeController extends Controller
{
    public function __invoke(StoreDemandeRequest $request, EnregistrerDemande $enregistrer): JsonResponse
    {
        $donnees = $request->safe()->except(['pieces', 'accord', 'site_web']);
        $demande = $enregistrer($donnees, $request->file('pieces', []), $request->ip());

        return response()->json([
            'message' => 'Votre demande est bien arrivée.',
            'reference' => $demande->reference,
        ], 201);
    }
}
