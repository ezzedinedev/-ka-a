/**
 * Les titres et chapeaux de chaque page, modifiables depuis le tableau de bord (rubriques
 * « page-… » de l'API). Ce sont les textes d'origine : une publication les remplace champ par champ.
 * Dans la phrase du manifeste, un astérisque (*) devant un mot l'écrit en bleu.
 */
export const PAGES = {
  "page-accueil": {
    manifeste: "Construire son patrimoine, c’est d’abord avoir *une *vision, faire *un *choix et agir *avec *confiance.",
    expertisesChapeau: "KAÏA dessine les plans de votre bâtiment, étudie sa structure et suit les travaux jusqu’à la réception.",
    demarcheChapeau: "De la première étude à la vie du bâtiment, une même équipe vous accompagne à chaque étape.",
  },
  "page-agence": {
    titre: "Architecture et ingénierie, en Côte d’Ivoire, au Burkina Faso et ailleurs.",
    histoireTitre: "D’une idée à deux pays",
    metiersTitre: "Huit métiers, un seul interlocuteur",
    metiersChapeau: "Chacun a sa page : ce qu’il couvre, et comment il s’articule avec les autres.",
    engagementsTitre: "Ce que vous pouvez attendre de nous",
    terrainTitre: "Des chantiers, des deux côtés",
    terrainChapeau: "Une sélection : des chantiers livrés, d’autres en cours, d’autres encore à l’étude.",
    appel: "Votre terrain, votre programme, votre budget : parlons-en.",
  },
  "page-expertises": {
    chapeau: "Étudier un terrain, concevoir un bâtiment, organiser les travaux : découvrez comment KAÏA peut vous accompagner.",
    hesitationTitre: "Quelle prestation choisir ?",
    hesitationTexte: "Parlez-nous de votre projet. Nous vous aiderons à choisir la prestation adaptée.",
  },
  "page-projets": {
    chapeau: "Découvrez une sélection de nos études en images de synthèse et de nos chantiers en photos, avant et après les travaux.",
    tousTitre: "Explorer les projets",
    votreTitre: "Le prochain projet de cette page sera peut-être le vôtre.",
    votreTexte: "Dites-nous où se situe votre projet et ce que vous envisagez de construire ou de rénover.",
  },
  "page-contact": {
    chapeau: "Pour poser une question, proposer un partenariat ou envoyer une candidature, contactez notre équipe.",
    messageTexte: "Nous vous répondrons par e-mail ou par téléphone si vous nous laissez un numéro.",
    projetTitre: "Un projet de construction ?",
    projetTexte: "Précisez le lieu du projet et l’accompagnement que vous recherchez.",
  },
} as const;

export type ClePage = keyof typeof PAGES;
