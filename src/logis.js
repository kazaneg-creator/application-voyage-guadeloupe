/* ---------- « Où dors-tu ? » : écran en 2 étapes (demande de l'utilisateur, 21/12/2026) ----------
   1) choisir l'endroit : ma position (GPS), une commune (liste dépliante par île, avec recherche), ou des coordonnées précises ;
   2) aperçu : mini-carte, lieux du carnet à moins de 30 min, nom facultatif, nuits « du jour X au jour Y », puis validation.
   Une frise montre les logements de tout le séjour. */
/* Maisons imaginaires générées par IA (banque 149-153 de l'utilisateur, 21/12/2026) : une par île. Seul le titre est affiché sur l'image (choix de l'utilisateur) ; le crédit IA est dans « À propos des données ». */
var LGM={'Basse-Terre':[149,'Le hamac du jardin','Un hamac blanc est suspendu sous la galerie d’une maison en bois aux volets vert tendre, dans un jardin tropical.','59% 42%'],
 'Grande-Terre':[150,'La maison aux bougainvilliers','Un vélo bleu repose contre une façade jaune aux volets verts. Un bougainvillier rose encadre la porte ouverte.','50% 49%'],
 'Les Saintes':[151,'La ruelle de Terre-de-Haut','Une ruelle descend vers les voiliers de la baie, le long d’une maison blanche au toit rouge et aux volets bleus.','24% 50%'],
 'Marie-Galante':[152,'Le soir dans les cannes','Sous un manguier, une case bleu pâle s’ouvre sur un champ de canne à sucre. Du linge blanc sèche dans la lumière du soir.','24% 52%'],
 'La Désirade':[153,'Un fauteuil face au large','Sur la galerie d’une maison rose aux volets turquoise, un fauteuil à bascule fait face à la mer. Une barque repose sur le sable.','40% 60%']};
function lgHeroIsle(d){const b=baseOf(d);if(b)return lgIsle(b.lat,b.lon);const n={};plan.days.forEach(x=>x.steps.forEach(s=>{const p=byId(s.id);if(p&&p.lat){const k=lgIsle(p.lat,p.lon);n[k]=(n[k]||0)+1}}));
  return Object.keys(n).sort((a,b)=>n[b]-n[a])[0]||'Grande-Terre'}
function lgThumb(isl,cls=''){const m=LGM&&LGM[isl];return m?`<img class="lgth ${cls}" src="img/m/t/${m[0]}.webp" alt="" style="object-position:${m[3]}">`:''}
const LGISL=['Grande-Terre','Basse-Terre','Marie-Galante','Les Saintes','La Désirade'];
const LGADD=new Set(['Terre-de-Haut','Terre-de-Bas','La Désirade']);/* villages affichés comme communes */
function lgIsle(lat,lon){const z=zoneLL(lat,lon);return z==='M'?'Marie-Galante':z==='S'?'Les Saintes':z==='D'?'La Désirade':(ileAt({lat,lon})||'Grande-Terre')}
function lgNear(c){const H=home(c);return P.filter(p=>p.lat&&!p.na&&!hideReason(p)).map(p=>({p,m:leg(H,p).min})).filter(x=>x.m<=30).sort((a,b)=>a.m-b.m||match(b.p)-match(a.p))}
const lgKey=b=>b?b.lat.toFixed(4)+','+b.lon.toFixed(4):'';
function lgDefEnd(i){const D=plan.days;for(let k=i+1;k<D.length;k++){const b=D[k].base;if(b&&!b.only)return k-1}return D.length-1}
function lgApply(i0,i1,b){const D=plan.days,last=D.length-1,old=JSON.stringify(plan),after=i1<last?baseOf(D[i1+1]):null,simple=i1===lgDefEnd(i0);
  for(let k=i0;k<=i1;k++)delete D[k].base;
  if(simple)D[i0].base={...b,only:false};else for(let k=i0;k<=i1;k++)D[k].base={...b,only:true,rng:[i0,i1]};
  if(i1<last&&!D[i1+1].base&&after&&lgKey(baseOf(D[i1+1]))!==lgKey(after)){const{rng,...a}=after;D[i1+1].base={...a,only:false}}
  const n=replanFrom(i0);undoPlan=old;const nn=i1-i0+1;
  remember(`${b.lab||b.n} : ${nn>1?'du '+dayLabel(D[i0]).toLowerCase()+' au '+dayLabel(D[i1]).toLowerCase():dayLabel(D[i0])+' seulement'}. ${n} jour${n>1?'s':''} recalculé${n>1?'s':''} autour du logement.`);
  if($('sheet').open)$('sheet').close();renderDay();renderFav();toast(`${n} jour${n>1?'s':''} recalculé${n>1?'s':''} autour de ${b.lab||b.n}`)}
function lgFrise(i){const U=uniqBases(),col=b=>b?DAYC[Math.max(0,U.findIndex(u=>lgKey(u)===lgKey(b)))%DAYC.length]:'';
  return `<div class="lgfr" role="group" aria-label="Logements du séjour">${plan.days.map((d,k)=>{const b=baseOf(d);return `<button type="button" class="lgn${b?'':' none'}${k===i?' cur':''}" data-k="${k}" style="${b?'--c:'+col(b):''}" title="${esc(dayLabel(d))} : ${b?esc(b.lab||b.n):lgVirt(d)}" aria-label="${esc(dayLabel(d))} : ${b?esc(b.lab||b.n):lgVirt(d)}">${k+1}</button>`}).join('')}</div>
   <p class="lgfrl">${U.length?U.map(b=>`<span><i style="background:${col(b)}"></i>${esc(b.nom)}</span>`).join(''):''}${plan.days.some(d=>!baseOf(d))?'<span><i class="none"></i>à indiquer</span>':''}</p>`}
function baseSheet(i,gpsErr){const D=plan.days;if(i==null)i=dIdx(curDay());const d=D[i],sh=$('sheet'),eff=baseOf(d),from=baseDay(d),dt=dateOf(d);
  const groups=LGISL.map(n=>[n,LOC.filter(l=>(l[3]===0||LGADD.has(l[0]))).filter(l=>lgIsle(l[1],l[2])===n).sort((a,b)=>a[0].localeCompare(b[0],'fr'))]);
  const cnt=new Map();
  sh.innerHTML=`<div class="lgw">
   <div class="lghero">${(m=>`<img class="lghimg" src="img/m/${m[0]}.webp" alt="${esc(m[2])}" style="object-position:${m[3]}">`)(LGM[lgHeroIsle(d)])}<button type="button" class="lgx" id="bclose" aria-label="Fermer">×</button>
    <h2>Où dors-tu ?</h2><p>${esc(dayLabel(d))}${dt?' · '+esc(dt):''}</p><span class="lgcr">${esc(LGM[lgHeroIsle(d)][1])}</span></div>
   <div class="body lgb">
    <p class="lgintro">Le programme part de ton logement et y revient : les lieux sont choisis autour, pour limiter la route.</p>
    ${lgFrise(i)}
    ${eff?`<div class="lgcur">${HOUSE}<span><b>${esc(eff.lab||eff.n)}</b><small>${from&&from!==d?'depuis le '+esc(dayLabel(from).toLowerCase()):'à partir de ce jour'} · ${SRCL[eff.src]||''}</small></span>${d.base?'<button type="button" class="btn" id="bdel">Retirer</button>':''}</div>`:''}
    <div id="lggps">${gpsErr?`<div class="note warn lgerr">${pgi('alert')}<span>${gpsErr}</span></div>`:''}</div>
    <button type="button" class="lgopt" id="bgps"><span class="lgoi">${pgi('go')}</span><span><b>Ma position actuelle</b><small>Si tu es déjà au logement : le téléphone donne l'endroit exact.</small></span><span class="lgch">›</span></button>
    <details class="lgopt lgd" id="lgcom"${gpsErr?' open':''}><summary><span class="lgoi">${pgi('map')}</span><span><b>Choisir une commune</b><small>32 communes, ou un quartier par la recherche</small></span><span class="lgch">▾</span></summary>
     <input type="search" id="bq" placeholder="Rechercher : Deshaies, Malendure, Terre-de-Haut…" aria-label="Rechercher une commune ou un quartier">
     <div id="lgres"></div>
     <div id="lggrp">${groups.map(([n,L],gi)=>`<details class="lgi"><summary>${lgThumb(n)}<span class="lgin">${esc(n)}${eff&&lgIsle(eff.lat,eff.lon)===n?`<small class="lgok1">${pgi('check')}<span class="sr">Ton logement : </span>${esc(eff.n.replace(/^.*près de /i,''))}</small>`:''}</span><small>${L.length} commune${L.length>1?'s':''}</small></summary><div class="lgl">${L.map(l=>`<button type="button" class="lgc" data-k="${LOC.indexOf(l)}"><b>${esc(l[0])}</b><small data-n="${LOC.indexOf(l)}"></small></button>`).join('')}</div></details>`).join('')}</div>
    </details>
    <details class="lgopt lgd"><summary><span class="lgoi">${pgi('info')}</span><span><b>Coordonnées précises</b><small>Copiées depuis Google Maps ou ta réservation</small></span><span class="lgch">▾</span></summary>
     <p class="mute lgsm">Dans Google Maps, appui long sur le logement, puis copie les chiffres, par exemple 16.2245, -61.3862.</p>
     <div class="row"><input id="bll" placeholder="16.2245, -61.3862" inputmode="decimal" aria-label="Coordonnées GPS"><button type="button" class="btn go" id="bllok">Voir</button></div></details>
    <p class="mute lgsm">Communes et quartiers : Overture Maps (données ouvertes, décembre 2026). Le point est le centre du bourg ou du quartier : les temps de route restent des estimations.</p>
   </div></div>`;
  const inGP=(a,b)=>a>15.8&&a<16.56&&b>-61.9&&b<-60.95;
  const nearest=(a,b)=>LOC.filter(l=>l[3]<2).reduce((m,l)=>{const x=(l[1]-a)**2+(l[2]-b)**2;return x<m[0]?[x,l[0]]:m},[1e9,''])[1];
  const go=c=>lgStep2(i,c);
  const pick=k=>{const l=LOC[k];go({n:l[0],lat:l[1],lon:l[2],src:'loc'})};
  sh.querySelectorAll('.lgi').forEach(x=>x.addEventListener('toggle',()=>{if(!x.open)return;
    /* une seule île ouverte à la fois ; à chaque arrivée sur l'écran, tout est fermé (25/12/2026) */
    sh.querySelectorAll('.lgi[open]').forEach(y=>{if(y!==x)y.open=false});if(x.getBoundingClientRect().top<sh.getBoundingClientRect().top)x.scrollIntoView({block:'start'});
    x.querySelectorAll('small[data-n]').forEach(s=>{if(s.textContent)return;const l=LOC[+s.dataset.n],k=+s.dataset.n;if(!cnt.has(k))cnt.set(k,lgNear({lat:l[1],lon:l[2]}).length);s.textContent=cnt.get(k)+' lieux à 30 min'})}));
  sh.querySelectorAll('.lgc').forEach(b=>b.onclick=()=>pick(+b.dataset.k));
  $('bq').oninput=()=>{const q=nrm($('bq').value.trim()),r=$('lgres');$('lggrp').hidden=!!q;if(!q){r.innerHTML='';return}
    const L=LOC.filter(l=>nrm(l[0]).includes(q)).sort((a,b)=>(nrm(a[0]).startsWith(q)?0:1)-(nrm(b[0]).startsWith(q)?0:1)||a[3]-b[3]).slice(0,25);
    r.innerHTML=L.length?`<div class="lgl">${L.map(l=>`<button type="button" class="lgc" data-k="${LOC.indexOf(l)}"><b>${esc(l[0])}</b><small>${LGADD.has(l[0])?'Commune':['Commune','Village','Quartier'][l[3]]}${l[4]?' · près de '+esc(l[4]):''} · ${esc(lgIsle(l[1],l[2]))}</small></button>`).join('')}</div>`:'<p class="mute lgsm">Aucun lieu trouvé. Essaie sans accent, ou saisis des coordonnées précises.</p>';
    r.querySelectorAll('.lgc').forEach(b=>b.onclick=()=>pick(+b.dataset.k))};
  sh.querySelectorAll('.lgn').forEach(b=>b.onclick=()=>{const k=+b.dataset.k;if(k===i)return;day=D[k].id;store.set('day',day);renderDay();baseSheet(k)});
  $('bclose').onclick=()=>sh.close();
  const fail=m=>baseSheet(i,m+' Choisis plutôt la commune de ton logement ci-dessous.');
  $('bgps').onclick=()=>{if(!navigator.geolocation||!window.isSecureContext)return fail('La localisation n\'est pas disponible sur cette page.');
    $('lggps').innerHTML=`<div class="note lgerr">${pgi('go')}<span>Recherche de ta position…</span></div>`;
    navigator.geolocation.getCurrentPosition(g=>{const a=g.coords.latitude,b=g.coords.longitude;if(!inGP(a,b))return fail('Ta position est hors de la Guadeloupe : indique le logement où tu dormiras.');go({n:'Ma position, près de '+nearest(a,b),lat:+a.toFixed(5),lon:+b.toFixed(5),src:'gps'})},
      e=>fail(e.code===1?'La localisation a été refusée. Dans l\'aperçu sur claude.ai, elle est toujours bloquée ; dans l\'application installée ou le site, autorise la localisation pour ce site dans les réglages du navigateur.':e.code===3?'La position met trop de temps à arriver (signal GPS faible).':'Position introuvable pour le moment.'),{enableHighAccuracy:true,timeout:15000,maximumAge:60000})};
  $('bllok').onclick=()=>{const m=$('bll').value.match(/(-?\d+[.,]\d+)\s*[,; ]\s*(-?\d+[.,]\d+)/);if(!m)return toast('Format attendu : 16.2245, -61.3862');
    const a=+m[1].replace(',','.'),b=+m[2].replace(',','.');if(!inGP(a,b))return toast('Ces coordonnées ne sont pas en Guadeloupe');go({n:'Près de '+nearest(a,b),lat:a,lon:b,src:'ll'})};
  const del=$('bdel');if(del)del.onclick=()=>{const old=JSON.stringify(plan);delete d.base;const n=replanFrom(i);undoPlan=old;remember('Logement retiré. '+(n?n+' jour(s) recalculé(s).':''));sh.close();renderDay();renderFav()};
  if(!sh.open)sh.showModal();sh.scrollTop=0}
function lgStep2(i,c){const D=plan.days,sh=$('sheet'),N=lgNear(c),isl=lgIsle(c.lat,c.lon),cur=D[i].base;let i0=i,i1=lgDefEnd(i),touched=false;
  const opts=(sel,min)=>D.map((d,k)=>k<min?'':`<option value="${k}"${k===sel?' selected':''}>${esc(dayLabel(d))}</option>`).join('');
  sh.innerHTML=`<div class="lgw"><div class="lgmap" id="lgmap"></div>
   <div class="body lgb"><div class="lgtop"><button type="button" class="btn" id="lgback">‹ Changer d'endroit</button><button type="button" class="lgx in" id="bclose" aria-label="Fermer">×</button></div>
    <h2 class="lgt">${esc(c.n)}</h2><p class="mute lgsm" style="margin-top:-4px">${esc(isl)} · ${esc(SRCL[c.src]||'')}</p>
    <div class="lgsum"><b>${N.length}</b><span>lieu${N.length>1?'x':''} du carnet à moins de 30 min de route${N.length?' (estimation)':''}${N.length?`<small>dont ${[...new Set(N.map(x=>x.p.nom))].slice(0,3).map(esc).join(', ')}</small>`:''}</span></div>
    <label class="lgf"><span>Nom du logement <small>facultatif</small></span><input id="bname" placeholder="ex. Gîte des Hibiscus" value="${esc(cur&&lgKey(cur)===lgKey(c)?cur.lab||'':'')}"></label>
    <div class="lgf"><span>Nuits dans ce logement</span><div class="lgnights"><label>Du <select id="lgfrom">${opts(i0,0)}</select></label><label>au <select id="lgto">${opts(i1,i0)}</select></label></div><small id="lgnn"></small></div>
    <button type="button" class="btn go lgok" id="lgok">Valider ce logement</button>
    <p class="mute lgsm">Les jours concernés seront recalculés autour du logement. Les étapes verrouillées et les activités faites ne bougent pas, et tu pourras annuler.</p>
   </div></div>`;
  mapSVG($('lgmap'),N.slice(0,14).map(x=>x.p),{fit:1,home:home(c)});
  const nn=()=>{const n=i1-i0+1;$('lgnn').textContent=`${n} nuit${n>1?'s':''}${i1===lgDefEnd(i0)?' · jusqu\'au prochain changement de logement':''}`};nn();
  $('lgfrom').onchange=e=>{i0=+e.target.value;if(!touched||i1<i0)i1=lgDefEnd(i0);$('lgto').innerHTML=opts(i1,i0);nn()};
  $('lgto').onchange=e=>{i1=+e.target.value;touched=true;nn()};
  $('lgback').onclick=()=>baseSheet(i);$('bclose').onclick=()=>sh.close();
  $('lgok').onclick=()=>lgApply(i0,i1,{...c,lab:$('bname').value.trim()});
  sh.scrollTop=0}

/* ---------- logement obligatoire sur les îles (demande de l'utilisateur, 22/12/2026) ----------
   Marie-Galante : pas d'activité sans logement sur l'île. Les Saintes et La Désirade : une journée en aller-retour suffit ;
   à partir de 2 jours d'activités sur l'île, il faut y dormir. Sans logement saisi, on propose un logement par défaut, à réserver.
   Points : centres de bourg Overture Maps ; Grande-Anse (La Désirade) au point du quartier voisin de Beauséjour [À VÉRIFIER]. */
var DEFL={M:{n:'Saint-Louis',isl:'Marie-Galante',lat:15.954,lon:-61.31671},S:{n:'Terre-de-Haut',isl:'Les Saintes',lat:15.86807,lon:-61.58215},D:{n:'Grande-Anse',isl:'La Désirade',lat:16.30371,lon:-61.07392}};
const lgVirt=d=>d.exc==='M'?'logement à réserver à Saint-Louis (Marie-Galante)':'logement à indiquer';
const defBase=z=>{const c=DEFL[z];return {n:c.n,lab:'Logement à réserver · '+c.n,lat:c.lat,lon:c.lon,src:'def',only:true}};
const lodgedOn=(d,z)=>{const b=baseOf(d);return !!b&&zoneLL(b.lat,b.lon)===z};
const onIsle=(d,z)=>(d.exc===z&&!d.base)||lodgedOn(d,z)||d.steps.some(s=>{const p=byId(s.id);return p&&zone(p)===z});
/* jours qui devraient recevoir le logement par défaut si l'on ajoute ce lieu à ce jour (null : rien à demander) */
function needLodge(id,d){const p=byId(id);if(!p||!DEFL[zone(p)])return null;const z=zone(p);
  if(lodgedOn(d,z)||(z==='M'&&d.exc==='M'))return null;
  if(z==='M')return [d];
  const ds=plan.days.filter(x=>x===d||onIsle(x,z));
  return ds.length>=2?ds.filter(x=>!lodgedOn(x,z)):null}
function addTo(id,dayId){if(!progGate([id]))return;const d=plan.days.find(x=>x.id===dayId);if(!d)return;if(d.steps.some(s=>s.id===id))return toast('Déjà au '+dayLabel(d));
  const bz=baseOf(d)?zoneLL(baseOf(d).lat,baseOf(d).lon):(d.exc==='M'?'M':'G'),pz=zone(byId(id));
  if(bz!=='G'&&DEFL[pz]&&pz!==bz)return toast(`Ce jour-là, tu dors ${({M:'à Marie-Galante',S:'aux Saintes',D:'à La Désirade'})[bz]} : choisis un autre jour`);
  {const inD=plan.days.find(x=>x!==d&&x.steps.some(s=>s.id===id));if(inD){if(isDone(id)){toast(`${byId(id).nom} : déjà fait au ${dayLabel(inD)}`);return}moveAsk(id,inD,d);return 'ask'}}
  if(!isleOk(id,d))return isleAsk(id,d)==='ask'?'ask':undefined;
  const need=needLodge(id,d);if(need){lodgeAsk(id,d,need);return 'ask'}
  d.steps.push({id,d:null,lock:true});d.mod=true;savePlan();renderDay();toast(byId(id).nom+' ajouté au '+dayLabel(d))}
/* un lieu n'apparaît qu'une fois dans le programme (demande de l'utilisateur, 23/12/2026) : déjà prévu un autre jour → proposer de le déplacer */
function moveAsk(id,from,to){const p=byId(id),sh=$('sheet');
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Déjà au programme</h2></div>
   <p><b>${esc(p.nom)}</b> est déjà prévu au ${esc(dayLabel(from).toLowerCase())}. Un lieu n'apparaît qu'une fois dans ton programme.</p>
   <div class="row" style="margin-top:8px"><button class="btn go" id="mvyes">Le déplacer au ${esc(dayLabel(to).toLowerCase())}</button><button class="btn" id="mvno">Annuler</button></div></div>`;
  $('mvno').onclick=()=>sh.close();
  $('mvyes').onclick=()=>{const old=JSON.stringify(plan),k=from.steps.findIndex(s=>s.id===id);from.steps.splice(k,1);from.mod=true;sh.close();
    const back=()=>{if(!plan.days.some(x=>x.steps.some(s=>s.id===id))){plan=JSON.parse(old);savePlan();renderDay();renderFav()}};
    const r=addTo(id,to.id);const chk=()=>setTimeout(()=>{if(sh.open)sh.addEventListener('close',chk,{once:true});else back()},0); /* fenêtres enchaînées (île, logement) : on attend la dernière */
    if(r==='ask'&&sh.open)sh.addEventListener('close',chk,{once:true});else{back();if(to.steps.some(s=>s.id===id)){undoPlan=old;remember(`${p.nom} déplacé du ${dayLabel(from).toLowerCase()} au ${dayLabel(to).toLowerCase()}.`);renderDay()}}};
  if(!sh.open)sh.showModal()}
function lodgeAsk(id,d,need){const p=byId(id),z=zone(p),c=DEFL[z],sh=$('sheet'),de={M:'à Marie-Galante',S:'aux Saintes',D:'à La Désirade'}[z];
  const why=z==='M'?`Règle du carnet : pas d'activité ${de} sans logement sur l'île, pour profiter de l'île sans refaire la traversée dans la journée.`:`Avec ce lieu, ton programme compte ${need.length>1||!lodgedOn(d,z)?plan.days.filter(x=>x===d||onIsle(x,z)).length:2} jours ${de} : à partir de 2 jours, mieux vaut dormir sur l'île plutôt que de refaire la traversée.`;
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Dormir ${de}</h2></div>
   <p>${why}</p><p>Je te propose un <b>logement à réserver à ${esc(c.n)}</b> (${esc(c.isl)}) pour ${need.length>1?'les jours suivants : '+need.map(x=>esc(dayLabel(x).toLowerCase())).join(', '):'le '+esc(dayLabel(need[0]).toLowerCase())}. Une fois réservé, indique ton vrai logement dans « Où dors-tu ? ».</p>
   <div class="row" style="margin-top:8px"><button class="btn go" id="lgyes">Ajouter avec ce logement</button><button class="btn" id="lgno">Annuler l'ajout</button></div></div>`;
  $('lgno').onclick=()=>sh.close();
  $('lgyes').onclick=()=>{const old=JSON.stringify(plan),D=plan.days;
    need.forEach(x=>{const k=dIdx(x);if(x.base&&!x.base.only&&D[k+1]&&!D[k+1].base){const{rng,...a}=x.base;D[k+1].base={...a,only:false}}x.base=defBase(z)});
    d.steps.push({id,d:null,lock:true});d.mod=true;replanFrom(Math.min(...need.map(dIdx)));undoPlan=old;
    remember(`${p.nom} ajouté au ${dayLabel(d).toLowerCase()}, avec un logement à réserver à ${c.n}.`);sh.close();renderDay();renderFav();toast(`Logement à réserver à ${c.n} ajouté`)};
  if(!sh.open)sh.showModal()}

/* ---------- une île par journée (demande de l'utilisateur, 22/12/2026) ----------
   Un jour à Marie-Galante, aux Saintes ou à La Désirade ne contient que des lieux de cette île (ni autre île, ni Grande-Terre ou Basse-Terre).
   Petite-Terre n'est pas concernée (combinable). */
const isleZ=p=>{const z=p?zone(p):'G';return DEFL[z]?z:'G'};
const ISLDE={M:'à Marie-Galante',S:'aux Saintes',D:'à La Désirade',G:'en Guadeloupe « continentale » (Grande-Terre ou Basse-Terre)'};
function dayZones(d,skip){const Z=new Set(d.steps.filter(s=>s.id!==skip).map(s=>isleZ(byId(s.id))));if(DEFL[d.exc]&&!d.base)Z.add(d.exc);return Z}
function isleOk(id,d){if(!d)return false;const z=isleZ(byId(id)),Z=dayZones(d,id);return !Z.size||(Z.size===1&&Z.has(z))}
function isleMsg(id,d){const Z=[...dayZones(d,id)].filter(z=>z!==isleZ(byId(id)));return `Le ${dayLabel(d).toLowerCase()} est prévu ${ISLDE[Z[0]]||ISLDE.G} : une seule île par journée. Choisis un autre jour.`}
/* ajout à la main sur un jour prévu ailleurs : proposer de consacrer ce jour à l'île (les étapes non faites retournent dans « Pas encore au programme ») */
function isleAsk(id,d){const p=byId(id),z=isleZ(p),sh=$('sheet'),off=d.steps.filter(s=>isleZ(byId(s.id))!==z);
  if(off.some(s=>isDone(s.id))||(z!=='G'&&DEFL[d.exc]&&d.exc!==z&&!d.base))return toast(isleMsg(id,d));
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Une île par journée</h2></div>
   <p>${esc(isleMsg(id,d).replace(' Choisis un autre jour.',''))}</p>
   <p>Je peux consacrer ce jour ${ISLDE[z]} : ${off.length} étape${off.length>1?'s':''} (${off.map(s=>esc(byId(s.id).nom)).join(', ')}) retourne${off.length>1?'nt':''} dans « Pas encore au programme ». Tu peux aussi choisir un autre jour.</p>
   <div class="row" style="margin-top:8px"><button class="btn go" id="isyes">Consacrer ce jour ${ISLDE[z].split(' (')[0]}</button><button class="btn" id="isno">Choisir un autre jour</button></div></div>`;
  $('isno').onclick=()=>sh.close();
  $('isyes').onclick=()=>{const old=JSON.stringify(plan);d.steps=d.steps.filter(s=>isleZ(byId(s.id))===z);if(z==='G'&&DEFL[d.exc])delete d.exc;d.mod=true;savePlan();sh.close();
    const need=needLodge(id,d);if(need){lodgeAsk(id,d,need);undoPlan=old;return}
    d.steps.push({id,d:null,lock:true});undoPlan=old;remember(`${p.nom} ajouté : le ${dayLabel(d).toLowerCase()} est consacré ${ISLDE[z].split(' (')[0]}.`);savePlan();renderDay();renderFav();toast(p.nom+' ajouté au '+dayLabel(d))};
  if(!sh.open)sh.showModal();return 'ask'}
/* coup de foudre : jour déjà sur l'île, sinon jour vide (hors arrivée), avec le logement par défaut si la règle l'exige */
function islePlace(p){const z=isleZ(p),D=plan.days;
  let d=D.filter(x=>{const Z=dayZones(x);return Z.size===1&&Z.has(z)&&!(baseOf(x)&&DEFL[zoneLL(baseOf(x).lat,baseOf(x).lon)]&&zoneLL(baseOf(x).lat,baseOf(x).lon)!==z)}).sort((a,b)=>a.steps.length-b.steps.length)[0];
  if(!d)d=D.find((x,k)=>!x.steps.length&&kindOf(k)!=='arr'&&!(baseOf(x)&&DEFL[zoneLL(baseOf(x).lat,baseOf(x).lon)]&&zoneLL(baseOf(x).lat,baseOf(x).lon)!==z));
  if(!d)return null;let lg='';const need=needLodge(p.id,d);
  if(need){need.forEach(x=>{const k=dIdx(x);if(x.base&&!x.base.only&&D[k+1]&&!D[k+1].base){const{rng,...a}=x.base;D[k+1].base={...a,only:false}}x.base=defBase(z)});lg=DEFL[z].n}
  d.steps.push({id:p.id,d:null,lock:true});d.mod=true;return [d,lg]}
/* programme existant avec une journée mélangée : bandeau et correction annulable */
function mixMain(d){const Z=dayZones(d);if(Z.size<2)return null;if(DEFL[d.exc]&&!d.base)return d.exc;const b=baseOf(d),bz=b?zoneLL(b.lat,b.lon):'G';if(DEFL[bz]&&Z.has(bz))return bz;
  const n={};d.steps.forEach(s=>{const z=isleZ(byId(s.id));n[z]=(n[z]||0)+1});return Object.keys(n).sort((a,c)=>n[c]-n[a]||(a==='G'?1:-1))[0]}
function mixBox(d){const m=mixMain(d);if(!m)return '';const off=d.steps.filter(s=>isleZ(byId(s.id))!==m&&!isDone(s.id));
  return `<div class="note warn mixw"><b>Une seule île par journée.</b> Ce jour mélange ${[...dayZones(d)].map(z=>z==='G'?'la Guadeloupe « continentale »':{M:'Marie-Galante',S:'les Saintes',D:'La Désirade'}[z]).join(' et ')} : impossible dans la même journée. ${off.length?`<span class="row" style="margin-top:6px"><button class="btn go" id="mixfix">Corriger</button></span><small class="mute" style="display:block;margin-top:4px">Garde ${m==='G'?'la Guadeloupe « continentale »':{M:'Marie-Galante',S:'les Saintes',D:'La Désirade'}[m]} et déplace ${off.map(s=>esc(byId(s.id).nom)).join(', ')} vers un jour de ${off.length>1?'leur':'son'} île, sinon dans « Pas encore au programme ». Annulable.</small>`:''}</div>`}
function bindMix(d){const b=$('mixfix');if(!b)return;b.onclick=()=>{const old=JSON.stringify(plan),m=mixMain(d),off=d.steps.filter(s=>isleZ(byId(s.id))!==m&&!isDone(s.id));let mv=0,rm=0;
  d.steps=d.steps.filter(s=>!off.includes(s));
  off.forEach(s=>{const z=isleZ(byId(s.id)),o=plan.days.filter(x=>x!==d&&dayZones(x).size===1&&dayZones(x).has(z)).sort((a,c)=>a.steps.length-c.steps.length)[0];if(o){o.steps.push({...s,lock:true});o.mod=true;mv++}else rm++});
  let lg='';if(DEFL[m]&&d.steps.length){const tmp=d.steps.splice(0,d.steps.length),need=needLodge(tmp[0].id,d);d.steps=tmp;
    if(need){need.forEach(x=>{const k=dIdx(x),D=plan.days;if(x.base&&!x.base.only&&D[k+1]&&!D[k+1].base){const{rng,...a}=x.base;D[k+1].base={...a,only:false}}x.base=defBase(m)});lg=` Logement à réserver à ${DEFL[m].n} ajouté.`}}
  d.mod=true;savePlan();undoPlan=old;remember(`Journée corrigée : ${mv?mv+' étape'+(mv>1?'s':'')+' déplacée'+(mv>1?'s':'')+' vers un jour de leur île':''}${mv&&rm?', ':''}${rm?rm+' remise'+(rm>1?'s':'')+' dans « Pas encore au programme »':''}.${lg}`);renderDay();renderFav();toast('Journée corrigée')}}
