import { AnimatePresence, LayoutGroup, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useId, useRef, useState, type ReactNode } from "react";
import { Cadre } from "@/components/cadre/cadre";
import { Croquis } from "./croquis";
import { DessinOuvrage } from "./dessin-ouvrage";
import styles from "./index-expertises.module.css";

const modes = ["Photo", "Croquis", "Volume"] as const;
type Mode = (typeof modes)[number];

type Props = {
  slug: string;
  titre: string;
  children: ReactNode;
  compteur?: ReactNode;
  fleche?: ReactNode;
  /** Vignette visible dès l'ouverture : elle s'affiche sans attendre le script d'apparition (LCP). */
  immediat?: boolean;
};

/** Les trois vues illustrent un métier. Le croquis et le volume ne sont pas les plans du bâtiment photographié. */
export function VuesMetier({ slug, titre, children, compteur, fleche, immediat = false }: Props) {
  const [mode, choisir] = useState<Mode>("Photo");
  const [apercu, survoler] = useState<Mode | null>(null);
  const vue = apercu ?? mode;
  const groupe = useId();
  const doux = useReducedMotion();
  const origine = useRef<{ x: number; y: number } | null>(null);
  const glisse = useRef(false);
  const grand = Boolean(compteur);

  return (
    <div className={grand ? styles.planche : styles.vignette}>
      <Link
        href={`/expertises/${slug}`}
        className={styles.ouvrir}
        tabIndex={-1}
        onPointerDown={(e) => {
          if (e.pointerType !== "touch") glisse.current = false;
        }}
        onTouchStart={(e) => {
          glisse.current = false;
          origine.current = e.touches.length === 1 ? { x: e.touches[0].clientX, y: e.touches[0].clientY } : null;
        }}
        onTouchCancel={() => {
          origine.current = null;
        }}
        onTouchEnd={(e) => {
          const debut = origine.current;
          origine.current = null;
          if (!debut) return;
          const dx = e.changedTouches[0].clientX - debut.x;
          const dy = e.changedTouches[0].clientY - debut.y;
          if (Math.abs(dx) < 48 || Math.abs(dx) < 1.5 * Math.abs(dy)) return;
          glisse.current = true;
          survoler(null);
          choisir(modes[Math.max(0, Math.min(2, modes.indexOf(mode) + (dx < 0 ? 1 : -1)))]);
        }}
        onClick={(e) => {
          if (glisse.current && e.detail) e.preventDefault();
          glisse.current = false;
        }}
      >
        <span className="sr-only">Découvrir le métier : {titre}. </span>
        <Cadre
          className={grand ? styles.ecran : styles.petitCadre}
          rayon={grand ? "1.75rem" : "1.25rem"}
          haut={compteur}
          bas={fleche}
          revele={!grand && !immediat}
          parallaxe={!grand}
        >
          {children}
          <AnimatePresence initial={false}>
            {vue !== "Photo" && (
              <motion.div
                key={slug + vue}
                className={styles.dessin}
                data-volume={vue === "Volume" || undefined}
                initial={doux ? false : { clipPath: "inset(0 100% 0 0)" }}
                animate={{ clipPath: "inset(0 0% 0 0)" }}
                exit={{ opacity: 0, transition: { duration: doux ? 0 : 0.18 } }}
                transition={{ duration: doux ? 0 : 0.42, ease: [0.16, 1, 0.3, 1] }}
              >
                {vue === "Croquis" ? <Croquis slug={slug} immediat /> : <DessinOuvrage slug={slug} />}
                <span className={styles.typeDessin}>{vue === "Croquis" ? "Croquis de principe" : "Schéma de principe"}</span>
              </motion.div>
            )}
          </AnimatePresence>
        </Cadre>
      </Link>
      <LayoutGroup id={groupe}>
        <div role="group" aria-label={`Vues du métier : ${titre}`} className={styles.vues} onPointerLeave={() => survoler(null)}>
          {modes.map((m) => (
            <button
              key={m}
              type="button"
              aria-pressed={mode === m}
              data-apercu={vue === m || undefined}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") survoler(m);
              }}
              onFocus={() => survoler(null)}
              onClick={() => {
                survoler(null);
                choisir(m);
              }}
            >
              {vue === m && <motion.span layoutId="vue" aria-hidden="true" transition={{ duration: doux ? 0 : 0.24, ease: [0.16, 1, 0.3, 1] }} />}
              {m}
            </button>
          ))}
        </div>
      </LayoutGroup>
    </div>
  );
}
