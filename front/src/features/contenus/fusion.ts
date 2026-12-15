import { COORDONNEES } from "@/features/accueil/coordonnees";
import { ETAPES, type Etape } from "@/features/accueil/demarche-data";
import { EXPERTISES, type Expertise } from "@/features/accueil/expertises-data";
import { CONVICTION, DIRECTEUR, ENGAGEMENTS, HISTOIRE } from "@/features/agence/agence-data";
import { PROJETS, type Projet } from "@/features/projets/projets-data";

/**
 * Les contenus publiés depuis le tableau de bord, posés sur les valeurs écrites dans le code.
 * Fonctions pures, sans accès au serveur : les pages serveur et les composants du navigateur
 * (par le contexte de contexte.tsx) font exactement la même fusion. Une publication ne remplace un
 * champ que si elle a le même type que la valeur d'origine (texte, nombre ou liste de textes) :
 * une donnée mal formée laisse le texte d'origine en place.
 */

export type Publications = Record<string, Record<string, unknown>>;

type Valeur = string | number | readonly string[];

function memeType(origine: unknown, publie: unknown): boolean {
  if (Array.isArray(origine)) return Array.isArray(publie) && publie.length > 0 && publie.every((v) => typeof v === "string");
  return typeof publie === typeof origine && (typeof publie !== "string" || publie.trim() !== "");
}

/** Remplace, champ par champ, les valeurs d'origine par celles publiées pour la rubrique `cle`. */
export function fusionner<T extends Record<string, unknown>>(origine: T, publications: Publications, cle: string, champs: readonly (keyof T & string)[]): T {
  const publie = publications[cle];
  if (!publie) return origine;
  const resultat: Record<string, unknown> = { ...origine };
  for (const champ of champs) if (memeType(origine[champ], publie[champ])) resultat[champ] = publie[champ] as Valeur;
  return resultat as T;
}

/** Le numéro tel qu'on le compose : « + » puis les chiffres. */
const chiffres = (numero: string) => numero.replace(/[^\d]/g, "");

export type Coordonnees = {
  slogan: string;
  telephone: { affiche: string; lien: string };
  whatsapp: string;
  courriel: string;
  pays: string;
};

export function coordonnees(publications: Publications): Coordonnees {
  const origine = {
    telephone: COORDONNEES.telephone.affiche,
    whatsapp: "+" + COORDONNEES.whatsapp.replace("https://wa.me/", ""),
    courriel: COORDONNEES.courriel,
    slogan: COORDONNEES.slogan,
  };
  const c = fusionner(origine, publications, "coordonnees", ["telephone", "whatsapp", "courriel", "slogan"]);
  return {
    slogan: c.slogan,
    telephone: { affiche: c.telephone, lien: "tel:+" + chiffres(c.telephone) },
    whatsapp: "https://wa.me/" + chiffres(c.whatsapp),
    courriel: c.courriel,
    pays: COORDONNEES.pays,
  };
}

export function conviction(publications: Publications) {
  return fusionner({ ...CONVICTION }, publications, "conviction", ["phrase", "suite"]);
}

const PAYS_INDICATIF: Record<string, string> = { "225": "Côte d’Ivoire", "226": "Burkina Faso" };

export function directeur(publications: Publications) {
  const origine = {
    nomComplet: DIRECTEUR.nomComplet,
    fonction: DIRECTEUR.fonction,
    ordre: DIRECTEUR.ordre,
    mot: DIRECTEUR.mot as readonly string[],
    domaines: DIRECTEUR.domaines as readonly string[],
    courriel: DIRECTEUR.courriel,
    telephones: DIRECTEUR.telephones.map((t) => t.affiche) as readonly string[],
  };
  const d = fusionner(origine, publications, "directeur", ["nomComplet", "fonction", "ordre", "mot", "domaines", "courriel", "telephones"]);
  return {
    ...d,
    nom: DIRECTEUR.nom,
    // Le pays de chaque numéro se lit sur son indicatif.
    telephones: d.telephones.map((affiche) => ({ affiche, lien: "tel:+" + chiffres(affiche), pays: PAYS_INDICATIF[chiffres(affiche).slice(0, 3)] ?? "" })),
  };
}

export function histoire(publications: Publications) {
  return HISTOIRE.map((h, i) => fusionner({ ...h }, publications, `histoire-${i + 1}`, ["titre", "texte"]));
}

export function engagements(publications: Publications) {
  return ENGAGEMENTS.map((e, i) => fusionner({ ...e }, publications, `engagement-${i + 1}`, ["titre", "texte"]));
}

export function etapes(publications: Publications): Etape[] {
  return ETAPES.map((e, i) => fusionner({ ...e }, publications, `demarche-${i + 1}`, ["titre", "texte"]));
}

export function expertises(publications: Publications): Expertise[] {
  return EXPERTISES.map((e) => fusionner({ ...e }, publications, `expertise-${e.slug}`, ["titre", "court", "description", "domaines"]));
}

export function projets(publications: Publications): Projet[] {
  return PROJETS.map((p) => {
    const publie = publications[p.slug];
    if (!publie) return p;
    const f = fusionner(
      { titre: p.titre, description: p.description, recit: (p.recit ?? []) as readonly string[] },
      { [p.slug]: { ...publie, description: publie.texte } },
      p.slug,
      ["titre", "description", "recit"],
    );
    const couverture = typeof publie.couverture === "number" && p.vues[publie.couverture] ? publie.couverture : p.couverture;
    return { ...p, titre: f.titre, description: f.description, recit: f.recit.length > 0 ? f.recit : p.recit, couverture };
  });
}
