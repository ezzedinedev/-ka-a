import type { MetadataRoute } from "next";
import { adresseAccueil } from "@/features/agence/identite-site";

export default function robots(): MetadataRoute.Robots {
  return {
    // Les pages de connexion et d’administration portent leur propre directive noindex.
    rules: { userAgent: "*", allow: "/", disallow: ["/api/", "/sanctum/", "/fichiers/"] },
    sitemap: new URL("/sitemap.xml", adresseAccueil).href,
  };
}
