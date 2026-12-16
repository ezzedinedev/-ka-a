import Link from "next/link";
import { GalerieLegende, GalerieProvider, GalerieRepere, GalerieVignettes, GalerieVues } from "./galerie";
import { HeroPicture } from "./hero-picture";
import { ProfilAction, ProfilChoix, ProfilProvider } from "./profil";
import styles from "./hero.module.css";

function Fleche({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 14 14" fill="none" aria-hidden="true">
      <path d="M3.5 10.5 10.5 3.5M5 3.5h5.5V9" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Le titre et les liens restent accessibles dès la réponse HTML. */
export function Hero() {
  return (
    <GalerieProvider>
      <ProfilProvider>
        <section aria-labelledby="accueil-titre" className={styles.section}>
          <h1 id="accueil-titre" className={styles.titre}>
            Agence d’
            <span className="text-kaia-bleu">architecture</span> et de développement immobilier
          </h1>

          <p className={styles.intro}>
            De la conception architecturale à la réalisation, KAÏA accompagne particuliers, entreprises et institutions dans leurs projets de construction.
          </p>

          <div className={styles.actions}>
            <ProfilAction className={styles.action}>
              <span className={styles.pastille}>
                <Fleche />
              </span>
            </ProfilAction>
            <Link href="/projets" className={styles.projets}>
              Voir nos projets
            </Link>
          </div>
          <ProfilChoix className={styles.profils} />
          <a href="#villa" className={styles.villa}>
            <svg width="20" height="20" viewBox="0 0 24 24" stroke="currentColor" fill="none" strokeWidth="1.6" strokeLinejoin="round" aria-hidden="true">
              <path d="m3 7 9-5 9 5-9 5-9-5v10l9 5 9-5V7m-9 5v10" />
            </svg>
            Explorer la villa 3D
          </a>
          <div className={styles.vignettes}>
            <GalerieVignettes />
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
