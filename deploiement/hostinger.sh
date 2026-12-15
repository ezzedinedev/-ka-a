#!/bin/bash
# Déploiement de KAÏA chez Hostinger (hébergement mutualisé, LiteSpeed, cabinetkaia.com).
# À lancer sur le serveur, après un push sur main : bash ~/kaia/deploiement/hostinger.sh
#
# - API Laravel : ~/kaia/back, servie par public_html/api (api.cabinetkaia.com et cabinetkaia.com/api).
# - Site Next.js : serveur autonome dans ~/kaia/front/.next/standalone, lancé par LiteSpeed via
#   front/serveur.cjs (déclaré dans public_html/.htaccess). tmp/restart.txt le redémarre.
set -euo pipefail

PHP=/opt/alt/php84/usr/bin/php
export PATH=/opt/alt/alt-nodejs22/root/usr/bin:$PATH
RACINE="$HOME/kaia"

cd "$RACINE"
git pull --ff-only

echo "== API"
cd "$RACINE/back"
$PHP /usr/local/bin/composer install --no-dev --optimize-autoloader --no-interaction --no-progress
$PHP artisan migrate --force --no-interaction
$PHP artisan optimize

echo "== Site"
cd "$RACINE/front"
npm ci --no-audit --no-fund
KAIA_SORTIE=autonome \
  NEXT_PUBLIC_API_URL=/ \
  NEXT_PUBLIC_SITE_URL=https://cabinetkaia.com \
  KAIA_API_PROXY=https://cabinetkaia.com \
  npx next build
# Le serveur autonome ne contient ni public/ ni les fichiers statiques : on les lui ajoute.
rm -rf .next/standalone/public .next/standalone/.next/static
cp -r public .next/standalone/public
cp -r .next/static .next/standalone/.next/static

mkdir -p tmp && touch tmp/restart.txt
echo "Déploiement terminé."
