import { ViewTransition, type ReactNode } from "react";

/*
 * Passage d'une page à l'autre (View Transitions, React 19.3) : la page publique se dévoile de haut en bas.
 * La barre « kaia-barre » reste immobile. Fondu plus bref pour l'espace connecté. Styles : globals.css, « Passages ».
 * Sans prise en charge du navigateur, la page change simplement, comme avant.
 */
export function Passage({ children, genre = "page" }: { children: ReactNode; genre?: "page" | "ecran" }) {
  return (
    <ViewTransition enter={`passage-${genre}-entre`} exit={`passage-${genre}-sort`} default="none">
      {children}
    </ViewTransition>
  );
}
