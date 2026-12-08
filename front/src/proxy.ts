import { NextResponse, type NextRequest } from "next/server";
import { trouverExpertise } from "@/features/accueil/expertises-data";
import { trouverProjet } from "@/features/projets/projets-data";

// Avec cacheComponents, une fiche dynamique peut commencer à répondre en 200 avant notFound().
// Vérifier le catalogue avant le rendu conserve le statut 404 et le contenu lisible sans script.
export function proxy(requete: NextRequest) {
  const [, rubrique, segment] = requete.nextUrl.pathname.split("/");
  let slug: string;
  try {
    slug = decodeURIComponent(segment);
  } catch {
    slug = "";
  }
  const fiche = rubrique === "expertises" ? trouverExpertise(slug) : trouverProjet(slug);
  if (fiche) return NextResponse.next();
  const destination = requete.nextUrl.clone();
  destination.pathname = "/_not-found";
  return NextResponse.rewrite(destination, { status: 404 });
}

export const config = { matcher: ["/expertises/:slug", "/projets/:slug"] };
