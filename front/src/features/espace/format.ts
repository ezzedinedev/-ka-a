const jour = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" });
const jourCourt = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
const heure = new Intl.DateTimeFormat("fr-FR", { hour: "2-digit", minute: "2-digit" });
const nombre = new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 1 });

/** Une date ISO ou AAAA-MM-JJ, lue à midi pour ne jamais glisser d'un jour selon le fuseau. */
export const enDate = (valeur: string) => new Date(valeur.length === 10 ? valeur + "T12:00:00" : valeur);

export const dateLongue = (valeur: string) => jour.format(enDate(valeur));
export const dateCourte = (valeur: string) => jourCourt.format(enDate(valeur));
/** « 8 décembre 2026 à 14:05 » */
/** « 4 décembre 2026 à 11 h 12 » : l'heure à la française, pas « 11:12 ». */
export const dateHeure = (valeur: string) => {
  const d = enDate(valeur);
  const [h, m] = heure.format(d).split(":");
  return `${jour.format(d)} à ${Number(h)} h ${m}`;
};
export const pourcent = (valeur: number) => `${nombre.format(valeur)}\u00a0%`;
export const nombreFr = (valeur: number) => nombre.format(valeur);

/** Moyenne des avancements pondérée par les poids des lots. */
export function avancementPondere(lots: { poids: number; avancement: number }[]) {
  const poids = lots.reduce((somme, lot) => somme + Number(lot.poids), 0);
  return poids > 0 ? lots.reduce((somme, lot) => somme + lot.avancement * Number(lot.poids), 0) / poids : 0;
}
