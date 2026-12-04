/**
 * Verre KAÏA : le filtre de réfraction partagé par toutes les surfaces .verre.
 * Un bruit très doux déplace l'arrière-plan, comme un vitrage épais ; le flou est ajouté en CSS.
 * Utilisé uniquement quand <html data-verre="refraction"> (Chromium) : voir globals.css.
 */
export function GlassFilter() {
  return (
    <svg aria-hidden="true" focusable="false" width="0" height="0" className="pointer-events-none absolute">
      <filter id="kaia-verre" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
        <feTurbulence type="fractalNoise" baseFrequency="0.004 0.009" numOctaves="2" seed="11" result="bruit" />
        <feGaussianBlur in="bruit" stdDeviation="1.5" result="ondes" />
        <feDisplacementMap in="SourceGraphic" in2="ondes" scale="34" xChannelSelector="R" yChannelSelector="G" />
      </filter>
    </svg>
  );
}
