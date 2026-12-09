<?php

namespace App\Http\Controllers\Api;

use App\Actions\Trace;
use App\Http\Requests\Chantiers\DocumentChantierRequest;
use App\Models\Chantier;
use App\Models\DocumentChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;
use Throwable;

class DocumentChantierController
{
    public function store(DocumentChantierRequest $request, Chantier $chantier): JsonResponse
    {
        $fichier = $request->file('fichier');
        $chemin = $fichier->store('chantiers/'.$chantier->id, 'local');
        abort_if($chemin === false, 500, 'Le fichier n’a pas pu être conservé.');

        try {
            $document = $chantier->documents()->create([
                'nom' => Trace::nomDeFichier($fichier->getClientOriginalName()),
                'chemin' => $chemin,
            ]);
        } catch (Throwable $exception) {
            // Pas de fichier privé orphelin si l'écriture en base échoue.
            Storage::disk('local')->delete($chemin);
            throw $exception;
        }
        $chantier->touch();

        return response()->json(self::presenter($document), 201);
    }

    public function telecharger(DocumentChantier $document): StreamedResponse
    {
        Gate::authorize('telecharger', [$document->chantier, $document]);

        return Storage::disk('local')->download($document->chemin, $document->nom, ['Cache-Control' => 'private, no-store']);
    }

    /** @return array{id: int, nom: string, lien: string, depose_le: string} */
    public static function presenter(DocumentChantier $document): array
    {
        return [
            'id' => $document->id,
            'nom' => $document->nom,
            'lien' => DocumentChantier::lien($document->id),
            'depose_le' => $document->created_at->toISOString(),
        ];
    }
}
