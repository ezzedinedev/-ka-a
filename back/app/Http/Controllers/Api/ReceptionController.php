<?php

namespace App\Http\Controllers\Api;

use App\Enums\Avancement;
use App\Http\Controllers\Controller;
use App\Models\Demande;
use App\Models\DemandePiece;
use App\Models\Message;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\StreamedResponse;

final class ReceptionController extends Controller
{
    /** @return class-string<Demande>|class-string<Message> */
    private function modele(string $collection): string
    {
        return $collection === 'messages' ? Message::class : Demande::class;
    }

    public function index(Request $requete, string $collection): JsonResponse
    {
        $modele = $this->modele($collection);
        Gate::authorize('consulter', $modele);
        $filtres = $requete->validate([
            'statut' => ['sometimes', 'in:nouveau,traite'],
            'page' => ['sometimes', 'integer', 'between:1,1000000'],
        ], [
            'statut.in' => 'Choisissez un statut proposé.',
            'page.integer' => 'Le numéro de page doit être entier.',
            'page.between' => 'Le numéro de page est invalide.',
        ]);
        $sujet = $collection === 'messages' ? 'objet' : 'prestation';
        $elements = $modele::select(['id', 'reference', 'nom', 'statut', 'created_at', $sujet])
            ->when(isset($filtres['statut']), fn ($requete) => $requete->where('statut', $filtres['statut']))
            ->orderByDesc('created_at')->orderByDesc('id')->paginate(20);

        return response()->json([
            'elements' => $elements->getCollection()->map($this->resume(...)),
            'total' => $elements->total(),
            'derniere_page' => $elements->lastPage(),
        ]);
    }

    private function resume(Demande|Message $element): array
    {
        return [
            'id' => $element->id,
            'reference' => $element->reference,
            'nom' => $element->nom,
            'statut' => $element->statut,
            'recu_le' => $element->created_at->toISOString(),
            'sujet' => $element instanceof Message ? $element->objet->libelle() : $element->prestation->libelle(),
        ];
    }

    public function lire(string $collection, int $id): JsonResponse
    {
        $modele = $this->modele($collection);
        Gate::authorize('consulter', $modele);
        $element = $modele::findOrFail($id);
        $detail = $this->resume($element) + [
            'email' => $element->email,
            'telephone' => $element->telephone,
            'texte' => $element instanceof Message ? $element->message : $element->description,
            'precisions' => [],
            'pieces' => [],
        ];
        if ($element instanceof Demande) {
            $detail['precisions'] = array_filter([
                'Profil' => $element->profil->libelle(),
                'Organisation' => $element->organisation,
                'Type de projet' => $element->type_projet?->libelle(),
                'Pays' => $element->pays->libelle(),
                'Ville' => $element->ville,
                'Surface' => $element->surface === null ? null : number_format($element->surface, 0, ',', ' ').' m²',
                'Délai' => $element->delai?->libelle(),
                'Avancement' => implode(', ', array_map(fn ($valeur) => Avancement::from($valeur)->libelle(), $element->avancement ?? [])),
                'Contact souhaité' => $element->contact_prefere?->libelle(),
                'Créneau' => $element->creneau?->libelle(),
            ], fn ($valeur) => $valeur !== null && $valeur !== '');
            $detail['pieces'] = $element->pieces()->orderBy('id')->get()->map(fn ($piece) => [
                'nom' => $piece->nom_origine,
                'lien' => URL::temporarySignedRoute('reception.piece', now()->addMinutes(15), ['piece' => $piece->id], absolute: false),
            ]);
        }

        return response()->json($detail);
    }

    public function traiter(string $collection, int $id): JsonResponse
    {
        $modele = $this->modele($collection);
        Gate::authorize('traiter', $modele);
        $element = $modele::findOrFail($id);
        $modele::whereKey($element->id)->where('statut', 'nouveau')->update(['statut' => 'traite']);

        return response()->json(['statut' => $element->refresh()->statut]);
    }

    public function telecharger(int $piece): StreamedResponse
    {
        Gate::authorize('consulter', Demande::class);
        $document = DemandePiece::findOrFail($piece);

        return Storage::disk('local')->download($document->chemin, $document->nom_origine);
    }
}
