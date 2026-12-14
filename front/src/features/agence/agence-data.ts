/*
 * Textes de la page « L'agence ».
 *
 * Proposition éditoriale de Stratetix, À FAIRE VALIDER PAR KAÏA (et par M. Bonego pour son mot)
 * avant la mise en ligne. Règle suivie : aucun fait inventé. Pas d'année de création, pas de
 * chiffre, pas de client, pas de nom d'équipier. Ne s'appuient que sur ce qui est établi :
 * - la présence en Côte d'Ivoire et au Burkina Faso, les huit prestations du catalogue ;
 * - le slogan et la phrase que KAÏA publie sur ses propres visuels (docs/photos-recues-2026-12-05) ;
 * - la fiche de M. Bonego transmise le 05/12/2026 (titre, Ordre, domaines, coordonnées) ;
 * - le groupement avec Ateliers 3 Architectes pour l'aérogare de Fada N'Gourma (planches APS).
 */

/** Les deux phrases publiées par KAÏA sur ses visuels. */
export const CONVICTION = {
  phrase: "Les projets d’aujourd’hui façonnent l’avenir de demain.",
  suite: "Construire son patrimoine, c’est d’abord avoir une vision, faire un choix et agir avec confiance.",
} as const;

/** Chaque chapitre a son croquis au trait (features/expertises/croquis.tsx, par slug de prestation). */
export const HISTOIRE: readonly { repere: string; titre: string; texte: string; croquis: string }[] = [
  {
    repere: "L’idée",
    titre: "Une conviction",
    croquis: "architecture",
    texte:
      "KAÏA part d’une idée simple : un bâtiment réussi est un lieu où l’on vit bien. Avant d’être une affaire de matériaux, construire est une affaire de quotidien : la lumière d’une pièce, la fraîcheur d’une façade, le bon chemin entre deux espaces.",
  },
  {
    repere: "Le métier",
    titre: "Un métier complet",
    croquis: "etude-genie-civil",
    texte:
      "Autour de l’architecture, KAÏA réunit le génie civil, l’urbanisme, la gestion de projets et le suivi des chantiers. Un même interlocuteur accompagne ainsi un projet de la première esquisse jusqu’à la vie du bâtiment.",
  },
  {
    repere: "Le territoire",
    titre: "Deux pays, une même exigence",
    croquis: "urbanisme-amenagement-territorial",
    texte:
      "Présente en Côte d’Ivoire et au Burkina Faso, KAÏA conçoit avec les climats, les matériaux et les usages de la région, et travaille aux côtés de partenaires de la place, comme Ateliers 3 Architectes pour l’aérogare de Fada N’Gourma.",
  },
];

export const DIRECTEUR = {
  nom: "Léonce L. K. Bonego",
  nomComplet: "Léonce Bonego Lébéné Kayaba",
  fonction: "Architecte et président-directeur général",
  ordre: "Membre de l’Ordre des architectes du Burkina",
  domaines: ["Architecture", "Urbanisme", "Management et gestion des projets de construction", "Ingénierie, génie civil"],
  courriel: "l.bonego@kaiadeveloppement.com",
  telephones: [
    { affiche: "+226 75 54 78 38", lien: "tel:+22675547838", pays: "Burkina Faso" },
    { affiche: "+225 07 69 94 94 94", lien: "tel:+2250769949494", pays: "Côte d’Ivoire" },
  ],
  /** Le mot, paragraphe par paragraphe. Brouillon à faire relire et signer par M. Bonego. */
  mot: [
    "Bâtir, c’est prendre un engagement envers celles et ceux qui habiteront les lieux, longtemps après nous. Chez KAÏA, chaque projet commence donc par une écoute : comprendre un usage, un terrain, un budget, une ambition.",
    "Viennent ensuite la conception, les études, le suivi du chantier. Un même fil, tenu par une même équipe, pour que ce qui a été dessiné soit ce qui est construit.",
    "Nous travaillons en Côte d’Ivoire et au Burkina Faso, pour des particuliers, des entreprises et des institutions. Notre exigence ne dépend pas de la taille du projet : des choix expliqués, des études rigoureuses, un avancement que vous suivez pas à pas.",
    "Notre devise le dit simplement : nous construisons pour que la vie soit agréable. C’est ce que je vous propose de faire ensemble.",
  ],
} as const;

/** Chaque engagement a son croquis au trait (features/expertises/croquis.tsx). */
export const ENGAGEMENTS: readonly { titre: string; texte: string; croquis: string }[] = [
  {
    titre: "Écouter avant de dessiner",
    texte: "Chaque projet part de vos usages, de votre terrain et de votre budget, pas d’un modèle tout fait.",
    croquis: "ecouter",
  },
  {
    titre: "Dire les choses clairement",
    texte: "Des choix expliqués, des étapes annoncées à l’avance, un interlocuteur que vous connaissez.",
    croquis: "clarte",
  },
  {
    titre: "Tenir le fil jusqu’au chantier",
    texte: "Ce qui est dessiné est ce qui est construit : nous suivons l’exécution, niveau par niveau.",
    croquis: "fil",
  },
  { titre: "Construire pour durer", texte: "Des bâtiments adaptés au climat, sobres à l’usage et simples à entretenir.", croquis: "durer" },
];

export const PRESENCE: readonly { pays: string; indicatif: string }[] = [
  { pays: "Côte d’Ivoire", indicatif: "+225" },
  { pays: "Burkina Faso", indicatif: "+226" },
];
