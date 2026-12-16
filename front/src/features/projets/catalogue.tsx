"use client";

import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Image, { type StaticImageData } from "next/image";
import { LienFiche } from "./navigation-projet";
import { PhotoProjet } from "./photo-projet";
import { useEffect, useRef, useState } from "react";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./catalogue.module.css";
import type { Famille } from "./projets-data";

export type Carte = {
  slug: string;
  titre: string;
  categorie: string;
  famille: Famille;
  /** Lieu (ou pays) et phase : la ligne sous le titre. */
  repere: string;
  vues: number;
  image: StaticImageData;
  alt: string;
  lien: boolean;
  /** Vraies photos de chantier plutôt que des images de synthèse. */
  photos: boolean;
};

const EASE = [0.16, 1, 0.3, 1] as const;

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Contenu({ c, numero, sizes }: { c: Carte; numero: number; sizes: string }) {
  return (
    <>
      <PhotoProjet slug={c.slug}>
        <Cadre
          className={styles.visuel}
          rayon="1.5rem"
          revele
          parallaxe
          curseur={c.lien ? "Voir le projet" : undefined}
          haut={<span className={styles.categorie}>{c.categorie}</span>}
          bas={
            c.lien ? (
              <span className={styles.rond} aria-hidden="true">
                <Fleche />
              </span>
            ) : undefined
          }
        >
          <Image src={c.image} alt={c.alt} fill placeholder="blur" sizes={sizes} className={styles.photo} />
          <span className={styles.synthese}>{c.photos ? "Photo du chantier" : "Image de synthèse"}</span>
        </Cadre>
      </PhotoProjet>
      <span className={styles.legende}>
        <span className={styles.numero} aria-hidden="true">
          {String(numero).padStart(2, "0")}
        </span>
        <span className={styles.titre}>{c.titre}</span>
        <span className={styles.repere}>
          <span>{c.repere}</span>
          <span className={styles.vues}>
            {c.vues} {c.photos ? (c.vues > 1 ? "photos" : "photo") : c.vues > 1 ? "vues" : "vue"}
          </span>
        </span>
      </span>
    </>
  );
}

/**
 * Le catalogue de « Nos projets » : un filtre par famille (la pastille glisse d'un choix à
 * l'autre) et une grille éditoriale, deux projets par rangée en largeurs alternées. Au filtrage,
 * les cartes se replacent (animations de mise en page de Framer Motion). En mode doux, le filtre
 * agit sur place, sans mouvement.
 *
 * Les cadres se découvrent au trait en entrant à l'écran (data-revele, globals.css). Le composant
 * Revelation de la page ne voit que les cartes présentes au chargement : celles qui reviennent
 * après un filtre sont observées ici.
 */
export function Catalogue({ cartes, familles }: { cartes: readonly Carte[]; familles: readonly { id: Famille; nom: string }[] }) {
  const [famille, setFamille] = useState<Famille | "tous">("tous");
  const reduit = useReducedMotion();
  const grille = useRef<HTMLUListElement>(null);
  const rangee = useRef<HTMLDivElement>(null);

  const visibles = famille === "tous" ? cartes : cartes.filter((c) => c.famille === famille);
  const choix = [
    { id: "tous" as const, nom: "Tous", nombre: cartes.length },
    ...familles.map((f) => ({ ...f, nombre: cartes.filter((c) => c.famille === f.id).length })).filter((f) => f.nombre > 0),
  ];
  const transition = reduit ? { duration: 0 } : { duration: 0.7, ease: EASE };

  useEffect(() => {
    const racine = grille.current;
    if (!racine) return;
    const observateur = new IntersectionObserver(
      (entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          (entree.target as HTMLElement).dataset.vu = "";
          observateur.unobserve(entree.target);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    racine.querySelectorAll<HTMLElement>("[data-revele]:not([data-vu])").forEach((el) => observateur.observe(el));
    return () => observateur.disconnect();
  }, [famille]);

  // Sur un écran étroit la rangée défile : la famille choisie revient au centre.
  useEffect(() => {
    const boite = rangee.current;
    const actif = boite?.querySelector<HTMLElement>('[aria-pressed="true"]');
    if (!boite || !actif || boite.scrollWidth <= boite.clientWidth) return;
    const gauche = actif.offsetLeft - (boite.clientWidth - actif.offsetWidth) / 2;
    boite.scrollTo({ left: Math.max(0, gauche), behavior: reduit ? "auto" : "smooth" });
  }, [famille, reduit]);

  return (
    <LayoutGroup>
      <div className={styles.barre}>
        <div ref={rangee} className={styles.filtres} role="group" aria-label="Filtrer les projets par famille">
          {choix.map((f) => (
            <button key={f.id} type="button" className={styles.filtre} aria-pressed={famille === f.id} onClick={() => setFamille(f.id)}>
              {famille === f.id && (
                <motion.span
                  layoutId="filtre-actif"
                  className={styles.filtreFond}
                  transition={reduit ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 36 }}
                />
              )}
              <span className={styles.filtreNom}>{f.nom}</span>
              <span className={styles.filtreNombre}>{f.nombre}</span>
            </button>
          ))}
        </div>
        <p className={styles.annonce} aria-live="polite">
          {visibles.length} {visibles.length > 1 ? "projets" : "projet"}
        </p>
      </div>

      <ul ref={grille} className={styles.grille}>
        <AnimatePresence mode="popLayout" initial={false}>
          {visibles.map((c, i) => {
            // Deux projets par rangée, large puis étroit, puis l'inverse à la rangée suivante ;
            // un dernier projet seul prend toute la largeur.
            const seul = i === visibles.length - 1 && i % 2 === 0;
            const large = Math.floor(i / 2) % 2 === 0 ? i % 2 === 0 : i % 2 === 1;
            const forme = seul ? "seul" : large ? "large" : "etroit";
            const sizes = seul ? "100vw" : large ? "(min-width: 1024px) 58vw, 100vw" : "(min-width: 1024px) 42vw, 100vw";
            return (
              <motion.li
                key={c.slug}
                layout={!reduit}
                className={styles.item}
                data-forme={forme}
                initial={{ opacity: 0, y: 32 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97, transition: { duration: reduit ? 0 : 0.25 } }}
                transition={transition}
              >
                {c.lien ? (
                  <LienFiche slug={c.slug} className={styles.carte}>
                    <Contenu c={c} numero={i + 1} sizes={sizes} />
                  </LienFiche>
                ) : (
                  <div className={styles.carte}>
                    <Contenu c={c} numero={i + 1} sizes={sizes} />
                  </div>
                )}
              </motion.li>
            );
          })}
        </AnimatePresence>
      </ul>
    </LayoutGroup>
  );
}
