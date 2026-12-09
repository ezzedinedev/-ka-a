<?php

namespace App\Http\Controllers\Api;

use App\Actions\PublierChantier;
use App\Http\Requests\Chantiers\EnregistrerPlanRequest;
use App\Models\Chantier;
use App\Models\DocumentChantier;
use App\Models\Lot;
use App\Models\Observation;
use App\Models\Tache;
use App\Models\Visite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ChantierController
{
    /** Vue de l'équipe KAÏA : le suivi de travail complet de chaque chantier. */
    public function index(): JsonResponse
    {
        Gate::authorize('gerer', Chantier::class);

        $chantiers = Chantier::query()
            ->with(['lots', 'taches', 'visites', 'documents', 'observations.auteur:id,name', 'membres:id'])
            ->orderBy('nom')
            ->get();

        return response()->json(['chantiers' => $chantiers->map(fn (Chantier $chantier) => [
            'id' => $chantier->id,
            'nom' => $chantier->nom,
            'modifie_le' => $chantier->updated_at->toISOString(),
            'changements_non_publies' => $chantier->aDesChangementsNonPublies(),
            'publication' => $chantier->publicationAvecLiens(),
            'membres' => $chantier->membres->modelKeys(),
            'lots' => $chantier->lots->map(fn (Lot $lot) => $lot->only(['id', 'nom', 'poids', 'avancement'])),
            'taches' => $chantier->taches->map(fn (Tache $tache) => [
                'id' => $tache->id,
                'nom' => $tache->nom,
                'debut' => $tache->debut?->toDateString(),
                'fin' => $tache->fin?->toDateString(),
                'avancement' => $tache->avancement,
            ]),
            'visites' => $chantier->visites->map(fn (Visite $visite) => VisiteController::presenter($visite)),
            'documents' => $chantier->documents->map(fn (DocumentChantier $document) => DocumentChantierController::presenter($document)),
            'observations' => $chantier->observations->map(fn (Observation $observation) => [
                'id' => $observation->id,
                'texte' => $observation->texte,
                'auteur' => $observation->auteur?->name,
                'date' => $observation->created_at->toISOString(),
            ]),
        ])]);
    }

    /** Vue d'un client ou d'une entreprise : uniquement la dernière publication de ses chantiers. */
    public function portail(Request $request): JsonResponse
    {
        Gate::authorize('suivre', Chantier::class);
        $user = $request->user();

        $chantiers = $user->chantiers()
            ->wherePivot('role', $user->role->value)
            ->with(['observations' => fn ($requete) => $requete->where('user_id', $user->id)])
            ->orderBy('nom')
            ->get();

        return response()->json(['chantiers' => $chantiers->map(fn (Chantier $chantier) => [
            'id' => $chantier->id,
            'nom' => $chantier->publication['nom'] ?? $chantier->nom,
            'publication' => $chantier->publicationAvecLiens(),
            'mes_observations' => $chantier->observations->map(fn (Observation $observation) => [
                'id' => $observation->id,
                'texte' => $observation->texte,
                'date' => $observation->created_at->toISOString(),
            ]),
        ])]);
    }

    /** Remplace les lots et/ou les tâches envoyés ; les visites et documents ne sont pas touchés. */
    public function plan(EnregistrerPlanRequest $request, Chantier $chantier): JsonResponse
    {
        DB::transaction(function () use ($request, $chantier): void {
            Chantier::query()->lockForUpdate()->findOrFail($chantier->id);
            foreach (['lots', 'taches'] as $relation) {
                if ($request->has($relation)) {
                    $chantier->{$relation}()->delete();
                    $chantier->{$relation}()->createMany($request->validated($relation));
                }
            }
            $chantier->touch();
        });

        return response()->json(['message' => 'Le plan du chantier est enregistré.']);
    }

    public function publier(Chantier $chantier, PublierChantier $publier): JsonResponse
    {
        Gate::authorize('publier', Chantier::class);

        return response()->json(['publication' => $publier($chantier)->publicationAvecLiens()]);
    }
}
