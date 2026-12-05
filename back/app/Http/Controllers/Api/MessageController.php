<?php

namespace App\Http\Controllers\Api;

use App\Actions\EnregistrerMessage;
use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMessageRequest;
use Illuminate\Http\JsonResponse;

/** POST /api/v1/messages : message libre de la page Contact. */
class MessageController extends Controller
{
    public function __invoke(StoreMessageRequest $request, EnregistrerMessage $enregistrer): JsonResponse
    {
        $message = $enregistrer($request->safe()->only(['objet', 'nom', 'courriel', 'telephone', 'message']), $request->ip());

        return response()->json([
            'message' => 'Votre message est bien arrivé.',
            'reference' => $message->reference,
        ], 201);
    }
}
