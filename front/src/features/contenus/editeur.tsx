"use client";

import Image from "next/image";
import Link from "next/link";
import { useId, useState, type FormEvent } from "react";
import { Icone } from "@/components/icones/interface";
import { Attente, Etat, ecran } from "@/features/espace/ecran";
import { useLecture } from "@/features/espace/lecture";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import type { Rubrique, Valeur, Valeurs, Vue } from "./catalogue";
import styles from "./editeur.module.css";

const url = "/api/v1/administration/contenus";

/** La forme d'un champ, telle que l'API la décrit (App\Contenus\Registre). */
type Champ = {
  type: "ligne" | "texte" | "paragraphes" | "liste" | "telephone" | "courriel" | "vue";
  libelle: string;
  aide?: string;
  max: number;
  nombre?: number;
  facultatif?: boolean;
};
type Forme = { section: string; libelle: string; champs: Record<string, Champ> };
type Version = { version: number; brouillon: Valeurs | null; publication: Valeurs | null };
type Reponse = { rubriques: Record<string, Forme>; contenus: Record<string, Version>; peut_publier: boolean };

const VIDE: Version = { version: 0, brouillon: null, publication: null };

function expliquer(erreur: unknown) {
  if (erreur instanceof ErreurSession && erreur.statut === 409)
    return "Ce contenu a changé depuis son ouverture. Rechargez la version enregistrée pour la relire.";
  if (erreur instanceof ErreurSession && erreur.statut === 422) return "Certaines réponses sont à corriger : elles sont signalées sous chaque champ.";
  if (erreur instanceof ErreurSession) return erreur.message;
  return "Impossible de joindre l’administration. Réessayez dans un instant.";
}

/** Les valeurs affichées : celles d'origine, puis la version en ligne, puis le brouillon. */
const lire = (rubrique: Rubrique, etat: Version): Valeurs => ({ ...rubrique.initial, ...(etat.brouillon ?? etat.publication ?? {}) });
const egal = (a: Valeurs, b: Valeurs) => JSON.stringify(a) === JSON.stringify(b);

/** Plusieurs textes dans l'ordre : paragraphes d'un récit, domaines, numéros. */
function ChampListe({ id, champ, valeur, changer }: { id: string; champ: Champ; valeur: string[]; changer: (v: string[]) => void }) {
  const long = champ.type === "paragraphes";
  const maximum = champ.nombre ?? 8;
  const remplacer = (i: number, texte: string) => changer(valeur.map((v, k) => (k === i ? texte : v)));
  const deplacer = (i: number, sens: -1 | 1) => {
    const copie = [...valeur];
    [copie[i], copie[i + sens]] = [copie[i + sens], copie[i]];
    changer(copie);
  };
  const element = long ? "Paragraphe" : "Élément";
  return (
    <ol className={styles.liste2}>
      {valeur.map((texte, i) => (
        <li key={i} className={styles.element}>
          <label htmlFor={`${id}-${i}`} className="sr-only">
            {element} {i + 1}
          </label>
          {long ? (
            <textarea id={`${id}-${i}`} rows={4} maxLength={champ.max} value={texte} onChange={(e) => remplacer(i, e.target.value)} />
          ) : (
            <input id={`${id}-${i}`} maxLength={champ.max} value={texte} onChange={(e) => remplacer(i, e.target.value)} />
          )}
          <div className={styles.elementActions}>
            <button
              type="button"
              className={styles.petit}
              disabled={i === 0}
              onClick={() => deplacer(i, -1)}
              aria-label={`Monter ${element.toLowerCase()} ${i + 1}`}
            >
              Monter
            </button>
            <button
              type="button"
              className={styles.petit}
              disabled={i === valeur.length - 1}
              onClick={() => deplacer(i, 1)}
              aria-label={`Descendre ${element.toLowerCase()} ${i + 1}`}
            >
              Descendre
            </button>
            <button
              type="button"
              className={styles.petit}
              data-ton="danger"
              onClick={() => changer(valeur.filter((_, k) => k !== i))}
              aria-label={`Retirer ${element.toLowerCase()} ${i + 1}`}
            >
              <Icone nom="corbeille" taille={14} />
              Retirer
            </button>
          </div>
        </li>
      ))}
      {valeur.length < maximum && (
        <li>
          <button type="button" className={ecran.bouton} data-variante="secondaire" onClick={() => changer([...valeur, ""])}>
            <Icone nom="plus" taille={16} />
            Ajouter {long ? "un paragraphe" : "un élément"}
          </button>
        </li>
      )}
    </ol>
  );
}

function ChampVue({ id, vues, valeur, changer }: { id: string; vues: Vue[]; valeur: number; changer: (v: number) => void }) {
  return (
    <div className={styles.vues} role="radiogroup" aria-labelledby={id}>
      {vues.map((vue, index) => (
        <label key={vue.src} className={styles.vue}>
          <input type="radio" name={id} className="sr-only" checked={valeur === index} onChange={() => changer(index)} />
          <Image src={vue.src} width={240} height={150} alt={vue.alt} sizes="(max-width: 48rem) 45vw, 240px" />
          <span>
            <Icone nom="coche" taille={14} />
            {vue.nom}
          </span>
        </label>
      ))}
    </div>
  );
}

function Formulaire({
  rubrique,
  forme,
  etat,
  peutPublier,
  actualiser,
  verrouiller,
}: {
  rubrique: Rubrique;
  forme: Forme;
  etat: Version;
  peutPublier: boolean;
  actualiser: (version: Version) => void;
  verrouiller: (valeur: boolean) => void;
}) {
  const prefixe = useId();
  const initial = lire(rubrique, etat);
  const [saisie, saisir] = useState<Valeurs>(initial);
  const [occupe, patienter] = useState(false);
  const [erreur, echouer] = useState("");
  const [erreurs, definirErreurs] = useState<Record<string, string[]>>({});
  const [conflit, constaterConflit] = useState(false);
  const modifie = !egal(saisie, initial);
  const publiable = peutPublier && !!etat.brouillon && !modifie;
  const champs = Object.entries(forme.champs).filter(([, champ]) => champ.type !== "vue" || rubrique.vues);

  function changer(nom: string, valeur: Valeur) {
    const suivante = { ...saisie, [nom]: valeur };
    saisir(suivante);
    verrouiller(!egal(suivante, initial));
  }

  /** Ce qui part à l'API : les listes facultatives vides ne sont pas envoyées. */
  function charge(): Valeurs {
    const resultat: Valeurs = {};
    for (const [nom, champ] of Object.entries(forme.champs)) {
      const valeur = saisie[nom];
      if (valeur === undefined) continue;
      if (Array.isArray(valeur)) {
        const pleins = valeur.map((v) => v.trim()).filter(Boolean);
        if (pleins.length === 0 && champ.facultatif) continue;
        resultat[nom] = pleins;
      } else resultat[nom] = typeof valeur === "string" ? valeur.trim() : valeur;
    }
    return resultat;
  }

  async function enregistrer(publication: boolean) {
    patienter(true);
    verrouiller(true);
    echouer("");
    definirErreurs({});
    let reussi = false;
    try {
      const envoi = publication ? null : charge();
      const reponse = await requeteSession<{ version: number }>(url + "/" + rubrique.cle + (publication ? "/publication" : ""), {
        method: publication ? "POST" : "PUT",
        body: JSON.stringify(publication ? { version: etat.version } : { version: etat.version, ...envoi }),
      });
      reussi = true;
      actualiser(publication ? { version: reponse.version, brouillon: null, publication: initial } : { ...etat, version: reponse.version, brouillon: envoi });
    } catch (e) {
      echouer(expliquer(e));
      if (e instanceof ErreurSession) definirErreurs(e.erreurs ?? {});
      constaterConflit(e instanceof ErreurSession && e.statut === 409);
    } finally {
      patienter(false);
      verrouiller(!reussi && modifie);
    }
  }

  function soumettre(e: FormEvent) {
    e.preventDefault();
    void enregistrer(false);
  }

  /** Les erreurs d'un champ, y compris celles de ses éléments (« mot.2 »). */
  const erreursDe = (nom: string) =>
    Object.entries(erreurs)
      .filter(([cle]) => cle === nom || cle.startsWith(nom + "."))
      .flatMap(([cle, messages]) => (cle === nom ? messages : messages.map((m) => `Élément ${Number(cle.split(".")[1]) + 1} : ${m}`)));

  return (
    <form onSubmit={soumettre} className={styles.fiche} noValidate>
      <header className={styles.ficheTete}>
        <div>
          <h2>{rubrique.nom}</h2>
          <p className={styles.etatFiche}>
            {etat.brouillon ? (
              <span className={ecran.badge}>Brouillon à valider</span>
            ) : etat.publication ? (
              <span className={ecran.badge} data-ton="vert">
                Modifié, en ligne
              </span>
            ) : (
              <span className={ecran.badge}>Texte d’origine</span>
            )}
            <span>{rubrique.section}</span>
          </p>
        </div>
        <Link href={rubrique.page} target="_blank" className={ecran.bouton} data-variante="discret">
          Voir sur le site
          <Icone nom="externe" taille={16} />
          <span className="sr-only"> (nouvel onglet)</span>
        </Link>
      </header>

      <fieldset disabled={occupe} className={styles.champs}>
        <legend className="sr-only">Contenu de « {rubrique.nom} »</legend>
        {champs.map(([nom, champ]) => {
          const id = `${prefixe}-${nom}`;
          const valeur = saisie[nom];
          const fautes = erreursDe(nom);
          const decrit = [champ.aide && `${id}-aide`, fautes.length > 0 && `${id}-erreur`].filter(Boolean).join(" ") || undefined;
          return (
            <div key={nom} className={ecran.champ}>
              {champ.type === "vue" || champ.type === "paragraphes" || champ.type === "liste" ? (
                <p id={id} className={styles.couvertureTitre}>
                  {champ.libelle}
                  {champ.facultatif && <span className={styles.facultatif}> (facultatif)</span>}
                </p>
              ) : (
                <label htmlFor={id}>{champ.libelle}</label>
              )}
              {champ.aide && (
                <p className={ecran.aide} id={`${id}-aide`}>
                  {champ.aide}
                </p>
              )}
              {champ.type === "vue" && rubrique.vues ? (
                <ChampVue id={id} vues={rubrique.vues} valeur={typeof valeur === "number" ? valeur : 0} changer={(v) => changer(nom, v)} />
              ) : champ.type === "paragraphes" || champ.type === "liste" ? (
                <ChampListe id={id} champ={champ} valeur={Array.isArray(valeur) ? valeur : []} changer={(v) => changer(nom, v)} />
              ) : champ.type === "texte" ? (
                <>
                  <textarea
                    id={id}
                    rows={5}
                    maxLength={champ.max}
                    value={String(valeur ?? "")}
                    aria-describedby={decrit}
                    aria-invalid={fautes.length > 0 || undefined}
                    onChange={(e) => changer(nom, e.target.value)}
                  />
                  <p className={ecran.aide}>
                    {String(valeur ?? "").length.toLocaleString("fr-FR")} / {champ.max.toLocaleString("fr-FR")} caractères
                  </p>
                </>
              ) : (
                <input
                  id={id}
                  type={champ.type === "courriel" ? "email" : champ.type === "telephone" ? "tel" : "text"}
                  inputMode={champ.type === "telephone" ? "tel" : undefined}
                  autoComplete="off"
                  maxLength={champ.max}
                  value={String(valeur ?? "")}
                  aria-describedby={decrit}
                  aria-invalid={fautes.length > 0 || undefined}
                  onChange={(e) => changer(nom, e.target.value)}
                />
              )}
              {fautes.length > 0 && (
                <p className={styles.erreurChamp} id={`${id}-erreur`}>
                  {fautes.join(" ")}
                </p>
              )}
            </div>
          );
        })}
      </fieldset>

      <div aria-live="polite">
        {erreur && (
          <p className={ecran.avis} data-ton="erreur" role="alert">
            <Icone nom="croix" taille={18} />
            {erreur}
          </p>
        )}
      </div>

      <div className={styles.actions}>
        {conflit ? (
          <button type="button" className={ecran.bouton} onClick={() => window.location.reload()}>
            Recharger la version enregistrée
          </button>
        ) : publiable ? (
          <button type="button" className={ecran.bouton} disabled={occupe} onClick={() => void enregistrer(true)}>
            <Icone nom="envoi" taille={18} />
            {occupe ? "Publication…" : "Valider et publier"}
          </button>
        ) : (
          <button type="submit" className={ecran.bouton} disabled={!modifie || occupe}>
            <Icone nom="coche" taille={18} />
            {occupe ? "Enregistrement…" : "Enregistrer le brouillon"}
          </button>
        )}
        {modifie && (
          <button
            type="button"
            className={ecran.bouton}
            data-variante="secondaire"
            disabled={occupe}
            onClick={() => {
              saisir(initial);
              verrouiller(false);
              definirErreurs({});
            }}
          >
            Annuler les modifications
          </button>
        )}
        {!modifie && etat.brouillon && !peutPublier && <p className={ecran.aide}>La direction relira ce brouillon avant de le mettre en ligne.</p>}
      </div>
    </form>
  );
}

export function Editeur({ catalogue }: { catalogue: Rubrique[] }) {
  const [essai, reprendre] = useState(0);
  const lecture = useLecture<Reponse>(url, essai);
  const [locales, definirLocales] = useState<Record<string, Version>>({});
  const [cle, choisir] = useState(catalogue[0].cle);
  const [verrou, verrouiller] = useState(false);
  const [filtre, filtrer] = useState("");

  if (!lecture) return <Attente lignes={4} libelle="Ouverture des contenus…" />;
  if (lecture.erreur || !lecture.donnees)
    return (
      <Etat icone="contenu" titre="Contenus indisponibles" alerte action={{ libelle: "Réessayer", surClic: () => reprendre(essai + 1) }}>
        {expliquer(lecture.erreur)}
      </Etat>
    );

  const donnees = lecture.donnees;
  const contenus = { ...donnees.contenus, ...locales };
  // Seules les rubriques que l'API connaît sont proposées.
  const disponibles = catalogue.filter((r) => donnees.rubriques[r.cle]);
  const cherche = filtre.trim().toLocaleLowerCase("fr");
  const visibles = cherche ? disponibles.filter((r) => `${r.nom} ${r.section}`.toLocaleLowerCase("fr").includes(cherche)) : disponibles;
  const rubrique = disponibles.find((r) => r.cle === cle) ?? disponibles[0];
  const sections = [...new Set(visibles.map((r) => r.section))];

  if (!rubrique)
    return (
      <Etat icone="contenu" titre="Aucun contenu modifiable" compact>
        Le serveur ne propose aucune rubrique pour le moment.
      </Etat>
    );
  const version = contenus[rubrique.cle] ?? VIDE;

  return (
    <div className={styles.colonnes}>
      <nav aria-label="Contenus modifiables" className={styles.liste}>
        <div className={ecran.champ}>
          <label htmlFor="filtre-contenus">Rechercher un contenu</label>
          <input id="filtre-contenus" type="search" value={filtre} onChange={(e) => filtrer(e.target.value)} placeholder="Projet, métier, rubrique…" />
        </div>
        {verrou && <p className={styles.verrou}>Enregistrez ou annulez vos modifications pour changer de contenu.</p>}
        {sections.length === 0 && <p className={ecran.aide}>Aucun contenu ne correspond à « {filtre} ».</p>}
        {sections.map((section) => (
          <div key={section} className={styles.groupe}>
            <h2>{section}</h2>
            <ul>
              {visibles
                .filter((r) => r.section === section)
                .map((r) => {
                  const etat = contenus[r.cle];
                  return (
                    <li key={r.cle}>
                      <button
                        type="button"
                        aria-current={r.cle === rubrique.cle ? "true" : undefined}
                        disabled={verrou && r.cle !== rubrique.cle}
                        onClick={() => choisir(r.cle)}
                      >
                        <span>{r.nom}</span>
                        {etat?.brouillon && <span className={styles.point} aria-label="brouillon à valider" />}
                      </button>
                    </li>
                  );
                })}
            </ul>
          </div>
        ))}
      </nav>
      <section aria-label="Modification du contenu">
        <Formulaire
          key={rubrique.cle + "-" + version.version}
          rubrique={rubrique}
          forme={donnees.rubriques[rubrique.cle]}
          etat={version}
          peutPublier={donnees.peut_publier}
          actualiser={(valeur) => definirLocales({ ...locales, [rubrique.cle]: valeur })}
          verrouiller={verrouiller}
        />
      </section>
    </div>
  );
}
