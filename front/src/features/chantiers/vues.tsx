"use client";

import { useId, useState } from "react";
import { Icone } from "@/components/icones/interface";
import { ecran } from "@/features/espace/ecran";
import { dateCourte, dateLongue, enDate, nombreFr, pourcent } from "@/features/espace/format";
import { origineApi, type Document, type Lot, type Tache, type Visite } from "./types";
import styles from "./chantiers.module.css";

const JOUR = 86_400_000;
const mois = new Intl.DateTimeFormat("fr-FR", { month: "short" });

/** Avancement d'un lot ou d'une tâche : rail filet, remplissage bleu, vert une fois achevé. */
export function Barre({ valeur, libelle }: { valeur: number; libelle: string }) {
  const borne = Math.max(0, Math.min(100, valeur));
  return (
    <span
      className={ecran.barre}
      data-complet={borne >= 100 || undefined}
      role="progressbar"
      aria-label={libelle}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(borne)}
    >
      <span style={{ width: `${borne}%` }} />
    </span>
  );
}

/** Les lots publiés : nom, part du chantier, avancement. */
export function ListeLots({ lots }: { lots: Lot[] }) {
  if (!lots.length) return <p className={styles.vide}>Aucun lot n’a encore été défini.</p>;
  return (
    <ul className={styles.lots}>
      {lots.map((lot, index) => (
        <li key={lot.id ?? index}>
          <div className={styles.lotTete}>
            <strong>{lot.nom}</strong>
            <span>{pourcent(lot.avancement)}</span>
          </div>
          <Barre valeur={lot.avancement} libelle={`Avancement du lot ${lot.nom}`} />
          <span className={styles.lotPoids}>{pourcent(Number(lot.poids))} du chantier</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Planning en Gantt : une ligne par tâche, la barre couvre ses dates, la part foncée son avancement.
 * Une seule série, une seule teinte : pas de légende. Le libellé de chaque ligne dit tout en texte.
 */
export function Planning({ taches }: { taches: Tache[] }) {
  const id = useId();
  const [survol, definirSurvol] = useState<number | null>(null);
  // L'heure de l'ouverture suffit au repère « aujourd'hui ».
  const [maintenant] = useState(() => Date.now());
  const datees = taches.filter((tache): tache is Tache & { debut: string; fin: string } => !!tache.debut && !!tache.fin && tache.fin >= tache.debut);
  const sansDates = taches.filter((tache) => !datees.includes(tache as Tache & { debut: string; fin: string }));
  if (!taches.length) return <p className={styles.vide}>Le planning n’a pas encore de tâche.</p>;

  const debut = datees.length ? Math.min(...datees.map((t) => enDate(t.debut).getTime())) : 0;
  const fin = datees.length ? Math.max(...datees.map((t) => enDate(t.fin).getTime() + JOUR)) : 0;
  const etendue = Math.max(fin - debut, JOUR);
  const position = (temps: number) => ((temps - debut) / etendue) * 100;

  // Repères de mois : le premier de chaque mois couvert.
  const reperes: { gauche: number; libelle: string }[] = [];
  if (datees.length) {
    const curseur = new Date(debut);
    curseur.setDate(1);
    curseur.setHours(12);
    while (curseur.getTime() < fin) {
      // Le mois de départ est repéré au bord gauche ; un repère trop près du bord droit n'aurait pas la place d'être lu.
      const gauche = Math.max(0, position(curseur.getTime()));
      if (gauche <= 90 && (reperes.length === 0 || gauche - reperes[reperes.length - 1].gauche >= 6))
        reperes.push({ gauche, libelle: mois.format(curseur).replace(".", "") });
      curseur.setMonth(curseur.getMonth() + 1);
    }
  }
  const aujourdhui = maintenant >= debut && maintenant <= fin ? position(maintenant) : null;

  return (
    <div className={styles.planning}>
      {datees.length > 0 && (
        <>
          <div className={styles.echelle} aria-hidden="true">
            <span />
            <span className={styles.piste}>
              {reperes.map((repere) => (
                <span key={repere.gauche} style={{ left: `${repere.gauche}%` }}>
                  {repere.libelle}
                </span>
              ))}
            </span>
          </div>
          <ul className={styles.gantt}>
            {datees.map((tache, index) => {
              const gauche = position(enDate(tache.debut).getTime());
              const largeur = Math.max(position(enDate(tache.fin).getTime() + JOUR) - gauche, 0.8);
              const resume = `du ${dateLongue(tache.debut)} au ${dateLongue(tache.fin)}, ${pourcent(tache.avancement)} réalisé`;
              return (
                <li key={tache.id ?? index}>
                  <span className={styles.ganttNom}>
                    <strong>{tache.nom}</strong>
                    <span>
                      {dateCourte(tache.debut)} – {dateCourte(tache.fin)} · {pourcent(tache.avancement)}
                    </span>
                  </span>
                  <span className={styles.piste}>
                    {reperes.map((repere) => (
                      <span key={repere.gauche} className={styles.trait} style={{ left: `${repere.gauche}%` }} aria-hidden="true" />
                    ))}
                    {aujourdhui !== null && <span className={styles.aujourdhui} style={{ left: `${aujourdhui}%` }} aria-hidden="true" />}
                    <span
                      className={styles.tranche}
                      style={{ left: `${gauche}%`, width: `${largeur}%` }}
                      data-complet={tache.avancement >= 100 || undefined}
                      tabIndex={0}
                      aria-describedby={`${id}-${index}`}
                      onPointerEnter={() => definirSurvol(index)}
                      onPointerLeave={() => definirSurvol(null)}
                      onFocus={() => definirSurvol(index)}
                      onBlur={() => definirSurvol(null)}
                      onKeyDown={(e) => {
                        if (e.key === "Escape") definirSurvol(null);
                      }}
                    >
                      <span style={{ width: `${Math.max(0, Math.min(100, tache.avancement))}%` }} />
                      <span
                        id={`${id}-${index}`}
                        role="tooltip"
                        className={styles.infobulle}
                        data-visible={survol === index || undefined}
                        data-cote={gauche + largeur / 2 > 55 ? "droite" : undefined}
                      >
                        <strong>{tache.nom}</strong>
                        {resume}
                      </span>
                    </span>
                  </span>
                </li>
              );
            })}
          </ul>
          {aujourdhui !== null && (
            <p className={styles.legendeJour}>
              <span aria-hidden="true" /> Aujourd’hui
            </p>
          )}
        </>
      )}
      {sansDates.length > 0 && (
        <div className={styles.sansDates}>
          <h4>Dates à fixer</h4>
          <ul>
            {sansDates.map((tache, index) => (
              <li key={tache.id ?? index}>
                {tache.nom} <span>{pourcent(tache.avancement)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/** Journal des visites, de la plus récente à la plus ancienne. `actions` ajoute les gestes de l'équipe. */
export function JournalVisites({ visites, actions }: { visites: Visite[]; actions?: (visite: Visite) => React.ReactNode }) {
  if (!visites.length) return <p className={styles.vide}>Aucune visite n’a encore été consignée.</p>;
  return (
    <ol className={styles.journal}>
      {visites.map((visite, index) => {
        const date = enDate(visite.date);
        return (
          <li key={visite.id ?? index}>
            <time dateTime={visite.date} className={styles.jour}>
              <strong>{date.getDate()}</strong>
              <span>{mois.format(date).replace(".", "")}</span>
              <span>{date.getFullYear()}</span>
            </time>
            <div className={styles.visite}>
              <p className={styles.effectif}>
                <Icone nom="comptes" taille={16} />
                {visite.effectif === 0 ? "Personne sur site" : `${nombreFr(visite.effectif)} ${visite.effectif > 1 ? "personnes" : "personne"} sur site`}
              </p>
              <p className={styles.compteRendu}>{visite.compte_rendu}</p>
              {actions?.(visite)}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

const estImage = (nom: string) => /\.(jpe?g|png|webp)$/i.test(nom);

/** Documents à télécharger ; `etiquette` permet à l'équipe de dire ce qui est publié. */
export function ListeDocuments({ documents, etiquette }: { documents: Document[]; etiquette?: (document: Document) => React.ReactNode }) {
  if (!documents.length) return <p className={styles.vide}>Aucun document pour l’instant.</p>;
  return (
    <ul className={styles.documents}>
      {documents.map((document) => (
        <li key={document.id}>
          <span className={styles.documentIcone}>
            <Icone nom={estImage(document.nom) ? "image" : "document"} />
          </span>
          <span className={styles.documentNom}>
            <strong>{document.nom}</strong>
            {document.depose_le && <span>Déposé le {dateLongue(document.depose_le)}</span>}
          </span>
          {etiquette?.(document)}
          <a className={ecran.bouton} data-variante="discret" href={origineApi + document.lien} download>
            <Icone nom="telechargement" taille={18} />
            Télécharger
            <span className="sr-only"> {document.nom}</span>
          </a>
        </li>
      ))}
    </ul>
  );
}
