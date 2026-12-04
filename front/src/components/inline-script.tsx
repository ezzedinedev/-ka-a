"use client";

/**
 * Script exécuté pendant la lecture du HTML, avant le premier affichage.
 * Rendu en text/javascript côté serveur, en text/plain côté client (React n'exécute
 * pas les scripts insérés et avertit sinon) : voir le guide Next.js
 * « preventing-flash-before-hydration ».
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      dangerouslySetInnerHTML={{ __html: html }}
      suppressHydrationWarning
    />
  );
}
