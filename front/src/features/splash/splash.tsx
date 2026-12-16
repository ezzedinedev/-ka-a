import { InlineScript } from "@/components/inline-script";
import { SPLASH_LOGO_SVG } from "./logo-svg";
import { SPLASH_SCRIPT } from "./splash-script";
import styles from "./splash.module.css";

export function Splash() {
  return (
    <>
      <InlineScript html={SPLASH_SCRIPT} />
      <div className={styles.splash} data-splash-root>
        <div className={styles.feuille} aria-hidden="true">
          <div className={styles.panneaux}>
            <span />
            <span />
            <span />
          </div>
          <svg className={styles.projection} viewBox="0 0 1440 900" preserveAspectRatio="none" fill="none" stroke="currentColor" strokeWidth="1">
            {/* Deux élévations prolongent les lignes de fuite jusqu’aux trois panneaux. */}
            <g>
              <path pathLength="1" d="M0 604H1440M0 296H1440" />
              <path pathLength="1" d="M432 0V900M1008 0V900" />
            </g>
            <g>
              <path pathLength="1" d="M0 335 152 258 432 296V604L152 687 0 648M152 221V724M0 490 152 461 432 466" />
              <path pathLength="1" d="M1440 282 1216 218 1008 296V604L1216 664 1440 614M1216 175V712M1440 451 1216 442 1008 470" />
              <path pathLength="1" d="M176 680V286L407 315V612M1187 656V258L1030 315V610M1243 657V250L1440 303" />
              <path pathLength="1" d="M0 352 128 289V680M0 504 128 480M176 483 407 486M1030 490 1187 464M1243 465 1440 472" />
              <path pathLength="1" d="M225 292V666M275 298V651M322 304V636M366 309V622M1080 297V624M1132 278V640M1307 267V643M1376 286V628" />
            </g>
          </svg>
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
      </div>
    </>
  );
}
