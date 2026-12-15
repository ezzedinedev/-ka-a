"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Icone } from "@/components/icones/interface";
import { useEspace } from "@/features/espace/coque";
import { Attente, EnteteEcran, Etat, ecran } from "@/features/espace/ecran";
import { dateHeure, dateLongue, nombreFr } from "@/features/espace/format";
import { useLecture } from "@/features/espace/lecture";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import { origineApi, type ChantierPortail, type Observation } from "./types";
import { Barre, JournalVisites, ListeDocuments, ListeLots, Planning } from "./vues";
import styles from "./chantiers.module.css";

function Signalement({ chantier, ajoute }: { chantier: ChantierPortail; ajoute: (observation: Observation) => void }) {
  const [texte, definirTexte] = useState("");
  const [envoi, definirEnvoi] = useState(false);
  const [erreur, definirErreur] = useState("");
  const [envoyee, definirEnvoyee] = useState(false);

  async function envoyer(evenement: FormEvent) {
    evenement.preventDefault();
    definirEnvoi(true);
    definirErreur("");
    definirEnvoyee(false);
    try {
      const observation = await requeteSession<Observation>(`/api/v1/portail/chantiers/${chantier.id}/observations`, {
        method: "POST",
        body: JSON.stringify({ texte: texte.trim() }),
      });
      ajoute(observation);
      definirTexte("");
      definirEnvoyee(true);
    } catch (incident) {
      definirErreur(incident instanceof ErreurSession ? (Object.values(incident.erreurs).flat()[0] ?? incident.message) : "L’envoi a échoué. Réessayez.");
    } finally {
      definirEnvoi(false);
    }
  }

  return (
    <section aria-labelledby="signaler" className={`${ecran.panneau} ${styles.signalement}`}>
      <h2 id="signaler">Signaler un point à l’équipe</h2>
      <p className={styles.aideSection}>Décrivez une réserve, une contrainte ou une question concernant ce chantier.</p>
      <form onSubmit={envoyer}>
        <fieldset disabled={envoi}>
          <div className={ecran.champ}>
            <label htmlFor="observation">Votre observation</label>
            <textarea
              id="observation"
              value={texte}
              onChange={(e) => {
                definirTexte(e.target.value);
                definirErreur("");
                definirEnvoyee(false);
              }}
              required
              minLength={5}
              maxLength={5000}
              rows={4}
              aria-invalid={erreur ? true : undefined}
              aria-describedby={erreur ? "observation-aide observation-erreur" : "observation-aide"}
            />
            <p id="observation-aide" className={ecran.aide}>
              De 5 à 5 000 caractères. <span aria-hidden="true">{nombreFr(texte.length)} / 5 000</span>
            </p>
            {erreur && (
              <p className={ecran.erreur} id="observation-erreur" role="alert">
                {erreur}
              </p>
            )}
          </div>
          <div className={styles.actionsFormulaire}>
            <button type="submit" className={ecran.bouton} disabled={texte.trim().length < 5}>
              <Icone nom="envoi" taille={18} />
              {envoi ? "Envoi…" : "Envoyer l’observation"}
            </button>
            <p aria-live="polite" className={styles.confirmationEnvoi}>
              {envoyee && (
                <>
                  <Icone nom="coche" taille={16} /> Observation transmise à l’équipe.
                </>
              )}
            </p>
          </div>
        </fieldset>
      </form>
      {chantier.mes_observations.length > 0 && (
        <>
          <h3 className={styles.sousTitre}>Vos observations</h3>
          <ul className={styles.observations}>
            {chantier.mes_observations.map((observation) => (
              <li key={observation.id}>
                <p className={styles.observationTete}>
                  <time dateTime={observation.date}>{dateHeure(observation.date)}</time>
                </p>
                <p className={styles.compteRendu}>{observation.texte}</p>
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}

function Suivi({ chantier, entreprise, ajoute }: { chantier: ChantierPortail; entreprise: boolean; ajoute: (observation: Observation) => void }) {
  const publication = chantier.publication;
  if (!publication)
    return (
      <>
        <EnteteEcran titre={chantier.nom} />
        <Etat icone="calendrier" titre="Suivi en préparation">
          L’équipe KAÏA publiera ici l’avancement, le planning et les comptes rendus de visite de ce chantier dès le premier point.
        </Etat>
      </>
    );

  const avancement = Math.round(publication.avancement);
  return (
    <>
      <EnteteEcran
        titre={chantier.nom}
        actions={
          <>
            {entreprise && (
              <a className={ecran.bouton} href="#observation">
                Signaler un point
              </a>
            )}
            <a className={ecran.bouton} data-variante="secondaire" href={`${origineApi}/api/v1/chantiers/${chantier.id}/rapport`}>
              <Icone nom="telechargement" taille={18} />
              Rapport PDF
            </a>
          </>
        }
      >
        Point arrêté par l’équipe KAÏA le {dateLongue(publication.publie_le)}.
      </EnteteEcran>

      <div className={styles.synthese}>
        <section aria-labelledby="avancement" className={styles.avancement}>
          <h2 id="avancement" className="sr-only">
            Avancement
          </h2>
          <p className={styles.chiffre}>
            {nombreFr(avancement)}
            <span>&nbsp;%</span>
          </p>
          <p className={styles.chiffreLegende}>du chantier réalisé, d’après l’avancement de chaque lot pondéré par sa part.</p>
          <Barre valeur={avancement} libelle="Avancement global du chantier" />
        </section>
        <section aria-labelledby="lots" className={styles.bloc}>
          <h2 id="lots" className={styles.titreSection}>
            Avancement par lot
          </h2>
          <ListeLots lots={publication.lots} />
        </section>
      </div>

      <section aria-labelledby="planning" className={styles.section}>
        <h2 id="planning" className={styles.titreSection}>
          Planning
        </h2>
        <Planning taches={publication.taches} />
      </section>

      <div className={styles.deuxColonnes}>
        <section aria-labelledby="visites" className={styles.section}>
          <h2 id="visites" className={styles.titreSection}>
            Visites de chantier
          </h2>
          <JournalVisites visites={publication.visites} />
        </section>
        <section aria-labelledby="documents" className={styles.section}>
          <h2 id="documents" className={styles.titreSection}>
            Documents
          </h2>
          <ListeDocuments documents={publication.documents} />
        </section>
      </div>

      {entreprise && <Signalement chantier={chantier} ajoute={ajoute} />}
    </>
  );
}

export function PortailChantiers() {
  const { utilisateur } = useEspace();
  const parametres = useSearchParams();
  const chemin = usePathname();
  const [version, relire] = useState(0);
  const [ajouts, definirAjouts] = useState<Record<number, Observation[]>>({});
  const lecture = useLecture<{ chantiers: ChantierPortail[] }>("/api/v1/portail/chantiers", version);
  const chantiers = lecture?.donnees?.chantiers;

  if (!lecture) return <Attente lignes={3} libelle="Lecture de vos chantiers…" />;
  if (lecture.erreur && !chantiers)
    return (
      <Etat principal icone="chantier" titre="Suivi momentanément indisponible" alerte action={{ libelle: "Réessayer", surClic: () => relire((n) => n + 1) }}>
        {lecture.erreur instanceof ErreurSession ? lecture.erreur.message : "Le suivi n’a pas pu être lu."}
      </Etat>
    );
  if (!chantiers?.length)
    return (
      <>
        <EnteteEcran titre="Mes chantiers" />
        <Etat icone="chantier" titre="Aucun chantier rattaché à votre compte" lien={{ libelle: "Écrire à l’agence", href: "/contact" }}>
          L’équipe KAÏA vous rattache à votre chantier dès son ouverture. Écrivez-nous si vous pensez qu’il manque.
        </Etat>
      </>
    );

  const voulu = Number(parametres.get("chantier"));
  const courant = parametres.has("chantier") ? chantiers.find((chantier) => chantier.id === voulu) : chantiers[0];
  if (!courant)
    return (
      <Etat principal icone="chantier" titre="Chantier indisponible" lien={{ libelle: "Voir mes chantiers", href: chemin }}>
        Ce chantier ne figure pas dans votre espace. Sélectionnez un chantier associé à votre compte.
      </Etat>
    );
  const avecAjouts = { ...courant, mes_observations: [...(ajouts[courant.id] ?? []), ...courant.mes_observations] };

  return (
    <>
      {chantiers.length > 1 && (
        <nav aria-label="Vos chantiers" className={styles.selecteur}>
          {chantiers.map((chantier) => (
            <Link
              key={chantier.id}
              href={`${chemin}?chantier=${chantier.id}`}
              replace
              scroll={false}
              aria-current={chantier.id === courant.id ? "page" : undefined}
            >
              {chantier.nom}
            </Link>
          ))}
        </nav>
      )}
      <Suivi
        key={courant.id}
        chantier={avecAjouts}
        entreprise={utilisateur.role === "entreprise"}
        ajoute={(observation) => definirAjouts({ ...ajouts, [courant.id]: [observation, ...(ajouts[courant.id] ?? [])] })}
      />
    </>
  );
}
