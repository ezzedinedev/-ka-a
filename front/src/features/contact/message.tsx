"use client";

import { LiensAccord } from "@/features/informations/liens-accord";
import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import { IconeCourriel, IconeWhatsApp } from "@/components/icones/icones";
import { useCoordonnees } from "@/features/contenus/contexte";
import { envoyerMessage, type ResultatEnvoi } from "@/features/demande/envoi";
import f from "@/features/demande/formulaire.module.css";

/*
 * Formulaire de la page Contact (cahier des charges §3.2 : « coordonnées, localisation, formulaire »).
 * Il sert aux messages qui ne sont pas une demande de prestation : celle-ci a son propre formulaire.
 * Mêmes règles que la demande : erreurs montrées après un essai d'envoi ou à la sortie d'un champ,
 * focus sur le premier champ à corriger, aucun envoi perdu en silence tant que l'API n'est pas branchée.
 */

const OBJETS = [
  { id: "question", texte: "Une question" },
  { id: "partenariat", texte: "Un partenariat" },
  { id: "candidature", texte: "Une candidature" },
  { id: "presse", texte: "La presse" },
  { id: "autre", texte: "Autre chose" },
] as const;

type Valeurs = { objet: string; nom: string; courriel: string; telephone: string; message: string; accord: boolean };
type Champ = keyof Valeurs;
type Raison = Exclude<ResultatEnvoi, { ok: true }>["raison"];

const VIDE: Valeurs = { objet: "", nom: "", courriel: "", telephone: "", message: "", accord: false };
const ORDRE: Champ[] = ["objet", "nom", "courriel", "telephone", "message", "accord"];
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;

const ECHECS: Record<Raison, string> = {
  "non-branche": "L’envoi en ligne est indisponible. Vous pouvez nous transmettre votre message par e-mail ou sur WhatsApp.",
  reseau: "La connexion a été interrompue. Vérifiez votre connexion et réessayez.",
  serveur: "Nous n’avons pas pu enregistrer votre message. Réessayez dans quelques minutes ou contactez-nous directement.",
  trop: "Vous avez effectué plusieurs envois. Patientez avant de réessayer.",
  validation: "Vérifiez les champs signalés avant de renvoyer votre message.",
};

function verifier(v: Valeurs): Partial<Record<Champ, string>> {
  const e: Partial<Record<Champ, string>> = {};
  if (!v.objet) e.objet = "Choisissez l’objet de votre message.";
  if (v.nom.trim().length < 2) e.nom = "Indiquez votre nom.";
  if (v.telephone.trim() && !/^\+?[\d ]+$/.test(v.telephone.trim())) e.telephone = "Indiquez un numéro de téléphone valide ou laissez ce champ vide.";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.courriel.trim())) e.courriel = "Indiquez une adresse e-mail valide, par exemple nom@domaine.com.";
  const n = v.message.trim().length;
  if (n < MESSAGE_MIN) e.message = `Écrivez au moins ${MESSAGE_MIN} caractères.`;
  else if (n > MESSAGE_MAX) e.message = `Votre message dépasse ${MESSAGE_MAX} caractères.`;
  if (!v.accord) e.accord = "Votre accord est nécessaire pour que nous puissions vous répondre.";
  return e;
}

function Erreur({ id, texte }: { id: string; texte?: string }) {
  return texte ? (
    <p id={id} className={f.erreur}>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7.5v5.5M12 16.5v.01" />
      </svg>
      {texte}
    </p>
  ) : null;
}

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function FormulaireMessage() {
  const coord = useCoordonnees();
  const base = useId();
  const id = (c: string) => `${base}-${c}`;
  const formRef = useRef<HTMLFormElement>(null);
  const alerteRef = useRef<HTMLDivElement>(null);
  const merciRef = useRef<HTMLHeadingElement>(null);

  const [v, setV] = useState<Valeurs>(VIDE);
  const [vus, setVus] = useState<Partial<Record<Champ, boolean>>>({});
  const [tente, setTente] = useState(false);
  const [serveur, setServeur] = useState<Partial<Record<Champ, string>>>({});
  const [etat, setEtat] = useState<{ nom: "saisie" } | { nom: "envoi" } | { nom: "echec"; raison: Raison } | { nom: "envoye" }>({ nom: "saisie" });

  const erreurs = verifier(v);
  const visible = (c: Champ) => serveur[c] ?? (tente || vus[c] ? erreurs[c] : undefined);
  const invalide = (c: Champ) => (visible(c) ? true : undefined);
  const decrit = (c: Champ, aide?: string) => [aide, visible(c) ? id(`${c}-erreur`) : undefined].filter(Boolean).join(" ") || undefined;
  const aCompleter = Object.keys(erreurs).length;

  const changer = <K extends keyof Valeurs>(cle: K, valeur: Valeurs[K]) => {
    setV((x) => ({ ...x, [cle]: valeur }));
    if (etat.nom === "echec") setEtat({ nom: "saisie" });
    if (cle in serveur) setServeur((s) => ({ ...s, [cle]: undefined }));
  };
  const quitter = (c: Champ) => setVus((x) => ({ ...x, [c]: true }));

  useEffect(() => {
    if (etat.nom === "echec") {
      const champ = etat.raison === "validation" && ORDRE.find((c) => serveur[c]);
      const cible = champ ? formRef.current?.querySelector<HTMLElement>(`[data-champ="${champ}"]`) : null;
      (cible ?? alerteRef.current)?.focus();
    }
    if (etat.nom === "envoye") merciRef.current?.focus();
  }, [etat, serveur]);

  const texteManuel = [
    `Objet : ${OBJETS.find((o) => o.id === v.objet)?.texte ?? "non précisé"}`,
    `Nom : ${v.nom.trim()}`,
    `E-mail : ${v.courriel.trim()}`,
    v.telephone.trim() ? `Téléphone : ${v.telephone.trim()}` : null,
    "",
    v.message.trim(),
  ]
    .filter((l) => l !== null)
    .join("\n");

  async function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (etat.nom === "envoi") return;
    setTente(true);
    const premier = ORDRE.find((c) => erreurs[c] || serveur[c]);
    if (premier) {
      formRef.current?.querySelector<HTMLElement>(`[data-champ="${premier}"]`)?.focus();
      return;
    }
    setEtat({ nom: "envoi" });
    const donnees = new FormData();
    donnees.set("objet", v.objet);
    donnees.set("nom", v.nom.trim());
    donnees.set("courriel", v.courriel.trim());
    donnees.set("telephone", v.telephone.trim());
    donnees.set("message", v.message.trim());
    donnees.set("accord", "1");
    donnees.set("site_web", (formRef.current?.elements.namedItem("site_web") as HTMLInputElement | null)?.value ?? "");
    const r = await envoyerMessage(donnees);
    if (r.ok) {
      setEtat({ nom: "envoye" });
      return;
    }
    if (r.raison === "validation") {
      const s: Partial<Record<Champ, string>> = {};
      for (const c of ORDRE) if (r.erreurs[c]?.[0]) s[c] = r.erreurs[c][0];
      setServeur(s);
    }
    setEtat({ nom: "echec", raison: r.raison });
  }

  if (etat.nom === "envoye") {
    return (
      <div className={f.confirmation}>
        <span className={f.coche} aria-hidden="true">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
        <h3 ref={merciRef} tabIndex={-1} className={f.confirmationTitre}>
          Message envoyé
        </h3>
        <p className={f.confirmationTexte}>
          {v.telephone.trim() ? "Notre équipe vous répondra par e-mail ou par téléphone." : `Notre équipe vous répondra à l’adresse ${v.courriel.trim()}.`}
        </p>
        <button
          type="button"
          className={f.lienTexte}
          onClick={() => {
            setV(VIDE);
            setVus({});
            setTente(false);
            setEtat({ nom: "saisie" });
          }}
        >
          Écrire un autre message
        </button>
      </div>
    );
  }

  const enCours = etat.nom === "envoi";
  const longueur = v.message.trim().length;

  return (
    <form ref={formRef} noValidate onSubmit={soumettre} className={f.groupe} aria-describedby={id("note")} aria-busy={enCours}>
      <noscript>
        <p>
          Activez JavaScript pour envoyer le formulaire ou écrivez-nous à{" "}
          <a className={f.lienTexte} href={`mailto:${coord.courriel}`}>
            {coord.courriel}
          </a>
          .
        </p>
      </noscript>
      <p id={id("note")} className={f.note}>
        Tous les champs sont obligatoires, sauf le téléphone.
      </p>

      <fieldset className={f.champ} aria-describedby={decrit("objet")} aria-invalid={invalide("objet")}>
        <legend className={f.etiquette}>Objet du message</legend>
        <div className={f.pilules}>
          {OBJETS.map((o, i) => (
            <label key={o.id} className={f.pilule}>
              <input
                type="radio"
                name="objet"
                value={o.id}
                checked={v.objet === o.id}
                onChange={() => changer("objet", o.id)}
                onBlur={() => quitter("objet")}
                data-champ={i === 0 ? "objet" : undefined}
              />
              <span>{o.texte}</span>
            </label>
          ))}
        </div>
        <Erreur id={id("objet-erreur")} texte={visible("objet")} />
      </fieldset>

      <div className={f.duo}>
        <div className={f.champ}>
          <label htmlFor={id("nom")} className={f.etiquette}>
            Nom et prénom
          </label>
          <input
            id={id("nom")}
            data-champ="nom"
            className={f.saisie}
            value={v.nom}
            onChange={(e) => changer("nom", e.target.value)}
            onBlur={() => quitter("nom")}
            autoComplete="name"
            maxLength={120}
            aria-invalid={invalide("nom")}
            aria-describedby={decrit("nom")}
          />
          <Erreur id={id("nom-erreur")} texte={visible("nom")} />
        </div>
        <div className={f.champ}>
          <label htmlFor={id("courriel")} className={f.etiquette}>
            E-mail
          </label>
          <input
            id={id("courriel")}
            data-champ="courriel"
            type="email"
            className={f.saisie}
            value={v.courriel}
            onChange={(e) => changer("courriel", e.target.value.trimStart())}
            onBlur={() => quitter("courriel")}
            autoComplete="email"
            maxLength={190}
            aria-invalid={invalide("courriel")}
            aria-describedby={decrit("courriel")}
          />
          <Erreur id={id("courriel-erreur")} texte={visible("courriel")} />
        </div>
      </div>

      <div className={f.champ}>
        <label htmlFor={id("telephone")} className={f.etiquette}>
          Téléphone <span className={f.facultatif}>facultatif</span>
        </label>
        <input
          id={id("telephone")}
          data-champ="telephone"
          onBlur={() => quitter("telephone")}
          aria-invalid={invalide("telephone")}
          aria-describedby={decrit("telephone")}
          type="tel"
          inputMode="tel"
          className={f.saisie}
          value={v.telephone}
          onChange={(e) => changer("telephone", e.target.value.replace(/[^\d+ ]/g, ""))}
          autoComplete="tel"
          maxLength={24}
          placeholder="+225 ou +226…"
        />
        <Erreur id={id("telephone-erreur")} texte={visible("telephone")} />
      </div>

      <div className={f.champ}>
        <label htmlFor={id("message")} className={f.etiquette}>
          Votre message
        </label>
        <textarea
          id={id("message")}
          data-champ="message"
          className={f.saisie}
          rows={6}
          value={v.message}
          onChange={(e) => changer("message", e.target.value)}
          onBlur={() => quitter("message")}
          maxLength={MESSAGE_MAX + 200}
          aria-invalid={invalide("message")}
          aria-describedby={decrit("message", id("message-compte"))}
        />
        <p id={id("message-compte")} className={f.aide} aria-live="off">
          {longueur} / {MESSAGE_MAX} caractères
        </p>
        <Erreur id={id("message-erreur")} texte={visible("message")} />
      </div>

      {/* Piège à robots : invisible pour les visiteurs, ignoré par les lecteurs d'écran. */}
      <div className={f.piege} aria-hidden="true">
        <label>
          Site web
          <input name="site_web" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <div className={f.champ}>
        <label className={f.accord} data-invalide={visible("accord") ? "" : undefined}>
          <input
            type="checkbox"
            data-champ="accord"
            checked={v.accord}
            onChange={(e) => changer("accord", e.target.checked)}
            onBlur={() => quitter("accord")}
            aria-invalid={invalide("accord")}
            aria-describedby={decrit("accord")}
          />
          <span className={f.case} aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
              <path d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </span>
          <span>J’accepte que KAÏA utilise ces informations pour me répondre.</span>
        </label>
        <Erreur id={id("accord-erreur")} texte={visible("accord")} />
        <LiensAccord />
      </div>

      {etat.nom === "echec" && (
        <div ref={alerteRef} tabIndex={-1} role="alert" className={f.alerte}>
          <p>{ECHECS[etat.raison]}</p>
          {etat.raison !== "validation" && etat.raison !== "trop" && (
            <div className={f.alerteActions}>
              <a
                href={`mailto:${coord.courriel}?subject=${encodeURIComponent("Message depuis le site")}&body=${encodeURIComponent(texteManuel)}`}
                className={f.secours}
              >
                <IconeCourriel />
                Envoyer par e-mail
              </a>
              <a href={`${coord.whatsapp}?text=${encodeURIComponent(texteManuel)}`} target="_blank" rel="noopener noreferrer" className={f.secours}>
                <IconeWhatsApp />
                Envoyer sur WhatsApp
              </a>
            </div>
          )}
        </div>
      )}

      <div className={f.envoi}>
        <button type="submit" className={f.action} aria-disabled={enCours || undefined}>
          {enCours ? "Envoi en cours…" : "Envoyer le message"}
          <span className={f.pastille} data-attente={enCours || undefined}>
            {enCours ? <span className={f.roue} aria-hidden="true" /> : <Fleche />}
          </span>
        </button>
        <p className={f.statut} role="status">
          {tente && aCompleter > 0 && etat.nom === "saisie" ? `${aCompleter} réponse${aCompleter > 1 ? "s" : ""} à compléter.` : ""}
        </p>
      </div>
    </form>
  );
}
