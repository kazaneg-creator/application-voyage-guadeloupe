"""Page « Photos à recréer » : python3 docs/photos-a-recreer/gen.py → index.html + img/ (images actuelles, comme modèles)"""
import json, os, re, shutil
R = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'); os.chdir(R)
S = open('app/index.html').read()
P = {}
for m in re.finditer(r'"id":\s*(\d+),\s*"nom":\s*"([^"]+)"', S): P.setdefault(int(m[1]), m[2])
if len(P) < 60:
    for p in json.JSONDecoder().raw_decode(S[S.index('const P=[') + 8:])[0]: P[p['id']] = p['nom']
G = [
 ('Mer et bateaux', {
  2: "Catamaran blanc au mouillage, eau turquoise transparente avec reflets de lumière sur le fond, banc de sable blanc avec un peu de végétation à droite, deux nageurs au loin, montagnes vertes à l'horizon, ciel bleu avec des nuages blancs.",
  3: "À bord d'un bateau à fond de verre : grande vitre dans le plancher, bordée d'un cadre bleu, à travers laquelle on voit des coraux et des poissons. Quelques passagers penchés au-dessus, vus de dos ou de profil, mer turquoise en arrière-plan.",
  4: "Une personne avec gilet de sauvetage pédale sur un vélo flottant blanc à deux flotteurs, une autre plus loin, sur une eau verte et calme le long des racines de palétuviers, mangrove dense, lumière du matin.",
  5: "Kayak jaune à deux places vu de l'arrière, deux personnes en gilet, dans un étroit passage d'eau calme sous une voûte de palétuviers aux racines emmêlées, lumière dorée au bout du tunnel végétal.",
  6: "Femme debout sur une planche de paddle, gilet de sauvetage, vue de profil, eau lisse et transparente au petit matin, mangrove en arrière-plan, montagnes dans la brume, ciel doux rosé.",
  26: "Vue aérienne d'un tout petit îlet : langue de sable blanc ovale avec un peu de végétation basse et un abri de bois, posée dans un lagon turquoise parsemé de coraux sombres, deux baigneurs minuscules.",
  27: "Îlet couvert de cocotiers vu depuis la mer, phare rouge et blanc au centre qui dépasse des arbres, petite plage claire et ponton, mer bleue au premier plan, ciel bleu avec quelques nuages.",
  35: "Sous l'eau peu profonde et claire : tortue verte qui nage au-dessus d'un herbier marin au premier plan, nageur avec masque, tuba et palmes un peu plus loin, qui garde ses distances, rayons de lumière.",
  43: "Grand iguane gris-vert de profil sur un rocher calcaire au premier plan, net dans les moindres écailles, lagon turquoise et catamaran blanc au mouillage en arrière-plan, îlet bas à l'horizon.",
  61: "Plongeur avec bouteille au-dessus d'un récif corallien, gorgones, éponges et corail cerveau au premier plan, banc de poissons jaunes et bleus, eau bleu profond traversée de rayons de lumière.",
  62: "Vue aérienne de deux îlets rocheux couverts de végétation, séparés par un étroit passage d'eau turquoise, un petit bateau, côte montagneuse et verte en arrière-plan avec des nuages sur les sommets.",
  63: "Masque, tuba bleu et palmes jaunes posés sur un sable volcanique gris foncé, petites vagues juste derrière, îlets et quelques bateaux à l'horizon, ciel bleu.",
 }),
 ('Plages et rivages', {
  22: "Croix de pierre claire sur son socle, en haut d'un promontoire rocheux battu par le vent, lever de soleil orange sur l'océan, rochers découpés dans les vagues, nuages colorés.",
  23: "Anse profonde et calme vue d'en haut, colline très verte bordée de cocotiers, quelques voiliers et barques au mouillage, eau bleu-vert, bougainvilliers roses au bord de l'image, petit phare blanc sur la pointe.",
  28: "Plage de sable clair à l'ombre d'un grand raisinier dont les branches encadrent l'image, eau turquoise calme, pointe rocheuse couverte de verdure, un voilier au mouillage.",
  33: "Baie abritée bordée de cocotiers, sable clair ombragé, abri de bois avec table de pique-nique à gauche, eau calme turquoise, deux petits îlets verts à la sortie de la baie.",
  34: "Colline arrondie aux parois de roche en colonnes verticales, couverte de végétation, au-dessus d'une petite crique d'eau transparente, cocotiers et quelques toits au bord du sable, un voilier à gauche.",
  36: "Vagues turquoise et blanches de l'Atlantique qui se brisent sur un récif, plage sauvage de sable clair entre des rochers calcaires sombres, végétation basse couchée par le vent, ciel bleu nuageux.",
  37: "Grande plage de sable doré au coucher du soleil, soleil orange qui touche l'horizon, vagues douces, colline sombre au bout de la plage, palmes au premier plan en haut de l'image, deux promeneurs au loin.",
  38: "Plage au crépuscule, ciel violet et rose, deux cocotiers en silhouette de chaque côté, deux personnes en silhouette au bord de l'eau, voiliers au mouillage, îlet avec son phare éclairé au loin.",
  39: "Barque de pêche en bois peinte en bleu et rouge, filets à l'intérieur, tirée sur le sable à l'ombre d'un raisinier, petite anse d'eau claire, rochers à droite, deux autres barques sur l'eau.",
  40: "Longue plage de sable blanc vue de légèrement au-dessus, lagon turquoise à droite, raisiniers et abris de bois à gauche, deux kayaks rouge et jaune sur le sable, montagnes bleutées à l'horizon.",
  41: "Bord de mer d'un bourg la nuit, cocotiers et petits restaurants éclairés, lumières chaudes qui se reflètent sur l'eau calme, quelques silhouettes sur le sable, ciel bleu nuit.",
  42: "Cocotiers penchés au-dessus d'un sable très blanc, ombres de palmes sur la plage, eau turquoise peu profonde, une planche à voile à la voile rouge sur le lagon, ciel bleu, petits nuages.",
 }),
 ('Rivières, cascades et montagne', {
  11: "Route étroite et sinueuse, chaussée mouillée, au milieu d'une forêt tropicale très dense, fougères arborescentes et lianes de chaque côté, rayons de lumière dans une brume légère, aucune voiture.",
  24: "Passerelle suspendue en bois et cordages, vue dans l'axe, à travers la cime des arbres de la forêt tropicale, une personne avec sac à dos au loin, plateforme dans un grand arbre, montagnes vertes.",
  44: "Rivière claire et peu profonde entre des rochers couverts de mousse, forêt tropicale dense, grandes feuilles et fougères, taches de lumière sur l'eau, ambiance calme.",
  45: "Randonneuse de dos avec sac à dos, à côté d'une petite tour de pierre en ruine, vue très large depuis un sommet sur une baie bleue, des îles vertes et des voiliers, ciel lumineux.",
  46: "Très haute cascade fine qui tombe d'une falaise verte et abrupte, forêt tropicale immense, nuages et brume accrochés en haut, feuillage sombre qui encadre l'image, la cascade bien au centre.",
  47: "Bassin naturel d'eau turquoise transparente entre de grosses roches volcaniques lisses, petite cascade qui s'y jette, fougères et feuillage, galets visibles au fond, lumière filtrée.",
  48: "Cascade qui descend en plusieurs paliers sur une paroi de roche sombre, gros rochers au pied, végétation tropicale dense de chaque côté, un coin de ciel bleu en haut.",
  49: "Cascade large et peu haute qui tombe dans une vasque verte, deux baigneurs au loin, galets et rochers mouillés au premier plan, forêt tropicale tout autour, lumière douce.",
  50: "Cascade puissante qui tombe dans un grand bassin vert profond, paroi creusée d'où pendent lianes et fougères, forêt dense, personne dans l'eau, ambiance sauvage.",
  51: "Deux randonneurs de dos, vestes jaune et rouge, sur un sentier de pierres qui monte vers le dôme d'un volcan, végétation rase et broméliacées, nuages et fumerolles au sommet, coin de ciel bleu.",
 }),
 ('Culture, jardins et villes', {
  7: "Vieux canon de fer sur les remparts de pierre d'un fort, agaves et cactus à gauche, vue plongeante sur une baie bleue pleine de voiliers, village aux toits rouges, collines vertes, ciel lumineux.",
  8: "Cabosse de cacao jaune ouverte montrant ses graines blanches, une cabosse rouge entière, bol en bois rempli de fèves brunes, sur une table de bois, cacaoyer flou en arrière-plan, gros plan très détaillé.",
  9: "Allée de terre dans une bananeraie, gros régime de bananes vertes avec sa fleur violette au premier plan, tracteur tirant une remorque de visiteurs au milieu, montagne dans les nuages.",
  10: "Distillerie de rhum aux toits verts et cuves métalliques, au milieu des champs de canne à sucre, légère vapeur de cheminée, montagnes couvertes de nuages derrière, lumière de fin de matinée, aucune enseigne.",
  12: "Danseuse en jupe rouge ample qui tourne et haut blanc, trois joueurs de tambour ka assis derrière elle, rue piétonne aux vieilles maisons créoles à volets colorés, quelques passants, énergie joyeuse.",
  13: "Grande maison coloniale jaune à étage, galeries et balcons en ferronnerie blanche, toit rouge, grille en fer et palmiers, fleurs rouges, ciel bleu, vue de trois quarts.",
  14: "Grand bâtiment contemporain au bord de l'eau, longue façade noire enveloppée d'une résille métallique argentée ajourée comme des racines, esplanade claire avec palmiers, deux passants, ciel bleu, aucune inscription.",
  15: "Rose de porcelaine et héliconias rouges au premier plan, petit train touristique vert sur une allée qui serpente dans un jardin tropical luxuriant, palmiers, gouttes de pluie sur les feuilles.",
  25: "Deux aras rouges, bleus et jaunes côte à côte sur une branche, plumes très détaillées, jardin tropical avec une petite cascade et un bassin flous en arrière-plan, grandes feuilles vertes.",
  68: "Large escalier de pierre ancien qui monte entre deux murs de pierre moussus, grands arbres au-dessus, lumière douce, atmosphère de recueillement, personne sur l'image.",
  69: "Gros rocher volcanique dans la forêt, gravé de visages simples amérindiens (cercles, yeux, bouche), mousse et lichen, racines et fougères autour, lumière rasante qui révèle les gravures.",
 }),
 ('Marchés et petites douceurs', {
  16: "Bokit : pain rond frit doré, garni de morue émiettée, salade, tomate et oignon, dans un papier blanc, gros plan, place animée avec un grand arbre et des parasols flous derrière.",
  17: "Pot en carton blanc avec trois boules de sorbet : goyave rose, coco blanche, passion jaune, fruits frais coupés autour (goyave, fruit de la passion, corossol), vitrine de glacier floue derrière.",
  18: "Verre de jus de canne vert clair avec glaçons et citron vert, noix de coco verte ouverte avec une paille, morceaux de canne à sucre sur une table de bois, mer bleue floue derrière.",
  19: "Deux gobelets en carton : glace pilée au sirop rouge et sorbet coco blanc, sorbetière traditionnelle en bois à manivelle derrière, demi-noix de coco, lumière du soleil.",
  20: "Petites tartelettes dorées fourrées à la confiture de coco, une ouverte montrant la garniture, assiette en bois sur un tissu madras rouge et jaune, baie avec voiliers floue derrière.",
  21: "Main qui retourne à la spatule une galette de manioc blanche sur une grande plaque noire, racines de manioc et pile de galettes à côté, atelier traditionnel en bois.",
  29: "Marché couvert de jour : vendeuse avec foulard madras derrière un étal d'ananas, mangues et bananes, charpente en bois, clients de dos, couleurs vives, lumière naturelle.",
  30: "Marché du soir au bord de l'eau : stands sous des tentes blanches éclairées, paniers tressés et fruits, promeneurs de dos, cocotiers, ciel bleu nuit.",
  31: "Halle de marché en fer : vendeuse souriante en tenue créole, étal d'épices en tas jaunes, orange et rouges, bâtons de cannelle et gousses de vanille au premier plan, clients flous.",
  32: "Marché du soir : femme en tablier madras qui sort des accras dorés d'une grande bassine d'huile, plateau d'accras au premier plan, ampoules chaudes et stands flous derrière.",
 }),
 ('Restaurants, bars et soirées', {
  52: "Petit bar de plage en planches de bois à l'ombre d'un grand arbre, tabourets, quelques clients de dos, fauteuils jaune et turquoise, tonneaux, kayaks colorés et mer turquoise derrière.",
  53: "Cocktail rouge avec tranche d'ananas et fleur d'hibiscus, verre de ti-punch au citron vert, bol d'accras sur une table en bois, plage et vagues floues derrière, palme en haut.",
  54: "Terrasse de restaurant en bois au-dessus de la mer à la tombée du jour, cocktail orange avec fleur rouge sur la table, lanterne allumée, ciel rose et violet, voiliers dans la baie.",
  55: "Demi-langouste grillée aux herbes dans une assiette blanche ovale, citron vert, table en bois face à la mer, soleil couchant orange entre deux îlets à l'horizon.",
  56: "Table dressée sous une paillote, salade fraîche et carafe d'eau, banquette aux coussins bleus, vue sur une plage de sable blanc, cocotiers et lagon turquoise.",
  57: "Assiette creuse de dombrés dans une sauce rouge épicée, deux ouassous (grosses crevettes d'eau douce) sur le dessus, ciboulette, serviette madras, gros plan appétissant.",
  58: "Filet de poisson grillé avec marques de grill, riz jaune, gratin de légumes et petit bol de sauce chien aux herbes, assiette bleu clair, terrasse verdoyante floue.",
  59: "Assiette créole vue de dessus : poulet boucané, riz aux haricots rouges, bananes plantain frites, crudités râpées, citron vert, sauce piquante à part, nappe madras rouge et jaune.",
  60: "Pavé de poisson blanc doré sur une purée orange, légumes rôtis, trait de sauce jaune aux fruits de la passion, belle assiette de restaurant, bougie et ambiance du soir floues.",
  64: "Cocktail dans un verre sculpté en bois sombre, ananas et fleur rouge, sur un comptoir verni ; derrière, flou, un guitariste joue devant quelques clients, lanternes tressées et lumières chaudes.",
  65: "Trois verres à dégustation sur un tonneau, rhum blanc, doré et ambré, main qui verse le dernier avec une bouteille sans étiquette, chai de fûts de chêne sombre derrière.",
  66: "Soirée léwoz en plein air la nuit : joueurs de tambour ka au premier plan de dos, danseuse en robe blanche qui tourne au centre, public en cercle, guirlande d'ampoules.",
  67: "Barman en chemise blanche, regard baissé, qui verse un cocktail clair au shaker dans une coupe, bar chic aux étagères éclairées en ambre, piano à queue flou, bouteilles sans marque lisible.",
 }),
]
GRAND = {7: "Accueil, plein écran", 26: "Accueil, plein écran", 37: "Accueil, plein écran", 46: "Accueil, plein écran", 22: "Lieux, grand bandeau", 51: "Lieux, grand bandeau"}
ids = sorted(i for _, d in G for i in d); assert ids == list(range(2, 70)), set(range(2, 70)) ^ set(ids)
D = [{'g': g, 'l': [[i, P[i], t, GRAND.get(i, '')] for i, t in d.items()]} for g, d in G]
os.makedirs('docs/photos-a-recreer/img', exist_ok=True)
for i in ids: shutil.copy(f'app/img/{i}.jpg', f'docs/photos-a-recreer/img/{i}.jpg')
H = open('docs/photos-a-recreer/modele.html').read()
open('docs/photos-a-recreer/index.html', 'w').write(H.replace('/*DATA*/[]', json.dumps(D, ensure_ascii=False).replace('</', '<\\/')))
print(len(ids), 'photos')
