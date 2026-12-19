import json,re
S='/tmp/claude-0/s/121878052145/scratchpad/'
P=json.load(open(S+'data/places.json'))
# id: (lat, lon, précision, requête/étiquette, nom trouvé dans Overture)
# précision : 'v' = point exact trouvé (OSM/Overture) ; 'p' = probable (entrée proche, à confirmer) ; 'a' = approximatif (non trouvé)
U={2:(16.35635,-61.62761,'v',"Îlet à Caret (départ des bateaux : Sainte-Rose)","Îlet à Caret"),
3:(16.22030,-61.52856,'v',"Marina Bas-du-Fort, Pointe-à-Pitre","Marina Bas-du-Fort"),
4:(16.33779,-61.50705,'v',"Bel'Mangrov, Port de Vieux-Bourg, Morne-à-l'Eau","Bel'Mangrov les VTT des Mers"),
5:(16.33535,-61.70013,'p',"Bord de mer de Sainte-Rose","Mangrov Ecotour (bord de mer)"),
6:(16.33535,-61.70013,'p',"Bord de mer de Sainte-Rose","bord de mer de Sainte-Rose"),
7:(15.87525,-61.58219,'v',"Fort Napoléon des Saintes","Fort Napoléon des Saintes"),
8:(16.20757,-61.77988,'v',"La Maison du Cacao, Grande Plaine, Pointe-Noire","La Maison du Cacao"),
9:(16.08288,-61.58816,'v',"Plantation Grand Café, Belair, Capesterre-Belle-Eau","Plantation Grand Café"),
10:(16.00686,-61.73736,'v',"Distillerie Bologne, Rivière des Pères, Basse-Terre","Distillerie Bologne"),
12:(16.24050,-61.53536,'v',"Rue Frébault, Pointe-à-Pitre","La Rue Frébault"),
13:(16.23644,-61.53604,'v',"Musée Saint-John Perse, Pointe-à-Pitre","Musée municipal Saint-John Perse"),
14:(16.23135,-61.53362,'v',"Mémorial ACTe, Darboussier, Pointe-à-Pitre","Mémorial Acte"),
15:(16.16997,-61.63161,'v',"Jardin de Valombreuse, Petit-Bourg","Jardin Botanique de Valombreuse"),
16:(16.23728,-61.53397,'v',"Place de la Victoire, Pointe-à-Pitre","Place de la Victoire"),
17:(16.22293,-61.38227,'v',"Fabienne Youyoutte, 11 rue Bastaraud, Sainte-Anne","Fabienne Youyoutte"),
21:(16.05615,-61.57198,'v',"La Maniocrie de Germaine, Îlet Pérou, Capesterre-Belle-Eau","La Maniocrie de Germaine"),
22:(16.24925,-61.18093,'v',"Plage de la Pointe des Châteaux (parking)","Plage de Pointe des Châteaux"),
23:(16.08897,-61.76875,'v',"Anse à la Barque, Bouillante","Anse à la Barque (baie)"),
24:(16.18079,-61.75724,'v',"Parc des Mamelles, Zoo de Guadeloupe, Bouillante","Parc des Mamelles, le Zoo de Guadeloupe"),
25:(16.29930,-61.79789,'v',"Jardin botanique de Deshaies","Jardin Botanique de Deshaies"),
26:(16.35635,-61.62761,'v',"Îlet à Caret (départ des bateaux : Sainte-Rose)","Îlet à Caret"),
27:(16.19913,-61.49106,'v',"Îlet du Gosier","Îlet du Gosier"),
28:(15.98190,-61.30539,'v',"Plage de l'Anse Canot, Saint-Louis, Marie-Galante","Plage de l'Anse Canot"),
29:(15.99310,-61.72975,'v',"Marché de Basse-Terre","Marché de Basse-Terre"),
30:(16.20577,-61.49691,'p',"Marché du Gosier","Marché du Gosier"),
31:(16.23730,-61.53628,'v',"Marché couvert Saint-Antoine, rue Peynier, Pointe-à-Pitre","Marché Couvert"),
32:(16.22716,-61.37910,'v',"Marché nocturne, place Hermann Songeons, Sainte-Anne","Marché nocturne de Sainte Anne"),
33:(15.87234,-61.57151,'v',"Plage de Pompierre, Terre-de-Haut","Plage de Pompierre"),
34:(15.86355,-61.59887,'v',"Plage du Pain de Sucre, Terre-de-Haut","Plage du Pain de Sucre"),
35:(16.17235,-61.77656,'v',"Plage de Malendure, Bouillante","Plage de Malendure"),
36:(16.48404,-61.50143,'v',"Plage de l'Anse Laborde, Anse-Bertrand","Plage de l'Anse Laborde"),
37:(16.32213,-61.78859,'v',"Plage de Grande Anse, Deshaies","Plage de Grande Anse"),
38:(16.20473,-61.49479,'v',"Plage de la Datcha, Le Gosier","Plage de la Datcha"),
39:(16.20930,-61.42577,'v',"Plage de Petit-Havre, Le Gosier","Plage de Petit-Havre"),
40:(16.42288,-61.53326,'v',"Plage du Souffleur, Port-Louis","Plage du Souffleur"),
41:(16.22257,-61.38024,'p',"Plage municipale du bourg, Sainte-Anne","Plage municipale (Kontiki)"),
42:(16.21771,-61.39564,'v',"Plage de la Caravelle, Sainte-Anne","Plage de la Caravelle"),
43:(16.25286,-61.26820,'v',"Marina de Saint-François","Marina Saint-François"),
44:(16.17090,-61.68826,'p',"Cascade Corossol, Route de la Traversée","Cascade Corossol"),
45:(15.85815,-61.59527,'v',"Le Chameau, Terre-de-Haut","Le Chameau (sommet)"),
46:(16.03855,-61.63693,'p',"Accueil des Chutes du Carbet, Route des Chutes, Capesterre-Belle-Eau","Les chutes du Carbet (accueil)"),
47:(16.01808,-61.66607,'v',"Bassin Bleu, Gourbeyre","Bassin bleu"),
48:(16.10462,-61.64461,'p',"Chutes de Moreau, Goyave","Chutes De Moreau"),
49:(16.17820,-61.68150,'v',"Cascade aux Écrevisses, Route de la Traversée","Cascade aux Écrevisses"),
50:(16.19239,-61.62473,'p',"Saut de la Lézarde, Petit-Bourg","La Lézarde (rivière)"),
51:(16.03208,-61.68077,'p',"Bains Jaunes, Saint-Claude (départ du sentier de la Soufrière)","Bain Jaune"),
52:(16.42288,-61.53326,'p',"Kabana Beach, Plage du Souffleur, Port-Louis","Plage du Souffleur (restaurant non trouvé)"),
53:(16.33889,-61.78174,'v',"Le Chill, Plage de la Perle, Deshaies","CHILL Restaurant Bar"),
54:(16.30558,-61.79484,'v',"Paradise Kafé, Deshaies","Paradise Kafé"),
55:(16.16788,-61.77617,'p',"La Touna, Pigeon, Bouillante","La Touna"),
56:(16.24154,-61.32975,'p',"Le Balaou, Sainte-Anne","Le Balaou restaurant"),
58:(16.21252,-61.78198,'v',"Restaurant Le Reflet, Plage Caraïbes, Pointe-Noire","Restaurant Le Reflet"),
59:(16.46373,-61.45030,'p',"Restaurant Chez Coco, Porte d'Enfer, Anse-Bertrand","Restaurant Chez Coco"),
60:(16.25109,-61.26961,'v',"Le Mabouya dans la Bouteille, Saint-François","Le Mabouya dans la Bouteille"),
61:(16.17235,-61.77656,'v',"Plage de Malendure, Bouillante","Plage de Malendure"),
62:(16.16783,-61.79010,'v',"Îlets Pigeon, Bouillante","Îlets Pigeon"),
63:(16.17235,-61.77656,'v',"Plage de Malendure, Bouillante","Plage de Malendure"),
64:(16.25107,-61.27274,'v',"Tiki Bar 971, Saint-François","Tiki Bar 971"),
65:(16.08633,-61.57143,'v',"Rhumerie Karukera, Marquisat de Sainte-Marie, Capesterre-Belle-Eau","Rhumerie Karukera"),
67:(16.20713,-61.50686,'v',"La Rhumerie, La Créole Beach, Le Gosier","La Rhumerie"),
68:(16.37906,-61.49273,'v',"Les Marches aux Esclaves, Petit-Canal","Les Marches Aux Esclaves"),
69:(15.96980,-61.64221,'v',"Parc archéologique des Roches Gravées, Trois-Rivières","Parc Archéologique des Roches Gravées"),
}
FIX={4:dict(lieu="Morne-à-l'Eau",fix="Le tableau indique Sainte-Anne, mais le départ se fait au port de Vieux-Bourg (Morne-à-l'Eau) selon Overture Maps [à confirmer à la réservation]."),
65:dict(lieu="Capesterre-Belle-Eau",ile="Basse-Terre",fix="Le tableau indique Le Moule, mais la rhumerie se trouve au Marquisat de Sainte-Marie, à Capesterre-Belle-Eau (Basse-Terre)."),
17:dict(fix="Adresse confirmée à Sainte-Anne (11 rue Bastaraud). Le lien TripAdvisor du tableau renvoie vers une autre boutique, à Pointe-à-Pitre."),
51:dict(fix="Point de départ : parking des Bains Jaunes. La route continue jusqu'à la Savane à Mulets [à vérifier sur place]."),
46:dict(fix="Point : aire d'accueil des chutes. Le pied de la 2e chute est interdit d'accès."),
13:dict(fix="Point : bâtiment du musée (fermé). L'exposition temporaire a lieu au Pavillon de la Ville."),
2:dict(fix="Le point indique l'îlet. Les bateaux partent de Sainte-Rose ou du Lamentin, selon le prestataire."),
26:dict(fix="Le point indique l'îlet. Les bateaux partent de Sainte-Rose ou du Lamentin, selon le prestataire.")}
n={'v':0,'p':0,'a':0}
for p in P:
    i=p['id']
    if i in U:
        la,lo,g,q,src=U[i];p.update(lat=la,lon=lo,gc=g,q=q,src=src)
    elif 'lat' in p: p.update(gc='a',src='')
    if i in FIX:p.update(FIX[i])
    if 'gc' in p:n[p['gc']]+=1
json.dump(P,open(S+'data/places.json','w'),ensure_ascii=False)
print(n)
h='/home/user/guadeloupe-app/index.html';s=open(h).read()
s=re.sub(r'^const P=.*$',lambda m:'const P='+json.dumps(P,ensure_ascii=False)+';',s,count=1,flags=re.M)
open(h,'w').write(s)
