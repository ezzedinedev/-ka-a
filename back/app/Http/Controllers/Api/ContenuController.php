<?php

namespace App\Http\Controllers\Api;

use App\Contenus\Registre;
use App\Models\Contenu;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Str;

/**
 * Les contenus du site public : l'administration et la direction rédigent un brouillon, seule la
 * direction le publie. Les rubriques et leurs champs viennent du registre (App\Contenus\Registre) ;
 * la ligne d'une rubrique est créée à son premier enregistrement. Chaque écriture porte la version
 * lue : si quelqu'un a modifié la rubrique entre-temps, elle est refusée (409).
 */
class ContenuController
{
    public function publications(): JsonResponse
    {
        $publiees = Contenu::query()->whereNotNull('publication')->get()->filter(fn (Contenu $c) => Registre::rubrique($c->cle) !== null);

        return response()->json(['contenus' => (object) $publiees->pluck('publication', 'cle')->all()]);
    }

    public function index(Request $request): JsonResponse
    {
        Gate::authorize('rediger', Contenu::class);

        return response()->json([
            'rubriques' => Registre::tout(),
            'contenus' => (object) Contenu::all(['cle', 'version', 'brouillon', 'publication'])->keyBy('cle')->all(),
            'peut_publier' => $request->user()->can('publier', Contenu::class),
        ])->header('Cache-Control', 'private, no-store');
    }

    public function enregistrer(Request $request, string $cle): JsonResponse
    {
        Gate::authorize('rediger', Contenu::class);
        $rubrique = Registre::rubrique($cle) ?? abort(404);
        $donnees = $request->validate(['version' => ['required', 'integer', 'min:0'], ...Registre::regles($rubrique['champs'])], self::MESSAGES);

        $version = (int) $donnees['version'];
        unset($donnees['version']);
        $donnees = array_filter($donnees, fn ($valeur) => $valeur !== null && $valeur !== []);
        $donnees = Registre::completerImages($rubrique['champs'], $donnees);

        $modifies = DB::transaction(function () use ($cle, $version, $donnees) {
            Contenu::query()->insertOrIgnore(['cle' => $cle]);

            return Contenu::whereKey($cle)->where('version', $version)->update([
                'brouillon' => json_encode($donnees, JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE),
                'version' => $version + 1,
            ]);
        });

        return $this->resultat($modifies, $version);
    }

    public function publier(Request $request, string $cle): JsonResponse
    {
        Gate::authorize('publier', Contenu::class);
        Registre::rubrique($cle) ?? abort(404);
        $version = (int) $request->validate(['version' => ['required', 'integer', 'min:0']])['version'];
        $modifies = Contenu::whereKey($cle)->where('version', $version)->whereNotNull('brouillon')->update([
            'publication' => DB::raw('brouillon'),
            'brouillon' => null,
            'version' => $version + 1,
        ]);

        return $this->resultat($modifies, $version);
    }

    /** Crée un projet vide à partir de son titre ; il n'apparaît sur le site qu'une fois publié. */
    public function creerProjet(Request $request): JsonResponse
    {
        Gate::authorize('rediger', Contenu::class);
        $titre = $request->validate(['titre' => ['required', 'string', 'min:3', 'max:180']], [
            'required' => 'Donnez un titre au projet.',
            'min' => 'Le titre doit compter au moins :min caractères.',
            'max' => 'Le titre dépasse :max caractères.',
        ])['titre'];

        $base = Str::limit(Str::slug($titre), 50, '') ?: 'projet';
        $slug = $base;
        for ($n = 2; in_array($slug, Registre::PROJETS, true) || Contenu::whereKey(Registre::PREFIXE_AJOUT.$slug)->exists(); $n++) {
            $slug = $base.'-'.$n;
        }
        $cle = Registre::PREFIXE_AJOUT.$slug;
        Contenu::query()->insert(['cle' => $cle, 'version' => 1, 'brouillon' => json_encode(['titre' => trim($titre)], JSON_THROW_ON_ERROR | JSON_UNESCAPED_UNICODE)]);

        return response()->json(['cle' => $cle, 'version' => 1], 201);
    }

    /** Retire un projet ajouté, en ligne ou non : réservé à la direction. */
    public function supprimer(string $cle): JsonResponse
    {
        Gate::authorize('publier', Contenu::class);
        abort_unless(Registre::estAjout($cle) && Contenu::whereKey($cle)->delete() > 0, 404);

        return response()->json(null, 204);
    }

    private function resultat(int $modifies, int $version): JsonResponse
    {
        if ($modifies === 0) {
            return response()->json(['message' => 'La version a changé. Rechargez le contenu avant de continuer.'], 409);
        }

        return response()->json(['version' => $version + 1]);
    }

    private const MESSAGES = [
        'required' => 'Ce champ est obligatoire.',
        'string' => 'Saisissez un texte.',
        'max.string' => 'Ce texte dépasse la limite de :max caractères.',
        'max.array' => 'Pas plus de :max éléments.',
        'min.array' => 'Ajoutez au moins un élément.',
        'array' => 'Liste attendue.',
        'list' => 'Liste attendue.',
        'integer' => 'Choisissez une valeur entière.',
        'between' => 'Choisissez une vue disponible pour ce projet.',
        'email' => 'Saisissez une adresse e-mail valide.',
        'regex' => 'Saisissez un numéro au format international : chiffres et espaces, avec l’indicatif.',
    ];
}
