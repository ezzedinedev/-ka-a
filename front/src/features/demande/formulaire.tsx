"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { IconeCourriel, IconeTelephone, IconeWhatsApp } from "@/components/icones/icones";
import { COORDONNEES } from "@/features/accueil/coordonnees";
import { envoyerDemande, type ResultatEnvoi } from "./envoi";
import { CLE_PROFIL, DELAIS, PAYS, PRESTATIONS, PROFILS, TYPES } from "./options";
import styles from "./formulaire.module.css";

/*
 * Demande de prestation (cahier des charges §5.3). Le formulaire recueille le profil, la prestation,
 * le type et le lieu du projet, le délai, un budget indicatif, le besoin, des pièces jointes et les
 * coordonnées. À gauche, une phrase reprend les réponses au fil de la saisie : la même que celle de
 * l'accueil, qui se complète. Les contrôles faits ici aident le visiteur ; l'API refait tout.
 */

type Valeurs = {
  profil: string;
  prestation: string;
  type: string;
  pays: string;
  ville: string;
  delai: string;
  budget: string;
  besoin: string;
  nom: string;
  organisation: string;
  telephone: string;
  courriel: string;
  accord: boolean;
};
type Champ = keyof Valeurs | "pieces";
type Erreurs = Partial<Record<Champ, string>>;
type Etat = { nom: "saisie" } | { nom: "envoi" } | { nom: "envoyee" } | { nom: "echec"; raison: Exclude<ResultatEnvoi, { ok: true }>["raison"] };

export type Prerempli = Partial<Pick<Valeurs, "profil" | "prestation" | "pays">>;

/** Pièces jointes : proposition à valider avec KAÏA, la limite réelle est celle de l'API. */
const PIECES = { max: 5, octets: 10 * 1024 * 1024, types: ["application/pdf", "image/jpeg", "image/png", "image/webp"], accept: ".pdf,.jpg,.jpeg,.png,.webp" };
const BESOIN = { min: 20, max: 3000 };

/** Ordre des champs à l'écran : le premier en erreur reçoit le focus. */
const ORDRE: Champ[] = ["profil", "prestation", "type", "pays", "ville", "delai", "budget", "besoin", "pieces", "nom", "organisation", "telephone", "courriel", "accord"];

/** Noms des champs envoyés à l'API (et renvoyés par elle en cas d'erreur 422). */
const NOMS_API: Record<Exclude<Champ, "pieces" | "accord">, string> = {
  profil: "profil",
  prestation: "prestation",
  type: "type_projet",
  pays: "pays",
  ville: "ville",
  delai: "delai",
  budget: "budget",
  besoin: "description",
  nom: "nom",
  organisation: "organisation",
  telephone: "telephone",
  courriel: "email",
};

const MESSAGES_ECHEC: Record<Exclude<Etat, { nom: "saisie" | "envoi" | "envoyee" }>["raison"], string> = {
  "non-branche": "L’envoi en ligne n’est pas encore ouvert : votre demande n’a pas été transmise. Vos réponses sont conservées ; vous pouvez nous les envoyer par e-mail en un clic, ou nous écrire sur WhatsApp.",
  reseau: "La connexion a échoué. Vérifiez votre réseau, puis renvoyez : vos réponses sont conservées.",
  serveur: "Le service n’a pas pu enregistrer votre demande. Réessayez dans quelques minutes, ou écrivez-nous directement.",
  trop: "Plusieurs envois ont été faits en peu de temps. Patientez une minute avant de renvoyer.",
  validation: "Certaines réponses ont été refusées par le service : elles sont signalées dans le formulaire.",
};

const DELAI_PHRASE: Record<string, string> = {
  "des-que-possible": "à lancer dès que possible",
  "3-mois": "à lancer dans les trois mois",
  "6-mois": "à lancer dans les six mois",
  "plus-tard": "à lancer plus tard",
};

function verifier(v: Valeurs, pieces: File[]): Erreurs {
  const e: Erreurs = {};
  if (!PROFILS.some((p) => p.id === v.profil)) e.profil = "Dites-nous qui vous êtes.";
  if (!PRESTATIONS.some((p) => p.id === v.prestation)) e.prestation = "Choisissez la prestation souhaitée.";
  if (!PAYS.some((p) => p.id === v.pays)) e.pays = "Indiquez le pays du projet.";
  const besoin = v.besoin.trim();
  if (besoin.length < BESOIN.min) e.besoin = `Décrivez votre besoin en quelques phrases (${BESOIN.min} caractères au moins).`;
  else if (besoin.length > BESOIN.max) e.besoin = `Votre description dépasse ${BESOIN.max} caractères : raccourcissez-la, ou joignez un document.`;
  if (v.nom.trim().length < 2) e.nom = "Indiquez votre nom.";
  const chiffres = v.telephone.replace(/\D/g, "");
  if (!/^[+\d\s().-]+$/.test(v.telephone.trim()) || chiffres.length < 8 || chiffres.length > 15)
    e.telephone = "Indiquez un numéro joignable, avec l’indicatif du pays (par exemple +225).";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.courriel.trim())) e.courriel = "Indiquez une adresse e-mail valide.";
  if (!v.accord) e.accord = "Votre accord est nécessaire pour que KAÏA puisse vous répondre.";
  if (pieces.length > PIECES.max) e.pieces = `Cinq documents au plus.`;
  else if (pieces.some((f) => !PIECES.types.includes(f.type))) e.pieces = "Seuls les fichiers PDF, JPG, PNG et WebP sont acceptés.";
  else if (pieces.some((f) => f.size > PIECES.octets)) e.pieces = "Chaque document doit peser 10 Mo au plus.";
  return e;
}

function taille(octets: number) {
  return octets < 1024 * 1024 ? `${Math.max(1, Math.round(octets / 1024))} Ko` : `${(octets / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`;
}

/* ---------------------------------------------------------------------- */
/* La phrase qui se complète                                               */
/* ---------------------------------------------------------------------- */

function Mot({ children, vide }: { children: ReactNode; vide: string }) {
  return children ? <span className={styles.recitPlein}>{children}</span> : <span className={styles.recitVide}>{vide}</span>;
}

function Recit({ v }: { v: Valeurs }) {
  const profil = PROFILS.find((p) => p.id === v.profil);
  const nous = profil && profil.id !== "particulier";
  const prestation = PRESTATIONS.find((p) => p.id === v.prestation);
  const type = TYPES.find((t) => t.id === v.type);
  const pays = PAYS.find((p) => p.id === v.pays);
  const ville = v.ville.trim();
  const delai = DELAI_PHRASE[v.delai];
  return (
    <p className={styles.recit}>
      {nous ? "Nous sommes " : "Je suis "}
      <Mot vide="…">{profil?.texte}</Mot> {nous ? "et nous cherchons" : "et je cherche"} un accompagnement en{" "}
      <Mot vide="…">{prestation?.texte}</Mot> pour un projet{type ? <> <span className={styles.recitPlein}>{type.texte}</span></> : null}{" "}
      <Mot vide="…">{pays?.texte}</Mot>
      {ville ? (
        <>
          , à <span className={styles.recitPlein}>{ville}</span>
        </>
      ) : null}
      {delai ? (
        <>
          , <span className={styles.recitPlein}>{delai}</span>
        </>
      ) : null}
      .
    </p>
  );
}

/* ---------------------------------------------------------------------- */
/* Pièces de formulaire                                                    */
/* ---------------------------------------------------------------------- */

function Message({ id, texte }: { id: string; texte?: string }) {
  return texte ? (
    <p id={id} className={styles.erreur}>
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

function Contacts() {
  return (
    <ul className={styles.contacts} aria-label="Nous joindre directement">
      <li>
        <a href={COORDONNEES.telephone.lien} className={styles.contact}>
          <span className={styles.icone}>
            <IconeTelephone />
          </span>
          {COORDONNEES.telephone.affiche}
        </a>
      </li>
      <li>
        <a href={`mailto:${COORDONNEES.courriel}`} className={styles.contact}>
          <span className={styles.icone}>
            <IconeCourriel />
          </span>
          {COORDONNEES.courriel}
        </a>
      </li>
      <li>
        <a href={COORDONNEES.whatsapp} target="_blank" rel="noopener noreferrer" className={styles.contact}>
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
  const [v, setV] = useState<Valeurs>({
    profil: prerempli.profil ?? "",
    prestation: prerempli.prestation ?? "",
    type: "",
    pays: prerempli.pays ?? "",
    ville: "",
    delai: "",
    budget: "",
    besoin: "",
    nom: "",
    organisation: "",
    telephone: "",
    courriel: "",
    accord: false,
  });
  const [pieces, setPieces] = useState<File[]>([]);
  const [vus, setVus] = useState<ReadonlySet<Champ>>(new Set());
  const [tente, setTente] = useState(false);
  const [serveur, setServeur] = useState<Erreurs>({});
  const [etat, setEtat] = useState<Etat>({ nom: "saisie" });
  const [survol, setSurvol] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const confirmationRef = useRef<HTMLHeadingElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  const uid = useId();
  const id = (c: Champ) => `${uid}-${c}`;
  const idErreur = (c: Champ) => `${uid}-${c}-erreur`;

  // Le profil choisi au premier écran, s'il n'est pas déjà dans l'adresse.
  useEffect(() => {
    if (prerempli.profil) return;
    try {
      const garde = localStorage.getItem(CLE_PROFIL);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du stockage après l'hydratation
      if (PROFILS.some((p) => p.id === garde)) setV((x) => (x.profil ? x : { ...x, profil: garde! }));
    } catch {
      // stockage indisponible
    }
  }, [prerempli.profil]);

  useEffect(() => {
    if (etat.nom === "envoyee") confirmationRef.current?.focus();
    if (etat.nom === "echec") alerteRef.current?.focus();
  }, [etat]);

  const locales = verifier(v, pieces);
  const aCompleter = Object.keys(locales).length;
  const erreurs: Erreurs = { ...locales, ...serveur };
  const visible = (c: Champ) => (tente || vus.has(c) ? erreurs[c] : undefined);
  const decrit = (c: Champ, aide?: string) => [aide, visible(c) ? idErreur(c) : undefined].filter(Boolean).join(" ") || undefined;

  const changer = <K extends keyof Valeurs>(cle: K, valeur: Valeurs[K]) => {
    setV((x) => ({ ...x, [cle]: valeur }));
    if (serveur[cle])
      setServeur((x) => {
        const reste = { ...x };
        delete reste[cle];
        return reste;
      });
    if (cle === "profil") {
      try {
        localStorage.setItem(CLE_PROFIL, String(valeur));
      } catch {
        // idem
      }
    }
  };
  const quitter = (c: Champ) => setVus((s) => (s.has(c) ? s : new Set(s).add(c)));

  const ajouterPieces = (e: ChangeEvent<HTMLInputElement>) => {
    const nouvelles = Array.from(e.target.files ?? []);
    e.target.value = "";
    setPieces((x) => [...x, ...nouvelles.filter((f) => !x.some((y) => y.name === f.name && y.size === f.size))]);
    quitter("pieces");
  };

  const mailto = () => {
    const ligne = (t: string, val: string) => (val ? `${t} : ${val}\n` : "");
    const corps =
      ligne("Profil", PROFILS.find((p) => p.id === v.profil)?.libelle ?? "") +
      ligne("Prestation", PRESTATIONS.find((p) => p.id === v.prestation)?.libelle ?? "") +
      ligne("Type de projet", TYPES.find((t) => t.id === v.type)?.texte ?? "") +
      ligne("Lieu", [v.ville.trim(), PAYS.find((p) => p.id === v.pays)?.libelle].filter(Boolean).join(", ")) +
      ligne("Délai", DELAIS.find((d) => d.id === v.delai)?.texte ?? "") +
      ligne("Budget indicatif", v.budget.trim()) +
      `\n${v.besoin.trim()}\n\n` +
      ligne("Nom", v.nom.trim()) +
      ligne("Organisation", v.organisation.trim()) +
      ligne("Téléphone", v.telephone.trim());
    return `mailto:${COORDONNEES.courriel}?subject=${encodeURIComponent("Demande de prestation")}&body=${encodeURIComponent(corps)}`;
  };

  const envoyer = async (e: FormEvent) => {
    e.preventDefault();
    if (etat.nom === "envoi") return;
    setTente(true);
    const premier = ORDRE.find((c) => locales[c]);
    if (premier) {
      const el = formRef.current?.querySelector<HTMLElement>(`[data-champ="${premier}"]`);
      el?.focus();
      return;
    }
    const donnees = new FormData();
    for (const [champ, nomApi] of Object.entries(NOMS_API) as [keyof typeof NOMS_API, string][]) {
      const valeur = String(v[champ]).trim();
      if (valeur) donnees.append(nomApi, valeur);
    }
    donnees.append("accord", "1");
    donnees.append("site_web", (formRef.current?.elements.namedItem("site_web") as HTMLInputElement | null)?.value ?? "");
    pieces.forEach((f) => donnees.append("pieces[]", f));

    setEtat({ nom: "envoi" });
    const resultat = await envoyerDemande(donnees);
    if (resultat.ok) {
      setEtat({ nom: "envoyee" });
      return;
    }
    if (resultat.raison === "validation") {
      const retour: Erreurs = {};
      for (const [champ, nomApi] of Object.entries(NOMS_API) as [Champ, string][]) {
        const msg = resultat.erreurs[nomApi]?.[0];
        if (msg) retour[champ] = msg;
      }
      if (Object.keys(resultat.erreurs).some((k) => k.startsWith("pieces"))) retour.pieces = "Un document a été refusé par le service.";
      setServeur(retour);
    }
    setEtat({ nom: "echec", raison: resultat.raison });
  };

  if (etat.nom === "envoyee") {
    return (
      <div className={styles.grille}>
        <div className={styles.colonneRecit}>
          {entete}
          <div className={styles.recitCadre}>
            <Recit v={v} />
          </div>
        </div>
        <section className={styles.confirmation} aria-labelledby={`${uid}-merci`}>
          <span className={styles.coche} aria-hidden="true">
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <h2 ref={confirmationRef} id={`${uid}-merci`} tabIndex={-1} className={styles.confirmationTitre}>
            Votre demande est envoyée.
          </h2>
          <p className={styles.confirmationTexte}>
            Merci{v.nom.trim() ? `, ${v.nom.trim()}` : ""}. L’équipe de KAÏA l’étudie et vous recontacte par téléphone ou par e-mail.
          </p>
          <Link href="/" className={styles.retour}>
            Revenir à l’accueil
          </Link>
        </section>
      </div>
    );
  }

  const envoiEnCours = etat.nom === "envoi";

  return (
    <div className={styles.grille}>
      <div className={styles.colonneRecit}>
        {entete}
        <div className={styles.recitCadre} aria-hidden="true">
          <Recit v={v} />
        </div>
        <p className={styles.direct}>Vous préférez nous parler directement ?</p>
        <Contacts />
      </div>

      <form ref={formRef} className={styles.formulaire} onSubmit={envoyer} noValidate aria-describedby={`${uid}-note`}>
        <p id={`${uid}-note`} className={styles.note}>
          Toutes les réponses sont nécessaires, sauf celles marquées « facultatif ».
        </p>

        {/* ---------- 1. Le projet ---------- */}
        <fieldset className={styles.groupe}>
          <legend className={styles.legende}>
            <span className={styles.numero}>01</span> Votre projet
          </legend>

          <fieldset className={styles.champ} aria-describedby={decrit("profil")} aria-invalid={visible("profil") ? true : undefined}>
            <legend className={styles.etiquette}>Vous êtes</legend>
            <div className={styles.pilules}>
              {PROFILS.map((p, i) => (
                <label key={p.id} className={styles.pilule}>
                  <input
                    type="radio"
                    name="profil"
                    value={p.id}
                    checked={v.profil === p.id}
                    onChange={() => changer("profil", p.id)}
                    onBlur={() => quitter("profil")}
                    data-champ={i === 0 ? "profil" : undefined}
                  />
                  <span>{p.libelle}</span>
                </label>
              ))}
            </div>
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
                aria-invalid={visible("prestation") ? true : undefined}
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

          <fieldset className={styles.champ}>
            <legend className={styles.etiquette}>
              Type de projet <span className={styles.facultatif}>facultatif</span>
            </legend>
            <div className={styles.pilules}>
              {TYPES.map((t, i) => (
                <label key={t.id} className={styles.pilule}>
                  <input
                    type="radio"
                    name="type"
                    value={t.id}
                    checked={v.type === t.id}
                    onChange={() => changer("type", t.id)}
                    // Un second clic sur le type choisi le retire : le champ est facultatif.
                    onClick={() => v.type === t.id && changer("type", "")}
                    data-champ={i === 0 ? "type" : undefined}
                  />
                  <span>{t.id === "autre" ? "Autre" : t.texte.charAt(0).toUpperCase() + t.texte.slice(1)}</span>
                </label>
              ))}
            </div>
          </fieldset>

          <div className={styles.duo}>
            <fieldset className={styles.champ} aria-describedby={decrit("pays")} aria-invalid={visible("pays") ? true : undefined}>
              <legend className={styles.etiquette}>Pays du projet</legend>
              <div className={styles.pilules}>
                {PAYS.map((p, i) => (
                  <label key={p.id} className={styles.pilule}>
                    <input
                      type="radio"
                      name="pays"
                      value={p.id}
                      checked={v.pays === p.id}
                      onChange={() => changer("pays", p.id)}
                      onBlur={() => quitter("pays")}
                      data-champ={i === 0 ? "pays" : undefined}
                    />
                    <span>{p.libelle}</span>
                  </label>
                ))}
              </div>
              <Message id={idErreur("pays")} texte={visible("pays")} />
            </fieldset>

            <div className={styles.champ}>
              <label htmlFor={id("ville")} className={styles.etiquette}>
                Ville ou commune <span className={styles.facultatif}>facultatif</span>
              </label>
              <input
                id={id("ville")}
                data-champ="ville"
                className={styles.saisie}
                value={v.ville}
                onChange={(e) => changer("ville", e.target.value)}
                autoComplete="address-level2"
                maxLength={120}
              />
            </div>
          </div>

          <div className={styles.duo}>
            <div className={styles.champ}>
              <label htmlFor={id("delai")} className={styles.etiquette}>
                Délai souhaité <span className={styles.facultatif}>facultatif</span>
              </label>
              <div className={styles.menuCadre}>
                <select id={id("delai")} data-champ="delai" className={styles.saisie} value={v.delai} onChange={(e) => changer("delai", e.target.value)}>
                  <option value="">Non précisé</option>
                  {DELAIS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.texte}
                    </option>
                  ))}
                </select>
                <Chevron />
              </div>
            </div>

            <div className={styles.champ}>
              <label htmlFor={id("budget")} className={styles.etiquette}>
                Budget indicatif <span className={styles.facultatif}>facultatif</span>
              </label>
              <div className={styles.suffixeCadre}>
                <input
                  id={id("budget")}
                  data-champ="budget"
                  className={styles.saisie}
                  value={v.budget}
                  onChange={(e) => changer("budget", e.target.value)}
                  inputMode="numeric"
                  maxLength={60}
                  aria-describedby={`${uid}-budget-unite`}
                />
                <span id={`${uid}-budget-unite`} className={styles.suffixe}>
                  FCFA
                </span>
              </div>
            </div>
          </div>
        </fieldset>

        {/* ---------- 2. Le besoin ---------- */}
        <fieldset className={styles.groupe}>
          <legend className={styles.legende}>
            <span className={styles.numero}>02</span> Votre besoin
          </legend>

          <div className={styles.champ}>
            <label htmlFor={id("besoin")} className={styles.etiquette}>
              Décrivez votre projet
            </label>
            <p id={`${uid}-besoin-aide`} className={styles.aide}>
              Ce que vous voulez construire ou faire étudier, où vous en êtes, ce qui compte pour vous.
            </p>
            <textarea
              id={id("besoin")}
              data-champ="besoin"
              className={`${styles.saisie} ${styles.zone}`}
              value={v.besoin}
              onChange={(e) => changer("besoin", e.target.value)}
              onBlur={() => quitter("besoin")}
              rows={6}
              maxLength={BESOIN.max + 200}
              aria-invalid={visible("besoin") ? true : undefined}
              aria-describedby={decrit("besoin", `${uid}-besoin-aide ${uid}-besoin-compte`)}
            />
            <p id={`${uid}-besoin-compte`} className={styles.compte} data-trop={v.besoin.trim().length > BESOIN.max || undefined}>
              {v.besoin.trim().length} / {BESOIN.max} caractères
            </p>
            <Message id={idErreur("besoin")} texte={visible("besoin")} />
          </div>

          <div className={styles.champ}>
            <span id={`${uid}-pieces-titre`} className={styles.etiquette}>
              Documents <span className={styles.facultatif}>facultatif</span>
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
                onChange={ajouterPieces}
                aria-labelledby={`${uid}-pieces-titre ${uid}-pieces-aide`}
                aria-describedby={decrit("pieces")}
                aria-invalid={visible("pieces") ? true : undefined}
              />
              <span className={styles.depotIcone} aria-hidden="true">
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 15V3m0 0L7.5 7.5M12 3l4.5 4.5" />
                  <path d="M20 15v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3" />
                </svg>
              </span>
              <span id={`${uid}-pieces-aide`} className={styles.depotTexte}>
                <strong>Ajouter des plans, photos ou documents</strong>
                <span>PDF, JPG, PNG ou WebP, 10 Mo au plus chacun, cinq au plus.</span>
              </span>
            </label>
            {pieces.length > 0 && (
              <ul className={styles.pieces} aria-label="Documents ajoutés">
                {pieces.map((f, i) => (
                  <li key={`${f.name}-${f.size}`} className={styles.piece}>
                    <span className={styles.pieceNom}>{f.name}</span>
                    <span className={styles.pieceTaille}>{taille(f.size)}</span>
                    <button type="button" className={styles.retirer} onClick={() => setPieces((x) => x.filter((_, j) => j !== i))}>
                      Retirer<span className="sr-only"> {f.name}</span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
            <Message id={idErreur("pieces")} texte={visible("pieces")} />
          </div>
        </fieldset>

        {/* ---------- 3. Les coordonnées ---------- */}
        <fieldset className={styles.groupe}>
          <legend className={styles.legende}>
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
                aria-invalid={visible("nom") ? true : undefined}
                aria-describedby={decrit("nom")}
              />
              <Message id={idErreur("nom")} texte={visible("nom")} />
            </div>
            <div className={styles.champ}>
              <label htmlFor={id("organisation")} className={styles.etiquette}>
                Organisation <span className={styles.facultatif}>facultatif</span>
              </label>
              <input
                id={id("organisation")}
                data-champ="organisation"
                className={styles.saisie}
                value={v.organisation}
                onChange={(e) => changer("organisation", e.target.value)}
                autoComplete="organization"
                maxLength={160}
              />
            </div>
          </div>

          <div className={styles.duo}>
            <div className={styles.champ}>
              <label htmlFor={id("telephone")} className={styles.etiquette}>
                Téléphone
              </label>
              <input
                id={id("telephone")}
                data-champ="telephone"
                type="tel"
                className={styles.saisie}
                value={v.telephone}
                onChange={(e) => changer("telephone", e.target.value)}
                onBlur={() => quitter("telephone")}
                autoComplete="tel"
                inputMode="tel"
                maxLength={30}
                aria-invalid={visible("telephone") ? true : undefined}
                aria-describedby={decrit("telephone")}
              />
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
                onChange={(e) => changer("courriel", e.target.value)}
                onBlur={() => quitter("courriel")}
                autoComplete="email"
                maxLength={190}
                aria-invalid={visible("courriel") ? true : undefined}
                aria-describedby={decrit("courriel")}
              />
              <Message id={idErreur("courriel")} texte={visible("courriel")} />
            </div>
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
                aria-invalid={visible("accord") ? true : undefined}
                aria-describedby={decrit("accord")}
              />
              <span className={styles.case} aria-hidden="true">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                  <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </span>
              <span>
                J’accepte que KAÏA utilise ces informations pour étudier ma demande et me recontacter.{" "}
                <Link href="/confidentialite" className={styles.lienTexte}>
                  Données personnelles
                </Link>
              </span>
            </label>
            <Message id={idErreur("accord")} texte={visible("accord")} />
          </div>
        </fieldset>

        {etat.nom === "echec" && (
          <div ref={alerteRef} tabIndex={-1} role="alert" className={styles.alerte}>
            <p>{MESSAGES_ECHEC[etat.raison]}</p>
            {etat.raison !== "validation" && etat.raison !== "trop" && (
              <a href={mailto()} className={styles.lienTexte}>
                Envoyer ma demande par e-mail
              </a>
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
