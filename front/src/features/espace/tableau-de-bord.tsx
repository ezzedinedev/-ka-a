"use client";

import Link from "next/link";
import { useState } from "react";
import { Icone, type NomIcone } from "@/components/icones/interface";
import type { ChantierInterne } from "@/features/chantiers/types";
import { useEspace } from "./coque";
import { Attente, EnteteEcran, Etat, ecran } from "./ecran";
import { avancementPondere, dateCourte, pourcent } from "./format";
import { useLecture } from "./lecture";
import styles from "./tableau-de-bord.module.css";

type Total = { total: number };

function Tache({
  href,
  icone,
  libelle,
  nombre,
  detail,
}: {
  href: string;
  icone: NomIcone;
  libelle: string;
  nombre: number | undefined | null;
  detail: string;
}) {
  const vide = nombre === 0;
  return (
    <li>
      <Link href={href} className={styles.tache} data-vide={vide || undefined}>
        <span className={styles.tacheIcone}>
          <Icone nom={icone} />
        </span>
        <span className={styles.tacheTexte}>
          <strong>{libelle}</strong>
          <span>{nombre === null ? "Total indisponible" : nombre === undefined ? "Lecture en cours…" : vide ? "Rien en attente" : detail}</span>
        </span>
        <span className={styles.tacheNombre} aria-label={nombre == null ? undefined : `${nombre} en attente`}>
          {nombre ?? "–"}
        </span>
        <Icone nom="fleche" className={styles.tacheFleche} />
      </Link>
    </li>
  );
}

export function TableauDeBord() {
  const { utilisateur, recompter } = useEspace();
  const [version, relire] = useState(0);
  const demandes = useLecture<Total>("/api/v1/administration/reception/demandes?statut=nouveau", version);
  const messages = useLecture<Total>("/api/v1/administration/reception/messages?statut=nouveau", version);
  const chantiers = useLecture<{ chantiers: ChantierInterne[] }>("/api/v1/administration/chantiers", version);
  const liste = chantiers?.donnees?.chantiers;
  const aPublier = liste?.filter((chantier) => chantier.changements_non_publies).length;
  const direction = utilisateur.role === "direction";
  const prenom = utilisateur.name.split(/\s+/)[0];

  return (
    <>
      <EnteteEcran
        titre={`Bonjour, ${prenom}`}
        actions={
          <Link href="/administration/comptes" className={ecran.bouton} data-variante="secondaire">
            <Icone nom="ajoutCompte" taille={18} />
            Créer un compte
          </Link>
        }
      >
        {direction
          ? "Ce qui attend une réponse, et les chantiers dont le suivi est prêt à être publié."
          : "Ce qui attend une réponse, et l’état des chantiers que vous renseignez."}
      </EnteteEcran>

      {!!(demandes?.erreur || messages?.erreur || chantiers?.erreur) && (
        <div className={styles.incident}>
          <p role="alert">Certaines données n’ont pas pu être chargées.</p>
          <button
            type="button"
            className={ecran.bouton}
            data-variante="secondaire"
            onClick={() => {
              relire((n) => n + 1);
              recompter();
            }}
          >
            Réessayer
          </button>
        </div>
      )}
      <div className={styles.grille}>
        <section aria-labelledby="a-traiter" className={styles.colonne}>
          <h2 id="a-traiter">À traiter</h2>
          <ul className={styles.taches}>
            <Tache
              href="/administration/demandes"
              icone="reception"
              libelle="Demandes de prestation"
              nombre={demandes?.erreur ? null : demandes?.donnees?.total}
              detail="Envoyées depuis le formulaire de devis"
            />
            <Tache
              href="/administration/demandes?collection=messages"
              icone="bulle"
              libelle="Messages"
              nombre={messages?.erreur ? null : messages?.donnees?.total}
              detail="Reçus depuis la page Contact"
            />
            <Tache
              href="/administration/chantiers"
              icone="envoi"
              libelle={direction ? "Suivis à publier" : "Suivis en attente de publication"}
              nombre={chantiers?.erreur ? null : aPublier}
              detail={direction ? "Changements que les clients ne voient pas encore" : "La direction les publiera"}
            />
          </ul>
        </section>

        <section aria-labelledby="chantiers" className={styles.colonne}>
          <div className={styles.titreSection}>
            <h2 id="chantiers">Chantiers</h2>
            <Link href="/administration/chantiers" className={ecran.bouton} data-variante="discret">
              Tout le suivi
              <Icone nom="fleche" taille={18} />
            </Link>
          </div>
          {!chantiers ? (
            <Attente lignes={3} libelle="Lecture des chantiers…" />
          ) : chantiers.erreur ? (
            <Etat icone="chantier" titre="Chantiers indisponibles" compact alerte>
              Réessayez dans un instant pour afficher les derniers suivis.
            </Etat>
          ) : !liste?.length ? (
            <Etat icone="chantier" titre="Aucun chantier pour l’instant" compact lien={{ libelle: "Ouvrir un chantier", href: "/administration/chantiers" }}>
              Ouvrez un chantier pour en suivre les lots, le planning et les visites.
            </Etat>
          ) : (
            <ul className={styles.chantiers}>
              {liste.slice(0, 6).map((chantier) => {
                const avancement = avancementPondere(chantier.lots);
                return (
                  <li key={chantier.id}>
                    <Link href={`/administration/chantiers?chantier=${chantier.id}`} className={styles.chantier}>
                      <span className={styles.chantierNom}>
                        <strong>{chantier.nom}</strong>
                        <span>
                          {chantier.publication?.publie_le ? `Publié le ${dateCourte(chantier.publication.publie_le)}` : "Jamais publié"}
                          {chantier.changements_non_publies && chantier.publication && " · changements à publier"}
                        </span>
                      </span>
                      <span className={styles.chantierAvancement}>
                        <span className={ecran.barre} data-complet={avancement >= 100 || undefined}>
                          <span style={{ width: `${Math.min(100, avancement)}%` }} />
                        </span>
                        <span>{pourcent(Math.round(avancement))}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>
    </>
  );
}
