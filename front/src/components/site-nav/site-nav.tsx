"use client";

import Link from "next/link";
import { useCallback, useEffect, useLayoutEffect, useRef, type CSSProperties } from "react";
import styles from "./site-nav.module.css";

type Lien = { href: string; label: string };

/** Pages du site public.  */
const LIENS: readonly Lien[] = [
  { href: "/", label: "Accueil" },
  { href: "/agence", label: "L’agence" },
  { href: "/expertises", label: "Nos expertises" },
  { href: "/projets", label: "Nos projets" },
];
const ESPACE_CLIENT: Lien = { href: "/espace-client", label: "Espace client" };
const CONTACT: Lien = { href: "/parlons-de-votre-projet", label: "Parlons de votre projet" };

/** Courbes de GSAP reprises en CSS : power1.out et power3.out. */
const EASE_SORTIE_DOUCE = "cubic-bezier(0.25, 0.46, 0.45, 0.94)";
const EASE_SORTIE = "cubic-bezier(0.215, 0.61, 0.355, 1)";

/** Place une pastille sous un lien : décalage horizontal et largeur. */
function poser(el: HTMLElement, pos: { x: number; width: number }) {
  el.style.transform = `translateX(${pos.x}px)`;
  el.style.width = `${pos.width}px`;
}

function Fleche() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Navigation principale. La page en cours garde sa pastille bleue, immobile. Au survol, une pastille
 * claire glisse sous le lien visé, sans rebond, et s’efface quand le pointeur quitte la barre.
 */
/** `surImage` : la barre est posée sur une photo (ouverture de « L'agence ») ; logo et liens discrets se détachent. */
export function SiteNav({ current, surImage = false }: { current: string; surImage?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const dropRef = useRef<HTMLLIElement>(null);
  const survolRef = useRef<HTMLLIElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  // -1 quand la page en cours n'est pas un onglet (contact, espace client…) : la pastille bleue s'efface.
  const activeIndex = LIENS.findIndex((l) => l.href === current);
  const menuRef = useRef<HTMLDetailsElement>(null);
  const barreRef = useRef<HTMLElement>(null);

  /** Position d’un lien dans la liste des onglets. */
  const mesurer = useCallback((index: number) => {
    const list = listRef.current;
    const link = index >= 0 ? linkRefs.current[index] : null;
    if (!list || !link) return null;
    const box = list.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    return { x: r.left - box.left, width: r.width };
  }, []);

  const placerActif = useCallback(() => {
    const drop = dropRef.current;
    if (!drop) return;
    const pos = mesurer(activeIndex);
    if (pos) poser(drop, pos);
    drop.style.opacity = pos ? "1" : "0";
  }, [activeIndex, mesurer]);

  // Animations natives (Web Animations) : la barre n'a pas besoin de GSAP, chargé à part.
  const survolAnim = useRef<Animation | null>(null);

  const survoler = useCallback(
    (index: number) => {
      const pastille = survolRef.current;
      const pos = mesurer(index);
      if (!pastille || !pos) return;
      // L'état affiché (animation en cours comprise) sert de départ, puis l'animation précédente s'arrête.
      const etat = getComputedStyle(pastille);
      const depart = { transform: etat.transform, width: etat.width, opacity: etat.opacity };
      survolAnim.current?.cancel();
      poser(pastille, pos);
      pastille.style.opacity = "1";
      if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (Number(depart.opacity) <= 0.05) {
        // Première apparition : sur place, en fondu, sans voyager depuis l’ancien lien.
        survolAnim.current = pastille.animate([{ opacity: depart.opacity }, { opacity: 1 }], { duration: 180, easing: EASE_SORTIE_DOUCE });
        return;
      }
      survolAnim.current = pastille.animate([depart, { transform: `translateX(${pos.x}px)`, width: `${pos.width}px`, opacity: 1 }], {
        duration: 320,
        easing: EASE_SORTIE,
      });
    },
    [mesurer],
  );

  const quitter = useCallback(() => {
    const pastille = survolRef.current;
    if (!pastille) return;
    const opacite = getComputedStyle(pastille).opacity;
    survolAnim.current?.cancel();
    pastille.style.opacity = "0";
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    survolAnim.current = pastille.animate([{ opacity: opacite }, { opacity: 0 }], { duration: 200, easing: EASE_SORTIE_DOUCE });
  }, []);

  useLayoutEffect(() => {
    placerActif();
    listRef.current?.setAttribute("data-pret", "");
    window.addEventListener("resize", placerActif);
    return () => window.removeEventListener("resize", placerActif);
  }, [placerActif]);

  /*
   * La barre suit la lecture : elle prend un fond dépoli dès qu’on a quitté le haut de page,
   * s’efface quand on descend et revient dès qu’on remonte. Jamais cachée quand le menu est ouvert.
   * Sans script, elle reste simplement fixe en haut de l’écran.
   */
  useEffect(() => {
    const barre = barreRef.current;
    if (!barre) return;
    let dernier = window.scrollY;
    let image = 0;
    const lire = () => {
      image = 0;
      const y = window.scrollY;
      barre.toggleAttribute("data-defile", y > 24);
      if (y > dernier + 6 && y > 220 && !menuRef.current?.open && !barre.querySelector(":focus-visible")) barre.setAttribute("data-cache", "");
      else if (y < dernier - 6 || y <= 220) barre.removeAttribute("data-cache");
      dernier = y;
    };
    const surDefilement = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    lire();
    window.addEventListener("scroll", surDefilement, { passive: true });
    return () => {
      window.removeEventListener("scroll", surDefilement);
      cancelAnimationFrame(image);
    };
  }, []);

  useEffect(() => {
    const menu = menuRef.current;
    if (!menu) return;
    const verifier = (e: Event) => {
      if (menu.open && e.target instanceof Node && !menu.contains(e.target)) menu.open = false;
    };
    const echapper = (e: KeyboardEvent) => {
      if (menu.open && e.key === "Escape") {
        menu.open = false;
        menu.querySelector("summary")?.focus();
      }
    };
    const fermer = () => {
      menu.open = false;
    };
    const large = matchMedia("(min-width:1024px)");
    large.addEventListener("change", fermer);
    // En tactile, refermer au clic évite que le doigt n’active aussi le lien sous le voile.
    document.addEventListener("click", verifier);
    document.addEventListener("focusin", verifier);
    document.addEventListener("keydown", echapper);
    return () => {
      large.removeEventListener("change", fermer);
      document.removeEventListener("click", verifier);
      document.removeEventListener("focusin", verifier);
      document.removeEventListener("keydown", echapper);
    };
  }, []);

  return (
    <header
      ref={barreRef}
      onFocusCapture={(e) => e.currentTarget.removeAttribute("data-cache")}
      className={styles.barre}
      style={{ viewTransitionName: "kaia-barre" }}
      data-sur-image={surImage || undefined}
    >
      <a href="#contenu" className={styles.evitement}>
        Aller au contenu
      </a>
      <Link href="/" className={styles.logo} data-logo-site aria-label="KAÏA, accueil">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vectoriel, aucune optimisation utile */}
        <img src="/marque/kaia-logo.svg" alt="" width={1293} height={1102} />
      </Link>

      <nav aria-label="Navigation principale">
        <ul ref={listRef} className={styles.onglets} onPointerLeave={quitter}>
          <li ref={survolRef} className={styles.survol} aria-hidden="true" />
          <li ref={dropRef} className={styles.goutte} aria-hidden="true" />
          {LIENS.map((lien, i) => (
            <li key={lien.href}>
              <Link
                ref={(el) => {
                  linkRefs.current[i] = el;
                }}
                href={lien.href}
                className={styles.onglet}
                aria-current={i === activeIndex ? "page" : undefined}
                onPointerEnter={() => survoler(i)}
                onFocus={() => survoler(i)}
                onBlur={quitter}
              >
                <span className={styles.point} aria-hidden="true" />
                {lien.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className={styles.droite}>
        <Link href={ESPACE_CLIENT.href} className={styles.discret}>
          {ESPACE_CLIENT.label}
        </Link>
        <Link
          href={CONTACT.href}
          className={styles.action}
          onPointerMove={(e) => {
            if (e.pointerType !== "mouse" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
            const cible = e.currentTarget;
            const r = cible.getBoundingClientRect();
            cible.style.setProperty("--decalage-x", `${((e.clientX - r.left) / r.width - 0.5) * 6}px`);
            cible.style.setProperty("--decalage-y", `${((e.clientY - r.top) / r.height - 0.5) * 6}px`);
          }}
          onPointerLeave={(e) => {
            e.currentTarget.style.removeProperty("--decalage-x");
            e.currentTarget.style.removeProperty("--decalage-y");
          }}
          aria-current={current === CONTACT.href ? "page" : undefined}
        >
          <span className={styles.actionTexte}>{CONTACT.label}</span>
          <span className={styles.court}>Mon projet</span>
          <span className={styles.pastille}>
            <Fleche />
          </span>
        </Link>
        <details
          ref={menuRef}
          className={styles.compact}
          onToggle={(e) => {
            if (e.currentTarget.open) e.currentTarget.querySelector("nav")?.scrollTo(0, 0);
          }}
        >
          <summary className={styles.menu}>
            <span className={styles.traits} aria-hidden="true">
              <span />
              <span />
            </span>
            <span className={styles.ouvrir}>Menu</span>
            <span className={styles.fermer}>Fermer</span>
          </summary>
          <nav className={styles.feuille} aria-label="Menu">
            {[...LIENS, { href: "/#villa", label: "Explorer la villa" }, { href: "/contact", label: "Contact" }, ESPACE_CLIENT].map((lien, i) => (
              <Link
                key={lien.href}
                style={{ "--ordre": i } as CSSProperties}
                href={lien.href}
                aria-current={lien.href === current ? "page" : undefined}
                onClick={() => {
                  if (menuRef.current) menuRef.current.open = false;
                }}
              >
                {lien.label}
                <Fleche />
              </Link>
            ))}
          </nav>
        </details>
      </div>
    </header>
  );
}
