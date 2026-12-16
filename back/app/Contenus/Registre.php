<?php

namespace App\Contenus;

use App\Models\Contenu;
use App\Models\Media;
use Illuminate\Validation\Rule;

/**
 * Les rubriques du site public que le tableau de bord peut modifier, et la forme de chacune.
 *
 * C'est la source de vérité côté serveur : une clé absente d'ici n'existe pas (404), un champ
 * absent d'ici est ignoré, et chaque champ est vérifié selon son type. Le site garde, dans son
 * code, la valeur de départ de chaque champ ; une publication la remplace champ par champ.
 * Les projets ajoutés depuis le tableau de bord ont une clé « ajout-<slug> » et n'existent qu'en base.
 *
 * Types :
 * - ligne, texte : texte court sur une ligne, texte libre de quelques phrases ;
 * - paragraphes, liste : plusieurs textes dans l'ordre (paragraphes longs, éléments courts) ;
 * - telephone, courriel : numéro au format international, adresse e-mail ;
 * - choix : une valeur parmi `options` ;
 * - image, images : une ou plusieurs images déposées (App\Medias\Depot), chacune avec son texte
 *   de remplacement ; le serveur y ajoute lui-même dimensions et aperçu flou ;
 * - vue : numéro d'une vue du projet (le site ignore un numéro qui ne correspond à aucune vue).
 */
final class Registre
{
    public const PREFIXE_AJOUT = 'ajout-';

    /** Projets écrits dans le code du site (features/projets) : à compléter quand on en ajoute un. */
    public const PROJETS = [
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

    /** Familles de la page Projets (features/projets/projets-data, FAMILLES). */
    private const FAMILLES = [
        'equipements' => 'Équipements', 'habitat' => 'Habitat', 'culte' => 'Lieux de culte',
        'accueil' => 'Accueil et loisirs', 'interieurs' => 'Intérieurs', 'rehabilitation' => 'Réhabilitation',
    ];

    /** @var array<string, array<string, mixed>>|null */
    private static ?array $fixes = null;

    /** Toutes les rubriques, projets ajoutés compris. */
    public static function tout(): array
    {
        $rubriques = self::fixes();
        foreach (Contenu::query()->where('cle', 'like', self::PREFIXE_AJOUT.'%')->orderBy('cle')->pluck('cle') as $cle) {
            $rubriques[$cle] = self::projetAjoute();
        }

        return $rubriques;
    }

    public static function rubrique(string $cle): ?array
    {
        if (isset(self::fixes()[$cle])) {
            return self::fixes()[$cle];
        }

        return self::estAjout($cle) && Contenu::whereKey($cle)->exists() ? self::projetAjoute() : null;
    }

    public static function estAjout(string $cle): bool
    {
        return (bool) preg_match('/^'.self::PREFIXE_AJOUT.'[a-z0-9-]{2,60}$/', $cle);
    }

    /**
     * Les règles de validation d'une rubrique, champ par champ.
     *
     * @param  array<string, array<string, mixed>>  $champs
     * @return array<string, mixed>
     */
    public static function regles(array $champs): array
    {
        $regles = [];
        $image = fn (string $racine) => [
            $racine.'.fichier' => ['required', 'string', 'regex:/^[0-9a-f-]{36}\.jpg$/', 'exists:medias,fichier'],
            $racine.'.alt' => ['required', 'string', 'max:300'],
            $racine.'.nom' => ['nullable', 'string', 'max:80'],
        ];
        foreach ($champs as $nom => $champ) {
            $presence = ($champ['facultatif'] ?? false) ? 'nullable' : 'required';
            $max = $champ['max'] ?? 0;
            switch ($champ['type']) {
                case 'paragraphes':
                case 'liste':
                    $regles[$nom] = [$presence, 'array', 'list', 'min:1', 'max:'.$champ['nombre']];
                    $regles[$nom.'.*'] = ['required', 'string', 'max:'.$max];
                    break;
                case 'images':
                    $regles[$nom] = [$presence, 'array', 'list', 'min:1', 'max:'.$champ['nombre']];
                    $regles[$nom.'.*'] = ['array'];
                    $regles += $image($nom.'.*');
                    break;
                case 'image':
                    $regles[$nom] = [$presence, 'array'];
                    foreach ($image($nom) as $cle => $r) {
                        $regles[$cle] = ['required_with:'.$nom, ...array_slice($r, 1)];
                    }
                    break;
                case 'choix':
                    $regles[$nom] = [$presence, 'string', Rule::in(array_keys($champ['options']))];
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

    /**
     * Remplace chaque image envoyée par la référence enregistrée côté serveur (fichier, dimensions,
     * aperçu flou), en gardant le texte de remplacement et le nom : rien de ce que décrit le
     * navigateur sur l'image elle-même n'est cru.
     */
    public static function completerImages(array $champs, array $donnees): array
    {
        $fichiers = [];
        foreach ($champs as $nom => $champ) {
            if (! isset($donnees[$nom])) {
                continue;
            }
            if ($champ['type'] === 'image') {
                $fichiers[] = $donnees[$nom]['fichier'];
            } elseif ($champ['type'] === 'images') {
                array_push($fichiers, ...array_column($donnees[$nom], 'fichier'));
            }
        }
        if ($fichiers === []) {
            return $donnees;
        }
        $medias = Media::whereIn('fichier', array_unique($fichiers))->get()->keyBy('fichier');
        $completer = fn (array $image) => array_filter([
            ...$medias[$image['fichier']]->reference(),
            'alt' => $image['alt'],
            'nom' => $image['nom'] ?? null,
        ], fn ($v) => $v !== null && $v !== '');
        foreach ($champs as $nom => $champ) {
            if (! isset($donnees[$nom])) {
                continue;
            }
            if ($champ['type'] === 'image') {
                $donnees[$nom] = $completer($donnees[$nom]);
            } elseif ($champ['type'] === 'images') {
                $donnees[$nom] = array_map($completer, $donnees[$nom]);
            }
        }

        return $donnees;
    }

    private static function fixes(): array
    {
        return self::$fixes ??= self::construire();
    }

    /** Un projet créé depuis le tableau de bord : tout se renseigne, photos comprises. */
    private static function projetAjoute(): array
    {
        return [
            'section' => 'Projets ajoutés',
            'libelle' => 'Projet ajouté',
            'ajout' => true,
            'champs' => [
                'titre' => self::ligne('Titre', 180),
                'categorie' => self::ligne('Catégorie', 80, 'Par exemple : Villa, Équipement sportif, Réhabilitation.'),
                'famille' => ['type' => 'choix', 'libelle' => 'Famille', 'aide' => 'Le filtre de la page Projets où il apparaît.', 'options' => self::FAMILLES],
                'etat' => ['type' => 'choix', 'libelle' => 'État', 'options' => ['Réalisé' => 'Réalisé', 'En chantier' => 'En chantier', 'En études' => 'En études', 'Proposition' => 'Proposition']],
                'nature' => ['type' => 'choix', 'libelle' => 'Les images sont', 'aide' => 'Les images de synthèse portent la mention « Image de synthèse » sur le site.', 'options' => ['photos' => 'Des photos', 'synthese' => 'Des images de synthèse']],
                'pays' => ['type' => 'choix', 'libelle' => 'Pays', 'options' => ['Côte d’Ivoire' => 'Côte d’Ivoire', 'Burkina Faso' => 'Burkina Faso', 'Autre pays' => 'Autre pays']],
                'lieu' => self::ligne('Lieu', 120, 'Ville et quartier, par exemple : Cocody, Abidjan.'),
                'texte' => self::texte('Description', 1200),
                'recit' => ['type' => 'paragraphes', 'libelle' => 'Récit du projet', 'aide' => 'Un paragraphe par bloc.', 'nombre' => 8, 'max' => 1500, 'facultatif' => true],
                'vues' => ['type' => 'images', 'libelle' => 'Images', 'aide' => 'La première sert de couverture si vous n’en choisissez pas une autre.', 'nombre' => 40],
                'couverture' => ['type' => 'vue', 'libelle' => 'Vue de couverture', 'max' => 39, 'facultatif' => true],
            ],
        ];
    }

    private static function construire(): array
    {
        $titre = self::ligne('Titre', 180);
        $imageFacultative = fn (string $libelle, string $aide) => ['type' => 'image', 'libelle' => $libelle, 'aide' => $aide, 'facultatif' => true];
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
            'page-accueil' => [
                'section' => 'Titres et chapeaux',
                'libelle' => 'Accueil',
                'champs' => [
                    'manifeste' => self::texte('Phrase du manifeste', 300, 'Les mots précédés d’un astérisque (*) s’écrivent en bleu.'),
                    'expertisesChapeau' => self::texte('Chapeau des expertises', 300),
                    'demarcheChapeau' => self::texte('Chapeau de la démarche', 300),
                ],
            ],
            'page-agence' => [
                'section' => 'Titres et chapeaux',
                'libelle' => 'L’agence',
                'champs' => [
                    'titre' => self::ligne('Titre de la page', 160, 'Les noms des deux pays s’écrivent en bleu.'),
                    'photo' => $imageFacultative('Photo d’ouverture', 'Au moins 2 000 px de large : elle occupe tout l’écran.'),
                    'histoireTitre' => self::ligne('Titre de l’histoire', 120),
                    'metiersTitre' => self::ligne('Titre des métiers', 120),
                    'metiersChapeau' => self::texte('Chapeau des métiers', 300),
                    'engagementsTitre' => self::ligne('Titre des engagements', 120),
                    'terrainTitre' => self::ligne('Titre des chantiers', 120),
                    'terrainChapeau' => self::texte('Chapeau des chantiers', 300),
                    'appel' => self::ligne('Appel final', 120),
                ],
            ],
            'page-expertises' => [
                'section' => 'Titres et chapeaux',
                'libelle' => 'Nos expertises',
                'champs' => [
                    'chapeau' => self::texte('Chapeau', 300),
                    'hesitationTitre' => self::ligne('Titre de l’encart « hésitation »', 120),
                    'hesitationTexte' => self::texte('Texte de l’encart « hésitation »', 300),
                ],
            ],
            'page-projets' => [
                'section' => 'Titres et chapeaux',
                'libelle' => 'Nos projets',
                'champs' => [
                    'chapeau' => self::texte('Chapeau', 400),
                    'tousTitre' => self::ligne('Titre du catalogue', 120),
                    'votreTitre' => self::ligne('Titre de l’appel final', 120),
                    'votreTexte' => self::texte('Texte de l’appel final', 300),
                ],
            ],
            'page-contact' => [
                'section' => 'Titres et chapeaux',
                'libelle' => 'Contact',
                'champs' => [
                    'chapeau' => self::texte('Chapeau', 300),
                    'messageTexte' => self::texte('Texte au-dessus du formulaire', 300),
                    'projetTitre' => self::ligne('Titre de l’encart « projet »', 120),
                    'projetTexte' => self::texte('Texte de l’encart « projet »', 300),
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
            'regard-epp' => [
                'section' => 'L’agence',
                'libelle' => 'Le regard de l’architecte sur l’EPP d’Abia Koumassi',
                'champs' => [
                    'texte' => self::texte('Commentaire du PDG', 2500, 'Insérez uniquement les propos validés par le PDG sur cette rénovation.'),
                ],
            ],
            'directeur' => [
                'section' => 'L’agence',
                'libelle' => 'Le mot du PDG',
                'champs' => [
                    'nomComplet' => self::ligne('Nom complet', 120),
                    'fonction' => self::ligne('Fonction', 120),
                    'ordre' => self::ligne('Ordre professionnel', 160),
                    'portrait' => $imageFacultative('Portrait', 'Photo verticale de préférence.'),
                    'mot' => ['type' => 'paragraphes', 'libelle' => 'Le mot', 'aide' => 'Un paragraphe par bloc.', 'nombre' => 8, 'max' => 1500],
                    'domaines' => ['type' => 'liste', 'libelle' => 'Domaines', 'nombre' => 8, 'max' => 80],
                    'courriel' => ['type' => 'courriel', 'libelle' => 'Adresse e-mail', 'max' => 180],
                    'telephones' => ['type' => 'liste', 'libelle' => 'Téléphones', 'aide' => 'Au format international.', 'nombre' => 4, 'max' => 24],
                ],
            ],
        ];
        for ($i = 1; $i <= 3; $i++) {
            $rubriques['histoire-'.$i] = ['section' => 'L’agence', 'libelle' => 'Notre histoire, chapitre '.$i, 'champs' => [
                'titre' => $titre, 'texte' => self::texte('Texte', 1200), 'image' => $imageFacultative('Image', 'Remplace l’image du chapitre.'),
            ]];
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
                    'image' => $imageFacultative('Photo', 'Remplace la photo du métier, partout sur le site.'),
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
                    'couverture' => ['type' => 'vue', 'libelle' => 'Vue de couverture', 'max' => 79],
                    'recit' => ['type' => 'paragraphes', 'libelle' => 'Récit du projet', 'aide' => 'Un paragraphe par bloc.', 'nombre' => 8, 'max' => 1500, 'facultatif' => true],
                    'ajouts' => ['type' => 'images', 'libelle' => 'Images ajoutées', 'aide' => 'Elles s’ajoutent, dans cet ordre, après les vues déjà en ligne.', 'nombre' => 40, 'facultatif' => true],
                ],
            ];
        }

        return $rubriques;
    }

    private static function ligne(string $libelle, int $max, ?string $aide = null): array
    {
        return array_filter(['type' => 'ligne', 'libelle' => $libelle, 'max' => $max, 'aide' => $aide], fn ($v) => $v !== null);
    }

    private static function texte(string $libelle, int $max, ?string $aide = null): array
    {
        return array_filter(['type' => 'texte', 'libelle' => $libelle, 'max' => $max, 'aide' => $aide], fn ($v) => $v !== null);
    }
}
