#!/usr/bin/env bash
# Compile le site Next.js dans un conteneur Linux (Node 22, glibc récente) et produit
# deploiement/site.tar.gz, prêt à déposer dans ~/kaia/front sur Hostinger.
# Pourquoi : le serveur mutualisé (base EL8, glibc 2.28) ne peut pas charger le compilateur
# natif de Next (Turbopack, SWC) ni celui de Tailwind ; le résultat compilé, lui, y tourne.
# Usage, depuis la racine du dépôt : bash deploiement/compiler-site.sh [archive]
# KAIA_LEGER=1 : archive sans public/ ni .next/static/media (photos, rendus, vidéos) ; le serveur
# reprend ceux déjà installés. Seulement si aucune photo n'a été ajoutée ou changée.
set -euo pipefail
export MSYS_NO_PATHCONV=1

racine="$(cd "$(dirname "$0")/.." && pwd)"
cd "$racine"
sortie="${1:-deploiement/site.tar.gz}"

# Copie propre du front, sans les dépendances ni les builds Windows.
travail="$(mktemp -d)"
trap 'rm -rf "$travail"' EXIT
tar --exclude=node_modules --exclude=.next --exclude=tsconfig.tsbuildinfo --exclude=".env*" -cf - -C front . | tar -xf - -C "$travail"

# Sous Git Bash (Windows), Docker attend un chemin Windows.
monte="$travail"
command -v cygpath >/dev/null && monte="$(cygpath -m "$travail")"

docker run --rm -e KAIA_LEGER="${KAIA_LEGER:-0}" -v kaia-npm:/root/.npm -v "$monte:/front" -w /front node:22-bookworm bash -c '
  set -euo pipefail
  npm ci --no-audit --no-fund
  KAIA_SORTIE=autonome NEXT_PUBLIC_API_URL=/ NEXT_PUBLIC_SITE_URL=https://cabinetkaia.com \
    KAIA_API_PROXY=https://cabinetkaia.com NEXT_TELEMETRY_DISABLED=1 npx next build
  rm -rf .next/standalone/public
  cp -r public .next/standalone/public
  mkdir -p .next/standalone/.next
  cp -r .next/static .next/standalone/.next/static
  if [ "$KAIA_LEGER" = 1 ]; then
    tar -czf /front/site.tar.gz --exclude=./public --exclude=./.next/static/media -C .next/standalone .
  else
    tar -czf /front/site.tar.gz -C .next/standalone .
  fi
'
mv "$travail/site.tar.gz" "$sortie"
echo "Prêt : $sortie ($(du -h "$sortie" | cut -f1))"
