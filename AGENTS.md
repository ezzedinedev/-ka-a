# KAÏA : passation pour un agent de code

Lis tout ce fichier avant de toucher au code. Il décrit le projet, la charte à respecter, l'état actuel et ce qui reste à faire, dans l'ordre. En cas de doute, **la charte et les règles ci-dessous priment sur tes habitudes**.

---

## 1. Le projet

Plateforme web de **KAÏA**, agence d'architecture et de développement immobilier présente en **Côte d'Ivoire** (+225) et au **Burkina Faso** (+226). Le cahier des charges V3.0 (« Plateforme web institutionnelle et suivi technique des chantiers ») prévoit quatre espaces :

1. **Site public**, avec CMS : presque terminé (voir §6).
2. **Administration** : visites de chantier, avancement pondéré, effectifs, Gantt, validation par la direction seule, publication en instantané, rapports PDF, SMS par une API existante. **Aucune donnée financière.**
3. **Portail client** : suivi de son chantier, **lecture seule**.
4. **Portail entreprise** : dépôt d'observations.

Dépôt `E:\laragon\www\kaia` :

| Dossier | Contenu |
|---|---|
| `front/` | Next.js 16.5 (App Router, `cacheComponents`), React 19.3, TypeScript strict, Tailwind v4 + CSS Modules, GSAP, three.js |
| `back/` | Laravel 13 (PHP 8.4), API REST seule, sans vues |
| `marque/` | Logo vectorisé `kaia-logo.svg` (calques nommés). **Ne jamais le modifier.** |
| `docs/` | Photos reçues de KAÏA, sources des photos libres, notes |

Production prévue : **Hostinger**, base **MySQL** (pas PostgreSQL). En local, l'API tourne sur SQLite ; MySQL de Laragon existe mais n'est pas démarré : ne le démarre pas sans qu'on te le demande.

---

## 2. Règles non négociables

1. **Français partout dans l'interface et les messages**, avec la typographie française :
   - espace insécable (U+00A0) avant `: ; ? !` ;
   - guillemets « » avec espaces insécables à l'intérieur ;
   - apostrophe typographique `’` dans les textes affichés.
2. **Aucun contenu inventé.** Pas de chiffre, de date, de client, de témoignage, de prix, d'adresse, d'horaire, de nom d'équipier ni de partenaire. S'il manque une donnée, laisse un emplacement vide ou un texte neutre, et note la donnée à demander à KAÏA. « Rédiger un texte pro » veut dire un texte professionnel **sans fait inventé**.
3. **Aucune image générée par IA.** Seulement les photos et rendus de KAÏA, sinon des photos libres (Pexels, Unsplash) notées dans `docs/sources-photos.md`. Chaque rendu 3D affiché porte la mention « Image de synthèse ».
4. **Le logo ne se modifie ni ne se redessine jamais.** Sur fond bleu, il est posé sur une plaque blanche.
5. **Photos ATSAM** (dans `docs/photos-recues-2026-12-05/`) : ne pas les publier, elles concernent une autre organisation.
6. **Projet de Fada N'Gourma** : ce sont des images d'un projet en études. Il est co-signé par Ateliers 3 Architectes et KAÏA pour le maître d'ouvrage SAFA. Ses droits de diffusion sont à confirmer : garde la mention « Image de synthèse » et le crédit des concepteurs.
7. **Git** :
   - commits propres, découpés, au format `type(portee): message en français` ;
   - **jamais de ligne `Co-Authored-By`** ;
   - **jamais de push ni de déploiement** sans que l'utilisateur écrive « publie ».
8. **Secrets** : ne lis pas et ne commite pas les fichiers `.env`, ni ceux des autres projets.
9. **Sécurité** : toute règle qui compte (validation, droits, limites) est vérifiée **dans Laravel**. Le front aide l'utilisateur mais ne décide jamais.
10. **Mode doux** (`prefers-reduced-motion: reduce`) : il remplace les mouvements par des états fixes lisibles. Rien ne doit rester caché ni illisible, sans JavaScript non plus.

---

## 3. Charte graphique (source de vérité : `front/src/app/globals.css`)

### Couleurs (variables Tailwind v4 dans `@theme`)

| Variable | Valeur | Usage |
|---|---|---|
| `--color-kaia-bleu` | `#0f33a5` | Couleur de marque, actions principales, liens forts |
| `--color-kaia-bleu-nuit` | `#0a2378` | Sections sombres (mot du directeur, démarche, pied de page) |
| `--color-kaia-vert` | `#5aae3e` | Accent rare : points d'état, puces, repères. Jamais en grand aplat |
| `--color-papier` | `#f4f6f8` | Surfaces secondaires, cartes claires |
| `--color-encre` | `#0e1525` | Texte principal |
| `--color-marine` | `#0b1a4a` | Titres, fonds d'image |
| `--color-gris` | `#5b6473` | Texte secondaire |
| `--color-filet` | `#dde2e9` | Filets, bordures |

Le fond de page est **blanc**. Pas de nouvelle couleur sans demande ; pas de violet, pas de dégradé décoratif.

### Typographie

- **Plus Jakarta Sans** seule, chargée par `next/font` dans `app/layout.tsx` (`--font-jakarta`).
- Titres épais (700) et serrés : `letter-spacing` autour de `-0.05em`, `line-height` entre 0,9 et 1, couleur marine ou encre.
- **Refusés par l'utilisateur** : polices serif, police mono en décoration, style « cartouche technique ».

### Formes et composants partagés (`front/src/components/`)

- **`cadre/`, `<Cadre>`** : le cadre arrondi « à encoches », signature visuelle du site. Une image dont un ou deux coins sont mordus par une encoche (couleur `fond` = celle de la surface) qui porte un repère (`haut`) ou un bouton rond (`bas`).
  - Props : `haut`, `bas`, `fond`, `rayon` (défaut `1.75rem`), `revele`, `delai`.
  - Les encoches sont faites avec des pseudo-éléments `radial-gradient` et la variable `--R`.
- **`site-nav/`** : barre en pilule centrale, avec une goutte bleue qui suit le lien actif, plus « Espace client » et le bouton « Parlons de votre projet ».
  - La barre est en `position: absolute` : elle part avec le défilement.
  - Cinq liens débordent à 1024 px : « Contact » est donc dans le pied de page.
- **`pied-de-page/`** : bandeau bleu où un bâtiment au trait se construit au défilement.
- **`revelation/`** :
  - `<Revelation key=…/>` est à placer **une fois par page** ;
  - attributs `data-revele="monte|cadre|trait|croquis"` et délai par la variable CSS `--d` ;
  - `<Mots texte="…"/>` fait monter un titre mot à mot ;
  - le mode doux et l'absence de script affichent tout.
- **`icones/`** : icônes au trait fin, de type Lucide, dans des pastilles rondes cerclées. Le vrai logo WhatsApp pour WhatsApp. **Pas d'emoji.**
- **Boutons** : pilule bleue avec un rond blanc contenant une flèche ↗. Lien secondaire : texte souligné.
- Coordonnées de KAÏA : `front/src/features/accueil/coordonnees.ts`. N'en invente pas d'autres.

### Mouvement

- Courbe d'accélération : `var(--ease-kaia)` = `cubic-bezier(0.16, 1, 0.3, 1)`.
- **Défilement piloté sans ScrollTrigger.**
  - Un composant client calcule l'avancement de 0 à 1 et l'écrit dans la variable CSS `--p`, dans un `requestAnimationFrame` sur `scroll`.
  - Le CSS dérive tout avec `clamp()` et `calc()`.
  - La section prend sa hauteur de défilement seulement quand `data-pret` est posé, après hydratation.
  - Exemples : `features/agence/ouverture.tsx`, `features/projets/visite.tsx`.
- Les timelines CSS `view()` sont protégées par `@supports` et `prefers-reduced-motion`.
- 3D three.js :
  - réservée au projet Fada (`features/accueil/rotonde.ts`, salle de visite) et à la maquette de la démarche (`features/accueil/maquette.ts`) ;
  - rendu à la demande ;
  - repli en images sans WebGL et en mode doux.
- L'utilisateur juge en notes sur 10 et rejette les compositions génériques : grille de cartes standard, accordéon, premier écran recopié d'une autre page. Chaque page a **sa propre** idée de composition, dans cette même charte.

---

## 4. Conventions de code

- Noms de fichiers, composants, variables et commentaires **en français**, comme le reste du code : `Ouverture`, `envoyer`, `PRESTATIONS`, etc.
- Une fonctionnalité vit dans `front/src/features/<nom>/` : composant, `*.module.css`, `*-data.ts`. La route est dans `front/src/app/<route>/page.tsx` avec son `page.module.css`.
- **Next 16 avec `cacheComponents`** :
  - pas de `dynamicParams` ;
  - `generateStaticParams` et `notFound()` pour les slugs inconnus ;
  - typage `PageProps<"/x/[slug]">` et `await params`.
- Chaque page a ses métadonnées et un JSON-LD exact, sans donnée inventée.
- Formatage :
  - Prettier avec `--print-width 160` (pas de config dans le projet) ;
  - ESLint `eslint-config-next` ;
  - côté PHP, `vendor/bin/pint`.
- Données partagées du formulaire : `front/src/features/demande/options.ts`. Les énumérations PHP de `back/app/Enums/` en sont la copie : **garde-les synchronisées**.

---

## 5. Commandes

```bash
# Front (port 3100 en développement)
cd front && npm install && npx next dev -p 3100
npx tsc --noEmit -p . && npx eslint src
npx next build && npx next start -p 3101   # version de production locale

# API (port 8100)
cd back && composer install && php artisan migrate
php artisan serve --host=127.0.0.1 --port=8100
php artisan test                            # 21 tests, doivent rester verts
```

Le fichier `front/.env.local` (non versionné) contient `NEXT_PUBLIC_API_URL=/` et `KAIA_API_PROXY=http://127.0.0.1:8100`. Avec ces deux réglages, Next relaie `/api/v1/*` vers Laravel (voir `next.config.ts`). En production, `NEXT_PUBLIC_API_URL` prendra l'adresse complète de l'API.

**Pour montrer le site à distance :**
- servir la version de production (`next start`), jamais le serveur de développement, trop lourd pour un tunnel ;
- préférer le tunnel Cloudflare : `cloudflared tunnel --url http://localhost:3101`. ngrok gratuit est très lent depuis cette machine (10 à 40 Ko/s).

---

## 6. État actuel (au 2026-12-06)

**Pages publiques faites :**
- `/` : accueil avec splash, premier écran, métiers, projets en 3D, démarche, phrase « Parlons de votre projet » et pied de page ;
- `/agence` ;
- `/expertises` et les huit fiches `/expertises/[slug]` ;
- `/projets` et `/projets/aerogare-fada-ngourma` ;
- `/contact` ;
- `/parlons-de-votre-projet`.

**API (`back/`) :**
- `POST /api/v1/demandes` et `POST /api/v1/messages`.
- Validation avec les messages et les noms de champs du front, en 422 `{errors:{champ:[msg]}}`.
- Protections :
  - pot de miel `site_web` ;
  - frein `throttle:formulaires` (3 par minute, 30 par heure, par IP), qui répond 429 ;
  - empreinte HMAC de l'IP ;
  - CORS limité à `CORS_ALLOWED_ORIGINS` ;
  - en-têtes de sécurité (`EntetesSecurite`).
- Documents rangés sur le disque privé `local`, servis seulement par **liens signés** sous `/fichiers/…`.
- Notification à `KAIA_NOTIFICATION_EMAIL` par le Mailable HTML et texte. Si l'envoi échoue, la demande reste enregistrée.
- Organisation : actions `app/Actions/`, requêtes `app/Http/Requests/`, énumérations `app/Enums/`, tests `tests/Feature/`.

Derniers commits : `9eab0ee` (agence), `3937bdf` (API), `43c18fd` (branchement du front).

---

## 7. Ce qui reste à faire, dans cet ordre

Pour chaque étape :
- les tests d'abord, côté Laravel (PHPUnit) ;
- puis une vérification réelle dans un navigateur à 1440, 1024 et 390 px de large : aucun débordement horizontal, aucune erreur console, mode doux lisible ;
- puis un commit.

### Étape 1 : finir le site public
1. **`/espace-client`** : page de connexion. Le lien du menu donne aujourd'hui une 404.
   - Composition propre à la charte : cadre à encoches et formulaire sobre.
   - Elle sera branchée à l'étape 2.
2. **`/confidentialite`** et **`/mentions-legales`**.
   - Structure complète, avec emplacements vides signalés pour les informations que KAÏA doit fournir : raison sociale, siège, registre, hébergeur, responsable du traitement.
   - La confidentialité doit décrire les données réellement collectées par les deux formulaires et leur durée de conservation, à faire valider.
   - Ajouter les liens dans le pied de page et dans la case d'accord des formulaires.
3. Page **404** dans la charte.
4. `app/sitemap.ts` et `app/robots.ts`.
5. Passe Lighthouse mobile sur chaque page, et corriger ce qui ressort.

### Étape 2 : socle de l'application connectée (API)
1. **Laravel Sanctum** en mode SPA, avec cookies de session.
   - Comptes créés par l'administration uniquement : **pas d'inscription libre**.
   - Mot de passe fort, limitation des tentatives de connexion, réinitialisation par e-mail.
2. Rôles : `direction`, `administration`, `client`, `entreprise`, avec des Policies Laravel pour chaque ressource.
   - **Seule la direction valide et publie.**
3. Modèle de données, à proposer à l'utilisateur **avant** de coder : chantiers (liés aux clients et entreprises), visites, lots et avancement pondéré, effectifs, planning (tâches du Gantt), observations, documents, publications.

### Étape 3 : administration
- Visites de chantier, avancement pondéré par lot, effectifs, planning de Gantt.
- Validation par la direction, puis publication instantanée vers les portails.
- Rapports PDF et SMS par l'API SMS existante. Demander à l'utilisateur ses accès et sa documentation, ne rien inventer.
- Écran de traitement des **demandes et messages** déjà reçus par l'API : liste, statut `nouveau → traité`, ouverture des documents par lien signé.
- **CMS du site public** : textes, projets et photos aujourd'hui dans les fichiers `*-data.ts`.

### Étape 4 : portail client (lecture seule), puis portail entreprise (observations)

### Étape 5 : mise en ligne Hostinger, seulement sur « publie »
- MySQL, SMTP Hostinger (`smtp.hostinger.com`, port 465, `MAIL_SCHEME=smtps`), `CORS_ALLOWED_ORIGINS` avec le domaine du site.
- Réglages PHP : `upload_max_filesize` ≥ 10M et `post_max_size` ≥ 55M.
- Tâche cron pour le planificateur Laravel si une file d'attente est utilisée.

### Ne pas faire sans demande explicite
- La 3D de la page `/projets` (reportée par l'utilisateur).
- Tout changement de couleurs, de police, de logo ou de composition des pages déjà validées.

---

## 8. En attente de KAÏA (ne pas inventer à leur place)

- **Validations** :
  - tous les textes rédigés : agence, mot du directeur, démarche, expertises ;
  - les couleurs du logo sur fond sombre ;
  - les délais et limites des documents joints.
- **Photos et rendus** :
  - les photos en haute définition ;
  - les vrais titres et informations des villas, de l'atrium et de la terrasse ;
  - les droits du projet de Fada.
- **Informations** : réseaux sociaux, références et partenaires, adresse du bureau.
- **Mise en ligne** : domaine, adresse de notification, boîte SMTP, accès MySQL.

---

## 9. Avant de dire « fini »

- [ ] `php artisan test` est vert, `npx tsc --noEmit` et `npx eslint` sont propres.
- [ ] Vérifié dans un navigateur à 1440, 1024 et 390 px, en mode doux et sans JavaScript.
- [ ] Aucun texte en anglais visible, typographie française respectée.
- [ ] Aucune donnée inventée, aucune image générée.
- [ ] Commit sans co-auteur, pas de push.
- [ ] Compte rendu **en français** : ce qui est fait, ce qui a été vérifié et comment, ce qui n'a pas pu l'être.
