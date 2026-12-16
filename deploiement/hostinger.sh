#!/bin/bash
# Déploiement de KAÏA chez Hostinger (hébergement mutualisé, LiteSpeed, cabinetkaia.com).
# 1. Sur le poste : bash deploiement/compiler-site.sh, puis envoyer deploiement/site.tar.gz dans ~/kaia/
# 2. Sur le serveur, après le push sur main : bash ~/kaia/deploiement/hostinger.sh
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
# Le site est compilé ailleurs (deploiement/compiler-site.sh) : la glibc du serveur est trop
# ancienne pour Turbopack. L'archive déposée dans ~/kaia/site.tar.gz remplace le serveur autonome.
cd "$RACINE/front"
if [ -f "$RACINE/site.tar.gz" ]; then
  rm -rf .next/standalone.neuf
  mkdir -p .next/standalone.neuf
  tar -xzf "$RACINE/site.tar.gz" -C .next/standalone.neuf
  # Archive légère (KAIA_LEGER=1) : les photos et vidéos déjà installées sont reprises.
  if [ ! -d .next/standalone.neuf/public ] && [ -d .next/standalone/public ]; then
    cp -r .next/standalone/public .next/standalone.neuf/public
    mkdir -p .next/standalone.neuf/.next/static/media
    cp -rn .next/standalone/.next/static/media/. .next/standalone.neuf/.next/static/media/
  fi
  rm -rf .next/standalone.ancien
  [ -d .next/standalone ] && mv .next/standalone .next/standalone.ancien
  mv .next/standalone.neuf .next/standalone
  rm -rf .next/standalone.ancien "$RACINE/site.tar.gz"
else
  echo "Pas de site.tar.gz : site inchangé."
fi

echo "== Domaine"
# Fichiers statiques servis par LiteSpeed : liens vers le serveur autonome (chemin stable).
WEB="$HOME/domains/cabinetkaia.com/public_html"
AUTONOME="$RACINE/front/.next/standalone"
mkdir -p "$WEB/_next"
ln -sfn "$AUTONOME/.next/static" "$WEB/_next/static"
for d in images videos marque icones; do ln -sfn "$AUTONOME/public/$d" "$WEB/$d"; done
ln -sfn "$AUTONOME/public/projets" "$WEB/_fichiers-projets"
cp "$RACINE/deploiement/racine.htaccess" "$WEB/.htaccess"

cd "$RACINE/front"
mkdir -p tmp && touch tmp/restart.txt
echo "Déploiement terminé."
