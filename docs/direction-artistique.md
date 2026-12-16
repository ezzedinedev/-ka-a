# KAÏA — Du trait à la réalité

**Proposition du 16 décembre 2026 · Site vitrine · Première prévisualisation locale**

Le site est en production sur [cabinetkaia.com](https://cabinetkaia.com/). Ce document décrit une piste à essayer en prévisualisation. Il ne vaut pas autorisation de publier.

## L’idée

Un visiteur arrive avec une question concrète. Il veut faire construire, comprendre ce que l’agence peut prendre en charge ou voir un chantier réalisé. Dès le premier écran, il doit pouvoir choisir son chemin.

La signature visuelle vient d’un geste d’architecte. Un trait délimite une ouverture sur le papier. L’ouverture laisse apparaître une façade. Plus bas, le visiteur peut découvrir ce qui se trouve derrière cette façade et quel métier intervient à chaque étape.

**Le moment fort de la visite sera la découverte des métiers.** L’introduction et le premier écran forment une seule séquence brève. Les projets, les textes et les formulaires retrouvent ensuite un rythme de lecture libre.

## 1. Priorités de la première prévisualisation

| Zone | Ce qui existe aujourd’hui | Ce que l’on veut améliorer |
| --- | --- | --- |
| [Ouverture](https://cabinetkaia.com/?splash=full) | Le logo se révèle sur une feuille blanche, puis rejoint la navigation. | Donner l’impression que la feuille ouvre directement sur le bâtiment. |
| [Premier écran](https://cabinetkaia.com/) | L’image, le choix du profil et plusieurs actions se partagent l’attention. Sur téléphone, le titre arrive après la photo et les profils. | Rendre l’activité de KAÏA et l’accès aux projets immédiatement visibles. |
| [Nos expertises](https://cabinetkaia.com/#expertises-titre) | Le triptyque photographique reprend la villa d’ouverture. L’aperçu change au survol sur ordinateur. Au toucher, chaque métier ouvre sa fiche. | Montrer ce que chaque métier apporte au même bâtiment, avec une interaction accessible aussi au toucher. |

## 2. Le splash — De la feuille à la façade

Le point de départ est le logo officiel sur fond blanc. Les seuls éléments créés pour la séquence sont les lignes de construction et trois panneaux. La géométrie du logo reste intacte.

| Temps indicatif | Ce que voit le visiteur |
| --- | --- |
| 0 à 0,4 s | Deux traits fins bleu KAÏA se croisent sur le papier. Trois ouvertures verticales se dessinent dans l’alignement des montants de la façade. |
| 0,4 à 1,0 s | Le logo original apparaît au centre par un masque. Les repères de construction s’effacent et laissent un court instant de lecture. |
| 1,0 à 1,8 s | Le panneau central pivote légèrement, suivi des deux panneaux latéraux. Ils découvrent la première image de l’accueil. Le logo rejoint sa position dans la navigation. |
| Fin | Le titre et les actions sont en place. La photo conserve exactement le même cadrage pendant et après la transition. |

**Sur téléphone**, viser 0,6 à 0,8 s. Une ouverture centrale suffit. Le logo reste lisible et la perspective est moins marquée.

**Le visiteur garde la main.** Conserver « Passer l’introduction » et la sortie immédiate au premier geste. Respecter les liens directs, la position de retour, le mode doux et l’économie de données. Aucun second passage dans le même onglet. Sans script, l’accueil apparaît directement.

**Choix technique proposé.** Réutiliser le SVG, les animations CSS et le script d’ouverture existants. Révéler l’image déjà présente dans la page. Ne charger ni vidéo, ni moteur 3D, ni deuxième photographie pour le splash. Si l’image tarde, terminer à l’heure prévue et laisser les liens utilisables.

## 3. Le premier écran — Une façade, deux chemins

### Ordinateur

Garder le titre actuel à gauche, sur fond blanc. Donner à la façade la plus grande part de la composition à droite. Son cadrage prolonge les ouvertures du splash. Réserver l’encoche basse à une seule commande clairement identifiable.

Au premier regard, deux actions se distinguent. **« Parlons de votre projet »** conserve la pilule bleue. **« Voir nos projets »** reste un lien visible juste à côté. Le choix du profil et l’accès à la villa restent disponibles au second plan. Conserver les commandes de la galerie et son bouton de pause.

### Téléphone

Présenter dans l’ordre le titre, l’image et les actions. Garder « Mon projet » dans l’en-tête et placer le choix du profil après les premières actions. À 390 × 844 px, vérifier que le visiteur peut identifier l’activité de KAÏA et ouvrir les projets sans traverser une galerie.

### Ce qui donne sa cohérence à l’ensemble

- Conserver Plus Jakarta Sans, les couleurs de la charte, les cadres à encoches et le logo original. Sur fond bleu, garder la plaque blanche.
- Aligner les titres, les bords des images et les actions sur les mêmes axes. Utiliser les espaces blancs pour distinguer les groupes de lecture.
- Réserver la perspective à l’ouverture. Garder les boutons stables sous le doigt et le pointeur.
- Préserver le titre principal, les contenus publiés et les liens existants. Toute proposition de réécriture fera l’objet d’une décision éditoriale distincte.

## 4. Nos expertises — Un bâtiment, huit regards

**Exemple de parcours.** Une personne choisit « Génie civil ». Les parois de la villa s’effacent et la structure apparaît. Le descriptif explique ce que l’agence étudie. La personne peut ouvrir la fiche de génie civil ou comparer cette intervention avec la gestion de projets.

### Composition et commandes

Sur ordinateur, conserver les huit intitulés et leurs liens directs à droite. À gauche, reprendre la maquette de la villa existante pour montrer le métier choisi. Le survol et le focus clavier actualisent la vue et sa légende. Un clic sur le nom ouvre toujours la fiche.

Sur téléphone, placer une commande **« Explorer les métiers »** au-dessus des huit liens. Elle ouvre une vue compacte avec un sélecteur natif, le visuel, la légende et un lien explicite vers la fiche. Un visiteur qui connaît déjà son métier peut toucher directement son intitulé dans la liste. Aucun double appui requis.

| Métier | Transformation proposée | Ce que le visiteur comprend |
| --- | --- | --- |
| Architecture | Le toit se soulève et laisse lire le plan des pièces et les ouvertures. | Comment les espaces sont organisés. |
| Génie civil | La façade s’efface pour révéler poteaux, poutres et dalles. | Quels éléments portent le bâtiment. |
| Gestion de projets | Trois états montrent la structure, l’enveloppe et les finitions. | Comment les travaux s’enchaînent. |
| Urbanisme | La vue s’élargit à la parcelle, aux accès et aux rues voisines. | Comment le bâtiment s’inscrit dans son quartier. |
| Patrimoine | Le regard se rapproche d’une menuiserie ou d’une façade. | Quels éléments peuvent faire l’objet d’un suivi d’entretien. |
| Recherche et innovation | Un détail de paroi se décompose en couches. | Comment une question de matériau peut être étudiée. |
| Solutions digitales | La maquette et le plan correspondant apparaissent ensemble. | Comment retrouver un même espace dans deux représentations numériques. |
| Formation et conseil | Une vue éclatée associe chaque élément à son nom. | Comment expliquer la composition d’un ouvrage à une équipe. |

### Règles de réalisation

- Étudier d’abord comment partager la scène de [la villa](https://cabinetkaia.com/#villa) entre les deux sections. Éviter deux rendus WebGL simultanés et conserver les réglages du visiteur lorsqu’il revient à la villa.
- Prototyper d’abord Architecture et Génie civil. Vérifier que la différence se comprend sur téléphone avant de produire les six autres vues.
- Charger la 3D à l’approche de la section et rendre uniquement lorsqu’une vue change. Garder le défilement de la page libre.
- Utiliser les dessins du [guide des métiers](https://cabinetkaia.com/expertises#orientation) en mode doux ou sans WebGL. Sans JavaScript, conserver une illustration fixe et les huit liens HTML.
- Afficher « Image de synthèse » sur chaque rendu. Présenter la villa comme une illustration pédagogique. Ne lui attribuer ni client, ni lieu, ni performance technique.

## 5. La suite de la visite

| Section | Direction proposée | Condition de réussite |
| --- | --- | --- |
| Projets | Faire apparaître plus tôt une réalisation photographiée. Alterner vues d’ensemble et détails. Donner un accès direct au catalogue depuis la présentation de l’aérogare. | Distinguer une étude, un chantier et un ouvrage livré. Retrouver son filtre et sa place au retour d’une fiche. |
| Agence | Associer un portrait, une parole personnelle du dirigeant et un projet qu’il choisit de commenter. | Publier uniquement un portrait autorisé et des propos validés. Voir les [questions préparées](questions-regard-architecte.md). |
| Implantations | Relier la Côte d’Ivoire et le Burkina Faso aux projets documentés sur une carte sobre. | Chaque pays possède aussi un lien textuel. Aucune adresse ou position approximative. |
| Démarche | Faire évoluer le même ouvrage au fil des cinq étapes existantes, d’« Étudier » à « Faire vivre ». | Chaque étape se lit indépendamment, sans défilement forcé. |
| Demande de projet | Reprendre le profil et la prestation déjà choisis. Montrer les réponses conservées et permettre leur modification. | Éviter les doubles saisies. Garder les erreurs et les moyens de contact faciles à retrouver. |
| Pied de page | Conserver le bâtiment au trait et laisser la priorité aux coordonnées. | Téléphone, e-mail et WhatsApp restent utilisables pendant toute l’animation. |

Les photos et rendus devront disposer de droits de diffusion confirmés. Aucune image générée par IA. Toute photo libre retenue sera ajoutée au [registre des sources](sources-photos.md). La page publique des projets conserve son traitement actuel en deux dimensions.

## 6. Préserver le référencement et la rapidité

Le périmètre porte sur la présentation et les interactions. Un effet visuel peut tout de même ralentir l’affichage ou déplacer un élément. Les vérifications suivantes font partie de la prévisualisation.

| Contrôle | Critère de validation |
| --- | --- |
| Contenu livré par le serveur | Comparer le HTML avant et après, scripts désactivés. Conserver les titres, le texte indexable, les textes alternatifs et les liens vers les fiches. |
| SEO technique | Aucune modification des URL, redirections, titres de page, descriptions, adresses canoniques, données structurées, règles d’indexation et plan du site. |
| Première image | Garder la première image dans le HTML initial, réserver ses dimensions et vérifier dans le navigateur qu’elle est téléchargée une seule fois. |
| Performance mobile | Mesurer l’accueil et les expertises avant et après dans les mêmes conditions, sur trois passages. Comparer les médianes du temps d’affichage du plus grand élément, des décalages de mise en page et du temps de blocage. |
| Usage réel | Sur téléphone, vérifier la réponse au premier appui pendant le splash, le changement de métier et le retour depuis une fiche. Après publication autorisée, suivre les données de terrain disponibles. |

Les mesures [de l’audit précédent](audit-experience.md) ont été obtenues en local. Relever un état initial de la version actuellement en ligne avant de comparer les résultats. Si l’ouverture ralentit l’accès à la page, simplifier d’abord son mouvement.

## 7. Ordre de travail

- [x] Capturer la version en ligne et relever les mesures de départ. Garder une copie de référence.
- [x] Préparer une prévisualisation locale séparée de la production.
- [x] Montrer ensemble le splash et le premier écran, avec une variante mobile et une version sans mouvement.
- [ ] Comparer le triptyque actuel et le prototype de la villa sur deux métiers. Vérifier au clavier, au toucher et sans WebGL.
- [ ] Finaliser les huit vues si la lecture est claire et les performances préservées. Conserver le triptyque comme solution de repli.
- [ ] Relire les écrans à 390, 1 024 et 1 440 px. Contrôler les contrastes, les cibles tactiles de 44 px, le focus, les liens directs, le mode doux et l’absence de débordement.
- [ ] Tester la sortie du splash par clic, touche, geste et défilement. Vérifier le retour arrière, l’absence de JavaScript et le chargement lent.
- [ ] Consigner les résultats, les captures et les écarts SEO éventuels. Préparer le retour à la version précédente.
- [ ] Présenter la prévisualisation. Toute publication attend une instruction explicite « publie ».

## 8. Première prévisualisation locale — 16 décembre 2026

Le logo se dessine au centre et rejoint celui de la navigation. La séquence dure environ 1,75 s sur ordinateur et 0,81 s en version courte. Sur mobile, le premier ajustement de la taille de l’écran pouvait interrompre le tracé. La position de destination est désormais calculée après cet ajustement. Les gestes du visiteur interrompent toujours l’introduction.

Pour revoir le mouvement, ouvrir l’accueil local avec `/?splash=full` ou `/?splash=short`. Le mode doux et l’économie de données restent prioritaires. L’adresse `/?splash=none` donne directement accès au premier écran.

### Résultats du premier lot

- Captures de référence de la page en ligne et comparaison entre deux compilations locales, avant et après modification. La référence locale correspond au commit `a8c32d2`.
- Chromium à 390, 1 024 et 1 440 px. Le tracé est visible, puis le logo atteint les coordonnées et la largeur du logo de navigation. Contrôles complémentaires à 320 et 768 px.
- Vérification des sorties par toucher, clic, molette et clavier, du retour dans le même onglet, des liens directs, du mode doux et de la page sans JavaScript. La version tactile a été testée en émulation.
- Comparaison sans JavaScript des titres et paragraphes contrôlés, des liens, des textes alternatifs, des métadonnées, de l’adresse canonique et des données structurées de l’accueil. Aucun écart entre les deux compilations.
- Les quatre vues, la pause, la reprise et le choix du profil ont été vérifiés. La loupe utilise l’image déjà décodée par le navigateur. La vignette conserve son propre fichier réduit.

### Lighthouse mobile en local

Médianes de trois passages valides par page et par version. Le SEO, l’accessibilité et les bonnes pratiques ont obtenu 100/100 sur les deux pages testées.

| Page | Performance avant → après | Affichage du plus grand élément | Temps de blocage | Décalage visuel cumulé |
| --- | --- | --- | --- | --- |
| Accueil | 76 → 77 | 3,68 → 3,61 s | 546 → 462 ms | 0 → 0 |
| Expertises | 80 → 73 | 3,91 → 3,95 s | 692 → 511 ms | 0,053 → 0,053 |

Les résultats de la page Expertises, extérieure à ce premier lot, varient de 63 à 83 avant et de 70 à 80 après. Refaire la mesure à charge comparable avant de conclure sur cet écart. Les résultats locaux ne mesurent ni le classement dans les moteurs ni les conditions réelles des visiteurs.
