"use client";

import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import Image from "next/image";
import Link from "next/link";
import { useState, type CSSProperties, type PointerEvent } from "react";
import { Cadre } from "@/components/cadre/cadre";
import styles from "./index-expertises.module.css";
import { useExpertises } from "@/features/contenus/contexte";

const numero = (i: number) => String(i + 1).padStart(2, "0");
const RESSORT = { stiffness: 140, damping: 18, mass: 0.6 };

function Fleche() {
  return (
    <svg width="18" height="18" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Le nom court, lettre à lettre : au survol, chaque lettre roule vers sa copie, en vague. */
function Roulette({ texte }: { texte: string }) {
  let l = 0;
  return (
    <>
      <span className={styles.lu}>{texte}</span>
      <span className={styles.roulette} aria-hidden="true">
        {texte.split(" ").map((mot, m, mots) => (
          <span key={m}>
            <span className={styles.mot}>
              {[...mot].map((c, k) => (
                <span key={k} className={styles.lettre} style={{ "--l": l++ } as CSSProperties}>
                  <span>{c}</span>
                  <span>{c}</span>
                </span>
              ))}
            </span>
            {m < mots.length - 1 && " "}
          </span>
        ))}
      </span>
    </>
  );
}

/**
 * « Nos expertises » en index : huit lignes en grand, et sur grand écran un aperçu qui reste à
 * côté de la liste. Survoler ou parcourir au clavier une ligne y fait monter sa photo derrière une
 * ligne de balayage, sur le relevé de la précédente ; l'aperçu s'incline doucement vers la souris
 * (ressorts Framer Motion). Sur téléphone et tablette, chaque ligne porte sa photo et sa
 * description. En mode doux : pas d'inclinaison ni de roulement, les photos changent sur place.
 */
export function IndexExpertises() {
  const liste = useExpertises();
  const [etat, setEtat] = useState({ actif: 0, precedent: -1 });
  const reduit = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateX = useSpring(useTransform(my, [-0.5, 0.5], [4, -4]), RESSORT);
  const rotateY = useSpring(useTransform(mx, [-0.5, 0.5], [-6, 6]), RESSORT);

  const choisir = (i: number) => setEtat((e) => (e.actif === i ? e : { actif: i, precedent: e.actif }));
  const suivre = (e: PointerEvent<HTMLDivElement>) => {
    if (reduit || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };
  const lacher = () => {
    mx.set(0);
    my.set(0);
  };

  const actif = liste[etat.actif];

  return (
    <div className={styles.index} onPointerMove={suivre} onPointerLeave={lacher}>
      <ol className={styles.liste}>
        {liste.map((e, i) => (
          <li key={e.slug} id={e.slug} className={styles.item} data-revele="monte" style={{ "--d": `${Math.min(i, 5) * 70}ms` } as CSSProperties}>
            <Link
              href={`/expertises/${e.slug}`}
              className={styles.ligne}
              data-actif={i === etat.actif ? "" : undefined}
              onPointerEnter={() => choisir(i)}
              onFocus={() => choisir(i)}
            >
              <span className={styles.num}>{numero(i)}</span>
              <span className={styles.corps}>
                <span className={styles.nom}>
                  <Roulette texte={e.court} />
                </span>
                {e.titre !== e.court && <span className={styles.officiel}>{e.titre}</span>}
                <span className={styles.description}>{e.description}</span>
              </span>
              <span className={styles.rond} aria-hidden="true">
                <Fleche />
              </span>
              <Cadre className={styles.vignette} rayon="1.25rem" revele parallaxe>
                <Image
                  src={e.image}
                  alt={e.alt}
                  fill
                  loading={i === 0 ? "eager" : "lazy"}
                  fetchPriority={i === 0 ? "high" : undefined}
                  placeholder="blur"
                  sizes="(min-width: 768px) 46vw, 92vw"
                  className={styles.photo}
                  style={{ objectPosition: e.position }}
                />
                {e.synthese && <span className={styles.synthese}>Image de synthèse</span>}
              </Cadre>
            </Link>
          </li>
        ))}
      </ol>

      <aside className={styles.apercu} aria-hidden="true">
        <motion.div className={styles.incline} style={{ rotateX, rotateY, transformPerspective: 1400 }}>
          <Cadre
            className={styles.ecran}
            rayon="1.75rem"
            haut={
              <span className={styles.compteur}>
                <span key={etat.actif} className={styles.compteurChiffre}>
                  {numero(etat.actif)}
                </span>
                <span className={styles.compteurTotal}>/ {String(liste.length).padStart(2, "0")}</span>
              </span>
            }
            bas={
              <span className={styles.rondPlein}>
                <Fleche />
              </span>
            }
          >
            <span className={styles.grille} />
            {liste.map((e, i) => (
              <span key={e.slug} className={styles.couche} data-etat={i === etat.actif ? "actif" : i === etat.precedent ? "precedent" : "repos"}>
                <Image src={e.image} alt="" fill placeholder="blur" sizes="28rem" style={{ objectPosition: e.position }} />
              </span>
            ))}
            <span key={`b${etat.actif}`} className={styles.balayage} />
            {actif.synthese && <span className={styles.synthese}>Image de synthèse</span>}
          </Cadre>
        </motion.div>

        <div key={etat.actif} className={styles.legende}>
          <p className={styles.legendeTitre}>{actif.titre}</p>
          <p className={styles.legendeTexte}>{actif.description}</p>
          <ul className={styles.domaines}>
            {actif.domaines.slice(0, 4).map((d, k) => (
              <li key={d} style={{ "--k": k } as CSSProperties}>
                {d}
              </li>
            ))}
          </ul>
        </div>
      </aside>
    </div>
  );
}
