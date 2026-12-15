import Link from "next/link";
import { GalerieLegende, GalerieProvider, GalerieRepere, GalerieVignettes, GalerieVues } from "./galerie";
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
          <div className={styles.texte} data-recul="texte">
            <ProfilChoix className={styles.entree} style={d(0)} />

            <h1
              id="accueil-titre"
              className={`${styles.entree} mt-6 text-[clamp(2.25rem,3.7vw,3.875rem)] leading-[1.04] font-semibold tracking-[-0.04em] text-balance text-marine`}
              style={d(1)}
            >
              Agence d’
              <span className="text-kaia-bleu">architecture</span> et de développement immobilier
            </h1>

            <p className={`${styles.entree} mt-5 max-w-[44ch] text-[1.0625rem] leading-relaxed text-gris`} style={d(2)}>
              De la conception architecturale à la réalisation, KAÏA accompagne particuliers, entreprises et institutions dans leurs projets de construction.
            </p>

            <div className={`${styles.entree} mt-8 flex flex-wrap items-center gap-x-7 gap-y-4`} style={d(3)}>
              <ProfilAction className={styles.action}>
                <span className={styles.pastille}>
                  <Fleche />
                </span>
              </ProfilAction>
              <Link href="/projets" className={`${styles.souligne} inline-flex min-h-11 items-center font-medium text-marine`}>
                Voir nos projets
              </Link>
              <a href="#villa" className={`${styles.souligne} inline-flex min-h-11 items-center gap-2 font-medium text-kaia-bleu`}>
                <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
                  <path d="m3 7 9-5 9 5-9 5-9-5v10l9 5 9-5V7m-9 5v10" />
                </svg>
                Explorer la villa 3D
              </a>
            </div>

            <div className={`${styles.entree} mt-10 border-t border-filet pt-5 lg:mt-auto`} style={d(5)}>
              <GalerieVignettes />
            </div>
          </div>

          <div className={styles.zone} data-recul="image">
            <div className={styles.cadre} data-hero-cadre>
              <GalerieVues premier={<HeroPicture preload />} />
            </div>

            <div className={`${styles.encoche} ${styles.hautGauche}`}>
              <GalerieRepere />
            </div>

            <div className={styles.carte}>
              <GalerieLegende />
            </div>

            <div className={`${styles.encoche} ${styles.basDroite}`}>
              <Link href="/projets" className={styles.rond} aria-label="Voir nos projets">
                <Fleche size={20} />
              </Link>
            </div>
          </div>
        </section>
      </ProfilProvider>
    </GalerieProvider>
  );
}
