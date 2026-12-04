import Link from "next/link";
import { GalerieLegende, GalerieProvider, GalerieVignettes, GalerieVues } from "./galerie";
import { HeroPicture } from "./hero-picture";
import { ProfilAction, ProfilChoix, ProfilProvider } from "./profil";
import styles from "./hero.module.css";

const d = (n: number) => ({ "--d": n }) as React.CSSProperties;

function Fleche({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}


/**
 * Premier écran (proposition à valider par KAÏA).
 * Titre et accroche repris du cahier des charges §1.1. L'image est un rendu d'étude, présenté comme tel.
 */
export function Hero() {
  return (
    <GalerieProvider>
    <ProfilProvider>
    <section aria-labelledby="accueil-titre" className={styles.section}>
      <div className={styles.texte}>
        <ProfilChoix className={styles.entree} style={d(0)} />

        <h1
          id="accueil-titre"
          className={`${styles.entree} mt-6 text-[clamp(2.25rem,3.7vw,3.875rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-marine`}
          style={d(1)}
        >
          Agence d’
          <span className="text-kaia-bleu">architecture</span> et de
          développement immobilier
        </h1>

        <p className={`${styles.entree} mt-5 max-w-[44ch] text-[1.0625rem] leading-relaxed text-gris`} style={d(2)}>
          De la conception architecturale à la réalisation, KAÏA accompagne particuliers, entreprises et institutions dans
          leurs projets de construction.
        </p>

        <div className={`${styles.entree} mt-8 flex flex-wrap items-center gap-x-7 gap-y-4`} style={d(3)}>
          <ProfilAction className={styles.action}>
            <span className={styles.pastille}>
              <Fleche />
            </span>
          </ProfilAction>
          <Link href="/projets" className={`${styles.souligne} py-1 font-medium text-marine`}>
            Voir nos projets
          </Link>
        </div>

        <div className={`${styles.entree} mt-10 border-t border-filet pt-5 lg:mt-auto`} style={d(5)}>
          <p className="mb-3 flex items-baseline justify-between text-[0.8125rem] text-gris">
            <span>Aérogare de Fada N’Gourma, quatre vues</span>
            <span>Images de synthèse</span>
          </p>
          <GalerieVignettes />
        </div>
      </div>

      <div className={styles.zone}>
        <div className={styles.cadre} data-hero-cadre>
          <GalerieVues premier={<HeroPicture preload />} />
        </div>

        <div className={`${styles.encoche} ${styles.hautGauche}`}>
          <span className="inline-flex h-10 items-center gap-2 rounded-full border border-filet px-4 text-[0.8125rem] text-marine">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-kaia-vert" />
            Projet à l’étude
          </span>
        </div>

        <span
          className={`verre ${styles.synthese} rounded-full px-3.5 py-1.5 text-[0.75rem] font-medium text-white`}
        >
          Image de synthèse · APS 2026
        </span>

        <div className={styles.carte}>
          <p className="text-[0.9375rem] leading-tight font-semibold tracking-[-0.01em] text-marine sm:text-[1.0625rem] lg:text-[1.1875rem]">
            Aérogare de Fada N’Gourma
          </p>
          <p className="mt-1 text-[0.75rem] leading-snug text-gris sm:text-[0.8125rem]">
            <GalerieLegende /> · Burkina Faso
          </p>
          <p className="mt-0.5 hidden text-[0.75rem] leading-snug text-gris sm:block sm:text-[0.8125rem]">
            Groupement Ateliers 3 Architectes / KAÏA
          </p>
        </div>

        <div className={`${styles.encoche} ${styles.basDroite}`}>
          <Link
            href="/projets/aerogare-fada-ngourma"
            className={styles.rond}
            aria-label="Voir le projet de l’aérogare de Fada N’Gourma"
          >
            <Fleche size={20} />
          </Link>
        </div>
      </div>
    </section>
    </ProfilProvider>
    </GalerieProvider>
  );
}
