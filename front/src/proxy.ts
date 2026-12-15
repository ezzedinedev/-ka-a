import { NextResponse, type NextRequest } from "next/server";
import { trouverExpertise } from "@/features/accueil/expertises-data";
import { trouverProjet } from "@/features/projets/projets-data";

/**
 * Avec cacheComponents, une fiche dynamique peut commencer à répondre en 200 avant notFound().
 * Vérifier l'existence de la fiche avant le rendu conserve le statut 404 et le contenu lisible
 * sans script. Une fiche existe si elle est dans le code, ou si c'est un projet ajouté depuis le
 * tableau de bord et publié (clé « ajout-<slug> »), relu au plus toutes les 30 secondes.
 */

let ajouts: { cles: Set<string>; lu: number } | null = null;

async function projetsAjoutes(): Promise<Set<string>> {
  if (ajouts && Date.now() - ajouts.lu < 30_000) return ajouts.cles;
  const api = process.env.KAIA_API_PROXY || process.env.NEXT_PUBLIC_API_URL;
  let cles = new Set<string>();
  if (api && api !== "/") {
    try {
      const reponse = await fetch(new URL("/api/v1/contenus", api), { signal: AbortSignal.timeout(2500) });
      if (reponse.ok) cles = new Set(Object.keys((await reponse.json()).contenus ?? {}).filter((cle) => cle.startsWith("ajout-")));
    } catch {
      // API injoignable : seules les fiches du code répondent.
    }
  }
  ajouts = { cles, lu: Date.now() };
  return cles;
}

export async function proxy(requete: NextRequest) {
  const [, rubrique, segment] = requete.nextUrl.pathname.split("/");
  let slug: string;
  try {
    slug = decodeURIComponent(segment);
  } catch {
    slug = "";
  }
  const fiche =
    rubrique === "expertises"
      ? trouverExpertise(slug)
      : trouverProjet(slug) || (/^[a-z0-9-]{2,60}$/.test(slug) && (await projetsAjoutes()).has(`ajout-${slug}`));
  if (fiche) return NextResponse.next();
  const destination = requete.nextUrl.clone();
  destination.pathname = "/_not-found";
  return NextResponse.rewrite(destination, { status: 404 });
}

export const config = { matcher: ["/expertises/:slug", "/projets/:slug"] };
