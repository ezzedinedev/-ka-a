import { ViewTransition, type ReactNode } from "react";

// Seule la photo commune aux deux pages quitte le flux de la transition générale.
export function PhotoProjet({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <ViewTransition name={`projet-${slug}`} default="none" share="photo-projet">
      {children}
    </ViewTransition>
  );
}
