import json,urllib.parse,re
rows=json.load(open('/tmp/claude-0/s/121878052145/scratchpad/data/rows.json'))
# coordonnées approximatives (connaissance générale, ±1 km) -> à vérifier ; q = requête Maps
C={
2:(16.3897,-61.6612,"Îlet Caret, Sainte-Rose"),3:(16.2228,-61.5290,"Marina Bas-du-Fort, Pointe-à-Pitre"),
4:(16.2270,-61.3830,"Bel'Mangrov, Sainte-Anne"),5:(16.3335,-61.6975,"Port de Sainte-Rose"),
6:(16.3335,-61.6975,"Port de Sainte-Rose"),7:(15.8710,-61.5880,"Fort Napoléon, Terre-de-Haut"),
8:(16.2410,-61.7870,"Maison du Cacao, Pointe-Noire"),9:(16.0560,-61.5700,"Plantation Grand Café, Capesterre-Belle-Eau"),
10:(16.0040,-61.7300,"Distillerie Bologne, Basse-Terre"),11:(16.1810,-61.6800,"Maison de la Forêt, Route de la Traversée"),
12:(16.2400,-61.5350,"Rue Frébault, Pointe-à-Pitre"),13:(16.2405,-61.5345,"Musée Saint-John Perse, Pointe-à-Pitre"),
14:(16.2340,-61.5390,"Mémorial ACTe, Pointe-à-Pitre"),15:(16.2010,-61.6250,"Jardin de Valombreuse, Petit-Bourg"),
16:(16.2380,-61.5330,"Place de la Victoire, Pointe-à-Pitre"),17:(16.2260,-61.3850,"Fabienne Youyoutte, Sainte-Anne"),
18:(16.2060,-61.4930,"Le Gosier"),19:(16.2260,-61.3860,"Sainte-Anne bourg"),
20:(15.8650,-61.5840,"Terre-de-Haut bourg"),21:(16.0430,-61.5650,"La Maniocrie de Germaine, Capesterre-Belle-Eau"),
22:(16.2490,-61.1790,"Pointe des Châteaux, Saint-François"),23:(16.0890,-61.7700,"Anse à la Barque, Bouillante"),
24:(16.1720,-61.6820,"Zoo de Guadeloupe Parc des Mamelles"),25:(16.2990,-61.7880,"Jardin botanique de Deshaies"),
26:(16.3897,-61.6612,"Îlet Caret, Sainte-Rose"),27:(16.1990,-61.4920,"Îlet du Gosier"),
28:(15.9800,-61.3100,"Anse Canot, Saint-Louis, Marie-Galante"),29:(15.9970,-61.7280,"Marché de Basse-Terre"),
30:(16.2060,-61.4930,"Le Gosier bourg"),31:(16.2410,-61.5355,"Marché Saint-Antoine, Pointe-à-Pitre"),
32:(16.2260,-61.3860,"Marché de Sainte-Anne"),33:(15.8790,-61.5780,"Plage de Pompierre, Terre-de-Haut"),
34:(15.8600,-61.5960,"Plage du Pain de Sucre, Terre-de-Haut"),35:(16.1700,-61.7790,"Plage de Malendure, Bouillante"),
36:(16.4920,-61.4950,"Anse Laborde, Anse-Bertrand"),37:(16.3210,-61.7900,"Plage de Grande Anse, Deshaies"),
38:(16.2030,-61.4900,"Plage de la Datcha, Le Gosier"),39:(16.2000,-61.4300,"Plage de Petit-Havre, Le Gosier"),
40:(16.4190,-61.5330,"Plage du Souffleur, Port-Louis"),41:(16.2250,-61.3870,"Plage du bourg de Sainte-Anne"),
42:(16.2200,-61.3970,"Plage de la Caravelle, Sainte-Anne"),43:(16.2510,-61.2730,"Marina de Saint-François"),
44:(16.1800,-61.6550,"Rivière Corossol, Petit-Bourg"),45:(15.8590,-61.6000,"Le Chameau, Terre-de-Haut"),
46:(16.0510,-61.6290,"Chutes du Carbet, Capesterre-Belle-Eau"),47:(16.0170,-61.6800,"Bassin Bleu, Gourbeyre"),
48:(16.1100,-61.6400,"Chutes Moreau, Goyave"),49:(16.1760,-61.6600,"Cascade aux Écrevisses, Petit-Bourg"),
50:(16.1950,-61.6250,"Saut de la Lézarde, Petit-Bourg"),51:(16.0350,-61.6590,"Parking Savane à Mulets, Saint-Claude"),
52:(16.4190,-61.5320,"Kabana Beach, Port-Louis"),53:(16.3260,-61.7930,"Le Chill, Plage de la Perle, Deshaies"),
54:(16.3060,-61.7940,"Paradise Kafé, Deshaies"),55:(16.1640,-61.7770,"La Touna, Bouillante"),
56:(16.2250,-61.3880,"Le Balaou, Sainte-Anne"),57:(16.1300,-61.7700,"Chez Fernande, Bouillante"),
58:(16.2320,-61.7900,"Le Reflet, Pointe-Noire"),59:(16.4720,-61.5070,"Chez Coco, Anse-Bertrand"),
60:(16.2530,-61.2750,"Le Mabouya dans la Bouteille, Saint-François"),61:(16.1700,-61.7790,"Plage de Malendure, Bouillante"),
62:(16.1690,-61.7900,"Îlets Pigeon, Bouillante"),63:(16.1700,-61.7790,"Plage de Malendure, Bouillante"),
64:(16.2510,-61.2700,"Tiki Bar 971, Saint-François"),65:(16.0700,-61.5600,"Rhum Karukera, Capesterre-Belle-Eau"),
67:(16.2060,-61.4900,"La Rhumerie, Le Gosier"),68:(16.3790,-61.4880,"Marches des Esclaves, Petit-Canal"),
69:(15.9770,-61.6430,"Parc archéologique des Roches Gravées, Trois-Rivières"),
}
OT="Office de tourisme des îles de Guadeloupe (officiel)"
def otu(p):return "https://www.lesilesdeguadeloupe.com/tourism/en-gb/activities/"+p
# audit : (statut, alternative, justification, confiance)
A={
9:("Agrégateur d'avis (TripAdvisor)",otu("6839-lhabitation-grand-cafe"),"Fiche de l'office de tourisme trouvée par recherche web. Les horaires publiés se contredisent.","moyenne"),
10:("Officiel (office de tourisme)","","Fiche trouvée par recherche web. Les horaires se contredisent selon les sources : appeler le +590 590 41 14 07 [À VÉRIFIER].","moyenne"),
13:("Lieu fermé ?",otu("5340-musee-saint-john-perse---free-access"),"Bâtiment principal annoncé fermé depuis 2021 (article non daté). Expo temporaire au Pavillon de la Ville du 4/11 au 31/12/2026.","moyenne"),
14:("Officiel","","Site officiel du lieu. Tarif de 15 € adulte confirmé par une source tierce non datée.","moyenne"),
7:("Billetterie tierce",otu("5366-fort-napoleon-adulte"),"Ouvert 9h–12h30 selon plusieurs sources. Le tarif varie de 4,50 € à 7 € selon les sources (le tableau indique 10 €).","moyenne"),
24:("Officiel (avec ancre inutile)","https://www.zoodeguadeloupe.com/","Site officiel sans l'ancre #aire-de-jeux ; billetterie ticket.zoodeguadeloupe.com. 17,50 € adulte selon 2 sources (14,50 € dans le tableau).","moyenne"),
25:("Officiel","https://jardin-botanique.com/en/prepare-your-visit/","Page « infos pratiques » officielle. 18 € adulte selon 2 sources de 2026 (15 € dans le tableau).","bonne"),
28:("HORS-SUJET (vu dans l'URL)","https://www.google.com/maps/search/?api=1&query=Anse+Canot+Marie-Galante","Le lien parle de l'îlet du Gosier, pas de l'Anse Canot. En remplacement : fiche Google Maps (avis récents).","bonne"),
46:("Officiel (office de tourisme)","https://guadeloupe-parcnational.fr/sites/guadeloupe-parcnational.fr/files/atoms/files/depliant_chutes_carbet.pdf","Dépliant du Parc national. Pied de la 2e chute interdit (éboulements), 3e chute fermée. Tarif non confirmé.","bonne"),
51:("Blog tiers","https://www.randoguadeloupe.gp/","Site de randonnée du Parc national, à croiser avec le bulletin OVSG-IPGP (vigilance jaune en juin 2026).","bonne"),
48:("Officiel (Parc national)","","Fiche du Parc national. À garder.","bonne"),
65:("Officiel (marque)","","Site de la marque. Attention : Karukera est distillé à Capesterre-Belle-Eau (Marquisat de Sainte-Marie), pas au Moule [À VÉRIFIER].","moyenne"),
66:("Aucun lien","https://www.lesilesdeguadeloupe.com/","Les léwoz n'ont pas de lieu fixe. Consulter l'agenda de l'office de tourisme ou les radios locales.","faible"),
17:("Incohérence de lieu","https://www.google.com/maps/search/?api=1&query=Fabienne+Youyoutte+Guadeloupe","La fiche TripAdvisor situe le glacier à Pointe-à-Pitre, le tableau à Sainte-Anne.","faible"),
18:("Lien photo TripAdvisor","https://www.google.com/maps/search/?api=1&query=jus+de+canne+Le+Gosier","Lien vers une simple photo, sans lieu précis. Il s'agit surtout de vendeurs de bord de route.","faible"),
29:("Officiel (office de tourisme)","","Page générale « marchés ». Jours et horaires à confirmer sur place.","moyenne"),
30:("Officiel (office de tourisme)","","Page générale « marchés ».","moyenne"),
31:("Officiel (office de tourisme)","","Page générale « marchés ».","moyenne"),
61:("Lien avec traceurs publicitaires","https://www.manawa.com/fr-FR/activite/guadeloupe/reserve-cousteau/plongee-sous-marine/bapteme-de-plongee-dans-la-reserve-cousteau-depuis-bouillante-guadeloupe/16567","Même page, sans les paramètres gclid/gad_source.","bonne"),
35:("Revendeur (Manawa)","","Doublon de la ligne 61 (Réserve Cousteau). Fusionné dans l'application.","moyenne"),
26:("Revendeur (Icigo)","","Doublon de la ligne 2 (îlet Caret). Fusionnés dans une même fiche.","moyenne"),
}
def classify(u):
    if not u:return "Aucun lien"
    if 'tripadvisor' in u:return "Agrégateur d'avis (TripAdvisor)"
    if 'lesilesdeguadeloupe' in u:return "Officiel (office de tourisme)"
    if 'randoguadeloupe' in u:return "Officiel (Parc national)"
    for k in ['icigo','manawa','guadeloupe-excursions','prestigecaraibes','loveparadise','labilletterie']:
        if k in u:return "Revendeur / prestataire"
    for k in ['belmangrov','maisonducacao','memorial-acte','zoodeguadeloupe','jardin-botanique','ilet-caret','kabanabeach','rhum-karukera']:
        if k in u:return "Site du prestataire"
    return "Blog / média tiers"
CAT={'Activités nautiques en famille':'nautique','Culture':'culture','Dégustations sur le pouce':'gouter','Lieux insolites':'insolite','Marchés':'marche','Plages et sites naturels':'plage','Randonnées et nature':'rando','Restaurants locaux':'resto','Sites naturels marins':'marin','Soirées et détente':'soiree','Visites historiques':'histoire'}
# tarif / horaires vérifiés par recherche web
V={24:"17,50 € adulte · 12 € enfant · 9h–18h (dernière entrée 16h30) — 2 sources concordantes",
25:"18 € adulte · gratuit < 18 ans · entrées 9h–16h30 — 2 sources 2026",
7:"Ouvert 9h–12h30 · tarif 4,50 à 7 € selon les sources",
46:"Pied de la 2e chute interdit (éboulements) · 3e chute fermée par arrêté",
13:"Bâtiment principal fermé (depuis 2021 ?) · expo temporaire au Pavillon de la Ville jusqu'au 31/12/2026",
51:"Volcan en vigilance jaune (bulletin OVSG de juin 2026) · vérifier les consignes du Parc national",
14:"15 € adulte selon une source tierce non datée"}
ISL={'Grande-Terre':'Grande-Terre','Basse-Terre':'Basse-Terre','Les Saintes':'Les Saintes','Marie-Galante':'Marie-Galante','Grand Cul-de-Sac marin':'Grand Cul-de-Sac marin','Grand Cul-de-Sac Marin':'Grand Cul-de-Sac marin'}
out=[]
for r in rows:
    n=r['row'];c=C.get(n)
    nom=re.sub(r'\s+',' ',r['nom'].replace('à ','à ')).strip()
    st,alt,just,conf=A.get(n,(classify(r['url']),"","Pas d'équivalent officiel identifié. À garder et à vérifier dans un navigateur.","—"))
    if n not in A and 'tripadvisor' in (r['url'] or ''):
        alt="https://www.google.com/maps/search/?api=1&query="+urllib.parse.quote_plus((c[2] if c else nom)+" Guadeloupe")
        just="Fiche d'avis non officielle. En complément : fiche Google Maps (avis récents, horaires déclarés par l'établissement)."
        conf="moyenne"
    d=dict(id=n,cat=CAT[r['cat']],catL=r['cat'],nom=nom.replace('  ',' '),ile=ISL.get(r['ile'],r['ile']),lieu=r['lieu'] or '',
      tarif=str(r['tarif'] or '').replace('à ','à ').strip(),pres=(r['pres'] or '').strip(),diff=r['diff'] or '',duree=r['duree'] or '',
      note=len(r['note'] or ''),url=r['url'] or '',jours=[j.strip() for j in str(r['jour'] or '').split('/') if j.strip()],
      resa=len(r['resa'] or ''),st=st,alt=alt,just=just,conf=conf,ver=V.get(n,''))
    if c:d.update(lat=c[0],lon=c[1],q=c[2])
    out.append(d)
json.dump(out,open('/tmp/claude-0/s/121878052145/scratchpad/data/places.json','w'),ensure_ascii=False)
print(len(out),sum(1 for x in out if 'lat' in x))
