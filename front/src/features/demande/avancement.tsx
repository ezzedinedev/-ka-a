"use client";

import { useEffect, useRef, useState } from "react";
import { Batiment } from "@/components/pied-de-page/batiment";
import styles from "./formulaire.module.css";

export type Etape = { id: string; titre: string; manquantes: number; total: number; prochain?: string };

/** Les liens d’étape reprennent au premier champ qui a encore besoin d’une réponse. */
export function rejoindre(etape: Etape, depuisDebut = false) {
  const groupe = document.getElementById(etape.id);
  if (!groupe) return;
  const champ = groupe.querySelector<HTMLElement>(etape.prochain ? `[data-champ="${etape.prochain}"]` : "[data-champ]");
  const coche = champ?.matches('input[type="radio"]') ? champ.closest("fieldset")?.querySelector<HTMLInputElement>("input:checked") : null;
  // Au début d’une étape sur téléphone, laisser lire les conseils avant de déployer le clavier.
  const titre = depuisDebut && matchMedia("(pointer: coarse)").matches ? groupe.querySelector("legend") : null;
  (titre ?? coche ?? champ)?.focus({ preventScroll: true });
  const bloc = depuisDebut || !champ ? groupe : (champ.closest("label") ?? champ);
  bloc.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth", block: bloc === groupe ? "start" : "center" });
}

/**
 * Où en est la demande : le bâtiment se construit à mesure que les réponses nécessaires arrivent
 * (fondations et premiers niveaux pour le projet, étages pour le besoin, toit et abords pour les
 * coordonnées) et s'allume à l'envoi. Les étapes mènent chacune à leur partie du formulaire.
 */
export function Avancement({ etapes, envoyee = false }: { etapes: Etape[]; envoyee?: boolean }) {
  const total = etapes.reduce((s, e) => s + e.total, 0);
  const donnees = etapes.reduce((s, e) => s + e.total - e.manquantes, 0);
  const part = total ? donnees / total : 0;
  // 78 : tout le bâtiment est monté ; au-delà, ses fenêtres s'allument (réservé à l'envoi).
  const avance = envoyee ? 100 : Math.round(part * 78);
  const navigation = useRef<HTMLElement>(null);
  const [courante, marquer] = useState(0);
  useEffect(() => {
    const barre = navigation.current;
    const racine = barre?.closest("[data-demande]");
    if (!barre || !racine || envoyee) return;
    const fenetre = window.visualViewport;
    const groupes = Array.from(racine.querySelectorAll<HTMLElement>("[data-etape]"));
    let image = 0;
    const lire = () => {
      image = 0;
      // Un clavier ou la barre du navigateur peut décaler la partie visible du document.
      const haut = fenetre?.scale === 1 ? fenetre.offsetTop : 0;
      barre.style.setProperty("--decalage-visible", `${haut}px`);
      const seuil = haut + Math.max(150, (fenetre?.height ?? innerHeight) * 0.4);
      let active = 0;
      groupes.forEach((g, i) => {
        if (g.getBoundingClientRect().top <= seuil) active = i;
      });
      marquer(active);
    };
    const demander = () => {
      if (!image) image = requestAnimationFrame(lire);
    };
    const taille = new ResizeObserver(demander);
    taille.observe(racine);
    window.addEventListener("scroll", demander, { passive: true });
    window.addEventListener("resize", demander);
    fenetre?.addEventListener("scroll", demander);
    fenetre?.addEventListener("resize", demander);
    lire();
    return () => {
      taille.disconnect();
      cancelAnimationFrame(image);
      window.removeEventListener("scroll", demander);
      window.removeEventListener("resize", demander);
      fenetre?.removeEventListener("scroll", demander);
      fenetre?.removeEventListener("resize", demander);
      barre.style.removeProperty("--decalage-visible");
    };
  }, [envoyee]);

  return (
    <nav ref={navigation} data-envoyee={envoyee || undefined} className={styles.avancement} aria-label="Avancement de la demande">
      <Batiment avance={avance} className={styles.maquette} />
      <div
        className={styles.jauge}
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(part * 100)}
        aria-label="Réponses données"
      >
        <span style={{ transform: `scaleX(${part})` }} />
      </div>
      <p className={styles.jaugeTexte}>
        {envoyee ? "Demande envoyée" : donnees === total ? "Votre demande est prête à être envoyée." : `Réponses complétées : ${donnees} sur ${total}`}
      </p>
      <ol className={styles.etapes}>
        {etapes.map((e, i) => {
          const complete = e.manquantes === 0;
          return (
            <li key={e.id}>
              <button
                type="button"
                className={styles.etape}
                data-complete={complete || undefined}
                aria-current={!envoyee && i === courante ? "step" : undefined}
                onClick={() => rejoindre(e, !e.prochain)}
                disabled={envoyee}
              >
                <span className={styles.puce} aria-hidden="true">
                  {complete ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none">
                      <path pathLength="1" d="M5 12.5 10 17.5 19 7" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={styles.etapeTitre}>{e.titre}</span>
                <span className={styles.etapeEtat}>{complete ? "Terminée" : `${e.manquantes} réponse${e.manquantes > 1 ? "s" : ""} à compléter`}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
