"use client";

import gsap from "gsap";
import Link from "next/link";
import { createContext, useCallback, useContext, useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./profil.module.css";

/** Publics cités par le cahier des charges §1.1. */
const PROFILS = [
  { id: "particulier", label: "Particulier", action: "Parler de mon projet" },
  { id: "entreprise", label: "Entreprise", action: "Parler du projet de mon entreprise" },
  { id: "institution", label: "Institution", action: "Parler du projet de mon institution" },
] as const;

type ProfilId = (typeof PROFILS)[number]["id"];
const STORAGE_KEY = "kaia:profil";

const ProfilContext = createContext<{ profil: ProfilId | null; choisir: (p: ProfilId) => void } | null>(null);

function useProfil() {
  const value = useContext(ProfilContext);
  if (!value) throw new Error("Profil : composant hors de <ProfilProvider>.");
  return value;
}

/** Le profil choisi est gardé dans le navigateur : il pré-remplira le formulaire de contact. */
export function ProfilProvider({ children }: { children: ReactNode }) {
  const [profil, setProfil] = useState<ProfilId | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      const known = PROFILS.find((p) => p.id === saved);
      // eslint-disable-next-line react-hooks/set-state-in-effect -- lecture du stockage après l'hydratation
      if (known) setProfil(known.id);
    } catch {
      // stockage indisponible : pas de mémoire du choix
    }
  }, []);

  const choisir = useCallback((p: ProfilId) => {
    setProfil(p);
    try {
      localStorage.setItem(STORAGE_KEY, p);
    } catch {
      // idem
    }
  }, []);

  return <ProfilContext.Provider value={{ profil, choisir }}>{children}</ProfilContext.Provider>;
}

/**
 * « Vous êtes : Particulier · Entreprise · Institution ».
 * Un groupe de boutons radio : la goutte bleue glisse sur le choix, en s'étirant comme un liquide.
 */
export function ProfilChoix({ className = "", style }: { className?: string; style?: React.CSSProperties }) {
  const { profil, choisir } = useProfil();
  const groupRef = useRef<HTMLDivElement>(null);
  const dropRef = useRef<HTMLSpanElement>(null);
  const optionRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const index = PROFILS.findIndex((p) => p.id === profil);
  const shown = useRef(false);

  const place = useCallback((i: number) => {
    const group = groupRef.current;
    const drop = dropRef.current;
    const option = optionRefs.current[i];
    if (!group || !drop || !option) return;
    const box = group.getBoundingClientRect();
    const r = option.getBoundingClientRect();
    const left = r.left - box.left;
    const width = r.width;
    gsap.killTweensOf(drop);
    if (!shown.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = true;
      gsap.set(drop, { x: left, width, scaleY: 1, autoAlpha: 1 });
      return;
    }
    const fromLeft = Number(gsap.getProperty(drop, "x"));
    const fromRight = fromLeft + Number(gsap.getProperty(drop, "width"));
    gsap
      .timeline()
      .to(drop, {
        x: Math.min(fromLeft, left),
        width: Math.max(fromRight, left + width) - Math.min(fromLeft, left),
        scaleY: 0.86,
        duration: 0.16,
        ease: "power2.in",
      })
      .to(drop, { x: left, width, scaleY: 1, duration: 0.55, ease: "elastic.out(1, 0.7)" });
  }, []);

  useLayoutEffect(() => {
    if (index >= 0) place(index);
  }, [index, place]);

  useEffect(() => {
    const onResize = () => {
      if (index < 0) return;
      shown.current = false;
      place(index);
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [index, place]);

  // Flèches gauche et droite : comportement d'un groupe radio.
  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const step = event.key === "ArrowRight" ? 1 : -1;
    const next = (Math.max(index, 0) + step + PROFILS.length) % PROFILS.length;
    choisir(PROFILS[next].id);
    optionRefs.current[next]?.focus();
  };

  return (
    <div className={`${styles.ligne} ${className}`} style={style}>
      <span id="profil-titre" className={styles.question}>
        Vous êtes
      </span>
      <div ref={groupRef} role="radiogroup" aria-labelledby="profil-titre" className={styles.groupe} onKeyDown={onKeyDown}>
        <span ref={dropRef} className={styles.goutte} aria-hidden="true" />
        {PROFILS.map((p, i) => {
          const checked = p.id === profil;
          return (
            <button
              key={p.id}
              ref={(el) => {
                optionRefs.current[i] = el;
              }}
              type="button"
              role="radio"
              aria-checked={checked}
              tabIndex={checked || (index < 0 && i === 0) ? 0 : -1}
              className={styles.option}
              onClick={() => choisir(p.id)}
            >
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Le bouton de contact suit le profil choisi, et le transmet au formulaire. */
export function ProfilAction({ className = "", children }: { className?: string; children?: ReactNode }) {
  const { profil } = useProfil();
  const choix = PROFILS.find((p) => p.id === profil);
  const href = choix ? `/parlons-de-votre-projet?profil=${choix.id}` : "/parlons-de-votre-projet";
  return (
    <Link href={href} className={className}>
      <span key={choix?.id ?? "aucun"} className={styles.texteAction}>
        {choix ? choix.action : "Parlons de votre projet"}
      </span>
      {children}
    </Link>
  );
}
