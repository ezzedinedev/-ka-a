import { COORDONNEES } from "@/features/accueil/coordonnees";
import { ETAPES } from "@/features/accueil/demarche-data";
import { EXPERTISES } from "@/features/accueil/expertises-data";
import { CONVICTION, DIRECTEUR, ENGAGEMENTS, HISTOIRE } from "@/features/agence/agence-data";
import { PROJETS } from "@/features/projets/projets-data";

/**
 * Ce que le tableau de bord sait de chaque rubrique sans interroger l'API : son nom lisible, la page
 * publique où elle se voit, et ses valeurs d'origine (celles écrites dans le code), champ par champ.
 * La forme des champs (type, limites) vient de l'API (App\Contenus\Registre) ; les noms de champs
 * sont les mêmes des deux côtés.
 */

export type Valeur = string | number | string[];
export type Valeurs = Record<string, Valeur>;
export type Vue = { nom: string; src: string; alt: string };
export type Rubrique = { cle: string; section: string; nom: string; page: string; initial: Valeurs; vues?: Vue[] };

const liste = (valeurs: readonly string[]) => [...valeurs];

export const catalogue: Rubrique[] = [
  {
    cle: "coordonnees",
    section: "Coordonnées",
    nom: "Téléphone, e-mail, WhatsApp",
    page: "/contact",
    initial: {
      telephone: COORDONNEES.telephone.affiche,
      whatsapp: "+" + COORDONNEES.whatsapp.replace("https://wa.me/", ""),
      courriel: COORDONNEES.courriel,
      slogan: COORDONNEES.slogan,
    },
  },
  ...ETAPES.map((e, i) => ({
    cle: `demarche-${i + 1}`,
    section: "Accueil · Notre démarche",
    nom: e.titre,
    page: "/#demarche-titre",
    initial: { titre: e.titre, texte: e.texte },
  })),
  { cle: "conviction", section: "L’agence", nom: "Notre conviction", page: "/agence", initial: { phrase: CONVICTION.phrase, suite: CONVICTION.suite } },
  ...HISTOIRE.map((h, i) => ({
    cle: `histoire-${i + 1}`,
    section: "L’agence",
    nom: `Histoire : ${h.titre}`,
    page: "/agence",
    initial: { titre: h.titre, texte: h.texte },
  })),
  ...ENGAGEMENTS.map((e, i) => ({
    cle: `engagement-${i + 1}`,
    section: "L’agence",
    nom: `Engagement : ${e.titre}`,
    page: "/agence",
    initial: { titre: e.titre, texte: e.texte },
  })),
  {
    cle: "directeur",
    section: "L’agence",
    nom: "Le mot du PDG",
    page: "/agence#mot-du-directeur",
    initial: {
      nomComplet: DIRECTEUR.nomComplet,
      fonction: DIRECTEUR.fonction,
      ordre: DIRECTEUR.ordre,
      mot: liste(DIRECTEUR.mot),
      domaines: liste(DIRECTEUR.domaines),
      courriel: DIRECTEUR.courriel,
      telephones: DIRECTEUR.telephones.map((t) => t.affiche),
    },
  },
  ...EXPERTISES.map((e) => ({
    cle: `expertise-${e.slug}`,
    section: "Nos expertises",
    nom: e.court,
    page: `/expertises/${e.slug}`,
    initial: { titre: e.titre, court: e.court, description: e.description, domaines: liste(e.domaines) },
  })),
  ...PROJETS.map((p) => ({
    cle: p.slug,
    section: "Projets",
    nom: p.titre,
    page: p.aUneFiche ? `/projets/${p.slug}` : "/projets",
    initial: { titre: p.titre, texte: p.description, couverture: p.couverture, ...(p.recit ? { recit: liste(p.recit) } : {}) },
    vues: p.vues.map((v) => ({ nom: v.nom, src: v.image.src, alt: v.alt })),
  })),
];
