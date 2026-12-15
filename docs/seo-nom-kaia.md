# Retrouver KAÏA à partir du nom de l’agence

Le nom à afficher sur le site est **KAÏA**. Une personne qui saisit le nom sans tréma, en minuscules ou en majuscules doit pouvoir reconnaître l’agence d’architecture et de développement immobilier dans les résultats grâce à son activité et aux pays où elle intervient.

## Recherches à suivre

| Saisie à tester | Question du visiteur | Page attendue |
| --- | --- | --- |
| kaia, Kaia, KAIA, kaïa, Kaïa, KAÏA et casse mixte | Est-ce le site de l’agence que je cherche ? | Accueil |
| kaia architecture, agence kaïa, kaia développement immobilier | Quels services propose l’agence ? | Accueil ou Agence |
| kaia génie civil | Puis-je confier une étude à cette agence ? | Fiche Génie civil |
| kaia côte d’ivoire, kaïa burkina faso | L’agence intervient-elle dans le pays de mon projet ? | Agence, section sur sa présence dans les deux pays |
| kaia bonego, léonce bonego kaïa, pdg kaia architecture | Qui dirige cette agence ? | Agence, présentation du président-directeur général |
| cabinetkaia, cabinet kaia, cabinetkaia.com | Comment retrouver le site vu sur un document ? | Accueil du domaine officiel |
| kaiadeveloppement, kaiadeveloppement.com | L’ancienne adresse mène-t-elle au nouveau site ? | Accueil, par redirection depuis l’ancien domaine |

Les expressions liées au domaine servent à mesurer les recherches de navigation. Les graphies supplémentaires ou les fautes seront ajoutées au suivi à partir des requêtes observées. Une seule page d’accueil dessert toutes les graphies.

## Point de départ

### Recherches par métier

Les huit fiches ont chacune un titre de recherche et une description propres. Les formulations ci-dessous servent à suivre les recherches avec ou sans « KAÏA ». Leur popularité reste à mesurer. Pour chaque famille, comparer les impressions par pays de recherche et relever séparément les requêtes citant la Côte d’Ivoire ou le Burkina Faso comme lieu du projet.

| Fiche | Expressions à suivre |
| --- | --- |
| Architecture | architecture, agence d’architecture, conception de bâtiments |
| Génie civil | génie civil, étude de structure, dimensionnement d’un ouvrage |
| Gestion de projets | gestion de projet de construction, coordination des travaux, suivi de chantier |
| Urbanisme | urbanisme, étude d’aménagement urbain, planification territoriale |
| Patrimoine | gestion du patrimoine bâti, entretien du patrimoine immobilier |
| Recherche et innovation | recherche appliquée en construction, expérimentation de matériaux de construction |
| Solutions digitales | conception d’outil numérique métier, accompagnement à la mise en œuvre d’un outil numérique |
| Formation et conseil | formation professionnelle en construction, expertise technique, conseil en construction |

À chaque relevé, noter la fiche affichée, les impressions et les clics. Pour une requête ambiguë comme « gestion de patrimoine », vérifier si le visiteur recherche un service lié au bâtiment avant de modifier le contenu.

### Première recherche sur le nom

Le 14 décembre 2026, une recherche Web sur « kaia » a notamment fait apparaître un actif numérique homonyme. Une recherche combinant la marque, l’architecture, les deux pays et Bonego a retrouvé les pages actuelles de KAÏA. Cet échantillon sert à repérer l’ambiguïté du nom. Le classement par pays reste à mesurer. [Exemple d’homonyme](https://www.binance.com/en/price/kaia) · [Présentation publique de KAÏA](https://kaiadeveloppement.com/accueil/)

## Vérification au lancement

### Préparation de la mise en ligne sur Hostinger

Le domaine du site est **cabinetkaia.com** (communiqué le 15 décembre 2026). Les adresses canoniques sont en HTTPS sans `www`. Rattacher `cabinetkaia.com` et `www.cabinetkaia.com` au site dans Hostinger, configurer le DNS et le certificat pour chacun, puis diriger `www` vers la même adresse sans `www` en conservant chemin et paramètres. Définir `NEXT_PUBLIC_SITE_URL` avec l’origine HTTPS choisie **avant** de compiler Next.js. Vérifier cette origine dans le sitemap, les canoniques et les liens de récupération de mot de passe.

Le site précédent présentait l’agence sous `/accueil/` et l’équipe sous `/home/`. Next.js redirige ces chemins vers `/agence`, qui présente les métiers, les implantations et le dirigeant. À la migration, compléter la liste à partir de l’export des anciennes URL et des pages d’entrée de Search Console. Si le nouveau domaine diffère de l’ancien, conserver l’accès à l’ancien hébergement et y configurer également les redirections : le nouveau serveur reçoit uniquement le trafic qui lui est adressé.

Avant de basculer le trafic, tester sur l’hébergement les formulaires et leurs pièces jointes privées, les sessions des quatre rôles et la réinitialisation par e-mail, avec MySQL et SMTP configurés. Vérifier dans un navigateur les deux formes d’adresse, les anciennes URL et une vraie 404. Soumettre le sitemap sur le domaine définitif après ces contrôles.

### Contrôles d’indexation

Le site génère `/sitemap.xml` depuis les huit pages publiques générales, le catalogue des expertises et les projets disposant d’une fiche. Le fichier `/robots.txt` indique l’adresse de ce plan. Sur la version de production locale, les 34 adresses du plan répondent en HTTP 200 et chacune déclare sa propre adresse canonique. Les pages d’administration, de connexion et de suivi client contrôlées portent la directive `noindex`.

La version locale de l’accueil indique « KAÏA » comme nom du site et « KAIA » comme variante sans tréma. Son titre précise l’activité de l’agence et sa description mentionne les deux pays. L’accueil et la page Agence utilisent le même identifiant pour l’organisation. Ces données ont été vérifiées dans le HTML de production généré localement. L’adresse canonique utilise `NEXT_PUBLIC_SITE_URL`, à définir à `https://cabinetkaia.com` ; sans elle, le site retombe sur ce même domaine.

1. Contrôler que le titre de l’accueil, son texte visible et la présentation de l’agence associent clairement KAÏA à l’architecture et au développement immobilier. Vérifier le domaine final et la destination des anciennes pages avant la migration.
2. Dans le rapport Performances de Search Console, filtrer les requêtes par expression régulière. Pour le nom seul, utiliser `(?i)^ka[iï]a$`. Pour élargir aux mots qui entourent la marque et aux saisies du domaine, utiliser `(?i)ka[iï]a`, puis examiner les correspondances. Ce deuxième filtre peut aussi retenir des noms plus longs.
3. Comparer chaque mois les impressions, les clics et les pages affichées pour la Côte d’Ivoire, le Burkina Faso et les autres pays. Le pays du rapport est celui de la recherche. Le pays cité dans la requête peut être celui du projet. Search Console masque certaines requêtes peu fréquentes : une variante absente du tableau peut tout de même avoir été saisie. [Aide Google Search Console](https://support.google.com/webmasters/answer/7576553?hl=fr)
4. Dans les assistants avec recherche Web, tester « Que fait kaia ? », puis « Que fait kaia en architecture au Burkina Faso ? » et « Qui dirige l’agence Kaïa en Côte d’Ivoire ? ». Consigner la date, l’assistant, l’identité retenue et l’URL citée. Pour la question ambiguë, relever aussi les éventuelles demandes de précision.
