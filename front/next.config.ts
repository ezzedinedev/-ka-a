import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Hébergement Hostinger : un serveur Node autonome (KAIA_SORTIE=autonome), lancé par LiteSpeed via serveur.cjs.
  output: process.env.KAIA_SORTIE === "autonome" ? "standalone" : undefined,
  // Développement seulement : laisse charger les scripts du serveur local à travers un tunnel ngrok.
  allowedDevOrigins: ["*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.app"],
  partialPrefetching: true,
  experimental: {
    // Le CSS est écrit dans la page au lieu de trois fichiers à télécharger avant le premier affichage.
    inlineCss: true,
  },
  async redirects() {
    const origine = process.env.NEXT_PUBLIC_SITE_URL ? new URL(process.env.NEXT_PUBLIC_SITE_URL) : undefined;
    const regles = [];
    if (origine?.protocol === "https:") {
      const alias = origine.hostname.startsWith("www.") ? origine.hostname.slice(4) : `www.${origine.hostname}`;
      regles.push({
        source: "/:chemin*",
        has: [{ type: "host" as const, value: alias.replaceAll(".", "\\.") }],
        destination: `${origine.origin}/:chemin*`,
        permanent: true,
      });
    }
    // Les deux anciennes pages présentent l’agence et son équipe.
    return [
      ...regles,
      { source: "/accueil", destination: "/agence", permanent: true },
      { source: "/home", destination: "/agence", permanent: true },
    ];
  },
  images: {
    // AVIF d’abord (bien plus léger que WebP sur les photos et les rendus), WebP en repli.
    formats: ["image/avif", "image/webp"],
    // Les images importées ont un nom haché : leur version optimisée peut rester un an en cache.
    minimumCacheTTL: 31536000,
    // 480 : les vignettes affichées autour de 400 px n'ont plus à charger la version de 640 px.
    imageSizes: [16, 32, 48, 64, 96, 128, 256, 384, 480],
  },
  // Développement : avec NEXT_PUBLIC_API_URL=/, les formulaires visent ce site, qui relaie vers l'API Laravel.
  async rewrites() {
    const api = process.env.KAIA_API_PROXY?.replace(/\/+$/, "");
    return api
      ? [
          { source: "/api/v1/:chemin*", destination: `${api}/api/v1/:chemin*` },
          { source: "/sanctum/csrf-cookie", destination: `${api}/sanctum/csrf-cookie` },
        ]
      : [];
  },
  turbopack: {
    // Plusieurs package-lock dans E:\laragon\www : la racine du front est ce dossier.
    // process.cwd() et non __dirname : la config peut être chargée comme module ES, où __dirname n'existe pas.
    root: path.resolve(process.cwd()),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
