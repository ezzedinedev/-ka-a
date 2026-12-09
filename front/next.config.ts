import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  // Développement seulement : laisse charger les scripts du serveur local à travers un tunnel ngrok.
  allowedDevOrigins: ["*.ngrok-free.dev", "*.ngrok-free.app", "*.ngrok.app"],
  partialPrefetching: true,
  images: {
    // AVIF d’abord (bien plus léger que WebP sur les photos et les rendus), WebP en repli.
    formats: ["image/avif", "image/webp"],
    // Les images importées ont un nom haché : leur version optimisée peut rester un an en cache.
    minimumCacheTTL: 31536000,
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
    root: path.resolve(__dirname),
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
