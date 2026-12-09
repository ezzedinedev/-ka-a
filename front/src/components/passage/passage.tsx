import { ViewTransition, type ReactNode } from "react";

/*
 * Passage d'une page à l'autre (View Transitions, React 19.3) : l'ancienne page s'efface vite, la
 * nouvelle monte doucement. La barre de navigation, nommée « kaia-barre », reste immobile.
 * « ecran » : le même geste, plus bref, pour l'espace connecté. Styles : globals.css, « Passages ».
 * Sans prise en charge du navigateur, la page change simplement, comme avant.
 */
export function Passage({ children, genre = "page" }: { children: ReactNode; genre?: "page" | "ecran" }) {
  return (
    <ViewTransition enter={`passage-${genre}-entre`} exit={`passage-${genre}-sort`} default="none">
      {children}
    </ViewTransition>
  );
}
