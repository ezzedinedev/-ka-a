import { InlineScript } from "@/components/inline-script";
import { HeroPicture } from "@/features/accueil/hero-picture";
import { SPLASH_LOGO_SVG } from "./logo-svg";
import { SplashController } from "./splash-controller";
import { SPLASH_SCRIPT } from "./splash-script";
import styles from "./splash.module.css";

/**
 * Splash « Le trait » : le logo KAÏA se construit comme un dessin d'architecte,
 * puis la maison devient une fenêtre qui s'ouvre sur le premier écran.
 * Rendu côté serveur ; le script en ligne décide du mode avant le premier affichage.
 */
export function Splash() {
  return (
    <>
      <InlineScript html={SPLASH_SCRIPT} />
      <div className={styles.splash} data-splash-root>
        <div className={styles.fenetre} data-splash-fenetre aria-hidden="true">
          <HeroPicture />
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
