"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore, type FormEvent } from "react";
import { ErreurSession, requeteSession, type Utilisateur } from "@/lib/api-session";
import type { EtapeAcces } from "./ecran-acces";
import { Icone } from "@/components/icones/interface";
import { retourSur } from "@/features/espace/roles";
import styles from "@/app/espace-client/page.module.css";

const connexion = "/espace-client";
const oubli = connexion + "/mot-de-passe-oublie";
const sansAbonnement = () => () => {};
const serveur = () => null;
const parametres = () => window.location.search;
const libelles = { connexion: "Se connecter", oubli: "Envoyer le lien", reinitialisation: "Enregistrer le mot de passe" };
const attentes = { connexion: "Connexion en cours…", oubli: "Envoi en cours…", reinitialisation: "Enregistrement en cours…" };
const chemins = { connexion: "/api/v1/session", oubli: "/api/v1/mot-de-passe/oublie", reinitialisation: "/api/v1/mot-de-passe/reinitialiser" };

export function FormulaireAcces({ etape, titre, description }: { etape: EtapeAcces; titre: string; description: string }) {
  const recherche = useSyncExternalStore(sansAbonnement, parametres, serveur);
  const lien = new URLSearchParams(recherche ?? "");
  const routeur = useRouter();
  const [utilisateur, definirUtilisateur] = useState<Utilisateur | null>(null);
  const [enCours, definirEnCours] = useState(false);
  const [sessionVerifiee, verifierSession] = useState(etape !== "connexion");
  const [erreurs, definirErreurs] = useState<Record<string, string[]>>({});
  const [alerte, definirAlerte] = useState("");
  const [succes, definirSucces] = useState("");
  const titreRef = useRef<HTMLHeadingElement>(null);
  const formulaire = useRef<HTMLFormElement>(null);
  const alerteRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (!alerte || enCours) return;
    const champ = formulaire.current?.querySelector<HTMLInputElement>('input[aria-invalid="true"]');
    (champ ?? alerteRef.current)?.focus();
  }, [alerte, enCours]);

  useEffect(() => {
    if (etape !== "connexion") return;
    const controle = new AbortController();
    async function charger() {
      try {
        const resultat = await requeteSession<{ utilisateur: Utilisateur | null }>(chemins.connexion, { signal: controle.signal });
        definirUtilisateur(resultat.utilisateur);
      } catch (erreur) {
        if (!controle.signal.aborted) definirAlerte(erreur instanceof ErreurSession ? erreur.message : "Impossible de vérifier votre session.");
      } finally {
        if (!controle.signal.aborted) verifierSession(true);
      }
    }
    void charger();
    const auRetour = (evenement: PageTransitionEvent) => {
      if (evenement.persisted) void charger();
    };
    window.addEventListener("pageshow", auRetour);
    return () => {
      controle.abort();
      window.removeEventListener("pageshow", auRetour);
    };
  }, [etape]);

  // Un compte connecté n'a rien à faire sur la connexion : il rejoint son espace (ou l'écran qu'il visait).
  useEffect(() => {
    if (utilisateur) routeur.replace(retourSur(lien.get("retour"), utilisateur.role));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [utilisateur]);

  function signaler(erreur: unknown) {
    if (erreur instanceof ErreurSession) {
      definirErreurs(erreur.erreurs);
      definirAlerte(erreur.erreurs.token?.[0] ?? erreur.message);
    } else {
      definirAlerte("Le service est indisponible. Réessayez dans un instant.");
    }
  }

  async function envoyer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    if (enCours) return;
    const donnees = Object.fromEntries(new FormData(evenement.currentTarget));
    const champs: Record<string, string[]> = {};
    const courriel = evenement.currentTarget.querySelector<HTMLInputElement>("#email");
    if (!donnees.email || courriel?.validity.typeMismatch) champs.email = ["Indiquez une adresse e-mail valide."];
    if (etape !== "oubli" && !donnees.password) champs.password = ["Saisissez votre mot de passe."];
    if (etape === "reinitialisation" && (!donnees.password_confirmation || donnees.password !== donnees.password_confirmation)) {
      champs.password_confirmation = ["Saisissez une seconde fois le même mot de passe."];
    }
    if (Object.keys(champs).length) {
      definirErreurs(champs);
      definirAlerte("Vérifiez les champs indiqués.");
      formulaire.current?.querySelector<HTMLInputElement>(`[name="${Object.keys(champs)[0]}"]`)?.focus();
      return;
    }
    if (etape === "reinitialisation") donnees.token = lien.get("token") ?? "";
    definirEnCours(true);
    definirAlerte("");
    definirErreurs({});
    try {
      if (etape === "connexion") {
        const resultat = await requeteSession<{ utilisateur: Utilisateur }>(chemins.connexion, { method: "POST", body: JSON.stringify(donnees) });
        definirUtilisateur(resultat.utilisateur);
      } else {
        const resultat = await requeteSession<{ message: string }>(chemins[etape], { method: "POST", body: JSON.stringify(donnees) });
        definirSucces(resultat.message);
      }
      titreRef.current?.focus();
    } catch (erreur) {
      signaler(erreur);
    } finally {
      definirEnCours(false);
    }
  }

  const lienIncomplet = recherche !== null && etape === "reinitialisation" && (!lien.get("token") || !lien.get("email"));
  const retour = (
    <Link className={styles.contact} href={connexion}>
      Revenir à la connexion
    </Link>
  );

  function champ(nom: string, libelle: string, type: string, autoComplete: string, valeur?: string) {
    const erreur = erreurs[nom]?.[0];
    return (
      <div className={styles.champ}>
        <label htmlFor={nom}>{libelle}</label>
        <input
          id={nom}
          name={nom}
          type={type}
          autoComplete={autoComplete}
          defaultValue={valeur}
          onChange={() => {
            if (!erreur) return;
            const suite = { ...erreurs };
            delete suite[nom];
            definirErreurs(suite);
            if (!Object.keys(suite).length) definirAlerte("");
          }}
          required
          aria-invalid={!!erreur}
          aria-describedby={erreur ? nom + "-erreur" : nom === "password" && etape === "reinitialisation" ? "consigne" : undefined}
        />
        {erreur && (
          <p className={styles.erreurChamp} id={nom + "-erreur"}>
            {erreur}
          </p>
        )}
      </div>
    );
  }

  return (
    <>
      <header className={styles.entete}>
        <h1 ref={titreRef} tabIndex={-1}>
          {titre}
        </h1>
        <p>{description}</p>
      </header>
      <section className={styles.formulaire} aria-label={titre}>
        <noscript>
          <p>
            Activez JavaScript pour accéder à votre compte, ou{" "}
            <a href="/contact" className={styles.contact}>
              contactez l’agence
            </a>
            .
          </p>
        </noscript>
        {alerte && (
          <p ref={alerteRef} tabIndex={-1} role="alert" className={styles.avis}>
            {alerte}
          </p>
        )}
        {utilisateur ? (
          <p className={styles.avis} role="status">
            Connexion réussie. Ouverture de votre espace…
          </p>
        ) : succes ? (
          <div>
            <p className={styles.avis} role="status">
              {succes}
            </p>
            {retour}
          </div>
        ) : lienIncomplet ? (
          <div>
            <p className={styles.avis} role="alert">
              Ce lien est incomplet. Demandez un nouveau lien pour modifier votre mot de passe.
            </p>
            <Link href={oubli} className={styles.contact}>
              Demander un nouveau lien
            </Link>
          </div>
        ) : (
          <form ref={formulaire} onSubmit={envoyer} method="post" noValidate aria-label={titre} aria-busy={enCours}>
            <fieldset disabled={enCours || recherche === null || !sessionVerifiee}>
              <legend className="sr-only">{titre}</legend>
              {champ("email", "Adresse e-mail", "email", "username", etape === "reinitialisation" ? (lien.get("email") ?? "") : undefined)}
              {etape === "reinitialisation" && (
                <p id="consigne" className={styles.consigne}>
                  Utilisez au moins 12 caractères, dont une majuscule, une minuscule, un chiffre et un symbole.
                </p>
              )}
              {etape !== "oubli" &&
                champ(
                  "password",
                  etape === "connexion" ? "Mot de passe" : "Nouveau mot de passe",
                  "password",
                  etape === "connexion" ? "current-password" : "new-password",
                )}
              {etape === "reinitialisation" && champ("password_confirmation", "Confirmer le mot de passe", "password", "new-password")}
              <button type="submit">
                {enCours ? attentes[etape] : libelles[etape]}
                <span className={styles.fleche} aria-hidden="true">
                  <Icone nom="diagonale" taille={14} />
                </span>
              </button>
            </fieldset>
            {etape === "connexion" ? (
              <Link href={oubli} className={styles.contact}>
                Mot de passe oublié ?
              </Link>
            ) : (
              retour
            )}
            {etape === "reinitialisation" && erreurs.token && (
              <Link href={oubli} className={styles.contact}>
                Demander un nouveau lien
              </Link>
            )}
          </form>
        )}
      </section>
    </>
  );
}
