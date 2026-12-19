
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

/* ordre des étapes : marché le matin, restaurants et soirées en fin de journée, le reste au plus court depuis le logement (plus proche voisin puis 2-opt) */
function orderFrom(H,ids){
  const ps=ids.map(byId).filter(Boolean);
  const first=ps.filter(p=>p.cat==='marche'&&!late(p)),last=ps.filter(p=>EVE(p)),mid=ps.filter(p=>!first.includes(p)&&!last.includes(p));
  const seq=[];let cur=H;
  const nn=arr=>{arr=arr.slice();while(arr.length){let bi=0,bd=1e9;arr.forEach((q,k)=>{const x=cur&&cur.lat&&q.lat?tmin(cur,q):999;if(x<bd){bd=x;bi=k}});cur=arr.splice(bi,1)[0];seq.push(cur)}};
  nn(first);nn(mid);nn(last);
  const cost=s=>{let c=0,prev=H;s.forEach(p=>{if(prev&&prev.lat&&p.lat)c+=tmin(prev,p);prev=p});if(H&&prev&&prev.lat)c+=tmin(prev,H);return c};
  const a=first.length,b=a+mid.length;let best=cost(seq),imp=true,guard=0;
  while(imp&&guard++<50){imp=false;for(let i=a;i<b-1;i++)for(let j=i+1;j<b;j++){const s=seq.slice(0,i).concat(seq.slice(i,j+1).reverse(),seq.slice(j+1)),c=cost(s);if(c<best-0.5){best=c;seq.splice(0,seq.length,...s);imp=true}}}
  return seq.map(p=>p.id)}

/* remplit une journée autour du logement : score « Pour vous » moins le temps de route, variété des catégories, horaires et rythme respectés */
function fillDay(d,pool,tg){
  const H=hubOf(d);if(!H)return;
  const keep=d.steps.filter(s=>isDone(s.id)).map(s=>s.id);
  const light=tg==='light'||tg===0,ry=prefs?.rythme||'equilibre',mx0={calme:2,equilibre:3,intense:5}[ry]||3,mx=typeof tg==='number'?Math.min(mx0,tg):mx0,maxSt=light?1:typeof tg==='number'?tg+Math.ceil(tg/1.5):99,vmax=({calme:330,equilibre:420,intense:600}[ry]||420)*(typeof tg==='number'?Math.max(.35,Math.min(1,tg/mx0)):1),emax=ry==='intense'?2:1,dow=dowOf(d),oldD=id=>(d.steps.find(s=>s.id===id)||{}).d??null;
  const LIM={resto:1,soiree:1,gouter:1,marche:1,plage:2};
  const test=ids=>{const tmp={start:d.start||'08:30',steps:orderFrom(H,ids).map(id=>({id,d:oldD(id)}))},T=timeline(tmp,H);
    const day=T.L.filter(x=>!EVE(x.p)),dayEnd=day.length?day[day.length-1].en:0,eve=T.L.some(x=>EVE(x.p));
    if(dayEnd>18.5*60||T.actEnd>(eve?21.5:19.5)*60)return null;
    if(day.filter(x=>x.p.cat!=='gouter'&&x.p.cat!=='marche').length>mx||day.reduce((a,x)=>a+x.du,0)>vmax||T.L.filter(x=>EVE(x.p)).length>emax)return null;
    if(T.L.length>Math.max(maxSt,keep.length))return null;
    if(T.L.some(x=>!keep.includes(x.p.id)&&(i=>i&&!/trop tôt/.test(i))(hourIssue(x,dow))))return null;
    return tmp};
  let cand=[...pool].map(byId).filter(p=>p&&p.lat&&!isDone(p.id)&&!hideReason(p)&&zone(p)===H.z&&(!light||(LIGHT.includes(p.cat)&&durMin(p.duree)<=180))).map(p=>({p,t:tmin(H,p)})).filter(x=>x.t<=(light?45:90));
  const x0=p=>tmin(H,p);let ids=keep.slice(),best=test(ids)||{start:d.start||'08:30',steps:ids.map(id=>({id,d:oldD(id)}))};
  for(let n=0;n<10;n++){
    const cats={};ids.forEach(id=>{const c=byId(id).cat;cats[c]=(cats[c]||0)+1});
    const pts=ids.map(byId).filter(q=>q&&q.lat),near=p=>Math.min(x0(p),...pts.map(q=>tmin(q,p)));
    const ranked=cand.filter(x=>!ids.includes(x.p.id)&&!(LIM[x.p.cat]&&(cats[x.p.cat]||0)>=LIM[x.p.cat])).map(x=>{const dm=pts.length?near(x.p):x.t;return {...x,dm,v:match(x.p)-dm-Math.max(0,dm-40)-12*(cats[x.p.cat]||0)}}).filter(x=>!pts.length||x.dm<=45).sort((a,b)=>b.v-a.v);
    let added=false;
    for(const x of ranked){const r=test([...ids,x.p.id]);if(r){ids.push(x.p.id);best=r;added=true;break}}
    if(!added)break}
  d.steps=best.steps;d.auto=true;d.mod=false}

let undoPlan=null,undoMsg='';
/* répartition des activités sur le séjour : 5 modèles, arrivée et départ allégés */
const LIGHT=['plage','marche','gouter','resto'];
const REP=[['eq','Équilibré','Le même nombre d\'activités chaque jour.',x=>1],['debut','Plus au début','On en profite tout de suite, on ralentit vers la fin.',x=>1.6-1.2*x],['fin','Plus à la fin','On se repose d\'abord, on accélère ensuite.',x=>.4+1.2*x],['bords','Début et fin chargés','Calme au milieu du séjour.',x=>.4+2.4*Math.abs(x-.5)],['milieu','Milieu chargé','Calme au début et à la fin.',x=>1.6-2.4*Math.abs(x-.5)]];
const repOf=()=>REP.find(r=>r[0]===(prefs?.rep||'eq'))||REP[0];
const isLight=i=>{const N=plan.days.length;return N>=3&&(i===0||i===N-1)};
function shape(N,key){const f=(REP.find(r=>r[0]===key)||REP[0])[3],xs=[...Array(N)].map((_,i)=>f(N>1?i/(N-1):.5)),m=Math.max(...xs);return xs.map((v,i)=>N>=3&&(i===0||i===N-1)?0:v/m)}
function targets(days,pool){const N=plan.days.length,ry=prefs?.rythme||'equilibre',mx={calme:2,equilibre:3,intense:5}[ry]||3,sh=shape(N,prefs?.rep||'eq');
  const idx=days.map(dIdx),free=idx.filter(i=>!isLight(i)),out={};idx.forEach(i=>{if(isLight(i))out[i]='light'});if(!free.length)return out;
  const avail=[...pool].map(byId).filter(p=>p&&p.lat&&!hideReason(p)&&!isDone(p.id)&&!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche').length;
  const caps=free.map(i=>mx*sh[i]),sum=caps.reduce((a,b)=>a+b,0),k=Math.min(1,avail*.85/sum),t=caps.map(c=>c*k);
  const fl=t.map(Math.floor),left=Math.round(t.reduce((a,b)=>a+b,0))-fl.reduce((a,b)=>a+b,0);
  t.map((v,j)=>[v-fl[j],j]).sort((a,b)=>b[0]-a[0]).slice(0,Math.max(0,left)).forEach(([,j])=>fl[j]++);
  free.forEach((i,j)=>out[i]=fl[j]);return out}
const bars=(vals,cls='')=>`<span class="bars ${cls}" aria-hidden="true">${vals.map(v=>`<i style="height:${Math.round(4+v*22)}px"${v===0?' class="lt"':''}></i>`).join('')}</span>`;
const mainCount=d=>d.steps.map(s=>byId(s.id)).filter(p=>p&&!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche').length;
function repHTML(x){const N=x==='z'?(prefs.nbj||NBDEF()):plan.days.length,cur=prefs.rep||'eq';
  return `<fieldset class="q"><legend><h3>Comment répartir les activités sur le séjour ?</h3></legend><div class="opts">${REP.map(r=>`<button type="button" class="opt rep" aria-pressed="${r[0]===cur}" data-rep="${r[0]}"><b>${r[1]}${r[0]==='eq'?' <span class="rec">★ recommandé</span>':''}</b>${bars(shape(Math.max(N,3),r[0]))}<span>${r[2]}</span></button>`).join('')}</div>
  <p class="why" style="margin:6px 0 0;font-size:14px">Le jour d'arrivée et le jour du départ restent légers : une activité simple au plus (plage, marché, resto). Les barres claires les représentent.</p></fieldset>`}
function bindRep(root,x){root.querySelectorAll('[data-rep]').forEach(b=>b.onclick=()=>{prefs.rep=b.dataset.rep;store.set('prefs2',prefs);root.querySelectorAll('[data-rep]').forEach(o=>o.setAttribute('aria-pressed',o===b));if(x==='s'){$('sheet').close();setNbDays(plan.days.length,true)}})}
function repSheet(){const sh=$('sheet'),N=plan.days.length,mx=Math.max(1,...plan.days.map(mainCount));
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Répartition des activités</h2><button class="btn" id="rclose">Fermer</button></div>
  <p class="mute" style="margin:0;font-size:14px">Votre programme actuel (activités principales par jour, ${N} jours) :</p>${bars(plan.days.map(d=>mainCount(d)/mx),'big')}
  ${repHTML('s')}<p class="mute" style="font-size:13px;margin:0">Choisir un modèle recalcule tout le programme. Vos changements à la main sont remplacés (bouton Annuler ensuite) ; les activités faites restent.</p></div>`;
  $('rclose').onclick=()=>sh.close();bindRep(sh,'s');if(!sh.open)sh.showModal()}
function dayKind(d){const N=plan.days.length,i=dIdx(d);if(d.exc&&!d.base)return ' <span class="tag">Excursion aux Saintes · bateau à réserver</span>';if(!d.auto||N<3)return '';return i===0?' <span class="tag">Jour d\'arrivée · léger</span>':i===N-1?' <span class="tag">Jour du départ · léger</span>':''}
function replanFrom(i){
  const before=new Set(plan.days.slice(0,i).flatMap(d=>d.steps.map(s=>s.id)));
  const pool=new Set(P.filter(p=>!before.has(p.id)&&!isDone(p.id)).map(p=>p.id));
  const days=plan.days.slice(i);days.forEach(d=>{delete d.exc});planExc(days,pool);
  days.forEach(d=>{if(!hubOf(d))d.steps.forEach(s=>pool.delete(s.id))});
  const tg=targets(days.filter(d=>hubOf(d)),pool);let n=0;days.forEach(d=>{if(!hubOf(d))return;fillDay(d,pool,d.exc&&typeof tg[dIdx(d)]==='number'?Math.min(2,Math.max(1,tg[dIdx(d)])):tg[dIdx(d)]);d.steps.forEach(s=>pool.delete(s.id));n++});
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
const SRCL={loc:'centre du bourg ou du quartier',gps:'position GPS du téléphone',ll:'coordonnées saisies'};
function baseLine(d){const B=baseOf(d),from=baseDay(d);
  if(!B)return `<div class="baseline">${HOUSE}<div><b>Où dormez-vous ?</b><span class="mute"> Indiquez le logement : le programme part de là, y revient et se recalcule pour limiter la route.</span></div><button class="btn go" id="bchg">Indiquer mon logement</button></div>`;
  return `<div class="baseline">${HOUSE}<div><b>${esc(B.lab||B.n)}</b><span class="mute"> · ${B.lab&&B.lab!==B.n?esc(B.n)+' · ':''}${SRCL[B.src]||''}${from!==d?' · depuis le '+dayLabel(from).toLowerCase():''}${B.only?' · ce jour seulement':''}</span></div><button class="btn" id="bchg">Changer</button><button class="btn" id="breplan">Recalculer à partir de ce jour</button></div>`}
function bindBase(d){$('bchg').onclick=()=>baseSheet();const r=$('breplan');if(r)r.onclick=()=>{if(confirm(`Recalculer le programme du ${dayLabel(d).toLowerCase()} et des jours suivants autour de vos logements ?\nVos changements sur ces jours seront remplacés (vous pourrez annuler). Les activités faites restent.`))doReplan(d)};
  const u=$('undo');if(u)u.onclick=()=>{if(undoPlan){plan=JSON.parse(undoPlan);savePlan()}undoPlan=null;undoMsg='';renderDay();renderFav();toast('Programme précédent rétabli')};
  const x=$('undox');if(x)x.onclick=()=>{undoMsg='';renderDay()}}
function undoBox(){return undoMsg?`<div class="note okn">${esc(undoMsg)} ${undoPlan?'<button class="btn" id="undo">Annuler</button>':''}<button class="btn" id="undox" aria-label="Masquer">×</button></div>`:''}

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
  return (mg?'<div class="note"><b>Marie-Galante</b> n\'est pas au programme. Selon le tableau de Marc, il faut y passer 2 nuits : indiquez un logement à Grand-Bourg ou Saint-Louis pour 2 jours, et les activités de l\'île seront proposées.</div>':'')+(left.length?`<details class="more"><summary>Pas encore au programme (${left.length})</summary><p class="mute" style="font-size:13px;margin:6px 0">Trop loin des logements, plus de place dans les journées, ou retirées par vous. Ouvrez une fiche pour l'ajouter à un jour.</p><div class="list">${left.map(card).join('')}</div></details>`:'')+
   (dn.length?`<details class="more"><summary>Déjà fait (${dn.length})</summary><div class="list">${dn.map(card).join('')}</div></details>`:'')}
document.getElementById('sheet').addEventListener('click',e=>{const b=e.target.closest('#sdone');if(!b)return;const id=+b.dataset.id;toggleDone(id,null);const on=isDone(id);b.setAttribute('aria-pressed',on);b.textContent=on?'✓ Déjà fait (annuler)':'Marquer comme fait'});

/* ---------- nombre de jours choisi par l'utilisateur ---------- */
/* sans logement, chaque jour vise un secteur : celui du jour correspondant dans la proposition de l'application, étalée sur le nombre de jours choisi */
function vcOf(d){const N=plan.days.length,M=PROPO.days.length,i=Math.max(0,dIdx(d)),m=Math.min(M-1,Math.floor(i*M/N));
  const ps=PROPO.days[m].steps.map(s=>byId(s.id)).filter(p=>p&&p.lat);if(!ps.length)return null;
  const zc={};ps.forEach(p=>zc[zone(p)]=(zc[zone(p)]||0)+1);const z=Object.keys(zc).sort((a,b)=>zc[b]-zc[a])[0],q=ps.filter(p=>zone(p)===z);
  return {id:0,nom:'secteur du jour',lat:q.reduce((a,p)=>a+p.lat,0)/q.length,lon:q.reduce((a,p)=>a+p.lon,0)/q.length,z,gc:'v',cat:'home',virt:1}}
const EXC={S:{id:0,nom:'Les Saintes (Terre-de-Haut)',lat:15.86807,lon:-61.58215,z:'S',gc:'v',cat:'home',virt:1}};
const hubOf=d=>(d.exc&&!d.base?EXC[d.exc]:null)||home(baseOf(d))||vcOf(d);
const NBDEF=()=>PROPO.days.length;
function setNbDays(N,force){N=Math.max(1,Math.min(30,N|0||NBDEF()));prefs.nbj=N;store.set('prefs2',prefs);const rep=prefs.rep||'eq';
  if(N===plan.days.length&&(plan.rep||'eq')===rep&&!force)return false;
  const old=JSON.stringify(plan),prev=plan.days;
  if(false){plan.days=JSON.parse(JSON.stringify(PROPO.days));const pd=new Set();Object.entries(done).forEach(([id,v])=>{plan.days.forEach((d,k)=>{const j=plan.days.findIndex(x=>x.id===v.j);if(j>=0&&k>j)d.steps=d.steps.filter(s=>s.id!==+id)})})}
  else{plan.days=Array.from({length:N},(_,i)=>{const o=prev[i]||{};const d={id:'J'+(i+1),start:o.start||'08:30',mod:false,steps:[]};if(o.base)d.base=o.base;return d});
    Object.entries(done).forEach(([id,v])=>{const d=plan.days.find(x=>x.id===v.j);if(d)d.steps.push({id:+id,d:null})});
    replanFrom(0)}
  if(!plan.days.some(d=>d.id===day))day='J1';
  plan.rep=rep;savePlan();undoPlan=old;remember(`Programme recalculé : ${N} jour${N>1?'s':''}, répartition « ${repOf()[1].toLowerCase()} ». Les activités faites sont conservées.`);renderDay();renderFav();return true}
function resetDay(d){const inOther=new Set(plan.days.filter(x=>x!==d).flatMap(x=>x.steps.map(s=>s.id)));
  {const pool=new Set(P.filter(p=>!inOther.has(p.id)&&!isDone(p.id)).map(p=>p.id));fillDay(d,pool,targets([d],pool)[dIdx(d)])}savePlan();renderDay();renderFav();toast('Journée recalculée')}
function nbHTML(x){const N=prefs.nbj||plan.days.length||NBDEF();
  return `<fieldset class="q"><legend><h3>Combien de jours voulez-vous planifier ?</h3></legend><div class="nbj"><button type="button" class="btn" data-nb="-1" aria-label="Un jour de moins">−</button><input type="number" id="nb${x}" min="1" max="30" value="${N}" aria-label="Nombre de jours"><button type="button" class="btn" data-nb="1" aria-label="Un jour de plus">+</button><span>jours</span>${x==='q'?'<button type="button" class="btn sea" id="nbok" hidden>Recalculer le programme</button>':''}</div>
  <p class="why" style="margin:6px 0 0;font-size:14px">Par défaut : ${NBDEF()} jours, la durée proposée par l'application. Les activités sont réparties sur le nombre de jours choisi${x==='q'?'. Vos changements de programme seront remplacés (annulable) ; les activités faites restent':''}.</p></fieldset>`}
function bindNb(root,x){const inp=root.querySelector('#nb'+x),ok=root.querySelector('#nbok');if(!inp)return;
  const set=v=>{v=Math.max(1,Math.min(30,(v|0)||1));inp.value=v;if(x==='z'){prefs.nbj=v;store.set('prefs2',prefs)}else if(ok)ok.hidden=v===plan.days.length};
  root.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>set(+inp.value+ +b.dataset.nb));inp.onchange=()=>set(+inp.value);
  if(ok)ok.onclick=()=>{setNbDays(+inp.value);ok.hidden=true;location.hash='programme'}}

/* ---------- cohérence : profil ou date modifiés, bus, saison, excursion, pause, cartes ---------- */
const sigNow=()=>JSON.stringify([prefs.interets,prefs.profil,prefs.budget,prefs.physique,prefs.mobilite,prefs.rythme,prefs.transport,prefs.resa,plan.date||null]);
function staleBox(){return plan.sig&&plan.sig!==sigNow()&&plan.days.some(d=>d.auto)?`<div class="note warn stale"><b>Votre profil ou la date d'arrivée ont changé</b> depuis le calcul du programme. <span class="row" style="margin-top:6px"><button class="btn go" id="stalego">Recalculer le programme</button><button class="btn" id="staleno">Garder tel quel</button></span></div>`:''}
function bindStale(){const g=$('stalego'),n=$('staleno');
  if(g)g.onclick=()=>{const t=todayId();if(t)doReplan(plan.days.find(x=>x.id===t),'Programme recalculé à partir d\'aujourd\'hui.');else setNbDays(plan.days.length,true)};
  if(n)n.onclick=()=>{plan.sig=sigNow();savePlan();renderDay()}}
function planExc(days,pool){if(plan.days.length<7)return;
  const sItems=[...pool].map(byId).filter(p=>p&&p.lat&&zone(p)==='S'&&!isDone(p.id)&&!hideReason(p));if(sItems.length<2)return;
  if(plan.days.some(d=>{const h=hubOf(d);return h&&h.z==='S'}))return;
  const N=plan.days.length,mid=Math.round((N-1)*.55);
  const c=days.filter(d=>!d.base&&!isLight(dIdx(d))&&!d.steps.some(s=>isDone(s.id))&&(hubOf(d)||{}).z==='G').sort((a,b)=>Math.abs(dIdx(a)-mid)-Math.abs(dIdx(b)-mid))[0];
  if(c){c.exc='S';c.start='07:30'}}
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
