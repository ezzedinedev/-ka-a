import Link from "next/link";
import { HeroPicture } from "./hero-picture";
import styles from "./hero.module.css";

/**
 * Premier écran (proposition à valider par KAÏA).
 * Texte repris du cahier des charges §1.1. L'image est un rendu d'étude : elle est étiquetée comme telle.
 */
export function Hero() {
  return (
    <section aria-labelledby="accueil-titre" className="relative h-svh overflow-hidden bg-kaia-bleu-nuit">
      <HeroPicture preload />

      <div
        className={`${styles.panneau} absolute inset-x-0 bottom-0 bg-kaia-bleu px-6 pt-9 pb-8 text-white sm:px-10 md:right-auto md:w-[min(46rem,56vw)] md:px-14 md:pt-14 md:pb-14`}
      >
        <p
          className={`${styles.entree} flex items-center gap-3 font-mono text-[0.75rem] uppercase tracking-[0.14em] text-white/80`}
          style={{ "--d": 0 } as React.CSSProperties}
        >
          <span aria-hidden="true" className="h-px w-8 bg-kaia-vert" />
          Architecture · Développement immobilier · Abidjan
        </p>
        <h1
          id="accueil-titre"
          className={`${styles.entree} mt-5 max-w-[17ch] font-titre text-[clamp(2.25rem,4.4vw,4rem)] leading-[1.04] font-normal tracking-[-0.015em] text-balance`}
          style={{ "--d": 1 } as React.CSSProperties}
        >
          Agence d’architecture et de développement immobilier
        </h1>
        <p
          className={`${styles.entree} mt-5 max-w-[46ch] text-[1.0625rem] leading-relaxed text-white/85 md:text-lg`}
          style={{ "--d": 2 } as React.CSSProperties}
        >
          De la conception architecturale à la réalisation, KAÏA accompagne particuliers, entreprises et institutions
          dans leurs projets de construction.
        </p>
        <div
          className={`${styles.entree} mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap`}
          style={{ "--d": 3 } as React.CSSProperties}
        >
          <Link
            href="/projets"
            className="inline-flex min-h-12 items-center justify-center bg-white px-6 text-[0.9375rem] font-medium text-kaia-bleu transition-[background-color,transform] duration-200 hover:bg-papier active:translate-y-px"
          >
            Voir nos projets
          </Link>
          <Link
            href="/parlons-de-votre-projet"
            className="inline-flex min-h-12 items-center justify-center border border-white/50 px-6 text-[0.9375rem] font-medium text-white transition-[border-color,background-color,transform] duration-200 hover:border-white hover:bg-white/10 active:translate-y-px"
          >
            Parlons de votre projet
          </Link>
        </div>
      </div>

      <p className="absolute top-[calc(4.5rem+0.75rem)] right-4 max-w-[19rem] bg-encre/55 px-3 py-2 font-mono text-[0.6875rem] leading-snug text-white/90 backdrop-blur-sm md:top-auto md:right-6 md:bottom-6 md:max-w-none">
        Aérogare de Fada N’Gourma, Burkina Faso · Image de synthèse, APS 2026 · Groupement Ateliers 3 Architectes / KAÏA
      </p>
    </section>
  );
}
