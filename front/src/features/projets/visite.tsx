"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Chapitre, Vue } from "./projets-data";
import styles from "./visite.module.css";

const deux = (n: number) => String(n).padStart(2, "0");

/**
 * La visite d'un projet : l'écran reste en place pendant qu'on défile, et chaque pas de
 * défilement projette la vue suivante (elle monte par-dessus en descendant, redescend en
 * remontant). Une règle de progression avance en continu sous l'image ; la légende donne le
 * temps de la visite et le nom de la vue.
 *
 * Avant que le script ne tourne (ou sans lui), les vues sont simplement empilées, chacune avec
 * sa légende : rien n'est caché. Les images gardent leur texte alternatif dans l'ordre de la visite.
 */
export function Visite({ vues, chapitres = [] }: { vues: readonly Vue[]; chapitres?: readonly Chapitre[] }) {
  const piste = useRef<HTMLDivElement>(null);
  const [pret, setPret] = useState(false);
  const [active, setActive] = useState(0);
  const [precedente, setPrecedente] = useState<number | null>(null);
  const [sens, setSens] = useState<"avant" | "arriere">("avant");
  const derniere = useRef(0);

  useEffect(() => {
    const el = piste.current;
    if (!el) return;
    setPret(true);
    let image = 0;

    const mesurer = () => {
      image = 0;
      const r = el.getBoundingClientRect();
      const course = r.height - window.innerHeight;
      const p = course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 0;
      el.style.setProperty("--p", p.toFixed(4));
      const i = Math.min(vues.length - 1, Math.floor(p * vues.length));
      if (i !== derniere.current) {
        setSens(i > derniere.current ? "avant" : "arriere");
        setPrecedente(derniere.current);
        derniere.current = i;
        setActive(i);
      }
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(mesurer);
    };

    mesurer();
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    return () => {
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      if (image) cancelAnimationFrame(image);
    };
  }, [vues.length]);

  const chapitreDe = (i: number) => chapitres.findLast((c) => c.debut <= i)?.titre;

  return (
    <div ref={piste} className={styles.piste} data-pret={pret || undefined} data-sens={sens} style={{ "--n": vues.length } as CSSProperties}>
      <div className={styles.ecran}>
        <div className={styles.cadre}>
          {vues.map((v, i) => (
            <figure
              key={`${i}-${v.nom}`}
              className={styles.vue}
              data-actif={i === active || undefined}
              data-precedent={i === precedente || undefined}
              data-anime={precedente !== null || undefined}
            >
              <div className={styles.image}>
                <Image src={v.image} alt={v.alt} fill placeholder="blur" sizes="100vw" className={styles.photo} />
              </div>
              <figcaption className={styles.legendeFixe}>
                <span className={styles.numero}>
                  {deux(i + 1)} / {deux(vues.length)}
                </span>
                {chapitreDe(i) && <span className={styles.chapitre}>{chapitreDe(i)}</span>}
                <span className={styles.nom}>{v.nom}</span>
              </figcaption>
            </figure>
          ))}
        </div>

        {/* Une fois la visite animée : la légende de la vue projetée et la règle de progression. */}
        <div className={styles.bas} aria-hidden="true">
          <p className={styles.legende}>
            <span className={styles.numero}>
              {deux(active + 1)} / {deux(vues.length)}
            </span>
            {chapitreDe(active) && <span className={styles.chapitre}>{chapitreDe(active)}</span>}
            <span key={active} className={`${styles.nom} ${styles.nomAnime}`}>
              {vues[active].nom}
            </span>
          </p>
          <div className={styles.regle}>
            <span className={styles.regleFil} />
            {vues.map((v, i) => (
              <span key={`${i}-${v.nom}`} className={styles.cran} data-passe={i <= active || undefined} style={{ "--i": i } as CSSProperties} />
            ))}
            {chapitres.map((c) => (
              <span key={c.titre} className={styles.repere} style={{ "--i": c.debut } as CSSProperties}>
                {c.titre}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
