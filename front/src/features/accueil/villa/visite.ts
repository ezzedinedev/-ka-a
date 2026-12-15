export const vues = {
  villa: "Villa",
  ouverte: "Sans toit",
  eclatee: "Vue éclatée",
  plan: "Plan",
};

export const etapes = ["Terrain", "Fondations", "Structure", "Murs", "Vitrages", "Toiture", "Jardin", "Villa terminée"];

export const matieres = {
  bois: ["Brise-soleil en bois", "Les lames verticales filtrent la lumière devant les baies de l’étage."],
  verre: ["Baies vitrées", "De grandes baies prolongent le séjour vers la terrasse et le bassin."],
  pierre: ["Parement en pierre", "Le mur en pierre marque l’entrée et préserve l’intimité du séjour."],
  beton: ["Béton", "La dalle s’avance au-dessus de la terrasse pour abriter les baies du soleil."],
  eau: ["Bassin", "Le bassin longe la terrasse, dans l’axe de la façade."],
};

export type Matiere = keyof typeof matieres;
export type Vue = keyof typeof vues;
export type Reglages = {
  vue: Vue;
  etage: boolean;
  heure: number;
  construction: number;
  angle: number;
  hauteur: number;
  zoom: number;
};

export const depart: Reglages = { vue: "villa", etage: false, heure: 9.5, construction: 7, angle: 0.61, hauteur: 0.44, zoom: 1 };
export const borner = (n: number, min = 0, max = 1) => Math.max(min, Math.min(max, n));
export function horloge(heure: number) {
  return Math.floor(heure) + " h " + String(Math.round(60 * (heure % 1))).padStart(2, "0");
}
