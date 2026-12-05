/**
 * « Pensez à préciser » : trois points par prestation, tirés des descriptions du cahier des
 * charges (§4). Ce sont des questions au visiteur, pas des promesses de KAÏA. Un clic ajoute
 * l'amorce dans la description, à compléter.
 */
export type Conseil = { texte: string; amorce: string };

export const CONSEILS: Record<string, readonly Conseil[]> = {
  architecture: [
    { texte: "L’usage du bâtiment", amorce: "Usage du bâtiment" },
    { texte: "La surface du terrain ou du projet", amorce: "Surface" },
    { texte: "Ce qui existe déjà : terrain, esquisses, plans", amorce: "Déjà disponible" },
  ],
  "etude-genie-civil": [
    { texte: "L’ouvrage concerné", amorce: "Ouvrage" },
    { texte: "Les contraintes connues : sol, hauteur, charges", amorce: "Contraintes connues" },
    { texte: "Les études déjà réalisées", amorce: "Études existantes" },
  ],
  "management-projets-construction": [
    { texte: "L’étape où en est le projet", amorce: "Étape actuelle" },
    { texte: "Les intervenants déjà engagés", amorce: "Intervenants" },
    { texte: "Le calendrier visé", amorce: "Calendrier" },
  ],
  "urbanisme-amenagement-territorial": [
    { texte: "Le site ou le territoire et son étendue", amorce: "Site concerné" },
    { texte: "Le programme envisagé", amorce: "Programme" },
    { texte: "Le cadre de la demande", amorce: "Cadre" },
  ],
  "gestion-patrimoine": [
    { texte: "Les biens concernés et leur état", amorce: "Biens concernés" },
    { texte: "Votre objectif : entretenir, préserver, valoriser", amorce: "Objectif" },
    { texte: "Les documents disponibles", amorce: "Documents disponibles" },
  ],
  "recherche-innovation-developpement": [
    { texte: "La question ou le matériau à étudier", amorce: "Sujet" },
    { texte: "Le cadre : partenariat, expérimentation, étude", amorce: "Cadre" },
    { texte: "Les résultats attendus", amorce: "Résultats attendus" },
  ],
  "solutions-digitales": [
    { texte: "Le métier ou le processus à outiller", amorce: "Processus" },
    { texte: "Les outils utilisés aujourd’hui", amorce: "Outils actuels" },
    { texte: "Les personnes qui s’en serviront", amorce: "Utilisateurs" },
  ],
  "formation-expertise-conseil": [
    { texte: "Le public à former ou l’expertise recherchée", amorce: "Public ou expertise" },
    { texte: "Le nombre de personnes et le format", amorce: "Format" },
    { texte: "Le domaine concerné", amorce: "Domaine" },
  ],
};
