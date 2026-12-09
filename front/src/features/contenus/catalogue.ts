import { ENGAGEMENTS, HISTOIRE } from "@/features/agence/agence-data";
import { PROJETS } from "@/features/projets/projets-data";

export type Texte = { titre: string; texte: string; couverture?: number };
export type Rubrique = { cle: string; section: string; initial: Texte; vues?: { nom: string; src: string; alt: string }[] };

export const catalogue: Rubrique[] = [
  ...PROJETS.map((p) => ({
    cle: p.slug,
    section: "Projets",
    initial: { titre: p.titre, texte: p.description, couverture: p.couverture },
    vues: p.vues.map((v) => ({ nom: v.nom, src: v.image.src, alt: v.alt })),
  })),
  ...HISTOIRE.map((h, i) => ({ cle: `histoire-${i + 1}`, section: "Notre histoire", initial: { titre: h.titre, texte: h.texte } })),
  ...ENGAGEMENTS.map((e, i) => ({ cle: `engagement-${i + 1}`, section: "Nos engagements", initial: { titre: e.titre, texte: e.texte } })),
];
