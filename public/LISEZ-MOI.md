# Gwada, carnet de route : version installable et hors ligne

Ce dossier contient l'application complète. Mis en ligne à une adresse **https**, il s'installe comme une application sur iPhone et Android et fonctionne ensuite sans réseau.

## 1. Mettre le dossier en ligne (une seule fois)

Le téléphone exige une adresse https. Deux solutions gratuites :

**Netlify Drop (le plus simple, sans compte au départ)**
1. Décompressez le zip sur un ordinateur.
2. Ouvrez app.netlify.com/drop dans un navigateur.
3. Glissez le dossier `guadeloupe-pwa` entier dans la page.
4. Netlify affiche une adresse du type `https://nom-au-hasard.netlify.app`. Créez un compte gratuit si vous voulez garder le site plus d'une heure et choisir un nom.

**GitHub Pages**
1. Créez un dépôt, déposez-y le contenu du dossier (index.html à la racine).
2. Settings → Pages → Branch `main`, dossier `/ (root)`.
3. L'adresse est `https://votre-compte.github.io/nom-du-depot/`.

Ouvrir `index.html` directement depuis le disque fonctionne pour consulter l'application, mais ni l'installation ni le mode hors ligne ne sont disponibles dans ce cas.

## 2. Installer sur le téléphone

**iPhone (Safari obligatoire)** : ouvrez l'adresse → bouton Partager → « Sur l'écran d'accueil » → Ajouter.

**Android (Chrome)** : ouvrez l'adresse → onglet Pratique → « Installer sur mon téléphone », ou menu ⋮ → « Installer l'application ».

## 3. Avant de partir : préparer le hors-ligne

- Ouvrez l'application une fois avec du réseau : tout est alors enregistré sur le téléphone (textes, fiches, illustrations, carte simplifiée, polices).
- La **carte détaillée OpenStreetMap** n'enregistre que les zones que vous avez affichées. Avant le départ, parcourez en Wi-Fi les secteurs utiles (Sainte-Anne, Deshaies, Les Saintes…) à plusieurs niveaux de zoom. Le téléchargement massif de tuiles est interdit par OpenStreetMap, l'application ne le fait donc pas. Au-delà de 2 500 tuiles, les plus anciennes sont effacées.
- La **carte simplifiée** fonctionne toujours, même sans jamais avoir eu de réseau.
- « Me localiser » utilise le GPS du téléphone et marche sans réseau, mais le fond de carte détaillé n'apparaît que sur les zones déjà vues.

## 4. Logement du jour et activités faites

- Onglet Programme → « Indiquer mon logement » : choisissez la commune ou le quartier, votre position GPS, ou collez des coordonnées. Le programme part du logement et y revient.
- Le nombre de jours se choisit au démarrage (15 par défaut) et se modifie dans Pratique. Le bouton « Répartition » (onglet Programme) choisit comment étaler les activités : équilibré, plus au début, plus à la fin, début et fin chargés, ou milieu chargé ; le jour d’arrivée et le jour du départ restent légers. Indiquez un nouveau logement le jour où vous changez d'hébergement : ce jour et les suivants sont recalculés pour limiter la route. « Ce jour seulement » sert aux excursions (Les Saintes, Marie-Galante). Le bouton « Annuler » rétablit le programme précédent.
- « Marquer fait » sur une étape ou dans une fiche : l'activité apparaît comme déjà réalisée et disparaît des jours suivants.

## 5. Vos données

Favoris, programme jour par jour, logements, activités faites, valise, préférences et adresses validées sont enregistrés **uniquement sur le téléphone** (stockage local du navigateur). Rien n'est envoyé ailleurs. Désinstaller l'application ou vider les données du navigateur les efface. Pour partager un programme, utilisez « Copier tout mon programme » ou les fichiers GPX.

## 6. Mettre à jour

Remplacez les fichiers sur l'hébergeur (Netlify : glissez à nouveau le dossier dans l'onglet Deploys). Le fichier `sw.js` porte un numéro de version calculé à partir du contenu. À la prochaine ouverture avec réseau, le téléphone télécharge la nouvelle version et affiche « Nouvelle version prête ». Si vous modifiez des fichiers à la main, changez aussi la ligne `const VERSION` de `sw.js`, sinon les téléphones gardent l'ancienne version.

## 7. À savoir

- **Les images sont générées par IA** pour illustrer les lieux, sauf les photos de La Désirade et de Petite-Terre, transmises par l'utilisateur. Chaque fiche affiche une étiquette qui le précise. Les liens photos de certaines fiches ouvrent de vraies photos sur Wikimedia Commons (réseau nécessaire).
- Horaires, téléphones, sites et notes marqués **[À VÉRIFIER]** n'ont pas été confirmés. Vérifiez-les avant de vous déplacer.
- Les liens externes (sites, itinéraires Google Maps) demandent du réseau.

## Contenu et licences

| Élément | Origine | Licence |
|---|---|---|
| Adresses et textes | Tableau de l’auteur, enrichi | Usage privé |
| Images `img/` (générées par IA) et icônes `icons/` | Fournies par l'utilisateur ou créées pour l'application | Usage pour ce projet |
| Photos de La Désirade et de Petite-Terre (`img/110` à `img/115`, `img/pt_*`, `img/h/des.jpg`) | Transmises par l'utilisateur | Droits non vérifiés : à confirmer avant toute diffusion publique |
| Leaflet 1.9.4 (`vendor/leaflet`) | leafletjs.com | BSD-2 (voir LICENSE) |
| Polices Inter et Outfit (`fonts/`) | Google Fonts | SIL Open Font License 1.1 |
| Fond de carte détaillé | © contributeurs OpenStreetMap | ODbL, attribution affichée |
| Coordonnées complémentaires | Overture Maps | Données ouvertes (CDLA / ODbL) |
