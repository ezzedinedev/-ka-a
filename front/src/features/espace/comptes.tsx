"use client";

import { useState, type FormEvent } from "react";
import { Icone } from "@/components/icones/interface";
import type { CompteExterne } from "@/features/chantiers/types";
import { ErreurSession, requeteSession, type Role } from "@/lib/api-session";
import { useEspace } from "./coque";
import { Attente, EnteteEcran, Etat, ecran } from "./ecran";
import { useLecture } from "./lecture";
import { libellesRoles } from "./roles";
import styles from "./comptes.module.css";

const descriptions: Record<Role, string> = {
  client: "Suit la publication des chantiers auxquels il est rattaché.",
  entreprise: "Suit ses chantiers et peut y signaler des observations.",
  administration: "Renseigne les chantiers, traite la réception, rédige les contenus.",
  direction: "Tout ce que fait l’administration, plus la publication.",
};

function Creation({ cree }: { cree: () => void }) {
  const { utilisateur } = useEspace();
  const roles: Role[] = utilisateur.role === "direction" ? ["client", "entreprise", "administration", "direction"] : ["client", "entreprise"];
  const [role, definirRole] = useState<Role>("client");
  const [envoi, definirEnvoi] = useState(false);
  const [erreurs, definirErreurs] = useState<Record<string, string[]>>({});
  const [avis, definirAvis] = useState<{ ton: "succes" | "erreur"; texte: string } | null>(null);

  async function creer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const formulaire = evenement.currentTarget;
    definirEnvoi(true);
    definirErreurs({});
    definirAvis(null);
    try {
      const resultat = await requeteSession<{ message: string }>("/api/v1/administration/comptes", {
        method: "POST",
        body: JSON.stringify({ ...Object.fromEntries(new FormData(formulaire)), role }),
      });
      formulaire.reset();
      definirAvis({ ton: "succes", texte: resultat.message });
      cree();
    } catch (incident) {
      if (incident instanceof ErreurSession) definirErreurs(incident.erreurs);
      definirAvis({
        ton: "erreur",
        texte: incident instanceof ErreurSession ? (Object.values(incident.erreurs).flat()[0] ?? incident.message) : "Le compte n’a pas pu être créé.",
      });
    } finally {
      definirEnvoi(false);
    }
  }

  const attributs = (nom: string) => (erreurs[nom] ? { "aria-invalid": true, "aria-describedby": `${nom}-erreur` } : {});

  return (
    <form onSubmit={creer} className={`${ecran.panneau} ${styles.creation}`} aria-labelledby="titre-creation">
      <h2 id="titre-creation">Créer un compte</h2>
      <p className={styles.explication}>Le titulaire reçoit par e-mail un lien pour choisir son mot de passe. Aucun mot de passe ne transite par vous.</p>
      <fieldset disabled={envoi} className={styles.champs}>
        <legend className="sr-only">Titulaire et rôle</legend>
        <div className={ecran.champ}>
          <label htmlFor="nom-compte">Nom du titulaire</label>
          <input id="nom-compte" name="name" autoComplete="off" required maxLength={255} {...attributs("name")} />
          {erreurs.name && (
            <p className={ecran.erreur} id="name-erreur">
              {erreurs.name[0]}
            </p>
          )}
        </div>
        <div className={ecran.champ}>
          <label htmlFor="courriel-compte">Adresse e-mail</label>
          <input id="courriel-compte" name="email" type="email" autoComplete="off" required maxLength={254} {...attributs("email")} />
          {erreurs.email && (
            <p className={ecran.erreur} id="email-erreur">
              {erreurs.email[0]}
            </p>
          )}
        </div>
        <div className={styles.roles} role="radiogroup" aria-labelledby="titre-role">
          <p id="titre-role" className={styles.titreRole}>
            Rôle du compte
          </p>
          {roles.map((valeur) => (
            <label key={valeur} className={styles.role}>
              <input type="radio" name="role-choix" checked={role === valeur} onChange={() => definirRole(valeur)} />
              <span>
                <strong>{libellesRoles[valeur]}</strong>
                <span>{descriptions[valeur]}</span>
              </span>
            </label>
          ))}
        </div>
        <div aria-live="polite">
          {avis && (
            <p className={ecran.avis} data-ton={avis.ton === "erreur" ? "erreur" : undefined}>
              <Icone nom={avis.ton === "erreur" ? "croix" : "coche"} taille={18} />
              {avis.texte}
            </p>
          )}
        </div>
        <div>
          <button type="submit" className={ecran.bouton}>
            <Icone nom="ajoutCompte" taille={18} />
            {envoi ? "Création…" : "Créer le compte"}
          </button>
        </div>
      </fieldset>
    </form>
  );
}

export function Comptes() {
  const [version, relire] = useState(0);
  const lecture = useLecture<{ comptes: CompteExterne[] }>("/api/v1/administration/chantiers/comptes", version);
  const comptes = lecture?.donnees?.comptes;

  return (
    <>
      <EnteteEcran titre="Comptes">
        Ouvrez un accès aux clients et aux entreprises, puis rattachez-les à leurs chantiers depuis l’onglet Accès d’un chantier.
      </EnteteEcran>
      <div className={styles.grille}>
        <Creation cree={() => relire((n) => n + 1)} />
        <section aria-labelledby="titre-externes">
          <h2 id="titre-externes" className={styles.titreListe}>
            Clients et entreprises
          </h2>
          {!lecture ? (
            <Attente lignes={3} libelle="Lecture des comptes…" />
          ) : lecture.erreur && !comptes ? (
            <Etat icone="comptes" titre="Comptes indisponibles" compact alerte>
              La liste n’a pas pu être lue. Rechargez la page dans un instant.
            </Etat>
          ) : !comptes?.length ? (
            <Etat icone="comptes" titre="Aucun compte externe" compact>
              Les comptes clients et entreprises que vous créez apparaissent ici.
            </Etat>
          ) : (
            <ul className={styles.liste}>
              {comptes.map((compte) => (
                <li key={compte.id}>
                  <span className={styles.initiales} aria-hidden="true">
                    {compte.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((mot) => mot[0]?.toUpperCase())
                      .join("")}
                  </span>
                  <span className={styles.identite}>
                    <strong>{compte.name}</strong>
                    <span>{compte.email}</span>
                  </span>
                  <span className={ecran.badge} data-ton="neutre">
                    {libellesRoles[compte.role]}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
