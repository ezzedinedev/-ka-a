# Logo KAÏA : fichiers vectoriels

Reconstruction vectorielle du logo, faite le 4 décembre 2026 à partir du seul fichier fourni par KAÏA : `kaia-logo-source.jpg` (1600 × 1600 px). Aucune forme n'a été inventée ni modifiée.

Ouvrir `controle.html` dans un navigateur pour comparer l'original et le vectoriel avec un curseur, et voir les propositions pour fond sombre.

## Fichiers

| Fichier | Usage | Statut |
|---|---|---|
| `kaia-logo-source.jpg` | Fichier d'origine fourni par KAÏA | Référence |
| `kaia-logo.svg` | Logo vectoriel fidèle, même cadre que le JPG (1600 × 1600) | À valider par KAÏA |
| `kaia-logo-recadre.svg` | Le même, recadré au plus près pour le web | À valider par KAÏA |
| `propositions/kaia-logo-fond-sombre.svg` | Blanc minéral (#F3F1EC) et vert, pour les fonds sombres | Proposition, à valider |
| `propositions/kaia-logo-blanc.svg` | Monochrome blanc, pour poser sur une photo | Proposition, à valider |
| `propositions/kaia-logo-bleu.svg` | Monochrome bleu, pour l'impression en une couleur | Proposition, à valider |

## Construction du SVG

Les calques sont nommés (attribut `id`) pour pouvoir animer chaque élément séparément :

- `traits-de-construction` : les 17 traits verts du pignon (rayons, horizontales, triangle, lignes de sol). Chaque trait est une seule couleur verte (#5AAE3E) dont l'opacité varie le long du trait, mesurée sur le JPG. Sur fond blanc, cela redonne exactement l'original ; sur fond sombre, le dégradé se fond dans le fond au lieu de virer au blanc.
- `tige-du-i` : la tige verte du Ï, même principe d'opacité.
- `feuilles-du-trema` : les deux feuilles, dégradé de #84C674 à #63B44E.
- `formes-bleues` : `maison`, `lettre-k`, `lettre-a-1`, `lettre-i`, `lettre-a-2` (polygones nets) et `oiseau` (trois pièces, courbes).

## Fidélité mesurée

Rendu dans Chromium à 1600 × 1600 et comparé pixel par pixel au JPG :

- en dehors des bords (2 px), 0,004 % des pixels s'écartent de plus de 48 niveaux, aux extrémités de trois rayons ;
- sur les bords, l'écart vient du flou du JPG : le vectoriel est net.

Un point parasite du JPG (vers x 243, y 385) n'a pas été repris : c'est une poussière, pas un élément du logo.

## Couleurs relevées sur le JPG

- Bleu : #0F33A5
- Vert : #5AAE3E (tige et traits, avec opacité variable)
- Feuilles : #84C674 vers #63B44E

À remplacer par les valeurs de la charte officielle si KAÏA en a une.

## À faire valider par KAÏA

1. Le logo vectoriel lui-même, en le comparant à l'original dans `controle.html`.
2. Les trois propositions de couleurs : adapter les couleurs d'un logo est une décision de marque.

## Refaire la reconstruction

Les scripts sont dans `outils/` (Python 3, avec numpy, opencv-python-headless, vtracer et pillow ; Chromium pour la comparaison) :

1. `trace_blue.py` : trace les formes bleues et les feuilles.
2. `refine_lines.py` : place et mesure les traits verts.
3. `polys.py` : reconstruit la maison et les lettres en polygones nets.
4. `assemble.py` : assemble le SVG maître.
5. `render_diff.py` : compare le rendu au JPG.
6. `make_variants.py` : écrit le recadrage et les propositions.
