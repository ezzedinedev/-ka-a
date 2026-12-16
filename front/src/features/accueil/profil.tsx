"use client";

import { CLE_PROFIL } from "@/features/demande/options";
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

/**
 * La courbe elastic.out(1, 0.7) de GSAP, échantillonnée (41 points) pour l'animation native.
 * Sans linear() (navigateurs anciens) : une courbe de sortie sans rebond.
 */
const ELASTIQUE =
  typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)")
    ? "linear(0, 0.1802, 0.3629, 0.5351, 0.6883, 0.8176, 0.9213, 1, 1.0556, 1.0912, 1.1102, 1.1162, 1.1126, 1.1025, 1.0884, 1.0725, 1.0563, 1.0411, 1.0276, 1.0161, 1.007, 1, 0.9951, 0.9919, 0.9903, 0.9897, 0.99, 0.9909, 0.9922, 0.9936, 0.995, 0.9964, 0.9976, 0.9986, 0.9994, 1, 1.0004, 1.0007, 1.0009, 1.0009, 1)"
    : "cubic-bezier(0.22, 1, 0.36, 1)";
/** power2.in de GSAP. */
const ACCELERE = "cubic-bezier(0.55, 0.085, 0.68, 0.53)";

const ProfilContext = createContext<{ profil: ProfilId | null; choisir: (p: ProfilId) => void } | null>(null);

export function useProfil() {
  const value = useContext(ProfilContext);
  if (!value) throw new Error("Profil : composant hors de <ProfilProvider>.");
  return value;
}

/** Le profil choisi est gardé dans le navigateur : il pré-remplira le formulaire de contact. */
export function ProfilProvider({ children }: { children: ReactNode }) {
  const [profil, setProfil] = useState<ProfilId | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(CLE_PROFIL);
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
      localStorage.setItem(CLE_PROFIL, p);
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
  const anim = useRef<Animation | null>(null);

  const place = useCallback((i: number) => {
    const group = groupRef.current;
    const drop = dropRef.current;
    const option = optionRefs.current[i];
    if (!group || !drop || !option) return;
    const box = group.getBoundingClientRect();
    const r = option.getBoundingClientRect();
    const left = r.left - box.left;
    const width = r.width;
    // Départ : l'état affiché, animation en cours comprise ; puis l'animation précédente s'arrête.
    const etat = getComputedStyle(drop);
    const depuisGauche = etat.transform === "none" ? 0 : new DOMMatrixReadOnly(etat.transform).m41;
    const depuisLargeur = parseFloat(etat.width) || 0;
    anim.current?.cancel();
    const fin = { transform: `translateX(${left}px) scaleY(1)`, width: `${width}px` };
    drop.style.transform = fin.transform;
    drop.style.width = fin.width;
    drop.style.opacity = "1";
    drop.style.visibility = "visible";
    if (!shown.current || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      shown.current = true;
      return;
    }
    // La goutte s'étire d'abord jusqu'au nouveau choix (0,16 s), puis se resserre avec un rebond (0,55 s).
    const gauche = Math.min(depuisGauche, left);
    const droite = Math.max(depuisGauche + depuisLargeur, left + width);
    anim.current = drop.animate(
      [
        { transform: `translateX(${depuisGauche}px) scaleY(1)`, width: `${depuisLargeur}px`, easing: ACCELERE },
        { transform: `translateX(${gauche}px) scaleY(0.86)`, width: `${droite - gauche}px`, offset: 0.16 / 0.71, easing: ELASTIQUE },
        fin,
      ],
      { duration: 710 },
    );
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
