# Cahier des charges : image de fond de la boussole d'envies

Onglet **Lieux › Explorer** de « Gwada, carnet de route ». Version du 22/12/2026.

Gabarit aux cotes exactes : `docs/gabarit-boussole.png` (2048 × 2048 px). Il sert à caler l'illustration et ne doit pas être livré tel quel.

## 1. Rôle de la boussole

On fait glisser l'aiguille sur le cadran pour dire son envie du moment. L'application propose alors les lieux qui y correspondent.

- **Axe horizontal** : Mer à gauche (ouest), Terre à droite (est).
- **Axe vertical** : Aventure en haut (nord), Farniente en bas (sud).
- Plus l'aiguille est loin du centre, plus l'envie est marquée (« plutôt mer » puis « très mer »).

L'image doit faire **comprendre en un coup d'œil** ces quatre directions et les mélanges entre elles. Elle doit aussi donner envie de jouer avec, comme un objet de voyage : rose des vents, carte marine ou carnet aquarellé.

## 2. Ce que dessine l'image et ce que garde l'application

| Élément | Dans l'image | Dessiné par l'appli par-dessus |
|---|---|---|
| Cerclage, graduations, rose des vents décorative | ✅ | — |
| Couleur ou ambiance des 4 quartiers et des 8 secteurs | ✅ | — |
| Petites illustrations d'ambiance (vague, palmier, sentier, hamac…) | ✅ (discrètes, voir § 5) | — |
| 4 boutons ronds des points cardinaux, avec leur pictogramme | ❌ | ✅ (zones touchables) |
| Titres « Aventure », « Terre », « Farniente », « Mer » | ❌ | ✅ (texte lisible, traduit si besoin, lu par les lecteurs d'écran) |
| Points des lieux (≈ 110 petits points) | ❌ | ✅ |
| 3 pastilles photo des meilleurs lieux | ❌ | ✅ |
| Aiguille déplaçable | ❌ | ✅ |
| Phrase sous le cadran, boutons « Surprends-moi » et « Recentrer » | ❌ | ✅ (hors image) |

**Décision du 22/12/2026** : les 4 boutons cardinaux restent dessinés par l'appli. L'image laisse leur emplacement vide (voir § 3).

**Aucun texte dans l'image** : l'application l'écrit elle-même, pour qu'il reste net, lisible en mode sombre et accessible.

## 3. Format et cadrage

- **Image carrée de 2048 × 2048 px**, centre de la boussole au pixel (1024, 1024), nord en haut.
- Format de livraison : **PNG avec fond transparent** autour du cerclage. La boussole doit se poser aussi bien sur le fond crème de l'appli (#FBF6EA) que sur le fond sombre (#1D2427). Fournir aussi un **WebP avec transparence** si possible.
- Poids visé après compression par l'appli : moins de 400 Ko. Je m'occupe de la compression.

| Zone (du centre) | Rayon en px | Contenu attendu |
|---|---|---|
| Centre « un peu de tout » | 0 à 124 | Zone neutre et claire. L'aiguille y est posée par défaut. Un petit motif central (moyeu, étoile) est possible, sans couleur forte. |
| Repère « plutôt » | ≈ 292 | Facultatif : un cercle fin ou une ligne pointillée discrète. |
| Zone des lieux | 0 à 694 | Les points des lieux s'y affichent. Il faut un fond **moyennement clair et calme**, sans détails sombres ni contrastes forts : des points gris foncé de 13 à 20 px doivent y rester visibles. |
| Disque des envies | 0 à 730 | Bord du disque coloré. |
| Cerclage | 730 à 859 | Anneau décoratif : graduations, laiton, corde, bois… Libre. |
| Boutons de l'appli | centres à 895 px sur les 4 axes, 100 px de rayon | **À laisser vides** : l'appli y pose ses boutons blancs. Pas d'élément important sous eux. |
| Marge extérieure | 859 à 1024 | Transparente, en dehors d'une éventuelle ombre douce. |

## 4. Les 8 secteurs et leur sens

Les ambiances sont calculées par secteurs de 45° centrés sur les axes : les limites sont à 22,5°, 67,5°, etc. Le gabarit les montre en traits gris. Chaque secteur correspond à une ambiance de l'appli, avec sa photo dans le bandeau.

| Secteur | Ambiance (texte de l'appli) | Idées de motif |
|---|---|---|
| Nord | Aventure : canyons, sentiers, kayak, plongée | relief, cordée, sac à dos |
| Nord-est | Terre et aventure : cascades, volcan, randonnées | cascade, Soufrière, fougères |
| Est | Terre : patrimoine, distilleries, jardins | moulin, canne, fleurs |
| Sud-est | Terre et farniente : marchés, saveurs, rhumeries | panier de fruits, épices |
| Sud | Farniente : terrasses, balançoires, couchers de soleil | hamac, soleil couchant |
| Sud-ouest | Mer et farniente : plages, lagons, cocotiers | cocotier, sable, lagon |
| Ouest | Mer : îlets, lagons, sorties en bateau | vague, bateau, îlet |
| Nord-ouest | Mer et aventure : plongée, kayak de mer, baleines | baleine, masque, kayak |
| Centre | Un peu de tout | — |

**Couleurs des 4 quartiers**, conservées pour la cohérence avec le reste de l'appli : on peut les nuancer et les aquareller, mais l'ordre doit rester le même.

- Mer et aventure : bleu turquoise (#5FB7C9)
- Terre et aventure : vert (#6FAE5B)
- Terre et farniente : ocre doré (#E0A24A)
- Mer et farniente : corail (#F08A6C)

Les transitions entre quartiers doivent être **douces** (dégradés), puisque l'envie varie de façon continue.

## 5. Style et lisibilité

- Style recommandé : **aquarelle ou gravure ancienne de carte marine**, cohérente avec le fond de carte « Aquarelle » et la typographie manuscrite de l'appli. Une illustration vectorielle plate et colorée reste possible.
- Motifs d'ambiance : **petits, peu contrastés et placés vers l'extérieur du disque** (entre 450 et 700 px du centre), pour ne pas gêner les points des lieux ni l'aiguille.
- Pas de visages reconnaissables, de marques, de logos ni de lieux réels identifiables protégés.
- La rose des vents peut montrer N, E, S, O de façon graphique (pointes), mais **sans lettres** : les titres de l'appli suffisent.
- Lisibilité à vérifier sur un téléphone, avec la boussole affichée à **environ 340 px de large** : les motifs doivent rester reconnaissables à cette taille.
- Accessibilité : la couleur ne doit pas être le seul indice. Les motifs aident à distinguer mer et terre pour les personnes daltoniennes.

## 6. Licence et crédits

- Création originale, ou image générée par IA (crédit « Image générée par IA »), ou ressource sous licence de réutilisation, avec sa licence et son auteur indiqués.
- Aucune image protégée sans licence.
- Le crédit sera affiché dans Pratique › À propos des données.

## 7. Ce que je fais à la réception

1. Je garde l'original dans `photos/originales/`.
2. Je pose l'image comme fond du cadran (réglage `LXDIALBG` déjà prévu dans le code). Je masque alors le cerclage, les graduations, les quartiers et la rose dessinés par l'appli.
3. Je vérifie le calage avec le gabarit, la lisibilité des points et de l'aiguille, ainsi que l'affichage en mode clair, en mode sombre et sur ordinateur.
4. Je mets à jour la spécification et les artéfacts.

## 8. Livrables attendus

- `Boussole_fond.png` : 2048 × 2048 px, fond transparent.
- `Boussole_fond.webp` : facultatif, même cadrage.
- Une ligne de crédits ou de licence.
- Facultatif : une variante pour le mode sombre (cerclage plus sombre), même cadrage.
