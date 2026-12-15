"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { EXPERTISES } from "./expertises-data";
import styles from "./expertises.module.css";
import { useExpertises, usePage } from "@/features/contenus/contexte";

const N = EXPERTISES.length;

function Fleche({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const deux = (n: number) => String(n).padStart(2, "0");

/**
 * « Nos expertises » en chapitres.
 *
 * Grand écran : la scène reste à l'écran pendant que la section défile ; chaque cran de défilement
 * donne la scène à une expertise. La photo se dévoile comme une façade qui monte (dans l'autre sens
 * si l'on remonte), le nom passe en très grand, la colonne de verre posée sur la photo dit où l'on en
 * est et mène directement à une expertise. Les changements sont des transitions, pas un défilement
 * lié image par image : la lecture reste nette à l'arrêt.
 *
 * Téléphone et tablette : une bande de cartes qu'on fait glisser au doigt, sans scène figée.
 */
export function Expertises() {
  const textes = usePage("page-accueil");
  const liste = useExpertises();
  const [active, setActive] = useState(0);
  const [precedente, setPrecedente] = useState<number | null>(null);
  const [sens, setSens] = useState<"bas" | "haut">("bas");
  const section = useRef<HTMLElement>(null);
  const jauge = useRef<HTMLSpanElement>(null);
  const courante = useRef(0);

  useEffect(() => {
    const el = section.current;
    if (!el) return;
    const ecran = matchMedia("(min-width: 1024px) and (min-height: 704px) and (prefers-reduced-motion: no-preference)");
    let image = 0;

    const lire = () => {
      image = 0;
      if (!ecran.matches) return;
      const r = el.getBoundingClientRect();
      const course = r.height - innerHeight;
      const p = course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 0;
      jauge.current?.style.setProperty("--p", String(p));
      const i = Math.min(N - 1, Math.floor(p * N));
      if (i !== courante.current) {
        setSens(i > courante.current ? "bas" : "haut");
        setPrecedente(courante.current);
        courante.current = i;
        setActive(i);
      }
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };

    lire();
    addEventListener("scroll", demander, { passive: true });
    addEventListener("resize", demander);
    ecran.addEventListener("change", demander);
    return () => {
      cancelAnimationFrame(image);
      removeEventListener("scroll", demander);
      removeEventListener("resize", demander);
      ecran.removeEventListener("change", demander);
    };
  }, []);

  /* Aller à une expertise : on défile jusqu'au milieu de son chapitre. */
  const aller = (i: number) => {
    const el = section.current;
    if (!el) return;
    const course = el.offsetHeight - innerHeight;
    const haut = el.getBoundingClientRect().top + scrollY;
    const doux = matchMedia("(prefers-reduced-motion: reduce)").matches;
    scrollTo({ top: haut + ((i + 0.5) / N) * course, behavior: doux ? "auto" : "smooth" });
  };

  const x = liste[active];

  return (
    <section ref={section} aria-label="Nos expertises" className={styles.section}>
      {/* ---------- Grand écran : la scène ---------- */}
      <div className={styles.scene} data-sens={sens}>
        <div className={styles.cadre}>
          {liste.map((e, i) => (
            <div
              key={e.slug}
              className={styles.calque}
              data-etat={i === active ? "actif" : i === precedente ? "precedent" : undefined}
              aria-hidden={i !== active}
            >
              <Image src={e.image} alt={e.alt} fill sizes="(min-width: 1024px) 56vw, 1px" className={styles.photo} style={{ objectPosition: e.position }} />
            </div>
          ))}

          <nav aria-label="Aller à une expertise" className={`verre ${styles.rail}`}>
            <span className={styles.jauge} ref={jauge} aria-hidden="true" />
            <ol className={styles.railListe}>
              {liste.map((e, i) => (
                <li key={e.slug}>
                  <button type="button" className={styles.railBouton} aria-current={i === active ? "step" : undefined} onClick={() => aller(i)}>
                    {e.court}
                  </button>
                </li>
              ))}
            </ol>
          </nav>

          {x.synthese && <span className={`verre ${styles.mention}`}>Image de synthèse</span>}
        </div>

        <div className={styles.texte}>
          <div>
            <h2 id="expertises-titre" className={styles.titre}>
              Nos expertises<span className={styles.nombre}>({N})</span>
            </h2>
            <p className={`${styles.chapeau} ${styles.chapeauScene}`}>
              De la première étude à la gestion du patrimoine, KAÏA intervient sur toute la vie d’un ouvrage.
            </p>
            <Link href="/expertises" className={styles.toutes}>
              Voir toutes les expertises <Fleche />
            </Link>
          </div>

          <div className={styles.chapitre}>
            <p className={styles.compteur} aria-hidden="true">
              <span className={styles.masque}>
                {liste.map((e, i) => (
                  <span key={e.slug} className={styles.defile} data-pos={i < active ? "avant" : i > active ? "apres" : "ici"}>
                    {deux(i + 1)}
                  </span>
                ))}
              </span>
              <span className={styles.total}>/ {deux(N)}</span>
            </p>

            <div className={styles.grandTitre} aria-hidden="true">
              {liste.map((e, i) => (
                <span key={e.slug} className={styles.defile} data-pos={i < active ? "avant" : i > active ? "apres" : "ici"}>
                  {e.court}
                </span>
              ))}
            </div>

            <div key={active} className={styles.detail}>
              {/* L'intitulé officiel, quand il dit plus que le nom court affiché en grand. */}
              <h3 className={x.titre === x.court ? "sr-only" : styles.intitule}>{x.titre}</h3>
              <p className={styles.description}>{x.description}</p>
              <Link href={`/expertises/${x.slug}`} className={styles.action}>
                Découvrir l’expertise
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* ---------- Téléphone et tablette : la bande ---------- */}
      <div className={styles.mobile}>
        <h2 className={styles.titre}>
          Nos expertises<span className={styles.nombre}>({N})</span>
        </h2>
        <p className={styles.chapeau}>{textes.expertisesChapeau}</p>
        <Link href="/expertises" className={styles.toutes}>
          Voir toutes les expertises <Fleche />
        </Link>
        <ul className={styles.bande}>
          {liste.map((e, i) => (
            <li key={e.slug} className={styles.fiche}>
              <div className={styles.ficheImage}>
                <Image src={e.image} alt={e.alt} fill sizes="(min-width: 640px) 46vw, 84vw" className="object-cover" style={{ objectPosition: e.position }} />
                <span className={`verre ${styles.ficheNumero}`}>
                  {deux(i + 1)}/{deux(N)}
                </span>
                {e.synthese && <span className={`verre ${styles.ficheMention}`}>Image de synthèse</span>}
              </div>
              <h3 className={styles.ficheTitre}>{e.titre}</h3>
              <p className={styles.ficheTexte}>{e.description}</p>
              <Link href={`/expertises/${e.slug}`} className={styles.ficheLien}>
                Découvrir l’expertise
                <span className={styles.pastille}>
                  <Fleche size={14} />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
