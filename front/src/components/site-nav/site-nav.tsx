"use client";

import gsap from "gsap";
import Link from "next/link";
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import styles from "./site-nav.module.css";

type Lien = { href: string; label: string };

/** Pages du site public. Hors accueil, elles restent à construire. */
const LIENS: readonly Lien[] = [
  { href: "/", label: "Accueil" },
  { href: "/agence", label: "L’agence" },
  { href: "/expertises", label: "Nos expertises" },
  { href: "/projets", label: "Nos projets" },
];
const ESPACE_CLIENT: Lien = { href: "/espace-client", label: "Espace client" };
const CONTACT: Lien = { href: "/parlons-de-votre-projet", label: "Parlons de votre projet" };

function Fleche() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * Navigation principale. La goutte bleue suit le survol : elle s'étire d'abord jusqu'au lien visé,
 * puis se rétracte sur lui avec un léger rebond. Elle revient sur la page en cours quand le pointeur s'en va.
 */
/** `surImage` : la barre est posée sur une photo (ouverture de « L'agence ») ; logo et liens discrets se détachent. */
export function SiteNav({ current, surImage = false }: { current: string; surImage?: boolean }) {
  const listRef = useRef<HTMLUListElement>(null);
  const dropRef = useRef<HTMLLIElement>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  // -1 quand la page en cours n'est pas un onglet (contact, espace client…) : la goutte s'efface.
  const activeIndex = LIENS.findIndex((l) => l.href === current);
  const [under, setUnder] = useState(activeIndex);
  const [open, setOpen] = useState(false);
  const sheetId = useId();
  const menuRef = useRef<HTMLButtonElement>(null);
  const barreRef = useRef<HTMLElement>(null);
  const ouvertRef = useRef(open);

  const place = useCallback((index: number, animate: boolean) => {
    const list = listRef.current;
    const drop = dropRef.current;
    const link = index >= 0 ? linkRefs.current[index] : null;
    if (!list || !drop || (index >= 0 && !link)) return;
    if (!link) {
      setUnder(-1);
      gsap.killTweensOf(drop);
      gsap.to(drop, { opacity: 0, duration: animate ? 0.2 : 0 });
      return;
    }
    const box = list.getBoundingClientRect();
    const r = link.getBoundingClientRect();
    const left = r.left - box.left;
    const width = r.width;
    setUnder(index);
    gsap.killTweensOf(drop);
    const cachee = Number(gsap.getProperty(drop, "opacity")) < 0.5;
    if (!animate || cachee || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      // Une goutte effacée réapparaît sur place, sans voyager depuis son ancienne position.
      gsap.set(drop, { x: left, width, scaleY: 1 });
      gsap.to(drop, { opacity: 1, duration: cachee && animate ? 0.2 : 0 });
      return;
    }
    const fromLeft = Number(gsap.getProperty(drop, "x"));
    const fromRight = fromLeft + Number(gsap.getProperty(drop, "width"));
    const spanLeft = Math.min(fromLeft, left);
    const spanRight = Math.max(fromRight, left + width);
    gsap
      .timeline()
      // la goutte s'étire vers le lien visé et s'amincit un peu
      .to(drop, { x: spanLeft, width: spanRight - spanLeft, scaleY: 0.86, duration: 0.16, ease: "power2.in" })
      // puis se rétracte sur lui et reprend sa forme
      .to(drop, { x: left, width, scaleY: 1, duration: 0.55, ease: "elastic.out(1, 0.7)" });
  }, []);

  useLayoutEffect(() => {
    place(activeIndex, false);
    listRef.current?.setAttribute("data-pret", "");
    const onResize = () => place(activeIndex, false);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [activeIndex, place]);

  // Le menu ouvert, lu par l'écoute du défilement sans la réinstaller.
  useEffect(() => {
    ouvertRef.current = open;
  }, [open]);

  /*
   * La barre suit la lecture : elle prend un fond dépoli dès qu'on a quitté le haut de page,
   * s'efface quand on descend et revient dès qu'on remonte. Attributs posés après l'hydratation.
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
      if (y > dernier + 6 && y > 220 && !ouvertRef.current) barre.setAttribute("data-cache", "");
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
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        menuRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header ref={barreRef} className={styles.barre} style={{ viewTransitionName: "kaia-barre" }} data-sur-image={surImage || undefined}>
      <Link href="/" className={styles.logo} aria-label="KAÏA, accueil">
        {/* eslint-disable-next-line @next/next/no-img-element -- logo vectoriel, aucune optimisation utile */}
        <img src="/marque/kaia-logo.svg" alt="" width={1293} height={1102} />
      </Link>

      <nav aria-label="Navigation principale">
        <ul ref={listRef} className={styles.onglets} onPointerLeave={() => place(activeIndex, true)}>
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
                data-sous-goutte={i === under ? "" : undefined}
                onPointerEnter={() => place(i, true)}
                onFocus={() => place(i, true)}
                onBlur={() => place(activeIndex, true)}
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
        <Link href={CONTACT.href} className={styles.action} aria-label={CONTACT.label} aria-current={current === CONTACT.href ? "page" : undefined}>
          <span className={styles.actionTexte}>{CONTACT.label}</span>
          <span className={styles.pastille}>
            <Fleche />
          </span>
        </Link>
        <button ref={menuRef} type="button" className={styles.menu} aria-expanded={open} aria-controls={sheetId} onClick={() => setOpen((value) => !value)}>
          <span className={styles.traits} aria-hidden="true">
            <span />
            <span />
          </span>
          Menu
        </button>
      </div>

      <nav id={sheetId} className={styles.feuille} aria-label="Menu" hidden={!open}>
        {[...LIENS, ESPACE_CLIENT].map((lien) => (
          <Link key={lien.href} href={lien.href} aria-current={lien.href === current ? "page" : undefined} onClick={() => setOpen(false)}>
            {lien.label}
            <Fleche />
          </Link>
        ))}
      </nav>
    </header>
  );
}
