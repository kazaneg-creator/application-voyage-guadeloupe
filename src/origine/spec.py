import json,html,urllib.parse
P=json.load(open('/tmp/claude-0/s/121878052145/scratchpad/data/places.json'))
e=html.escape
def a(u,t=None):
    return f'<a href="{e(u)}" target="_blank" rel="noopener">{e(t or u.split("//")[-1][:48]+("…" if len(u.split("//")[-1])>48 else ""))}</a>' if u else '—'
audit=''.join(f"<tr><td>{p['id']}</td><td>{e(p['nom'])}</td><td>{a(p['url'])}</td><td>{e(p['st'])}</td><td>{a(p['alt'])}</td><td>{e(p['just'])}</td><td>{e(p['conf'])}</td></tr>" for p in P)
def gm(p):return 'https://www.google.com/maps/dir/?api=1&destination='+f"{p['lat']},{p['lon']}"
gps=''.join(f"<tr><td>{e(p['nom'])}</td><td>{e(p.get('q','—'))}</td><td><code>{p['lat']:.4f}, {p['lon']:.4f}</code></td><td>{a(gm(p),'Google Maps')} · {a('https://www.google.com/maps/dir/?api=1&destination='+urllib.parse.quote_plus(p['q']+', Guadeloupe'),'par nom')} · {a(f'https://www.openstreetmap.org/?mlat={p['lat']}&mlon={p['lon']}#map=15/{p['lat']}/{p['lon']}','OSM')} · {a('https://maps.apple.com/?daddr='+f"{p['lat']},{p['lon']}",'Apple')}</td><td><code>geo:{p['lat']:.4f},{p['lon']:.4f}</code></td></tr>" if p.get('lat') else f"<tr><td>{e(p['nom'])}</td><td colspan=4>Pas de lieu fixe</td></tr>" for p in P)
access={'rando':'À pied · voiture jusqu\'au parking · non accessible en fauteuil','plage':'Voiture · parking souvent saturé après 10h','marin':'Voiture + bateau ou palmes depuis la plage','nautique':'Voiture jusqu\'au port · embarquement','culture':'Voiture · accès en fauteuil à vérifier','histoire':'Voiture','marche':'À pied depuis le bourg','gouter':'À pied depuis le bourg','resto':'Voiture · réserver le soir','soiree':'Voiture · taxi au retour','insolite':'Voiture'}
gpx='<?xml version="1.0" encoding="UTF-8"?>\n<gpx version="1.1" creator="Gwada" xmlns="http://www.topografix.com/GPX/1/1">\n'+'\n'.join(f'  <wpt lat="{p["lat"]}" lon="{p["lon"]}"><name>{e(p["nom"])}</name></wpt>' for p in P if p.get('lat') and 'J9' in p['jours'])+'\n</gpx>'
leaf='''<div id="map" style="height:420px"></div>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css">
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script>
const map = L.map('map').setView([16.17, -61.5], 10);
L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
  maxZoom: 18, attribution: '© OpenStreetMap contributors'
}).addTo(map);
// places = tableau JSON {nom, lat, lon, cat, q}
places.forEach(p => L.marker([p.lat, p.lon]).addTo(map)
  .bindPopup(`<b>${p.nom}</b><br><a href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}">M'y rendre</a>`));
</script>'''
QCM=[
("Destination","Savoir quelles îles couvrir","Grande-Terre seule · Grande-Terre + Basse-Terre ⭐ · + Les Saintes ⭐ · + Marie-Galante · + Petite-Terre","Le tableau de Marc couvre déjà les 4 îles. Grande-Terre et Basse-Terre offrent le meilleur rapport découvertes/route, Les Saintes valent la journée.","Multiple"),
("Profil","Adapter les activités et le ton","En famille ⭐ · Couple · Amis · Solo","La catégorie « Activités nautiques en famille » et les notes de Marc indiquent un voyage en famille.","Unique"),
("Durée","Calibrer le programme","7 j · 10 j · 15 j ⭐ · 21 j et plus","Le programme existant compte 15 jours (J1 à J15).","Unique"),
("Budget","Filtrer et trier","Serré · Moyen ⭐ · Confort","Plus de la moitié des lieux sont gratuits. Les 3 excursions marquées XXX (Caret, Petite-Terre, plongée) se réservent à part.","Unique"),
("Rythme","Nombre d'étapes par jour","Tranquille (1) · Équilibré (2 ou 3) ⭐ · Intense","Chaleur et routes sinueuses de Basse-Terre : 2 temps forts par jour suffisent.","Unique"),
("Centres d'intérêt","Remonter les lieux pertinents","Plages ⭐ · Snorkeling ⭐ · Randonnées ⭐ · Gastronomie ⭐ · Culture · Histoire · Marchés · Soirées","Ce sont les catégories les mieux notées par Marc.","Multiple"),
("Mobilité et accessibilité","Signaler les sentiers et embarquements","Aucun besoin ⭐ · Poussette · Fauteuil","Choix par défaut. Si la réponse change, il faut masquer les randonnées et filtrer les bateaux.","Unique"),
("Transport","Distances et faisabilité","Voiture de location ⭐ · Bus et taxi · Excursions organisées","Le réseau de bus est limité. Presque tous les sites du tableau demandent une voiture.","Unique"),
("Saison et météo","Alertes pluie, cyclone, sargasses","Déc.–avril ⭐ · Mai–juin · Juil.–nov.","Le carême (saison sèche) est la période la plus sûre pour les rivières et les randonnées.","Unique"),
("Niveau physique","Masquer les sorties trop dures","Doux · Moyen ⭐ · Sportif","Moyen garde les chutes du Carbet et le Chameau. La Soufrière et les chutes Moreau sont réservées aux sportifs.","Unique"),
("Réservation","Rappels de réservation","À l'avance pour les incontournables ⭐ · Au jour le jour","Catamaran, Petite-Terre (quota de la réserve) et plongée affichent vite complet.","Unique"),
("Langue","Interface","Français ⭐ · English · Español","Les données source sont en français.","Unique"),
("Alimentation et santé","Adapter la page « À goûter »","Aucune ⭐ · Végétarien · Sans piment · Allergies","Choix par défaut. La cuisine créole est riche en fruits de mer et en piment.","Multiple"),
("Photos et visuel","Mettre en avant les spots photo","Oui, spots et couchers de soleil ⭐ · Peu importe","Marc signale plusieurs spots photo (Grande Anse, Sainte-Anne).","Unique"),
]
qcm=''.join(f"<tr><td><b>{e(q)}</b></td><td>{e(o)}</td><td>{e(opt)}</td><td>{e(j)}</td><td>{t}</td></tr>" for q,o,opt,j,t in QCM)
PHOTO=[("Plage de Grande Anse, Deshaies","Grande Anse Deshaies"),("Pointe des Châteaux","Pointe des Châteaux"),("Chutes du Carbet","Chutes du Carbet"),("La Soufrière","Soufrière Guadeloupe"),("Baie des Saintes / Fort Napoléon","Fort Napoléon Saintes"),("Îlets Pigeon, Réserve Cousteau","Îlets Pigeon"),("Mémorial ACTe","Mémorial ACTe"),("Plage de la Caravelle","Caravelle Sainte-Anne Guadeloupe"),("Petite-Terre","Petite-Terre Guadeloupe"),("Marché de Pointe-à-Pitre","Marché Saint-Antoine Pointe-à-Pitre"),("Îlet du Gosier","Îlet du Gosier"),("Anse Canot, Marie-Galante","Marie-Galante plage")]
ph=''.join(f"<tr><td>{e(n)}</td><td>{a('https://commons.wikimedia.org/w/index.php?search='+urllib.parse.quote_plus(q)+'&title=Special:MediaSearch&type=image','Wikimedia Commons')} · {a('https://unsplash.com/s/photos/'+urllib.parse.quote(q.lower().replace(' ','-')),'Unsplash')} · {a('https://www.pexels.com/search/'+urllib.parse.quote(q)+'/','Pexels')}</td><td>{e(n)} – vue d'ensemble, lumière du matin</td><td>« {e(n)}, Guadeloupe : [décrire la scène précise de l'image retenue] »</td><td>Auteur et licence (CC BY / CC BY-SA / Unsplash License) à reprendre de la page de l'image</td></tr>" for n,q in PHOTO)
nb=len(P);tri=sum('tripadvisor' in p['url'] for p in P);off=sum('Officiel' in p['st'] for p in P);nog=sum(1 for p in P if not p['url'])
cats={}
for p in P:cats[p['catL']]=cats.get(p['catL'],0)+1
catrows=''.join(f'<div class="bar"><span>{e(k)}</span><i style="width:{v/max(cats.values())*100:.0f}%"></i><b>{v}</b></div>' for k,v in sorted(cats.items(),key=lambda x:-x[1]))
isl={}
for p in P:isl[p['ile']]=isl.get(p['ile'],0)+1
islrows=''.join(f'<div class="bar"><span>{e(k)}</span><i style="width:{v/max(isl.values())*100:.0f}%"></i><b>{v}</b></div>' for k,v in sorted(isl.items(),key=lambda x:-x[1]))
APP="https://claude.ai/artifact/USVXzbwACXdbH6qemFHc3R"
H=open('/tmp/claude-0/s/121878052145/scratchpad/spec.tpl.html').read()
for k,v in dict(AUDIT=audit,GPS=gps,QCM=qcm,PHOTO=ph,CATS=catrows,ISL=islrows,NB=str(nb),TRI=str(tri),OFF=str(off),GPX=e(gpx),LEAF=e(leaf),APP=APP).items():H=H.replace('{{'+k+'}}',v)
open('/home/user/guadeloupe-spec/index.html','w').write(H)
print(nb,tri,off,nog)
