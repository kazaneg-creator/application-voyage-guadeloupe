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
]
NOTES_NONE = {107: "Trip.com affiche des chiffres contradictoires, aucune moyenne retenue.", 108: "Trip.com compte environ 1 600 avis, mais la moyenne n'était pas lisible."}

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

# Marie-Galante : 6 adresses complémentaires (demande du 20/12/2026). Notes relevées par recherche web le 20/12/2026 ;
# les pages sources n'ont pas pu être ouvertes depuis la session, d'où les mentions [À VÉRIFIER].
_MGJ = "Retenue pour mettre en valeur Marie-Galante (relevé du 20/12/2026). Elle fait partie du programme type de 2 jours proposé quand ton logement est sur l'île."
SUG += [
 {"id": 116, "nom": "Chez Jeannette (bokits)", "cat": "resto", "ile": "Marie-Galante", "lieu": "Saint-Louis (section Fleurimont)", "lat": 15.96803, "lon": -61.24177, "gc": "a",
  "src": "Centre de la section Fleurimont (Overture Maps) : section confirmée par l'utilisateur ; le restaurant lui-même n'a pas été trouvé dans les bases, emplacement exact dans la section [À VÉRIFIER]", "tarif": "Prix non trouvés [À VÉRIFIER]", "duree": "1h", "diff": "", "just": _MGJ,
  "pres": "Le bokit emblématique de Marie-Galante, entre Saint-Louis et Capesterre : bokits maison mangés dans le jardin, ambiance familiale. Des clients citent aussi le flan coco.",
  "h": {"t": "Fermeture vers 20h selon un annuaire [À VÉRIFIER] · jours d'ouverture non trouvés : appeler ou passer la veille", "c": 1200, "d": None, "k": "u", "s": "annuaires en ligne (kwafaire.fr, lefrenchguide.com), non officiels"},
  "r": [{"v": 4.6, "n": 73, "s": "Le French Guide (annuaire)", "u": "https://www.lefrenchguide.com/restaurants/st-louis-97134"}]},
 {"id": 117, "nom": "O'Vivier", "cat": "resto", "ile": "Marie-Galante", "lieu": "Grand-Bourg (route de Beaufils)", "lat": 15.87382, "lon": -61.28378, "gc": "v",
  "src": "Overture Maps, « O' Vivier », route de Beaufils", "tarif": "Environ 24 par personne selon une fiche, devise non précisée [À VÉRIFIER]", "duree": "1h30", "diff": "", "just": _MGJ,
  "pres": "Poissons et fruits de mer servis au bord d'une piscine, à la sortie de Grand-Bourg. Carte qui change selon la pêche du jour d'après les avis ; service parfois lent, ne pas être pressé. Distingué par Gault & Millau en 2020 selon Foodle [À VÉRIFIER].",
  "h": {"t": "Midi et soir selon une fiche · horaires et jour de fermeture non trouvés [À VÉRIFIER]", "d": None, "k": "n", "s": "lesilesdeguadeloupe.com, foodle.pro (sans horaires)"},
  "r": [{"v": 4.5, "n": 263, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Restaurants-g1393494-Grand_Bourg_Marie_Galante_Guadeloupe.html"},
        {"v": 4.6, "n": 472, "s": "Google (cité par Wanderlog)", "u": "https://wanderlog.com/place/details/2805342/o-vivier"}]},
 {"id": 118, "nom": "Distillerie Bielle", "cat": "culture", "ile": "Marie-Galante", "lieu": "Grand-Bourg (section Bielle)", "lat": 15.91781, "lon": -61.26627, "gc": "v",
  "src": "Overture Maps, « Rhumerie Bielle » (deux entrées concordantes)", "tarif": "Visite libre gratuite · visite guidée 45 min : 15 € · visite guidée et dégustation privée : 30 € (site officiel)", "duree": "1h", "diff": "", "just": _MGJ,
  "pres": "Distillerie de rhum agricole au milieu des cannes : visite libre de la distillerie, boutique et dégustation. Les visites guidées se réservent sur le site de la maison. Avec modération, et pas de dégustation pour le conducteur.",
  "h": {"t": "Boutique et dégustation du lundi au samedi 9h30–13h, dimanche et jours fériés 10h–12h · fermé le 1er janvier, le 1er mai, le lundi de Pâques et le 25 décembre", "o": 570, "c": 780, "d": [0, 1, 2, 3, 4, 5, 6], "w": {"0": [600, 720]}, "k": "c", "s": "site officiel rhumbielle.com (page Expérience Bielle)"},
  "r": [{"v": 4.4, "n": 381, "s": "Google (cité par Pixidia, page mise à jour le 05/11/2026)", "u": "https://pixidia.com/exp-act/distillerie-bielle/"}]},
 {"id": 119, "nom": "Gueule Grand Gouffre", "cat": "rando", "ile": "Marie-Galante", "lieu": "Saint-Louis (côte nord)", "lat": 16.00244, "lon": -61.26696, "gc": "v",
  "src": "Overture Maps (OpenStreetMap), « Gueule Grand Gouffre »", "tarif": "Gratuit", "duree": "45 min", "diff": "Facile", "just": _MGJ,
  "pres": "Gouffre d'une cinquantaine de mètres né de l'effondrement d'une grotte marine : la mer s'y engouffre sous une arche, au pied de falaises sauvages. Baignade formellement interdite (courants, vagues) et ne pas franchir les barrières. Arrêt fréquent des circuits touristiques.",
  "h": {"t": "Accès libre (site naturel) · de préférence de jour", "k": "l", "d": None},
  "r": []},
 {"id": 120, "nom": "Habitation Roussel-Trianon", "cat": "histoire", "ile": "Marie-Galante", "lieu": "Grand-Bourg (Roussel)", "lat": 15.89884, "lon": -61.32204, "gc": "v",
  "src": "Overture Maps, « Habitation Roussel - Trianon »", "tarif": "Gratuit", "duree": "1h", "diff": "Facile", "just": _MGJ,
  "pres": "Ruines d'une habitation sucrière fondée au XVIIe siècle : moulin à vent, cheminée et écuries classés monuments historiques. Panneaux sur la traite à l'entrée. Site peu aménagé : chaussures fermées, et vigilance avec les jeunes enfants.",
  "h": {"t": "Accès libre selon plusieurs guides [À VÉRIFIER]", "k": "l", "d": None},
  "r": [{"v": 4.2, "n": 40, "s": "Tripadvisor", "u": "https://www.tripadvisor.com/Attraction_Review-g1393494-d12817448-Reviews-Habitation_Roussel_Trianon-Grand_Bourg_Marie_Galante_Guadeloupe.html"}]},
 {"id": 121, "nom": "Balade en charrette à bœufs", "cat": "insolite", "ile": "Marie-Galante", "lieu": "Grand-Bourg (limite de Capesterre)", "lat": 15.91954, "lon": -61.2541, "gc": "p",
  "src": "Overture Maps, « Jean Claude Jovial Boeufs Tirants » (entrée peu sûre)", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "2h", "diff": "Facile", "resa": 2, "just": _MGJ,
  "pres": "Promenade dans une charrette en bois tirée par deux bœufs, avec Jean-Claude Jovial : une tradition vivante de l'île (courses de bœufs tirants, carnaval des charrettes à Saint-Louis). Réserver par téléphone ; coordonnées et circuits sur la fiche de l'office de tourisme des îles de Guadeloupe [À VÉRIFIER].",
  "h": {"t": "Le week-end 9h–17h selon la fiche de l'office de tourisme [À VÉRIFIER] · sur réservation", "o": 540, "c": 1020, "d": [0, 6], "k": "u", "s": "lesilesdeguadeloupe.com (fiche « Bœufs tirants »)"},
  "r": []},
]
NOTES_NONE.update({119: "Aucune note comparable trouvée : Trip.com affiche 2,1 sans échelle ni nombre d'avis.", 121: "Aucune note ni avis trouvés en ligne."})

# Aventure : 8 activités validées par l'utilisateur le 20/12/2026 pour la boussole d'envies (axe aventure).
# Chiffres relevés par recherche web le 20/12/2026 ; les pages sources n'ont pas pu être ouvertes depuis la session.
_AVJ = "Retenue pour l'aventure (validée le 20/12/2026) : note web bien notée ou fiche d'une source sérieuse (Parc national, office de tourisme)."
_RESA = {"t": "Sur réservation · horaire de rendez-vous donné par le prestataire [À VÉRIFIER]", "k": "x", "d": None}
_LIBRE = {"t": "Accès libre (sentier) · partir tôt, de jour", "k": "l", "d": None}
SUG += [
 {"id": 122, "nom": "Canyoning de la Ravine Chaude", "cat": "rando", "ile": "Basse-Terre", "lieu": "Gourbeyre (rendez-vous au parking des Bassins Bleus)", "lat": 16.01808, "lon": -61.66607, "gc": "p",
  "src": "Point des Bassins Bleus déjà dans l'application : rendez-vous à leur parking selon CheckYeti et Funbooker, alors que Manawa parle d'un départ de Saint-Claude [À VÉRIFIER à la réservation]", "tarif": "À partir de 65 € par personne selon Manawa et Funbooker [À VÉRIFIER]", "duree": "5h", "diff": "Modéré", "resa": 3, "just": _AVJ,
  "pres": "Descente guidée d'un canyon de Basse-Terre avec Vert Intense : cinq rappels (le plus haut d'environ 15 m), deux sauts et un toboggan naturel selon Manawa. Dès 12 ans, il faut savoir nager. Débit plus faible que les autres canyons, donc praticable toute l'année selon le prestataire. À ne pas confondre avec les bains de Ravine Chaude, au Lamentin.",
  "h": _RESA,
  "r": [{"v": 4.9, "n": 52, "s": "Manawa", "u": "https://www.manawa.com/fr-FR/activite/guadeloupe/la-soufriere/canyoning/canyon-de-ravine-chaude-en-guadeloupe/3364/"},
        {"v": 5.0, "n": 26, "s": "CheckYeti", "u": "https://www.checkyeti.com/fr/d/1008/7142"}]},
 {"id": 123, "nom": "Canyon de Vauchelet", "cat": "rando", "ile": "Basse-Terre", "lieu": "Saint-Claude (cascade Vauchelet)", "lat": 16.0332, "lon": -61.68735, "gc": "p",
  "src": "Overture Maps, « Cascade Vauchelet » : le point marque le site, le rendez-vous dépend du prestataire [À VÉRIFIER]", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "5h", "diff": "Difficile", "resa": 3, "just": _AVJ,
  "pres": "Canyon technique, pour un public qui connaît déjà le canyoning selon Manawa : environ 5 h, dont 3 h 30 d'effort. Âge minimum 16 ans chez un prestataire (14 ans si sportif et habitué à l'escalade), 14 ans chez un autre ; savoir nager. Des avis signalent une marche de retour exigeante. Plusieurs prestataires le proposent : comparer niveau requis et point de rendez-vous.",
  "h": _RESA, "r": []},
 {"id": 124, "nom": "Trace Merwart", "cat": "rando", "ile": "Basse-Terre", "lieu": "Petit-Bourg (départ : allée Merwart, Vernou)", "lat": 16.1704, "lon": -61.6611, "gc": "p",
  "src": "Overture Maps, adresses de l'allée Merwart à Vernou : départ du sentier selon la fiche Rando Guadeloupe (Parc national) citée dans la banque de photos de l'utilisateur ; point exact au bout de l'allée [À VÉRIFIER]", "tarif": "Gratuit", "duree": "1 journée", "diff": "Difficile", "just": _AVJ,
  "pres": "Montée au cœur du Parc national depuis Vernou : 6,6 km et 753 m de dénivelé positif jusqu'à la jonction avec la trace des Alizés. Rando Guadeloupe prévoit 3 h 30 pour cet aller simple, classé « difficile » : prévoir le retour (même chemin, donc la journée) ou une seconde voiture. Pour randonneurs entraînés : chaussures de marche, eau, départ tôt. Vérifier l'ouverture du sentier avant de partir.",
  "h": _LIBRE, "r": []},
 {"id": 125, "nom": "Rando littorale de l'Anse Laborde à la Porte d'Enfer", "cat": "rando", "ile": "Grande-Terre", "lieu": "Anse-Bertrand (départ : Anse Laborde)", "lat": 16.48377, "lon": -61.50187, "gc": "v",
  "src": "Overture Maps, plage « Anse Laborde » (départ) ; itinéraire sur la fiche du Parc national (Boucle du Nord Grande-Terre, étape 2)", "tarif": "Gratuit", "duree": "5h", "diff": "Facile", "just": _AVJ,
  "pres": "Le littoral sauvage du nord de la Grande-Terre à pied, en passant par les falaises de la Pointe de la Grande Vigie : 12,8 km, environ 5 h, 273 m de dénivelé positif, balisage jaune. Classée facile par le Parc national, mais longue. Aller simple : prévoir une seconde voiture ou un retour organisé, et emporter de l'eau.",
  "h": _LIBRE, "r": []},
 {"id": 126, "nom": "Kayak de mer vers les îlets de Vieux-Bourg", "cat": "nautique", "ile": "Grande-Terre", "lieu": "Morne-à-l'Eau (port de Vieux-Bourg)", "lat": 16.34268, "lon": -61.51088, "gc": "v",
  "src": "Overture Maps, « Ti Evasion Kayak », port de Vieux-Bourg", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "1/2 journée", "diff": "", "resa": 2, "just": _AVJ,
  "pres": "Sortie guidée en kayak de mer avec Ti Évasion, dans le Grand Cul-de-Sac marin, vers les îlets Jacques, Rat et Macou. Une demi-journée au départ de Vieux-Bourg. C'est le pendant guidé, côté Grande-Terre, du kayak dans la mangrove de Sainte-Rose.",
  "h": _RESA,
  "r": [{"v": 4.9, "n": 144, "s": "Manawa", "u": "https://www.manawa.com/fr-FR/view-activity/10682"},
        {"v": 4.9, "n": 43, "s": "CheckYeti", "u": "https://www.checkyeti.com/fr/d/4237/30265"}]},
 {"id": 127, "nom": "Plongée au Sec Pâté", "cat": "marin", "ile": "Les Saintes", "lieu": "Terre-de-Haut (départ du club La Dive Bouteille)", "lat": 15.86409, "lon": -61.58873, "gc": "v",
  "src": "Overture Maps, « La Dive Bouteille », impasse de la Batterie (point de départ) ; le Sec Pâté est un haut-fond au large [position À VÉRIFIER]", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "4h", "diff": "Difficile", "resa": 3, "just": _AVJ,
  "pres": "Le site de plongée réputé des Saintes, réservé aux plongeurs confirmés : niveau 2 et au moins 25 plongées selon un guide de plongée [À VÉRIFIER]. À Terre-de-Haut, le club La Dive Bouteille embarque une dizaine de plongeurs sur un bateau de 20 places. Infini Plongée, à Gourbeyre, propose aussi ce site selon les sources [À VÉRIFIER]. Pour un baptême, choisir un autre site.",
  "h": {"t": "Sorties le matin : départ 8h30, retour vers 12h30 selon le club (deux plongées) [À VÉRIFIER] · sur réservation", "o": 510, "c": 750, "d": None, "k": "u", "s": "lesilesdeguadeloupe.com (fiche La Dive Bouteille) · tél. 0690 49 80 91"},
  "r": []},
 {"id": 128, "nom": "Sentier de Vieux-Fort", "cat": "rando", "ile": "Marie-Galante", "lieu": "Saint-Louis (départ : plage de l'Anse Canot)", "lat": 15.9819, "lon": -61.30539, "gc": "v",
  "src": "Overture Maps, « Plage de l'Anse Canot », route de Vieux-Fort (départ) ; tracé sur la fiche du Parc national", "tarif": "Gratuit", "duree": "3h", "diff": "Facile", "just": _AVJ,
  "pres": "Boucle de 8,9 km (environ 3 h, 222 m de dénivelé positif) au nord-ouest de l'île, au départ de l'Anse Canot : forêt sèche, forêt marécageuse et plages. Classée facile par le Parc national. Prévoir eau et chaussures fermées.",
  "h": _LIBRE, "r": []},
 {"id": 129, "nom": "Sentier Montana", "cat": "rando", "ile": "La Désirade", "lieu": "Baie-Mahault (départ près de l'école) → Pointe Doublé", "lat": 16.33348, "lon": -61.00567, "gc": "p",
  "src": "Overture Maps, « Phare de la Pointe Doublé » : le point marque le phare, le départ est au village de Baie-Mahault, près de l'école, selon le Parc national", "tarif": "Gratuit", "duree": "1h30", "diff": "Facile", "just": _AVJ,
  "pres": "Boucle de 4 km (1 h 30, 90 m de dénivelé, facile selon le Parc national) au bout de l'île : réserve naturelle géologique, ancienne station météo et phare de la Pointe Doublé, tous deux inscrits monuments historiques en 2008. Retour par la route du phare, l'ancienne cotonnerie et le cimetière marin. Partir tôt, avec de l'eau.",
  "h": _LIBRE, "r": []},
]
NOTES_NONE.update({
 123: "Note non trouvée : fiches Manawa et CheckYeti sans moyenne lisible.",
 124: "Pas de note : sentier retenu sur la fiche officielle du Parc national.",
 125: "Pas de note : itinéraire retenu sur la fiche officielle du Parc national.",
 127: "Note moyenne du club non trouvée (Trip.com compte 322 avis Tripadvisor sans afficher la moyenne).",
 128: "Pas de note : sentier retenu sur la fiche officielle du Parc national.",
 129: "Pas de note : sentier retenu sur la fiche officielle du Parc national."})

# Plages cachées et criques : remplacent l'Anse à la Barque (id 23) à la demande de l'utilisateur (20/12/2026).
# Relevé par recherche web le 20/12/2026 ; pages sources non ouvertes depuis la session. Aucune note web fiable trouvée.
_PCJ = "Plage cachée ou crique choisie par l'utilisateur (20/12/2026), à la place de l'Anse à la Barque."
_PCH = {"t": "Accès libre (site naturel) · de jour, mer calme de préférence", "k": "l", "d": None}
SUG += [
 {"id": 130, "nom": "La Douche", "cat": "insolite", "ile": "Grande-Terre", "lieu": "Saint-François (route de la Pointe des Châteaux)", "lat": 16.25302, "lon": -61.22998, "gc": "v",
  "src": "Overture Maps, plage « La Douche », Pointe des Châteaux", "tarif": "Gratuit", "duree": "1h", "diff": "", "just": _PCJ,
  "pres": "Petite crique rocheuse sur la route de la Pointe des Châteaux : la houle s'engouffre dans un creux de la roche et retombe en gerbe sur les bassins naturels, d'où son nom. Plus un bassin qu'une plage de baignade, selon plusieurs avis. L'effet « douche » dépend de la houle (environ 1,5 m selon un avis [À VÉRIFIER]) ; par forte mer, rester à distance des vagues. Stationnement à moins de 100 m selon un annuaire de plages. Le lieu n'est plus vraiment secret d'après des visiteurs.",
  "h": _PCH, "r": []},
 {"id": 131, "nom": "Plage de Pointe Sable", "cat": "plage", "ile": "Grande-Terre", "lieu": "Port-Louis (sud du bourg, bord du Grand Cul-de-Sac marin)", "lat": 16.38943, "lon": -61.51245, "gc": "p",
  "src": "Overture Maps, plage « Pointe Sable » (commune de Port-Louis)", "tarif": "Gratuit", "duree": "1/2 journée", "diff": "Modéré", "just": _PCJ,
  "pres": "Plage isolée au sud de Port-Louis, au bord du Grand Cul-de-Sac marin, où la mer est calme. On l'atteint à pied par un sentier littoral depuis Port-Louis qui longe plusieurs petites plages (Visorando, « De Port-Louis à Pointe Sable de Bar ») ; vers la fin, le sentier est peu marqué et envahi par la végétation. Partir à marée basse est conseillé pour un sentier voisin. Une sortie en bateau y est aussi proposée au départ du Gosier selon l'office de tourisme [À VÉRIFIER]. Aucun service sur place : eau et chaussures fermées. Distance et durée de marche [À VÉRIFIER].",
  "h": _PCH, "r": []},
 {"id": 132, "nom": "Anse Castalia", "cat": "plage", "ile": "Grande-Terre", "lieu": "Anse-Bertrand (côte nord, route de la Pointe de la Grande Vigie)", "lat": 16.4909, "lon": -61.48944, "gc": "p",
  "src": "Overture Maps (OpenStreetMap), baie « Anse Castalia » : le point marque l'anse, pas le départ du sentier [À VÉRIFIER]", "tarif": "Gratuit", "duree": "2h", "diff": "Difficile", "just": _PCJ,
  "pres": "Crique secrète au pied des falaises du nord de la Grande-Terre, au nord-est d'Anse-Bertrand. L'accès est sportif : environ 10 min de marche puis une descente raide, en partie à l'aide d'une corde, selon des visiteurs ; baskets et temps sec indispensables. Baignade déconseillée : un blog la dit interdite par arrêté (non retrouvé [À VÉRIFIER]) et tous parlent de courants forts et de vagues imprévisibles. À admirer plutôt qu'à nager. Une boucle d'environ 12 km depuis Anse-Bertrand passe aussi par l'anse (Komoot).",
  "h": _PCH, "r": []},
]
NOTES_NONE.update({130: "Aucune note fiable trouvée (avis épars sur Mapstr et Wanderlog).", 131: "Aucune note trouvée.", 132: "Aucune note fiable trouvée."})

# Ajouts issus de l'analyse de travelwithtm.com (blog de voyage, articles relus le 20/12/2026), sélection validée par l'utilisateur le 20/12/2026.
# Notes relevées par recherche web le 20/12/2026 ; les pages sources n'ont pas pu être ouvertes depuis la session, d'où les mentions [À VÉRIFIER].
# Coordonnées : Overture Maps (release 2026-12-16.0), thèmes places et base/water.
_TWJ = "Repérée dans le blog de voyage travelwithtm.com (auteurs ayant vécu un an en Guadeloupe) et retenue par l'utilisateur le 20/12/2026."
_TWR = "Repérée dans le blog de voyage travelwithtm.com et retenue par l'utilisateur le 20/12/2026 ; restaurant confirmé ouvert par des annuaires récents."
_NAT = {"t": "Accès libre (site naturel) · de jour, éviter après de fortes pluies", "k": "l", "d": None}
_RHN = {"t": "Horaires non trouvés [À VÉRIFIER] · réserver ou appeler avant de venir", "d": None, "k": "n", "s": "recherche web (annuaires sans horaires)"}
SUG += [
 {"id": 133, "nom": "Distillerie Longueteau", "cat": "culture", "ile": "Basse-Terre", "lieu": "Capesterre-Belle-Eau (domaine du Marquisat)", "lat": 16.08563, "lon": -61.57343, "gc": "v", "jours": ["J7"],
  "src": "Overture Maps, « Distillerie Longueteau », domaine du Marquisat", "tarif": "Visite guidée environ 8 € par adulte, dégustation comprise, selon le blog ; d'autres avis parlent d'une visite gratuite [À VÉRIFIER]", "duree": "1h30", "diff": "", "resa": 2,
  "just": _TWJ + " Elle remplace la distillerie Bologne : même activité sur la même île, et c'est la mieux notée des deux (note de Bologne non trouvée).",
  "pres": "La plus ancienne distillerie familiale encore en activité en Guadeloupe (fondée en 1895), au milieu des champs de canne. Visite guidée d'environ 1 h, des champs au chai, puis dégustation à la boutique. Coup de cœur des auteurs du blog, à réserver sur le site de la maison. De février à juin, la saison de récolte permet de voir les machines tourner. À 10 min des Chutes du Carbet et de l'allée Dumanoir. Avec modération, et pas de dégustation pour le conducteur.",
  "h": {"t": "Horaires non confirmés : des fiches donnent du vendredi au dimanche le matin, d'autres 9h–18h en semaine [À VÉRIFIER] · réserver la visite", "d": None, "k": "d", "s": "fiches Trip.com et Wanderlog (non officielles)"},
  "r": [{"v": 4.5, "n": 628, "s": "Wanderlog", "u": "https://wanderlog.com/tp/81423/capesterre-belle-eau-trip-planner"}]},
 {"id": 134, "nom": "Allée Dumanoir", "cat": "insolite", "ile": "Basse-Terre", "lieu": "Capesterre-Belle-Eau (sur la N1)", "lat": 16.03028, "lon": -61.57105, "gc": "v",
  "src": "Overture Maps, « Allée Dumanoir »", "tarif": "Gratuit", "duree": "15 min", "diff": "Facile", "just": _TWJ,
  "pres": "Route bordée de plus de 400 palmiers royaux alignés sur environ 1 km, plantés vers 1850 : la route la plus photographiée de Guadeloupe. C'est une route ouverte à la circulation : se garer sur les bas-côtés autorisés, sans gêner, pour la photo. Arrêt rapide sur la route des Chutes du Carbet et de la distillerie Longueteau.",
  "h": {"t": "Accès libre, à toute heure (route ouverte)", "k": "l", "d": None}, "r": []},
 {"id": 135, "nom": "Cascade de Bis", "cat": "rando", "ile": "Basse-Terre", "lieu": "Sainte-Rose (section Bis)", "lat": 16.27924, "lon": -61.69637, "gc": "p",
  "src": "Overture Maps (OpenStreetMap), « Cascade Bis » : le point marque la cascade, départ du sentier dans le quartier de Bis [À VÉRIFIER]", "tarif": "Gratuit", "duree": "1h30", "diff": "Facile", "just": _TWJ,
  "pres": "Petite cascade en pleine forêt avec un grand bassin à l'eau bleutée, propice à la baignade. Accès en 15 à 30 min par un sentier facile (environ 1 km), avec un passage escarpé où l'on s'aide d'une corde et des racines. Faisable en famille en prenant son temps. Plus connue des habitants que des touristes. Le Saut des Trois Cornes, dans la même commune, est une autre option.",
  "h": _NAT, "r": []}, {"id": 137, "nom": "Rivière de la Coulisse", "cat": "insolite", "ile": "Basse-Terre", "lieu": "Trois-Rivières (bord de mer)", "lat": 15.97509, "lon": -61.63205, "gc": "p",
  "src": "Overture Maps (OpenStreetMap), « Cascade de la Coulisse » et ruisseau « La Coulisse »", "tarif": "Gratuit", "duree": "1h30", "diff": "Facile", "just": _TWJ,
  "pres": "Rivière qui se jette dans la mer avec une petite cascade et un bassin de baignade en bord de mer. En remontant la rivière de quelques mètres, un toboggan naturel dans la roche. Prévoir un vieux maillot (la roche l'abîme) ; il faut assez d'eau pour glisser. Enfants : seulement avec un adulte à côté. Près du parc archéologique des Roches Gravées.",
  "h": _NAT, "r": []},
 {"id": 138, "nom": "Bains chauds de Thomas", "cat": "insolite", "ile": "Basse-Terre", "lieu": "Bouillante (anse Thomas, au sud du bourg)", "lat": 16.11158, "lon": -61.76656, "gc": "v",
  "src": "Overture Maps, « Les Bains de Thomas »", "tarif": "Gratuit", "duree": "1h", "diff": "Facile", "just": _TWJ,
  "pres": "Bassin aménagé dans la roche, en bord de mer, où l'eau de mer est chauffée par le sous-sol volcanique. Parking puis sentier de droite, sur la N2 un peu avant le bourg de Bouillante. L'eau peut être très chaude et sent le soufre ; certains n'y restent pas longtemps. Moment agréable au coucher du soleil, à 10 min de Malendure et de la réserve Cousteau.",
  "h": {"t": "Accès libre (site naturel) · de jour", "k": "l", "d": None}, "r": []},
 {"id": 139, "nom": "Sortie baleines et dauphins avec Shelltone Whale Project", "cat": "nautique", "ile": "Basse-Terre", "lieu": "Pointe-Noire (port de Baille-Argent)", "lat": 16.26053, "lon": -61.80548, "gc": "a",
  "src": "Overture Maps, « Shelltone Whale Project », port de Baille-Argent (une fiche de l'office de tourisme cite aussi Deshaies) [À VÉRIFIER]", "tarif": "Tarif non trouvé [À VÉRIFIER]", "duree": "1/2 journée", "diff": "", "resa": 3, "just": _TWJ + " Le blog la recommande pour son éthique envers les animaux.",
  "pres": "Sortie en petit groupe à la rencontre des cétacés de la côte sous le vent, avec une association de scientifiques qui étudie les baleines et les dauphins : en participant, on finance leur travail. Les baleines à bosse passent surtout de décembre à mai selon le blog ; dauphins et cachalots vivent là toute l'année. Observation jamais garantie (animaux sauvages). Dates de saison, horaires et prix à confirmer à la réservation.",
  "h": _RESA, "r": []},
 {"id": 140, "nom": "Le Boukane", "cat": "resto", "ile": "Basse-Terre", "lieu": "Sainte-Rose", "lat": 16.31825, "lon": -61.68559, "gc": "a",
  "src": "Overture Maps, « Le Boukane » (Sainte-Rose) : emplacement exact dans la commune [À VÉRIFIER]", "tarif": "Prix non trouvés [À VÉRIFIER]", "duree": "1h", "diff": "", "just": _TWR,
  "pres": "Adresse conseillée par le blog pour le poulet boucané, fumé à la canne à sucre. Selon les avis, une pépite qui ne paie pas de mine de l'extérieur, avec un décor simple. À combiner avec la cascade de Bis. Tél. +590 590 28 85 45 (annuaire).",
  "h": _RHN, "r": [{"v": 4.5, "n": 130, "s": "Wanderlog (environ 130 avis)", "u": "https://wanderlog.com/explore/81285/sainte-rose"}]},
 {"id": 141, "nom": "La Kaz du Douanier", "cat": "resto", "ile": "Basse-Terre", "lieu": "Deshaies (84 boulevard des Poissonniers)", "lat": 16.30553, "lon": -61.79465, "gc": "v",
  "src": "Overture Maps, « La Kaz du douanier », 84 bd des Poissonniers", "tarif": "Prix non trouvés [À VÉRIFIER]", "duree": "1h30", "diff": "", "just": _TWR,
  "pres": "Case en bois au bourg de Deshaies : cuisine créole maison, fraîche et travaillée, poissons et fruits de mer. Quelques tables dehors, sans vue sur la mer. Réservation conseillée par les avis. Tél. +590 590 84 85 75.",
  "h": _RHN, "r": [{"v": 4.6, "n": 594, "s": "Wanderlog", "u": "https://wanderlog.com/place/details/1170687/la-kaz-du-douanier"}]},
 {"id": 142, "nom": "Cascade Tambour", "cat": "rando", "ile": "Basse-Terre", "lieu": "Petit-Bourg (ravine Tambour, hauteurs de Vernou)", "lat": 16.17789, "lon": -61.64571, "gc": "p",
  "src": "Overture Maps (OpenStreetMap), « Cascade Ravines Tambour » : le point marque la cascade, le départ du sentier est plus bas [À VÉRIFIER]", "tarif": "Gratuit", "duree": "1/2 journée", "diff": "Difficile", "just": _TWJ + " Elle est première du classement des cascades du blog.",
  "pres": "Chute d'une dizaine de mètres dans un grand bassin rond, au milieu d'une forêt luxuriante, peu fréquentée. Accès par une randonnée semi-aquatique d'environ 1 h : 40 min de marche en traversant plusieurs fois les cours d'eau, puis 20 min dans le lit même de la rivière, sur un terrain très glissant. Sac étanche indispensable : on s'immerge par endroits. Pour randonneurs expérimentés, jamais après des pluies.",
  "h": _NAT, "r": []}, {"id": 144, "nom": "Au Coin des Bons Amis", "cat": "resto", "ile": "Grande-Terre", "lieu": "Anse-Bertrand (plage de l'Anse Laborde)", "lat": 16.48354, "lon": -61.50167, "gc": "v",
  "src": "Overture Maps, « Au Coin des Bons Amis » (au bord de l'Anse Laborde)", "tarif": "Prix non trouvés [À VÉRIFIER]", "duree": "1h30", "diff": "", "just": _TWR,
  "pres": "Petit restaurant familial de cuisine créole, les pieds dans le sable de l'Anse Laborde. Les avis citent les ouassous (écrevisses) et le poisson grillés, et les accras. Service sympathique mais attente parfois longue ; ferme tôt selon Lonely Planet. Paiement en espèces seulement selon une fiche [À VÉRIFIER]. Idéal avant ou après la randonnée vers la Porte d'Enfer.",
  "h": {"t": "Plutôt le midi : ferme tôt selon Lonely Planet · horaires exacts non trouvés [À VÉRIFIER]", "d": None, "k": "n", "s": "Lonely Planet, Wanderlog"}, "r": []},
 {"id": 145, "nom": "Les Balançoires", "cat": "resto", "ile": "Les Saintes", "lieu": "Terre-de-Haut (10 impasse de la Batterie)", "lat": 15.86418, "lon": -61.58853, "gc": "v",
  "src": "Overture Maps, « Les Balançoires », 10 impasse de la Batterie", "tarif": "Environ 30 € par personne selon l'office de tourisme [À VÉRIFIER]", "duree": "1h30", "diff": "", "resa": 2, "just": _TWR,
  "pres": "Restaurant-bar de bord de mer ouvert en 2023, les pieds dans le sable, avec des balançoires face à la baie. Les avis saluent le cadre, les cocktails et le service ; tapas et plats. Pensez à réserver. Seul restaurant des Saintes dans le carnet.",
  "h": _RHN, "r": []},
 {"id": 146, "nom": "Anse Feuillère", "cat": "plage", "ile": "Marie-Galante", "lieu": "Capesterre-de-Marie-Galante (route du littoral)", "lat": 15.8887, "lon": -61.22256, "gc": "v",
  "src": "Overture Maps, « Plage de la Feuillère »", "tarif": "Gratuit", "duree": "1/2 journée", "diff": "", "just": _TWJ,
  "pres": "Plage de sable blanc à l'eau turquoise, protégée par la barrière de corail, sur la côte est de Marie-Galante. Un peu moins connue que les plages de Saint-Louis selon le blog. Attention : cette côte reçoit souvent des sargasses, selon la saison. Le restaurant La Playa est juste en face.",
  "h": {"t": "Accès libre (plage)", "k": "l", "d": None}, "r": []},
 {"id": 147, "nom": "La Playa", "cat": "resto", "ile": "Marie-Galante", "lieu": "Capesterre-de-Marie-Galante (section Bernard, face à l'Anse Feuillère)", "lat": 15.88542, "lon": -61.22775, "gc": "v",
  "src": "Overture Maps, « La Playa Restaurant », section Bernard, route du littoral", "tarif": "Prix non trouvés [À VÉRIFIER]", "duree": "1h30", "diff": "", "resa": 2, "just": _TWR,
  "pres": "Restaurant de poissons et fruits de mer face à l'Anse Feuillère, testé et approuvé par le blog : carte courte, poisson du jour, langouste. Les avis citent le marlin et les galettes de crabe. Classé parmi les meilleurs restaurants des Caraïbes par Caribbean Journal selon l'office de tourisme [À VÉRIFIER].",
  "h": {"t": "Du jeudi au samedi 19h–21h selon un annuaire [À VÉRIFIER] · appeler avant de venir", "o": 1140, "c": 1260, "d": [4, 5, 6], "k": "u", "s": "foodle.pro (annuaire, non officiel)"}, "r": []},
]
NOTES_NONE.update({134: "Aucune note trouvée.", 135: "Seulement 3 avis trouvés (Komoot), en dessous du minimum de 5.", 137: "Aucune note trouvée.", 138: "Aucune note trouvée.", 139: "Aucune note trouvée.", 142: "Aucune note trouvée.", 144: "Aucune note trouvée.", 145: "Aucune note trouvée.", 146: "Aucune note trouvée.", 147: "Aucune note trouvée."})

# 22/12/2026 : lieux remplacés (paddle → Get Up Stand Up à Babin ; Kabana Beach → Chez Joselyne)
H[6] = dict(t="Sur réservation · horaire de rendez-vous donné par le prestataire [À VÉRIFIER]", d=None, k='x', s="Manawa (offre Get Up Stand Up)")
H[52] = dict(t="Horaires non trouvés [À VÉRIFIER] · appeler avant de venir (05 90 22 93 94 selon guadeloupe.net)", d=None, k='n', s="recherche web")
WEB[6] = [dict(v=4.8, n=18, s="Manawa", u="https://www.manawa.com/fr-FR/activite/guadeloupe/morne-a-leau/stand-up-paddle/excursion-stand-up-paddle-depuis-la-plage-de-babin-guadeloupe/5860")]

# 22/12/2026 : sélection tirée de la liste « Spots de Guadeloupe » d'Outremerspot, lieux notés plus de 4/5 (5 avis minimum),
# une plage par commune, validés un par un par l'utilisateur. Notes et coordonnées lues sur Wanderlog (Google, TripAdvisor) le 22/12/2026.
_OMJ = "Repérée dans la liste « Spots de Guadeloupe » d'Outremerspot et retenue par l'utilisateur le 22/12/2026. Lien vérifié le 22/12/2026."
_OMS = "Blog / média tiers"
_WL = "https://wanderlog.com/place/details/"
_PLG = {"t": "Accès libre (plage)", "k": "l", "d": None}
SUG += [
 {"id": 148, "nom": "Plage de Leroux", "cat": "plage", "ile": "Basse-Terre", "lieu": "Deshaies (pointe Ferry)", "lat": 16.275321, "lon": -61.804185, "gc": "v",
  "src": "Google Maps, cité par Wanderlog (concorde avec Outremerspot)", "tarif": "Gratuit", "duree": "2h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/baignade/plage-de-leroux-ferry/", "st": _OMS,
  "pres": "Petite plage de sable doré d'environ 200 m, nichée à la pointe Ferry, au sud de Deshaies. Ambiance tranquille, à l'écart des grandes plages. C'est la mieux notée des plages de Deshaies citées par Outremerspot (avec la Perle, Rifflet et Tillet).",
  "h": _PLG, "r": [{"v": 4.7, "n": 697, "s": "Google (cité par Wanderlog)", "u": _WL + "5836739"}]},
 {"id": 149, "nom": "Pointe Allègre", "cat": "insolite", "ile": "Basse-Terre", "lieu": "Sainte-Rose (Nogent)", "lat": 16.361792, "lon": -61.743885, "gc": "v",
  "src": "Google Maps, cité par Wanderlog", "tarif": "Gratuit", "duree": "1h30", "diff": "Facile", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/nature/la-pointe-allegre/", "st": _OMS,
  "pres": "Pointe sauvage tout au nord de Basse-Terre, où débarquèrent les premiers colons français en 1635. Balade côtière jusqu'à la plage des Amandiers ; on voit parfois des tortues. Baignade déconseillée (côte ventée). La piste d'accès est abîmée : rouler doucement.",
  "h": {"t": "Accès libre (site naturel) · de jour", "k": "l", "d": None}, "r": [{"v": 4.6, "n": 247, "s": "Google (cité par Wanderlog)", "u": _WL + "1318217"}]},
 {"id": 150, "nom": "Plage de Clugny", "cat": "plage", "ile": "Basse-Terre", "lieu": "Sainte-Rose", "lat": 16.353598, "lon": -61.753277, "gc": "v",
  "src": "Google Maps, cité par Wanderlog", "tarif": "Gratuit", "duree": "2h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/baignade/plage-de-clugny/", "st": _OMS,
  "pres": "Grande plage sauvage de sable clair à l'ombre des cocotiers, juste à côté de la Pointe Allègre. Attention : fortes vagues certains jours et noyades signalées, se baigner seulement par mer calme. Deux petits restaurants au bout de la plage.",
  "h": {"t": "Accès libre (plage) · baignade seulement par mer calme", "k": "l", "d": None},
  "r": [{"v": 4.6, "n": 512, "s": "Google (cité par Wanderlog)", "u": _WL + "1891405"}, {"v": 4.4, "n": 160, "s": "Tripadvisor (cité par Wanderlog)", "u": _WL + "1891405"}]},
 {"id": 151, "nom": "Plage de Petite Anse (Bouillante)", "cat": "plage", "ile": "Basse-Terre", "lieu": "Bouillante", "lat": 16.096159, "lon": -61.770726, "gc": "p",
  "src": "Point de la fiche Outremerspot [À VÉRIFIER sur place]. Ne pas confondre avec la Petite Anse au nord de Pointe-Noire.", "tarif": "Gratuit", "duree": "2h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/baignade/plage-de-petite-anse/", "st": _OMS,
  "pres": "Petite plage de sable brun volcanique, au calme, appréciée pour le snorkeling : poissons et tortues près des rochers. Petit parking, souvent plein par beau temps : venir tôt. En partie caillouteuse et peu ombragée.",
  "h": _PLG, "r": [{"v": 4.3, "n": 238, "s": "Tripadvisor, chiffre lu dans un résultat de recherche [À VÉRIFIER]", "u": "https://www.tripadvisor.fr/Attraction_Review-g1432141-d9465758-Reviews-Plage_de_Petite_Anse-Bouillante_Basse_Terre_Island_Guadeloupe.html"}]},
 {"id": 152, "nom": "Phare de Vieux-Fort", "cat": "insolite", "ile": "Basse-Terre", "lieu": "Vieux-Fort (pointe sud de Basse-Terre)", "lat": 15.94832, "lon": -61.707674, "gc": "v",
  "src": "Google Maps, cité par Wanderlog", "tarif": "Gratuit", "duree": "1h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/monument/phare-de-vieux-fort/", "st": _OMS,
  "pres": "Phare rénové à la pointe sud de Basse-Terre, face aux Saintes. Très beau au coucher du soleil ; pique-nique au calme. Certains se baignent depuis les rochers, attention aux vagues pour remonter. Parking limité, route étroite et en pente.",
  "h": {"t": "Accès libre (site extérieur) · idéal en fin de journée", "k": "l", "d": None}, "r": [{"v": 4.7, "n": 214, "s": "Google (cité par Wanderlog)", "u": _WL + "10626063"}]},
 {"id": 153, "nom": "Grande Anse (Trois-Rivières)", "cat": "plage", "ile": "Basse-Terre", "lieu": "Trois-Rivières", "lat": 15.960461, "lon": -61.671336, "gc": "v",
  "src": "Google Maps, cité par Wanderlog", "tarif": "Gratuit (parking parfois payant selon des avis [À VÉRIFIER])", "duree": "2h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/baignade/grande-anse-trois-rivieres/", "st": _OMS,
  "pres": "Grande plage de sable noir volcanique, ombragée par les cocotiers, avec vue sur les Saintes. Vagues souvent fortes : pour jouer dans l'eau plutôt que nager, surveiller les enfants. Sanitaires signalés mal entretenus. À ne pas confondre avec la Grande Anse de Deshaies.",
  "h": {"t": "Accès libre (plage) · prudence, fortes vagues", "k": "l", "d": None},
  "r": [{"v": 4.4, "n": 1143, "s": "Google (cité par Wanderlog)", "u": _WL + "169887"}, {"v": 4.5, "n": 166, "s": "Tripadvisor (cité par Wanderlog)", "u": _WL + "169887"}]},
 {"id": 154, "nom": "Plage de la Chapelle", "cat": "plage", "ile": "Grande-Terre", "lieu": "Anse-Bertrand", "lat": 16.471746, "lon": -61.512894, "gc": "v",
  "src": "Google Maps, cité par Wanderlog (concorde avec Outremerspot)", "tarif": "Gratuit", "duree": "2h", "diff": "", "just": _OMJ,
  "url": "https://outremerspot.com/guadeloupe/baignade/anse-la-chapelle/", "st": _OMS,
  "pres": "Plage de sable blanc d'environ 150 m, protégée par la barrière de corail : lagon calme, bien pour les enfants et le snorkeling. Ombre des raisiniers et cocotiers ; restaurants de plage (Labord'Beach, Le Zion) sur place.",
  "h": _PLG, "r": [{"v": 4.6, "n": 123, "s": "Google (cité par Wanderlog)", "u": _WL + "10325206"}]},
]

# 23/12/2026 : la plage du bourg de Sainte-Anne en journée (demande de l'utilisateur). Le tableau de Marc ne la donne qu'en nocturne (id 41) :
# mêmes coordonnées, lien et durée que cette fiche ; aucune note ni avis inventés.
SUG += [
 {"id": 155, "nom": "Plage du bourg de Sainte-Anne", "cat": "plage", "ile": "Grande-Terre", "lieu": "Sainte-Anne", "lat": 16.22257, "lon": -61.38024, "gc": "p",
  "src": "Plage municipale (Kontiki), mêmes coordonnées que la fiche nocturne du tableau de Marc", "tarif": "Gratuit", "duree": "3h", "diff": "",
  "just": "Ajoutée à la demande de l'utilisateur le 23/12/2026, en journée. Le tableau de Marc la cite en nocturne (dans son top 3 des plages). Lien vérifié le 22/12/2026.",
  "url": "https://www.antillesexception.com/destination-caraibe/vacances-guadeloupe/plages-guadeloupe/Plage-de-Sainte-Anne", "st": "Blog / média tiers",
  "pres": "La plage du bourg de Sainte-Anne, cette fois en journée, pour la baignade. Marc la classe dans son top 3 des plages : assez touristique, voile possible, parking payant (environ 2 € selon Marc [À VÉRIFIER]). Elle est aussi proposée le soir dans le tableau de Marc.",
  "h": {"t": "Accès libre (plage)", "k": "l", "d": None}},
]
# 26/12/2026 : la plage de la Datcha en journée (demande de l'utilisateur). Le tableau de Marc ne la donne qu'en nocturne (id 38) :
# mêmes coordonnées, lien et durée que cette fiche ; aucune note ni avis inventés. Photos IA créées par l'utilisateur.
SUG += [
 {"id": 156, "nom": "Plage de la Datcha", "cat": "plage", "ile": "Grande-Terre", "lieu": "Le Gosier", "lat": 16.20473, "lon": -61.49479, "gc": "v",
  "src": "Plage de la Datcha, mêmes coordonnées que la fiche nocturne du tableau de Marc", "tarif": "Gratuit", "duree": "2h", "diff": "",
  "just": "Ajoutée à la demande de l'utilisateur le 26/12/2026, en journée. Le tableau de Marc la cite en nocturne. Même lien que la fiche nocturne, corrigé le 22/12/2026.",
  "url": "https://outremerspot.com/guadeloupe/baignade/plage-de-la-datcha/", "st": "Blog / média tiers",
  "pres": "La plage de la Datcha, au Gosier, cette fois en journée, pour la baignade. Selon Marc, c'est une superbe plage, mais le stationnement est compliqué : choisis bien l'horaire ou arrive tôt. Elle est aussi proposée le soir dans le tableau de Marc.",
  "h": {"t": "Accès libre (plage)", "k": "l", "d": None}},
]
# 26/12/2026 : deux restaurants de La Désirade choisis par l'utilisateur (l'île n'en avait aucun). Données lues dans des résultats de recherche web du 26/12/2026.
# mi : service annoncé le midi seulement. Les horaires de La Payotte diffèrent selon les sources : jours communs gardés (mercredi à dimanche).
_DZR = "Retenu par l'utilisateur le 26/12/2026 parmi quatre adresses de La Désirade, sur la qualité et le cadre."
SUG += [
 {"id": 157, "nom": "La Payotte", "cat": "resto", "ile": "La Désirade", "lieu": "Beauséjour (plage à Fifi)", "lat": 16.3032, "lon": -61.0704, "gc": "v",
  "src": "Overture Maps, « Restaurant La Payotte », plage à Fifi", "tarif": "Environ 25 € par personne selon l'office de tourisme [À VÉRIFIER]", "duree": "1h30", "diff": "", "resa": 2, "just": _DZR,
  "url": "https://lesilesdeguadeloupe.com/tourism/en-gb/restaurants/4202-la-payotte", "st": "Office de tourisme",
  "pres": "Une terrasse sur le sable de la plage à Fifi, face au lagon, à deux pas du port. On y vient pour le poisson grillé, le court-bouillon et la langouste. Les avis récents saluent la langouste et l'accueil. Appelle avant de venir : les jours et horaires varient selon les sources.",
  "h": {"t": "Du mercredi au dimanche selon Lonely Planet ; d'autres sources annoncent aussi le lundi et le mardi [À VÉRIFIER] · appeler avant de venir", "d": [0, 3, 4, 5, 6], "k": "u", "s": "Lonely Planet, Tripadvisor, Petit Futé (sources divergentes)"},
  "r": [{"v": 4.4, "n": 314, "s": "Tripadvisor", "u": "https://www.tripadvisor.co.uk/Restaurant_Review-g3838829-d3418385-Reviews-Restaurant_La_Payotte-La_Desirade_Guadeloupe.html"},
        {"v": 4.5, "n": 265, "s": "Google (cité par Wanderlog)", "u": "https://wanderlog.com/place/details/7936602/restaurant-la-payotte"}]},
 {"id": 158, "nom": "La Roulotte", "cat": "resto", "ile": "La Désirade", "lieu": "Plage du Souffleur", "lat": 16.31716, "lon": -61.03786, "gc": "p",
  "src": "Position de la plage du Souffleur, où se trouve le restaurant (emplacement exact non trouvé)", "tarif": "Plats de 10 à 15 € selon Lonely Planet · menu langouste à 20 € selon Air Caraïbes [À VÉRIFIER]", "duree": "1h30", "diff": "", "resa": 1, "just": _DZR,
  "url": "https://lesilesdeguadeloupe.com/tourism/en-ca/restaurants/4307-la-roulotte", "st": "Office de tourisme",
  "pres": "Une adresse simple, les pieds dans le sable, au bord de la plage du Souffleur : idéale après la baignade. Poisson et poulet grillés, fricassée de lambi, langouste, sandwichs. Les avis aiment le cadre, l'accueil et le flan coco. Appelle avant de venir.",
  "h": {"t": "Le midi, du mardi au dimanche selon Lonely Planet [À VÉRIFIER] · appeler avant de venir", "d": [0, 2, 3, 4, 5, 6], "mi": 1, "k": "u", "s": "Lonely Planet (fiche non datée)"},
  "r": [{"v": 4.7, "n": 95, "s": "Tripadvisor", "u": "https://www.tripadvisor.co.uk/Restaurant_Review-g3838829-d15617450-Reviews-La_Roulotte-La_Desirade_Guadeloupe.html"}]},
]
NOTES_NONE.update({156: "Pas de note propre : le tableau de Marc note la fiche nocturne de la même plage."})
NOTES_NONE.update({155: "Pas de note propre : le tableau de Marc note la fiche nocturne de la même plage."})
