import { InlineScript } from "@/components/inline-script";
import { SPLASH_LOGO_SVG } from "./logo-svg";
import { SplashController } from "./splash-controller";
import { SPLASH_SCRIPT } from "./splash-script";
import styles from "./splash.module.css";

export function Splash() {
  return (
    <>
      <InlineScript html={SPLASH_SCRIPT} />
      <div className={styles.splash} data-splash-root>
        <div className={styles.feuille} data-feuille-ouverture aria-hidden="true">
          <div className={styles.guides}>
            <span />
            <span />
            <span />
            <span />
          </div>
        </div>
        <div className={styles.scene} aria-hidden="true">
          <div className={styles.logo} data-splash-logo dangerouslySetInnerHTML={{ __html: SPLASH_LOGO_SVG }} />
        </div>
        <button type="button" className={styles.passer} data-splash-passer>
          Passer l’introduction
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 10h14m-6-6 6 6-6 6" />
          </svg>
        </button>
        <SplashController />
      </div>
    </>
  );
}
