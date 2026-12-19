# Gwada, carnet de route

Application mobile pour préparer et vivre un voyage en Guadeloupe. Elle part du tableau « Proposition de choses à faire en Guadeloupe » (version du 22/09/2024).

Elle comprend un accueil magazine, un profil, une carte, un programme jour par jour modifiable, des fiches de lieux et un onglet Pratique. On y trouve aussi le mode pluie, les horaires, les notes web et les favoris. Elle couvre Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante, La Désirade, ainsi que les îlets et réserves marines (Grand Cul-de-Sac marin, Petite-Terre).

## Contenu du dépôt

| Dossier | Rôle |
|---|---|
| `app/` | La page web de l'application (`index.html`) et ses images (`img/`, `img/t/` vignettes, `img/h/` grands formats). C'est elle qui est servie dans l'artefact Claude. |
| `public/` | Version publique installable, prête à mettre en ligne (GitHub Pages, Netlify…). Le prénom de l'auteur du tableau y est remplacé par « l'auteur ». |
| `pwa/` | Fichiers fixes de la version installable : polices, icônes, Leaflet, mode d'emploi `LISEZ-MOI.md`. |
| `src/` | Sources de construction : données (horaires, notes web, adresses ajoutées), scripts de patch, code JavaScript ajouté, liste des images. |
| `src/origine/` | Scripts et données de la première phase (lecture du tableau, géocodage, rendu initial). Ils gardent les chemins de la session d'origine et ne sont pas utilisés par `build.sh`. |
| `spec/` | Spécification et feuille de route de l'application. |
| `tests/` | Tests de bout en bout (Playwright). |
| `docs/` | Prompts des images à générer. |

## Reconstruire

Python 3 et Node.js avec Playwright sont nécessaires.

```bash
./build.sh
```

Cette commande reconstruit `app/index.html` à partir de `src/index.before_hours.html` et des scripts de `src/`.

```bash
./build.sh pwa
```

En plus, cette commande construit la version installable dans `build/pwa` et la version publique dans `public/`.

```bash
./build.sh zip
```

En plus, cette commande produit `guadeloupe-pwa.zip`.

Lancer les tests :

```bash
cd tests && for t in base_test base_t2 nbj_test rep_test coh_test; do node $t.js | tail -1; done
```

## Mettre en ligne (GitHub Pages)

La branche `gh-pages` contient uniquement le dossier `public/`. Après une modification :

```bash
./build.sh pwa
```

```bash
git add -A && git commit -m "…" && git push
```

```bash
./deploy.sh
```

Réglage à faire une seule fois sur GitHub : Settings → Pages → Source « Deploy from a branch », branche `gh-pages`, dossier `/ (root)`. Le dépôt doit être public, ou bien le compte doit avoir un abonnement payant.

## À savoir

- Les informations non confirmées (horaires, tarifs, téléphones, coordonnées) sont marquées **[À VÉRIFIER]** dans l'application.
- Images : la plupart sont générées par IA. Les photos de La Désirade et de Petite-Terre ont été fournies par le propriétaire du projet, et leurs droits n'ont pas été vérifiés.
- Les données de chaque utilisateur (programme, favoris, profil) restent dans le stockage local du téléphone.
