<?php

namespace App\Http\Requests;

use App\Enums\Avancement;
use App\Enums\ContactPrefere;
use App\Enums\Creneau;
use App\Enums\Delai;
use App\Enums\Pays;
use App\Enums\Prestation;
use App\Enums\Profil;
use App\Enums\TypeProjet;
use App\Rules\NumeroTelephone;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

/**
 * Demande de prestation. Les règles reprennent celles du formulaire
 * (front/src/features/demande/formulaire.tsx) : le navigateur aide, l'API décide.
 * Les messages d'erreur sont ceux que le formulaire affiche, sous le nom de champ qu'il envoie.
 */
class StoreDemandeRequest extends FormRequest
{
    public const DESCRIPTION_MIN = 20;

    public const DESCRIPTION_MAX = 3000;

    public const PIECES_MAX = 5;

    public const PIECE_KO = 10 * 1024;

    public const PIECE_TYPES = ['pdf', 'jpg', 'jpeg', 'png', 'webp'];

    public function authorize(): bool
    {
        return true; // formulaire public
    }

    /** @return array<string, mixed> */
    public function rules(): array
    {
        return [
            'profil' => ['required', Rule::enum(Profil::class)],
            'prestation' => ['required', Rule::enum(Prestation::class)],
            'type_projet' => ['nullable', Rule::enum(TypeProjet::class)],
            'pays' => ['required', Rule::enum(Pays::class)],
            'ville' => ['nullable', 'string', 'max:120'],
            'surface' => ['nullable', 'integer', 'min:1', 'max:4000000000'],
            'delai' => ['nullable', Rule::enum(Delai::class)],
            'budget' => ['nullable', 'integer', 'min:1', 'max:999999999999999'],
            'avancement' => ['nullable', 'array', 'max:'.count(Avancement::cases())],
            'avancement.*' => ['distinct', Rule::enum(Avancement::class)],
            'description' => ['required', 'string', 'min:'.self::DESCRIPTION_MIN, 'max:'.self::DESCRIPTION_MAX],

            'nom' => ['required', 'string', 'min:2', 'max:120'],
            'organisation' => ['nullable', 'string', 'max:160'],
            'telephone' => ['required', 'string', 'max:24', new NumeroTelephone],
            'email' => ['required', 'string', 'max:190', 'email:rfc'],
            'contact_prefere' => ['nullable', Rule::enum(ContactPrefere::class)],
            'creneau' => ['nullable', Rule::enum(Creneau::class)],
            'accord' => ['accepted'],

            'pieces' => ['nullable', 'array', 'max:'.self::PIECES_MAX],
            'pieces.*' => [
                'file',
                'max:'.self::PIECE_KO,
                'mimes:'.implode(',', self::PIECE_TYPES),
                'extensions:'.implode(',', self::PIECE_TYPES),
            ],
        ];
    }

    /** @return array<string, string> */
    public function messages(): array
    {
        $min = self::DESCRIPTION_MIN;
        $max = self::DESCRIPTION_MAX;

        return [
            'profil.*' => 'Dites-nous qui vous êtes.',
            'prestation.*' => 'Choisissez la prestation souhaitée.',
            'type_projet.*' => 'Choisissez un type de projet dans la liste.',
            'pays.*' => 'Indiquez le pays du projet.',
            'ville.*' => 'Le nom de la ville est trop long.',
            'surface.*' => 'Indiquez la surface en mètres carrés, en chiffres.',
            'delai.*' => 'Choisissez un délai dans la liste.',
            'budget.*' => 'Indiquez le budget en francs CFA, en chiffres.',
            'avancement.*' => 'Choisissez l’avancement dans la liste.',
            'description.required' => "Décrivez votre besoin en quelques phrases ({$min} caractères au moins).",
            'description.min' => "Décrivez votre besoin en quelques phrases ({$min} caractères au moins).",
            'description.max' => "Votre description dépasse {$max} caractères : raccourcissez-la, ou joignez un document.",
            'description.*' => 'Décrivez votre besoin en quelques phrases.',
            'nom.*' => 'Indiquez votre nom.',
            'organisation.*' => 'Le nom de l’organisation est trop long.',
            'telephone.required' => 'Indiquez le numéro complet, en commençant par l’indicatif (+…).',
            'telephone.string' => 'Indiquez le numéro complet, en commençant par l’indicatif (+…).',
            'telephone.max' => 'Indiquez le numéro complet, en commençant par l’indicatif (+…).',
            'email.*' => 'Indiquez une adresse e-mail valide.',
            'contact_prefere.*' => 'Choisissez un moyen de contact dans la liste.',
            'creneau.*' => 'Choisissez un moment dans la liste.',
            'accord.*' => 'Votre accord est nécessaire pour que KAÏA puisse vous répondre.',
            'pieces.array' => 'Les documents n’ont pas été reçus correctement.',
            'pieces.max' => 'Cinq documents au plus.',
            'pieces.*.file' => 'Un document n’a pas été reçu correctement.',
            'pieces.*.uploaded' => 'Un document n’a pas pu être reçu : il pèse peut-être trop lourd.',
            'pieces.*.max' => 'Chaque document doit peser 10 Mo au plus.',
            'pieces.*.mimes' => 'Seuls les fichiers PDF, JPG, PNG et WebP sont acceptés.',
            'pieces.*.extensions' => 'Seuls les fichiers PDF, JPG, PNG et WebP sont acceptés.',
        ];
    }
}
