# KAÏA

KAÏA est une agence d’architecture et de développement immobilier présente en Côte d’Ivoire et au Burkina Faso. Ce dépôt réunit le site public en Next.js et l’API Laravel qui reçoit les messages et les demandes de prestation.

## Ce qui fonctionne

| Espace | État |
| --- | --- |
| Site public | Accueil, agence, huit fiches d’expertise, projets, contact, demande de prestation, confidentialité et mentions légales. Les adresses introuvables affichent une page 404 en français. |
| Formulaires | Laravel valide les envois, les enregistre et leur attribue une référence. Les demandes de prestation peuvent inclure des documents privés. |
| Espaces client et entreprise | La connexion et la réinitialisation du mot de passe sont accessibles depuis `/espace-client`. Les clients consultent le suivi publié de leurs chantiers. Les entreprises peuvent aussi déposer des observations. |
| Administration | Les écrans de gestion couvrent les demandes et messages, les comptes, les chantiers et les contenus du site. La direction valide et publie le suivi. Le raccordement au service SMS reste à faire. |

## Lancer le projet en local

Les commandes ci-dessous partent de la racine du dépôt, dans **deux terminaux PowerShell**. Prévoir PHP 8.4 avec PDO SQLite, Composer 2, Node.js et npm. Le projet a été vérifié avec Node.js 26.13.1. La base locale est SQLite ; MySQL est prévu pour la production.

### 1. API Laravel — port 8100

Dans le premier terminal :

```powershell
cd back
composer install
```

**Sur une installation neuve**, créer le fichier local `back/.env` avec les réglages suivants. Sur une installation existante, conserver sa configuration et sa clé : Laravel utilise notamment cette clé pour les liens signés.

```dotenv
APP_NAME=KAIA
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8100
DB_CONNECTION=sqlite
MAIL_MAILER=log
```

Toujours depuis `back/`, initialiser la clé **uniquement si elle est vide**, puis créer le fichier SQLite s’il manque :

```powershell
# Première installation uniquement
php artisan key:generate
if (-not (Test-Path -LiteralPath database/database.sqlite)) {
    New-Item -ItemType File -Path database/database.sqlite
}
```

```powershell
php artisan migrate
php artisan serve --host=127.0.0.1 --port=8100
```

Ouvrir [la racine de l’API](http://127.0.0.1:8100/) pour vérifier qu’elle répond en JSON avec le service « API du site KAÏA » et la version `v1`.

Pour créer un accès au tableau de bord en environnement local, lancer `php artisan db:seed --class=AdministrationLocaleSeeder`. À la création, la commande affiche l’adresse et un mot de passe aléatoire. Si le compte existe déjà, il conserve son mot de passe.

### 2. Site Next.js — port 3100

Dans le second terminal :

```powershell
cd front
npm ci
```

Pour connecter les formulaires, renseigner ces deux valeurs dans `front/.env.local`, puis démarrer Next.js :

```dotenv
NEXT_PUBLIC_API_URL=/
KAIA_API_PROXY=http://127.0.0.1:8100
```

```powershell
npm run dev -- -p 3100
```

Ouvrir [le site local](http://localhost:3100). Le navigateur envoie les formulaires à `/api/v1` sur ce même site et Next.js relaie les requêtes vers Laravel. Si `NEXT_PUBLIC_API_URL` manque, le formulaire propose un autre moyen de joindre l’agence.

## Formulaires et fichiers

| Page | Endpoint | Usage |
| --- | --- | --- |
| `/contact` | `POST /api/v1/messages` | Enregistrer un message et les coordonnées nécessaires pour y répondre. |
| `/parlons-de-votre-projet` | `POST /api/v1/demandes` | Enregistrer une demande de prestation et ses éventuelles pièces jointes. |

Les formulaires envoient les champs en `FormData`. Un enregistrement réussi renvoie **201** avec `message` et `reference`. Laravel renvoie **422** avec les erreurs par champ ou **429** lorsque la limite d’envois est atteinte. Les règles détaillées se trouvent dans les [requêtes de validation](back/app/Http/Requests/).

Les pièces jointes sont conservées sur le disque privé. Le courriel de notification contient des liens signés à durée limitée. Pour activer les notifications, renseigner `KAIA_NOTIFICATION_EMAIL` et configurer la messagerie Laravel. En local, `MAIL_MAILER=log` permet d’inspecter une notification dans les journaux sans envoyer de courriel. Une panne de messagerie n’annule pas l’enregistrement. Voir les [réglages de l’API](back/config/kaia.php).

## Vérifier une modification

| Depuis | Commande | Vérification |
| --- | --- | --- |
| `back/` | `php artisan test` | Tests Laravel |
| `front/` | `npx tsc --noEmit -p .` | Types TypeScript |
| `front/` | `npx eslint src` | Analyse du code |
| `front/` | `npm run build` puis `npm run start -- -p 3101` | [Version de production locale](http://localhost:3101) |

Pour une modification d’interface, vérifier le rendu à **1440, 1024 et 390 px**, au clavier, en mode de mouvement réduit et sans JavaScript. Pour la 404, vérifier également le statut HTTP d’une adresse inconnue et d’une fiche inexistante sous `/projets/` ou `/expertises/`.

## Où intervenir

- [Routes du site](front/src/app/), [fonctionnalités](front/src/features/) et [composants partagés](front/src/components/). La [feuille de style globale](front/src/app/globals.css) définit les couleurs et la typographie.
- [Routes de l’API](back/routes/api.php), [actions Laravel](back/app/Actions/) et [tests fonctionnels](back/tests/Feature/). Les [options du formulaire](front/src/features/demande/options.ts) et les [énumérations Laravel](back/app/Enums/) doivent rester synchronisées.
- [Sources et crédits des images](docs/sources-photos.md). Le [logo original](marque/kaia-logo.svg) reste inchangé. Les photos ATSAM sont exclues de la publication et les droits du projet de Fada restent à confirmer.
- [Consignes du projet et feuille de route](AGENTS.md). Les prochains travaux du site public sont le plan du site, le fichier robots et l’audit Lighthouse mobile. Les renseignements juridiques et les durées de conservation des envois restent à valider par KAÏA.

Les configurations locales et les secrets restent hors de Git. Un push ou un déploiement sur Hostinger nécessite l’instruction explicite « publie ».
