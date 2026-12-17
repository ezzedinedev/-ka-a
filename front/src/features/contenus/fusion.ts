import { COORDONNEES } from "@/features/accueil/coordonnees";
import { ETAPES, type Etape } from "@/features/accueil/demarche-data";
import { EXPERTISES, type Expertise } from "@/features/accueil/expertises-data";
import { CONVICTION, DIRECTEUR, ENGAGEMENTS, HISTOIRE } from "@/features/agence/agence-data";
import type { StaticImageData } from "next/image";
import { FAMILLES, PROJETS, type Famille, type Projet } from "@/features/projets/projets-data";
import { PAGES, type ClePage } from "./pages-data";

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
  /** Pays du numéro principal, puis le second numéro (ivoirien), fixés dans le code. */
  paysPrincipal: string;
  autre: { pays: string; affiche: string; lien: string; whatsapp: string };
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
    paysPrincipal: COORDONNEES.paysPrincipal,
    autre: COORDONNEES.autre,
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

/** Une image déposée depuis le tableau de bord, telle que l'API la publie (App\Medias\Depot). */
type ImagePubliee = { fichier: string; largeur: number; hauteur: number; flou: string; alt: string; nom?: string };

function estImage(v: unknown): v is ImagePubliee {
  if (!v || typeof v !== "object") return false;
  const i = v as Record<string, unknown>;
  return (
    typeof i.fichier === "string" &&
    /^[0-9a-f-]{36}\.jpg$/.test(i.fichier) &&
    typeof i.largeur === "number" &&
    typeof i.hauteur === "number" &&
    typeof i.flou === "string" &&
    typeof i.alt === "string"
  );
}

/** Sous la même forme qu'une image importée dans le code : next/image l'affiche avec son aperçu flou. */
export function versImage(i: ImagePubliee): StaticImageData {
  return { src: `/api/v1/medias/${i.fichier}`, width: i.largeur, height: i.hauteur, blurDataURL: i.flou };
}

/** L'image publiée dans le champ `champ` de la rubrique `cle`, s'il y en a une. */
export function imagePubliee(publications: Publications, cle: string, champ: string): { image: StaticImageData; alt: string } | undefined {
  const v = publications[cle]?.[champ];
  return estImage(v) ? { image: versImage(v), alt: v.alt } : undefined;
}

function imagesPubliees(v: unknown): ImagePubliee[] {
  return Array.isArray(v) ? v.filter(estImage) : [];
}

export function expertises(publications: Publications): Expertise[] {
  return EXPERTISES.map((e) => {
    const f = fusionner({ ...e }, publications, `expertise-${e.slug}`, ["titre", "court", "description", "domaines"]);
    const photo = imagePubliee(publications, `expertise-${e.slug}`, "image");
    return photo ? { ...f, image: photo.image, alt: `Photo : ${photo.alt}`, position: "50% 50%", synthese: false } : f;
  });
}

export function histoireAvecImages<T extends { image: StaticImageData; alt: string; synthese: boolean }>(publications: Publications, images: readonly T[]) {
  return histoire(publications).map((chapitre, i) => {
    const photo = imagePubliee(publications, `histoire-${i + 1}`, "image");
    return { ...chapitre, ...images[i], ...(photo ? { image: photo.image, alt: `Photo : ${photo.alt}`, synthese: false } : {}) };
  });
}

const ETATS = ["Réalisé", "En chantier", "En études", "Proposition"];

/** Un projet créé depuis le tableau de bord (clé « ajout-<slug> »), mis à la forme des projets du code. */
function projetAjoute(cle: string, publie: Record<string, unknown>): Projet | undefined {
  const texte = (v: unknown) => (typeof v === "string" && v.trim() !== "" ? v.trim() : undefined);
  const images = imagesPubliees(publie.vues);
  const titre = texte(publie.titre);
  const famille = FAMILLES.find((f) => f.id === publie.famille)?.id as Famille | undefined;
  if (!titre || !famille || images.length === 0) return undefined;
  const photos = publie.nature === "photos";
  const lieu = texte(publie.lieu);
  const pays = texte(publie.pays);
  const etat = ETATS.includes(String(publie.etat)) ? String(publie.etat) : undefined;
  const couverture = typeof publie.couverture === "number" && images[publie.couverture] ? publie.couverture : 0;
  const recit = Array.isArray(publie.recit) ? publie.recit.filter((p): p is string => typeof p === "string" && p.trim() !== "") : [];
  return {
    slug: cle.slice("ajout-".length),
    titre,
    description: texte(publie.texte) ?? "",
    recit: recit.length > 0 ? recit : undefined,
    categorie: texte(publie.categorie) ?? FAMILLES.find((f) => f.id === famille)!.nom,
    famille,
    fiche: [...(lieu ? [{ terme: "Lieu", valeur: lieu }] : []), ...(etat ? [{ terme: "État", valeur: etat }] : [])],
    vues: images.map((i, k) => ({ nom: i.nom?.trim() || `Vue ${k + 1}`, alt: `${photos ? "Photo" : "Image de synthèse"} : ${i.alt}`, image: versImage(i) })),
    couverture,
    etat,
    pays,
    lieu,
    aUneFiche: true,
    photos,
  };
}

export function projets(publications: Publications): Projet[] {
  const duCode = PROJETS.map((p) => {
    const publie = publications[p.slug];
    if (!publie) return p;
    const f = fusionner(
      { titre: p.titre, description: p.description, recit: (p.recit ?? []) as readonly string[] },
      { [p.slug]: { ...publie, description: publie.texte } },
      p.slug,
      ["titre", "description", "recit"],
    );
    // Les images ajoutées s'enchaînent après les vues du code.
    const ajouts = imagesPubliees(publie.ajouts).map((i, k) => ({
      nom: i.nom?.trim() || `Vue ${p.vues.length + k + 1}`,
      alt: `${p.photos ? "Photo" : "Image de synthèse"} : ${i.alt}`,
      image: versImage(i),
    }));
    const vues = [...p.vues, ...ajouts];
    const couverture = typeof publie.couverture === "number" && vues[publie.couverture] ? publie.couverture : p.couverture;
    return { ...p, titre: f.titre, description: f.description, recit: f.recit.length > 0 ? f.recit : p.recit, vues, couverture };
  });
  const ajoutes = Object.entries(publications)
    .filter(([cle]) => cle.startsWith("ajout-"))
    .map(([cle, publie]) => projetAjoute(cle, publie))
    .filter((p): p is Projet => p !== undefined);
  return [...ajoutes, ...duCode];
}

/** Les titres et chapeaux d'une page, publication comprise. */
export function page<C extends ClePage>(publications: Publications, cle: C): { -readonly [K in keyof (typeof PAGES)[C]]: string } {
  const origine = { ...PAGES[cle] } as Record<string, string>;
  return fusionner(origine, publications, cle, Object.keys(origine)) as { -readonly [K in keyof (typeof PAGES)[C]]: string };
}
