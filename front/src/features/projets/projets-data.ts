import { FADA, VUES, type Vue } from "@/features/accueil/projets-data";
import villasFacade from "../../../public/projets/villas-jumelees/facade.jpg";
import villasTroisQuarts from "../../../public/projets/villas-jumelees/trois-quarts.jpg";
import villasAngle from "../../../public/projets/villas-jumelees/angle.jpg";
import atrium from "../../../public/projets/atrium/atrium.jpg";
import terrasse from "../../../public/projets/terrasse-pergola/terrasse.jpg";
import { PROJETS_ETUDES } from "./projets-etudes";

export type { Vue };

/** Les familles du filtre de « Nos projets », dans l'ordre d'affichage. */
export const FAMILLES = [
  { id: "equipements", nom: "Équipements" },
  { id: "habitat", nom: "Habitat" },
  { id: "culte", nom: "Lieux de culte" },
  { id: "accueil", nom: "Accueil et loisirs" },
  { id: "interieurs", nom: "Intérieurs" },
  { id: "rehabilitation", nom: "Réhabilitation" },
] as const;
export type Famille = (typeof FAMILLES)[number]["id"];

/** Un temps de la visite : son nom et l'indice de la première vue qui en fait partie. */
export type Chapitre = { titre: string; debut: number };

export type Projet = {
  slug: string;
  titre: string;
  /** Ce que montrent les images, ou ce qu'en disent les documents de KAÏA. Rien d'autre. */
  description: string;
  /**
   * Le parti du projet, en quelques paragraphes : une lecture d'architecte de ce que montrent les
   * vues et de ce que disent les documents. Ni chiffre, ni client, ni matériau qui ne s'y voie.
   */
  recit?: readonly string[];
  /** Nature du projet, lisible sur les images ou dans les documents. */
  categorie: string;
  /** Famille du filtre de « Nos projets ». */
  famille: Famille;
  /** Seulement des faits écrits dans un document de KAÏA (ici, les planches APS). */
  fiche: readonly { terme: string; valeur: string }[];
  vues: readonly Vue[];
  /** La vue de couverture (premier écran de la fiche, vedette de la page d'ensemble). */
  couverture: number;
  chapitres?: readonly Chapitre[];
  /** Prestations de KAÏA que les documents rattachent au projet (slugs de expertises-data). */
  expertises?: readonly string[];
  /** Phase, quand elle est connue. */
  etat?: string;
  pays?: string;
  /** Pour les données structurées : le lieu et les concepteurs, tels qu'écrits dans la fiche. */
  lieu?: string;
  concepteurs?: readonly string[];
  /**
   * Une fiche détaillée n'existe que pour un projet dont KAÏA a fourni la fiche (lieu, phase,
   * maître d'ouvrage). Les autres restent sur la page d'ensemble, sans lien.
   */
  aUneFiche: boolean;
  /** Vraies photos (un chantier livré) plutôt que des images de synthèse. */
  photos?: boolean;
  /** Paires avant / après (indices dans vues), telles que les rapports de chantier les associent. */
  paires?: readonly { titre: string; avant: number; apres: number }[];
  /**
   * Le film du chantier, servi depuis public/videos. `fichier` : le film entier (MP4 H.264, lecture
   * progressive) ; `extrait` : une boucle muette de quelques secondes pour le cadre ; `duree` en
   * secondes ; `affiche` : l'indice de la vue montrée avant la lecture. La section ne paraît que si
   * le fichier du film est bien présent.
   */
  film?: { fichier: string; extrait?: string; duree: number; affiche: number };
};

/*
 * Les projets montrés sur le site. Le cahier des charges interdit tout contenu non vérifié :
 * - l'aérogare de Fada N'Gourma a sa fiche (planches APS, version 5 du 24/08/2026) ; droits de
 *   diffusion à confirmer avec la SAFA et Ateliers 3 Architectes avant la mise en ligne ;
 * - les études du dossier « Projets » sont dans projets-etudes.ts (leurs règles y sont écrites) ;
 * - les trois dernières viennent des rendus reçus le 05/12/2026 (docs/photos-recues-2026-12-05),
 *   sans nom, lieu, année ni client : leurs titres sont descriptifs et provisoires, à remplacer
 *   par ceux de KAÏA, et elles n'ont pas de fiche tant que ces informations manquent.
 * Toutes les images sont des images de synthèse.
 */
export const PROJETS: readonly Projet[] = [
  {
    slug: FADA.slug,
    titre: FADA.titre,
    description: FADA.description,
    categorie: "Équipement aéroportuaire",
    famille: "equipements",
    fiche: FADA.fiche,
    vues: VUES,
    couverture: 5,
    chapitres: [
      { titre: "Côté ville", debut: 0 },
      { titre: "Vu du ciel", debut: 4 },
      { titre: "Côté piste", debut: 6 },
    ],
    expertises: ["architecture"],
    etat: "En études",
    pays: "Burkina Faso",
    lieu: "Fada N’Gourma, Burkina Faso",
    concepteurs: ["Ateliers 3 Architectes", "KAÏA"],
    aUneFiche: true,
  },
  ...PROJETS_ETUDES,
  {
    slug: "villas-contemporaines",
    titre: "Deux villas contemporaines",
    description: "Deux maisons à étage sur une même rue : volumes ocre et beige, dalles débordantes, brise-soleil ajourés.",
    categorie: "Habitat",
    famille: "habitat",
    fiche: [],
    vues: [
      {
        nom: "Les deux façades sur rue",
        image: villasFacade,
        alt: "Image de synthèse : deux villas contemporaines côte à côte sur une rue, façades ocre et beige, brise-soleil ajourés.",
      },
      {
        nom: "Vue de trois quarts",
        image: villasTroisQuarts,
        alt: "Image de synthèse : les deux villas vues de trois quarts, balcon vitré et plantes retombantes au-dessus de l’entrée.",
      },
      {
        nom: "L’angle de la rue",
        image: villasAngle,
        alt: "Image de synthèse : villa contemporaine aux façades ocre et beige, brise-soleil ajourés et palmiers.",
      },
    ],
    couverture: 0,
    aUneFiche: false,
  },
  {
    slug: "atrium-sous-verriere",
    titre: "Un atrium sous verrière",
    description: "Un grand hall sur plusieurs niveaux, ouvert sous une verrière, autour d’une colonne d’eau et de jardinières.",
    categorie: "Intérieur",
    famille: "interieurs",
    fiche: [],
    vues: [
      {
        nom: "Le hall",
        image: atrium,
        alt: "Image de synthèse : un atrium sur plusieurs niveaux de galeries courbes, sous une verrière, avec une colonne d’eau au centre.",
      },
    ],
    couverture: 0,
    aUneFiche: false,
  },
  {
    slug: "terrasse-sous-pergola",
    titre: "Une terrasse sous pergola",
    description: "Un bar extérieur posé sur un plancher en bois, abrité par une pergola à lames, au milieu de la végétation.",
    categorie: "Aménagement extérieur",
    famille: "accueil",
    fiche: [],
    vues: [
      {
        nom: "Le bar sous la pergola",
        image: terrasse,
        alt: "Image de synthèse : un bar extérieur sur un plancher en bois, sous une pergola à lames, entouré de palmiers.",
      },
    ],
    couverture: 0,
    aUneFiche: false,
  },
];

export const AVEC_FICHE = PROJETS.filter((p) => p.aUneFiche);

export function trouverProjet(slug: string) {
  return AVEC_FICHE.find((p) => p.slug === slug);
}
