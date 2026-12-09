<?php

namespace App\Http\Controllers\Api;

use App\Models\Contenu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;

class ContenuController
{
    public function publications(): JsonResponse
    {
        return response()->json(['contenus' => (object) Contenu::query()->whereNotNull('publication')->get()->pluck('publication', 'cle')->all()]);
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('rediger', Contenu::class);

        return response()->json([
            'contenus' => Contenu::all(['cle', 'version', 'brouillon', 'publication'])->keyBy('cle'),
            'peut_publier' => $request->user()->can('publier', Contenu::class),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function enregistrer(Request $request, Contenu $contenu): JsonResponse
    {
        Gate::authorize('rediger', $contenu);
        $donnees = $request->validate([
            'version' => ['required', 'integer', 'min:0'],
            'titre' => ['required', 'string', 'max:180'],
            'texte' => ['required', 'string', 'max:5000'],
            'couverture' => $contenu->nombre_images > 0
                ? ['required', 'integer', 'between:0,'.($contenu->nombre_images - 1)]
                : ['prohibited'],
        ], [
            'required' => 'Ce champ est obligatoire.',
            'string' => 'Saisissez un texte.',
            'max.string' => 'Ce texte dépasse la limite de :max caractères.',
            'integer' => 'Choisissez une valeur entière.',
            'couverture.between' => 'Choisissez une vue disponible pour ce projet.',
            'prohibited' => 'Cette rubrique ne comporte pas de couverture.',
        ]);

        $version = (int) $donnees['version'];
        unset($donnees['version']);
        $modifies = Contenu::whereKey($contenu->getKey())->where('version', $version)->update([
            'brouillon' => json_encode($donnees, JSON_THROW_ON_ERROR),
            'version' => $version + 1,
        ]);

        return $this->resultat($modifies, $version);
    }

    public function publier(Request $request, Contenu $contenu): JsonResponse
    {
        Gate::authorize('publier', $contenu);
        $version = (int) $request->validate(['version' => ['required', 'integer', 'min:0']])['version'];
        $modifies = Contenu::whereKey($contenu->getKey())->where('version', $version)->whereNotNull('brouillon')->update([
            'publication' => DB::raw('brouillon'),
            'brouillon' => null,
            'version' => $version + 1,
        ]);

        return $this->resultat($modifies, $version);
    }

    private function resultat(int $modifies, int $version): JsonResponse
    {
        if ($modifies === 0) {
            return response()->json(['message' => 'La version a changé. Rechargez le contenu avant de continuer.'], 409);
        }

        return response()->json(['version' => $version + 1]);
    }
}
