import "server-only";
import { cacheLife } from "next/cache";
import type { Projet } from "@/features/projets/projets-data";
import { projets, type Publications } from "./fusion";

/** Les contenus publiés par la direction (API, /api/v1/contenus), relus toutes les 30 secondes. */
export async function lirePublications(): Promise<Publications> {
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
  return projets(await lirePublications());
}
