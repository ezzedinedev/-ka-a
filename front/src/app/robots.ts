import type { MetadataRoute } from "next";
import { adresseAccueil } from "@/features/agence/identite-site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Les pages de connexion et d’administration portent leur propre directive noindex.
    // Les images déposées depuis le tableau de bord (/api/v1/medias/) restent explorables.
    rules: { userAgent: "*", allow: ["/", "/api/v1/medias/"], disallow: ["/api/", "/sanctum/", "/fichiers/"] },
    sitemap: new URL("/sitemap.xml", adresseAccueil).href,
  };
}
