# Horaires et suggestions trouvés par recherche web le 19/12/2026.
# d = jours d'ouverture (0=dim … 6=sam) ou None si inconnu ; o/c = ouverture/fermeture en minutes ; e = dernière entrée.
# k : 'c' concordant, 'u' source unique non officielle, 'd' sources divergentes, 'n' non trouvé, 'l' accès libre, 'x' selon prestataire
H = {
 7:  dict(t="Tous les jours 9h–12h30 (jours d'ouverture à confirmer)", o=540, c=750, d=None, k='u', s="recherche web, plusieurs fiches touristiques"),
 8:  dict(t="Du mardi au samedi · visites à 9h30, 10h30, 11h30, 14h30 et 15h30", o=570, c=990, d=[2,3,4,5,6], k='u', s="whichmuseum.com (non officiel) · tél. 0590 98 25 23, réservation conseillée"),
 9:  dict(t="Du lundi au vendredi 9h–16h · visite guidée à 10h30 · fermé le week-end et en septembre", o=540, c=960, d=[1,2,3,4,5], k='u', s="page de la plantation (non officielle) · tél. 05 90 86 33 06"),
 10: dict(t="Sources divergentes : jeudi au samedi 8h–13h, ou lundi au vendredi 8h30–16h et samedi 8h30–13h. Créneau sûr : 8h30–13h", o=510, c=780, d=None, k='d', s="lesilesdeguadeloupe.com et guide-tourisme-france.com · tél. 0590 41 14 07"),
 13: dict(t="Bâtiment principal fermé · exposition au Pavillon de la Ville jusqu'au 31/12/2026, horaires non trouvés", d=None, k='n', s="recherche web"),
 14: dict(t="Du mardi au dimanche 9h–18h · fermé le lundi", o=540, c=1080, d=[0,2,3,4,5,6], k='u', s="whichmuseum.com (non daté) · tél. 0590 25 16 00"),
 15: dict(t="Tous les jours 9h–18h · dernière entrée 16h30", o=540, c=1080, e=990, d=[0,1,2,3,4,5,6], k='c', s="site du jardin, cité par la recherche (Lonely Planet indique 8h–18h et une fermeture du 1er au 15 septembre) · tél. 0590 95 50 50"),
 24: dict(t="9h–18h · dernière entrée 16h30", o=540, c=1080, e=990, d=None, k='c', s="vérifié le 19/12/2026 (fiche existante)"),
 25: dict(t="Entrées de 9h à 16h30", o=540, e=990, d=None, k='c', s="vérifié le 19/12/2026, 2 sources"),
 29: dict(t="Horaires non trouvés : plutôt le matin, à vérifier sur place", d=None, k='n', s="recherche web"),
 30: dict(t="Le vendredi en fin d'après-midi · de 16h ou 17h jusqu'à 20h, 21h ou 22h selon les sources · parking de l'Anse Tabarin", o=1020, c=1200, d=[5], k='d', s="Routard, Air Caraïbes, communiqué de la mairie du Gosier (déc. 2025)"),
 31: dict(t="Du lundi au samedi 6h–14h", o=360, c=840, d=[1,2,3,4,5,6], k='c', s="Routard, Lonely Planet (marché Saint-Antoine)"),
 32: dict(t="Le jeudi à partir de 18h · Espace Valette, près du stade", o=1080, d=[4], k='c', s="Air Caraïbes, forum Routard"),
 60: dict(t="Le soir, environ 19h–22h · jour de fermeture différent selon les sources (jeudi ou dimanche)", o=1140, c=1320, d=None, k='d', s="foodle.pro, lesilesdeguadeloupe.com · tél. 0690 75 50 27"),
 59: dict(t="Horaires non trouvés · tél. 0690 75 34 84 (face à la plage de la Porte d'Enfer)", d=None, k='n', s="aroundus.com (fiche mise à jour en déc. 2025)"),
 65: dict(t="Seul horaire trouvé : dimanche 9h–13h · autres jours non indiqués", d=None, k='u', s="lesilesdeguadeloupe.com · tél. 0590 25 42 20"),
 69: dict(t="Horaires non trouvés · des visiteurs le trouvent souvent fermé · tél. 0590 92 91 88", d=None, k='n', s="guide-tourisme-france.com, avis Wanderlog"),
}
# Note web pour une adresse déjà dans le tableau
WEB = {60: [dict(v=4.4, n=394, s="Wanderlog", u="https://wanderlog.com/list/geoCategory/205683")]}

SUG = [
 dict(id=101, nom="Pointe de la Grande Vigie", cat="insolite", ile="Grande-Terre", lieu="Anse-Bertrand", lat=16.51421, lon=-61.46453, gc="p",
      src="Overture Maps, cap « Pointe de la Grande Vigie »", tarif="Gratuit", duree="1h", diff="Facile",
      pres="Pointe la plus au nord de la Guadeloupe : falaises au-dessus de l'océan et points de vue. Parking au bout de la route, à environ 6 km du bourg.",
      h=dict(t="Accès libre (site naturel)", k='l', d=None),
      r=[dict(v=4.5, n=15, s="Petit Futé", u="https://www.petitfute.com/v36573-anse-bertrand-97121/"), dict(v=4.7, n=1000, s="Airial (≈ 1 000 avis)", u="https://airial.travel/attractions/guadeloupe/anse-bertrand/pointe-de-la-grande-vigie-eFieIlpy")]),
 dict(id=102, nom="Lagon de la Porte d'Enfer", cat="plage", ile="Grande-Terre", lieu="Anse-Bertrand", lat=16.48989, lon=-61.43947, gc="v",
      src="Overture Maps, « Lagon de la Porte D'Enfer »", tarif="Gratuit", duree="2h", diff="",
      pres="Lagon abrité entre deux falaises, point de départ de la trace des falaises. Un avis récent signale des déchets et un parking peu entretenu.",
      h=dict(t="Accès libre (site naturel)", k='l', d=None),
      r=[dict(v=4.4, n=236, s="Airial", u="https://airial.travel/attractions/guadeloupe/porte-denfer-anse-bertrand-h_zTC3HJ")]),
 dict(id=103, nom="Cimetière de Morne-à-l'Eau", cat="histoire", ile="Grande-Terre", lieu="Morne-à-l'Eau", lat=16.32962, lon=-61.46042, gc="v",
      src="Overture Maps, « Cimetiere de Morne-A-l'Eau »", tarif="Gratuit", duree="30 min", diff="",
      pres="Tombes en damier noir et blanc, classé monument historique en 2015. À quelques minutes du port de Vieux-Bourg, d'où part Bel'Mangrov (jour 3).",
      h=dict(t="Horaires non trouvés", k='n', d=None),
      r=[dict(v=4.6, n=62, s="Airial", u="https://airial.travel/attractions/guadeloupe/morne-à-leau/morne-à-leau-cemetery-PoooOoug")]),
 dict(id=104, nom="Écomusée de l'Habitation Murat", cat="culture", ile="Marie-Galante", lieu="Grand-Bourg", lat=15.87908, lon=-61.29976, gc="v",
      src="Overture Maps, « Habitation murat »", tarif="Gratuit", duree="1h30", diff="",
      pres="Ancienne habitation sucrière avec moulin, jardin médicinal et musée de Marie-Galante. Comptez 1 h à 1 h 30.",
      h=dict(t="Sources divergentes : lundi au vendredi 9h–17h30, samedi et dimanche 9h–13h (Lonely Planet), ou 9h–12h30 et 14h30–17h en semaine (Routard) · fermé les jours fériés", o=540, c=780, d=None, k='d', s="Lonely Planet, Routard · tél. 05 90 97 48 68"),
      r=[dict(v=4.6, n=67, s="Pixidia", u="https://pixidia.com/exp-act/ecomusee-murat/")]),
 dict(id=105, nom="Aquarium de la Guadeloupe", cat="culture", ile="Grande-Terre", lieu="Le Gosier", lat=16.22066, lon=-61.52302, gc="v",
      src="Overture Maps, « Aquarium of Guadeloupe »", tarif="", duree="1h", diff="",
      pres="Petit aquarium de la marina de Bas-du-Fort : bonne option par temps de pluie ou avec des enfants. Avis partagés sur le rapport taille/prix, explications surtout en français.",
      h=dict(t="Tous les jours 9h–18h30 (19h pendant les vacances), ou 9h–19h selon une autre source", o=540, c=1110, d=[0,1,2,3,4,5,6], k='d', s="whichmuseum.com, arrivalguides · tél. 0590 90 92 38"),
      r=[dict(v=3.9, n=2564, s="Airial", u="https://airial.travel/attractions/guadeloupe/gosier-guadeloupe/aquarium-of-guadeloupe-uezhxYIG")]),
 dict(id=106, nom="Distillerie Damoiseau", cat="culture", ile="Grande-Terre", lieu="Le Moule", lat=16.32196, lon=-61.37491, gc="v",
      src="Overture Maps, « Distillerie Damoiseau »", tarif="Gratuit", duree="1h", diff="",
      pres="Visite libre et gratuite avec panneaux explicatifs, boutique et dégustation à la Cabane à Rhum. Avis partagés sur l'accueil.",
      h=dict(t="Du lundi au samedi · distillerie 7h–14h30 · boutique 8h–17h30 (ou 18h) · fermé le dimanche et les jours fériés", o=420, c=870, d=[1,2,3,4,5,6], k='c', s="Lonely Planet, Mapstr, Tropicalement Votre · tél. 0590 23 55 55"),
      r=[dict(v=3.8, n=644, s="Airial", u="https://airial.travel/attractions/guadeloupe/le-moule/damoiseau-distillery-le-moule-wJ3OygAz")]),
 dict(id=107, nom="Musée du Rhum (distillerie Reimonenq)", cat="culture", ile="Basse-Terre", lieu="Sainte-Rose", lat=16.31546, lon=-61.68883, gc="v",
      src="Overture Maps, « Distillerie Reimonenq »", tarif="6 € adulte · 4 € enfant", duree="1h30", diff="",
      pres="Histoire du rhum, maquettes de bateaux et collection de plus de 5 000 insectes, dégustation en fin de visite.",
      h=dict(t="Du lundi au samedi 9h–17h", o=540, c=1020, d=[1,2,3,4,5,6], k='c', s="Lonely Planet, bouger-voyager.com"),
      r=[]),
 dict(id=108, nom="Plage de Bois Jolan", cat="plage", ile="Grande-Terre", lieu="Sainte-Anne", lat=16.23733, lon=-61.3491, gc="v",
      src="Overture Maps, plage « Plage de Bois Jolan »", tarif="Gratuit", duree="2-3h", diff="",
      pres="Longue plage ombragée à l'eau très peu profonde, idéale avec de jeunes enfants. Pas de toilettes, sargasses possibles selon les jours.",
      h=dict(t="Accès libre (site naturel)", k='l', d=None),
      r=[]),
 dict(id=109, nom="Domaine de Séverin", cat="culture", ile="Basse-Terre", lieu="Sainte-Rose", lat=16.26725, lon=-61.68399, gc="v",
      src="Overture Maps, « Le Domaine de Séverin »", tarif="", duree="1h30", diff="",
      pres="Distillerie de rhum agricole avec visite libre ou en petit train (environ 45 min) et restaurant sur place.",
      h=dict(t="Fermé le dimanche selon une source de 2015 · horaires à confirmer", d=[1,2,3,4,5,6], k='u', s="france.fr (2015), minube"),
      r=[]),
]
NOTES_NONE = {107: "Trip.com affiche des chiffres contradictoires, aucune moyenne retenue.", 108: "Trip.com compte environ 1 600 avis, mais la moyenne n'était pas lisible.", 109: "Aucune note trouvée."}

# La Désirade : top 4 des lieux les mieux notés (moyenne des notes web, au moins 5 avis au total), relevé du 19/12/2026
SUG += [
 {"id": 110, "nom": "Jardin botanique du Désert", "cat": "culture", "ile": "La Désirade", "lieu": "Beauséjour", "lat": 16.30733, "lon": -61.06548, "gc": "p", "src": "Overture Maps, « Jardin Botanique du Désert » (deux entrées, la plus précise retenue)", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "1h à 2h", "diff": "",
  "pres": "Jardin de cactus et de plantes grasses : plus de 800 variétés sur environ 7 000 m², selon un article de Ouest-France (2025). Les visiteurs saluent la collection, la vue et l'accueil du guide.",
  "h": {"t": "9h–14h tous les jours selon Tripadvisor [À VÉRIFIER] · un visiteur a trouvé porte close : appeler avant de traverser", "o": 540, "c": 840, "d": [0, 1, 2, 3, 4, 5, 6], "k": "u", "s": "Tripadvisor (horaires non confirmés par le jardin)"},
  "r": [{"v": 4.9, "n": 119, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Attraction_Review-g3838829-d15681060-Reviews-Jardin_Botanique_du_Desert-La_Desirade_Guadeloupe.html"}]},
 {"id": 111, "nom": "Plage du Souffleur", "cat": "plage", "ile": "La Désirade", "lieu": "Le Souffleur", "lat": 16.31716, "lon": -61.03786, "gc": "a", "src": "Hameau du Souffleur (Overture Maps) : la plage elle-même n'a pas été trouvée dans les bases", "tarif": "Gratuit", "duree": "2-3h", "diff": "",
  "pres": "Plage de la côte sud, au hameau du Souffleur. Les avis parlent d'ombre, d'un parking, d'une mer calme adaptée aux enfants ; certains signalent des algues ou une eau un peu trouble selon les jours.",
  "h": {"t": "Accès libre (site naturel)", "k": "l", "d": None},
  "r": [{"v": 4.8, "n": 18, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Attraction_Review-g3838829-d21361704-Reviews-Plage_du_Souffleur-La_Desirade_Guadeloupe.html"}]},
 {"id": 112, "nom": "Chapelle Notre-Dame du Calvaire", "cat": "rando", "ile": "La Désirade", "lieu": "Beauséjour", "lat": 16.31306, "lon": -61.06084, "gc": "a", "src": "Position de la Grande Montagne (Overture Maps) : la chapelle n'a pas été trouvée dans les bases", "tarif": "Gratuit", "duree": "2h", "diff": "Modérée",
  "pres": "Chapelle de 1905 au-dessus de Beauséjour, atteinte par une montée raide d'environ 1 h à pied (Michelin, Lonely Planet). Le point de vue sur l'île et la mer récompense l'effort. Pèlerinage le Vendredi saint.",
  "h": {"t": "Accès libre (site en plein air)", "k": "l", "d": None},
  "r": [{"v": 4.5, "n": 8, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Tourism-g3838829-La_Desirade_Guadeloupe-Vacations.html"}, {"v": 3.5, "n": 2, "s": "Petit Futé", "u": "https://www.petitfute.com/d273-ile-de-la-desirade/c1173-visites-points-d-interet/c937-monuments"}]},
 {"id": 113, "nom": "Plage à Fifi", "cat": "plage", "ile": "La Désirade", "lieu": "Beauséjour", "lat": 16.30328, "lon": -61.07044, "gc": "v", "src": "Overture Maps, « Plage à Fifi, La Désirade »", "tarif": "Gratuit", "duree": "2h", "diff": "",
  "pres": "Plage de sable blanc bordée de cocotiers, à environ 200 m du port de Beauséjour (Petit Futé) : pratique en arrivant du bateau. Avis partagés : eau claire et plage calme pour certains, algues pour d'autres.",
  "h": {"t": "Accès libre (site naturel)", "k": "l", "d": None},
  "r": [{"v": 3.9, "n": 25, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Attraction_Review-g3838829-d3838838-Reviews-Fifi_Beach-La_Desirade_Guadeloupe.html"}, {"v": 4.0, "n": 2, "s": "Petit Futé", "u": "https://www.petitfute.com/v36584-la-desirade-97127/"}]},
]

# Petite-Terre : 2 sorties retenues parmi le top 4 des mieux notées, pour leur complémentarité avec celle de Marc (note Tripadvisor de la compagnie, toutes sorties confondues ; à égalité, le plus d'avis), relevé du 19/12/2026
_PT_H = {"t": "Départ le matin depuis la marina de Saint-François · horaire donné à la réservation [À VÉRIFIER]", "k": "x", "d": None}
_PT = dict(cat="nautique", ile="Grande-Terre", lieu="Saint-François (marina)", lat=16.25286, lon=-61.2682, gc="a",
           src="Marina de Saint-François (point de départ habituel ; ponton exact [À VÉRIFIER])", duree="1 journée", diff="", resa=3, na=1,
           just="Retenue parmi les 4 sorties vers Petite-Terre les mieux notées sur le web (note de la compagnie sur Tripadvisor, toutes sorties confondues, relevé du 19/12/2026), pour compléter l'excursion proposée par Marc.")
SUG += [
 dict(_PT, id=114, nom="Petite-Terre avec Seaspirit Excursions", tarif="Tarif non trouvé [À VÉRIFIER]",
  pres="Son atout : selon un avis, la journée inclut aussi une escale à La Désirade [À VÉRIFIER], ce qui permet de voir les deux îles sans y consacrer deux journées. Les avis saluent le skipper, les tortues et les jeunes requins-citrons ; un voyageur a trouvé l'escale à La Désirade moins marquante. Programme exact [À VÉRIFIER].",
  h=_PT_H, r=[{"v": 4.9, "n": 200, "s": "Tripadvisor (environ 200 avis)", "u": "https://www.tripadvisor.com/Attraction_Review-g147304-d17885772-Reviews-Seaspirit_Excursions-Saint_Francois_Grande_Terre_Island_Guadeloupe.html"}]),
 dict(_PT, id=115, nom="Petite-Terre avec Paradoxe Croisières", tarif="Tarif non trouvé [À VÉRIFIER]",
  pres="Son atout : le confort d'un grand catamaran, déjeuner local à bord, et la compagnie la plus commentée (1 340 avis). Les avis saluent l'équipage, les guides et le déjeuner local ; un avis de 2017 trouvait le bateau un peu daté.",
  h=_PT_H, r=[{"v": 4.8, "n": 1340, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Attraction_Review-g147304-d2535234-Reviews-Paradoxe_Croisieres_Day_Cruises-Saint_Francois_Grande_Terre_Island_Guadeloupe.html"}]),
]
