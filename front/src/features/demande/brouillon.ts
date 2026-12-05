/**
 * Brouillon de la demande, gardé dans ce navigateur seulement (localStorage), sept jours au plus.
 * Les documents joints n'y sont pas : un fichier ne se garde pas ainsi. L'accord n'est jamais
 * repris : il se redonne à chaque envoi. Le brouillon est effacé après un envoi réussi.
 */

const CLE = "kaia:demande";
const DUREE = 7 * 24 * 60 * 60 * 1000;

type Stocke<T> = { date: number; valeurs: T };

export function lireBrouillon<T>(): { date: number; valeurs: Partial<T> } | null {
  try {
    const brut = localStorage.getItem(CLE);
    if (!brut) return null;
    const lu = JSON.parse(brut) as Stocke<Partial<T>>;
    if (!lu || typeof lu.date !== "number" || typeof lu.valeurs !== "object" || Date.now() - lu.date > DUREE) {
      localStorage.removeItem(CLE);
      return null;
    }
    return lu;
  } catch {
    return null;
  }
}

export function ecrireBrouillon<T>(valeurs: T) {
  try {
    localStorage.setItem(CLE, JSON.stringify({ date: Date.now(), valeurs } satisfies Stocke<T>));
  } catch {
    // stockage plein ou indisponible : le formulaire marche sans brouillon
  }
}

export function effacerBrouillon() {
  try {
    localStorage.removeItem(CLE);
  } catch {
    // idem
  }
}
