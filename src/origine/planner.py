p='/home/user/guadeloupe-app/index.html';s=open(p).read()
i=s.index('/* ---------- programme ---------- */');j=s.index('/* ---------- carte complète ---------- */')
JS=r'''/* ---------- programme : proposition modifiable ---------- */
const byId=id=>P.find(x=>x.id===id);
function durMin(t){t=(t||'').toLowerCase();if(/1\/2 journ/.test(t))return 240;if(/journ/.test(t))return 420;let m=t.match(/(\d+)\s*-\s*(\d+)\s*h/);if(m)return Math.round((+m[1]+ +m[2])/2*60);m=t.match(/(\d+)\s*h\s*(\d+)?/);if(m)return +m[1]*60+(+m[2]||0);m=t.match(/(\d+)\s*min/);if(m)return +m[1];return 90}
const zone=p=>p.ile==='Les Saintes'?'S':p.ile==='Marie-Galante'?'M':'G';
/* estimation de trajet : distance à vol d'oiseau × 1,35 (routes sinueuses), 40 km/h + 5 min de stationnement ; 20 km/h dans les petites îles ; bateau si on change d'île */
function leg(a,b){if(!a.lat||!b.lat)return {min:0,km:0,t:'?'};const k=km(a,b)*1.35;
  if(zone(a)!==zone(b))return {min:120,km:Math.round(k),t:'bateau'};
  if(k<0.6)return {min:5,km:Math.round(k*10)/10,t:'pied'};
  const v=zone(a)==='G'?40:20;return {min:Math.round((k/v*60+5)/5)*5,km:Math.round(k),t:'route'}}
function nnOrder(ids){if(ids.length<3)return ids;const rest=ids.slice(1),out=[ids[0]];
  while(rest.length){const last=byId(out[out.length-1]);let bi=0,bd=1e9;rest.forEach((id,k)=>{const q=byId(id);const d=(last.lat&&q.lat)?km(last,q)+(zone(last)!==zone(q)?500:0):999;if(d<bd){bd=d;bi=k}});out.push(rest.splice(bi,1)[0])}return out}
function proposal(){const ds=[...new Set(P.flatMap(x=>x.jours))].sort((a,b)=>parseInt(a.slice(1))-parseInt(b.slice(1)));
  return {v:1,days:ds.map(d=>({id:d,start:'08:30',mod:false,steps:nnOrder(P.filter(x=>x.jours.includes(d)).map(x=>x.id)).map(id=>({id,d:null}))}))}}
const PROPO=proposal();
let plan=store.get('plan1',null);if(!plan||!plan.days)plan=JSON.parse(JSON.stringify(PROPO));
const savePlan=()=>store.set('plan1',plan);
let day=store.get('day','J1');
const curDay=()=>plan.days.find(d=>d.id===day)||plan.days[0];
const dayLabel=d=>'Jour '+d.id.slice(1);
const daysOf=id=>plan.days.filter(d=>d.steps.some(s=>s.id===id)).map(d=>d.id);
const hm=m=>{m=Math.round(m);return Math.floor(m/60)+'h'+String(m%60).padStart(2,'0')};
const dur=m=>m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+String(m%60).padStart(2,'0'):'');
const MAXST={calme:3,equilibre:5,intense:8};
function timeline(d){const L=d.steps.map(s=>({s,p:byId(s.id)})).filter(x=>x.p);let [h,m]=(d.start||'08:30').split(':').map(Number),t=h*60+m,visit=0,road=0,boat=0;
  L.forEach((x,k)=>{if(k){x.leg=leg(L[k-1].p,x.p);t+=x.leg.min;x.leg.t==='bateau'?boat++:road+=x.leg.min}x.st=t;x.du=x.s.d??durMin(x.p.duree);t+=x.du;x.en=t;visit+=x.du});
  return {L,end:t,visit,road,boat}}
function routeUrl(L){const pts=L.filter(x=>x.p.lat).map(x=>byCoord(x.p)?x.p.lat+','+x.p.lon:(x.p.q||x.p.nom)+', Guadeloupe');if(pts.length<2)return '';
  const e=encodeURIComponent;return 'https://www.google.com/maps/dir/?api=1&travelmode=driving&origin='+e(pts[0])+'&destination='+e(pts[pts.length-1])+(pts.length>2?'&waypoints='+pts.slice(1,-1).slice(0,8).map(e).join('%7C'):'')}
function legUrl(a,b){const f=p=>encodeURIComponent(byCoord(p)?p.lat+','+p.lon:(p.q||p.nom)+', Guadeloupe');return `https://www.google.com/maps/dir/?api=1&origin=${f(a)}&destination=${f(b)}`}
function renderDay(){
  if(!plan.days.some(d=>d.id===day))day=plan.days[0].id;
  $('days').innerHTML=plan.days.map(d=>`<button class="chip" aria-pressed="${d.id===day}" data-d="${d.id}">${dayLabel(d)}${d.mod?' ✎':''}</button>`).join('')+'<button class="chip" id="addday">+ Jour</button>';
  $('days').querySelectorAll('.chip[data-d]').forEach(b=>b.onclick=()=>{day=b.dataset.d;store.set('day',day);renderDay()});
  $('addday').onclick=()=>{const n=Math.max(...plan.days.map(d=>parseInt(d.id.slice(1))))+1;plan.days.push({id:'J'+n,start:'08:30',mod:true,steps:[]});day='J'+n;savePlan();renderDay();toast('Jour '+n+' ajouté')};
  const d=curDay(),T=timeline(d),L=T.L.map(x=>x.p);
  const isl=[...new Set(L.map(p=>p.ile))];
  $('dtitle').textContent=dayLabel(d)+(isl.length?' · '+isl.join(' et '):' · jour libre');
  $('dsub').innerHTML=`<span class="tag">${d.mod?'Votre programme':'Proposition de Marc'}</span>`;
  $('dstart').value=d.start||'08:30';
  const warn=[];if(T.end>19.5*60)warn.push(`Fin estimée vers ${hm(T.end)} : journée chargée, pensez à retirer ou déplacer une étape.`);
  if(T.boat)warn.push('Traversée en bateau dans la journée : vérifiez les horaires des ferries la veille.');
  const mx=MAXST[prefs?.rythme]||5;if(L.length>mx)warn.push(`${L.length} étapes pour un rythme « ${({calme:'tranquille',equilibre:'équilibré',intense:'intense'})[prefs?.rythme]||'équilibré'} » : c'est beaucoup.`);
  $('dsum').innerHTML=L.length?`<div class="sum"><div><b>${d.start||'08:30'} → ${hm(T.end)}</b>horaires estimés</div><div><b>${dur(T.visit)}</b>de visites</div><div><b>${dur(T.road)}</b>de route${T.boat?' + bateau':''}</div></div>${warn.map(w=>`<div class="note warn">${esc(w)}</div>`).join('')}`:'';
  $('dlist').innerHTML=T.L.length?T.L.map((x,k)=>{const p=x.p;return (x.leg?`<div class="leg">${x.leg.t==='bateau'?'Traversée en bateau : horaires à vérifier (environ 2 h avec l\'attente)':x.leg.t==='pied'?'À pied, quelques minutes':`≈ ${dur(x.leg.min)} de route · ${x.leg.km} km`} · <a href="${legUrl(T.L[k-1].p,p)}" target="_blank" rel="noopener">trajet</a></div>`:'')+
   `<div class="step"><div class="when">${hm(x.st)}<span>${hm(x.en)}</span></div><div>${card(p).replace('<div class="ico"',`<div class="ico" title="Étape ${k+1}"`)}
   <div class="stc" data-k="${k}"><button class="btn" data-a="up" aria-label="Monter" ${k?'':'disabled'}>↑</button><button class="btn" data-a="down" aria-label="Descendre" ${k<T.L.length-1?'':'disabled'}>↓</button><button class="btn" data-a="minus" aria-label="Réduire la durée">−30 min</button><span class="dv">${dur(x.du)}</span><button class="btn" data-a="plus" aria-label="Allonger la durée">+30 min</button><select data-a="move" aria-label="Déplacer vers un autre jour"><option value="">Déplacer…</option>${plan.days.filter(o=>o.id!==d.id).map(o=>`<option value="${o.id}">${dayLabel(o)}</option>`).join('')}</select><button class="btn" data-a="del">Retirer</button></div></div></div>`}).join(''):'<div class="empty"><b>Aucune étape ce jour-là.</b><br>Ajoutez des activités avec le bouton ci-dessous, depuis une fiche ou depuis vos favoris.</div>';
  bindOpen($('dlist'));
  $('dlist').querySelectorAll('.stc').forEach(c=>{const k=+c.dataset.k;c.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a,ev=a==='move'?'change':'click';b.addEventListener(ev,()=>{
    const st=d.steps;if(a==='up')[st[k-1],st[k]]=[st[k],st[k-1]];if(a==='down')[st[k+1],st[k]]=[st[k],st[k+1]];
    if(a==='minus'||a==='plus'){const cur=st[k].d??durMin(byId(st[k].id).duree);st[k].d=Math.max(15,cur+(a==='plus'?30:-30))}
    if(a==='del'){const r=st.splice(k,1)[0];toast(byId(r.id).nom+' retiré du '+dayLabel(d))}
    if(a==='move'){if(!b.value)return;const r=st.splice(k,1)[0],o=plan.days.find(x=>x.id===b.value);o.steps.push(r);o.mod=true;toast('Déplacé vers le '+dayLabel(o))}
    d.mod=true;savePlan();renderDay();renderFav()})})});
  mapSVG($('daymap'),L.filter(p=>p.lat),{fit:1,num:1});
  const ru=routeUrl(T.L);$('droute').hidden=!ru;$('droute').href=ru||'#';
  $('gpxday').onclick=()=>copyGPX(L,'Guadeloupe '+dayLabel(d));$('planb').innerHTML=planB(L);bindOpen($('planb'));
  $('dreset').hidden=!d.mod;
}
$('dstart').addEventListener('change',e=>{const d=curDay();d.start=e.target.value||'08:30';d.mod=true;savePlan();renderDay()});
$('dopt').onclick=()=>{const d=curDay();d.steps=nnOrder(d.steps.map(s=>s.id)).map(id=>d.steps.find(s=>s.id===id));d.mod=true;savePlan();renderDay();toast('Ordre optimisé (au plus proche)')};
$('dreset').onclick=()=>{const d=curDay(),o=PROPO.days.find(x=>x.id===d.id);if(o){Object.assign(d,JSON.parse(JSON.stringify(o)))}else{plan.days=plan.days.filter(x=>x!==d)}savePlan();renderDay();renderFav();toast('Proposition rétablie')};
$('dadd').onclick=()=>picker();
function addTo(id,dayId){const d=plan.days.find(x=>x.id===dayId);if(!d)return;if(d.steps.some(s=>s.id===id))return toast('Déjà au '+dayLabel(d));d.steps.push({id,d:null});d.mod=true;savePlan();renderDay();toast(byId(id).nom+' ajouté au '+dayLabel(d))}
function picker(){const d=curDay(),last=d.steps.length?byId(d.steps[d.steps.length-1].id):null,sh=$('sheet');
  const rows=q=>P.filter(p=>!d.steps.some(s=>s.id===p.id)&&!hideReason(p)&&(!q||(p.nom+' '+p.lieu).toLowerCase().includes(q))).map(p=>[p,last&&last.lat&&p.lat?km(last,p):null]).sort((a,b)=>(a[1]??999)-(b[1]??999)||match(b[0])-match(a[0])).slice(0,40);
  const draw=()=>{const q=$('pq').value.trim().toLowerCase();$('plist').innerHTML=rows(q).map(([p,k])=>`<div class="card"><div class="ico" style="background:${CATS[p.cat][1]}">${ico(p.cat)}</div><div><h3>${esc(p.nom)}</h3><div class="meta">${k!=null?'<b>'+Math.round(k*1.35)+' km</b> · ':''}${esc(p.lieu||p.ile)} · ${esc(p.duree)} · Pour vous ${match(p)} %${pluie?' · '+RAINTXT[rainOf(p)][0]:''}</div></div><button class="btn sea" data-id="${p.id}">Ajouter</button></div>`).join('');
    $('plist').querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{addTo(+b.dataset.id,d.id);draw()})};
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Ajouter au ${dayLabel(d)}</h2><button class="btn" id="pclose">Terminé</button></div><p class="mute" style="margin:0;font-size:14px">${last?'Classé par distance depuis la dernière étape ('+esc(last.nom)+').':'Classé selon votre profil.'}</p><input type="search" id="pq" placeholder="Rechercher…" aria-label="Rechercher une activité"><div class="list" id="plist"></div></div>`;
  $('pclose').onclick=()=>sh.close();$('pq').oninput=draw;draw();if(!sh.open)sh.showModal()}

'''
s=s[:i]+JS+s[j:]
R=[
('''  <div><div class="dh"><h2 id="dtitle">Jour 1</h2><span class="mute" id="dsub"></span></div><div class="list" id="dlist"></div>
  <div class="row" style="margin-top:12px"><button class="btn" id="gpxday">Copier la trace GPX du jour</button><button class="btn sea" id="rainday">Il pleut aujourd'hui ?</button></div>''',
'''  <div><div class="dh"><h2 id="dtitle">Jour 1</h2><span id="dsub"></span></div>
  <div class="row" style="align-items:center;margin-bottom:10px"><label for="dstart" class="mute" style="font-size:14px">Départ</label><input type="time" id="dstart" value="08:30"><button class="btn" id="dopt">Optimiser l'ordre</button><button class="btn" id="dreset" hidden>Revenir à la proposition</button></div>
  <div id="dsum"></div>
  <div class="list" id="dlist"></div>
  <div class="row" style="margin-top:12px"><button class="btn go" id="dadd">+ Ajouter une activité</button><a class="btn sea" id="droute" target="_blank" rel="noopener">Itinéraire complet du jour</a><button class="btn" id="gpxday">Copier la trace GPX du jour</button><button class="btn" id="rainday">Il pleut aujourd'hui ?</button></div>
  <p class="mute" style="font-size:13px">Les temps de route sont des estimations (distance × 1,35 à 40 km/h, plus 5 min de stationnement). Vérifiez-les avec « trajet » ou l'itinéraire complet.</p>'''),
('.toast{position:fixed','''.sum{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-bottom:8px}.sum div{background:var(--sea2);border-radius:12px;padding:8px 10px;font-size:13px;color:var(--mute)}.sum b{display:block;font:700 18px Outfit,sans-serif;color:var(--ink)}
.step{display:grid;grid-template-columns:52px minmax(0,1fr);gap:8px}.when{font:700 15px Outfit,sans-serif;padding-top:14px;text-align:right}.when span{display:block;font:500 13px Inter;color:var(--mute)}
.stc{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin:6px 0 2px}.stc .btn{min-height:40px;padding:0 10px;font-size:14px}.stc .btn[disabled]{opacity:.35}.stc select{min-height:40px;font-size:14px}.dv{font-weight:600;font-size:14px;padding:0 4px}
.leg{margin:2px 0 2px 60px;padding:4px 10px;border-left:3px dotted var(--line);font-size:14px;color:var(--mute)}
input[type=time]{min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card);padding:0 10px;font-size:16px}
#plist{margin-top:10px}
.toast{position:fixed'''),
("${p.jours.length?`<span class=\"tag\">Programme : ${p.jours.map(j=>'jour '+j.slice(1)).join(', ')}</span>`:''}","${daysOf(p.id).length?`<span class=\"tag\">Au programme : ${daysOf(p.id).map(j=>'jour '+j.slice(1)).join(', ')}</span>`:''}"),
("<button class=\"btn ${isF?'':'sea'}\" id=\"fv\">","<div class=\"row\" style=\"align-items:center\"><select id=\"addsel\" aria-label=\"Choisir le jour\">${plan.days.map(o=>`<option value=\"${o.id}\" ${o.id===day?'selected':''}>${dayLabel(o)}</option>`).join('')}</select><button class=\"btn go\" id=\"addbtn\">Ajouter au programme</button></div>\n   <button class=\"btn ${isF?'':'sea'}\" id=\"fv\">"),
("$('sx').onclick=()=>d.close();","$('sx').onclick=()=>d.close();$('addbtn').onclick=()=>{addTo(id,$('addsel').value);openSheet(id)};"),
("Jours:p.jours.join(' ')","'Jours (votre programme)':daysOf(p.id).join(' '),'Jours (proposition)':p.jours.join(' ')"),
]
for a,b in R:
  assert a in s,a[:60]; s=s.replace(a,b,1)
open(p,'w').write(s)
print('ok')
