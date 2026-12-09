<?php

namespace App\Http\Controllers\Api;

use App\Http\Requests\Chantiers\VisiteRequest;
use App\Models\Chantier;
use App\Models\Visite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Gate;

/** Les visites sont un journal : chacune s'ajoute, se corrige ou se retire seule. */
class VisiteController
{
    public function store(VisiteRequest $request, Chantier $chantier): JsonResponse
    {
        $visite = $chantier->visites()->create($request->validated());
        $chantier->touch();

        return response()->json(['visite' => self::presenter($visite)], 201);
    }

    public function update(VisiteRequest $request, Chantier $chantier, Visite $visite): JsonResponse
    {
        $visite->update($request->validated());
        $chantier->touch();

        return response()->json(['visite' => self::presenter($visite)]);
    }

    public function destroy(Chantier $chantier, Visite $visite): Response
    {
        Gate::authorize('gerer', Chantier::class);
        $visite->delete();
        $chantier->touch();

        return response()->noContent();
    }

    /** @return array{id: int, date: string, effectif: int, compte_rendu: string} */
    public static function presenter(Visite $visite): array
    {
        return [
            'id' => $visite->id,
            'date' => $visite->date->toDateString(),
            'effectif' => $visite->effectif,
            'compte_rendu' => $visite->compte_rendu,
        ];
    }
}
