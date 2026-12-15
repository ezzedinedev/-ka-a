# Relecture du site public KAÏA

## Présentation et lisibilité

Sur la page Contact, le téléphone, l’e-mail et WhatsApp sont faciles à repérer. Les titres et les photographies guident la lecture sur les pages Agence et Projets. Deux éléments ralentissaient le parcours : la répétition d’une même idée d’une section à l’autre et, sur téléphone, la place prise par le récapitulatif avant même la première réponse.

## Corrections apportées

| Parcours | Ce qui a changé pour le visiteur |
| --- | --- |
| Accueil et agence | Le titre « Comment KAÏA accompagne votre projet » introduit les métiers. La citation sur le patrimoine se lit une seule fois, dans la section consacrée aux convictions de l’agence. |
| Choix d’une expertise | « Demander conseil » ouvre la zone de message sur la page Contact. On peut poser sa question même si l’on ignore quelle prestation choisir. |
| Fiches d’expertise | Chaque fiche détaille les étapes qui concernent le métier. Un seul bouton « Décrire mon projet » suit les informations à préparer et ouvre la demande avec la prestation choisie. La mention d’un suivi par SMS a été retirée dans l’attente du raccordement. |
| Projets | « Explorer les projets » introduit les filtres. Les descriptions nomment les lieux et les aménagements, comme la terrasse en toiture. Les crédits et la mention « Image de synthèse » accompagnent toujours les rendus concernés. |
| Demande de projet | La première étape commence par les choix à faire. Le récapitulatif apparaît quand le profil, la prestation et le pays permettent de former une phrase complète. |
| Contact et demande | Les confirmations précisent comment l’agence répondra. Les messages d’erreur indiquent comment reprendre l’envoi. |

## Vérification et périmètre

Deux relectures indépendantes ont porté sur les textes et sur le parcours visuel. Huit pages ont été ouvertes dans Chromium à 390, 1024 et 1440 px, en mouvement réduit : accueil, agence, catalogue des expertises, fiche Architecture, catalogue des projets, fiche Fada, contact et première étape de demande. Lors de cette première lecture, aucune de ces pages ne présentait de débordement horizontal.

La revue visuelle a porté sur le site local avec ses images. Les captures restent locales. Dans l’édition GitHub, un emplacement « Visuel réservé » remplace les photographies et les rendus. Les films du chantier restent en attente de diffusion.

Après les corrections, la copie destinée à GitHub a été compilée puis vérifiée sur les mêmes huit pages et aux trois largeurs, avec mouvement réduit puis sans JavaScript. Toutes ont répondu en HTTP 200, sans débordement horizontal ni erreur de console observée. Sur un écran de 390 × 844 px, le premier libellé « Vous êtes » commence à 560 px du haut : les trois profils sont visibles avant de faire défiler la page. Le lien de conseil pointe vers la zone de message. Depuis la fiche Architecture, la prestation est bien présélectionnée à l’ouverture du formulaire.
