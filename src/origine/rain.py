p='/home/user/guadeloupe-app/index.html';s=open(p).read()
R=[
('<div class="top"><div><h1>Gwada, carnet de route</h1>','<div class="top"><div style="flex:1"><h1>Gwada, carnet de route</h1>'),
('Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante</p></div></div>','Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante</p></div><button class="rainbtn" id="rain" aria-pressed="false"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v7a2 2 0 0 0 4 0"/><path d="M7 3.5v.5M17 3.5v.5"/></svg><span>Il pleut</span></button></div>'),
('<main>\n','<main>\n<div class="rainbar" id="rainbar" hidden><div><b>Mode pluie activé.</b> Les lieux à l\'abri passent en premier. Rivières et sentiers sont signalés : <b>une crue peut arriver d\'un coup s\'il pleut sur les hauteurs, même sous un ciel bleu.</b></div><button class="btn" id="rainoff">Désactiver</button></div>\n'),
('<div class="row" style="margin-top:12px"><button class="btn" id="gpxday">Copier la trace GPX du jour</button></div></div>','<div class="row" style="margin-top:12px"><button class="btn" id="gpxday">Copier la trace GPX du jour</button><button class="btn sea" id="rainday">Il pleut aujourd\'hui ?</button></div>\n  <div id="planb"></div></div>'),
('<option value="pref">Pour vous</option>','<option value="pluie">À l\'abri d\'abord</option><option value="pref">Pour vous</option>'),
('.toast{position:fixed',""".rainbtn{display:flex;align-items:center;gap:6px;min-height:44px;padding:0 14px;border-radius:999px;border:2px solid #cfeeea;background:transparent;color:#fff;font-weight:600}
.rainbtn[aria-pressed=true]{background:#fff;color:var(--sea);border-color:#fff}
.rainbar{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;background:light-dark(#e4eefb,#152a44);border-left:5px solid #3b6fb6;border-radius:12px;padding:12px 14px;margin-bottom:14px;font-size:15px}
.rainbar[hidden]{display:none}
.rt{display:inline-block;font-size:13px;font-weight:600;border-radius:999px;padding:2px 10px}
.rt-abri{background:#d7f2e4;color:#11603a}.rt-mi{background:#e4eefb;color:#1f4f8f}.rt-reporter{background:#fdecc8;color:#7a4b00}.rt-eviter{background:#fbd9e1;color:#8b1d36}
.card.dim{opacity:.6}
#planb h3{font-size:22px;margin:22px 0 4px}
.toast{position:fixed"""),
]
for a,b in R:
  assert a in s,a[:60]; s=s.replace(a,b,1)
JS=r'''/* ---------- mode pluie ---------- */
const RAIN={abri:[14,13,10,65,31,29,52,53,54,55,56,57,58,59,60,64,67],mi:[7,8,9,24,25,15,30,32,12,16,17,18,19,20,21,68,69,11],eviter:[44,46,47,48,49,50,51,45]};
const RAINTXT={abri:['À l\'abri','Bonne option par temps de pluie.'],mi:['En partie couvert','Faisable sous une averse, avec un coupe-vent. Sols glissants.'],
 reporter:['À reporter','Mer souvent agitée et visibilité réduite sous l\'eau. Les sorties en bateau peuvent être annulées : appelez le prestataire.'],
 eviter:['À éviter','Risque de crue soudaine et sentiers glissants. N\'y allez pas s\'il a plu sur les hauteurs, même sous un ciel bleu en bas.']};
const RAINX={51:'Brouillard, vent fort et sentier glissant au sommet : à reporter.',13:'Exposition au Pavillon de la Ville (bâtiment principal fermé).',11:'Faisable en voiture, mais attention aux chutes de pierres et au brouillard. Ne pas s\'arrêter aux rivières.',31:'Marché couvert.',29:'Halle couverte [à vérifier].'};
const rainOf=p=>RAIN.abri.includes(p.id)?'abri':RAIN.mi.includes(p.id)?'mi':RAIN.eviter.includes(p.id)?'eviter':(p.cat==='soiree'?'abri':'reporter');
const RORD={abri:0,mi:1,reporter:2,eviter:3};
let pluie=store.get('pluie',false);
const rtag=p=>{const r=rainOf(p);return `<span class="rt rt-${r}">${RAINTXT[r][0]}</span>`};
const km=(a,b)=>{const R=6371,t=Math.PI/180,dl=(b.lat-a.lat)*t,dn=(b.lon-a.lon)*t,x=Math.sin(dl/2)**2+Math.cos(a.lat*t)*Math.cos(b.lat*t)*Math.sin(dn/2)**2;return 2*R*Math.asin(Math.sqrt(x))};
function setRain(v){pluie=v;store.set('pluie',v);$('rain').setAttribute('aria-pressed',v);$('rainbar').hidden=!v;$('rainday').textContent=v?'Masquer les plans B':'Il pleut aujourd\'hui ?';
  if(v&&$('sort').value==='pref')$('sort').value='pluie';if(!v&&$('sort').value==='pluie')$('sort').value='pref';renderDay();renderList();renderFav()}
function planB(L){
  const pts=L.filter(p=>p.lat);if(!pluie||!pts.length)return '';
  const c={lat:pts.reduce((a,p)=>a+p.lat,0)/pts.length,lon:pts.reduce((a,p)=>a+p.lon,0)/pts.length};
  const bad=L.filter(p=>['eviter','reporter'].includes(rainOf(p)));
  const B=P.filter(p=>p.lat&&!L.includes(p)&&['abri','mi'].includes(rainOf(p))&&!hideReason(p)).map(p=>[p,km(c,p)]).sort((a,b)=>RORD[rainOf(a[0])]-RORD[rainOf(b[0])]||a[1]-b[1]).filter(x=>x[1]<35).slice(0,5);
  return `<h3>Plans B à proximité</h3><p class="mute" style="margin:0 0 10px;font-size:14px">${bad.length?bad.length+' étape(s) du jour sont à reporter ou à éviter sous la pluie. ':'Les étapes du jour restent faisables. '}Lieux couverts à moins de 35 km du secteur du jour (à vol d'oiseau) :</p><div class="list">${B.length?B.map(([p,d])=>card(p).replace('<div class="meta">',`<div class="meta"><b>${Math.round(d)} km</b> · `)).join(''):'<div class="empty">Pas de lieu couvert proche dans le tableau.</div>'}</div>`;
}

'''
a='/* ---------- programme ---------- */'
assert a in s; s=s.replace(a,JS+a,1)
R2=[
("const card=p=>`<div class=\"card\">","const card=p=>`<div class=\"card${pluie&&rainOf(p)==='eviter'?' dim':''}\">"),
("${p.resa>=2?' <span class=\"tag\">Réserver</span>':''}","${pluie?' '+rtag(p):''}${p.resa>=2?' <span class=\"tag\">Réserver</span>':''}"),
("$('gpxday').onclick=()=>copyGPX(L,'Guadeloupe jour '+day.slice(1));","$('gpxday').onclick=()=>copyGPX(L,'Guadeloupe jour '+day.slice(1));$('planb').innerHTML=planB(L);bindOpen($('planb'));"),
("L.sort(s==='note'?","L.sort(s==='pluie'?(a,b)=>RORD[rainOf(a)]-RORD[rainOf(b)]||match(b)-match(a):s==='note'?"),
("${p.ver?`<div class=\"note","<div class=\"note\" style=\"border-left-color:#3b6fb6;background:light-dark(#eef4fc,#152a44)\"><b>S'il pleut :</b> ${rtag(p)} ${esc(RAINX[p.id]||RAINTXT[rainOf(p)][1])}</div>\n   ${p.ver?`<div class=\"note"),
("$('pedit').onclick=()=>wizard(0);","$('pedit').onclick=()=>wizard(0);$('rain').onclick=()=>{setRain(!pluie);toast(pluie?'Mode pluie activé':'Mode pluie désactivé')};$('rainoff').onclick=()=>setRain(false);$('rainday').onclick=()=>setRain(!pluie);setRain(pluie);"),
("Favori:fav.has(p.id)?'oui':''}","Favori:fav.has(p.id)?'oui':'','Par temps de pluie':RAINTXT[rainOf(p)][0]}"),
("liste de spécialités à goûter et checklist de valise.","liste de spécialités à goûter, checklist de valise et mode pluie qui propose des activités à l'abri."),
]
for a,b in R2:
  assert a in s,a[:60]; s=s.replace(a,b,1)
open(p,'w').write(s)
print('ok')
