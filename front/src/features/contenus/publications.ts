import "server-only";
import { cacheLife } from "next/cache";
import { PROJETS, type Projet } from "@/features/projets/projets-data";
import type { Texte } from "./catalogue";

export async function lirePublications(): Promise<Record<string, Texte>> {
  "use cache";
  cacheLife({ stale: 30, revalidate: 30, expire: 300 });
  const api = process.env.KAIA_API_PROXY || process.env.NEXT_PUBLIC_API_URL;
  if (!api || api === "/") return {};
  try {
    const reponse = await fetch(new URL("/api/v1/contenus", api), { signal: AbortSignal.timeout(2500) });
    if (reponse.ok) return (await reponse.json()).contenus ?? {};
  } catch {
    // Le catalogue livré avec le site reste lisible au premier démarrage hors ligne.
  }
  return {};
}

export async function projetsPublies(): Promise<Projet[]> {
  const publications = await lirePublications();
  return PROJETS.map((p) => {
    const contenu = publications[p.slug];
    if (!contenu) return p;
    const couverture = contenu.couverture ?? p.couverture;
    return { ...p, titre: contenu.titre, description: contenu.texte, couverture: p.vues[couverture] ? couverture : p.couverture };
  });
}
