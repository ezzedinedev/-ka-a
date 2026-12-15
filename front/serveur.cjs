/*
 * Démarrage du site en production chez Hostinger : LiteSpeed lance ce fichier (voir le .htaccess
 * du domaine) et lui passe le port. Le serveur autonome de Next.js est compilé dans un conteneur
 * Linux par deploiement/compiler-site.sh, puis installé par deploiement/hostinger.sh.
 */
const path = require("node:path");

process.env.NODE_ENV = "production";
process.env.NEXT_PUBLIC_API_URL ??= "/";
process.env.NEXT_PUBLIC_SITE_URL ??= "https://cabinetkaia.com";
process.env.KAIA_API_PROXY ??= "https://cabinetkaia.com";

const dossier = path.join(__dirname, ".next", "standalone");
process.chdir(dossier);
require(path.join(dossier, "server.js"));
