/**
 * Les cinq temps de la démarche de KAÏA. Textes composés à partir du cahier des charges (§1.1 :
 * « de la conception architecturale à la réalisation, en passant par le suivi et l'assistance à la
 * maîtrise d'ouvrage » ; §4 : descriptions des prestations ; §11-12 : suivi de chantier en ligne et
 * SMS). Proposition éditoriale, à faire valider par KAÏA avant la mise en ligne.
 */
export type Etape = {
  titre: string;
  texte: string;
  /** Prestations du catalogue mobilisées à cette étape. */
  metiers: string;
};

export const ETAPES: readonly Etape[] = [
  {
    titre: "Étudier",
    texte: "On part de votre besoin et de votre terrain : son contexte, ses contraintes techniques, ce qu’il permet de construire.",
    metiers: "Urbanisme, génie civil",
  },
  {
    titre: "Concevoir",
    texte: "De l’esquisse aux plans, des espaces pensés pour leurs usages, le climat et les exigences environnementales.",
    metiers: "Architecture",
  },
  {
    titre: "Construire",
    texte: "Organisation, planification, coordination des entreprises et suivi technique des travaux, niveau par niveau.",
    metiers: "Gestion de projets",
  },
  {
    titre: "Suivre",
    texte: "Vous suivez votre chantier en ligne : avancement, photos et documents validés, avec un SMS à chaque nouveau rapport.",
    metiers: "Suivi de chantier",
  },
  {
    titre: "Faire vivre",
    texte: "Assistance à la réception, puis entretien et valorisation du bâtiment dans la durée.",
    metiers: "Gestion de patrimoine",
  },
];
