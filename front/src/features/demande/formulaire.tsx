"use client";

import Link from "next/link";
import { LiensAccord } from "@/features/informations/liens-accord";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { useCoordonnees } from "@/features/contenus/contexte";
import { Avancement, rejoindre, type Etape } from "./avancement";
import { effacerBrouillon, ecrireBrouillon, lireBrouillon } from "./brouillon";
import { CONSEILS } from "./conseils";
import { envoyerDemande, type ResultatEnvoi } from "./envoi";
import { AVANCEMENTS, CLE_PROFIL, CONTACTS, CRENEAUX, DELAIS, INDICATIFS, PAYS, PRESTATIONS, PROFILS, TYPES } from "./options";
import { ListePieces } from "./pieces";
import styles from "./formulaire.module.css";

/*
 * Demande de prestation (cahier des charges §5.3), en trois temps : le projet, le besoin, les
 * coordonnées. À gauche, une phrase reprend les réponses, et un bâtiment se construit à mesure que
 * les réponses nécessaires arrivent ; il s'allume à l'envoi. Les réponses sont gardées en brouillon
 * sur l'appareil. Les contrôles faits ici aident le visiteur ; l'API refait tout.
 */

type Valeurs = {
  profil: string;
  prestation: string;
  type: string;
  pays: string;
  ville: string;
  surface: string;
  delai: string;
  budget: string;
  avancement: string[];
  besoin: string;
  nom: string;
  organisation: string;
  indicatif: string;
  telephone: string;
  courriel: string;
  contact: string;
  creneau: string;
  accord: boolean;
};
type Champ = keyof Valeurs | "pieces";
type Erreurs = Partial<Record<Champ, string>>;
type Raison = Exclude<ResultatEnvoi, { ok: true }>["raison"];
type Etat = { nom: "saisie" } | { nom: "envoi" } | { nom: "envoyee" } | { nom: "echec"; raison: Raison };

export type Prerempli = Partial<Pick<Valeurs, "profil" | "prestation" | "pays">>;

/** Pièces jointes : proposition à valider avec KAÏA, la limite réelle est celle de l'API. */
const PIECES = { max: 5, octets: 10 * 1024 * 1024, types: ["application/pdf", "image/jpeg", "image/png", "image/webp"], accept: ".pdf,.jpg,.jpeg,.png,.webp" };
const BESOIN = { min: 20, max: 3000 };
const CHIFFRES_TEL: Record<string, number> = { "+225": 10, "+226": 8 };

/** Ordre des champs à l'écran : le premier en erreur reçoit le focus. */
const ORDRE: Champ[] = [
  "profil",
  "prestation",
  "type",
  "pays",
  "ville",
  "surface",
  "budget",
  "delai",
  "avancement",
  "besoin",
  "pieces",
  "nom",
  "organisation",
  "telephone",
  "courriel",
  "contact",
  "creneau",
  "accord",
];
const GROUPES: { titre: string; champs: Champ[]; facultatifs: Champ[] }[] = [
  { titre: "Votre projet", champs: ["profil", "prestation", "pays"], facultatifs: ["type", "ville", "surface", "budget", "delai", "avancement"] },
  { titre: "Votre besoin", champs: ["besoin"], facultatifs: ["pieces"] },
  { titre: "Vous joindre", champs: ["nom", "telephone", "courriel", "accord"], facultatifs: ["organisation", "contact", "creneau"] },
];

/** Noms des champs envoyés à l'API (et renvoyés par elle en cas d'erreur 422). */
const NOMS_API: Partial<Record<Champ, string>> = {
  profil: "profil",
  prestation: "prestation",
  type: "type_projet",
  pays: "pays",
  ville: "ville",
  surface: "surface",
  delai: "delai",
  budget: "budget",
  besoin: "description",
  nom: "nom",
  organisation: "organisation",
  telephone: "telephone",
  courriel: "email",
  contact: "contact_prefere",
  creneau: "creneau",
};

const MESSAGES_ECHEC: Record<Raison, string> = {
  "non-branche": "L’envoi en ligne est indisponible. Vous pouvez nous transmettre votre demande par e-mail ou sur WhatsApp.",
  reseau: "La connexion a été interrompue. Vérifiez votre connexion et réessayez.",
  serveur: "Nous n’avons pas pu enregistrer votre demande. Réessayez dans quelques minutes ou contactez-nous directement.",
  trop: "Vous avez effectué plusieurs envois. Patientez avant de réessayer.",
  validation: "Vérifiez les champs signalés avant de renvoyer votre demande.",
};

const DELAI_PHRASE: Record<string, string> = {
  "des-que-possible": "à lancer dès que possible",
  "3-mois": "à lancer dans les trois mois",
  "6-mois": "à lancer dans les six mois",
  "plus-tard": "à lancer plus tard",
};

const indicatifDuPays = (pays: string) => INDICATIFS.find((i) => i.pays === pays)?.id ?? "+225";

function initiales(p: Prerempli): Valeurs {
  return {
    profil: p.profil ?? "",
    prestation: p.prestation ?? "",
    type: "",
    pays: p.pays ?? "",
    ville: "",
    surface: "",
    delai: "",
    budget: "",
    avancement: [],
    besoin: "",
    nom: "",
    organisation: "",
    indicatif: indicatifDuPays(p.pays ?? ""),
    telephone: "",
    courriel: "",
    contact: "",
    creneau: "",
    accord: false,
  };
}

/* ---------- Mise en forme pendant la frappe ---------- */

const milliers = (s: string) =>
  s
    .replace(/\D/g, "")
    .slice(0, 15)
    .replace(/\B(?=(\d{3})+(?!\d))/g, " ");

function formaterTel(s: string, indicatif: string) {
  const max = CHIFFRES_TEL[indicatif];
  if (!max) return s.replace(/[^+\d\s]/g, "").slice(0, 20);
  const chiffres = s.replace(/\D/g, "");
  const national = s.trim().startsWith(indicatif) ? chiffres.slice(indicatif.length - 1) : chiffres;
  return national.slice(0, 15).replace(/(\d{2})(?=\d)/g, "$1 ");
}

function numeroComplet(v: Valeurs) {
  return CHIFFRES_TEL[v.indicatif] ? `${v.indicatif} ${v.telephone.trim()}` : v.telephone.trim();
}

function verifier(v: Valeurs, pieces: File[]): Erreurs {
  const e: Erreurs = {};
  if (!PROFILS.some((p) => p.id === v.profil)) e.profil = "Dites-nous qui vous êtes.";
  if (!PRESTATIONS.some((p) => p.id === v.prestation)) e.prestation = "Choisissez la prestation souhaitée.";
  if (!PAYS.some((p) => p.id === v.pays)) e.pays = "Indiquez le pays du projet.";
  const surface = Number(v.surface.replace(/\s/g, ""));
  if (v.surface && (surface < 1 || surface > 4000000000)) e.surface = "Indiquez une surface entre 1 et 4 000 000 000 m².";
  if (v.budget && Number(v.budget.replace(/\s/g, "")) < 1) e.budget = "Indiquez un montant positif ou laissez le champ vide.";
  const besoin = v.besoin.trim();
  if (besoin.length < BESOIN.min) e.besoin = `Décrivez votre besoin en quelques phrases (${BESOIN.min} caractères au moins).`;
  else if (besoin.length > BESOIN.max) e.besoin = `Votre description dépasse ${BESOIN.max} caractères : raccourcissez-la, ou joignez un document.`;
  if (v.nom.trim().length < 2) e.nom = "Indiquez votre nom.";
  const chiffres = v.telephone.replace(/\D/g, "").length;
  const attendus = CHIFFRES_TEL[v.indicatif];
  if (attendus && chiffres !== attendus) {
    e.telephone = v.indicatif === "+225" ? "Un numéro ivoirien compte 10 chiffres." : "Un numéro burkinabè compte 8 chiffres.";
  } else if (!attendus && (!/^\+[\d\s]+$/.test(v.telephone.trim()) || chiffres < 8 || chiffres > 15)) {
    e.telephone = "Indiquez le numéro complet, en commençant par l’indicatif (+…).";
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.courriel.trim())) e.courriel = "Indiquez une adresse e-mail valide.";
  if (!v.accord) e.accord = "Votre accord est nécessaire pour que KAÏA puisse vous répondre.";
  if (pieces.length > PIECES.max) e.pieces = "Cinq documents au plus.";
  else if (pieces.some((f) => !PIECES.types.includes(f.type))) e.pieces = "Seuls les fichiers PDF, JPG, PNG et WebP sont acceptés.";
  else if (pieces.some((f) => f.size > PIECES.octets)) e.pieces = "Chaque document doit peser 10 Mo au plus.";
  return e;
}

/** Le texte de la demande, pour l'envoyer à la main (e-mail, WhatsApp) quand l'envoi en ligne échoue. */
function resume(v: Valeurs, pieces: File[]) {
  const ligne = (t: string, val?: string) => (val ? `${t} : ${val}\n` : "");
  return (
    ligne("Profil", PROFILS.find((p) => p.id === v.profil)?.libelle) +
    ligne("Prestation", PRESTATIONS.find((p) => p.id === v.prestation)?.libelle) +
    ligne("Type de projet", TYPES.find((t) => t.id === v.type)?.texte) +
    ligne("Lieu", [v.ville.trim(), PAYS.find((p) => p.id === v.pays)?.libelle].filter(Boolean).join(", ")) +
    ligne("Surface", v.surface && `${v.surface} m²`) +
    ligne("Délai", DELAIS.find((d) => d.id === v.delai)?.texte) +
    ligne("Budget indicatif", v.budget && `${v.budget} FCFA`) +
    ligne(
      "Où en est le projet",
      AVANCEMENTS.filter((a) => v.avancement.includes(a.id))
        .map((a) => a.texte)
        .join(", "),
    ) +
    `\n${v.besoin.trim()}\n\n` +
    ligne("Nom", v.nom.trim()) +
    ligne("E-mail", v.courriel.trim()) +
    ligne("Organisation", v.organisation.trim()) +
    ligne("Téléphone", numeroComplet(v)) +
    ligne(
      "Contact préféré",
      [CONTACTS.find((c) => c.id === v.contact)?.texte, CRENEAUX.find((c) => c.id === v.creneau)?.texte.toLowerCase()].filter(Boolean).join(", "),
    ) +
    (pieces.length ? `\n${pieces.length} document(s) à vous transmettre séparément.\n` : "")
  );
}

/* ---------------------------------------------------------------------- */
/* La phrase qui se complète                                               */
/* ---------------------------------------------------------------------- */

function Mot({ children }: { children?: ReactNode }) {
  return children ? <span className={styles.recitPlein}>{children}</span> : <span className={styles.recitVide}>…</span>;
}

function Recit({ v }: { v: Valeurs }) {
  const profil = PROFILS.find((p) => p.id === v.profil);
  const nous = profil && profil.id !== "particulier";
  const type = TYPES.find((t) => t.id === v.type);
  const ville = v.ville.trim();
  const delai = DELAI_PHRASE[v.delai];
  return (
    <p className={styles.recit}>
      {nous ? "Nous sommes " : "Je suis "}
      <Mot>{profil?.texte}</Mot> {nous ? "et nous cherchons" : "et je cherche"} un accompagnement en{" "}
      <Mot>{PRESTATIONS.find((p) => p.id === v.prestation)?.texte}</Mot> pour un projet
      {type && (
        <>
          {" "}
          <span className={styles.recitPlein}>{type.texte}</span>
        </>
      )}
      {v.surface && (
        <>
          {" "}
          de <span className={styles.recitPlein}>{v.surface}&nbsp;m²</span>
        </>
      )}{" "}
      <Mot>{PAYS.find((p) => p.id === v.pays)?.texte}</Mot>
      {ville && (
        <>
          , à <span className={styles.recitPlein}>{ville}</span>
        </>
      )}
      {delai && (
        <>
          , <span className={styles.recitPlein}>{delai}</span>
        </>
      )}
      .
    </p>
  );
}

/* ---------------------------------------------------------------------- */
/* Petites pièces                                                          */
/* ---------------------------------------------------------------------- */

function Message({ id, texte }: { id: string; texte?: string }) {
  return texte ? (
    <p id={id} className={styles.erreur}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      {texte}
    </p>
  ) : null;
}

function Chevron() {
  return (
    <svg className={styles.chevron} width="16" height="16" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 5.5 7 9l3.5-3.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Facultatif() {
  return <span className={styles.facultatif}>facultatif</span>;
}

/** Un groupe de choix en pilules (radios, ou cases pour un choix multiple). */
function Pilules({
  nom,
  options,
  valeur,
  choisir,
  multiple = false,
  champ,
  quitter,
}: {
  nom: string;
  options: readonly { id: string; texte: string }[];
  valeur: string | string[];
  choisir: (id: string) => void;
  multiple?: boolean;
  champ?: Champ;
  quitter?: () => void;
}) {
  return (
    <div className={styles.pilules}>
      {options.map((o, i) => {
        const coche = multiple ? (valeur as string[]).includes(o.id) : valeur === o.id;
        return (
          <label key={o.id} className={styles.pilule}>
            <input
              type={multiple ? "checkbox" : "radio"}
              name={nom}
              value={o.id}
              checked={coche}
              onChange={() => choisir(o.id)}
              // Facultatif : un second clic sur le choix fait le retire.
              onClick={() => !multiple && coche && !champ && choisir("")}
              onBlur={quitter}
              data-champ={i === 0 ? (champ ?? nom) : undefined}
            />
            <span>
              {multiple && (
                <svg className={styles.piluleCoche} width="12" height="12" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                  <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
              {o.texte}
            </span>
          </label>
        );
      })}
    </div>
  );
}

function Contacts() {
  const coord = useCoordonnees();
  return (
    <ul className={styles.contacts} aria-label="Nous joindre directement">
      <li>
        <a href={coord.telephone.lien} className={styles.contact}>
          <span className={styles.icone}>
            <IconeTelephone />
          </span>
          {coord.telephone.affiche}
        </a>
      </li>
      <li>
        <a href={`mailto:${coord.courriel}`} className={styles.contact}>
          <span className={styles.icone}>
            <IconeCourriel />
          </span>
          {coord.courriel}
        </a>
      </li>
      <li>
        <a href={coord.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
          <span className={styles.icone}>
            <IconeWhatsApp />
          </span>
          WhatsApp
        </a>
      </li>
    </ul>
  );
}

/* ---------------------------------------------------------------------- */
/* Le formulaire                                                           */
/* ---------------------------------------------------------------------- */

/** `entete` : le titre de la page, rendu côté serveur et posé en haut de la colonne de gauche. */
export function Formulaire({ prerempli = {}, entete }: { prerempli?: Prerempli; entete?: ReactNode }) {
  const coord = useCoordonnees();
  const [v, setV] = useState<Valeurs>(() => initiales(prerempli));
  const [pieces, setPieces] = useState<File[]>([]);
  const [vus, setVus] = useState<ReadonlySet<Champ>>(new Set());
  const [tente, setTente] = useState(false);
  const [serveur, setServeur] = useState<Erreurs>({});
  const [etat, setEtat] = useState<Etat>({ nom: "saisie" });
  const [repris, setRepris] = useState(false);
  const [survol, setSurvol] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const besoinRef = useRef<HTMLTextAreaElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  const brouillonPret = useRef(false);
  const uid = useId();
  const id = (c: string) => `${uid}-${c}`;
  const idErreur = (c: Champ) => `${uid}-${c}-erreur`;

  // Au chargement : le brouillon laissé sur cet appareil, puis le profil choisi à l'accueil.
  // Ce que dit l'adresse (lien depuis l'accueil ou une page d'expertise) passe devant.
  useEffect(() => {
    const brouillon = lireBrouillon<Valeurs>();
    let profilGarde: string | null = null;
    try {
      profilGarde = localStorage.getItem(CLE_PROFIL);
    } catch {
      // stockage indisponible
    }
    const depuisAdresse = Object.fromEntries(Object.entries(prerempli).filter(([, x]) => x)) as Prerempli;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du stockage après l'hydratation
    setV((x) => {
      const suite = { ...x, ...(brouillon?.valeurs ?? {}), accord: false, ...depuisAdresse };
      if (!suite.profil && PROFILS.some((p) => p.id === profilGarde)) suite.profil = profilGarde!;
      if (depuisAdresse.pays && !suite.telephone) suite.indicatif = indicatifDuPays(depuisAdresse.pays);
      return suite;
    });
    if (brouillon) setRepris(true);
    brouillonPret.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps -- une seule fois, au chargement
  }, []);

  // Le brouillon suit la saisie, sans l'accord ; rien n'est gardé tant que rien n'est écrit.
  const ecrit = Boolean(v.besoin.trim() || v.nom.trim() || v.telephone.trim() || v.courriel.trim() || v.ville.trim() || v.organisation.trim());
  useEffect(() => {
    if (!brouillonPret.current || !ecrit || etat.nom === "envoyee") return;
    const t = setTimeout(() => ecrireBrouillon({ ...v, accord: false }), 400);
    return () => clearTimeout(t);
  }, [v, ecrit, etat.nom]);

  useEffect(() => {
    if (etat.nom === "envoyee") {
      const titre = confirmationRef.current;
      titre?.focus({ preventScroll: true });
      titre?.scrollIntoView({ block: "center", behavior: "instant" });
    }
    if (etat.nom === "echec") {
      const champ = etat.raison === "validation" && ORDRE.find((c) => serveur[c]);
      const cible = champ ? formRef.current?.querySelector<HTMLElement>(`[data-champ="${champ}"]`) : null;
      (cible ?? alerteRef.current)?.focus();
    }
  }, [etat, serveur]);

  const locales = verifier(v, pieces);
  const erreurs: Erreurs = { ...locales, ...serveur };
  const aCompleter = Object.keys(erreurs).length;
  const visible = (c: Champ) => (tente || vus.has(c) ? erreurs[c] : undefined);
  const decrit = (c: Champ, aide?: string) => [aide, visible(c) ? idErreur(c) : undefined].filter(Boolean).join(" ") || undefined;
  const invalide = (c: Champ) => (visible(c) ? true : undefined);

  const etapes: Etape[] = GROUPES.map((g, i) => {
    const aCorriger = g.facultatifs.filter((c) => erreurs[c]).length;
    return {
      id: id(`groupe-${i + 1}`),
      titre: g.titre,
      prochain: ORDRE.find((c) => (g.champs.includes(c) || g.facultatifs.includes(c)) && erreurs[c]),
      total: g.champs.length + aCorriger,
      manquantes: g.champs.filter((c) => erreurs[c]).length + aCorriger,
    };
  });

  const poursuivre = (i: number) => {
    const groupe = GROUPES[i];
    if (etapes[i].prochain) {
      setVus((anciens) => new Set([...anciens, ...groupe.champs, ...groupe.facultatifs]));
      requestAnimationFrame(() => rejoindre(etapes[i]));
      return;
    }
    rejoindre(etapes[i + 1], true);
  };

  const suite = (i: number, libelle: string) => (
    <button type="button" className={styles.suite} onClick={() => poursuivre(i)} disabled={etat.nom === "envoi"}>
      {libelle}
      <svg width="18" height="18" viewBox="0 0 20 20" stroke="currentColor" strokeWidth="1.7" fill="none" aria-hidden="true">
        <path d="M10 2v15m-6-6 6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );

  const corriger = (cle: Champ) => {
    if (etat.nom === "echec") setEtat({ nom: "saisie" });
    if (serveur[cle])
      setServeur((x) => {
        const reste = { ...x };
        delete reste[cle];
        return reste;
      });
  };
  const changer = <K extends keyof Valeurs>(cle: K, valeur: Valeurs[K]) => {
    setV((x) => {
      const suite = { ...x, [cle]: valeur };
      // Le pays choisit l'indicatif, tant qu'aucun numéro n'est saisi.
      if (cle === "pays" && !x.telephone) suite.indicatif = indicatifDuPays(String(valeur));
      if (cle === "indicatif") suite.telephone = formaterTel(x.telephone, String(valeur));
      return suite;
    });
    corriger(cle === "indicatif" ? "telephone" : cle);
    if (cle === "profil") {
      try {
        localStorage.setItem(CLE_PROFIL, String(valeur));
      } catch {
        // idem
      }
    }
  };
  const quitter = (c: Champ) => setVus((s) => (s.has(c) ? s : new Set(s).add(c)));
  const basculer = (id: string) => changer("avancement", v.avancement.includes(id) ? v.avancement.filter((x) => x !== id) : [...v.avancement, id]);

  const recommencer = () => {
    effacerBrouillon();
    setV(initiales(prerempli));
    setPieces([]);
    setVus(new Set());
    setTente(false);
    setServeur({});
    setRepris(false);
    setEtat({ nom: "saisie" });
  };

  const ajouterPieces = (fichiers: FileList | null) => {
    const nouvelles = Array.from(fichiers ?? []);
    if (!nouvelles.length) return;
    corriger("pieces");
    setPieces((x) => [...x, ...nouvelles.filter((f) => !x.some((y) => y.name === f.name && y.size === f.size))]);
    quitter("pieces");
  };

  /** Ajoute une amorce (« Surface : ») à la description et y place le curseur. */
  const amorcer = (amorce: string) => {
    const texte = v.besoin.replace(/\s+$/, "");
    const suite = `${texte}${texte ? "\n" : ""}${amorce} : `;
    changer("besoin", suite);
    requestAnimationFrame(() => {
      const zone = besoinRef.current;
      if (!zone) return;
      zone.focus();
      zone.setSelectionRange(suite.length, suite.length);
    });
  };

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    if (etat.nom === "envoi") return;
    setTente(true);
    const premier = ORDRE.find((c) => erreurs[c]);
    if (premier) {
      formRef.current?.querySelector<HTMLElement>(`[data-champ="${premier}"]`)?.focus();
      return;
    }
    const donnees = new FormData();
    for (const [champ, nomApi] of Object.entries(NOMS_API) as [keyof Valeurs, string][]) {
      const valeur = champ === "telephone" ? numeroComplet(v) : String(v[champ]).trim();
      if (valeur) donnees.append(nomApi, champ === "surface" || champ === "budget" ? valeur.replace(/\D/g, "") : valeur);
    }
    v.avancement.forEach((a) => donnees.append("avancement[]", a));
    donnees.append("accord", "1");
    donnees.append("site_web", (formRef.current?.elements.namedItem("site_web") as HTMLInputElement | null)?.value ?? "");
    pieces.forEach((f) => donnees.append("pieces[]", f));

    setEtat({ nom: "envoi" });
    const resultat = await envoyerDemande(donnees);
    if (resultat.ok) {
      effacerBrouillon();
      setEtat({ nom: "envoyee" });
      return;
    }
    if (resultat.raison === "validation") {
      const retour: Erreurs = {};
      for (const [champ, nomApi] of Object.entries(NOMS_API) as [Champ, string][]) {
        const msg = resultat.erreurs[nomApi]?.[0];
        if (msg) retour[champ] = msg;
      }
      if (resultat.erreurs.accord?.[0]) retour.accord = resultat.erreurs.accord[0];
      for (const [cle, messages] of Object.entries(resultat.erreurs)) {
        const [champ, indice] = cle.split(".");
        if (champ === "avancement") retour.avancement = messages[0];
        if (champ === "pieces" && !retour.pieces) {
          const nom = pieces[Number(indice)]?.name;
          retour.pieces = nom ? `${nom} : ${messages[0]}` : messages[0];
        }
      }
      setServeur(retour);
    }
    setEtat({ nom: "echec", raison: resultat.raison });
  };

  /* ---------- Après l'envoi ---------- */

  if (etat.nom === "envoyee") {
    const recap: [string, string | undefined][] = [
      ["Prestation", PRESTATIONS.find((p) => p.id === v.prestation)?.libelle],
      ["Lieu", [v.ville.trim(), PAYS.find((p) => p.id === v.pays)?.libelle].filter(Boolean).join(", ")],
      ["Délai", DELAIS.find((d) => d.id === v.delai)?.texte],
      ["Vous joindre", [numeroComplet(v), v.courriel.trim()].join(", ")],
      [
        "Contact préféré",
        [CONTACTS.find((c) => c.id === v.contact)?.texte, CRENEAUX.find((c) => c.id === v.creneau)?.texte.toLowerCase()].filter(Boolean).join(", ") ||
          undefined,
      ],
      ["Documents", pieces.length ? `${pieces.length} joint${pieces.length > 1 ? "s" : ""}` : undefined],
    ];
    return (
      <div className={styles.grille}>
        <div className={styles.colonneRecit}>
          {entete}
          <div className={styles.recitCadre}>
            <Recit v={v} />
          </div>
          <Avancement etapes={etapes} envoyee />
        </div>
        <section className={styles.confirmation} aria-labelledby={id("merci")}>
          <span className={styles.coche} aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path pathLength="1" d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 ref={confirmationRef} id={id("merci")} tabIndex={-1} className={styles.confirmationTitre}>
            Votre demande est envoyée.
          </h2>
          <p className={styles.confirmationTexte}>
            Notre équipe étudiera votre projet et vous répondra
            {v.contact === "whatsapp"
              ? " sur WhatsApp"
              : v.contact === "email"
                ? " par e-mail"
                : v.contact === "telephone"
                  ? " par téléphone"
                  : " par téléphone ou par e-mail"}
            .
          </p>
          <dl className={styles.recap}>
            {recap
              .filter(([, d]) => d)
              .map(([t, d]) => (
                <div key={t}>
                  <dt>{t}</dt>
                  <dd>{d}</dd>
                </div>
              ))}
          </dl>
          <div className={styles.confirmationActions}>
            <button type="button" className={styles.secondaire} onClick={recommencer}>
              Faire une autre demande
            </button>
            <Link href="/" className={styles.lienTexte}>
              Revenir à l’accueil
            </Link>
          </div>
        </section>
      </div>
    );
  }

  /* ---------- Saisie ---------- */

  const envoiEnCours = etat.nom === "envoi";
  const conseils = CONSEILS[v.prestation];
  const texteManuel = resume(v, pieces);

  return (
    <div className={styles.grille} data-demande="">
      <div className={styles.colonneRecit}>
        {entete}
        {v.profil && v.prestation && v.pays && (
          <div className={styles.recitCadre} aria-hidden="true">
            <Recit v={v} />
          </div>
        )}
        <Avancement etapes={etapes} />
        <p className={styles.direct}>Vous préférez nous parler directement ?</p>
        <Contacts />
      </div>

      <form ref={formRef} className={styles.formulaire} onSubmit={envoyer} noValidate aria-describedby={id("note")} aria-busy={envoiEnCours}>
        <noscript>
          <p>
            Activez JavaScript pour envoyer le formulaire ou écrivez-nous à{" "}
            <a className={styles.lienTexte} href={`mailto:${coord.courriel}`}>
              {coord.courriel}
            </a>
            .
          </p>
        </noscript>
        <div className={styles.tete}>
          <p id={id("note")} className={styles.note}>
            Les champs facultatifs sont signalés.
          </p>
          {(repris || ecrit) && (
            <p className={styles.brouillon}>
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M5 12.5 10 17.5 19 7" />
              </svg>
              {repris ? "Nous avons retrouvé la demande que vous aviez commencée." : "Vos réponses sont gardées sur cet appareil."}
              <button type="button" className={styles.lienBouton} onClick={recommencer}>
                Tout effacer
              </button>
            </p>
          )}
        </div>

        {/* ---------- 1. Le projet ---------- */}
        <fieldset id={etapes[0].id} className={styles.groupe} data-etape="">
          <legend tabIndex={-1} className={styles.legende}>
            <span className={styles.numero}>01</span> Votre projet
          </legend>

          <fieldset className={styles.champ} aria-describedby={decrit("profil")} aria-invalid={invalide("profil")}>
            <legend className={styles.etiquette}>Vous êtes</legend>
            <Pilules
              nom="profil"
              champ="profil"
              options={PROFILS.map((p) => ({ id: p.id, texte: p.libelle }))}
              valeur={v.profil}
              choisir={(x) => changer("profil", x)}
              quitter={() => quitter("profil")}
            />
            <Message id={idErreur("profil")} texte={visible("profil")} />
          </fieldset>

          <div className={styles.champ}>
            <label htmlFor={id("prestation")} className={styles.etiquette}>
              Prestation souhaitée
            </label>
            <div className={styles.menuCadre}>
              <select
                id={id("prestation")}
                data-champ="prestation"
                className={styles.saisie}
                value={v.prestation}
                onChange={(e) => changer("prestation", e.target.value)}
                onBlur={() => quitter("prestation")}
                aria-invalid={invalide("prestation")}
                aria-describedby={decrit("prestation")}
              >
                <option value="" disabled>
                  Choisir une prestation
                </option>
                {PRESTATIONS.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.libelle}
                  </option>
                ))}
              </select>
              <Chevron />
            </div>
            <Message id={idErreur("prestation")} texte={visible("prestation")} />
          </div>

          <fieldset aria-invalid={invalide("type")} aria-describedby={decrit("type")} className={styles.champ}>
            <legend className={styles.etiquette}>
              Type de projet <Facultatif />
            </legend>
            <Pilules
              nom="type"
              options={TYPES.map((t) => ({ id: t.id, texte: t.id === "autre" ? "Autre" : t.texte.charAt(0).toUpperCase() + t.texte.slice(1) }))}
              valeur={v.type}
              choisir={(x) => changer("type", x)}
            />
            <Message id={idErreur("type")} texte={visible("type")} />
          </fieldset>

          <div className={styles.duo}>
            <fieldset className={styles.champ} aria-describedby={decrit("pays")} aria-invalid={invalide("pays")}>
              <legend className={styles.etiquette}>Pays du projet</legend>
              <Pilules
                nom="pays"
                champ="pays"
                options={PAYS.map((p) => ({ id: p.id, texte: p.libelle }))}
                valeur={v.pays}
                choisir={(x) => changer("pays", x)}
                quitter={() => quitter("pays")}
              />
              <Message id={idErreur("pays")} texte={visible("pays")} />
            </fieldset>

            <div className={styles.champ}>
              <label htmlFor={id("ville")} className={styles.etiquette}>
                Ville ou commune <Facultatif />
              </label>
              <input
                id={id("ville")}
                data-champ="ville"
                aria-invalid={invalide("ville")}
                onBlur={() => quitter("ville")}
                aria-describedby={decrit("ville")}
                className={styles.saisie}
                value={v.ville}
                onChange={(e) => changer("ville", e.target.value)}
                autoComplete="address-level2"
                maxLength={120}
              />
              <Message id={idErreur("ville")} texte={visible("ville")} />
            </div>
          </div>

          <div className={styles.trio}>
            <div className={styles.champ}>
              <label htmlFor={id("surface")} className={styles.etiquette}>
                Surface <Facultatif />
              </label>
              <div className={styles.suffixeCadre}>
                <input
                  id={id("surface")}
                  data-champ="surface"
                  aria-invalid={invalide("surface")}
                  onBlur={() => quitter("surface")}
                  aria-describedby={decrit("surface", id("surface-unite"))}
                  className={styles.saisie}
                  value={v.surface}
                  onChange={(e) => changer("surface", milliers(e.target.value))}
                  inputMode="numeric"
                />
                <span id={id("surface-unite")} className={styles.suffixe}>
                  m²
                </span>
              </div>
              <Message id={idErreur("surface")} texte={visible("surface")} />
            </div>

            <div className={styles.champ}>
              <label htmlFor={id("budget")} className={styles.etiquette}>
                Budget indicatif <Facultatif />
              </label>
              <div className={styles.suffixeCadre}>
                <input
                  id={id("budget")}
                  data-champ="budget"
                  aria-invalid={invalide("budget")}
                  onBlur={() => quitter("budget")}
                  aria-describedby={decrit("budget", id("budget-unite"))}
                  className={styles.saisie}
                  value={v.budget}
                  onChange={(e) => changer("budget", milliers(e.target.value))}
                  inputMode="numeric"
                />
                <span id={id("budget-unite")} className={styles.suffixe}>
                  FCFA
                </span>
              </div>
              <Message id={idErreur("budget")} texte={visible("budget")} />
            </div>

            <div className={styles.champ}>
              <label htmlFor={id("delai")} className={styles.etiquette}>
                Délai souhaité <Facultatif />
              </label>
              <div className={styles.menuCadre}>
                <select
                  id={id("delai")}
                  data-champ="delai"
                  aria-invalid={invalide("delai")}
                  onBlur={() => quitter("delai")}
                  aria-describedby={decrit("delai")}
                  className={styles.saisie}
                  value={v.delai}
                  onChange={(e) => changer("delai", e.target.value)}
                >
                  <option value="">Non précisé</option>
                  {DELAIS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.texte}
                    </option>
                  ))}
                </select>
                <Chevron />
              </div>
              <Message id={idErreur("delai")} texte={visible("delai")} />
            </div>
          </div>

          <fieldset aria-invalid={invalide("avancement")} aria-describedby={decrit("avancement")} className={styles.champ}>
            <legend className={styles.etiquette}>
              Où en êtes-vous ? <Facultatif />
            </legend>
            <Pilules nom="avancement" options={AVANCEMENTS} valeur={v.avancement} choisir={basculer} multiple />
            <Message id={idErreur("avancement")} texte={visible("avancement")} />
          </fieldset>
          {suite(0, "Décrire mon besoin")}
        </fieldset>

        {/* ---------- 2. Le besoin ---------- */}
        <fieldset id={etapes[1].id} className={styles.groupe} data-etape="">
          <legend tabIndex={-1} className={styles.legende}>
            <span className={styles.numero}>02</span> Votre besoin
          </legend>
          {v.prestation && v.pays && (
            <p className={styles.rappel} key={v.prestation + v.pays}>
              {PRESTATIONS.find((p) => p.id === v.prestation)?.libelle} · {PAYS.find((p) => p.id === v.pays)?.libelle}
              <button type="button" onClick={() => rejoindre(etapes[0], true)}>
                Modifier le projet
              </button>
            </p>
          )}

          <div className={styles.champ}>
            <label htmlFor={id("besoin")} className={styles.etiquette}>
              Décrivez votre projet
            </label>
            <p id={id("besoin-aide")} className={styles.aide}>
              Ce que vous voulez construire ou faire étudier, où vous en êtes, ce qui compte pour vous.
            </p>
            {conseils && (
              <div className={styles.conseils}>
                <p className={styles.conseilsTitre}>Pensez à préciser</p>
                <ul className={styles.conseilsListe}>
                  {conseils.map((c) => (
                    <li key={c.amorce}>
                      <button type="button" className={styles.conseil} onClick={() => amorcer(c.amorce)}>
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          aria-hidden="true"
                        >
                          <path d="M12 5v14M5 12h14" />
                        </svg>
                        {c.texte}
                        <span className="sr-only"> : ajouter à la description</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
            <textarea
              ref={besoinRef}
              id={id("besoin")}
              data-champ="besoin"
              className={`${styles.saisie} ${styles.zone}`}
              value={v.besoin}
              onChange={(e) => changer("besoin", e.target.value)}
              onBlur={() => quitter("besoin")}
              rows={7}
              maxLength={BESOIN.max + 200}
              aria-invalid={invalide("besoin")}
              aria-describedby={decrit("besoin", `${id("besoin-aide")} ${id("besoin-compte")}`)}
            />
            <div className={styles.compteLigne}>
              <span className={styles.compteBarre} aria-hidden="true">
                <span
                  style={{ transform: `scaleX(${Math.min(1, v.besoin.trim().length / BESOIN.min)})` }}
                  data-ok={v.besoin.trim().length >= BESOIN.min || undefined}
                />
              </span>
              <p id={id("besoin-compte")} className={styles.compte} data-trop={v.besoin.trim().length > BESOIN.max || undefined}>
                {v.besoin.trim().length} / {BESOIN.max} caractères
              </p>
            </div>
            <Message id={idErreur("besoin")} texte={visible("besoin")} />
          </div>

          <div className={styles.champ}>
            <span id={id("pieces-titre")} className={styles.etiquette}>
              Documents <Facultatif />
            </span>
            <label
              className={styles.depot}
              data-survol={survol || undefined}
              data-invalide={visible("pieces") ? "" : undefined}
              onDragEnter={() => setSurvol(true)}
              onDragLeave={() => setSurvol(false)}
              onDrop={() => setSurvol(false)}
            >
              <input
                type="file"
                multiple
                accept={PIECES.accept}
                data-champ="pieces"
                onChange={(e: ChangeEvent<HTMLInputElement>) => {
                  ajouterPieces(e.target.files);
                  e.target.value = "";
                }}
                aria-labelledby={`${id("pieces-titre")} ${id("pieces-aide")}`}
                aria-describedby={decrit("pieces")}
                aria-invalid={invalide("pieces")}
              />
              <span className={styles.depotIcone} aria-hidden="true">
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" />
                  <path d="M20 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
                </svg>
              </span>
              <span id={id("pieces-aide")} className={styles.depotTexte}>
                <strong>{survol ? "Déposez vos documents ici" : "Ajoutez des plans, photos ou documents"}</strong>
                <span>Glissez-les ici ou choisissez-les. PDF, JPG, PNG ou WebP, 10 Mo au plus chacun, cinq au plus.</span>
              </span>
            </label>
            <ListePieces
              pieces={pieces}
              retirer={(i) => {
                corriger("pieces");
                setPieces((x) => x.filter((_, j) => j !== i));
              }}
            />
            <Message id={idErreur("pieces")} texte={visible("pieces")} />
          </div>
          {suite(1, "Indiquer mes coordonnées")}
        </fieldset>

        {/* ---------- 3. Les coordonnées ---------- */}
        <fieldset id={etapes[2].id} className={styles.groupe} data-etape="">
          <legend tabIndex={-1} className={styles.legende}>
            <span className={styles.numero}>03</span> Vous joindre
          </legend>

          <div className={styles.duo}>
            <div className={styles.champ}>
              <label htmlFor={id("nom")} className={styles.etiquette}>
                Nom et prénom
              </label>
              <input
                id={id("nom")}
                data-champ="nom"
                className={styles.saisie}
                value={v.nom}
                onChange={(e) => changer("nom", e.target.value)}
                onBlur={() => quitter("nom")}
                autoComplete="name"
                maxLength={120}
                aria-invalid={invalide("nom")}
                aria-describedby={decrit("nom")}
              />
              <Message id={idErreur("nom")} texte={visible("nom")} />
            </div>
            <div className={styles.champ}>
              <label htmlFor={id("organisation")} className={styles.etiquette}>
                Organisation <Facultatif />
              </label>
              <input
                id={id("organisation")}
                data-champ="organisation"
                aria-invalid={invalide("organisation")}
                onBlur={() => quitter("organisation")}
                aria-describedby={decrit("organisation")}
                className={styles.saisie}
                value={v.organisation}
                onChange={(e) => changer("organisation", e.target.value)}
                autoComplete="organization"
                maxLength={160}
              />
              <Message id={idErreur("organisation")} texte={visible("organisation")} />
            </div>
          </div>

          <div className={styles.duo}>
            <div className={styles.champ}>
              <label htmlFor={id("telephone")} className={styles.etiquette}>
                Téléphone
              </label>
              <div className={styles.telCadre} data-invalide={visible("telephone") ? "" : undefined}>
                <div className={styles.indicatif}>
                  <select aria-label="Indicatif du pays" value={v.indicatif} onChange={(e) => changer("indicatif", e.target.value)}>
                    {INDICATIFS.map((i) => (
                      <option key={i.id} value={i.id}>
                        {i.texte}
                      </option>
                    ))}
                  </select>
                  <Chevron />
                </div>
                <input
                  id={id("telephone")}
                  data-champ="telephone"
                  type="tel"
                  value={v.telephone}
                  onChange={(e) => changer("telephone", formaterTel(e.target.value, v.indicatif))}
                  onBlur={() => quitter("telephone")}
                  autoComplete={CHIFFRES_TEL[v.indicatif] ? "tel-national" : "tel"}
                  inputMode="tel"
                  placeholder={v.indicatif === "autre" ? "+…" : undefined}
                  aria-invalid={invalide("telephone")}
                  aria-describedby={decrit("telephone")}
                />
              </div>
              <Message id={idErreur("telephone")} texte={visible("telephone")} />
            </div>
            <div className={styles.champ}>
              <label htmlFor={id("courriel")} className={styles.etiquette}>
                E-mail
              </label>
              <input
                id={id("courriel")}
                data-champ="courriel"
                type="email"
                className={styles.saisie}
                value={v.courriel}
                onChange={(e) => changer("courriel", e.target.value.trimStart())}
                onBlur={() => quitter("courriel")}
                autoComplete="email"
                maxLength={190}
                aria-invalid={invalide("courriel")}
                aria-describedby={decrit("courriel")}
              />
              <Message id={idErreur("courriel")} texte={visible("courriel")} />
            </div>
          </div>

          <div className={styles.duo}>
            <fieldset aria-invalid={invalide("contact")} aria-describedby={decrit("contact")} className={styles.champ}>
              <legend className={styles.etiquette}>
                Comment pouvons-nous vous joindre ? <Facultatif />
              </legend>
              <Pilules nom="contact" options={CONTACTS} valeur={v.contact} choisir={(x) => changer("contact", x)} />
              <Message id={idErreur("contact")} texte={visible("contact")} />
            </fieldset>
            <fieldset aria-invalid={invalide("creneau")} aria-describedby={decrit("creneau")} className={styles.champ}>
              <legend className={styles.etiquette}>
                À quel moment ? <Facultatif />
              </legend>
              <Pilules nom="creneau" options={CRENEAUX} valeur={v.creneau} choisir={(x) => changer("creneau", x)} />
              <Message id={idErreur("creneau")} texte={visible("creneau")} />
            </fieldset>
          </div>

          {/* Piège à robots : invisible pour les visiteurs, ignoré par les lecteurs d'écran. */}
          <div className={styles.piege} aria-hidden="true">
            <label>
              Site web
              <input name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" />
            </label>
          </div>

          <div className={styles.champ}>
            <label className={styles.accord} data-invalide={visible("accord") ? "" : undefined}>
              <input
                type="checkbox"
                data-champ="accord"
                checked={v.accord}
                onChange={(e) => changer("accord", e.target.checked)}
                onBlur={() => quitter("accord")}
                aria-invalid={invalide("accord")}
                aria-describedby={decrit("accord")}
              />
              <span className={styles.case} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>J’accepte que KAÏA utilise ces informations pour étudier ma demande et me recontacter.</span>
            </label>
            <Message id={idErreur("accord")} texte={visible("accord")} />
            <LiensAccord />
          </div>
        </fieldset>

        {etat.nom === "echec" && (
          <div ref={alerteRef} tabIndex={-1} role="alert" className={styles.alerte}>
            <p>{MESSAGES_ECHEC[etat.raison]}</p>
            {etat.raison !== "validation" && etat.raison !== "trop" && (
              <div className={styles.alerteActions}>
                <a
                  href={`mailto:${coord.courriel}?subject=${encodeURIComponent("Demande de prestation")}&body=${encodeURIComponent(texteManuel)}`}
                  className={styles.secours}
                >
                  <IconeCourriel />
                  Envoyer par e-mail
                </a>
                <a href={`${coord.whatsapp}?text=${encodeURIComponent(texteManuel)}`} target="_blank" rel="noopener noreferrer" className={styles.secours}>
                  <IconeWhatsApp />
                  Envoyer sur WhatsApp
                </a>
              </div>
            )}
          </div>
        )}

        <div className={styles.envoi}>
          <button type="submit" className={styles.action} aria-disabled={envoiEnCours || undefined}>
            {envoiEnCours ? "Envoi en cours…" : "Envoyer ma demande"}
            <span className={styles.pastille} data-attente={envoiEnCours || undefined}>
              {envoiEnCours ? <span className={styles.roue} aria-hidden="true" /> : <Fleche />}
            </span>
          </button>
          <p className={styles.statut} role="status">
            {tente && aCompleter > 0 && etat.nom === "saisie" ? `${aCompleter} réponse${aCompleter > 1 ? "s" : ""} à compléter.` : ""}
          </p>
        </div>
      </form>
    </div>
  );
}
