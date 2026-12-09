"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Icone } from "@/components/icones/interface";
import { Attente, Etat, ecran } from "@/features/espace/ecran";
import { useLecture } from "@/features/espace/lecture";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import type { Rubrique, Texte } from "./catalogue";
import styles from "./editeur.module.css";

const url = "/api/v1/administration/contenus";
const TEXTE_MAX = 5000;

type Version = { version: number; brouillon: Texte | null; publication: Texte | null };
type Reponse = { contenus: Record<string, Version>; peut_publier: boolean };

function expliquer(erreur: unknown) {
  if (erreur instanceof ErreurSession && erreur.statut === 409)
    return "Ce contenu a changé depuis son ouverture. Rechargez la version enregistrée pour la relire.";
  if (erreur instanceof ErreurSession) return Object.values(erreur.erreurs).flat().join(" ") || erreur.message;
  return "Impossible de joindre l’administration. Réessayez dans un instant.";
}

function Formulaire({
  rubrique,
  etat,
  peutPublier,
  actualiser,
  verrouiller,
}: {
  rubrique: Rubrique;
  etat: Version;
  peutPublier: boolean;
  actualiser: (version: Version) => void;
  verrouiller: (valeur: boolean) => void;
}) {
  const initial = etat.brouillon ?? etat.publication ?? rubrique.initial;
  const [saisie, saisir] = useState(initial);
  const [occupe, patienter] = useState(false);
  const [erreur, echouer] = useState("");
  const [avis, signaler] = useState("");
  const [conflit, constaterConflit] = useState(false);
  const differe = (valeur: Texte) => valeur.titre !== initial.titre || valeur.texte !== initial.texte || valeur.couverture !== initial.couverture;
  const modifie = differe(saisie);
  const publiable = peutPublier && !!etat.brouillon && !modifie;

  function changer(valeur: Texte) {
    saisir(valeur);
    verrouiller(differe(valeur));
    signaler("");
  }

  async function enregistrer(publication: boolean) {
    patienter(true);
    verrouiller(true);
    echouer("");
    signaler("");
    let reussi = false;
    try {
      const donnees = publication ? { version: etat.version } : { version: etat.version, ...saisie };
      const reponse = await requeteSession<{ version: number }>(url + "/" + rubrique.cle + (publication ? "/publication" : ""), {
        method: publication ? "POST" : "PUT",
        body: JSON.stringify(donnees),
      });
      reussi = true;
      actualiser(publication ? { version: reponse.version, brouillon: null, publication: initial } : { ...etat, version: reponse.version, brouillon: saisie });
    } catch (e) {
      echouer(expliquer(e));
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

  return (
    <form onSubmit={soumettre} className={styles.fiche}>
      <header className={styles.ficheTete}>
        <div>
          <h2>{saisie.titre || "Sans titre"}</h2>
          <p className={styles.etatFiche}>
            {etat.brouillon ? (
              <span className={ecran.badge}>Brouillon à valider</span>
            ) : (
              <span className={ecran.badge} data-ton="vert">
                En ligne
              </span>
            )}
            <span>{rubrique.section}</span>
          </p>
        </div>
        <Link href={rubrique.vues ? "/projets" : "/agence"} target="_blank" className={ecran.bouton} data-variante="discret">
          Voir la page publique
          <Icone nom="externe" taille={16} />
          <span className="sr-only"> (nouvel onglet)</span>
        </Link>
      </header>

      <fieldset disabled={occupe} className={styles.champs}>
        <legend className="sr-only">Texte de « {rubrique.initial.titre} »</legend>
        <div className={ecran.champ}>
          <label htmlFor="titre">Titre</label>
          <input id="titre" required maxLength={180} value={saisie.titre} onChange={(e) => changer({ ...saisie, titre: e.target.value })} />
        </div>
        <div className={ecran.champ}>
          <label htmlFor="texte">Texte</label>
          <textarea
            id="texte"
            required
            maxLength={TEXTE_MAX}
            rows={7}
            value={saisie.texte}
            aria-describedby="texte-compte"
            onChange={(e) => changer({ ...saisie, texte: e.target.value })}
          />
          <p className={ecran.aide} id="texte-compte">
            {saisie.texte.length.toLocaleString("fr-FR")} / {TEXTE_MAX.toLocaleString("fr-FR")} caractères
          </p>
        </div>
        {rubrique.vues && (
          <div className={styles.couverture} role="radiogroup" aria-labelledby="couverture-titre">
            <p id="couverture-titre" className={styles.couvertureTitre}>
              Vue de couverture
            </p>
            <div className={styles.vues}>
              {rubrique.vues.map((vue, index) => (
                <label key={vue.src} className={styles.vue}>
                  <input
                    type="radio"
                    name="couverture"
                    className="sr-only"
                    checked={(saisie.couverture ?? 0) === index}
                    onChange={() => changer({ ...saisie, couverture: index })}
                  />
                  <Image src={vue.src} width={240} height={150} alt={vue.alt} sizes="(max-width: 48rem) 45vw, 240px" />
                  <span>
                    <Icone nom="coche" taille={14} />
                    {vue.nom}
                  </span>
                </label>
              ))}
            </div>
            <p className={ecran.aide}>Images de synthèse.</p>
          </div>
        )}
      </fieldset>

      <div aria-live="polite">
        {erreur && (
          <p className={ecran.avis} data-ton="erreur" role="alert">
            <Icone nom="croix" taille={18} />
            {erreur}
          </p>
        )}
        {avis && (
          <p className={ecran.avis}>
            <Icone nom="coche" taille={18} />
            {avis}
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
          <button type="button" className={ecran.bouton} data-variante="secondaire" disabled={occupe} onClick={() => changer(initial)}>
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

  if (!lecture) return <Attente lignes={4} libelle="Ouverture des contenus…" />;
  if (lecture.erreur || !lecture.donnees)
    return (
      <Etat icone="contenu" titre="Contenus indisponibles" alerte action={{ libelle: "Réessayer", surClic: () => reprendre(essai + 1) }}>
        {expliquer(lecture.erreur)}
      </Etat>
    );

  const donnees = lecture.donnees;
  const contenus = { ...donnees.contenus, ...locales };
  const rubrique = catalogue.find((r) => r.cle === cle)!;
  const version = contenus[cle];
  const sections = [...new Set(catalogue.map((r) => r.section))];

  return (
    <div className={styles.colonnes}>
      <nav aria-label="Contenus modifiables" className={styles.liste}>
        {verrou && <p className={styles.verrou}>Enregistrez ou annulez vos modifications pour changer de contenu.</p>}
        {sections.map((section) => (
          <div key={section} className={styles.groupe}>
            <h2>{section}</h2>
            <ul>
              {catalogue
                .filter((r) => r.section === section)
                .map((r) => {
                  const etat = contenus[r.cle];
                  return (
                    <li key={r.cle}>
                      <button type="button" aria-current={r.cle === cle ? "true" : undefined} disabled={verrou && r.cle !== cle} onClick={() => choisir(r.cle)}>
                        <span>{(etat?.brouillon ?? etat?.publication ?? r.initial).titre}</span>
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
        {version ? (
          <Formulaire
            key={cle + "-" + version.version}
            rubrique={rubrique}
            etat={version}
            peutPublier={donnees.peut_publier}
            actualiser={(valeur) => definirLocales({ ...locales, [cle]: valeur })}
            verrouiller={verrouiller}
          />
        ) : (
          <Etat icone="contenu" titre="Contenu indisponible" compact>
            Ce contenu n’existe pas encore côté serveur.
          </Etat>
        )}
      </section>
    </div>
  );
}
