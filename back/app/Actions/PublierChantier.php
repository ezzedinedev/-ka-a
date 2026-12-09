<?php

namespace App\Actions;

use App\Models\Chantier;
use App\Models\DocumentChantier;
use App\Models\Lot;
use App\Models\Tache;
use App\Models\Visite;
use Illuminate\Support\Facades\DB;

/**
 * Fige l'état du chantier dans une photographie lisible par ses membres. Rien de ce qui est
 * saisi ensuite n'est visible côté portail avant la publication suivante.
 */
final class PublierChantier
{
    public function __invoke(Chantier $chantier): Chantier
    {
        return DB::transaction(function () use ($chantier): Chantier {
            $chantier = Chantier::query()->lockForUpdate()->findOrFail($chantier->getKey());
            $chantier->load(['lots', 'taches', 'visites', 'documents']);
            $poids = $chantier->lots->sum('poids');

            $chantier->publication = [
                'nom' => $chantier->nom,
                'publie_le' => now()->toISOString(),
                'avancement' => $poids > 0
                    ? round($chantier->lots->sum(fn (Lot $lot) => $lot->avancement * $lot->poids) / $poids, 1)
                    : 0,
                'lots' => $chantier->lots->map(fn (Lot $lot) => $lot->only(['nom', 'poids', 'avancement']))->all(),
                'taches' => $chantier->taches->map(fn (Tache $tache) => [
                    'nom' => $tache->nom,
                    'debut' => $tache->debut?->toDateString(),
                    'fin' => $tache->fin?->toDateString(),
                    'avancement' => $tache->avancement,
                ])->all(),
                'visites' => $chantier->visites->map(fn (Visite $visite) => [
                    'date' => $visite->date->toDateString(),
                    'effectif' => $visite->effectif,
                    'compte_rendu' => $visite->compte_rendu,
                ])->all(),
                'documents' => $chantier->documents->map(fn (DocumentChantier $document) => $document->only(['id', 'nom']))->all(),
            ];
            // La date de modification garde le sens « dernier changement du suivi », pas « dernière publication ».
            $chantier->timestamps = false;
            $chantier->save();

            return $chantier;
        });
    }
}
