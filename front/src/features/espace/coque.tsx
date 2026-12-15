"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createContext, use, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Icone } from "@/components/icones/interface";
import { Passage } from "@/components/passage/passage";
import { ErreurSession, requeteSession, type Utilisateur } from "@/lib/api-session";
import { accueilDe, estInterne, libellesRoles, rubriques } from "./roles";
import { Etat } from "./ecran";
import styles from "./coque.module.css";

type Contexte = { utilisateur: Utilisateur; aTraiter: number | null; recompter: () => void };
const EspaceContexte = createContext<Contexte | null>(null);

/** Le compte connecté, pour les écrans rendus dans la coque. */
export function useEspace() {
  const contexte = use(EspaceContexte);
  if (!contexte) throw new Error("useEspace s’utilise dans <CoqueEspace>.");
  return contexte;
}

type Etape = { etat: "chargement" } | { etat: "pret"; utilisateur: Utilisateur } | { etat: "echec"; message: string };

const initiales = (nom: string) =>
  nom
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((mot) => mot[0]?.toUpperCase())
    .join("");

/**
 * Cadre commun des écrans connectés : rail de navigation, compte, déconnexion.
 * Sans session, renvoie vers la connexion ; avec un compte qui n'a pas accès, explique et propose le retour.
 */
export function CoqueEspace({ acces, children }: { acces: "interne" | "externe"; children: ReactNode }) {
  const chemin = usePathname();
  const routeur = useRouter();
  const [etape, definirEtape] = useState<Etape>({ etat: "chargement" });
  const [essai, reessayer] = useState(0);
  const [aTraiter, definirATraiter] = useState<number | null>(null);
  const [compte, relancerCompte] = useState(0);
  const [sortie, definirSortie] = useState(false);
  const [echecSortie, signalerEchecSortie] = useState(false);
  const [menu, ouvrirMenu] = useState(false);
  const bascule = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const controle = new AbortController();
    requeteSession<{ utilisateur: Utilisateur | null }>("/api/v1/session", { signal: controle.signal })
      .then(({ utilisateur }) => {
        if (controle.signal.aborted) return;
        if (!utilisateur) routeur.replace("/espace-client?retour=" + encodeURIComponent(chemin));
        else definirEtape({ etat: "pret", utilisateur });
      })
      .catch((erreur: unknown) => {
        if (!controle.signal.aborted)
          definirEtape({
            etat: "echec",
            message: erreur instanceof ErreurSession ? erreur.message : "Le service est indisponible. Réessayez dans un instant.",
          });
      });
    return () => controle.abort();
    // La session se vérifie à l'ouverture de l'espace, pas à chaque changement d'écran.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [essai]);

  const utilisateur = etape.etat === "pret" ? etape.utilisateur : null;
  const interne = utilisateur ? estInterne(utilisateur.role) : false;

  useEffect(() => {
    if (!interne) return;
    const controle = new AbortController();
    const base = "/api/v1/administration/reception/";
    Promise.all(["demandes", "messages"].map((type) => requeteSession<{ total: number }>(base + type + "?statut=nouveau", { signal: controle.signal })))
      .then((listes) => !controle.signal.aborted && definirATraiter(listes.reduce((somme, liste) => somme + liste.total, 0)))
      .catch(() => !controle.signal.aborted && definirATraiter(null));
    return () => controle.abort();
  }, [interne, compte]);

  const recompter = useCallback(() => relancerCompte((n) => n + 1), []);

  async function deconnecter() {
    definirSortie(true);
    signalerEchecSortie(false);
    try {
      await requeteSession<void>("/api/v1/session", { method: "DELETE" });
    } catch (erreur) {
      if (!(erreur instanceof ErreurSession && erreur.statut === 401)) {
        definirSortie(false);
        signalerEchecSortie(true);
        return;
      }
    }
    routeur.replace("/espace-client");
  }

  const autorise = utilisateur && (acces === "interne") === interne;
  const liens = utilisateur ? rubriques[interne ? "interne" : "externe"] : [];

  return (
    <div className={styles.coque} data-menu={menu || undefined}>
      <a href="#ecran" className={styles.evitement}>
        Aller au contenu
      </a>
      <header
        className={styles.rail}
        onKeyDown={(e) => {
          if (menu && e.key === "Escape") {
            ouvrirMenu(false);
            bascule.current?.focus();
          }
        }}
        onBlur={(e) => {
          if (menu && e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) ouvrirMenu(false);
        }}
      >
        <Link href="/" className={styles.marque} aria-label="KAÏA, site public">
          <Image src="/marque/kaia-logo.svg" alt="" width={58} height={50} unoptimized priority />
        </Link>
        {utilisateur && (
          <button
            ref={bascule}
            type="button"
            className={styles.bascule}
            aria-expanded={menu}
            aria-controls="navigation-espace"
            onClick={() => ouvrirMenu(!menu)}
          >
            <Icone nom={menu ? "croix" : "menu"} />
            <span className="sr-only">{menu ? "Fermer le menu" : "Ouvrir le menu"}</span>
          </button>
        )}
        <div className={styles.tiroir} id="navigation-espace">
          <nav aria-label="Espace" className={styles.navigation}>
            {utilisateur ? (
              <ul>
                {liens.map((rubrique) => {
                  const actif = chemin === rubrique.href || (rubrique.href !== "/administration" && chemin.startsWith(rubrique.href + "/"));
                  const nombre = rubrique.compteur === "reception" ? aTraiter : null;
                  return (
                    <li key={rubrique.href}>
                      <Link href={rubrique.href} aria-current={actif ? "page" : undefined} onClick={() => ouvrirMenu(false)}>
                        <span className={styles.pastille}>
                          <Icone nom={rubrique.icone} taille={18} />
                        </span>
                        <span className={styles.libelle}>{rubrique.libelle}</span>
                        {!!nombre && (
                          <span key={nombre} className={styles.compteur}>
                            {nombre}
                            <span className="sr-only"> à traiter</span>
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
                {!interne && (
                  <li>
                    <Link href="/contact">
                      <span className={styles.pastille}>
                        <Icone nom="bulle" taille={18} />
                      </span>
                      <span className={styles.libelle}>Écrire à l’agence</span>
                    </Link>
                  </li>
                )}
              </ul>
            ) : (
              <ul aria-hidden="true" className={styles.squelette}>
                {[0, 1, 2, 3].map((n) => (
                  <li key={n} />
                ))}
              </ul>
            )}
          </nav>
          {utilisateur && (
            <div className={styles.compte}>
              <span className={styles.initiales} aria-hidden="true">
                {initiales(utilisateur.name)}
              </span>
              <span className={styles.identite}>
                <strong>{utilisateur.name}</strong>
                <span>{libellesRoles[utilisateur.role]}</span>
              </span>
              <button type="button" className={styles.sortie} onClick={deconnecter} disabled={sortie}>
                <Icone nom="sortie" taille={18} />
                <span>{sortie ? "Déconnexion…" : echecSortie ? "Réessayer la déconnexion" : "Se déconnecter"}</span>
              </button>
              {echecSortie && (
                <p className={styles.echecSortie} role="alert">
                  Déconnexion non confirmée. Vérifiez votre connexion et réessayez.
                </p>
              )}
            </div>
          )}
        </div>
      </header>
      <main id="ecran" tabIndex={-1} className={styles.principal}>
        <div className={styles.contenu}>
          <noscript>
            <h1>Accéder à votre espace</h1>
            <p>Activez JavaScript dans votre navigateur puis rechargez la page pour vérifier votre session.</p>
            <Link href="/">Revenir au site KAÏA</Link>
          </noscript>
          {etape.etat === "chargement" ? (
            <div className={styles.attente} role="status">
              <span className="sr-only">Ouverture de votre espace…</span>
              <span />
              <span />
              <span />
            </div>
          ) : etape.etat === "echec" ? (
            <Etat
              principal
              icone="cadenas"
              titre="Espace momentanément indisponible"
              action={{
                libelle: "Réessayer",
                surClic: () => {
                  definirEtape({ etat: "chargement" });
                  reessayer(essai + 1);
                },
              }}
              alerte
            >
              {etape.message}
            </Etat>
          ) : !autorise ? (
            <Etat
              principal
              icone="cadenas"
              titre={acces === "interne" ? "Écran réservé à l’équipe KAÏA" : "Écran réservé aux clients et entreprises"}
              lien={{ libelle: "Retour à mon espace", href: accueilDe(utilisateur!.role) }}
            >
              {acces === "interne"
                ? "Votre compte donne accès au suivi des chantiers auxquels l’agence vous a rattaché."
                : "Les comptes de l’équipe suivent les chantiers depuis l’administration."}
            </Etat>
          ) : (
            <EspaceContexte value={{ utilisateur: utilisateur!, aTraiter, recompter }}>
              <Passage genre="ecran" key={chemin}>
                {children}
              </Passage>
            </EspaceContexte>
          )}
        </div>
      </main>
    </div>
  );
}
