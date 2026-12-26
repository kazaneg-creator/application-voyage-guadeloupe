# Domaine de Séverin (id 109) — retiré de l'application le 26/12/2026

Demande de l'utilisateur : le lieu est fermé. Il était déjà signalé « fermé définitivement » par Wanderlog (annuaire non officiel, relevé le 23/12/2026).
Photo d'origine conservée : `photos/originales/adresses-101-109/109.jpg`.

Pour le remettre : recopier la fiche dans `src/hours_data.py` (liste SUG), la ligne de contact dans `src/contacts.py`, l'image dans `src/img.json`
(tailles à refaire avec `src/photos.py`), et enlever 109 de `FERMES` dans `src/fermes.js`.

```python
# src/hours_data.py
 dict(id=109, nom="Domaine de Séverin", cat="culture", ile="Basse-Terre", lieu="Sainte-Rose", lat=16.26725, lon=-61.68399, gc="v",
      src="Overture Maps, « Le Domaine de Séverin »", tarif="", duree="1h30", diff="",
      pres="Distillerie de rhum agricole avec visite libre ou en petit train (environ 45 min) et restaurant sur place.",
      h=dict(t="Fermé le dimanche selon une source de 2015 · horaires à confirmer", d=[1,2,3,4,5,6], k='u', s="france.fr (2015), minube"),
      r=[]),

# src/contacts.py
 109: dict(tel=['+590 690 99 43 71'], web='http://www.oseverin.com/', k='o', n="numéro et site du restaurant O' Séverin, sur le domaine"),
```

```json
{"109": [["img/109.jpg", "Image générée par IA : Roue à aubes au bord d'un canal dans un jardin tropical", "Image générée par IA", "img/t/109.jpg"]]}
```
