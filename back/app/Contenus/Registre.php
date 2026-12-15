<?php

namespace App\Contenus;

/**
 * Les rubriques du site public que le tableau de bord peut modifier, et la forme de chacune.
 *
 * C'est la source de vérité côté serveur : une clé absente d'ici n'existe pas (404), un champ
 * absent d'ici est ignoré, et chaque champ est vérifié selon son type. Le site garde, dans son
 * code, la valeur de départ de chaque champ ; une publication la remplace champ par champ.
 *
 * Types :
 * - ligne : texte court sur une ligne ;
 * - texte : texte libre de quelques phrases ;
 * - paragraphes / liste : plusieurs textes, dans l'ordre (paragraphes longs, éléments courts) ;
 * - telephone : numéro au format international, chiffres et espaces ;
 * - courriel : adresse e-mail ;
 * - vue : numéro d'une vue du projet (le site ignore un numéro qui ne correspond à aucune vue).
 */
final class Registre
{
    /** Projets du site (features/projets) : à compléter quand un projet est ajouté au code. */
    private const PROJETS = [
        'aerogare-fada-ngourma', 'appartement-niches-en-arc', 'atrium-sous-verriere', 'centre-basket-ouagadougou',
        'chefferie-abia-koumassi', 'complexe-residentiel-ahoue', 'eglise-vision-apostolique', 'epp-abia-koumassi',
        'hotel-akwaba', 'immeuble-r2', 'interieur-maison', 'residence-ambassade', 'restaurant-plein-air',
        'temple-vase-d-honneur', 'terrasse-sous-pergola', 'ursa', 'villa-brun-et-taupe', 'villa-piscine',
        'villa-rouge-et-sable', 'villa-trois-niveaux', 'villas-contemporaines',
    ];

    /** Les huit métiers (features/accueil/expertises-data). */
    private const EXPERTISES = [
        'architecture', 'etude-genie-civil', 'management-projets-construction', 'urbanisme-amenagement-territorial',
        'gestion-patrimoine', 'recherche-innovation-developpement', 'solutions-digitales', 'formation-expertise-conseil',
    ];

    /** @var array<string, array{section: string, libelle: string, champs: array<string, array<string, mixed>>}>|null */
    private static ?array $rubriques = null;

    /** @return array<string, array{section: string, libelle: string, champs: array<string, array<string, mixed>>}> */
    public static function tout(): array
    {
        return self::$rubriques ??= self::construire();
    }

    /** @return array{section: string, libelle: string, champs: array<string, array<string, mixed>>}|null */
    public static function rubrique(string $cle): ?array
    {
        return self::tout()[$cle] ?? null;
    }

    /**
     * Les règles de validation d'une rubrique, champ par champ.
     *
     * @param  array<string, array<string, mixed>>  $champs
     * @return array<string, list<string>>
     */
    public static function regles(array $champs): array
    {
        $regles = [];
        foreach ($champs as $nom => $champ) {
            $presence = ($champ['facultatif'] ?? false) ? 'nullable' : 'required';
            $max = $champ['max'];
            switch ($champ['type']) {
                case 'paragraphes':
                case 'liste':
                    $regles[$nom] = [$presence, 'array', 'list', 'min:1', 'max:'.$champ['nombre']];
                    $regles[$nom.'.*'] = ['required', 'string', 'max:'.$max];
                    break;
                case 'telephone':
                    $regles[$nom] = [$presence, 'string', 'max:'.$max, 'regex:/^\+?[0-9 ]{8,20}$/'];
                    break;
                case 'courriel':
                    $regles[$nom] = [$presence, 'string', 'max:'.$max, 'email:rfc'];
                    break;
                case 'vue':
                    $regles[$nom] = [$presence, 'integer', 'between:0,'.$max];
                    break;
                default:
                    $regles[$nom] = [$presence, 'string', 'max:'.$max];
            }
        }

        return $regles;
    }

    private static function construire(): array
    {
        $titre = self::ligne('Titre', 180);
        $rubriques = [
            'coordonnees' => [
                'section' => 'Coordonnées',
                'libelle' => 'Coordonnées de l’agence',
                'champs' => [
                    'telephone' => ['type' => 'telephone', 'libelle' => 'Téléphone', 'aide' => 'Au format international, par exemple +225 07 11 93 72 17.', 'max' => 24],
                    'whatsapp' => ['type' => 'telephone', 'libelle' => 'Numéro WhatsApp', 'aide' => 'Le numéro auquel mène le bouton WhatsApp.', 'max' => 24],
                    'courriel' => ['type' => 'courriel', 'libelle' => 'Adresse e-mail', 'max' => 180],
                    'slogan' => self::ligne('Devise', 120),
                ],
            ],
            'conviction' => [
                'section' => 'L’agence',
                'libelle' => 'Notre conviction',
                'champs' => [
                    'phrase' => self::ligne('Phrase', 120, 'En très grand sur la page. Les deux derniers mots sont en bleu.'),
                    'suite' => self::texte('Phrase d’accompagnement', 400),
                ],
            ],
            'directeur' => [
                'section' => 'L’agence',
                'libelle' => 'Le mot du PDG',
                'champs' => [
                    'nomComplet' => self::ligne('Nom complet', 120),
                    'fonction' => self::ligne('Fonction', 120),
                    'ordre' => self::ligne('Ordre professionnel', 160),
                    'mot' => ['type' => 'paragraphes', 'libelle' => 'Le mot', 'aide' => 'Un paragraphe par bloc.', 'nombre' => 8, 'max' => 1500],
                    'domaines' => ['type' => 'liste', 'libelle' => 'Domaines', 'nombre' => 8, 'max' => 80],
                    'courriel' => ['type' => 'courriel', 'libelle' => 'Adresse e-mail', 'max' => 180],
                    'telephones' => ['type' => 'liste', 'libelle' => 'Téléphones', 'aide' => 'Au format international.', 'nombre' => 4, 'max' => 24],
                ],
            ],
        ];
        for ($i = 1; $i <= 3; $i++) {
            $rubriques['histoire-'.$i] = ['section' => 'L’agence', 'libelle' => 'Notre histoire, chapitre '.$i, 'champs' => ['titre' => $titre, 'texte' => self::texte('Texte', 1200)]];
        }
        for ($i = 1; $i <= 4; $i++) {
            $rubriques['engagement-'.$i] = ['section' => 'L’agence', 'libelle' => 'Engagement '.$i, 'champs' => ['titre' => $titre, 'texte' => self::texte('Texte', 600)]];
        }
        for ($i = 1; $i <= 5; $i++) {
            $rubriques['demarche-'.$i] = ['section' => 'Accueil', 'libelle' => 'Notre démarche, étape '.$i, 'champs' => ['titre' => self::ligne('Titre', 60), 'texte' => self::texte('Texte', 400)]];
        }
        foreach (self::EXPERTISES as $slug) {
            $rubriques['expertise-'.$slug] = [
                'section' => 'Nos expertises',
                'libelle' => $slug,
                'champs' => [
                    'titre' => self::ligne('Intitulé officiel', 160),
                    'court' => self::ligne('Nom court', 60, 'Le nom affiché en grand.'),
                    'description' => self::texte('Description', 600),
                    'domaines' => ['type' => 'liste', 'libelle' => 'Ce que couvre la prestation', 'nombre' => 10, 'max' => 120],
                ],
            ];
        }
        foreach (self::PROJETS as $slug) {
            $rubriques[$slug] = [
                'section' => 'Projets',
                'libelle' => $slug,
                'champs' => [
                    'titre' => $titre,
                    'texte' => self::texte('Description', 5000),
                    'couverture' => ['type' => 'vue', 'libelle' => 'Vue de couverture', 'max' => 49],
                    'recit' => ['type' => 'paragraphes', 'libelle' => 'Récit du projet', 'aide' => 'Un paragraphe par bloc.', 'nombre' => 8, 'max' => 1500, 'facultatif' => true],
                ],
            ];
        }

        return $rubriques;
    }

    private static function ligne(string $libelle, int $max, ?string $aide = null): array
    {
        return array_filter(['type' => 'ligne', 'libelle' => $libelle, 'max' => $max, 'aide' => $aide], fn ($v) => $v !== null);
    }

    private static function texte(string $libelle, int $max): array
    {
        return ['type' => 'texte', 'libelle' => $libelle, 'max' => $max];
    }
}
