"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ErreurSession, requeteSession } from "@/lib/api-session";
import { IconeCourriel, IconeTelephone } from "@/components/icones/icones";
import { Icone } from "@/components/icones/interface";
import { useEspace } from "@/features/espace/coque";
import { Attente } from "@/features/espace/ecran";
import styles from "./reception.module.css";

type Collection = "demandes" | "messages";
type Filtre = "nouveau" | "traite" | "tous";
type Resume = { id: number; reference: string; nom: string; sujet: string; recu_le: string; statut: "nouveau" | "traite" };
type Liste = { elements: Resume[]; total: number; derniere_page: number };
type Detail = Resume & { email: string; telephone: string | null; texte: string; precisions: Record<string, string>; pieces: { nom: string; lien: string }[] };

const api = "/api/v1/administration/reception/";
const base = "/administration/demandes";
const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" });
const origine = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "") ?? "";

function chemin(collection: Collection, filtre: Filtre, page = 1, id?: number) {
  const params = new URLSearchParams({ collection, statut: filtre, page: String(page) });
  if (id) params.set("fiche", String(id));
  return base + "?" + params.toString();
}

function useLecture<T>(url: string, version: number) {
  const [etat, modifier] = useState<{ url: string; version: number; donnees?: T; erreur?: unknown } | null>(null);
  useEffect(() => {
    const controle = new AbortController();
    requeteSession<T>(url, { signal: controle.signal })
      .then((donnees) => {
        if (!controle.signal.aborted) modifier({ url, version, donnees });
      })
      .catch((erreur: unknown) => {
        if (!controle.signal.aborted) modifier({ url, version, erreur });
      });
    return () => controle.abort();
  }, [url, version]);
  return etat?.url === url && etat.version === version ? etat : null;
}

function Echec({ erreur, reprendre }: { erreur: unknown; reprendre: () => void }) {
  if (erreur instanceof ErreurSession && (erreur.statut === 401 || erreur.statut === 419))
    return (
      <div className={styles.etat}>
        <h2>Connexion nécessaire</h2>
        <p>Connectez-vous à votre compte pour accéder à la réception.</p>
        <Link href="/espace-client" className={styles.action}>
          Se connecter
        </Link>
      </div>
    );
  if (erreur instanceof ErreurSession && erreur.statut === 403)
    return (
      <div className={styles.etat}>
        <h2>Accès réservé</h2>
        <p>La direction et l’administration peuvent consulter la réception.</p>
        <Link href="/espace-client" className={styles.lien}>
          Revenir à mon espace
        </Link>
      </div>
    );
  if (erreur instanceof ErreurSession && erreur.statut === 404)
    return (
      <div className={styles.etat} role="alert">
        <h2>Fiche introuvable</h2>
        <p>Revenez à la liste pour choisir une correspondance disponible.</p>
      </div>
    );
  return (
    <div className={styles.etat} role="alert">
      <h2>Lecture impossible</h2>
      <p>Vérifiez votre connexion puis rechargez la réception.</p>
      <button className={styles.action} onClick={reprendre}>
        Réessayer
      </button>
    </div>
  );
}

function Statut({ statut, collection }: Pick<Resume, "statut"> & { collection: Collection }) {
  return (
    <span className={styles.statut} data-nouveau={statut === "nouveau"}>
      {statut === "nouveau" ? "À traiter" : collection === "demandes" ? "Traitée" : "Traité"}
    </span>
  );
}

function Registre({ collection, filtre, page }: { collection: Collection; filtre: Filtre; page: number }) {
  const filtres: Record<Filtre, string> = {
    nouveau: "À traiter",
    traite: collection === "demandes" ? "Traitées" : "Traités",
    tous: collection === "demandes" ? "Toutes" : "Tous",
  };
  const [version, relire] = useState(0);
  const etat = useLecture<Liste>(api + collection + "?page=" + page + (filtre === "tous" ? "" : "&statut=" + filtre), version);
  return (
    <>
      <nav className={styles.collections} aria-label="Type de correspondance">
        {(["demandes", "messages"] as const).map((type) => (
          <Link key={type} href={chemin(type, filtre)} aria-current={collection === type ? "page" : undefined}>
            {type === "demandes" ? "Demandes de prestation" : "Messages"}
          </Link>
        ))}
      </nav>
      <nav aria-label="Filtrer par statut" className={styles.filtres}>
        {(Object.keys(filtres) as Filtre[]).map((cle) => (
          <Link key={cle} href={chemin(collection, cle)} aria-current={filtre === cle ? "page" : undefined}>
            {filtres[cle]}
          </Link>
        ))}
      </nav>
      {!etat ? (
        <Attente lignes={4} libelle="Chargement de la liste…" />
      ) : etat.erreur ? (
        <Echec erreur={etat.erreur} reprendre={() => relire(version + 1)} />
      ) : (
        etat.donnees && (
          <>
            {page > etat.donnees.derniere_page ? (
              <div className={styles.etat} role="status">
                <h2>Cette page n’est plus disponible</h2>
                <Link className={styles.lien} href={chemin(collection, filtre)}>
                  Revenir à la première page
                </Link>
              </div>
            ) : etat.donnees.elements.length ? (
              <ul className={styles.liste}>
                {etat.donnees.elements.map((fiche) => (
                  <li key={fiche.id}>
                    <Link className={styles.ligne} href={chemin(collection, filtre, page, fiche.id)}>
                      <div className={styles.identite}>
                        <strong>{fiche.nom}</strong>
                        <span>{fiche.sujet}</span>
                      </div>
                      <span className={styles.reference}>{fiche.reference}</span>
                      <time dateTime={fiche.recu_le}>{date.format(new Date(fiche.recu_le))}</time>
                      <Statut collection={collection} statut={fiche.statut} />
                      <Icone nom="fleche" taille={18} className={styles.fleche} />
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.etat}>
                <h2>
                  {collection === "demandes" ? "Aucune demande" : "Aucun message"}
                  {filtre === "nouveau" ? " à traiter" : filtre === "traite" ? (collection === "demandes" ? " traitée" : " traité") : ""}
                </h2>
                <p>
                  {filtre === "traite"
                    ? "Les éléments marqués comme traités apparaîtront ici."
                    : filtre === "nouveau"
                      ? "Les nouveaux envois du formulaire apparaîtront ici."
                      : "Les envois du formulaire apparaîtront ici."}
                </p>
              </div>
            )}
            {etat.donnees.derniere_page > 1 && page <= etat.donnees.derniere_page && (
              <nav aria-label="Pagination" className={styles.pagination}>
                {page > 1 && <Link href={chemin(collection, filtre, Math.min(page - 1, etat.donnees.derniere_page))}>Page précédente</Link>}
                <span>
                  Page {page} sur {etat.donnees.derniere_page}
                </span>
                {page < etat.donnees.derniere_page && <Link href={chemin(collection, filtre, page + 1)}>Page suivante</Link>}
              </nav>
            )}
          </>
        )
      )}
    </>
  );
}

function Fiche({ collection, filtre, page, id }: { collection: Collection; filtre: Filtre; page: number; id: number }) {
  const [version, relire] = useState(0);
  const [action, modifierAction] = useState<"repos" | "envoi" | "succes">("repos");
  const [erreurAction, modifierErreur] = useState<unknown>();
  const verrou = useRef(false);
  const { recompter } = useEspace();
  const url = api + collection + "/" + id;
  const etat = useLecture<Detail>(url, version);
  const fiche = etat?.donnees;

  async function traiter() {
    if (verrou.current) return;
    verrou.current = true;
    modifierErreur(undefined);
    modifierAction("envoi");
    try {
      await requeteSession(url + "/traiter", { method: "PATCH" });
      modifierAction("succes");
      recompter();
    } catch (erreur) {
      modifierAction("repos");
      modifierErreur(erreur);
    } finally {
      verrou.current = false;
    }
  }

  return (
    <>
      <Link href={chemin(collection, filtre, page)} className={styles.retour}>
        <Icone nom="retour" taille={18} />
        Revenir à la liste
      </Link>
      {!etat ? (
        <Attente libelle="Ouverture de la fiche…" />
      ) : etat.erreur ? (
        <Echec erreur={etat.erreur} reprendre={() => relire(version + 1)} />
      ) : (
        fiche && (
          <>
            <div className={styles.bandeau}>
              <span>{fiche.reference}</span>
              <Statut collection={collection} statut={action === "succes" ? "traite" : fiche.statut} />
            </div>
            <div className={styles.dossier}>
              <article className={styles.article}>
                <h2>{fiche.sujet}</h2>
                <p className={styles.date}>
                  {fiche.nom} · <time dateTime={fiche.recu_le}>{date.format(new Date(fiche.recu_le))}</time>
                </p>
                <p className={styles.texte}>{fiche.texte}</p>
                {Object.keys(fiche.precisions).length > 0 && (
                  <dl className={styles.precisions}>
                    {Object.entries(fiche.precisions).map(([libelle, valeur]) => (
                      <div key={libelle}>
                        <dt>{libelle}</dt>
                        <dd>{valeur}</dd>
                      </div>
                    ))}
                  </dl>
                )}
                {fiche.pieces.length > 0 && (
                  <section className={styles.pieces}>
                    <h3>Pièces jointes</h3>
                    <ul>
                      {fiche.pieces.map((piece) => (
                        <li key={piece.lien}>
                          <a href={origine + piece.lien}>{piece.nom}</a>
                        </li>
                      ))}
                    </ul>
                    <button className={styles.lien} onClick={() => relire(version + 1)}>
                      Renouveler les liens
                    </button>
                  </section>
                )}
              </article>
              <aside className={styles.contact} aria-label="Coordonnées et traitement">
                <h3>Correspondant</h3>
                <strong>{fiche.nom}</strong>
                <a href={"mailto:" + fiche.email}>
                  <IconeCourriel />
                  {fiche.email}
                </a>
                {fiche.telephone && (
                  <a href={"tel:" + fiche.telephone.replace(/\s/g, "")}>
                    <IconeTelephone />
                    {fiche.telephone}
                  </a>
                )}
                {fiche.statut === "nouveau" && action !== "succes" && (
                  <button className={styles.action} onClick={traiter} disabled={action === "envoi"}>
                    {action === "envoi" ? "Enregistrement…" : collection === "demandes" ? "Marquer comme traitée" : "Marquer comme traité"}
                  </button>
                )}
                {erreurAction !== undefined && (
                  <p role="alert">
                    Le traitement a échoué. Réessayez ou <Link href="/espace-client">reconnectez-vous</Link>.
                  </p>
                )}
                <p role="status">{action === "succes" && "Le traitement a été enregistré."}</p>
              </aside>
            </div>
          </>
        )
      )}
    </>
  );
}

export function Reception() {
  const params = useSearchParams();
  const collection = params.get("collection") === "messages" ? "messages" : "demandes";
  const valeur = params.get("statut");
  const filtre = valeur === "traite" || valeur === "tous" ? valeur : "nouveau";
  const numero = Number(params.get("page"));
  const page = Number.isSafeInteger(numero) && numero >= 1 && numero <= 1000000 ? numero : 1;
  const id = Number(params.get("fiche"));
  return (
    <div className={styles.outil}>
      {Number.isSafeInteger(id) && id > 0 ? (
        <Fiche key={collection + id} collection={collection} filtre={filtre} page={page} id={id} />
      ) : (
        <Registre collection={collection} filtre={filtre} page={page} />
      )}
    </div>
  );
}
