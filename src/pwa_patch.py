import os as _os
SRC = _os.path.dirname(_os.path.abspath(__file__))
ROOT = _os.path.dirname(SRC)
import os, json, hashlib
D = ROOT + '/build/pwa'
F = D + '/index.html'
import shutil; shutil.copy(ROOT + '/app/index.html', F)
S = open(F).read()
def rep(old, new, count=1):
    global S
    n = S.count(old); assert n == count, (n, old[:90]); S = S.replace(old, new)

rep('</style>', '#lmap{height:62vh;min-height:360px;border-radius:18px;overflow:hidden;z-index:0;border:1px solid var(--line);background:var(--water)}\n#lmap .leaflet-popup-content{font-family:inherit}\n.lmhome{background:#1d2b36;color:#fff;border:2px solid #fff;border-radius:8px;display:flex;align-items:center;justify-content:center}\n</style>')
# ---- en-tête : polices locales, manifeste, icônes, Leaflet ----
i = S.index('<link rel="preconnect" href="https://fonts.googleapis.com">'); j = S.index('rel="stylesheet">', i) + len('rel="stylesheet">')
S = S[:i] + '''<link rel="stylesheet" href="fonts/fonts.css">
<link rel="stylesheet" href="vendor/leaflet/leaflet.css">
<link rel="manifest" href="manifest.webmanifest">
<meta name="theme-color" content="#075E68">
<link rel="icon" type="image/png" href="icons/favicon-48.png">
<link rel="apple-touch-icon" href="icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Le carnet">
<script>if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)document.documentElement.classList.add('pwa-splash')</script>
<meta name="description" content="Carnet de route pour un voyage en Guadeloupe : programme jour par jour, carte, fiches de lieux, horaires, mode pluie. Fonctionne hors connexion.">''' + S[j:]
rep('<div class="toast" id="toast"', '<script src="vendor/leaflet/leaflet.js"></script>\n<div class="toast" id="toast"')

# ---- carte détaillée ----
rep('<div class="mapbox big" id="bigmap"></div>', '''<div class="row" style="align-items:center;margin-bottom:8px"><button class="btn sea" id="lmbtn" aria-pressed="false">Carte détaillée (OpenStreetMap)</button><button class="btn" id="lmloc" hidden>Me localiser</button><span class="mute" id="lmnote" style="font-size:13px"></span></div>
 <div id="lmap" hidden></div>
 <div class="mapbox big" id="bigmap"></div>''')
rep("  mapSVG($('bigmap'),P.filter(p=>p.lat&&mcat.has(p.cat)),{ctl:1,homes:uniqBases()});\n}", "  mapSVG($('bigmap'),P.filter(p=>p.lat&&mcat.has(p.cat)),{ctl:1,homes:uniqBases()});\n  if(lmOn)renderLM();\n}")
JS = r'''
/* ---------- version installable : carte détaillée, GPX, installation, hors-ligne ---------- */
let LM=null,LMG=null,lmOn=false,LMME=null;
function renderLM(){if(!window.L){$('lmnote').textContent='Carte détaillée indisponible.';return}
  if(!LM){LM=L.map('lmap',{zoomControl:true}).setView([16.2,-61.55],10);
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">contributeurs OpenStreetMap</a>'}).addTo(LM);
    LMG=L.layerGroup().addTo(LM);
    LM.on('popupopen',e=>{const b=e.popup.getElement().querySelector('[data-o]');if(b)b.onclick=()=>openSheet(+b.dataset.o)})}
  LMG.clearLayers();
  P.filter(p=>p.lat&&mcat.has(p.cat)).forEach(p=>L.circleMarker([p.lat,p.lon],{radius:p.gc==='a'?7:9,color:'#fff',weight:2,fillColor:isDone(p.id)?'#9aa5a8':CATS[p.cat][1],fillOpacity:p.gc==='a'?.6:.95,dashArray:p.gc==='a'?'3':null}).addTo(LMG)
    .bindPopup(`<b>${esc(p.nom)}</b><br>${esc(p.lieu||p.ile)} · ${esc(GCL[p.gc][0].toLowerCase())}<br><button class="btn" data-o="${p.id}" style="min-height:34px;margin-top:6px">Voir la fiche</button>`));
  uniqBases().forEach(b=>L.marker([b.lat,b.lon],{icon:L.divIcon({className:'lmhome',html:HOUSE,iconSize:[30,30]}),title:'Logement'}).addTo(LMG).bindPopup('<b>Logement</b><br>'+esc(b.nom)));
  $('lmnote').textContent=navigator.onLine?'':'Hors connexion : seules les zones déjà affichées restent visibles.';
  setTimeout(()=>{LM.invalidateSize();if(!LM._fit&&LMG.getLayers().length){LM.fitBounds(L.featureGroup(LMG.getLayers()).getBounds(),{padding:[18,18]});LM._fit=1}},60)}
$('lmbtn').onclick=()=>{lmOn=!lmOn;$('lmbtn').setAttribute('aria-pressed',lmOn);$('lmbtn').textContent=lmOn?'Carte simplifiée (hors ligne)':'Carte détaillée (OpenStreetMap)';$('lmap').hidden=!lmOn;$('bigmap').hidden=lmOn;$('lmloc').hidden=!lmOn;if(lmOn)renderLM()};
$('lmloc').onclick=()=>{if(!navigator.geolocation)return toast('Localisation indisponible');navigator.geolocation.getCurrentPosition(pos=>{const ll=[pos.coords.latitude,pos.coords.longitude];if(LMME)LMME.remove();LMME=L.circleMarker(ll,{radius:9,color:'#fff',weight:3,fillColor:'#1f73c2',fillOpacity:1}).addTo(LM).bindPopup('Vous êtes ici').openPopup();LM.setView(ll,13)},()=>toast('Position refusée ou introuvable'),{enableHighAccuracy:true,timeout:10000})};
function downloadFile(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500)}
let deferredInstall=null;
const isStandalone=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
function instState(){const b=$('instbtn');if(!b)return;b.hidden=false;if(isStandalone()){b.textContent='✓ Application installée sur ce téléphone';b.disabled=true;b.classList.remove('go')}}
function instHelp(){const ua=navigator.userAgent,ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1),and=/Android/.test(ua);
  const t=ios?'<ol><li>Touche le bouton <b>Partager</b> (le carré avec une flèche vers le haut), en bas ou en haut de l\'écran.</li><li>Fais défiler et choisis <b>« Sur l\'écran d\'accueil »</b>.</li><li>Touche <b>« Ajouter »</b> : l\'icône Gwada apparaît sur ton écran d\'accueil.</li></ol><p class="mute">Sur iPhone, cette option se trouve dans Safari (et dans les navigateurs récents qui proposent « Partager »).</p>'
   :and?'<ol><li>Touche le menu <b>⋮</b> en haut à droite du navigateur.</li><li>Choisis <b>« Installer l\'application »</b> ou <b>« Ajouter à l\'écran d\'accueil »</b>.</li><li>Confirme : l\'icône Gwada apparaît sur ton écran d\'accueil.</li></ol><p class="mute">Si l\'option n\'apparaît pas, l\'application est peut-être déjà installée : cherche l\'icône Gwada parmi tes applications.</p>'
   :'<ol><li>Dans Chrome ou Edge, clique sur l\'icône d\'installation à droite de la barre d\'adresse (un écran avec une flèche).</li><li>Ou ouvre le menu ⋮ puis « Installer Gwada… » / « Applications → Installer ce site ».</li></ol><p class="mute">Sur téléphone, ouvre cette page dans le navigateur du téléphone pour l\'installer.</p>';
  const d=$('sheet');d.innerHTML=`<div class="body"><h2>Installer l'application</h2>${t}<button class="btn go" id="cl">J'ai compris</button></div>`;$('cl').onclick=()=>d.close();d.showModal()}
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;instState()});
$('instbtn').onclick=async()=>{if(isStandalone())return;if(!deferredInstall)return instHelp();deferredInstall.prompt();const c=await deferredInstall.userChoice;deferredInstall=null;if(c&&c.outcome==='dismissed')toast('Installation annulée : tu peux réessayer à tout moment')};
addEventListener('appinstalled',()=>{toast('Application installée');deferredInstall=null;setTimeout(instState,300)});
instState();
addEventListener('offline',()=>toast('Hors connexion : l\'application continue de fonctionner'));
addEventListener('online',()=>toast('Connexion retrouvée'));
if('serviceWorker' in navigator&&/^https?:/.test(location.protocol))addEventListener('load',()=>navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(r=>{r.onupdatefound=()=>{const w=r.installing;w&&w.addEventListener('statechange',()=>{if(w.state==='installed'&&navigator.serviceWorker.controller)toast('Nouvelle version installée : elle s\'affichera à la prochaine ouverture')})}}).catch(()=>{}));
'''
JSHD = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'pwa_hd.js')).read()
rep('/* ---------- fiche ---------- */', JS + JSHD + '\n/* ---------- fiche ---------- */')

# ---- GPX : vrai fichier ----
rep("  navigator.clipboard?.writeText(x).then(()=>toast('GPX copié : colle-le dans un fichier .gpx'),()=>showText(x)) ?? showText(x);",
    "  downloadFile(name.replace(/[^\\w\\u00C0-\\u017F-]+/g,'_')+'.gpx',x,'application/gpx+xml');toast('Fichier GPX téléchargé : ouvre-le avec OsmAnd, Maps.me ou Garmin');")
S = S.replace('Copier la trace GPX du jour', 'Télécharger la trace GPX du jour').replace('Copier le GPX des favoris', 'Télécharger le GPX des favoris')

# ---- aide à l'installation dans Pratique ----
rep('<!--pwa-install-->', '''<section class="ptinst"><span class="pti ptlogo"><img src="img/logo/le-carnet-192.jpg" alt="" width="52" height="52"></span><h2>Installer sur mon téléphone</h2>
    <p>Une fois installée, l'application s'ouvre depuis l'écran d'accueil et fonctionne <b>sans connexion</b> : programme, fiches, carte simplifiée, horaires et images. La carte détaillée garde les zones déjà consultées.</p>
    <button class="btn go" id="instbtn">Installer l'application</button>
    <ul><li><b>iPhone (Safari) :</b> bouton Partager, puis « Sur l'écran d'accueil ».</li><li><b>Android (Chrome) :</b> menu ⋮, puis « Installer l'application » ou « Ajouter à l'écran d'accueil ».</li></ul>
    <p style="font-size:13px;margin-top:6px">Conseil : ouvre une fois la carte détaillée sur les zones du séjour avec le wifi de l'hébergement, pour les garder hors connexion.</p>
    <div class="pthd"><button class="btn" id="hdbtn" type="button">Télécharger les cartes HD (environ 2,5 Mo)</button><p id="hdst" role="status" style="font-size:13px;margin:6px 0 0">Les fonds de carte de base sont déjà disponibles hors connexion. Les vues très zoomées (tuiles HD) se gardent dès qu'elles ont été affichées une fois ; ce bouton les récupère toutes avant le départ.</p></div></section>''')
open(F, 'w').write(S)

# ---- manifeste ----
json.dump({"name": "Gwada, carnet de route", "short_name": "Le carnet", "description": "Programme, carte et fiches pour un voyage en Guadeloupe, utilisable hors connexion.",
  "lang": "fr", "start_url": "./index.html", "scope": "./", "display": "standalone", "orientation": "portrait",
  "background_color": "#00217D", "theme_color": "#075E68",
  "icons": [{"src": "icons/icon-192.png", "sizes": "192x192", "type": "image/png"}, {"src": "icons/icon-512.png", "sizes": "512x512", "type": "image/png"},
            {"src": "icons/maskable-512.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable"}]},
  open(D + '/manifest.webmanifest', 'w'), ensure_ascii=False, indent=1)

# ---- service worker ----
files = []
for root, _, fs in os.walk(D):
    for f in fs:
        rel = os.path.relpath(os.path.join(root, f), D)
        if rel in ('sw.js', 'LISEZ-MOI.md') or rel.endswith('LICENSE'): continue
        if rel.replace(os.sep, '/').startswith('img/fond/hd/'): continue  # tuiles HD gardées au fil de l'eau (choix de l'utilisateur, 22/12/2026)
        if rel.replace(os.sep, '/').startswith('img/x/'): continue  # photos HD : tablette et ordinateur seulement, avec du réseau (choix de l'utilisateur, 24/12/2026)
        files.append('./' + rel.replace(os.sep, '/'))
files.sort()
h = hashlib.sha1(b''.join(open(os.path.join(D, f[2:]), 'rb').read() for f in files)).hexdigest()[:8]
SW = f'''/* Service worker de « Gwada, carnet de route » : hors-ligne. Version calculée sur le contenu : {h} */
const VERSION = 'gwada-{h}';
const TILES = 'gwada-tuiles';
const HD = 'gwada-cartes-hd';
const MAX_TILES = 2500;   // tuiles consultées gardées hors ligne (environ 40 Mo)
const CORE = {json.dumps(['./'] + files, ensure_ascii=False)};

self.addEventListener('install', e => {{
  // cache: 'reload' : prendre les fichiers sur le serveur, pas dans le cache HTTP du navigateur (sinon une ancienne page peut être gardée)
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE.map(u => new Request(u, {{ cache: 'reload' }})))).then(() => self.skipWaiting()));
}});
self.addEventListener('activate', e => {{
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== VERSION && k !== TILES && k !== HD).map(k => caches.delete(k)))).then(() => self.clients.claim()));
}});
async function trim() {{
  const c = await caches.open(TILES); const k = await c.keys();
  for (let i = 0; i < k.length - MAX_TILES; i++) await c.delete(k[i]);
}}
self.addEventListener('fetch', e => {{
  const req = e.request; if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.pathname.includes('/img/fond/hd/')) {{
    // tuiles HD des fonds IGN : gardées dès qu'elles ont été vues (cache qui survit aux mises à jour)
    e.respondWith(caches.open(HD).then(async c => {{
      const hit = await c.match(req, {{ ignoreSearch: true }}); if (hit) return hit;
      try {{ const res = await fetch(req); if (res.ok) c.put(req, res.clone()); return res; }}
      catch (err) {{ return new Response('', {{ status: 504 }}); }}
    }}));
    return;
  }}
  if (url.pathname.includes('/img/x/')) {{
    // photos HD : réseau seulement ; sans réseau, l'appli garde la taille moyenne
    e.respondWith(fetch(req).catch(() => new Response('', {{ status: 504 }})));
    return;
  }}
  if (url.hostname === 'tile.openstreetmap.org') {{
    // tuiles : uniquement celles que l'utilisateur affiche (pas de téléchargement massif, règle OSM)
    e.respondWith(caches.open(TILES).then(async c => {{
      const hit = await c.match(req); if (hit) return hit;
      try {{ const res = await fetch(req); if (res.ok) {{ c.put(req, res.clone()); trim(); }} return res; }}
      catch (err) {{ return new Response('', {{ status: 504 }}); }}
    }}));
    return;
  }}
  if (url.origin !== location.origin) return;
  if (req.mode === 'navigate') {{
    // page : d'abord le réseau (version la plus récente), sinon la copie hors ligne
    // au-delà de 4 s (réseau faible), on affiche la copie hors ligne
    e.respondWith((async () => {{
      try {{
        const res = await Promise.race([fetch(req, {{ cache: 'no-cache' }}), new Promise((_, no) => setTimeout(no, 4000))]);
        if (res.ok) {{ const copy = res.clone(); caches.open(VERSION).then(c => c.put('./index.html', copy)); }}
        return res;
      }} catch (err) {{
        return (await caches.match('./index.html', {{ ignoreSearch: true }})) || (await caches.match('./')) || Response.error();
      }}
    }})());
    return;
  }}
  e.respondWith(caches.match(req, {{ ignoreSearch: true }}).then(hit => hit || fetch(req).then(res => {{
    if (res.ok) {{ const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }}
    return res;
  }}).catch(() => req.mode === 'navigate' ? caches.match('./index.html') : new Response('', {{ status: 504 }}))));
}});
'''
open(D + '/sw.js', 'w').write(SW)
print('ok', len(files), 'files, version', h)

# ---- écran d'ouverture (application installée) et logo de la carte d'installation ----
S = open(F).read()
rep('<div class="toast" id="toast"', '<div id="splash" aria-hidden="true"><img src="img/logo/le-carnet-marge-512.jpg" alt="" width="512" height="512"></div>\n<div class="toast" id="toast"')
rep('</style>', '#splash{display:none;position:fixed;inset:0;z-index:9999;background:#00217D;place-items:center;transition:opacity .45s}.pwa-splash #splash{display:grid}#splash img{width:min(72vw,360px);height:auto;border-radius:28px;box-shadow:0 18px 50px rgba(0,0,0,.35)}#splash.out{opacity:0}\n.ptinst .ptlogo{width:52px;height:52px;background:none;padding:0;overflow:hidden;border-radius:14px}.ptinst .ptlogo img{display:block;width:52px;height:52px}#instbtn:disabled{background:rgba(255,255,255,.12);color:#cfeeea;border:1px solid rgba(255,255,255,.35);opacity:1}\n</style>')
rep('/* ---------- routage ---------- */', "{const sp=document.getElementById('splash');if(sp&&document.documentElement.classList.contains('pwa-splash')){const t0=Date.now(),go=()=>setTimeout(()=>{sp.classList.add('out');setTimeout(()=>sp.remove(),500)},Math.max(0,900-(Date.now()-t0)));document.readyState==='complete'?go():addEventListener('load',go)}else if(sp)sp.remove()}\n/* ---------- routage ---------- */")
open(F, 'w').write(S); print('splash ok')
