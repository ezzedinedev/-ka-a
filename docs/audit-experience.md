# KAÏA — Audit des parcours et de l’interface

Revue du 15 décembre 2026 sur une compilation locale de production.

## Direction retenue

La visite commence sur la feuille de dessin et se poursuit dans une maquette manipulable. Chacun peut aussi aller directement à un métier, à un projet ou au formulaire. Les espaces privés privilégient les actions à traiter et la lecture des données.

## Constats et corrections

| Parcours | Difficulté observée | Modification |
| --- | --- | --- |
| Ouverture | L’animation retenait le défilement et ramenait en haut de page. | Le logo rejoint la navigation. Un geste interrompt l’ouverture dès le chargement. Les liens directs et le mode doux la passent. |
| Navigation | À 1 024 px, le logo se comprimait. Sans JavaScript, le bouton du menu mobile restait inactif. | Logo préservé, menu natif, lien d’évitement, accès direct à la villa et au contact sur mobile. La barre défile avec la page. |
| Accueil | La galerie avançait seule et des scènes situées plus bas initialisaient déjà le moteur graphique. | Pause explicite, initialisation à l’approche de chaque scène et version de lecture en mode doux pour les chapitres. |
| Villa | La première version perdait l’étape choisie après une rotation ou une pause. | Cadran à proximité de la maquette sur téléphone, reprise au même point, plans par niveau et accès à la demande d’architecture. |
| Agence et expertises | Certains textes paraissaient trop pâles. Les visiteurs devaient parcourir les chapitres pour retrouver chaque métier. | Contraste renforcé, intitulés accessibles et accès direct à l’ensemble des expertises. |
| Projets | Un comparateur débordait de 38 px sur tablette. La navigation au clavier se perdait à l’ajout de photos. | Libellés sur plusieurs lignes, accès direct au catalogue, filtre mobile, passage aux images suivantes avec maintien du focus. |
| Contact, demande et connexion | Des erreurs étaient difficiles à retrouver. La demande débordait après saisie sur téléphone. | Focus sur le champ concerné, indicatifs téléphoniques, suivi de la saisie, largeur corrigée et contact de secours. |
| Administration et portails | Les erreurs de chargement, de déconnexion ou de comptage étaient peu explicites. Les tableaux et le CMS exigeaient de longs déplacements sur téléphone. | Nouvelle tentative, accès aux observations, sélection compacte des rubriques, navigation clavier et tableaux adaptés. |
| Mentions légales, confidentialité et 404 | Les parcours de retour et les liens sont présents. Les mentions légales contiennent encore des renseignements à confirmer. | Vérification des pages aux trois largeurs. Les renseignements restent à valider par KAÏA. |

## Contrôles effectués

- Chromium via Playwright à 390, 1 024 et 1 440 px, en mode doux. Les 34 adresses du plan du site, les trois pages d’accès et une adresse inconnue ont donné 37 réponses 200 et une 404 à chaque largeur. Aucun débordement horizontal du document sur ces 114 contrôles. Les captures ont été relues par type de page.
- Vérifications ciblées avec mouvement, au clavier et en émulation tactile. Le cadran, la rotation, le zoom, le passage d’un niveau à l’autre, la pause, la reprise, le plein écran et la prestation présélectionnée ont été testés. L’ouverture peut être rejouée avec `/?splash=full`. Le lien `/#villa` ouvre directement la section.
- Sans JavaScript, la maquette reste visible aux trois largeurs. Le menu mobile et les liens de contact restent utilisables. La connexion et les envois interactifs demandent JavaScript. Le repli sans WebGL a aussi été examiné.
- Tableau de bord, chantiers, comptes, réception, CMS et suivi du chantier testés aux trois largeurs avec réponses d’API simulées. Les essais des formulaires n’ont transmis aucun message réel. Les tests Laravel complètent ces vérifications avec 62 tests réussis.
- Compilation Next.js, TypeScript, ESLint et contrôle des changements Git réussis.

## Lighthouse mobile

Les mesures suivantes proviennent des dernières vérifications ciblées en local. Le premier audit disponible couvre 37 adresses. Quatre ont été remesurées pendant cette passe. Les résultats varient selon la charge de la machine et le cache.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | Affichage du plus grand élément |
| --- | ---: | ---: | ---: | ---: | ---: |
| Accueil | 84 | 100 | 100 | 100 | 3,8 s |
| Agence | 77 | 100 | 100 | 100 | 1,5 s |
| Projets | 99 | 100 | 100 | 100 | 1,5 s |
| Demande | 92 | 100 | 100 | 100 | 1,4 s |

Le rapport initial de l’accueil indiquait 47 en performance et 5,2 s pour le plus grand élément. La priorité reste le temps d’affichage de la première image sur une connexion lente et le travail JavaScript sur la page Agence. Refaire les mesures sur le domaine final et sur des téléphones réels.

## Limites de la démonstration

La villa est une maquette originale construite en code. Son éclairage illustre le trajet du soleil et ne tient compte d’aucune parcelle réelle. Les plans servent à comprendre les volumes. Une étude d’ensoleillement ou la représentation d’une réalisation de KAÏA demanderait des données de projet validées.
