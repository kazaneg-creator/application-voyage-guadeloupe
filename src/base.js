
/* ---------- logement du jour, recalcul autour du logement, activités faites ---------- */
const LOC=__LOC__; /* [nom, lat, lon, rang 0 commune / 1 village / 2 quartier, commune la plus proche] : Overture Maps, divisions, décembre 2026 */
let done=store.get('done',{});
const saveDone=()=>store.set('done',done);
const isDone=id=>!!done[id];
const zoneLL=(lat,lon)=>lat<15.9&&lon<-61.5?'S':lat<16.05&&lon>-61.4?'M':lon>-61.12&&lat>16.25?'D':'G';
const dIdx=d=>plan.days.indexOf(d);
function baseDay(d){if(d.base)return d;for(let k=dIdx(d)-1;k>=0;k--){const b=plan.days[k].base;if(b&&!b.only)return plan.days[k]}return null}
const baseOf=d=>{const x=baseDay(d);return x?x.base:null};
const home=b=>b?{id:0,nom:b.lab||b.n,lat:b.lat,lon:b.lon,z:zoneLL(b.lat,b.lon),gc:'v',cat:'home'}:null;
const tmin=(a,b)=>leg(a,b).min;
const lateAt=p=>{const h=hoursOf(p);return h&&h.o!=null&&h.o>=15*60?h.o:/nocturne|de nuit/i.test(p.nom)?18*60:0};
const late=p=>lateAt(p)>0;
const EVE=p=>p.cat==='soiree'||p.cat==='resto'||late(p);
const nrm=s=>(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[-'’]/g,' ');
function todayId(){if(!plan.date)return null;const t0=new Date(plan.date+'T12:00:00'),n=new Date();n.setHours(12,0,0,0);const k=Math.round((n-t0)/864e5)+1;return plan.days.some(d=>d.id==='J'+k)?'J'+k:null}

/* ---------- règles du programme individualisé (validées par l'utilisateur, décembre 2026) ---------- */
const RY=()=>prefs?.rythme||'equilibre';
const KIDS=()=>prefs?.profil==='famille'?(prefs.enfants||'6-12'):'';
const RADIUS=()=>({calme:45,equilibre:60,intense:90})[RY()]||60;           /* logement → lieu le plus éloigné */
const ROADMAX=()=>(({calme:90,equilibre:150,intense:210})[RY()]||150)-(KIDS()==='moins6'?30:0); /* route cumulée par jour, hors bateau */
const START=()=>({tot:'07:30',tard:'10:00'})[prefs?.lever]||'08:30';
const REST=()=>({calme:4,equilibre:6})[RY()]||0;                            /* un jour libre tous les n jours */
const volMin=()=>{const m=(prefs?.vol||'').match(/^(\d{1,2}):(\d{2})$/);return m?+m[1]*60+ +m[2]:null};
const wetSeason=()=>{if(plan.date){const m=+plan.date.slice(5,7);return m>=7&&m<=11}return prefs?.saison==='hivernage'};
const isPT=p=>p&&p.ile===ILETS&&/Petite-Terre/i.test(p.nom);                 /* excursions d'une journée à Petite-Terre */
const SUNSET=p=>p&&(p.id===22||(p.cat==='plage'&&p.ile==='Basse-Terre'&&p.lon<-61.7)); /* côte sous le vent, Pointe des Châteaux : [À VÉRIFIER] */
const nRev=p=>webR(p).reduce((a,x)=>a+(x.n||0),0);
const BUSY=p=>p&&!EVE(p)&&p.cat!=='resto'&&nRev(p)>=300;                    /* « très fréquenté » : 300 avis web ou plus */
const MORNING=p=>p&&(p.cat==='rando'||BUSY(p)||(wetSeason()&&rainOf(p)==='eviter'));
const ileOf=p=>p.ile===ILETS?p.geo:p.ile;
function ileAt(pt){if(!pt||!pt.lat)return null;let b=null,bd=1e9;P.forEach(p=>{const i=ileOf(p);if(p.lat&&(i==='Grande-Terre'||i==='Basse-Terre')){const k=km(pt,p);if(k<bd){bd=k;b=i}}});return b}
const islOk=(p,isl)=>!isl||zone(p)!=='G'||ileOf(p)==='Grand Cul-de-Sac marin'||ileOf(p)===isl;
const mainCat=d=>{if(!d)return '';let b='',bm=0;d.steps.forEach(s=>{const p=byId(s.id);if(!p||EVE(p))return;const m=s.d??durMin(p.duree);if(m>bm){bm=m;b=p.cat}});return b};
const hardRando=d=>!!d&&d.steps.some(s=>{const p=byId(s.id);return p&&p.cat==='rando'&&/^dif/i.test(p.diff||'')});
function isMove(i){const d=plan.days[i];if(!d||!d.base||(d.base.only&&!(d.base.rng&&d.base.rng[0]===i))||i<1)return false;const pb=baseOf(plan.days[i-1]);return !!pb&&(pb.lat!==d.base.lat||pb.lon!==d.base.lon)}
/* nature du jour : arrivée (rien), départ (une activité légère le matin), excursion, repos, changement de logement, ou journée normale */
function kindOf(i){const N=plan.days.length,d=plan.days[i];if(!d)return '';if(N>=2&&i===0)return 'arr';if(N>=2&&i===N-1)return 'last';if(d.exc)return 'exc';if(d.rest)return 'rest';if(isMove(i))return 'move';return ''}
const homeFor=d=>d.exc==='M'&&!d.base?EXC.M:home(baseOf(d));

/* ordre des étapes : marché le matin, puis randos, sites très fréquentés et (saison des pluies) rivières ; le reste au plus court ; spots de coucher de soleil, restaurants et soirées en fin de journée */
function orderFrom(H,ids){
  const ps=ids.map(byId).filter(Boolean);
  const first=ps.filter(p=>p.cat==='marche'&&!late(p)),last=ps.filter(p=>EVE(p)&&!first.includes(p)),sun=ps.filter(p=>(SUNSET(p)||p.cat==='gouter')&&!first.includes(p)&&!last.includes(p)),
    morn=ps.filter(p=>MORNING(p)&&![...first,...last,...sun].includes(p)),mid=ps.filter(p=>![...first,...last,...sun,...morn].includes(p));
  const seq=[];let cur=H;
  const nn=arr=>{arr=arr.slice();while(arr.length){let bi=0,bd=1e9;arr.forEach((q,k)=>{const x=cur&&cur.lat&&q.lat?tmin(cur,q):999;if(x<bd){bd=x;bi=k}});cur=arr.splice(bi,1)[0];seq.push(cur)}};
  nn(first);nn(morn);nn(mid);nn(sun);nn(last);
  const cost=s=>{let c=0,prev=H;s.forEach(p=>{if(prev&&prev.lat&&p.lat)c+=tmin(prev,p);prev=p});if(H&&prev&&prev.lat)c+=tmin(prev,H);return c};
  const a=first.length+morn.length,b=a+mid.length;let best=cost(seq),imp=true,guard=0;
  while(imp&&guard++<50){imp=false;for(let i=a;i<b-1;i++)for(let j=i+1;j<b;j++){const s=seq.slice(0,i).concat(seq.slice(i,j+1).reverse(),seq.slice(j+1)),c=cost(s);if(c<best-0.5){best=c;seq.splice(0,seq.length,...s);imp=true}}}
  return seq.map(p=>p.id)}

/* même lieu en journée et en nocturne : pas les deux le même jour (23/12/2026) */
const TWIN={41:155,155:41,38:156,156:38,61:62,62:61};
/* même site : une seule des deux fiches par séjour dans les propositions (choix de l'utilisateur, 26/12/2026) */
const SOLO={61:62,62:61},soloOk=(id,d)=>!SOLO[id]||!isDone(SOLO[id])&&!plan.days.some(x=>x!==d&&x.steps.some(s=>s.id===SOLO[id]));
/* La Désirade : un déjeuner au restaurant par journée proposée, choisi à parts égales sur la note, le cadre (les deux sont sur la plage) et la proximité des visites (choix de l'utilisateur, 26/12/2026) */
const dzR=p=>!!p&&p.cat==='resto'&&zone(p)==='D';
/* remplit une journée : score « Pour vous » moins le temps de route, rayon et route plafonnés selon le rythme, variété, horaires, calendrier */
function fillDay(d,pool,tg){
  const i=dIdx(d),N=plan.days.length,kind=typeof tg==='string'?tg:kindOf(i)==='arr'?'arr':'',H=hubOf(d);
  const keep=d.steps.filter(s=>isDone(s.id)||s.lock).map(s=>s.id),oldD=id=>(d.steps.find(s=>s.id===id)||{}).d??null,lockOf=id=>!!(d.steps.find(s=>s.id===id)||{}).lock;
  /* moment choisi par l'utilisateur conservé (moment.js, 23/12/2026) */
  const pinOf=id=>{const o=d.steps.find(s=>s.id===id);return o&&o.mom?{mom:o.mom,...(o.force?{force:1}:{})}:{}},pins=d.steps.some(s=>s.mom);
  const mk=ids=>momOrder(ids.map(id=>({id,d:oldD(id),...(lockOf(id)?{lock:true}:{}),...pinOf(id)})),d.start,H,H);
  if(!d.start||d.auto||!d.mod)d.start=d.exc==='S'||d.exc==='D'||d.exc==='PT'?'07:30':START();
  const fin=()=>{d.auto=true;d.mod=false};
  if(kind==='arr'||!H){d.steps=mk(orderFrom(H,keep));if(kind==='arr')fin();return}
  if(d.exc==='PT'){const pt=[...pool].map(byId).filter(p=>isPT(p)&&!isDone(p.id)&&!hideReason(p)).sort((a,b)=>match(b)-match(a))[0];d.steps=mk(keep.concat(pt&&!keep.includes(pt.id)?[pt.id]:[]));fin();return}
  const ry=RY(),mx0={calme:2,equilibre:3,intense:5}[ry]||3,kids=KIDS(),dow=dowOf(d),vol=volMin();
  let mx=typeof tg==='number'?Math.min(mx0,tg):mx0,maxSt=typeof tg==='number'?tg+Math.ceil(tg/1.5):99,rad=d.exc?90:RADIUS(),lim=null,catOk=()=>true;
  if(kind==='rest'){mx=1;maxSt=1;rad=20;catOk=p=>p.cat==='plage'&&!late(p)}
  else if(kind==='move'){mx=1;maxSt=1;rad=30}
  else if(kind==='last'){mx=1;maxSt=1;rad=30;lim=13*60;catOk=p=>LIGHT.includes(p.cat)&&!late(p)&&(durMin(p.duree)<=120||p.cat==='plage')} /* jour du départ (22/12/2026) : 1 activité légère le matin, ≤ 2 h, finie avant 13 h retour compris, ≤ 30 min du dernier logement */
  const vmax=({calme:330,equilibre:420,intense:600}[ry]||420)*(typeof tg==='number'?Math.max(.35,Math.min(1,tg/mx0)):1),emax=kids==='moins6'?0:ry==='intense'?2:1;
  const LIM={resto:1,soiree:1,gouter:1,marche:1,plage:2},rmax=ROADMAX();
  const HT=d.exc&&homeFor(d)?homeFor(d):H;
  /* vrai trajet du jour (23/12/2026) : départ du logement de la veille ou du jour, arrivée au logement du soir, avec route jusqu'au port et traversée */
  const se=kind==='arr'?null:dayEnds(d),Hs=se&&se[0]||HT,He=se&&se[1]||HT,l0=Hs&&H&&Hs.z!==H.z?legPort(Hs,H):null,pr=l0&&l0.port&&l0.road?l0.road.min:0;
  if(pr&&(!d.mod||d.auto)){const [a,b]=d.start.split(':').map(Number),m=Math.max(390,Math.floor((a*60+b-pr)/5)*5);d.start=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')} /* départ avancé selon la route jusqu'au port, jamais avant 6h30 */
  const seq0=ids=>momOrder(orderFrom(H,ids).map(id=>({id,d:oldD(id),...pinOf(id)})),d.start,Hs,He);
  /* place du déjeuner dans la journée : la position qui fait le moins attendre et rouler */
  const seq=ids=>{const r=ids.find(id=>dzR(byId(id))&&!pinOf(id).mom);if(r==null)return seq0(ids);const o=seq0(ids.filter(x=>x!==r)),m={id:r,d:oldD(r)};let b=null;
    for(let k=0;k<=o.length;k++){const st=[...o.slice(0,k),m,...o.slice(k)],T=timeline({id:d.id,start:d.start,steps:st},Hs,He),x=T.L.find(x=>x.p.id===r),v=T.actEnd+T.road+(x.st>840?1e4:0);if(!b||v<b[0])b=[v,st]}return b[1]};
  const pinEnd=pins?timeline({start:d.start,steps:seq(keep)},Hs,He).actEnd:0;
  const test=ids=>{const tmp={start:d.start,steps:seq(ids)},T=timeline(tmp,Hs,He);
    const day=T.L.filter(x=>!EVE(x.p)),free=day.filter(x=>!x.s.mom),dayEnd=free.length?free[free.length-1].en:0,eve=T.L.some(x=>EVE(x.p)&&!dzR(x.p));if(T.L.some(x=>dzR(x.p)&&x.st>840&&!keep.includes(x.p.id)))return null;
    if(dayEnd>18.5*60||T.actEnd>Math.max(pinEnd,(eve?21.5:19.5)*60))return null;
    if(pins&&T.L.some(x=>x.s.mom&&pgMom(x.st)[0]!==x.s.mom)&&ids.length>keep.length)return null;
    if(kids==='moins6'&&(HT.virt?T.actEnd:T.end)>17.5*60)return null;
    if(lim!=null&&(HT.virt?T.actEnd:T.end)>lim)return null;
    if((d.exc==='S'||d.exc==='D')&&T.actEnd>17*60)return null; /* excursion en bateau : retour avant les derniers départs [À VÉRIFIER] */
    if(T.L.some(x=>EMB[x.p.id]&&x.en>17*60)&&ids.length>keep.length)return null; /* îlet : départ de l'îlet à 17h au plus tard [À VÉRIFIER] (23/12/2026) */
    if(T.L.some(x=>EMB[x.p.id])&&T.end>20.5*60&&ids.length>keep.length)return null;
    if(T.back&&T.back.port&&(T.actEnd>17*60||T.end>20.5*60)&&ids.length>keep.length)return null; /* aller-retour en bateau dans la journée : fin sur l'île à 17h [À VÉRIFIER], retour au logement à 20h30 au plus tard (choix de l'utilisateur) */
    if(T.road>rmax&&ids.length>keep.length)return null;
    if(day.filter(x=>x.p.cat!=='gouter'&&x.p.cat!=='marche').length>mx||day.reduce((a,x)=>a+x.du,0)>vmax||T.L.filter(x=>EVE(x.p)&&!dzR(x.p)).length>emax)return null;
    if(T.L.filter(x=>!dzR(x.p)).length>Math.max(maxSt,keep.length))return null;
    if(T.L.some(x=>!keep.includes(x.p.id)&&(i=>i&&!/trop tôt/.test(i))(hourIssue(x,dow))))return null;
    return tmp};
  const isl=N<=4&&!d.exc?ileAt(H):null,prev=plan.days[i-1],next=plan.days[i+1],noHard=hardRando(prev)||hardRando(next),pm=mainCat(prev),rep2=pm&&pm===mainCat(plan.days[i-2])?pm:'';
  const kidOk=p=>kids==='moins6'?!(p.cat==='rando'&&(durMin(p.duree)>60||/^(dif|mod)/i.test(p.diff||'')))&&p.cat!=='soiree':kids==='6-12'?!(p.cat==='rando'&&/^dif/i.test(p.diff||'')):true;
  const src=kind==='rest'||kind==='last'?new Set([...pool,...P.filter(p=>p.cat==='plage').map(p=>p.id)]):pool;
  let cand=[...src].map(byId).filter(p=>p&&p.lat&&!isDone(p.id)&&!hideReason(p)&&!isPT(p)&&!p.na&&zone(p)===H.z&&isleOk(p.id,d)&&islOk(p,isl)&&!dzR(p)&&catOk(p)&&kidOk(p)&&!(noHard&&p.cat==='rando'&&/^dif/i.test(p.diff||''))).map(p=>({p,t:tmin(H,p)})).filter(x=>x.t<=rad);
  const cal=p=>{if(dow==null)return 0;const h=hoursOf(p);let v=0;if((p.cat==='marche'||p.cat==='soiree')&&h&&h.d&&h.d.includes(dow)&&h.d.length<7)v+=8;if(dow===0&&p.cat==='plage')v-=10;return v};
  const used=new Set(plan.days.filter(x=>x!==d).flatMap(x=>x.steps.map(s=>s.id))),x0=p=>tmin(H,p);if(kind==='last'){const fr=cand.filter(x=>!used.has(x.p.id));if(fr.length)cand=fr} /* dernier matin : un lieu pas encore vu si possible, sinon une dernière baignade */
  const grow=s0=>{let ids=[...keep,...s0],best=test(ids)||(s0.length?null:{start:d.start,steps:pins?seq(ids):ids.map(id=>({id,d:oldD(id)}))});if(!best)return null;
  for(let n=0;n<10;n++){
    const cats={};ids.forEach(id=>{const c=byId(id).cat;cats[c]=(cats[c]||0)+1});
    const pts=ids.map(byId).filter(q=>q&&q.lat),near=p=>Math.min(x0(p),...pts.map(q=>tmin(q,p)));
    const ranked=cand.filter(x=>!ids.includes(x.p.id)&&!(TWIN[x.p.id]&&ids.includes(TWIN[x.p.id]))&&!(LIM[x.p.cat]&&(cats[x.p.cat]||0)>=LIM[x.p.cat])).map(x=>{const dm=pts.length?near(x.p):x.t;return {...x,dm,v:match(x.p)-dm-Math.max(0,dm-40)-12*(cats[x.p.cat]||0)+cal(x.p)-(rep2&&x.p.cat===rep2&&!EVE(x.p)?30:0)-(used.has(x.p.id)?20:0)}}).filter(x=>!pts.length||x.dm<=45).sort((a,b)=>b.v-a.v);
    let added=false;
    for(const x of ranked){const r=test([...ids,x.p.id]);if(r){ids.push(x.p.id);best=r;added=true;break}}
    if(!added)break}
    return {ids,best}};
  const seeds=H.z==='D'&&kind!=='last'&&!keep.some(id=>dzR(byId(id)))?P.filter(p=>dzR(p)&&!p.na&&!isDone(p.id)&&!used.has(p.id)&&!hideReason(p)&&!hoShut(p,d)&&isleOk(p.id,d)):[];
  const best=seeds.map(p=>{const g=grow([p.id]);if(!g)return null;const T=timeline(g.best,Hs,He);return {...g,v:g.ids.filter(id=>id!==p.id).reduce((a,id)=>a+match(byId(id)),0)+avg(webR(p))*10-T.road}}).filter(Boolean).sort((a,b)=>b.v-a.v)[0]?.best||grow([]).best;
  if(kind==='last')best.steps.forEach(s=>{const q=byId(s.id);if(q&&q.cat==='plage'&&(s.d??durMin(q.duree))>120)s.d=120}); /* dernier matin : baignade ramenée à 2 h */
  d.steps=best.steps.map(s=>lockOf(s.id)?{...s,lock:true}:s);
  /* 1re étape sur un îlet : départ avancé selon la route jusqu'à l'embarcadère, jamais avant 6h30 (23/12/2026) */
  {const f=byId(d.steps[0]?.id),e=f&&EMB[f.id];if(e&&Hs&&!pr&&(!d.mod||d.auto)){const r=leg(Hs,e).min,[a,b]=d.start.split(':').map(Number),m=Math.max(390,Math.floor((a*60+b-r)/5)*5);d.start=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0')}}
  fin()}

let undoPlan=null,undoMsg='';
/* répartition des activités sur le séjour : 5 modèles, arrivée et départ allégés */
const LIGHT=['plage','marche','gouter','resto'];
const REP=[['eq','Équilibré','Le même nombre d\'activités chaque jour.',x=>1],['debut','Plus au début','On en profite tout de suite, on ralentit vers la fin.',x=>1.6-1.2*x],['fin','Plus à la fin','On se repose d\'abord, on accélère ensuite.',x=>.4+1.2*x],['bords','Début et fin chargés','Calme au milieu du séjour.',x=>.4+2.4*Math.abs(x-.5)],['milieu','Milieu chargé','Calme au début et à la fin.',x=>1.6-2.4*Math.abs(x-.5)]];
const repOf=()=>REP.find(r=>r[0]===(prefs?.rep||'eq'))||REP[0];
const isLight=i=>['arr','last','rest','move'].includes(kindOf(i));
function shape(N,key){const f=(REP.find(r=>r[0]===key)||REP[0])[3],xs=[...Array(N)].map((_,i)=>f(N>1?i/(N-1):.5)),m=Math.max(...xs);return xs.map((v,i)=>N>=2&&(i===0||i===N-1)?0:v/m)}
function targets(days,pool){const N=plan.days.length,ry=prefs?.rythme||'equilibre',mx={calme:2,equilibre:3,intense:5}[ry]||3,sh=shape(N,prefs?.rep||'eq');
  const idx=days.map(dIdx),free=idx.filter(i=>!isLight(i)),out={};idx.forEach(i=>{if(isLight(i))out[i]=kindOf(i)});if(!free.length)return out;
  const avail=[...pool].map(byId).filter(p=>p&&p.lat&&!hideReason(p)&&!isDone(p.id)&&!EVE(p)&&!isPT(p)&&p.cat!=='gouter'&&p.cat!=='marche').length;
  const caps=free.map(i=>mx*sh[i]),sum=caps.reduce((a,b)=>a+b,0),k=Math.min(1,avail*.85/sum),t=caps.map(c=>c*k);
  const fl=t.map(Math.floor),left=Math.round(t.reduce((a,b)=>a+b,0))-fl.reduce((a,b)=>a+b,0);
  t.map((v,j)=>[v-fl[j],j]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,left)).forEach(([,j])=>fl[j]++);
  free.forEach((i,j)=>out[i]=fl[j]);return out}
const bars=(vals,cls='')=>`<span class="bars ${cls}" aria-hidden="true">${vals.map(v=>`<i style="height:${Math.round(4+v*22)}px"${v===0?' class="lt"':''}></i>`).join('')}</span>`;
const mainCount=d=>d.steps.map(s=>byId(s.id)).filter(p=>p&&!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche').length;
function repHTML(x){const N=x==='z'?(prefs.nbj||NBDEF()):plan.days.length,cur=prefs.rep||'eq';
  return `<fieldset class="q"><legend><h3>Comment répartir les activités sur le séjour ?</h3></legend><div class="opts">${REP.map(r=>`<button type="button" class="opt rep" aria-pressed="${r[0]===cur}" data-rep="${r[0]}"><b>${r[1]}${r[0]==='eq'?' <span class="rec">★ recommandé</span>':''}</b>${bars(shape(Math.max(N,3),r[0]))}<span>${r[2]}</span></button>`).join('')}</div>
  <p class="why" style="margin:6px 0 0;font-size:14px">Rien n'est prévu le jour d'arrivée. Le dernier jour, une seule activité légère le matin, près du dernier logement. Les barres claires les représentent.</p></fieldset>`}
function bindRep(root,x){root.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{prefs.rep=b.dataset.rep;store.set('prefs2',prefs);root.querySelectorAll('[data-rep]').forEach(o=>o.setAttribute('aria-pressed',o===b));if(x==='s'){$('sheet').close();setNbDays(plan.days.length,true)}})}
function repSheet(){const sh=$('sheet'),N=plan.days.length,mx=Math.max(1,...plan.days.map(mainCount));
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Répartition des activités</h2><button class="btn" id="rclose">Fermer</button></div>
  <p class="mute" style="margin:0;font-size:14px">Votre programme actuel (activités principales par jour, ${N} jours) :</p>${bars(plan.days.map(d=>mainCount(d)/mx),'big')}
  ${repHTML('s')}<p class="mute" style="font-size:13px;margin:0">Choisir un modèle recalcule tout le programme (bouton Annuler ensuite). Les activités faites et les étapes ajoutées ou déplacées à la main restent.</p></div>`;
  $('rclose').onclick=()=>sh.close();bindRep(sh,'s');if(!sh.open)sh.showModal()}
const EXCL={S:'Excursion aux Saintes · bateau à réserver',M:'Séjour à Marie-Galante · bateau et logement à réserver à Saint-Louis',D:'Excursion à La Désirade · bateau à réserver',PT:'Excursion à Petite-Terre · à réserver'};
function dayKind(d){const i=dIdx(d),k=kindOf(i);if(d.exc&&!d.base)return ` <span class="tag">${EXCL[d.exc]||'Excursion'}</span>`;if(!d.auto)return '';
  if(k==='arr')return ' <span class="tag">Jour d\'arrivée · rien de prévu</span>';
  if(k==='last')return ' <span class="tag">Jour du départ · une activité le matin, à moins de 30 min du logement</span>';
  if(k==='rest')return ' <span class="tag">Journée de repos · plage près du logement</span>';
  if(k==='move')return ' <span class="tag">Changement de logement · journée allégée</span>';return ''}
/* sans logement : chaque jour vise le meilleur lieu restant pour le profil, en restant proche de la veille */
const vcAt=p=>({id:0,nom:'secteur du jour ('+(p.lieu||ileOf(p))+')',lat:p.lat,lon:p.lon,z:'G',gc:'v',cat:'home',virt:1});
function seedDays(days,pool){let prev=null,isl=null;const N=plan.days.length,alt=new Map();
  days.forEach(d=>{const i=dIdx(d);if(d.base||baseOf(d)||d.exc||kindOf(i)==='arr'){if(d.vc)prev=d.vc;return}
    const rest=kindOf(i)==='rest',c=[...(rest?new Set([...pool,...P.filter(p=>p.cat==='plage').map(p=>p.id)]):pool)].map(byId).filter(p=>p&&p.lat&&!p.na&&zone(p)==='G'&&!isDone(p.id)&&!hideReason(p)&&!isPT(p)&&!EVE(p)&&(!isl||islOk(p,isl))&&(!rest||p.cat==='plage'));
    const used=new Set(plan.days.flatMap(x=>x.steps.map(s=>s.id))),L=c.map(p=>[p,match(p)-(prev?.5*tmin(prev,p):0)-(used.has(p.id)?40:0)]).sort((a,b)=>b[1]-a[1]);if(!L.length)return;
    const p=L[0][0];d.vc=vcAt(p);alt.set(d,L.slice(1,8).map(x=>x[0]));prev=d.vc;if(N<=4&&!isl)isl=ileAt(p)});return alt}
/* jours de repos : un tous les 4 jours (tranquille) ou 6 jours (équilibré), jamais la veille d'une excursion en bateau */
function planRest(days){const P0=REST(),N=plan.days.length;if(!P0)return;
  days.forEach(d=>{const i=dIdx(d);if(i<1||i>N-2||i%P0)return;let j=i;if(plan.days[j+1]&&plan.days[j+1].exc)j=i-1;const x=plan.days[j];
    if(j>=1&&days.includes(x)&&!x.exc&&!x.rest&&!x.steps.some(s=>isDone(s.id)||s.lock)&&!(plan.days[j+1]&&plan.days[j+1].exc))x.rest=true})}
function replanFrom(i){
  const before=new Set(plan.days.slice(0,i).flatMap(d=>d.steps.map(s=>s.id)));
  const pool=new Set(P.filter(p=>!before.has(p.id)&&!isDone(p.id)).map(p=>p.id));
  const days=plan.days.slice(i);days.forEach(d=>{delete d.exc;delete d.rest;delete d.vc;d.steps=d.steps.filter(s=>isDone(s.id)||s.lock);d.steps.forEach(s=>pool.delete(s.id))});
  planExc(days,pool);planRest(days);const alt=seedDays(days,pool);
  days.forEach(d=>{if(!hubOf(d))d.steps.forEach(s=>pool.delete(s.id))});
  const tg=targets(days.filter(d=>hubOf(d)),pool);let n=0;days.forEach(d=>{const k=dIdx(d);if(!hubOf(d)&&kindOf(k)!=='arr')return;const t=d.exc&&typeof tg[k]==='number'?Math.min(2,Math.max(1,tg[k])):tg[k],nk=d.steps.length;fillDay(d,pool,t);
    /* sans logement : si le secteur choisi ne donne rien, on essaie le suivant */
    for(const q of alt.get(d)||[]){if(d.steps.length>nk||!pool.has(q.id))break;d.vc=vcAt(q);fillDay(d,pool,t)}
    d.steps.forEach(s=>pool.delete(s.id));n++});
  plan.sig=sigNow();savePlan();return n}
function remember(msg){undoMsg=msg}
function doReplan(d,msg){const old=JSON.stringify(plan),n=replanFrom(dIdx(d));undoPlan=old;remember((msg?msg+' ':'')+(n?n+' jour'+(n>1?'s':'')+' recalculé'+(n>1?'s':'')+' autour de vos logements. Les activités faites ne bougent pas.':'Aucun jour à recalculer.'));renderDay();renderFav()}
function setBase(d,b){const old=JSON.stringify(plan);d.base=b;const n=replanFrom(dIdx(d));undoPlan=old;
  remember(`Logement du ${dayLabel(d)} : ${b.lab||b.n}${b.only?' (ce jour seulement)':''}. ${n} jour${n>1?'s':''} recalculé${n>1?'s':''} pour limiter la route.`);
  if($('sheet').open)$('sheet').close();renderDay();renderFav()}

function toggleDone(id,d){const p=byId(id);if(!p)return;
  if(done[id]){delete done[id];saveDone();toast(p.nom+' : n\'est plus marqué comme fait')}
  else{let ref=d||plan.days.find(x=>x.id===todayId())||(curDay().steps.some(s=>s.id===id)?curDay():plan.days.find(x=>x.steps.some(s=>s.id===id)))||curDay();
    const i=dIdx(ref),rm=[];
    plan.days.forEach((x,k)=>{if(k>i){const n=x.steps.length;x.steps=x.steps.filter(s=>s.id!==id);if(x.steps.length<n)rm.push(dayLabel(x).toLowerCase())}});
    done[id]={j:ref.id,t:Date.now()};saveDone();savePlan();
    toast('✓ '+p.nom+' : fait'+(rm.length?' · retiré du '+rm.join(', '):''))}
  renderDay();renderList();renderFav()}

const HOUSE='<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/></svg>';
const SRCL={loc:'centre du bourg ou du quartier',gps:'position GPS du téléphone',ll:'coordonnées saisies',def:'logement proposé par défaut : à réserver, puis à indiquer dans « Où dors-tu ? »'};
function baseLine(d){const B=baseOf(d),from=baseDay(d);
  if(!B)return `<div class="baseline">${HOUSE}<div><b>Où dormez-vous ?</b><span class="mute"> Indiquez le logement : le programme part de là, y revient et se recalcule pour limiter la route.</span></div><button class="btn go" id="bchg">Indiquer mon logement</button></div>`;
  return `<div class="baseline">${HOUSE}<div><b>${esc(B.lab||B.n)}</b><span class="mute"> · ${B.lab&&B.lab!==B.n?esc(B.n)+' · ':''}${SRCL[B.src]||''}${from!==d?' · depuis le '+dayLabel(from).toLowerCase():''}${B.only?(B.rng&&B.rng[1]>B.rng[0]?' · du '+dayLabel(plan.days[B.rng[0]]).toLowerCase()+' au '+dayLabel(plan.days[B.rng[1]]).toLowerCase():' · ce jour seulement'):''}</span></div><button class="btn" id="bchg">Changer</button><button class="btn" id="breplan">Recalculer à partir de ce jour</button></div>`}
function bindBase(d){$('bchg').onclick=()=>baseSheet();const r=$('breplan');if(r)r.onclick=()=>{if(confirm(`Recalculer le programme du ${dayLabel(d).toLowerCase()} et des jours suivants autour de vos logements ?\nLes activités faites et les étapes ajoutées ou déplacées à la main restent (tu pourras annuler).`))doReplan(d)};
  const u=$('undo');if(u)u.onclick=()=>{if(undoPlan){plan=JSON.parse(undoPlan);savePlan()}undoPlan=null;undoMsg='';renderDay();renderFav();toast('Programme précédent rétabli')};
  const x=$('undox');if(x)x.onclick=()=>{undoMsg='';renderDay()}}
function undoBox(){return undoMsg?`<div class="note okn">${esc(undoMsg)} ${undoPlan?'<button class="btn" id="undo">Annuler</button>':''}<button class="btn" id="undox">Valider</button></div>`:''}

function baseSheet(){const d=curDay(),sh=$('sheet'),cur=d.base,eff=baseOf(d);
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Logement du ${dayLabel(d).toLowerCase()}</h2><button class="btn" id="bclose">Fermer</button></div>
  <p class="mute" style="margin:0;font-size:14px">Le programme part du logement et y revient. Quand vous changez d'hébergement, indiquez-le le jour du changement : ce jour et les suivants sont recalculés pour limiter la route.</p>
  <label for="bname" style="font-size:14px;font-weight:600">Nom du logement (facultatif)</label><input id="bname" placeholder="ex. Gîte à Deshaies" value="${esc(cur?.lab||'')}">
  <fieldset class="bscope"><legend style="font-size:14px;font-weight:600">Valable</legend><label><input type="radio" name="bs" value="next" ${cur?.only?'':'checked'}> À partir de ce jour, jusqu'au prochain changement</label><label><input type="radio" name="bs" value="only" ${cur?.only?'checked':''}> Ce jour seulement (excursion, par exemple aux Saintes ou à Marie-Galante)</label></fieldset>
  <button class="btn sea" id="bgps">Utiliser ma position actuelle (GPS)</button>
  <input type="search" id="bq" placeholder="Commune ou quartier : Deshaies, Malendure…" aria-label="Rechercher une commune ou un quartier">
  <div class="list" id="blist"></div>
  <details><summary>Saisir des coordonnées GPS précises</summary><p class="mute" style="font-size:13px;margin:6px 0">Dans Google Maps, faites un appui long sur le logement puis copiez les chiffres, par exemple 16.2245, -61.3862.</p><div class="row"><input id="bll" placeholder="16.2245, -61.3862" inputmode="decimal" aria-label="Coordonnées GPS"><button class="btn" id="bllok">Valider</button></div></details>
  ${cur?'<button class="btn" id="bdel">Retirer le logement de ce jour</button>':''}
  <p class="mute" style="font-size:12px;margin:0">Communes et quartiers : Overture Maps (données ouvertes, décembre 2026). Le point est le centre du bourg ou du quartier, donc les temps de route restent des estimations.${eff&&!cur?' Ce jour reprend le logement du '+dayLabel(baseDay(d)).toLowerCase()+'.':''}</p></div>`;
  const opt=()=>({lab:$('bname').value.trim(),only:sh.querySelector('[name=bs]:checked').value==='only'});
  const inGP=(a,b)=>a>15.8&&a<16.56&&b>-61.9&&b<-60.95;
  const nearest=(a,b)=>LOC.filter(l=>l[3]<2).reduce((m,l)=>{const x=(l[1]-a)**2+(l[2]-b)**2;return x<m[0]?[x,l[0]]:m},[1e9,''])[1];
  const draw=()=>{const q=nrm($('bq').value.trim());const L=(q?LOC.filter(l=>nrm(l[0]).includes(q)).sort((a,b)=>(nrm(a[0]).startsWith(q)?0:1)-(nrm(b[0]).startsWith(q)?0:1)||a[3]-b[3]):LOC.filter(l=>l[3]===0)).slice(0,40);
    $('blist').innerHTML=L.length?L.map((l,k)=>`<button class="card bpick" data-k="${LOC.indexOf(l)}"><div><h3>${esc(l[0])}</h3><div class="meta">${['Commune','Village','Quartier'][l[3]]}${l[4]?', près de '+esc(l[4]):''}</div></div></button>`).join(''):'<div class="empty">Aucun lieu trouvé. Essayez sans accent, ou saisissez les coordonnées GPS.</div>';
    $('blist').querySelectorAll('.bpick').forEach(b=>b.onclick=()=>{const l=LOC[+b.dataset.k];setBase(d,{n:l[0],lat:l[1],lon:l[2],src:'loc',...opt()})})};
  $('bq').oninput=draw;draw();
  $('bclose').onclick=()=>sh.close();
  $('bgps').onclick=()=>{if(!navigator.geolocation)return toast('Localisation indisponible sur cet appareil');toast('Recherche de votre position…');
    navigator.geolocation.getCurrentPosition(g=>{const a=g.coords.latitude,b=g.coords.longitude;if(!inGP(a,b))return toast('Votre position est hors de la Guadeloupe');setBase(d,{n:'Ma position, près de '+nearest(a,b),lat:+a.toFixed(5),lon:+b.toFixed(5),src:'gps',...opt()})},
      ()=>toast('Position refusée ou introuvable : choisissez la commune'),{enableHighAccuracy:true,timeout:15000})};
  $('bllok').onclick=()=>{const m=$('bll').value.match(/(-?\d+[.,]\d+)\s*[,; ]\s*(-?\d+[.,]\d+)/);if(!m)return toast('Format attendu : 16.2245, -61.3862');
    const a=+m[1].replace(',','.'),b=+m[2].replace(',','.');if(!inGP(a,b))return toast('Ces coordonnées ne sont pas en Guadeloupe');setBase(d,{n:'Près de '+nearest(a,b),lat:a,lon:b,src:'ll',...opt()})};
  const del=$('bdel');if(del)del.onclick=()=>{const old=JSON.stringify(plan);delete d.base;const n=replanFrom(dIdx(d));undoPlan=old;remember('Logement retiré. '+(n?n+' jour(s) recalculé(s).':''));sh.close();renderDay();renderFav()};
  if(!sh.open)sh.showModal()}

function backRow(T){if(!T.back||!T.L.length)return '';const b=T.back;
  return `<div class="leg home">Retour au logement · ${b.t==='bateau'?'traversée en bateau (horaires à vérifier)':b.t==='pied'?'à pied':'≈ '+dur(b.min)+' de route · '+b.km+' km'} · <a href="${legUrl(T.L[T.L.length-1].p,T.H)}" target="_blank" rel="noopener">trajet</a> · arrivée vers ${hm(T.end)}</div>`}
function leftBox(){const inPlan=new Set(plan.days.flatMap(d=>d.steps.map(s=>s.id)));
  const left=P.filter(p=>!inPlan.has(p.id)&&!isDone(p.id)&&!hideReason(p)).sort((a,b)=>match(b)-match(a));
  const dn=P.filter(p=>isDone(p.id));
  const mg=left.some(p=>zone(p)==='M');
  return (mg?'<div class="note"><b>Marie-Galante</b> n\'est pas au programme : on n\'y va pas sans dormir sur l\'île. Indique un logement sur l\'île dans « Où dors-tu ? », ou ajoute une de ses activités à un jour : l\'application proposera un logement à réserver à Saint-Louis.</div>':'')+(left.length?`<details class="more"><summary>Pas encore au programme (${left.length})</summary><p class="mute" style="font-size:13px;margin:6px 0">Trop loin des logements, plus de place dans les journées, ou retirées par vous. Ouvrez une fiche pour l'ajouter à un jour.</p><div class="list">${left.map(card).join('')}</div></details>`:'')+
   (dn.length?`<details class="more"><summary>Déjà fait (${dn.length})</summary><div class="list">${dn.map(card).join('')}</div></details>`:'')}
document.getElementById('sheet').addEventListener('click',e=>{const b=e.target.closest('#sdone');if(!b)return;const id=+b.dataset.id;toggleDone(id,null);const on=isDone(id);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Déjà fait (annuler)':'Marquer comme fait'});

/* ---------- nombre de jours choisi par l'utilisateur ---------- */
/* sans logement, chaque jour vise un secteur : celui du jour correspondant dans la proposition de l'application, étalée sur le nombre de jours choisi */
function vcOf(d){return d.vc||null}
const EXC={S:{id:0,nom:'Les Saintes (Terre-de-Haut)',lat:15.86807,lon:-61.58215,z:'S',gc:'v',cat:'home',virt:1},
 M:{id:0,nom:'Logement à réserver · Saint-Louis (Marie-Galante)',lat:15.954,lon:-61.31671,z:'M',gc:'v',cat:'home',virt:1},
 D:{id:0,nom:'La Désirade',lat:16.32004,lon:-61.04827,z:'D',gc:'v',cat:'home',virt:1},
 PT:{id:0,nom:'Saint-François (départ des bateaux pour Petite-Terre)',lat:16.2532,lon:-61.27507,z:'G',gc:'v',cat:'home',virt:1}}; /* centres de bourg : Overture Maps */
const hubOf=d=>(d.exc&&!d.base?EXC[d.exc]:null)||home(baseOf(d))||vcOf(d);
const NBDEF=()=>PROPO.days.length;
function setNbDays(N,force){N=Math.max(1,Math.min(30,N|0||NBDEF()));prefs.nbj=N;store.set('prefs2',prefs);const rep=prefs.rep||'eq';
  if(N===plan.days.length&&(plan.rep||'eq')===rep&&!force)return false;
  const old=JSON.stringify(plan),prev=plan.days;
  if(false){plan.days=JSON.parse(JSON.stringify(PROPO.days));const pd=new Set();Object.entries(done).forEach(([id,v])=>{plan.days.forEach((d,k)=>{const j=plan.days.findIndex(x=>x.id===v.j);if(j>=0&&k>j)d.steps=d.steps.filter(s=>s.id!==+id)})})}
  else{plan.days=Array.from({length:N},(_,i)=>{const o=prev[i]||{};const d={id:'J'+(i+1),start:o.start||'08:30',mod:false,steps:(o.steps||[]).filter(s=>s.lock&&!isDone(s.id))};if(o.base)d.base=o.base;return d});
    Object.entries(done).forEach(([id,v])=>{const d=plan.days.find(x=>x.id===v.j);if(d)d.steps.push({id:+id,d:null})});
    replanFrom(0)}
  if(!plan.days.some(d=>d.id===day))day='J1';
  plan.rep=rep;savePlan();undoPlan=old;remember(`Programme recalculé : ${N} jour${N>1?'s':''}, répartition « ${repOf()[1].toLowerCase()} ». Les activités faites sont conservées.`);renderDay();renderFav();return true}
function resetDay(d){const inOther=new Set(plan.days.filter(x=>x!==d).flatMap(x=>x.steps.map(s=>s.id)));
  {const pool=new Set(P.filter(p=>!inOther.has(p.id)&&!isDone(p.id)).map(p=>p.id));fillDay(d,pool,targets([d],pool)[dIdx(d)])}savePlan();renderDay();renderFav();toast('Journée recalculée')}
function nbHTML(x){const N=prefs.nbj||plan.days.length||NBDEF();
  return `<fieldset class="q"><legend><h3>Combien de jours voulez-vous planifier ?</h3></legend><div class="nbj"><button type="button" class="btn" data-nb="-1" aria-label="Un jour de moins">−</button><input type="number" id="nb${x}" min="1" max="30" value="${N}" aria-label="Nombre de jours"><button type="button" class="btn" data-nb="1" aria-label="Un jour de plus">+</button><span>jours</span>${x==='q'?'<button type="button" class="btn sea" id="nbok" hidden>Recalculer le programme</button>':''}</div>
  <p class="why" style="margin:6px 0 0;font-size:14px">Par défaut : ${NBDEF()} jours, la durée proposée par l'application. Les activités sont réparties sur le nombre de jours choisi${x==='q'?'. Le recalcul est annulable ; les activités faites et les étapes ajoutées ou déplacées à la main restent':''}.</p></fieldset>`}
function bindNb(root,x){const inp=root.querySelector('#nb'+x),ok=root.querySelector('#nbok');if(!inp)return;
  const set=v=>{v=Math.max(1,Math.min(30,(v|0)||1));inp.value=v;if(x==='z'){prefs.nbj=v;store.set('prefs2',prefs)}else if(ok)ok.hidden=v===plan.days.length};
  root.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>set(+inp.value+ +b.dataset.nb));inp.onchange=()=>set(+inp.value);
  if(ok)ok.onclick=()=>{setNbDays(+inp.value);ok.hidden=true;location.hash='programme'}}

/* ---------- cohérence : profil ou date modifiés, bus, saison, excursion, pause, cartes ---------- */
const sigNow=()=>JSON.stringify([prefs.interets,prefs.profil,prefs.budget,prefs.physique,prefs.mobilite,prefs.rythme,prefs.transport,prefs.resa,plan.date||null,prefs.enfants||null,prefs.lever||null,prefs.vol||null,prefs.saison||null]);
function staleBox(){return plan.sig&&plan.sig!==sigNow()&&plan.days.some(d=>d.auto)?`<div class="note warn stale"><b>Votre profil ou la date d'arrivée ont changé</b> depuis le calcul du programme. <span class="row" style="margin-top:6px"><button class="btn go" id="stalego">Recalculer le programme</button><button class="btn" id="staleno">Garder tel quel</button></span></div>`:''}
function bindStale(){const g=$('stalego'),n=$('staleno');
  if(g)g.onclick=()=>{const t=todayId();if(t)doReplan(plan.days.find(x=>x.id===t),'Programme recalculé à partir d\'aujourd\'hui.');else setNbDays(plan.days.length,true)};
  if(n)n.onclick=()=>{plan.sig=sigNow();savePlan();renderDay()}}
/* îles ajoutées selon la durée : 7 j et plus les Saintes (1 jour), 10 j et plus Marie-Galante, 14 j et plus Petite-Terre ou La Désirade (1 jour).
   Marie-Galante : jamais sans logement sur l'île ; séjour d'environ 15 % du voyage (entre 10 et 20 %, 2 jours minimum), logement par défaut à Saint-Louis (demande du 22/12/2026) */
const mgLen=N=>Math.max(2,Math.round(N*.15));
function planExc(days,pool){const N=plan.days.length;if(N<7)return;
  const ok=d=>!d.base&&!d.exc&&kindOf(dIdx(d))===''&&!d.steps.some(s=>isDone(s.id)||s.lock)&&(!baseOf(d)||zoneLL(baseOf(d).lat,baseOf(d).lon)==='G');
  const put=(f,len,z,st)=>{const mid=Math.round((N-1)*f);let best=null,bd=1e9;
    for(let j=0;j+len<=N;j++){const ds=plan.days.slice(j,j+len);if(!ds.every(d=>days.includes(d)&&ok(d)))continue;const dd=Math.abs(j-mid)+(plan.days[j-1]?.exc||plan.days[j+len]?.exc?2:0);if(dd<bd){bd=dd;best=ds}}
    if(best)best.forEach(d=>{d.exc=z;if(st)d.start=st});return !!best};
  const has=z=>plan.days.some(d=>{const b=baseOf(d);return b&&zoneLL(b.lat,b.lon)===z});
  const av=f=>[...pool].map(byId).filter(p=>p&&p.lat&&!isDone(p.id)&&!hideReason(p)&&f(p));
  if(!has('S')&&av(p=>zone(p)==='S').length>=2)put(.55,1,'S','07:30');
  if(N>=10&&!has('M')&&av(p=>zone(p)==='M').length>=2)put(.3,mgLen(N),'M');
  if(N>=14){const pt=av(isPT).map(match).sort((a,b)=>b-a)[0]||0,dz=has('D')?[]:av(p=>zone(p)==='D').map(match).sort((a,b)=>b-a),ds=dz.length?(dz[0]+(dz[1]??dz[0]))/2:0;
    if(pt||ds)put(.8,1,pt>=ds?'PT':'D','07:30')}}
const nearTown=p=>LOC.filter(l=>l[3]<2).reduce((m,l)=>{const k=km(p,{lat:l[1],lon:l[2]});return k<m[0]?[k,l[0]]:m},[1e9,'']);
const farBus=p=>prefs?.transport==='bus'&&p.lat&&nearTown(p)[0]>3;
const floodRisk=p=>prefs?.saison==='hivernage'&&rainOf(p)==='eviter';
const extraTags=p=>(farBus(p)?' <span class="tag tw">Loin d\'un bourg</span>':'')+(floodRisk(p)?' <span class="tag tw">Crue possible</span>':'');
function sheetNotes(p){let h='';
  if(farBus(p)){const [k,n]=nearTown(p);h+=`<div class="note warn">En bus et taxi : ce lieu est à ${Math.round(k)} km à vol d'oiseau du bourg le plus proche (${esc(n)}). Prévoyez un taxi ou une excursion organisée.</div>`}
  if(floodRisk(p))h+='<div class="note warn">Saison des pluies (juillet à novembre) : une crue peut survenir d\'un coup en rivière. Consultez la vigilance de Météo-France avant de partir, et renoncez s\'il a plu sur les hauteurs.</div>';
  return h}
function seasonWarn(T){const w=[];if(T.L.some(x=>floodRisk(x.p)))w.push('Saison des pluies : rivière ou cascade au programme. Consultez la vigilance de Météo-France le matin même.');
  if(T.L.some(x=>farBus(x.p)))w.push('En bus et taxi : certaines étapes sont loin d\'un bourg, prévoyez un taxi.');return w}
function dateHTML(){return `<fieldset class="q"><legend><h3>Date d'arrivée <span style="font-weight:400;font-size:15px">(facultatif)</span></h3></legend><input type="date" id="wdate" value="${plan.date||''}" aria-label="Date d'arrivée"><p class="why" style="margin:6px 0 0;font-size:14px">Sert à écarter les lieux fermés ce jour-là et à repérer « aujourd'hui » pendant le voyage.</p></fieldset>`}
function uniqBases(){const seen=new Set();return plan.days.map(d=>d.base).filter(b=>b&&!seen.has(b.lat+','+b.lon)&&seen.add(b.lat+','+b.lon)).map(home)}
let openStep=-1;

/* ---------- aller vers l'étape 1 et retour (demande de l'utilisateur, 22/12/2026) ----------
   Ports d'embarquement : Overture Maps (release 2026-12-16.0). Compagnies, durées et horaires des bateaux : à vérifier. */
const PORTS={S:[{nom:'Embarcadère de Trois-Rivières',lat:15.96827,lon:-61.64446}],D:[{nom:'Gare maritime de Saint-François',lat:16.25038,lon:-61.273}],
 M:[{nom:'Gare maritime de Pointe-à-Pitre (Bergevin)',lat:16.24123,lon:-61.54121}]}; /* Marie-Galante : départ de Pointe-à-Pitre uniquement (demande de l'utilisateur, 23/12/2026) */
PORTS.S.concat(PORTS.D,PORTS.M).forEach(p=>{p.id=0;p.z='G';p.gc='v';p.cat='port'});
/* trajet entre le logement et une île : route jusqu'au port le plus proche du logement, puis traversée (2 h avec l'attente, estimation déjà utilisée) */
/* ports d'arrivée sur les îles et durées de traversée (demande de l'utilisateur, 23/12/2026) : coordonnées OpenStreetMap (Nominatim, 23/12/2026) ;
   durées d'après des sites de réservation et guides [À VÉRIFIER], plus 30 min d'attente et d'embarquement à chaque départ */
const PARR={M:{nom:'Gare maritime de Grand-Bourg (Marie-Galante)',lat:15.88119,lon:-61.31625},S:{nom:'Débarcadère de Terre-de-Haut (Les Saintes)',lat:15.86872,lon:-61.58353},D:{nom:'Port de Beauséjour (La Désirade)',lat:16.30258,lon:-61.07169}};
Object.entries(PARR).forEach(([z,p])=>{p.id=0;p.z=z;p.gc='v';p.cat='port'});
const PWAIT=30,PCROSS=(port,zi)=>zi==='M'?60:zi==='S'?25:zi==='D'?45:90;
function legPort(a,b,back){const l=leg(a,b);if(l.t!=='bateau')return l;const H=back?b:a,I=back?a:b,zi=zone(I);
  if(zone(H)!=='G'||!PORTS[zi])return l;const port=PORTS[zi].slice().sort((x,y)=>km(H,x)-km(H,y))[0],r=leg(H,port),arr=PARR[zi],x=PCROSS(port,zi);
  if(!arr)return {...l,min:l.min+r.min,port,road:r};
  const r2=back?leg(I,arr):leg(arr,I);
  return {...l,min:r.min+PWAIT+x+r2.min,port,road:r,arr,cross:x,wait:PWAIT,road2:r2}}
/* journée qui commence ou finit sur une autre île que son logement : départ du logement de la veille, retour au logement suivant */
function dayEnds(d){const i=dIdx(d),H=homeFor(d);if(!H)return null;const isl=z=>z&&z!=='G';let s=null,e=null;
  if(isl(H.z)&&i>0){const pb=homeFor(plan.days[i-1]);if(pb&&pb.z!==H.z&&!(plan.days[i-1].exc===H.z&&!plan.days[i-1].base))s=pb}
  if(d.exc==='M'&&!d.base&&plan.days[i+1]&&!(plan.days[i+1].exc==='M'&&!plan.days[i+1].base)){const nb=home(baseOf(plan.days[i+1]));if(nb&&nb.z!=='M')e=nb}
  return s||e?[s,e]:null}
