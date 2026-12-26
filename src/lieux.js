/* ---------- Lieux : onglets Maintenant / Explorer, boussole d'envies, polaroïds, tirage (Accueil), passeport (Profil) ---------- */
const LXN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ');
const LXFAR=[5,10,20,35,60,Infinity],LXBUD=[0,10,20,40,80,Infinity],LXDUR=[60,120,240,Infinity];
const LXFARL=['≤ 5 km','≤ 10 km','≤ 20 km','≤ 35 km','≤ 60 km','Peu importe'],LXBUDL=['Gratuit','≤ 10 €','≤ 20 €','≤ 40 €','≤ 80 €','Peu importe'],LXDURL=['≤ 1 h','≤ 2 h','≤ demi-journée','Peu importe'];
const LXDEF0={x:null,y:null,far:5,bud:5,dur:3,ic:[],isl:[],com:'',t:[],nt:[],q:'',av:0,s:''};
const lxD0=()=>JSON.parse(JSON.stringify(LXDEF0));
let LX=Object.assign(lxD0(),store.get('lx',{}));LX.t=[];LX.nt=[];LX.q='';/* « Dis-moi ton envie » supprimé (21/12/2026) */
LX.ic=LX.ic.filter(k=>!['gratuit','abri','ouvert'].includes(k));if(LX.av){LX.av=0;LX.x=0;LX.y=.8}/* raccourcis Mer/Terre/Aventure/Farniente retirés : la photo suit la boussole (22/12/2026) */LX.far=5;LX.bud=5;LX.dur=3;/* boutons Gratuit, À l'abri, Ouvert maintenant et curseurs retirés (22/12/2026) */
let lxPass=new Set(store.get('lxpass',[])),lxNowK=0,lxMore=false,lxDk=null;
const lxSave=()=>store.set('lx',LX);
const LXSV={
  mer:'<path d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2M2 20c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><circle cx="16" cy="6" r="3"/>',
  rando:'<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M8 10l2 2 2-1"/>',
  gout:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-3 5-3 8h3v10"/>',
  cult:'<path d="M9 18V6l11-2v12"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',
  gratuit:'<circle cx="12" cy="12" r="9"/><path d="M15 8.5a4 4 0 1 0 0 7M7 11h6M7 13.5h6"/><path d="M4 4l16 16"/>',
  abri:'<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v7a2 2 0 0 0 4 0"/>',
  ouvert:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  fav:'<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>',
  afaire:'<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
  faits:'<path d="M5 13l4 4L19 7"/>',
  coeur:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'};
const LXIC=[['mer','Plages et mer'],['rando','Randos et nature'],['gout','Saveurs'],['cult','Culture et soirées'],['gratuit','Gratuit'],['abri','À l\'abri'],['ouvert','Ouvert maintenant'],['fav','Mes favoris'],['afaire','À découvrir'],['faits','Déjà faits'],['coeur','Coups de cœur de Marc']];
const lxIcL=k=>(LXIC.find(x=>x[0]===k)||[k,k])[1];
const lxSvg=(k,c='')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${LXSV[k]||''}</svg>`;

/* position estimée de chaque lieu sur la boussole (calcul de l'application, à partir du type de lieu) */
const LXMT={plage:-.9,marin:-1,nautique:-.95,insolite:.1,resto:-.1,gouter:.3,marche:.4,soiree:.2,culture:.65,histoire:.6,rando:.85};
const LXFA={plage:-.8,resto:-.75,gouter:-.6,marche:-.45,soiree:-.3,culture:-.3,histoire:-.25,insolite:.15,marin:.3,nautique:.4,rando:.7};
function lxAx(p){if(p._ax)return p._ax;const t=LXN(p.nom+' '+p.pres);let mt=LXMT[p.cat]??0,fa=LXFA[p.cat]??0;
  if(/\bilets?\b|\banse\b|plage|lagon|bord de mer|baignade/.test(t)&&mt>-.5)mt-=.45;
  if(/cascade|chute|riviere|bassin|foret|volcan|soufriere|morne/.test(t)&&mt<.5)mt+=.35;
  if(p.diff==='Facile')fa-=.2;else if(p.diff==='Modéré')fa+=.2;else if(p.diff==='Difficile')fa+=.4;
  if(/kayak|plongee|canyon|ascension|sommet|snorkeling|paddle/.test(t))fa+=.25;
  if(durMin(p.duree)>=420)fa+=.15;
  const r=rnd(p.id*31+7),c=v=>Math.max(-.92,Math.min(.92,v));
  return p._ax={mt:c(mt),fa:c(fa),jx:c(mt+(r()-.5)*.24),jy:c(fa+(r()-.5)*.24)}}

const lxDay=()=>plan.days.find(d=>d.id===todayId())||curDay();
const lxHome=()=>home(baseOf(lxDay()));
const lxKm=(p,H)=>H&&p.lat?km(H,p):null;
/* « Maintenant » : autour du logement du jour, ou de ta position si tu l'as demandée (choix de l'utilisateur, 22/12/2026) */
let lxAround=sessionStorage.getItem('gwada.lxaround')==='me'?'me':'home',lxGeo=null,lxGeoMsg='';
try{lxGeo=JSON.parse(sessionStorage.getItem('gwada.lxgeo')||'null')}catch(e){}
if(lxAround==='me'&&!lxGeo)lxAround='home';
const lxRefPt=()=>lxAround==='me'&&lxGeo?{id:0,nom:'ta position',lat:lxGeo.lat,lon:lxGeo.lon,z:zoneLL(lxGeo.lat,lxGeo.lon),gc:'v',cat:'home'}:lxHome();
/* même île que le point de départ, ou à 30 min de route au plus ; élargi à 45 min s'il n'y a rien */
function lxNear(p,H,lim){if(!H)return true;if(!p.lat)return false;return lgIsle(p.lat,p.lon)===lgIsle(H.lat,H.lon)||leg(H,p).min<=lim}
const lxTarget=()=>{const v=store.get('lxday',null);return plan.days.some(d=>d.id===v)?v:lxDay().id};
/* 1 ouvert, -1 fermé, 0 inconnu — selon les horaires trouvés (souvent non vérifiés) */
function lxOpen(p,now){const h=hoursOf(p),m=now.getHours()*60+now.getMinutes();if(!h)return 0;
  if(h.k==='l')return m>=360&&m<=1110?1:-1;
  if(h.o==null||h.c==null)return 0;
  if(h.d&&!h.d.includes(now.getDay()))return -1;
  return m>=h.o&&m<h.c?1:-1}
const lxMom=h=>h<6?['Cette nuit','nuit']:h<11?['Ce matin','matin']:h<14?['Ce midi','midi']:h<18?['Cet après-midi','apm']:h<21?['Ce soir','soir']:['Cette nuit','nuit'];
const LXMF={matin:{rando:.3,marche:.3,nautique:.2,marin:.2,plage:.1},midi:{resto:.4,gouter:.3,plage:.05},apm:{plage:.25,culture:.2,histoire:.2,insolite:.2,marin:.1,gouter:.1},soir:{soiree:.35,resto:.3,plage:.15,insolite:.1},nuit:{soiree:.45,resto:.2}};
const lxAi=p=>IMG[p.id]&&/IA/.test(IMG[p.id][0][2]||'')?'<i class="lxai" title="Image générée par IA">IA</i>':'';
function lxWord(p,c=''){if(!p.pres)return '';let s=p.pres.split(/(?<=[.!?])\s/)[0];if(s.length>130)s=s.slice(0,s.lastIndexOf(' ',125))+'…';
  return `<blockquote class="lxword ${c}"><p>${esc(s)}</p><cite>— ${p.nouv?'Le carnet':'Marc'}</cite></blockquote>`}
const lxTarif=p=>p.tarif?esc(p.tarif)+(priceOk(p)||/vérifier/i.test(p.tarif)?'':' [À VÉRIFIER]'):'Tarif [À VÉRIFIER]';

/* ---------- ici et maintenant ---------- */
function lxRef(){const n=new Date(),h=n.getHours();if(h>=6&&h<21)return [n,false];const t=new Date(n);if(h>=21)t.setDate(t.getDate()+1);t.setHours(9,30,0,0);return [t,true]}
/* île choisie : les îlets du Grand Cul-de-Sac marin comptent avec la Grande-Terre et la Basse-Terre, Petite-Terre avec la Grande-Terre (choix de l'utilisateur, 20/12/2026) */
function lxIslOk(p){if(!LX.isl.length||LX.isl.includes(p.ile))return true;if(p.ile!==ILETS)return false;return p.geo==='Grand Cul-de-Sac marin'?LX.isl.some(i=>i==='Grande-Terre'||i==='Basse-Terre'):LX.isl.includes(p.geo)}
let lxWide=false;
function lxNowList(){const [now]=lxRef(),H=lxRefPt(),mo=lxMom(now.getHours())[1],d=lxDay(),inDay=new Set(d.steps.map(s=>s.id));
  const B=P.filter(p=>!p.na&&!hideReason(p)&&lxIslOk(p));let C=B.filter(p=>lxNear(p,H,30));lxWide=false;if(!C.length){C=B.filter(p=>lxNear(p,H,45));lxWide=true}
  return C.map(p=>{const o=lxOpen(p,now),k=lxKm(p,H),mn=H&&p.lat?leg(H,p).min:null,mf=(LXMF[mo]||{})[p.cat]||0,r=rainOf(p);let s=match(p)/100+mf;
    if(o===1)s+=.2;else if(o===-1)s-=1;
    if(pluie)s+=r==='abri'?.35:r==='mi'?0:r==='eviter'?-1:-.45;
    if(mn!=null)s+=Math.max(0,1-mn/60)*.5;
    if(isDone(p.id))s-=.7;if(fav.has(p.id))s+=.1;if(inDay.has(p.id))s-=.15;
    return {p,s,o,k,mn,mf,inDay:inDay.has(p.id)}}).sort((a,b)=>b.s-a.s).slice(0,8)}
function lxNow(){const el=$('lxnow'),L=lxNowList();lxAroundBar();if(!L.length){el.innerHTML='<p class="lxpn">Aucune idée près de ce point de départ pour le moment.</p>';return}
  const x=L[lxNowK%L.length],p=x.p,[now,late]=lxRef(),rn=new Date(),mo=lxMom(now.getHours()),H=lxRefPt(),d=lxDay(),tid=todayId(),h=hoursOf(p);
  const W=[`<li><b>Pour toi ${match(p)} %</b> selon ton profil</li>`];
  if(x.mf>0)W.push(`<li>Bon moment : ${late?'demain matin':mo[0].toLowerCase()}</li>`);
  if(x.o===1)W.push(h.k==='l'?'<li>Site en accès libre, en journée</li>':`<li>Ouvert maintenant selon les horaires trouvés${h.k==='c'?' (plusieurs sources concordent)':' [À VÉRIFIER]'}</li>`);
  else if(x.o===0)W.push('<li>Horaires [À VÉRIFIER] avant de partir</li>');
  else W.push(`<li>Probablement fermé ${late?'demain à 9h30':'à cette heure'} selon les horaires trouvés : à garder pour plus tard</li>`);
  if(x.mn!=null)W.push(`<li>Environ ${x.mn} min de route depuis ${esc(H.nom)} (estimation)${lxWide?' : rien à moins de 30 min, recherche élargie à 45 min':''}</li>`);
  if(pluie)W.push(`<li>${rainOf(p)==='abri'?'À l\'abri de la pluie':'Pluie signalée : vérifie la météo sur place'}</li>`);
  if(fav.has(p.id))W.push('<li>Dans tes favoris</li>');
  if(x.inDay)W.push(`<li>Déjà prévu au ${esc(dayLabel(d))}</li>`);
  if(isDone(p.id))W.push('<li>Déjà fait</li>');
  const ctx=`${late?'Demain matin':esc(mo[0])} · ${late?'il est '+hm(rn.getHours()*60+rn.getMinutes()):hm(now.getHours()*60+now.getMinutes())} · ${pluie?'il pleut':'pas de pluie signalée'}${H?' · autour de '+esc(H.nom):''}${late?'<small>Il est tard : voici une idée pour demain matin.</small>':''}`;
  el.innerHTML=`<div class="lxnimg">${IMG[p.id]?`<img src="${bigImg(p)}" alt="" draggable="false">`:illus(p,'tart')}${lxAi(p)}<span class="lxtape lxhand">Ici et maintenant</span><span class="lxsx yes">J'aime</span><span class="lxsx no">Une autre</span></div>
   <div class="lxnc"><p class="lxctx">${ctx}${tid||lxAround==='me'?'':`<small>Voyage pas encore commencé : je pars du logement du ${esc(dayLabel(d))}.</small>`}</p>
    <h2 class="lxnt">${esc(p.nom)}</h2><p class="lxnm">${esc(p.lieu)}${p.lieu===p.ile?'':' · '+esc(p.ile)} · ${esc(p.duree||'Durée [À VÉRIFIER]')} · ${lxTarif(p)}</p>
    ${lxWord(p,'lxhand')}
    <details class="lxwhy"><summary>Pourquoi lui ?</summary><ul>${W.join('')}</ul><p>Suggestion calculée par l'application (recommandé), pas un avis vérifié.</p></details>
    <div class="lxna"><button class="btn go" data-lxo="${p.id}">Découvrir le lieu</button>${favBtn(p)}<button class="lxadd" data-lxadd="${p.id}" type="button" aria-label="Ajouter ${esc(p.nom)} au programme" title="Ajouter au programme">+</button></div>
   </div>`}

function lxCom(c){const L=P.filter(p=>p.lieu===c&&p.lat);if(!L.length)return null;return {lat:L.reduce((a,p)=>a+p.lat,0)/L.length,lon:L.reduce((a,p)=>a+p.lon,0)/L.length}}
/* ---------- filtres et classement ---------- */
function lxList(){const H=lxHome(),now=new Date(),R=[],ic=LX.ic,th=ic.filter(k=>CG[k]),cc=LX.com?lxCom(LX.com):null;let hid=[],unk=0;
  for(const p of P){if(p.na)continue;const hr=hideReason(p);if(hr){hid.push(hr);continue}
    if(th.length&&!th.includes(grpOf(p.cat)))continue;
    if(ic.includes('gratuit')&&!/gratuit/i.test(p.tarif||''))continue;
    if(ic.includes('abri')&&rainOf(p)!=='abri')continue;
    if(ic.includes('ouvert')&&lxOpen(p,now)!==1)continue;
    if(ic.includes('fav')&&!fav.has(p.id))continue;
    if(ic.includes('afaire')&&isDone(p.id))continue;
    if(ic.includes('faits')&&!isDone(p.id))continue;
    if(ic.includes('coeur')&&p.note!==5)continue;
    if(!lxIslOk(p))continue;
    if(cc&&(!p.lat||km(cc,p)>8))continue;
    const b=LXBUD[LX.bud];if(b!==Infinity){if(!priceOk(p)){unk++;continue}if(price(p)>b)continue}
    const dm=LXDUR[LX.dur];if(dm!==Infinity&&durMin(p.duree)>dm)continue;
    const k=lxKm(p,H),fk=LXFAR[LX.far];if(fk!==Infinity&&H&&(k==null||k>fk))continue;
    if(LX.s){const t=LXN(p.nom+' '+p.lieu+' '+p.ile+' '+(p.geo||'')+' '+p.catL+' '+p.pres).replace(/-/g,' ');if(!LXN(LX.s).replace(/-/g,' ').split(/\s+/).filter(Boolean).every(w=>t.includes(w)))continue}
    let tb=0;if(LX.t.length){const t=LXN(p.nom+' '+p.lieu+' '+p.ile+' '+p.pres+' '+p.catL),n=LXN(p.nom+' '+p.lieu),W=LX.t.map(w=>new RegExp('\\b'+w));if(!W.some(r=>r.test(t)))continue;tb=W.filter(r=>r.test(n)).length*.6}
    const a=lxAx(p),cd=LX.x==null?null:Math.hypot(a.mt-LX.x,a.fa-LX.y);
    R.push({p,k,cd,s:match(p)/100*(cd==null?1:.4)+(cd==null?0:(1-cd/2.7)*.6)-(isDone(p.id)?.05:0)+tb})}
  R.sort((a,b)=>b.s-a.s);return {R,hid,unk}}

/* ---------- boussole ---------- */
const lxPt=(x,y)=>[150+x*118,150-y*118];
/* boussole « rose des vents » (22/12/2026). Pour poser une image de fond fournie par l'utilisateur : LXDIALBG='img/....jpg' */
var LXDIALBG='';
/* fonds de boussole fournis par l'utilisateur (22/12/2026, images générées par IA) : Gravure avec le fond de carte photo, Aquarelle avec le fond aquarelle */
function lxDialBg(){if(LXDIALBG)return LXDIALBG;return typeof CFOND!=='undefined'&&CFOND==='aqua'?'img/boussole/aquarelle.webp':'img/boussole/gravure.webp'}
const LXDI={n:'<path d="M7 10a5 5 0 0 1 10 0v9a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2z"/><path d="M10 5V4a2 2 0 0 1 4 0v1M9.5 14h5v4h-5z"/>',
 e:'<path d="M2 20l7-12 4 6 3-4 6 10z"/><path d="M8 10l1.5 2 1.5-1.5"/>',
 s:'<path d="M11 22c0-5 .8-9 3-12"/><path d="M14 10C12 7 8 7 6 9c3-.3 5.5.3 8 1zM14 10c1-3 5-4 7-2-3-.2-5 .6-7 2zM14 10c3 0 5.5 2 5.5 5-1.8-2-3.3-3.4-5.5-5z"/><path d="M4 22h16"/>',
 w:'<path d="M2 9c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2M2 15c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"/>'};
function lxBest(R){return LX.x==null?[]:R.slice(0,3).map(x=>x.p)}
function lxPastHTML(R){return lxBest(R).map((p,k)=>{const a=lxAx(p),[x,y]=lxPt(a.jx,a.jy),im=IMG[p.id]?IMG[p.id][0][3]||IMG[p.id][0][0]:'';
  return `<g class="lxpast" style="--d:${k*60}ms" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><circle r="15" class="lxpr"/>${im?`<clipPath id="lxcp${k}"><circle r="13"/></clipPath><image href="${im}" x="-13" y="-13" width="26" height="26" preserveAspectRatio="xMidYMid slice" clip-path="url(#lxcp${k})"/>`:`<circle r="13" fill="${CG[grpOf(p.cat)][1]}"/>`}<text y="4" class="lxpn2">${k+1}</text><title>${esc(p.nom)}</title></g>`}).join('')}
function lxPrevHTML(R){const B=lxBest(R);return B.length?`<p class="lxpvh">Ça colle le mieux</p><div class="lxpv">${B.map((p,k)=>`<button type="button" class="lxpvc" data-lxo="${p.id}"><span class="lxpvi">${thumb(p)}<b>${k+1}</b></span><span class="lxpvt">${esc(p.nom)}</span></button>`).join('')}</div>`:''}
function lxDialLive(R){const g=$('lxpasts'),k=lxBest(R).map(p=>p.id).join();if(g&&g.dataset.k===k)return;if(g)g.dataset.k=k;if(g)g.innerHTML=lxPastHTML(R);const v=$('lxprev');if(v)v.innerHTML=lxPrevHTML(R)}
function lxDial(R){const ok=new Set(R.map(x=>x.p.id)),set=LX.x!=null,[px,py]=set?lxPt(LX.x,LX.y):[150,150],ang=set?Math.atan2(LX.x,LX.y)*180/Math.PI:0;lxAng=ang;lxCTM=null;
  const dots=P.filter(p=>!p.na).map(p=>{const a=lxAx(p),[x,y]=lxPt(a.jx,a.jy),near=set&&Math.hypot(a.mt-LX.x,a.fa-LX.y)<.42;
    return `<circle data-id="${p.id}" class="lxdot${ok.has(p.id)?' on':''}${near&&ok.has(p.id)?' nr':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${near?3.4:2.2}"><title>${esc(p.nom)}</title></circle>`}).join('');
  const star=(r1,r2,n,rot)=>{let d='';for(let k=0;k<n*2;k++){const r=k%2?r2:r1,t=(k*180/n+rot-90)*Math.PI/180;d+=(k?'L':'M')+(150+r*Math.cos(t)).toFixed(1)+' '+(150+r*Math.sin(t)).toFixed(1)}return d+'Z'};
  const ticks=Array.from({length:72},(_,k)=>{const t=k*5*Math.PI/180,r0=k%18===0?126:k%2?131:129;return `M${(150+r0*Math.sin(t)).toFixed(1)} ${(150-r0*Math.cos(t)).toFixed(1)}L${(150+134*Math.sin(t)).toFixed(1)} ${(150-134*Math.cos(t)).toFixed(1)}`}).join('');
  const ico=(k,x,y,lab,cls)=>`<g class="lxci ${cls}" transform="translate(${x} ${y})"><circle r="17"/><svg x="-10" y="-10" width="20" height="20" viewBox="0 0 24 24">${LXDI[k]}</svg></g><text class="lxcl" x="${k==='w'?4:k==='e'?296:x}" y="${k==='w'||k==='e'?193:y+(k==='n'?-23:36)}" text-anchor="${k==='w'?'end':k==='e'?'start':'middle'}">${lab}</text>`;
  const bg=lxDialBg();
  $('lxdial').innerHTML=`<svg viewBox="-32 -44 364 392" id="lxdsvg"${bg?' class="lxbg"':''} role="group" aria-label="Boussole d'envies : touche ou glisse pour choisir entre mer et terre, farniente et aventure">
   <defs><radialGradient id="lxgc" cx="50%" cy="50%" r="50%"><stop offset=".15" stop-color="#fffdf6"/><stop offset=".75" stop-color="#fffdf6" stop-opacity="0"/></radialGradient>
    <filter id="lxwc"><feTurbulence type="fractalNoise" baseFrequency=".04" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="6"/></filter>
    <clipPath id="lxdisc"><circle cx="150" cy="150" r="124"/></clipPath>
    <radialGradient id="lxomb"><stop offset=".62" stop-opacity=".42"/><stop offset="1" stop-opacity="0"/></radialGradient>
    <linearGradient id="lxgold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe08a"/><stop offset="1" stop-color="#e0a100"/></linearGradient></defs>
   ${bg?`<image class="lxbgi" href="${bg}" x="-24" y="-24" width="348" height="348" preserveAspectRatio="none" pointer-events="none"/>`:`<circle cx="150" cy="150" r="146" class="lxring0"/><circle cx="150" cy="150" r="137" class="lxring1"/>
   <path d="${ticks}" class="lxtick"/>`}
   <g clip-path="url(#lxdisc)">${bg?'':`<g filter="url(#lxwc)" opacity=".9">
    <path d="M150 150V20A130 130 0 0 0 20 150Z" class="q-nw"/><path d="M150 150V20A130 130 0 0 1 280 150Z" class="q-ne"/>
    <path d="M150 150H280A130 130 0 0 1 150 280Z" class="q-se"/><path d="M150 150H20A130 130 0 0 0 150 280Z" class="q-sw"/></g>`}
    ${bg?'':`<circle cx="150" cy="150" r="124" fill="url(#lxgc)"/>
    <path d="${star(118,14,4,0)}" class="lxrose1"/><path d="${star(78,10,4,45)}" class="lxrose2"/>
    <circle cx="150" cy="150" r="62" class="lxmid"/>`}
    <g>${dots}</g><g id="lxpasts" data-k="${lxBest(R).map(p=>p.id).join()}">${lxPastHTML(R)}</g></g>
   ${ico('n',150,-2,'Aventure','c-n')}${ico('e',302,150,'Terre','c-e')}${ico('s',150,302,'Farniente','c-s')}${ico('w',-2,150,'Mer','c-w')}
   <g id="lxpuck" class="lxpuck${set?'':' idle'}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" tabindex="0" role="button" aria-label="Aiguille de la boussole : ${esc(lxDialTxt())}. Flèches pour déplacer, Échap pour recentrer"><circle cy="4" r="30" fill="url(#lxomb)" pointer-events="none"/><circle r="22" class="pk0"/><g class="pkr" style="transform:rotate(${ang.toFixed(0)}deg)"><path d="M0-17L5 0 0 17-5 0z" class="pk1"/><path d="M0-17L5 0H-5z" class="pk2"/></g><circle r="3" class="pk3"/></g>
  </svg>
  <p class="lxdr lxhand" id="lxdr">${esc(lxDialTxt())}</p>
  <div class="lxdbt"><button class="lxdice" id="lxdice" type="button"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="8" cy="8" r="1.4"/><circle cx="16" cy="16" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="16" cy="8" r="1.4"/><circle cx="8" cy="16" r="1.4"/></svg>Surprends-moi</button>${set?'<button class="lxdc" id="lxdc" type="button"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16" class="dc0"/><path d="M18 6l3.500 12L18 30l-3.500-12z" class="dc1"/><path d="M18 6l3.500 12h-7z" class="dc2"/><circle cx="18" cy="18" r="2.200" class="dc3"/></svg><span><b>Recentrer</b></span></button>':''}</div>
  <div class="lxprev" id="lxprev" aria-live="polite">${lxPrevHTML(R)}</div>`;
  lxDialBind()}
function lxDialTxt(){if(LX.x==null)return 'Touche le cadran pour donner ton envie';const a=LX.x,b=LX.y,w=v=>Math.abs(v)<.18?'':Math.abs(v)<.55?'plutôt ':'très ';
  const L=[];if(Math.abs(a)>=.18)L.push(w(a)+(a<0?'mer':'terre'));if(Math.abs(b)>=.18)L.push(w(b)+(b<0?'farniente':'aventure'));return L.length?L.join(' · ').replace(/^./,c=>c.toUpperCase()):'Un peu de tout'}
/* son et vibreur quand l'aiguille passe sur un lieu (25/12/2026, choix de l'utilisateur) : 'ka' = petite frappe de tambour ka, 'cran' = tic de molette.
   Sons fabriqués par le navigateur, aucun fichier. L'iPhone ne permet pas la vibration aux applis web : le son seul. */
var LXSON='ka',lxAC=null;let lxTP=null,lxTSet=new Set(),lxTD=null,lxTT=0;
function lxSonPret(){if(!$('lxdsvg'))return;try{if(!lxAC){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;if(navigator.audioSession)try{navigator.audioSession.type='ambient'}catch(e){}lxAC=new C();
    /* un son vide joué pendant le toucher : l'iPhone ouvre alors vraiment la sortie audio */
    const s=lxAC.createBufferSource();s.buffer=lxAC.createBuffer(1,64,lxAC.sampleRate);s.connect(lxAC.destination);s.start(0)}
  if(lxAC.state!=='running')lxAC.resume().catch(()=>{})}catch(e){}}
/* retour dans l'application : l'iPhone peut avoir coupé la sortie, on la rouvre */
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&lxAC&&lxAC.state!=='running')lxAC.resume().catch(()=>{})});
['pointerup','touchend','click','keydown'].forEach(t=>document.addEventListener(t,lxSonPret,{passive:true}));
/* tambour pensé pour les petits haut-parleurs (25/12/2026) : corps entre 400 et 1 000 Hz, plus long et plus fort, limiteur contre la saturation */
function lxSortie(ac){if(!ac.lxo){const c=ac.createDynamicsCompressor();c.threshold.value=-4;c.knee.value=3;c.ratio.value=14;c.attack.value=.001;c.release.value=.06;c.connect(ac.destination);ac.lxo=c}return ac.lxo}
function lxSon(ac,t,fort,genre){const v=1+(Math.random()-.5)*.08,out=ac.createGain();out.connect(lxSortie(ac));
  const bruit=(f,q,d,g)=>{const n=Math.ceil(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),c=b.getChannelData(0);for(let i=0;i<n;i++)c[i]=(Math.random()*2-1)*Math.pow(1-i/n,3);const s=ac.createBufferSource(),k=ac.createBiquadFilter(),a=ac.createGain();s.buffer=b;k.type='bandpass';k.frequency.value=f;k.Q.value=q;a.gain.value=g;s.connect(k).connect(a).connect(out);s.start(t)};
  if(genre==='cran'){out.gain.value=fort?1:.5;bruit(fort?2100:2900,2.5,.018,1);return}
  out.gain.value=fort?1.02:.8;const d=fort?.24:.13,f=(fort?235:350)*v;
  [['sine',1,.7],['triangle',2.02,.75],['triangle',3.4,.4]].forEach(([w,m,g])=>{const o=ac.createOscillator(),a=ac.createGain();o.type=w;o.frequency.setValueAtTime(f*m*1.4,t);o.frequency.exponentialRampToValueAtTime(f*m,t+.035);a.gain.setValueAtTime(.0001,t);a.gain.exponentialRampToValueAtTime(g,t+.003);a.gain.exponentialRampToValueAtTime(.0001,t+d/(m>1?m*.7:1));o.connect(a).connect(out);o.start(t);o.stop(t+d+.02)});
  bruit(fort?1300:1900,.8,.03,fort?.9:.7)}
function lxTac(x,y){const sv=$('lxdsvg');if(!sv)return;if(!lxTD||lxTD.sv!==sv)lxTD={sv,L:[...sv.querySelectorAll('.lxdot')].map(c=>[+c.getAttribute('cx'),+c.getAttribute('cy'),c])};
  const [bx,by]=lxPt(x,y),[ax,ay]=lxTP||[bx,by],vx=bx-ax,vy=by-ay,n=vx*vx+vy*vy,hit=[],dans=new Set();lxTP=[bx,by];
  for(const [cx,cy,c] of lxTD.L){const k=n?Math.max(0,Math.min(1,((cx-ax)*vx+(cy-ay)*vy)/n)):0,id=c.dataset.id;if(Math.hypot(bx-cx,by-cy)<8)dans.add(id);if(Math.hypot(ax+vx*k-cx,ay+vy*k-cy)<6&&!lxTSet.has(id)){hit.push(c);dans.add(id)}}
  lxTSet=dans;const now=performance.now();if(!hit.length||now-lxTT<55)return;lxTT=now;const fort=hit.some(c=>c.classList.contains('nr'));
  if(lxAC&&lxAC.state==='running')try{lxSon(lxAC,lxAC.currentTime+.005,fort,LXSON)}catch(e){}
  else if(lxAC)lxAC.resume().catch(()=>{});
  if(navigator.vibrate)try{navigator.vibrate(fort?22:10)}catch(e){}}
let lxDT=0;
function lxSetPuck(x,y,live){const r=Math.hypot(x,y);if(r>.95){x*=.95/r;y*=.95/r}LX.x=+x.toFixed(2);LX.y=+y.toFixed(2);
  const g=$('lxpuck');if(g){const [px,py]=lxPt(LX.x,LX.y);g.setAttribute('transform',`translate(${px.toFixed(1)} ${py.toFixed(1)})`);g.classList.remove('idle');const r=g.querySelector('.pkr');if(r){const t=Math.atan2(LX.x,LX.y)*180/Math.PI;lxAng+=((t-lxAng)%360+540)%360-180;r.style.transform=`rotate(${lxAng.toFixed(0)}deg)`}$('lxdr').textContent=lxDialTxt()}
  lxTac(LX.x,LX.y);
  if(live)lxLive();else{clearTimeout(lxLT);clearTimeout(lxGT);lxLT=0;lxSave();lxRender()}}
/* pendant le geste (25/12/2026, latence sur tablette) : la flèche bouge tout de suite ; points, compteur et trio de tête suivent au plus toutes les 140 ms ;
   la galerie de photos, lourde, attend une pause du doigt ou la fin du geste */
let lxLT=0,lxGT=0,lxCTM=null,lxAng=0;
function lxLive(){clearTimeout(lxGT);lxGT=setTimeout(()=>{if($('lxdsvg')){lxDialLive(lxResults(true));lxCTM=null}},350);
  if(lxLT)return;lxLT=setTimeout(()=>{lxLT=0;lxDT=Date.now();const L=lxList();lxDots(L.R);lxCompte(L.R.length);lxDialLive(L.R);lxShort(false,L.R);lxCTM=null},Math.max(16,140-(Date.now()-lxDT)))}
function lxDialBind(){const sv=$('lxdsvg'),g=$('lxpuck');let drag=false;
  const at=e=>{const m=lxCTM||(lxCTM=sv.getScreenCTM().inverse()),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [(q.x-150)/118,(150-q.y)/118]};
  /* seul le disque réagit (bord extérieur : rayon 146) ; autour, le doigt fait défiler la page */
  const inside=e=>{if(!drag)lxCTM=null;const [x,y]=at(e);return Math.hypot(x,y)*118<=146};
  sv.addEventListener('touchstart',e=>{if(e.cancelable&&inside(e.changedTouches[0]))e.preventDefault()},{passive:false});
  sv.addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false});
  sv.addEventListener('pointerdown',e=>{lxCTM=null;if(!inside(e))return;drag=true;lxTP=null;lxTSet=new Set();lxSonPret();sv.setPointerCapture(e.pointerId);const [x,y]=at(e);lxSetPuck(x,y,true)});
  sv.addEventListener('pointermove',e=>{if(!drag){lxCTM=null;sv.style.cursor=inside(e)?'pointer':'';return}g.classList.add('drag');const [x,y]=at(e);lxSetPuck(x,y,true)});
  const end=()=>{if(!drag)return;drag=false;g.classList.remove('drag');clearTimeout(lxLT);clearTimeout(lxGT);lxLT=0;lxSave();requestAnimationFrame(()=>setTimeout(lxRender))};
  sv.addEventListener('pointerup',end);sv.addEventListener('pointercancel',end);
  g.addEventListener('keydown',e=>{const st={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();LX.x=LX.y=null;lxSave();lxRender();$('lxpuck').focus();return}
    if(!st)return;e.preventDefault();lxSetPuck((LX.x||0)+st[0],(LX.y||0)+st[1],false);$('lxpuck').focus()});
  const c=$('lxdc');if(c)c.onclick=()=>{LX.x=LX.y=null;lxSave();lxRender()};
  const d=$('lxdice');if(d)d.onclick=lxSurprise}
let lxSpin=0;
function lxSurprise(){if(lxSpin)return;const zs=['e','ne','n','nw','w','sw','s','se'].filter(z=>z!==lxAmbKey()),z=zs[Math.floor(Math.random()*zs.length)],t1=['e','ne','n','nw','w','sw','s','se'].indexOf(z)*45*Math.PI/180,r1=.55+Math.random()*.3;
  const tx=r1*Math.cos(t1),ty=r1*Math.sin(t1);if(matchMedia('(prefers-reduced-motion: reduce)').matches){lxSetPuck(tx,ty,false);return}
  const a0=LX.x==null?Math.PI/2:Math.atan2(LX.y,LX.x),turns=2*Math.PI*1.5,a1=t1+Math.ceil((a0-t1+turns)/(2*Math.PI))*2*Math.PI,T=1100,st=performance.now();lxSpin=1;lxTP=null;
  const step=n=>{const k=Math.min(1,(n-st)/T),e=1-Math.pow(1-k,3),a=a0+(a1-a0)*e,r=.75+(r1-.75)*e;lxSetPuck(r*Math.cos(a),r*Math.sin(a),true);
    if(k<1)requestAnimationFrame(step);else{lxSpin=0;lxSetPuck(tx,ty,false);const p=$('lxpuck');if(p)p.focus({preventScroll:true})}};requestAnimationFrame(step)}

/* ---------- curseurs, icônes, îles ---------- */
function lxSliders(){const H=lxHome(),row=(k,lab,L,v,note,dis)=>`<label class="lxsl${dis?' dis':''}"><span class="lxslt">${lab}</span><input type="range" min="0" max="${L.length-1}" step="1" value="${v}" data-k="${k}" ${dis?'disabled':''} aria-valuetext="${esc(L[v])}" style="--v:${(v/(L.length-1)*100).toFixed(0)}%"><output>${esc(L[v])}</output><small>${note}</small></label>`;
  $('lxsls').innerHTML=row('far','Distance du logement',LXFARL,H?LX.far:5,H?'à vol d\'oiseau depuis '+esc(H.nom):'Indique ton logement dans le Programme pour l\'utiliser',!H)
   +row('bud','Budget par personne',LXBUDL,LX.bud,'tarifs connus seulement, à vérifier sur place')
   +row('dur','Durée sur place',LXDURL,LX.dur,'durées du carnet, indicatives');
  $('lxsls').querySelectorAll('input').forEach(i=>{const L={far:LXFARL,bud:LXBUDL,dur:LXDURL}[i.dataset.k];
    i.oninput=()=>{const v=+i.value;i.nextElementSibling.textContent=L[v];i.setAttribute('aria-valuetext',L[v]);i.style.setProperty('--v',(v/(L.length-1)*100).toFixed(0)+'%');LX[i.dataset.k]=v;lxResults(true)};
    i.onchange=()=>{lxSave();lxRender()}})}
/* barre de puces (21/12/2026) : Envie ▾ (boussole), 4 types, filtres simples, Plus ▾ (curseurs). « Mes favoris » est dans l'onglet Profil. */
const LXBAR=[];/* « Mes favoris » ajouté (22/12/2026) *//* Gratuit, À l'abri, Ouvert maintenant, Coups de cœur de Marc et Plus retirés (22/12/2026) */
let lxDrw='',lxBk=null;
/* étiquette touchée au milieu de la liste : on remonte au menu ; touchée une 2e fois, on revient où l'on était (25/12/2026, choix de l'utilisateur) */
const lxSig=()=>JSON.stringify([LX,lxAround]);
function lxDrwGo(k){const bar=$('lxfbar'),bas=()=>bar.getBoundingClientRect().bottom,el=x=>x?$('lx'+x):null,
    vu=el(lxDrw)&&el(lxDrw).getBoundingClientRect().bottom>bas()+24,
    aller=(n,d)=>scrollTo({top:Math.max(0,n.getBoundingClientRect().top+scrollY-d),behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
  if(!vu){const c=[...$('lxboard').children].find(x=>x.getBoundingClientRect().bottom>bas()+40),t=$('lxcount').getBoundingClientRect().top;
    lxBk=c&&t<bas()?{c,d:c.getBoundingClientRect().top,g:lxSig()}:null}
  const ferme=vu&&lxDrw===k;lxDrw=ferme?'':k;if(lxDrw==='env')lxAmbLoad();lxBar();
  if(ferme){const b=lxBk;lxBk=null;if(b){if(b.g===lxSig()&&b.c.isConnected)aller(b.c,b.d);else aller($('lxcount'),bar.offsetHeight+8)}}
  else if(el(k).getBoundingClientRect().top<bas()-4)aller(el(k),bar.offsetHeight+4);
  const n=bar.querySelector(`[data-drw="${k}"]`);if(n)n.focus({preventScroll:true})}
/* boutons de filtre en « étiquettes du carnet » (choix de l'utilisateur, 22/12/2026) : icône et couleur par bouton */
const LXTAG={env:['#d93a5b','<path d="M12 3l1.8 4.7L18.5 9l-4.7 1.8L12 15.5l-1.8-4.7L5.5 9l4.7-1.3z"/><path d="M18 15l.8 2 2 .8-2 .8-.8 2-.8-2-2-.8 2-.8z"/>'],
 type:['#075e68','<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="7" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/><rect x="13" y="13" width="7" height="7" rx="2"/>'],
 mine:['#c98a00','<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>']};
const LXTYPE=['mer','rando','gout','cult'],LXMINE=['fav','afaire','faits'];/* deux listes déroulantes (22/12/2026) */
/* « Mes lieux » en cartes photo (25/12/2026, proposition A choisie par l'utilisateur) : favoris, à découvrir avec barre d'avancée, déjà faits */
function lxMine(){const V=P.filter(p=>!p.na&&!hideReason(p)),F=[...fav].reverse().map(byId).filter(p=>p&&V.includes(p)),D=V.filter(p=>isDone(p.id)).sort((a,b)=>(done[b.id].t||0)-(done[a.id].t||0)),N=V.length,nd=D.length;
  const ph=(L,def)=>{const S=[...new Set(L.map(p=>IMG[p.id]?imgOf(p.id):'').filter(Boolean))].slice(0,4);return S.length?S:[def]};
  const carte=(k,n,S,sub,c,lab,off)=>{const on=LX.ic.includes(k),cr=S.map(lxCred);return `<button type="button" class="lxopt lxty lxmy m-${k}" role="menuitemcheckbox" data-ic="${k}" aria-checked="${on}" aria-label="${esc(lab)}"${off&&!on?' disabled':''} style="--c:${c}"><span class="lxmo n${S.length}" aria-hidden="true">${S.map(u=>`<img src="${u}" alt="" decoding="async">`).join('')}</span><span class="lxmn" aria-hidden="true">${lxSvg(k)}${n}</span><span class="lxtyt"><b class="lxhand">${lxIcL(k)}</b>${sub}</span>${on?'<span class="lxtys" aria-hidden="true">Affichés</span>':''}${cr.some(x=>/IA/.test(x))?`<i class="lxai" aria-hidden="true" title="Image générée par IA">IA</i>`:''}</button>`};
  $('lxmine').innerHTML=`<p class="lxtyh"><b class="lxhand">Tes lieux à toi</b><small>Touche une carte pour ne voir que ces lieux.</small></p><div role="menu" aria-label="Mes lieux">${
   fav.size?carte('fav',F.length,ph(F,'img/26.jpg'),'<small>Les lieux que tu as gardés</small>','#c22f50',`Mes favoris : ${F.length}`)
    :`<button type="button" class="lxopt lxty lxmy lxm0" role="menuitem" data-deck><img src="img/26.jpg" alt="" decoding="async"><span class="lxtyt"><b class="lxhand">Ton premier coup de cœur t'attend</b><span class="lxmb">${lxSvg('fav')}Tirer des cartes</span></span>${/IA/.test(lxCred('img/26.jpg'))?`<i class="lxai" aria-hidden="true" title="Image générée par IA">IA</i>`:''}</button>`}${
   carte('afaire',N-nd,['img/45.jpg'],`<span class="lxmp" aria-hidden="true"><i style="width:${nd?Math.max(4,nd/N*100).toFixed(1):0}%"></i></span>`,'#075e68',`À découvrir : ${N-nd}. ${nd} lieu${nd>1?'x':''} fait${nd>1?'s':''} sur ${N}`)}${
   carte('faits',nd,ph(D,'img/42.jpg'),`<small>${nd?'Tes souvenirs du voyage':'Marque un lieu « Fait » pour le revoir ici'}</small>`,'#a84a14',`Déjà faits : ${nd}`,!nd)}</div>`}
function lxBar(){const ne=LX.x!=null,tp=LX.ic.filter(k=>LXTYPE.includes(k)),mn=LX.ic.filter(k=>LXMINE.includes(k));
  const dd=(k,l,on,o)=>`<button type="button" class="lxbc dd tag${on?' on':''}" data-drw="${k}" aria-expanded="${o}" aria-controls="lx${k}" style="--tc:${LXTAG[k][0]}"><svg class="ti" viewBox="0 0 24 24" aria-hidden="true">${LXTAG[k][1]}</svg>${l}<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button>`;
  const lab=(L,base)=>L.length===1?base+' : '+esc(lxIcL(L[0])):L.length?base+' · '+L.length:base;
  $('lxfbar').innerHTML=dd('env',ne?esc(lxAmbOf().t):'Envie',ne,lxDrw==='env')+dd('type',lab(tp,'Type'),tp.length>0,lxDrw==='type')+dd('mine',lab(mn,'Mes lieux'),mn.length>0,lxDrw==='mine');
  const tuile=k=>{const on=LX.ic.includes(k),src=imgOf(STIMG[k]),cr=lxCred(src),e=ENV.find(x=>x[0]===k);return `<button type="button" class="lxopt lxty" role="menuitemcheckbox" data-ic="${k}" aria-checked="${on}" style="--c:${CG[k][1]}"><img src="${src}" alt="" decoding="async"><span class="lxtyi" aria-hidden="true">${lxSvg(k)}</span><span class="lxtyt"><b class="lxhand">${lxIcL(k)}</b><small>${e?esc(e[2]):''}</small></span>${on?'<span class="lxtys" aria-hidden="true">J\'ai envie !</span>':''}${/IA/.test(cr)?`<i class="lxai" aria-hidden="true" title="Image générée par IA">IA</i>`:''}</button>`};
  $('lxtype').innerHTML=`<p class="lxtyh"><b class="lxhand">Qu'est-ce qui te tente ?</b><small class="long">Choisis une ou plusieurs cartes, touche encore pour retirer.</small><small class="court">Une ou plusieurs cartes, comme tu veux.</small></p><div role="menu" aria-label="Type de lieu">${LXTYPE.map(tuile).join('')}</div>`;
  lxMine();
  $('lxenv').hidden=lxDrw!=='env';$('lxtype').hidden=lxDrw!=='type';$('lxmine').hidden=lxDrw!=='mine'}
/* photo d'ambiance au-dessus de la boussole : 8 zones + centre (choix de l'utilisateur, 22/12/2026).
   Images de la banque de l'app (générées par IA ou transmises par l'utilisateur), crédit affiché. */
const LXAMB={
 c:['Un peu de tout','îlets, cascades, marchés, plages','img/62.jpg'],
 e:['Terre','patrimoine, distilleries, jardins','img/118.jpg'],
 ne:['Terre et aventure','cascades, volcan, randonnées','img/46.jpg'],
 n:['Aventure','canyons, sentiers, kayak, plongée','img/lx-aventure.jpg'],
 nw:['Mer et aventure','plongée, kayak de mer, baleines','img/61.jpg'],
 w:['Mer','îlets, lagons, sorties en bateau','img/26.jpg'],
 sw:['Mer et farniente','plages, lagons, cocotiers','img/146.jpg'],
 s:['Farniente','terrasses, balançoires, couchers de soleil','img/145.jpg'],
 se:['Terre et farniente','marchés, saveurs, rhumeries','img/31.jpg']};
function lxCred(src){const id=+((src.match(/img\/(\d+)\.jpg/)||[])[1]||0),c=id&&IMG[id]?IMG[id][0][2]||'':'Image générée par IA';return c}
function lxAmbKey(){if(LX.x==null||Math.hypot(LX.x,LX.y)<.18)return 'c';const a=Math.atan2(LX.y,LX.x)*180/Math.PI;return ['e','ne','n','nw','w','sw','s','se'][Math.round(((a+360)%360)/45)%8]}
function lxAmbOf(){const k=lxAmbKey(),[t,d,src]=LXAMB[k];return {k,t,d,src}}
let lxAmbK='';
function lxShort(force,R0){const el=$('lxshort');if(!el)return;const a=lxAmbOf(),set=LX.x!=null,n=set?(R0||lxList().R).filter(x=>x.cd!=null&&x.cd<.42).length:0,cr=lxCred(a.src),cta=set?(n>1?`Voir les ${n} lieux qui collent ›`:n?'Voir le lieu qui colle ›':'Voir les lieux les plus proches ›'):'Glisse l\'aiguille ou lance le dé';
  if(force||a.k!==lxAmbK||!el.firstChild){if(lxAmbK&&a.k!==lxAmbK&&navigator.vibrate)try{navigator.vibrate(12)}catch(e){}lxAmbK=a.k;
   el.innerHTML=`<button type="button" class="lxamb" id="lxamb" data-amb aria-label="${esc(a.t)} : ${esc(a.d)}. ${set?cta:'Glisse l\'aiguille de la boussole pour choisir ton envie'}"><img src="${a.src}" alt="" decoding="async"><span class="lxambt"><b class="lxhand">${esc(a.t)}</b><small>${esc(a.d)}</small></span><span class="lxambc" id="lxambc">${cta}</span>${/IA/.test(cr)?`<i class="lxai" aria-hidden="true" title="Image générée par IA">IA</i>`:''}</button>`}
  else{const c=$('lxambc');if(c)c.textContent=cta}}
/* préchargement discret des 9 images à la première ouverture du tiroir */
let lxAmbPre=0;function lxAmbLoad(){if(lxAmbPre)return;lxAmbPre=1;Object.values(LXAMB).forEach(a=>{const i=new Image();i.src=a[2]})}
/* ---------- en-tête photo vivant (22/12/2026) ---------- */
const LXHERO={'Grande-Terre':'img/22.jpg','Basse-Terre':'img/51.jpg','Les Saintes':'img/7.jpg','Marie-Galante':'img/119.jpg','La Désirade':'img/129.jpg'};
function lxHero(){const el=$('lxhbg');if(!el)return;const d=lxDay(),isl=typeof lgHeroIsle==='function'?lgHeroIsle(d):'Grande-Terre',src=LXHERO[isl]||LXHERO['Grande-Terre'],B=lxHome(),tid=todayId();
  const V=P.filter(p=>!p.na&&!hideReason(p)),nI=new Set(V.filter(p=>p.lat).map(p=>lgIsle(p.lat,p.lon))).size,nP=new Set(plan.days.flatMap(x=>x.steps.map(s=>s.id))).size,cr=lxCred(src);
  el.innerHTML=`<img src="${src}" alt="" decoding="async"><div class="lxhtx"><p class="lxk">${esc(isl)}${B?' · autour de '+esc(B.nom):''}</p><h1 class="lxt">${tid?'Où aller aujourd\'hui&nbsp;?':'Tes envies en Guadeloupe'}</h1><p class="lxhs">${V.length} lieux · ${nI} îles · ${nP} au programme</p></div>${/IA/.test(cr)?'<i class="lxhcr" title="Image générée par IA">IA</i>':''}`}
/* ---------- polaroïds ---------- */
function lxPol(x){const p=x.p,rot=(rnd(p.id*13+1)()*6-3).toFixed(1),dn=isDone(p.id);
  return `<figure class="pol${dn?' pdone':''}" style="--r:${rot}deg"><button class="polb" type="button" data-lxo="${p.id}" aria-label="Découvrir : ${esc(p.nom)}"><span class="poli">${thumb(p)}${lxAi(p)}</span>
   <figcaption><b class="lxhand">${esc(p.nom)}</b><small>${esc(p.lieu)} · ${esc(p.duree||'durée ?')}${x.k!=null?' · '+Math.round(x.k)+' km':''}</small><small class="ppct">Pour toi ${match(p)} %</small></figcaption></button>
   ${favBtn(p)}${p.note===5?'<span class="pstamp">Coup de cœur</span>':''}${dn?'<span class="pstamp pdn">Fait</span>':''}</figure>`}
function lxChips(){const C=[];if(LX.s)C.push(['s','« '+LX.s+' »']);LX.ic.forEach(k=>C.push(['ic:'+k,lxIcL(k)]));LX.isl.forEach(i=>C.push(['isl:'+i,i]));
  if(LX.com)C.push(['com','Autour de '+LX.com+' (8 km)']);if(LX.x!=null)C.push(['dial',lxAmbOf().t]);
  if(LX.far<5&&lxHome())C.push(['far',LXFARL[LX.far]+' du logement']);if(LX.bud<5)C.push(['bud',LXBUDL[LX.bud]]);if(LX.dur<3)C.push(['dur',LXDURL[LX.dur]]);
  LX.t.forEach(w=>C.push(['t:'+w,'« '+w+' »']));
  $('lxund').innerHTML=(C.length?`<span class="lxul">Filtres :</span>${C.map(([k,l])=>`<button type="button" class="lxch" data-rm="${esc(k)}" aria-label="Retirer : ${esc(l)}">${esc(l)}<span aria-hidden="true">×</span></button>`).join('')}`:'')
   +(LX.nt.length?`<span class="lxnt2">Pas compris : ${LX.nt.map(esc).join(', ')}</span>`:'')}
function lxCompte(n){$('lxcount').innerHTML=n?`${n} lieu${n>1?'x':''} pour toi`:'Aucun lieu ne correspond'}
function lxDots(R){const ok=new Set(R.map(x=>x.p.id));document.querySelectorAll('#lxdial .lxdot').forEach(c=>{const id=+c.dataset.id,a=lxAx(byId(id)),nr=LX.x!=null&&ok.has(id)&&Math.hypot(a.mt-LX.x,a.fa-LX.y)<.42;c.classList.toggle('on',ok.has(id));c.classList.toggle('nr',nr);c.setAttribute('r',nr?5.4:3.6)})}
function lxResults(live){const {R,hid,unk}=lxList(),n=R.length;
  lxCompte(n);
  const hs=[...new Set(hid)];
  $('lxhid').textContent=(hid.length?hid.length+' masqué(s) selon ton profil ('+hs.join(', ')+'). ':'')+(unk?unk+' au tarif inconnu exclus par le budget.':'');
  const M=lxMore?R:R.slice(0,24);
  $('lxboard').innerHTML=n?M.map(lxPol).join('')+(R.length>M.length?`<button class="btn ghost lxmore" id="lxmore" type="button">Voir les ${R.length-M.length} autres</button>`:''):`<div class="lxempty"><p class="lxhand">Rien ici…</p><p>Retire un filtre, recentre la boussole ou change ta recherche.</p><button class="btn" id="lxclear2" type="button">Tout effacer</button></div>`;
  if(live){lxDots(R);lxChips()}
  return R}

/* ---------- passeport et défis ---------- */
const LXDEFI=[['Trois plages','3 plages marquées « Fait »',3,p=>p.cat==='plage'],['Sous la surface','1 sortie en mer ou sous l\'eau',1,p=>p.cat==='marin'||p.cat==='nautique'],['Les pieds dans la trace','2 randonnées',2,p=>p.cat==='rando'],['Mémoire vivante','2 lieux de culture ou d\'histoire',2,p=>p.cat==='culture'||p.cat==='histoire'],['Papilles créoles','3 lieux de saveurs : marché, table ou dégustation',3,p=>['gouter','resto','marche'].includes(p.cat)],['Saute-îles','Des lieux faits sur 3 îles différentes',3,'isl'],['Sur les pas de Marc','5 coups de cœur de Marc',5,p=>p.note===5],['Lever de soleil','Un lever de soleil vu de tes yeux : à cocher toi-même',1,'sun']];
const LXIN={'Grand Cul-de-Sac marin':'Cul-de-Sac marin','Îlets et réserves marines':'Îlets et réserves'};
/* passeport : affiché dans l'onglet Profil (choix de l'utilisateur, 21/12/2026) */
function lxPassport(el){if(!el)return;const D=P.filter(p=>isDone(p.id)),n=D.length,sun=store.get('lxsun',false);
  const isl=[...new Set(P.filter(p=>!p.na).map(p=>p.ile))].map(i=>({i,L:P.filter(p=>p.ile===i&&!p.na)})).sort((a,b)=>b.L.length-a.L.length);
  const st=isl.map((o,k)=>{const d=o.L.filter(p=>isDone(p.id)),c=MAD[k%MAD.length],rot=(rnd(k*17+3)()*16-8).toFixed(0),t0=d.length?Math.min(...d.map(p=>done[p.id].t||Date.now())):0,nm=(LXIN[o.i]||o.i).toUpperCase();
    return `<figure class="lxstamp${d.length?' got':''}" style="--c:${c};--r:${rot}deg"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(o.i)} : ${d.length} lieu${d.length>1?'x':''} sur ${o.L.length}"><defs><path id="lxsp${k}" d="M20 60a40 40 0 1 1 80 0"/></defs>
     <circle cx="60" cy="60" r="54" class="s0"/><circle cx="60" cy="60" r="46" class="s1"/><text class="s2"><textPath href="#lxsp${k}" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text>
     <text x="60" y="72" text-anchor="middle" class="s3">${d.length}<tspan class="s4">/${o.L.length}</tspan></text><text x="60" y="92" text-anchor="middle" class="s5">${t0?new Date(t0).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}):'à tamponner'}</text></svg></figure>`}).join('');
  const nIsl=new Set(D.map(p=>p.ile)).size;
  const df=LXDEFI.map(([t,s,g,f])=>{const v=f==='isl'?nIsl:f==='sun'?(sun?1:0):D.filter(f).length,ok=v>=g;
    return `<li class="${ok?'ok':''}"><span class="lxdm" aria-hidden="true">${ok?'✓':''}</span><div><b>${t}</b><small>${s}</small><span class="lxbar"><i style="width:${Math.min(100,v/g*100).toFixed(0)}%"></i></span></div><span class="lxdv">${Math.min(v,g)}/${g}</span>${f==='sun'?`<label class="lxsun"><input type="checkbox" id="lxsunc" ${sun?'checked':''}> vu</label>`:''}</li>`}).join('');
  const rt=sunTimes(pgDate(lxDay()));
  el.innerHTML=`<h2 class="lxhand lxst" id="lxpasst">Mon passeport de l'archipel</h2><p class="lxpn">Un tampon par lieu marqué « Fait », dans ton programme ou sur sa fiche.${n?'':' Ton passeport attend son premier tampon.'}</p>
   <div class="lxstamps">${st}</div>
   <h3 class="lxhand lxst">Défis du séjour</h3><ul class="lxdefis">${df}</ul>
   <p class="lxpn">Lever du soleil le ${esc(pgDate(lxDay()).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))} : vers ${hm(rt.rise)} (calcul astronomique, à quelques minutes près).</p>`;
  const sc=el.querySelector('#lxsunc');if(sc)sc.onchange=()=>{store.set('lxsun',sc.checked);lxPassport(el)}}

/* ---------- tirage de cartes ---------- */
/* pile : lieux de la liste (même ordre : meilleur score en haut), sans les favoris, faits, passés ni ceux déjà au programme */
const lxInProg=()=>new Set(plan.days.flatMap(d=>d.steps.map(x=>x.id)));
const lxDeckBase=()=>lxList().R.map(x=>x.p).filter(p=>!lxPass.has(p.id)&&!fav.has(p.id)&&!isDone(p.id));
const lxDeckList=()=>{const g=lxInProg();return lxDeckBase().filter(p=>!g.has(p.id))};
const lxDeckOut=()=>{const g=lxInProg();return lxDeckBase().filter(p=>g.has(p.id)).length};
function lxDeckOpen(){const L=lxDeckList();
  lxDk={L,i:0,kept:0,prog:0,skip:0,K:[],placed:null,out:lxDeckOut()};lxDeckDraw();const d=$('lxdeck');if(!d.open)d.showModal()}
function lxCard(p,k){return `<article class="lxcard" data-k="${k}" style="--z:${3-k}"><div class="lxci">${IMG[p.id]?`<img src="${bigImg(p)}" alt="" draggable="false">`:illus(p,'tart')}${lxAi(p)}</div>
  <span class="lxsx yes">J'aime ♥</span><span class="lxsx no">Pas pour moi</span><span class="lxsx up">Au programme</span>
  <div class="lxcc"><h3>${esc(p.nom)}</h3><p class="lxcm">${esc(p.lieu)}${p.lieu===p.ile?'':' · '+esc(p.ile)}</p><p class="lxcm">${esc(p.duree||'Durée [À VÉRIFIER]')} · ${lxTarif(p)} · <b>Pour toi ${match(p)} %</b></p>${lxWord(p,'lxhand')}
  <button class="lxcf" type="button" data-lxo="${p.id}"><span class="lxcfi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6.5C10 5 7 4.5 3.5 4.5v13.5c3.500 0 6.500.5 8.500 2 2-1.500 5-2 8.500-2V4.500C17 4.500 14 5 12 6.500zM12 6.500V20"/></svg></span><span class="lxcft"><b class="lxhand">Envie d'en savoir plus ?</b><small>Voir la fiche : horaires, tarif${p.lat?', itinéraire':', conseils'}</small></span></button></div></article>`}
function lxDeckDraw(){const d=$('lxdeck'),k=lxDk,left=k.L.length-k.i,tg=lxTarget();
  const head=`<div class="lxdh"><h2 id="lxdeckt" class="lxhand">Coup de foudre</h2><span class="lxdn">${left>0?left+' carte'+(left>1?'s':''):'Pile terminée'}</span><button class="lxdx" id="lxdx" type="button" aria-label="Fermer le tirage">×</button></div>${k.out?`<p class="lxdpg">${k.out} lieu${k.out>1?'x':''} déjà au programme ${k.out>1?'ne sont':'n\'est'} pas dans la pile</p>`:''}`;
  if(!k.L.length||left<=0){const K=k.K.map(byId).filter(Boolean);
    d.innerHTML=head+`<div class="lxdend">${K.length?`<p class="lxhand lxbig">Tes coups de foudre</p><p>${K.length} lieu${K.length>1?'x':''} gardé${K.length>1?'s':''} en favori${k.prog?` · ${k.prog} déjà ajouté${k.prog>1?'s':''} au programme`:''}${k.skip?` · ${k.skip} passé${k.skip>1?'s':''}`:''}</p>
      <div class="lxdk">${K.map(p=>lxPol({p,k:null})).join('')}</div>
      <div id="lxdplres">${k.placed||`<button class="btn go" id="lxdplace" type="button">Tout placer dans mon programme</button><p class="lxdpn">Chaque lieu va au jour dont le logement est le plus proche (ou au jour le moins chargé si aucun logement n'est indiqué). Tu pourras tout déplacer ensuite.</p>`}</div>`
     :`<p class="lxhand lxbig">${k.L.length?'Pile terminée !':'Aucune carte à tirer'}</p><p>${k.L.length?`Aucun coup de foudre cette fois${k.prog?` · ${k.prog} ajouté${k.prog>1?'s':''} au programme`:''} · ${k.skip} passé${k.skip>1?'s':''}`:'Tous les lieux de ta sélection sont déjà en favori, au programme, faits ou passés. Élargis tes filtres ou remets les cartes passées.'}</p>`}
    <div class="lxdeb">${lxPass.size?`<button class="btn" id="lxdre" type="button">Remettre les ${lxPass.size} cartes passées</button>`:''}<button class="btn ${K.length?'':'go'}" id="lxdok" type="button">Fermer</button></div></div>`;
    $('lxdx').onclick=$('lxdok').onclick=()=>d.close();const r=$('lxdre');if(r)r.onclick=()=>{lxPass.clear();store.set('lxpass',[]);lxDeckOpen()};
    const pl=$('lxdplace');if(pl)pl.onclick=()=>{k.placed=lxPlace(k.K);lxDeckDraw()};return}
  d.innerHTML=head+`<div class="lxstack" id="lxstack">${k.L.slice(k.i,k.i+3).map((p,j)=>lxCard(p,j)).reverse().join('')}</div>
   <p class="lxhint"><span>← Pas pour moi</span><span>↑ Au programme</span><span>J'aime ♥ →</span></p>
   <div class="lxdb"><button type="button" class="lxdbn no" id="lxdno" aria-label="Pas pour moi">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button>
    <button type="button" class="lxdbn up" id="lxdup" aria-label="Ajouter au programme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
    <button type="button" class="lxdbn yes" id="lxdyes" aria-label="J'aime : garder en favori">${lxSvg('fav')}</button></div>
   <label class="lxdd">Ajouter au programme du <select id="lxdday">${plan.days.map(x=>`<option value="${x.id}"${x.id===tg?' selected':''}>${esc(dayLabel(x))}</option>`).join('')}</select></label>`;
  $('lxdx').onclick=()=>d.close();$('lxdno').onclick=()=>lxFling('no');$('lxdyes').onclick=()=>lxFling('yes');$('lxdup').onclick=()=>lxFling('up');
  $('lxdday').onchange=e=>store.set('lxday',e.target.value);
  const c=d.querySelector('.lxcard[data-k="0"]');if(c){lxDrag(c);c.querySelector('.lxcf').onclick=e=>{e.stopPropagation();openSheet(+e.currentTarget.dataset.lxo)};if(k.i===0)setTimeout(()=>{if(lxDk===k&&k.i===0&&!c.classList.contains('drag'))lxDemo(c)},450)}}
var LXHANDI='<svg viewBox="0 0 24 24"><path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.5 0-4-1-5.5-3L4 13.5a1.5 1.5 0 0 1 2.3-1.9L9 14V11"/></svg>';
function lxDemo(c){if(!c.isConnected)return;if(matchMedia('(prefers-reduced-motion: reduce)').matches){toast('Glisse la carte : ← pas pour moi, ↑ au programme, → j\'aime');return}
  const st=$('lxstack');let h=st.querySelector('.lxhandi');if(!h){h=document.createElement('span');h.className='lxhandi';h.setAttribute('aria-hidden','true');h.innerHTML=LXHANDI;st.appendChild(h)}
  c.classList.remove('demo');h.classList.remove('demo');void c.offsetWidth;c.classList.add('demo');h.classList.add('demo');
  const stop=()=>{c.classList.remove('demo');h.classList.remove('demo')};c.addEventListener('pointerdown',stop,{once:true});setTimeout(stop,4300)}
function lxPlace(ids){if(!progGate(ids))return '';const out=[];for(const id of ids){const p=byId(id);if(!p)continue;const inD=plan.days.find(d=>d.steps.some(s=>s.id===id));if(inD){out.push([p,inD,1]);continue}
    if(isleZ(p)!=='G'){const r=islePlace(p);out.push(r?[p,r[0],0,r[1]]:[p,null,2]);continue}
    const OK=plan.days.filter(d=>isleOk(id,d));const B=OK.map(d=>({d,b:baseOf(d)})).filter(x=>x.b&&p.lat);let d;
    if(B.length){const m=Math.min(...B.map(x=>km(x.b,p)));d=B.filter(x=>km(x.b,p)<=m+3).sort((a,b)=>a.d.steps.length-b.d.steps.length)[0].d}
    else d=OK.slice().sort((a,b)=>a.steps.length-b.steps.length)[0];
    if(!d){out.push([p,null,2]);continue}
    d.steps.push({id,d:null,lock:true});d.mod=true;out.push([p,d,0])}
  savePlan();renderDay();const n=out.filter(x=>!x[2]).length;toast(n?n+' lieu'+(n>1?'x':'')+' ajouté'+(n>1?'s':'')+' au programme':'Déjà tous au programme');
  return `<ul class="lxdpl">${out.map(([p,d,a,lg])=>`<li><b>${d?esc(dayLabel(d)):'À placer'}</b> ${esc(p.nom)}${a===1?' <small>(déjà prévu)</small>':a===2?' <small>(aucun jour libre pour cette île : une île par journée)</small>':''}${lg?' <small>(logement à réserver à '+esc(lg)+')</small>':''}</li>`).join('')}</ul><a class="btn go" href="#programme" id="lxdgo">Voir mon programme</a>`}
function lxDrag(c){let x0=0,y0=0,dx=0,dy=0,on=false,cap=false,mv=false;/* le bandeau « fiche » s'ouvre au toucher et laisse passer le glissé */
  c.addEventListener('click',e=>{if(mv){e.stopPropagation();e.preventDefault()}},true);
  c.addEventListener('pointerdown',e=>{on=true;mv=false;x0=e.clientX;y0=e.clientY;cap=!e.target.closest('button');if(cap){c.setPointerCapture(e.pointerId);c.classList.add('drag')}});
  c.addEventListener('pointermove',e=>{if(!on)return;if(!cap){if(!e.buttons){on=false;return}if(Math.hypot(e.clientX-x0,e.clientY-y0)<8)return;cap=mv=true;c.setPointerCapture(e.pointerId);c.classList.add('drag')}dx=e.clientX-x0;dy=e.clientY-y0;c.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`;
    c.style.setProperty('--yes',Math.max(0,Math.min(1,dx/100)));c.style.setProperty('--no',Math.max(0,Math.min(1,-dx/100)));c.style.setProperty('--up',Math.max(0,Math.min(1,-dy/100))*(Math.abs(dx)<60?1:0))});
  const end=()=>{if(!on)return;on=false;c.classList.remove('drag');if(mv)setTimeout(()=>{mv=false},60);
    if(dy<-90&&Math.abs(dx)<90)lxFling('up');else if(dx>90)lxFling('yes');else if(dx<-90)lxFling('no');else{c.style.transform='';['--yes','--no','--up'].forEach(v=>c.style.setProperty(v,0))}dx=dy=0};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end)}
function lxFling(a){const k=lxDk;if(!k||k.i>=k.L.length)return;const p=k.L[k.i],c=$('lxdeck').querySelector('.lxcard[data-k="0"]');
  if(a==='yes'){fav.add(p.id);store.set('fav',[...fav]);k.kept++;k.K.push(p.id)}
  else if(a==='no'){lxPass.add(p.id);store.set('lxpass',[...lxPass]);k.skip++}
  else if(!progGate([p.id])){k.kept++;k.K.push(p.id)}else{const dd=$('lxdday')?$('lxdday').value:lxTarget();store.set('lxday',dd);addTo(p.id,dd);k.prog++}
  k.i++;if(c){c.style.setProperty('--'+a,1);c.classList.add('fl-'+a);setTimeout(lxDeckDraw,230)}else lxDeckDraw()}

/* ---------- coup de foudre : pile visible, glisser « Ici et maintenant », bloc Accueil ---------- */
const LXLEG=`<ul class="lxleg"><li><span class="r">→</span>J'aime ♥ <small>en favori</small></li><li><span class="l">←</span>Pas pour moi</li><li><span class="u">↑</span>Au programme</li></ul>`;
/* démo de la glisse : à chaque ouverture de « Maintenant », quand la photo est visible, puis après 5 s sans aucune action (24/12/2026) */
var lxNowSeen=false,lxNowOff=0,lxNowIdT=0;
function lxNowPlay(im){lxNowSeen=true;clearTimeout(lxNowOff);
  if(!im.querySelector('.lxhandi')){const h=document.createElement('span');h.className='lxhandi';h.setAttribute('aria-hidden','true');h.innerHTML=LXHANDI;im.appendChild(h)}
  im.classList.remove('demo');void im.offsetWidth;im.classList.add('demo');lxNowOff=setTimeout(()=>im.classList.remove('demo'),3300);lxNowIdle(8300)}
function lxNowIdle(ms){clearTimeout(lxNowIdT);lxNowIdT=setTimeout(()=>{const im=document.querySelector('#lxnow .lxnimg'),r=im&&im.getBoundingClientRect();
  if(r&&r.height&&!document.hidden&&!im.style.transform&&!document.querySelector('dialog[open]')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&Math.min(r.bottom,innerHeight)-Math.max(r.top,0)>=r.height*.6)lxNowPlay(im);else lxNowIdle(5000)},ms)}
['pointerdown','pointermove','pointerup','touchmove','wheel','scroll','keydown'].forEach(n=>addEventListener(n,e=>{
  if(n==='pointerdown'&&e.target.closest){const im=e.target.closest('#lxnow .lxnimg');if(im)im.classList.remove('demo')}
  lxNowIdle(5000)},{passive:true,capture:true}));
lxNowIdle(5000);
function lxNowDemo(im){if(lxNowSeen||!window.IntersectionObserver||matchMedia('(prefers-reduced-motion: reduce)').matches)return;let t=0,used=false;
  const io=new IntersectionObserver(E=>{clearTimeout(t);if(!E[E.length-1].isIntersecting)return;
    t=setTimeout(()=>{if(lxNowSeen||used||!im.isConnected)return;lxNowPlay(im)},450)},{threshold:.6});
  im.addEventListener('pointerdown',()=>{used=true;lxNowSeen=true;im.classList.remove('demo');io.disconnect();clearTimeout(t)},{once:true});io.observe(im)}
function lxNowSwipe(){const im=document.querySelector('#lxnow .lxnimg');if(!im)return;lxNowDemo(im);let x0=0,y0=0,dx=0,on=false,id=0;
  im.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;on=true;x0=e.clientX;y0=e.clientY;dx=0;id=e.pointerId});
  im.addEventListener('pointermove',e=>{if(!on||e.pointerId!==id)return;dx=e.clientX-x0;const dy=e.clientY-y0;if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dx)<12){return}
    if(Math.abs(dx)>8&&!im.hasPointerCapture(id))im.setPointerCapture(id);im.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`;im.style.setProperty('--yes',Math.max(0,Math.min(1,dx/90)));im.style.setProperty('--no',Math.max(0,Math.min(1,-dx/90)))});
  const end=()=>{if(!on)return;on=false;const p=+($('lxnow').querySelector('[data-lxo]')||{}).dataset?.lxo;im.style.transform='';im.style.setProperty('--yes',0);im.style.setProperty('--no',0);
    if(dx>80&&p){if(!fav.has(p)){fav.add(p);store.set('fav',[...fav])}toast('♥ '+byId(p).nom+' gardé en favori');lxNowK++;lxRender()}else if(dx<-80){lxNowK++;lxNow();lxNowSwipe();lxAlt()}dx=0};
  im.addEventListener('pointerup',end);im.addEventListener('pointercancel',end)}
{const _rh=renderHome;renderHome=function(){_rh();const h=$('hhero');if(!h)return;const sv=LX.isl;LX.isl=[];const L=lxDeckList();LX.isl=sv;const T=L.slice(0,3),b=document.createElement('div');b.className='hsec hfd';
  b.innerHTML=`<button class="hfdb" id="hfdb" type="button"><span class="hfdp" aria-hidden="true">${T.map((p,i)=>`<span class="lxpc" style="--i:${i}">${thumb(p)}</span>`).reverse().join('')}</span>
   <span class="hfdx"><b class="lxhand">Coup de foudre</b><span>2 minutes pour trouver tes lieux : glisse les cartes comme sur une appli de rencontre.</span><em>${L.length?'Jouer '+L.length+' cartes':'Voir mes lieux'}</em></span></button>`;
  h.insertAdjacentElement('afterend',b);$('hfdb').onclick=()=>{if(LX.isl.length){LX.isl=[];lxSave()}if(L.length)lxDeckOpen();else{lxTab('exp',1);location.hash='lieux';scrollTo(0,0)}}}}

/* ---------- rendu ---------- */
function lxResetFrom(){LX=Object.assign(lxD0(),{x:LX.x,y:LX.y});const q=$('lxq');if(q)q.value=''}
/* onglets internes : pendant le séjour « Maintenant », sinon « Explorer » ; le dernier choix est gardé pendant la session */
function lxTabDef(){const v=sessionStorage.getItem('gwada.lxtab');return v==='now'||v==='exp'?v:(todayId()?'now':'exp')}
function lxTab(t,keep){if(keep)sessionStorage.setItem('gwada.lxtab',t);const n=t==='now';
  if(n&&$('lxpnow').hidden){lxNowSeen=false;const im=document.querySelector('#lxnow .lxnimg');if(im)lxNowDemo(im)}
  $('lxpnow').hidden=!n;$('lxpexp').hidden=n;$('lxtabnow').setAttribute('aria-selected',n);$('lxtabexp').setAttribute('aria-selected',!n);
  $('lxtabnow').tabIndex=n?0:-1;$('lxtabexp').tabIndex=n?-1:0}
function lxAroundBar(){const el=$('lxar');if(!el)return;const B=lxHome();
  el.innerHTML=`<span class="lxarl">Autour de</span><div class="lxarg" role="radiogroup" aria-label="Point de départ des idées"><button type="button" role="radio" data-ar="home" aria-checked="${lxAround==='home'}">${pgi('home')}${B?esc(B.nom):'mon logement'}</button><button type="button" role="radio" data-ar="me" aria-checked="${lxAround==='me'}"><svg class="fi" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/><circle cx="12" cy="12" r="7"/></svg>ma position</button></div>${lxGeoMsg?`<p class="lxarm" role="status">${lxGeoMsg}</p>`:''}${!B&&lxAround==='home'?'<p class="lxarm">Indique ton logement dans le Programme (« Où dors-tu ? ») pour des idées près de chez toi.</p>':''}`}
function lxSetAround(v){lxAround=v;sessionStorage.setItem('gwada.lxaround',v);lxNowK=0;lxNow();lxNowSwipe();lxAlt()}
function lxAskGeo(){const inGP=(a,b)=>a>15.8&&a<16.56&&b>-61.9&&b<-60.95,fail=m=>{lxGeoMsg=m+' Je reste autour de ton logement.';lxSetAround('home')};
  if(!navigator.geolocation||!window.isSecureContext)return fail('La localisation n\'est pas disponible sur cette page.');
  lxGeoMsg='Recherche de ta position…';lxAroundBar();
  navigator.geolocation.getCurrentPosition(g=>{const a=g.coords.latitude,b=g.coords.longitude;if(!inGP(a,b))return fail('Ta position est hors de la Guadeloupe.');
    lxGeo={lat:+a.toFixed(5),lon:+b.toFixed(5)};sessionStorage.setItem('gwada.lxgeo',JSON.stringify(lxGeo));lxGeoMsg='';lxSetAround('me')},
   e=>fail(e.code===1?'La localisation a été refusée'+(document.getElementById('tbar')/* précision réservée à la version test */?' (dans l\'aperçu claude.ai, elle est toujours bloquée ; dans l\'application installée ou le site, autorise-la dans les réglages du navigateur)':'')+'.':e.code===3?'La position met trop de temps à arriver.':'Position introuvable pour le moment.'),{enableHighAccuracy:true,timeout:15000,maximumAge:120000})}
function lxAlt(){const el=$('lxalt'),L=lxNowList();if(L.length<2){el.innerHTML='';return}const k=lxNowK%L.length,A=[1,2,3].map(i=>L[(k+i)%L.length]).filter((x,i,a)=>x&&x!==L[k]&&a.indexOf(x)===i);
  el.innerHTML=`<h2 class="lxhand lxst">D'autres idées pour maintenant</h2><p class="lxpn">Autour de ${esc((lxRefPt()||{nom:'ton logement'}).nom)}${lxWide?', jusqu\'à 45 min de route':', sur la même île ou à 30 min de route au plus'} (estimations).</p><div class="lxall">${A.map(x=>{const p=x.p;return `<button type="button" class="lxalc" data-lxo="${p.id}"><span class="lxali">${thumb(p)}</span><span class="lxalt2"><b>${esc(p.nom)}</b><small>${esc(p.lieu)}${x.mn!=null?' · '+x.mn+' min de route':''} · ${esc(p.duree||'durée ?')}</small><small class="ppct">Pour toi ${match(p)} %</small></span></button>`}).join('')}</div>`}
function lxRender(){
  if(typeof lisl!=='undefined'&&lisl){lxResetFrom();LX.isl=[lisl];lisl='';lxNowK=0;lxSave();lxTab('exp',1)}
  if(typeof lcat!=='undefined'&&lcat)lcat='';
  if(typeof favOnly!=='undefined'&&favOnly){favOnly=false;if(typeof lxFavSheet==='function')setTimeout(lxFavSheet,0)}
  if($('sort').value==='note'){lxResetFrom();LX.ic=['coeur'];$('sort').value=pluie?'pluie':'pref';lxSave();lxTab('exp',1)}
  lxHero();lxNow();lxNowSwipe();lxAlt();const R=lxResults();lxDial(R);lxBar();lxShort();lxChips();
  const u=$('lxunpass');if(u){u.hidden=!lxPass.size;u.textContent=`Remettre les ${lxPass.size} cartes passées`}
  const q=$('lxq');if(q&&document.activeElement!==q)q.value=LX.s||'';if(LX.s){$('lxsr').hidden=false;$('lxsrb').setAttribute('aria-expanded','true')}}
renderList=function(){lxRender()};
renderBan=function(){};
{const V=$('v-lieux');let qT=0;
  V.addEventListener('click',e=>{const o=e.target.closest('[data-lxo]');if(o){openSheet(+o.dataset.lxo);return}
    const a=e.target.closest('[data-lxadd]');if(a){const id=+a.dataset.lxadd,tg=lxTarget();addTo(id,tg);return}

    const ar=e.target.closest('[data-ar]');if(ar){if(ar.dataset.ar==='me'){if(lxGeo&&lxAround!=='me'){lxGeoMsg='';lxSetAround('me')}else lxAskGeo()}else{lxGeoMsg='';lxSetAround('home')}return}
    const tb=e.target.closest('[data-lxt]');if(tb){lxTab(tb.dataset.lxt,1);return}
    if(e.target.closest('#lxsrb')){const sr=$('lxsr'),o=sr.hidden;sr.hidden=!o;$('lxsrb').setAttribute('aria-expanded',o);if(o){lxTab('exp',1);$('lxq').focus()}else if(LX.s){LX.s='';$('lxq').value='';lxSave();lxRender()}return}
    const dw=e.target.closest('[data-drw]');if(dw){lxDrwGo(dw.dataset.drw);return}
    if(e.target.closest('[data-amb]')){if(LX.x==null){const d=$('lxpuck');if(d)d.focus();return}lxDrw='';lxBar();const h=$('lxcount');if(h)h.scrollIntoView({behavior:'smooth',block:'start'});return}
    if(e.target.closest('#lxdgo')){$('lxdeck').close();return}
    if(e.target.closest('[data-deck]')){lxDeckOpen();return}
    const ic=e.target.closest('[data-ic]');if(ic){const k=ic.dataset.ic;LX.ic=LX.ic.includes(k)?LX.ic.filter(x=>x!==k):LX.ic.filter(x=>x!=={afaire:'faits',faits:'afaire'}[k]).concat(k);lxMore=false;lxSave();lxRender();V.querySelector(`[data-ic="${k}"]`).focus();return}
    const il=e.target.closest('.lxil');if(il){lxTogIsl(il.dataset.i);return}
    const rm=e.target.closest('[data-rm]');if(rm){const k=rm.dataset.rm;
      LX.q='';if(k==='s'){LX.s='';$('lxq').value=''}else if(k.startsWith('ic:'))LX.ic=LX.ic.filter(x=>x!==k.slice(3));else if(k.startsWith('isl:'))LX.isl=LX.isl.filter(x=>x!==k.slice(4));else if(k.startsWith('t:'))LX.t=LX.t.filter(x=>x!==k.slice(2));
      else if(k==='com')LX.com='';else if(k==='av'){LX.av=0;LX.x=LX.y=null}else if(k==='dial')LX.x=LX.y=null;else if(k==='far')LX.far=5;else if(k==='bud')LX.bud=5;else if(k==='dur')LX.dur=3;
      lxSave();lxRender();return}
    if(e.target.closest('#lxmore')){lxMore=true;lxResults();return}
    if(e.target.closest('#lxclear2')||e.target.closest('#lxclear')){LX=lxD0();$('lxq').value='';$('lxtools').hidden=true;$('lxtoolsb').setAttribute('aria-expanded','false');lxSave();lxRender();return}
    if(e.target.closest('#lxunpass')){lxPass.clear();store.set('lxpass',[]);toast('Les cartes passées reviennent dans le tirage');lxRender();return}
    if(e.target.closest('#lxtoolsb')){const t=$('lxtools'),o2=t.hidden;t.hidden=!o2;$('lxtoolsb').setAttribute('aria-expanded',o2);return}
    if(e.target.closest('[data-fav]'))setTimeout(()=>{if(LX.ic.includes('fav'))lxResults();if(lxDrw==='mine')lxBar()},0)});
  V.addEventListener('keydown',e=>{const t=e.target.closest('[data-lxt]');if(t&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();const n=t.dataset.lxt==='now'?'exp':'now';lxTab(n,1);$(n==='now'?'lxtabnow':'lxtabexp').focus()}});
  const q=$('lxq'),go=()=>{LX.s=q.value.trim();lxMore=false;lxSave();lxRender()};
  q.addEventListener('input',()=>{clearTimeout(qT);qT=setTimeout(go,650)});q.addEventListener('change',()=>{clearTimeout(qT);go()});
  q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(qT);go();q.blur()}});
  document.addEventListener('keydown',e=>{if(!$('lxdeck').open||e.target.tagName==='SELECT'||$('sheet').open)return;const a={ArrowRight:'yes',ArrowLeft:'no',ArrowUp:'up'}[e.key];if(a&&lxDk&&lxDk.i<lxDk.L.length){e.preventDefault();lxFling(a)}});
  document.body.appendChild($('lxdeck'));/* le tirage s'ouvre aussi depuis l'Accueil */
  $('lxdeck').addEventListener('close',()=>{lxDk=null;lxRender();if(location.hash===''||location.hash==='#accueil')renderHome()});
  lxTab(lxTabDef());addEventListener('hashchange',()=>{if(location.hash==='#lieux')lxTab(lxTabDef())});
  document.addEventListener('click',e=>{const t=$('lxtools');if(t&&!t.hidden&&!e.target.closest('.lxtw')){t.hidden=true;$('lxtoolsb').setAttribute('aria-expanded','false')}})}
