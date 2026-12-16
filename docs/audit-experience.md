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
| Chiffres de l’accueil | Les chiffres n’indiquaient pas où poursuivre la visite. | Trois arches photographiques donnent accès aux huit expertises, aux cinq étapes et aux deux pays d’implantation. |
| Choix d’une prestation | Le visiteur devait connaître le nom du métier ou contacter l’agence pour s’orienter. | Dans le guide « Quelle prestation choisir ? », le visiteur indique son besoin et découvre le métier à travers un dessin. Il peut ouvrir la fiche ou présenter son projet avec la prestation déjà sélectionnée. |
| Villa | La première version perdait l’étape choisie après une rotation ou une pause. | Cadran à proximité de la maquette sur téléphone, reprise au même point, plans par niveau et accès à la demande d’architecture. |
| Agence et expertises | Certains textes paraissaient trop pâles. Les visiteurs devaient parcourir les chapitres pour retrouver chaque métier. | Contraste renforcé, intitulés accessibles et accès direct à l’ensemble des expertises. |
| Projets | Un comparateur débordait de 38 px sur tablette. La navigation au clavier se perdait à l’ajout de photos. | Libellés sur plusieurs lignes, accès direct au catalogue, filtre mobile, passage aux images suivantes avec maintien du focus. |
| Contact, demande et connexion | Des erreurs étaient difficiles à retrouver. La demande débordait après saisie sur téléphone. | Focus sur le champ concerné, indicatifs téléphoniques, suivi de la saisie, largeur corrigée et contact de secours. |
| Administration et portails | Les erreurs de chargement, de déconnexion ou de comptage étaient peu explicites. Les tableaux et le CMS exigeaient de longs déplacements sur téléphone. | Nouvelle tentative, accès aux observations, sélection compacte des rubriques, navigation clavier et tableaux adaptés. |
| Mentions légales, confidentialité et 404 | Les parcours de retour et les liens sont présents. Les mentions légales contiennent encore des renseignements à confirmer. | Vérification des pages aux trois largeurs. Les renseignements restent à valider par KAÏA. |

## Contrôles effectués

- Les trois liens de l’accueil ont été suivis à 390 et 1 440 px. Sur la page Expertises, les huit choix et leurs liens ont été vérifiés à 320, 390, 1 024 et 1 440 px. Le parcours « Piloter un chantier » a été suivi jusqu’au champ de prestation du formulaire. Sans JavaScript, les huit fiches restent accessibles dans une liste.

- Chromium via Playwright à 390, 1 024 et 1 440 px, en mode doux. Les 34 adresses du plan du site, les trois pages d’accès et une adresse inconnue ont donné 37 réponses 200 et une 404 à chaque largeur. Aucun débordement horizontal du document sur ces 114 contrôles. Les captures ont été relues par type de page.
- Vérifications ciblées avec mouvement, au clavier et en émulation tactile. Le cadran, la rotation, le zoom, le passage d’un niveau à l’autre, la pause, la reprise, le plein écran et la prestation présélectionnée ont été testés. L’ouverture peut être rejouée avec `/?splash=full`. Le lien `/#villa` ouvre directement la section.
- Sans JavaScript, la maquette reste visible aux trois largeurs. Le menu mobile et les liens de contact restent utilisables. La connexion et les envois interactifs demandent JavaScript. Le repli sans WebGL a aussi été examiné.
- Tableau de bord, chantiers, comptes, réception, CMS et suivi du chantier testés aux trois largeurs avec réponses d’API simulées. Les essais des formulaires n’ont transmis aucun message réel. Les tests Laravel complètent ces vérifications avec 62 tests réussis.
- Compilation Next.js, TypeScript, ESLint et contrôle des changements Git réussis.

## Lighthouse mobile

Le premier audit disponible couvre 37 adresses. Le tableau reprend les vérifications ciblées en local. Pour les deux pages modifiées, les plages couvrent deux passages de Lighthouse mobile. Les résultats varient selon la charge de la machine et le cache.

| Page | Performance | Accessibilité | Bonnes pratiques | SEO | Affichage du plus grand élément |
| --- | ---: | ---: | ---: | ---: | ---: |
| Accueil | 86 à 98 | 100 | 100 | 100 | 1,6 à 4,0 s |
| Expertises | 72 à 88 | 100 | 100 | 100 | 3,5 s |
| Agence | 77 | 100 | 100 | 100 | 1,5 s |
| Projets | 99 | 100 | 100 | 100 | 1,5 s |
| Demande | 92 | 100 | 100 | 100 | 1,4 s |

Le rapport initial de l’accueil indiquait 47 en performance et 5,2 s pour le plus grand élément. Sur la page Expertises, le navigateur construit le dessin à l’approche du guide et anime les noms des métiers par mot. Le temps de blocage mesuré varie encore de 170 à 680 ms. Vérifier le chargement de la première image et la réactivité sur le domaine final et sur des téléphones réels.

## Limites de la démonstration

Les huit dessins du guide représentent un bâtiment fictif sous plusieurs angles d’étude. Ils servent à expliquer les métiers de l’agence.

La villa est une maquette originale construite en code. Son éclairage illustre le trajet du soleil et ne tient compte d’aucune parcelle réelle. Les plans servent à comprendre les volumes. Une étude d’ensoleillement ou la représentation d’une réalisation de KAÏA demanderait des données de projet validées.

## Vitrine et parcours de projet · 16 décembre 2026

### Ce que peut faire le visiteur

- Sur l’accueil, « Explorer en 3D » ouvre une maquette d’étude générique. Les huit métiers donnent huit lectures du même bâtiment. On peut notamment retirer la toiture, suivre trois phases des travaux, isoler un niveau ou comparer les volumes et les plans. Une variante choisie reste active tant que l’exploration reste ouverte. Les photographies et les liens directs restent le premier accès.
- Le visiteur peut tourner la villa au doigt, à la souris ou avec les boutons. La scène des métiers charge son propre rendu à la demande, en réutilisant la géométrie de la villa. Les vues fixes prennent le relais en mode doux ou si WebGL échoue. Sans JavaScript, les huit liens restent visibles.
- La démarche se déroule en cinq étapes. La scène mobile occupe l’espace entre l’introduction et les explications. Sur un écran de moins de 44 rem de haut, les cinq étapes se lisent sous forme de liste. Les touches fléchées, Début et Fin complètent les boutons.
- La visionneuse conserve le filtre de la galerie, avec zoom, miniatures et navigation au clavier ou par glissement. Les paires avant/après proviennent des chantiers documentés. Sans script, chaque paire donne accès aux deux photos. Le lecteur vidéo charge son affiche à l’ouverture.
- La page Agence rapproche le portrait, le nom complet, les propos existants et les coordonnées du dirigeant. Le projet commenté par le PDG reste en attente de sa contribution.
- La page Contact oriente vers un message ou vers une demande de projet. La prestation choisie suit le visiteur jusqu’au formulaire, où elle reste modifiable. Sur mobile, les trois étapes permettent de se déplacer entre les groupes de champs.
- Les transitions des pages publiques laissent la navigation en place. La façade du pied de page se construit quand le dessin apparaît. Les liens restent utilisables pendant toute la séquence.

### Contrôles

La compilation de production locale, TypeScript et ESLint passent. Laravel valide 62 tests et 392 assertions. Le parcours Contact a été vérifié jusqu’à la saisie, sans envoyer de demande réelle.

Les contrôles Playwright sous Chromium couvrent 390, 1 024 et 1 440 px, avec des essais complémentaires à 360 et 768 px pour la démarche. Les huit pages du tableau ont aussi été vérifiées en mode doux et sans JavaScript aux trois largeurs principales. Aucun débordement horizontal ni erreur de console n’a été relevé dans ces parcours. Le retour depuis une fiche métier ramène à la section Expertises. La touche Échap ferme la visionneuse et le focus revient au bouton d’ouverture.

Les 34 adresses du plan du site répondent en local. Chaque page rend un titre, un H1 unique et un chemin canonique cohérent. Les 31 blocs JSON-LD présents se lisent correctement. Les index Expertises et Projets ainsi que le formulaire de demande restent sans bloc JSON-LD spécifique. Sur l’accueil, la comparaison avant/après sans script conserve les métadonnées, les données structurées, les alternatives d’images et les destinations existantes. Un lien supplémentaire vers les projets accompagne la visite.

### Lighthouse mobile

Les résultats concernent le serveur Next de production local sous Chromium avec simulation mobile. Les chiffres varient selon la charge et l’état du serveur. Ils ne mesurent ni le classement dans les moteurs de recherche ni les performances réelles des visiteurs.

Les huit pages ont obtenu 100/100 en accessibilité, en bonnes pratiques et en SEO lors des contrôles finaux. Le tableau présente les mesures après correction. Les plages regroupent les passages comparables.

| Page | Performance sur 100 | Affichage du plus grand élément |
| --- | --- | --- |
| Accueil | 78 à 86 | 1,6 à 3,6 s |
| Expertises | 89 | 1,3 s |
| Projets | 82 à 96 | 1,7 s |
| Agence | 93 | 1,7 s |
| Contact | 94 | 1,4 s |
| Demande de projet | 96 | 1,3 s |
| EPP d’Abia Koumassi | 86 | 1,5 s |
| Chefferie d’Abia Koumassi | 62, 88 et 92 | 5,5 puis 1,7 et 1,7 s |

La première mesure de la chefferie reste lente. Les trois passages correspondent au même code avec un nouveau navigateur à chaque fois. La médiane de 88 masque le premier chargement. Vérifier en priorité les temps de réponse du serveur d’images et le délai d’affichage de la couverture sur téléphone réel. Le chargement de l’affiche du film est désormais différé. L’onglet réseau confirme une seule requête pour la couverture au chargement sur les deux chantiers. Les films s’ouvrent et se mettent en pause à la fermeture.

### Critique visuelle et limites

Évaluation interne après relecture des captures — 8/10. La coupe des étages et la progression du chantier expliquent clairement les interventions. Sur téléphone, la légende, le sélecteur et les actions occupent une place importante. La maquette reste donc facultative. Le rendu des matériaux et le détail des protections solaires sont illustratifs. Les maquettes d’étude ne documentent aucune réalisation réelle.

La finition a dégagé le texte devant la grue, séparé les coordonnées des liens à 1 024 px, renforcé le contraste dans les récits des chantiers et rendu la couverture immédiatement visible. Les vérifications restent limitées à Chromium et à l’émulation mobile. Prévoir un essai sur Safari iOS et sur un téléphone Android avec une connexion mobile. Aucune mesure de production n’a été effectuée dans ce lot.

## Retour sur les transitions du 16 décembre 2026

Le visiteur peut choisir un profil, explorer une maquette et comparer des projets. Les quatre interventions avec Framer Motion accompagnent des changements qu’il déclenche lui-même.

| Emplacement | Effet et contrôle |
|---|---|
| Accueil, après les expertises | La recommandation liée au profil apparaît en trois temps à la première lecture. Si le module tarde à charger, les liens restent fixes. |
| Villa de démonstration | Un fondu de 380 ms relie les quatre points de vue. On peut immédiatement tourner la caméra ou choisir une autre pièce. |
| Agence | Le contour du pays se dessine pendant que ses projets apparaissent. Les deux listes demeurent consultables sans JavaScript. Les contours proviennent de [Natural Earth](https://www.naturalearthdata.com/downloads/110m-cultural-vectors/110m-admin-0-countries/). |
| Visionneuse des projets | Pendant la projection, un trait avance sous le compteur dès que la photo suivante est prête. La pause, le zoom et la navigation manuelle interrompent la progression. |

### Vérifications et limites

Évaluation visuelle interne après finition — 8/10. Le trait du diaporama laisse la photo entière visible. Sur mobile, les commandes de la villa prennent encore une part importante de l’écran. Sur WebKit pour Windows, les titres paraissent plus fins que dans Chromium. Vérifier le rendu sur Safari iOS et la fluidité du passage entre pièces sur un appareil Android. Aucun téléphone physique n’était connecté.

Contrôles locaux avec Playwright à 390, 1 024 et 1 440 px sur Chromium et WebKit. Aucun débordement horizontal constaté sur les parcours testés. Sous Chromium, huit pages ont aussi été contrôlées en mode doux et sans JavaScript. La visite intérieure a été parcourue dans les quatre pièces, avec retour du focus à la fermeture. Les changements rapides de pays et de pièce ont été rejoués après correction de l’annulation des animations. Sous WebKit, trois préchargements ont signalé des erreurs lors d’un changement de page à 1 024 px. Elles ne se sont pas reproduites en attendant la fin des requêtes avant de naviguer.

Les 34 pages du plan de site présentent un titre, un H1, une adresse canonique et des données structurées. Sur la fiche de l’EPP d’Abia Koumassi, « Le regard de l’architecte » reste masqué dans l’attente du texte validé par le PDG.

### Lighthouse mobile

Deux passages sur une compilation locale isolée des trois pages concernées. À chaque passage, les catégories accessibilité, bonnes pratiques et SEO ont obtenu 100/100. Le décalage cumulé de mise en page (CLS) est nul. Ces mesures ne préjugent pas du classement dans les moteurs de recherche ni de la vitesse sur le site public.

| Page | Performance sur 100 | Affichage du contenu principal (LCP) | Temps de blocage (TBT) |
|---|---|---|---|
| Accueil | 86 puis 89 | 1,8 puis 1,8 s | 450 puis 310 ms |
| Agence | 78 puis 88 | 3,6 puis 1,7 s | 460 puis 420 ms |
| EPP d’Abia Koumassi | 77 puis 93 | 1,5 puis 1,5 s | 1 030 puis 310 ms |

La première charge de la fiche EPP et la couverture de l’agence méritent une mesure sur réseau mobile. Ces deux passages ne permettent pas d’attribuer les écarts aux seules images ou aux animations.

## Quatre parcours de la vitrine, le 16 décembre 2026

| Parcours | Vérification |
|---|---|
| Nos expertises | Les huit métiers ont été parcourus au clavier en mode croquis et volume. Sur écran tactile, un balayage horizontal change la vue. Les dessins de principe illustrent le métier et ne constituent pas les plans des bâtiments photographiés. |
| L’agence | Les trois chapitres sont accessibles directement et suivent le défilement. La transition du portrait vers le texte reprend les propos déjà présents. Les trois photos ont été vérifiées dans WebKit après correction du choix de la taille. |
| Demande de projet | Une réponse manquante ramène au champ concerné. Les étapes restent accessibles dans les deux sens. Les contrôles de validation et de confirmation ont utilisé des réponses HTTP simulées en local (422 puis 201). Aucune demande réelle n’a été transmise. |
| Navigation | Le menu a été vérifié au toucher et au clavier. Un appui à l’extérieur ferme le menu sans suivre le lien situé dessous. Échap ramène au bouton du menu. |

### Critique et finition

Note interne après relecture des captures — 8/10. Les dessins restent manipulables sans imposer de défilement horizontal. Le repère du formulaire suit la zone visible lorsque le navigateur en modifie la hauteur. Le résumé de confirmation passe sur une colonne pour laisser assez de place aux adresses électroniques.

Playwright a servi à vérifier les parcours dans Chromium et WebKit à 390, 1 024 et 1 440 px, sans débordement horizontal observé. Chromium a aussi été testé en mode doux et sans JavaScript. Le menu et le balayage des vues ont été essayés en émulation tactile à 320, 375 et 390 px. Sans JavaScript, les fiches et les coordonnées restent accessibles et l’envoi en ligne est indisponible. Les polices apparaissent plus fines dans WebKit sous Windows. Il reste à vérifier le rendu et le clavier virtuel sur des téléphones physiques.

### Lighthouse mobile sur la dernière compilation locale

| Page | Performance | Accessibilité | Bonnes pratiques | SEO |
|---|---:|---:|---:|---:|
| Nos expertises | 85 | 100 | 100 | 100 |
| L’agence | 95 | 100 | 100 | 100 |
| Demande de projet | 87 | 100 | 100 | 100 |

Le contenu principal apparaît en 3,7 s sur les expertises et en 3,5 s sur la demande lors du dernier passage. Une première série de mesures sur la version de travail avait donné respectivement 1,3 s et 3,8 s. La variabilité justifie un contrôle sur le domaine public et sur réseau mobile.
