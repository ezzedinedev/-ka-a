import { InlineScript } from "@/components/inline-script";
import { HeroPicture } from "@/features/accueil/hero-picture";
import { SPLASH_LOGO_SVG } from "./logo-svg";
import { SplashController } from "./splash-controller";
import { SPLASH_SCRIPT } from "./splash-script";
import styles from "./splash.module.css";

/** Nombre de lames sur grand écran (10 sur tablette, 6 sur téléphone : voir le CSS). */
const LAMES = Array.from({ length: 16 }, (_, i) => i);

/**
 * Splash « Brise-soleil » : le logo KAÏA se construit sur une façade de lames,
 * puis les lames pivotent et laissent entrer le premier écran.
 * Rendu côté serveur ; le script en ligne décide du mode avant le premier affichage.
 */
export function Splash() {
  return (
    <>
      <InlineScript html={SPLASH_SCRIPT} />
      <div className={styles.splash} data-splash-root>
        <div className={styles.photo} data-splash-photo aria-hidden="true">
          <HeroPicture />
        </div>
        <div className={styles.lames} aria-hidden="true">
          {LAMES.map((i) => (
            <div key={i} className={styles.lame} data-splash-lame style={{ "--i": i } as React.CSSProperties}>
              <div className={styles.ombre} data-splash-ombre />
            </div>
          ))}
        </div>
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.logo} data-splash-logo dangerouslySetInnerHTML={{ __html: SPLASH_LOGO_SVG }} />
        </div>
        <button type="button" className={styles.passer} data-splash-passer>
          Passer l’introduction
        </button>
        <SplashController />
      </div>
    </>
  );
}
