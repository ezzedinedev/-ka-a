"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent, type FormEvent, type ReactNode } from "react";
import { Icone } from "@/components/icones/interface";
import { useEspace } from "@/features/espace/coque";
import { Attente, EnteteEcran, Etat, ecran } from "@/features/espace/ecran";
import { avancementPondere, dateHeure, nombreFr, pourcent } from "@/features/espace/format";
import { useLecture } from "@/features/espace/lecture";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import { origineApi, type ChantierInterne, type CompteExterne, type Lot, type Tache, type Visite } from "./types";
import { Barre, JournalVisites, ListeDocuments, Planning } from "./vues";
import styles from "./chantiers.module.css";

const API = "/api/v1/administration/chantiers";
const ONGLETS = { plan: "Plan", visites: "Visites", documents: "Documents", observations: "Observations", acces: "Accès" } as const;
type Onglet = keyof typeof ONGLETS;
type Avis = { ton: "succes" | "erreur"; texte: string } | null;

function messageDe(erreur: unknown, defaut: string) {
  if (erreur instanceof ErreurSession) return Object.values(erreur.erreurs).flat()[0] ?? erreur.message;
  return defaut;
}

function BlocAvis({ avis }: { avis: Avis }) {
  return (
    <div aria-live="polite" className={styles.zoneAvis}>
      {avis && (
        <p className={ecran.avis} data-ton={avis.ton === "erreur" ? "erreur" : undefined} role={avis.ton === "erreur" ? "alert" : undefined}>
          <Icone nom={avis.ton === "erreur" ? "croix" : "coche"} taille={18} />
          {avis.texte}
        </p>
      )}
    </div>
  );
}

/* ——— Plan : lots pondérés et tâches, enregistrés ensemble ——— */

/*
 * Garde du plan : tant que le plan contient une saisie non enregistrée, changer d'onglet, de chantier
 * ou quitter la page demande confirmation au lieu de tout perdre en silence.
 */
const garde = { plan: false };
function abandonAccepte() {
  if (!garde.plan) return true;
  const accepte = window.confirm("Le plan contient des modifications non enregistrées. Les abandonner ?");
  if (accepte) garde.plan = false;
  return accepte;
}

function EditionPlan({ chantier, enregistre }: { chantier: ChantierInterne; enregistre: () => void }) {
  const [lots, definirLots] = useState<Lot[]>(chantier.lots);
  const [taches, definirTaches] = useState<Tache[]>(chantier.taches);
  const [erreurs, definirErreurs] = useState<Record<string, string[]>>({});
  const [avis, definirAvis] = useState<Avis>(null);
  const [envoi, definirEnvoi] = useState(false);
  // La référence est la dernière version lue. Une relecture (après un dépôt de document, une visite…)
  // ne remplace la saisie que si rien n'est en cours, ou juste après un enregistrement réussi.
  const [reference, definirReference] = useState(chantier);
  const [adopter, definirAdopter] = useState(false);
  const modifie = JSON.stringify(lots) !== JSON.stringify(reference.lots) || JSON.stringify(taches) !== JSON.stringify(reference.taches);
  if (chantier !== reference) {
    definirReference(chantier);
    if (!modifie || adopter) {
      definirLots(chantier.lots);
      definirTaches(chantier.taches);
      definirAdopter(false);
    }
  }
  useEffect(() => {
    garde.plan = modifie;
    if (!modifie) return;
    const retenir = (evenement: BeforeUnloadEvent) => evenement.preventDefault();
    addEventListener("beforeunload", retenir);
    return () => {
      garde.plan = false;
      removeEventListener("beforeunload", retenir);
    };
  }, [modifie]);
  const total = lots.reduce((somme, lot) => somme + (Number(lot.poids) || 0), 0);
  const equilibre = lots.length === 0 || Math.abs(total - 100) < 0.001;
  const invalide = (cle: string) => (erreurs[cle] ? true : undefined);

  const changerLot = (index: number, champ: keyof Lot, valeur: string) =>
    definirLots(lots.map((lot, n) => (n === index ? { ...lot, [champ]: champ === "nom" ? valeur : valeur === "" ? 0 : Number(valeur) } : lot)));
  const changerTache = (index: number, champ: keyof Tache, valeur: string) =>
    definirTaches(
      taches.map((tache, n) =>
        n === index ? { ...tache, [champ]: champ === "avancement" ? Number(valeur) : champ === "nom" ? valeur : valeur || null } : tache,
      ),
    );

  async function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    definirEnvoi(true);
    definirErreurs({});
    definirAvis(null);
    try {
      await requeteSession(`${API}/${chantier.id}`, {
        method: "PUT",
        body: JSON.stringify({
          lots: lots.map(({ nom, poids, avancement }) => ({ nom, poids, avancement })),
          taches: taches.map(({ nom, debut, fin, avancement }) => ({ nom, debut, fin, avancement })),
        }),
      });
      definirAvis({ ton: "succes", texte: "Plan enregistré. Il sera visible des membres à la prochaine publication." });
      definirAdopter(true);
      enregistre();
    } catch (erreur) {
      if (erreur instanceof ErreurSession) definirErreurs(erreur.erreurs);
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "Le plan n’a pas pu être enregistré. Réessayez.") });
    } finally {
      definirEnvoi(false);
    }
  }

  function annuler() {
    definirLots(reference.lots);
    definirTaches(reference.taches);
    definirErreurs({});
    definirAvis(null);
  }

  return (
    <form onSubmit={enregistrer} className={styles.plan} noValidate>
      <section aria-labelledby="titre-lots" className={styles.bloc}>
        <header className={styles.blocTete}>
          <div>
            <h3 id="titre-lots">Lots</h3>
            <p>Le poids de chaque lot détermine sa contribution à l’avancement global.</p>
          </div>
          <p className={styles.global}>
            <span>{pourcent(Math.round(avancementPondere(lots)))}</span>
            avancement global
          </p>
        </header>
        {lots.length > 0 && (
          <div className={styles.tableau} role="group" aria-label="Lots du chantier">
            <div className={styles.ligneTitres} aria-hidden="true">
              <span>Lot</span>
              <span>Poids</span>
              <span>Avancement</span>
              <span />
            </div>
            {lots.map((lot, index) => (
              <div className={styles.ligneLot} key={index}>
                <label className={styles.cellule}>
                  <span className="sr-only">Nom du lot {index + 1}</span>
                  <input
                    className={ecran.saisie}
                    value={lot.nom}
                    maxLength={180}
                    required
                    placeholder="Gros œuvre"
                    aria-invalid={invalide(`lots.${index}.nom`)}
                    onChange={(e) => changerLot(index, "nom", e.target.value)}
                  />
                </label>
                <label className={styles.cellule} data-etiquette="Poids" data-unite="%">
                  <span className="sr-only">Poids du lot {lot.nom || index + 1}, en pourcentage</span>
                  <input
                    className={ecran.saisie}
                    type="number"
                    inputMode="decimal"
                    min={0}
                    max={100}
                    step="any"
                    value={lot.poids}
                    aria-invalid={invalide(`lots.${index}.poids`) ?? (!equilibre || undefined)}
                    onChange={(e) => changerLot(index, "poids", e.target.value)}
                  />
                </label>
                <div className={styles.celluleAvancement}>
                  <label className={styles.cellule} data-etiquette="Avancement" data-unite="%">
                    <span className="sr-only">Avancement du lot {lot.nom || index + 1}, en pourcentage</span>
                    <input
                      className={ecran.saisie}
                      type="number"
                      inputMode="numeric"
                      min={0}
                      max={100}
                      step={1}
                      value={lot.avancement}
                      aria-invalid={invalide(`lots.${index}.avancement`)}
                      onChange={(e) => changerLot(index, "avancement", e.target.value)}
                    />
                  </label>
                  <Barre valeur={lot.avancement} libelle={`Avancement du lot ${lot.nom}`} />
                </div>
                <button
                  type="button"
                  className={ecran.bouton}
                  data-variante="discret"
                  data-ton="danger"
                  onClick={() => definirLots(lots.filter((_, n) => n !== index))}
                >
                  <Icone nom="corbeille" taille={18} />
                  <span className="sr-only">Retirer le lot {lot.nom || index + 1}</span>
                </button>
              </div>
            ))}
          </div>
        )}
        <div className={styles.piedBloc}>
          <button type="button" className={ecran.bouton} data-variante="discret" onClick={() => definirLots([...lots, { nom: "", poids: 0, avancement: 0 }])}>
            <Icone nom="plus" taille={18} />
            Ajouter un lot
          </button>
          {lots.length > 0 && (
            <p className={styles.total} data-etat={equilibre ? "juste" : total > 100 ? "trop" : "manque"} aria-live="polite">
              <Icone nom={equilibre ? "coche" : "croix"} taille={16} />
              {equilibre
                ? "Les poids totalisent 100 %."
                : total > 100
                  ? `Les poids totalisent ${pourcent(total)}. Retirez ${pourcent(total - 100)}.`
                  : `Les poids totalisent ${pourcent(total)}. Il reste ${pourcent(100 - total)} à répartir.`}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="titre-planning" className={styles.bloc}>
        <header className={styles.blocTete}>
          <div>
            <h3 id="titre-planning">Planning</h3>
            <p>Les tâches datées apparaissent dans le planning. La partie foncée indique l’avancement.</p>
          </div>
        </header>
        <Planning taches={taches} />
        {taches.length > 0 && (
          <div className={styles.tableau} role="group" aria-label="Tâches du planning">
            <div className={`${styles.ligneTitres} ${styles.colonnesTaches}`} aria-hidden="true">
              <span>Tâche</span>
              <span>Début</span>
              <span>Fin</span>
              <span>Avancement</span>
              <span />
            </div>
            {taches.map((tache, index) => (
              <div className={`${styles.ligneLot} ${styles.colonnesTaches}`} key={index}>
                <label className={styles.cellule}>
                  <span className="sr-only">Nom de la tâche {index + 1}</span>
                  <input
                    className={ecran.saisie}
                    value={tache.nom}
                    maxLength={180}
                    placeholder="Fondations"
                    aria-invalid={invalide(`taches.${index}.nom`)}
                    onChange={(e) => changerTache(index, "nom", e.target.value)}
                  />
                </label>
                <label className={styles.cellule} data-etiquette="Début">
                  <span className="sr-only">Début de {tache.nom || "la tâche"}</span>
                  <input
                    className={ecran.saisie}
                    type="date"
                    value={tache.debut ?? ""}
                    aria-invalid={invalide(`taches.${index}.debut`)}
                    onChange={(e) => changerTache(index, "debut", e.target.value)}
                  />
                </label>
                <label className={styles.cellule} data-etiquette="Fin">
                  <span className="sr-only">Fin de {tache.nom || "la tâche"}</span>
                  <input
                    className={ecran.saisie}
                    type="date"
                    value={tache.fin ?? ""}
                    min={tache.debut ?? undefined}
                    aria-invalid={invalide(`taches.${index}.fin`)}
                    onChange={(e) => changerTache(index, "fin", e.target.value)}
                  />
                </label>
                <label className={styles.cellule} data-etiquette="Avancement" data-unite="%">
                  <span className="sr-only">Avancement de {tache.nom || "la tâche"}, en pourcentage</span>
                  <input
                    className={ecran.saisie}
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={100}
                    value={tache.avancement}
                    aria-invalid={invalide(`taches.${index}.avancement`)}
                    onChange={(e) => changerTache(index, "avancement", e.target.value)}
                  />
                </label>
                <button
                  type="button"
                  className={ecran.bouton}
                  data-variante="discret"
                  data-ton="danger"
                  onClick={() => definirTaches(taches.filter((_, n) => n !== index))}
                >
                  <Icone nom="corbeille" taille={18} />
                  <span className="sr-only">Retirer la tâche {tache.nom || index + 1}</span>
                </button>
              </div>
            ))}
          </div>
        )}
        <div className={styles.piedBloc}>
          <button
            type="button"
            className={ecran.bouton}
            data-variante="discret"
            onClick={() => definirTaches([...taches, { nom: "", debut: null, fin: null, avancement: 0 }])}
          >
            <Icone nom="plus" taille={18} />
            Ajouter une tâche
          </button>
        </div>
      </section>

      <BlocAvis avis={avis} />
      <div className={styles.barreEnregistrement} data-visible={modifie || envoi || undefined}>
        <p>{envoi ? "Enregistrement du plan…" : "Modifications non enregistrées"}</p>
        <button type="button" className={ecran.bouton} data-variante="secondaire" onClick={annuler} disabled={envoi}>
          Annuler
        </button>
        <button type="submit" className={ecran.bouton} disabled={envoi || !modifie}>
          <Icone nom="coche" taille={18} />
          Enregistrer le plan
        </button>
      </div>
    </form>
  );
}

/* ——— Visites : un journal, chaque entrée vit seule ——— */

const aujourdhui = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60_000).toISOString().slice(0, 10);

function FormulaireVisite({
  visite,
  envoyer,
  fermer,
}: {
  visite?: Visite;
  envoyer: (donnees: Visite) => Promise<Record<string, string[]> | null>;
  fermer: () => void;
}) {
  const [erreurs, definirErreurs] = useState<Record<string, string[]>>({});
  const [envoi, definirEnvoi] = useState(false);
  const prefixe = visite?.id ? `visite-${visite.id}` : "visite-nouvelle";

  async function soumettre(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    const donnees = new FormData(evenement.currentTarget);
    definirEnvoi(true);
    const resultat = await envoyer({
      date: String(donnees.get("date")),
      effectif: Number(donnees.get("effectif")),
      compte_rendu: String(donnees.get("compte_rendu")).trim(),
    });
    definirEnvoi(false);
    if (resultat) definirErreurs(resultat);
  }

  const champ = (nom: string, libelle: string, contenu: ReactNode) => (
    <div className={ecran.champ}>
      <label htmlFor={`${prefixe}-${nom}`}>{libelle}</label>
      {contenu}
      {erreurs[nom] && (
        <p className={ecran.erreur} id={`${prefixe}-${nom}-erreur`}>
          {erreurs[nom][0]}
        </p>
      )}
    </div>
  );
  const decrit = (nom: string) => (erreurs[nom] ? { "aria-invalid": true, "aria-describedby": `${prefixe}-${nom}-erreur` } : {});

  return (
    <form onSubmit={soumettre} className={`${ecran.panneau} ${styles.formulaireVisite}`}>
      <fieldset disabled={envoi}>
        <legend>{visite?.id ? "Corriger la visite" : "Nouvelle visite"}</legend>
        <div className={styles.champsVisite}>
          {champ(
            "date",
            "Date",
            <input
              id={`${prefixe}-date`}
              name="date"
              type="date"
              required
              max={aujourdhui()}
              defaultValue={visite?.date ?? aujourdhui()}
              {...decrit("date")}
            />,
          )}
          {champ(
            "effectif",
            "Effectif sur site",
            <input
              id={`${prefixe}-effectif`}
              name="effectif"
              type="number"
              inputMode="numeric"
              min={0}
              required
              defaultValue={visite?.effectif ?? ""}
              {...decrit("effectif")}
            />,
          )}
        </div>
        {champ(
          "compte_rendu",
          "Compte rendu",
          <textarea
            id={`${prefixe}-compte_rendu`}
            name="compte_rendu"
            required
            minLength={10}
            maxLength={5000}
            rows={5}
            defaultValue={visite?.compte_rendu}
            placeholder="Travaux constatés, points à lever, décisions prises."
            {...decrit("compte_rendu")}
          />,
        )}
        <div className={styles.actionsFormulaire}>
          <button type="submit" className={ecran.bouton}>
            <Icone nom="coche" taille={18} />
            {envoi ? "Enregistrement…" : visite?.id ? "Enregistrer la correction" : "Consigner la visite"}
          </button>
          <button type="button" className={ecran.bouton} data-variante="secondaire" onClick={fermer}>
            Annuler
          </button>
        </div>
      </fieldset>
    </form>
  );
}

function Visites({ chantier, enregistre }: { chantier: ChantierInterne; enregistre: () => void }) {
  const [edition, definirEdition] = useState<number | "nouvelle" | null>(null);
  const [suppression, definirSuppression] = useState<number | null>(null);
  const [avis, definirAvis] = useState<Avis>(null);
  const url = `${API}/${chantier.id}/visites`;

  const envoyer = (visite?: Visite) => async (donnees: Visite) => {
    try {
      await requeteSession(visite?.id ? `${url}/${visite.id}` : url, { method: visite?.id ? "PUT" : "POST", body: JSON.stringify(donnees) });
      definirEdition(null);
      definirAvis({ ton: "succes", texte: visite?.id ? "Visite corrigée." : "Visite consignée." });
      enregistre();
      return null;
    } catch (erreur) {
      if (erreur instanceof ErreurSession && erreur.statut === 422) return erreur.erreurs;
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "La visite n’a pas pu être enregistrée.") });
      return {};
    }
  };

  async function supprimer(id: number) {
    try {
      await requeteSession(`${url}/${id}`, { method: "DELETE" });
      definirSuppression(null);
      definirAvis({ ton: "succes", texte: "Visite retirée du journal." });
      enregistre();
    } catch (erreur) {
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "La visite n’a pas pu être retirée.") });
    }
  }

  return (
    <div className={styles.bloc}>
      <header className={styles.blocTete}>
        <div>
          <h3>Journal des visites</h3>
          <p>Vous pouvez corriger ou retirer une visite sans modifier les autres.</p>
        </div>
        {edition !== "nouvelle" && (
          <button type="button" className={ecran.bouton} onClick={() => definirEdition("nouvelle")}>
            <Icone nom="plus" taille={18} />
            Ajouter une visite
          </button>
        )}
      </header>
      <BlocAvis avis={avis} />
      {edition === "nouvelle" && <FormulaireVisite envoyer={envoyer()} fermer={() => definirEdition(null)} />}
      <JournalVisites
        visites={chantier.visites}
        actions={(visite) =>
          edition === visite.id ? (
            <FormulaireVisite visite={visite} envoyer={envoyer(visite)} fermer={() => definirEdition(null)} />
          ) : suppression === visite.id ? (
            <div className={styles.confirmation} role="group" aria-label="Confirmer le retrait">
              <p>Retirer cette visite du journal ?</p>
              <button type="button" className={ecran.bouton} data-variante="danger" onClick={() => supprimer(visite.id!)}>
                Retirer
              </button>
              <button type="button" className={ecran.bouton} data-variante="secondaire" onClick={() => definirSuppression(null)}>
                Garder
              </button>
            </div>
          ) : (
            <div className={styles.gestes}>
              <button type="button" className={ecran.bouton} data-variante="discret" onClick={() => definirEdition(visite.id!)}>
                <Icone nom="crayon" taille={16} />
                Corriger
              </button>
              <button type="button" className={ecran.bouton} data-variante="discret" data-ton="danger" onClick={() => definirSuppression(visite.id!)}>
                <Icone nom="corbeille" taille={16} />
                Retirer
              </button>
            </div>
          )
        }
      />
    </div>
  );
}

/* ——— Documents : dépôt par glisser ou par choix ——— */

function Documents({ chantier, enregistre }: { chantier: ChantierInterne; enregistre: () => void }) {
  const [survol, definirSurvol] = useState(false);
  const [envoi, definirEnvoi] = useState<string | null>(null);
  const [avis, definirAvis] = useState<Avis>(null);
  const publies = new Set(chantier.publication?.documents.map((document) => document.id));

  async function deposer(fichier: File | undefined) {
    if (!fichier) return;
    if (fichier.size > 10 * 1024 * 1024) {
      definirAvis({ ton: "erreur", texte: "Ce fichier dépasse 10 Mo." });
      return;
    }
    const donnees = new FormData();
    donnees.append("fichier", fichier);
    definirEnvoi(fichier.name);
    definirAvis(null);
    try {
      await requeteSession(`${API}/${chantier.id}/documents`, { method: "POST", body: donnees });
      definirAvis({ ton: "succes", texte: `« ${fichier.name} » est ajouté au dossier interne.` });
      enregistre();
    } catch (erreur) {
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "Le dépôt a échoué. Réessayez.") });
    } finally {
      definirEnvoi(null);
    }
  }

  function lacher(evenement: DragEvent) {
    evenement.preventDefault();
    definirSurvol(false);
    void deposer(evenement.dataTransfer.files[0]);
  }

  return (
    <div className={styles.bloc}>
      <header className={styles.blocTete}>
        <div>
          <h3>Documents</h3>
          <p>Plans, photos, procès-verbaux. Un document n’est visible des membres qu’une fois le suivi publié.</p>
        </div>
      </header>
      <label
        className={styles.depot}
        data-survol={survol || undefined}
        data-envoi={envoi ? true : undefined}
        onDragOver={(e) => {
          e.preventDefault();
          definirSurvol(true);
        }}
        onDragLeave={() => definirSurvol(false)}
        onDrop={lacher}
      >
        <input
          type="file"
          className="sr-only"
          accept=".pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp"
          disabled={!!envoi}
          onChange={(e) => {
            void deposer(e.target.files?.[0]);
            e.currentTarget.value = "";
          }}
        />
        <span className={styles.depotIcone}>
          <Icone nom="depot" taille={22} />
        </span>
        <span>
          <strong>{envoi ? `Envoi de « ${envoi} »…` : "Déposer un document"}</strong>
          <span>Glissez un fichier ici ou choisissez-le. PDF, JPG, PNG ou WebP, 10 Mo au plus.</span>
        </span>
      </label>
      <BlocAvis avis={avis} />
      <ListeDocuments
        documents={chantier.documents}
        etiquette={(document) =>
          publies.has(document.id) ? (
            <span className={ecran.badge} data-ton="vert">
              Publié
            </span>
          ) : (
            <span className={ecran.badge} data-ton="neutre">
              Interne
            </span>
          )
        }
      />
    </div>
  );
}

/* ——— Observations des entreprises ——— */

function Observations({ chantier }: { chantier: ChantierInterne }) {
  return (
    <div className={styles.bloc}>
      <header className={styles.blocTete}>
        <div>
          <h3>Observations des entreprises</h3>
          <p>Ce que signalent les entreprises rattachées. Elles restent internes.</p>
        </div>
      </header>
      {chantier.observations.length ? (
        <ul className={styles.observations}>
          {chantier.observations.map((observation) => (
            <li key={observation.id}>
              <p className={styles.observationTete}>
                <strong>{observation.auteur ?? "Compte supprimé"}</strong>
                <time dateTime={observation.date}>{dateHeure(observation.date)}</time>
              </p>
              <p className={styles.compteRendu}>{observation.texte}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className={styles.vide}>Aucune observation. Les entreprises rattachées peuvent en déposer depuis leur espace.</p>
      )}
    </div>
  );
}

/* ——— Accès : qui voit le suivi publié ——— */

function Acces({ chantier, enregistre }: { chantier: ChantierInterne; enregistre: () => void }) {
  const comptes = useLecture<{ comptes: CompteExterne[] }>(`${API}/comptes`);
  const [choix, definirChoix] = useState<number[]>(chantier.membres);
  const [avis, definirAvis] = useState<Avis>(null);
  const [envoi, definirEnvoi] = useState(false);
  const modifie = [...choix].sort().join() !== [...chantier.membres].sort().join();

  async function enregistrer(evenement: FormEvent) {
    evenement.preventDefault();
    definirEnvoi(true);
    try {
      await requeteSession(`${API}/${chantier.id}/membres`, { method: "PUT", body: JSON.stringify({ membres: choix }) });
      definirAvis({ ton: "succes", texte: "Accès enregistrés." });
      enregistre();
    } catch (erreur) {
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "Les accès n’ont pas pu être enregistrés.") });
    } finally {
      definirEnvoi(false);
    }
  }

  return (
    <form className={styles.bloc} onSubmit={enregistrer}>
      <header className={styles.blocTete}>
        <div>
          <h3>Accès au suivi</h3>
          <p>Les comptes cochés voient la dernière publication de ce chantier. Les entreprises peuvent aussi y déposer des observations.</p>
        </div>
        <Link href="/administration/comptes" className={ecran.bouton} data-variante="secondaire">
          <Icone nom="ajoutCompte" taille={18} />
          Créer un compte
        </Link>
      </header>
      {!comptes ? (
        <Attente lignes={2} libelle="Lecture des comptes…" />
      ) : comptes.erreur ? (
        <Etat icone="comptes" titre="Comptes indisponibles" compact alerte>
          La liste des comptes n’a pas pu être lue.
        </Etat>
      ) : !comptes.donnees?.comptes.length ? (
        <p className={styles.vide}>Aucun compte client ou entreprise n’existe encore. Créez-en un pour l’ouvrir à ce suivi.</p>
      ) : (
        <fieldset className={styles.comptes} disabled={envoi}>
          <legend className="sr-only">Comptes autorisés</legend>
          {comptes.donnees.comptes.map((compte) => (
            <label key={compte.id} className={styles.compte}>
              <input
                type="checkbox"
                checked={choix.includes(compte.id)}
                onChange={(e) => definirChoix(e.target.checked ? [...choix, compte.id] : choix.filter((id) => id !== compte.id))}
              />
              <span className={styles.compteIdentite}>
                <strong>{compte.name}</strong>
                <span>{compte.email}</span>
              </span>
              <span className={ecran.badge} data-ton="neutre">
                {compte.role === "client" ? "Client" : "Entreprise"}
              </span>
            </label>
          ))}
        </fieldset>
      )}
      <BlocAvis avis={avis} />
      {comptes?.donnees?.comptes.length ? (
        <div>
          <button type="submit" className={ecran.bouton} disabled={!modifie || envoi}>
            <Icone nom="coche" taille={18} />
            {envoi ? "Enregistrement…" : "Enregistrer les accès"}
          </button>
        </div>
      ) : null}
    </form>
  );
}

/* ——— Fiche d'un chantier ——— */

function Fiche({
  chantier,
  onglet,
  ouvrir,
  enregistre,
}: {
  chantier: ChantierInterne;
  onglet: Onglet;
  ouvrir: (onglet: Onglet) => boolean;
  enregistre: () => void;
}) {
  const { utilisateur } = useEspace();
  const [publication, definirPublication] = useState<"repos" | "envoi">("repos");
  const [avis, definirAvis] = useState<Avis>(null);
  const direction = utilisateur.role === "direction";
  const nombres: Partial<Record<Onglet, number>> = {
    visites: chantier.visites.length,
    documents: chantier.documents.length,
    observations: chantier.observations.length,
    acces: chantier.membres.length,
  };

  async function publier() {
    definirPublication("envoi");
    definirAvis(null);
    try {
      await requeteSession(`${API}/${chantier.id}/publication`, { method: "POST" });
      definirAvis({ ton: "succes", texte: "Suivi publié. Les membres voient désormais l’état actuel du chantier." });
      enregistre();
    } catch (erreur) {
      definirAvis({ ton: "erreur", texte: messageDe(erreur, "La publication a échoué. Réessayez.") });
    } finally {
      definirPublication("repos");
    }
  }

  return (
    <article className={styles.fiche} aria-labelledby="nom-chantier">
      <header className={styles.ficheTete}>
        <div>
          <h2 id="nom-chantier">{chantier.nom}</h2>
          <p className={styles.statut}>
            {chantier.publication ? (
              <>Dernière publication le {dateHeure(chantier.publication.publie_le)}</>
            ) : (
              "Le suivi sera visible par les membres dès sa première publication."
            )}
          </p>
        </div>
        <div className={ecran.actions}>
          {chantier.publication && (
            <a className={ecran.bouton} data-variante="secondaire" href={`${origineApi}/api/v1/chantiers/${chantier.id}/rapport`}>
              <Icone nom="telechargement" taille={18} />
              Rapport PDF
            </a>
          )}
          {direction && chantier.changements_non_publies ? (
            <button type="button" className={ecran.bouton} onClick={publier} disabled={publication === "envoi"}>
              <Icone nom="envoi" taille={18} />
              {publication === "envoi" ? "Publication…" : "Publier le suivi"}
            </button>
          ) : (
            chantier.publication &&
            !chantier.changements_non_publies && (
              <span className={ecran.badge} data-ton="vert">
                Suivi publié à jour
              </span>
            )
          )}
        </div>
      </header>
      {chantier.changements_non_publies && (
        <p className={styles.bandeau}>
          <Icone nom="oeil" taille={18} />
          {direction
            ? "Des changements ne sont pas encore visibles des membres. Publiez le suivi quand il est prêt."
            : "Ces changements seront visibles après publication par la direction."}
        </p>
      )}
      <BlocAvis avis={avis} />

      <div className={styles.onglets} role="tablist" aria-label="Sections du chantier">
        {(Object.keys(ONGLETS) as Onglet[]).map((cle) => (
          <button
            key={cle}
            type="button"
            role="tab"
            id={`onglet-${cle}`}
            aria-selected={onglet === cle}
            aria-controls="panneau-chantier"
            tabIndex={onglet === cle ? 0 : -1}
            onClick={() => {
              if (cle !== onglet) ouvrir(cle);
            }}
            onKeyDown={(e) => {
              const cles = Object.keys(ONGLETS) as Onglet[];
              const pas = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
              if (!pas && e.key !== "Home" && e.key !== "End") return;
              e.preventDefault();
              const suivant =
                e.key === "Home" ? cles[0] : e.key === "End" ? cles[cles.length - 1] : cles[(cles.indexOf(cle) + pas + cles.length) % cles.length];
              if (suivant === onglet) return;
              if (ouvrir(suivant)) document.getElementById(`onglet-${suivant}`)?.focus();
            }}
          >
            {ONGLETS[cle]}
            {nombres[cle] !== undefined && <span className={styles.nombreOnglet}>{nombres[cle]}</span>}
          </button>
        ))}
      </div>
      <div id="panneau-chantier" role="tabpanel" aria-labelledby={`onglet-${onglet}`} className={styles.panneauOnglet}>
        {onglet === "plan" && <EditionPlan chantier={chantier} enregistre={enregistre} />}
        {onglet === "visites" && <Visites chantier={chantier} enregistre={enregistre} />}
        {onglet === "documents" && <Documents chantier={chantier} enregistre={enregistre} />}
        {onglet === "observations" && <Observations chantier={chantier} />}
        {onglet === "acces" && <Acces key={chantier.membres.join()} chantier={chantier} enregistre={enregistre} />}
      </div>
    </article>
  );
}

/* ——— Liste des chantiers et création ——— */

function NouveauChantier({ cree, fermer }: { cree: (id: number) => void; fermer: () => void }) {
  const [erreur, definirErreur] = useState("");
  const [envoi, definirEnvoi] = useState(false);
  const champ = useRef<HTMLInputElement>(null);
  useEffect(() => champ.current?.focus(), []);

  async function creer(evenement: FormEvent<HTMLFormElement>) {
    evenement.preventDefault();
    definirEnvoi(true);
    definirErreur("");
    try {
      const { id } = await requeteSession<{ id: number }>(API, {
        method: "POST",
        body: JSON.stringify({ nom: String(new FormData(evenement.currentTarget).get("nom")).trim(), membres: [] }),
      });
      cree(id);
    } catch (incident) {
      definirErreur(messageDe(incident, "Le chantier n’a pas pu être ouvert."));
    } finally {
      definirEnvoi(false);
    }
  }

  return (
    <form onSubmit={creer} className={styles.nouveau}>
      <fieldset disabled={envoi}>
        <div className={ecran.champ}>
          <label htmlFor="nom-chantier-nouveau">Nom du nouveau chantier</label>
          <input
            ref={champ}
            id="nom-chantier-nouveau"
            name="nom"
            required
            minLength={2}
            maxLength={180}
            placeholder="Nom du chantier"
            aria-invalid={erreur ? true : undefined}
            aria-describedby={erreur ? "nom-chantier-erreur" : undefined}
          />
          {erreur && (
            <p className={ecran.erreur} id="nom-chantier-erreur" role="alert">
              {erreur}
            </p>
          )}
        </div>
        <div className={styles.actionsFormulaire}>
          <button type="submit" className={ecran.bouton}>
            {envoi ? "Ouverture…" : "Ouvrir le chantier"}
          </button>
          <button type="button" className={ecran.bouton} data-variante="secondaire" onClick={fermer}>
            Annuler
          </button>
        </div>
      </fieldset>
    </form>
  );
}

export function AdministrationChantiers() {
  const parametres = useSearchParams();
  const routeur = useRouter();
  const chemin = usePathname();
  const [version, relire] = useState(0);
  const [creation, ouvrirCreation] = useState(false);
  const lecture = useLecture<{ chantiers: ChantierInterne[] }>(API, version);
  const chantiers = lecture?.donnees?.chantiers;
  const voulu = Number(parametres.get("chantier"));
  const valeurOnglet = parametres.get("onglet");
  const onglet: Onglet = valeurOnglet && Object.hasOwn(ONGLETS, valeurOnglet) ? (valeurOnglet as Onglet) : "plan";
  const courant = chantiers?.find((chantier) => chantier.id === voulu) ?? chantiers?.[0];

  const aller = (id: number, suivant: Onglet = "plan") => {
    if (!abandonAccepte()) return false;
    routeur.replace(`${chemin}?chantier=${id}${suivant === "plan" ? "" : `&onglet=${suivant}`}`, { scroll: false });
    return true;
  };

  return (
    <>
      <EnteteEcran
        titre="Chantiers"
        actions={
          !creation && (
            <button type="button" className={ecran.bouton} onClick={() => ouvrirCreation(true)}>
              <Icone nom="plus" taille={18} />
              Nouveau chantier
            </button>
          )
        }
      >
        Le suivi se renseigne ici en interne. Les clients et entreprises rattachés n’en voient que la dernière version publiée par la direction.
      </EnteteEcran>
      {creation && (
        <NouveauChantier
          fermer={() => ouvrirCreation(false)}
          cree={(id) => {
            ouvrirCreation(false);
            relire((n) => n + 1);
            aller(id);
          }}
        />
      )}
      {!lecture ? (
        <Attente lignes={4} libelle="Lecture des chantiers…" />
      ) : lecture.erreur && !chantiers ? (
        <Etat icone="chantier" titre="Chantiers indisponibles" alerte action={{ libelle: "Réessayer", surClic: () => relire((n) => n + 1) }}>
          {messageDe(lecture.erreur, "La liste n’a pas pu être lue.")}
        </Etat>
      ) : !chantiers?.length ? (
        !creation && (
          <Etat icone="chantier" titre="Aucun chantier ouvert" action={{ libelle: "Ouvrir le premier chantier", surClic: () => ouvrirCreation(true) }}>
            Un chantier rassemble ses lots, son planning, le journal des visites et les documents à partager avec le client.
          </Etat>
        )
      ) : (
        <div className={styles.disposition}>
          <nav aria-label="Liste des chantiers" className={styles.liste}>
            <ul>
              {chantiers.map((chantier) => {
                const avancement = avancementPondere(chantier.lots);
                return (
                  <li key={chantier.id}>
                    <Link
                      href={`${chemin}?chantier=${chantier.id}`}
                      scroll={false}
                      replace
                      aria-current={chantier.id === courant?.id ? "page" : undefined}
                      onClick={(evenement) => {
                        if (chantier.id !== courant?.id && !abandonAccepte()) evenement.preventDefault();
                      }}
                      className={styles.element}
                    >
                      <span className={styles.elementNom}>
                        <strong>{chantier.nom}</strong>
                        <span>{chantier.publication ? (chantier.changements_non_publies ? "Changements à publier" : "Publié, à jour") : "Jamais publié"}</span>
                      </span>
                      <span className={styles.elementAvancement}>{nombreFr(Math.round(avancement))}&nbsp;%</span>
                      <Barre valeur={avancement} libelle={`Avancement de ${chantier.nom}`} />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
          {courant && (
            <Fiche
              key={courant.id}
              chantier={courant}
              onglet={onglet}
              ouvrir={(suivant) => aller(courant.id, suivant)}
              enregistre={() => relire((n) => n + 1)}
            />
          )}
        </div>
      )}
    </>
  );
}
