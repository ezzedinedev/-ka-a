<?php

namespace App\Http\Controllers\Api;

use App\Enums\Role;
use App\Http\Requests\Chantiers\AffectationRequest;
use App\Models\Chantier;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

/** Création des chantiers et rattachement des comptes clients et entreprises. */
class AffectationController
{
    public function comptes(): JsonResponse
    {
        Gate::authorize('gerer', Chantier::class);

        return response()->json([
            'comptes' => User::query()
                ->whereIn('role', [Role::Client, Role::Entreprise])
                ->orderBy('name')
                ->get(['id', 'name', 'email', 'role']),
        ]);
    }

    public function creer(AffectationRequest $request): JsonResponse
    {
        $chantier = DB::transaction(function () use ($request): Chantier {
            $chantier = Chantier::create($request->safe()->only('nom'));
            $chantier->membres()->sync($request->rattachements());

            return $chantier;
        });

        return response()->json(['id' => $chantier->id], 201);
    }

    public function membres(AffectationRequest $request, Chantier $chantier): Response
    {
        $chantier->membres()->sync($request->rattachements());

        return response()->noContent();
    }
}
