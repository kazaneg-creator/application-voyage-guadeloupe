/* ---------- horaires et jours d'ouverture respectés par le programme (demande de l'utilisateur, 23/12/2026) ----------
   d  : jours ouverts (0 = dimanche) · i : plages du jour en minutes [début, fin, début, fin] · w : plages propres à un jour
   e  : dernière entrée · f : jours fériés fermés (1 = tous, sinon liste) · m : mois de fermeture · z : fermé définitivement
   Relevé web du 23/12/2026 ; les fiches Wanderlog reprennent des annuaires, elles ne sont pas officielles. */
const WL='Wanderlog (annuaire, non officiel)',AL=[0,1,2,3,4,5,6];
const HW={
 7:{t:'Tous les jours 9h–12h30 · dernière entrée à midi · fermé le 1er janvier, le 1er mai, le 27 mai, les 15 et 16 août et le 25 décembre selon le Routard',o:540,c:750,e:720,d:AL,f:['1-1','5-1','5-27','8-15','8-16','12-25'],k:'c',s:'Routard, Lonely Planet, Wanderlog'},
 9:{t:'Du lundi au vendredi 9h–16h · visite guidée à 10h30 · fermé le week-end et en septembre',o:540,c:960,d:[1,2,3,4,5],m:[9],k:'u',s:'page de la plantation (non officielle) · tél. 05 90 86 33 06'},
 11:{t:'Accès libre (route publique)',k:'l'},
 12:{t:'Accès libre (rue publique) · les boutiques ont leurs propres horaires',k:'l'},
 14:{t:'Du mardi au dimanche 9h–18h · fermé le lundi',o:540,c:1080,d:[0,2,3,4,5,6],k:'c',s:'site officiel memorial-acte.fr · tél. 0590 25 16 00'},
 17:{t:'Du mardi au dimanche 10h30–19h · fermé le lundi',o:630,c:1140,d:[0,2,3,4,5,6],k:'u',s:WL},
 29:{t:'Du mardi au samedi 5h–13h selon un visiteur · plus animé le samedi matin',o:300,c:780,d:[2,3,4,5,6],k:'u',s:'Mapstr (avis de visiteur)'},
 53:{t:'Jeudi au lundi 11h–17h30 · fermé le mardi et le mercredi',o:660,c:1050,d:[0,1,4,5,6],k:'u',s:WL},
 54:{t:'Le soir 17h–21h · fermé le mercredi et le jeudi · signalé fermé temporairement par une fiche : appelle avant',o:1020,c:1260,d:[0,1,2,5,6],k:'u',s:'Wanderlog, Pixidia (annuaires)'},
 55:{t:'Mercredi au samedi 11h45–14h et 19h–21h30, dimanche 11h45–14h30 · fermé le lundi et le mardi',o:705,c:1290,i:[705,840,1140,1290],w:{0:[705,870]},d:[0,3,4,5,6],k:'c',s:'Wanderlog, Pixidia (annuaires)'},
 56:{t:'12h–15h et 19h–22h, dimanche 12h–16h · fermé le mardi selon Wanderlog, ouvert selon les Pages Jaunes',o:720,c:1320,i:[720,900,1140,1320],w:{0:[720,960]},d:[0,1,3,4,5,6],k:'d',s:'Wanderlog, Pages Jaunes'},
 58:{t:'Dimanche et lundi 9h–16h, samedi 10h–17h · fermé du mardi au vendredi',o:540,c:960,w:{6:[600,1020]},d:[0,1,6],k:'u',s:WL},
 59:{t:'Seul jour indiqué : mercredi 9h–17h · Lonely Planet dit que le restaurant n\'ouvre que les jours d\'affluence à la plage : appelle avant',o:540,c:1020,d:[3],k:'d',s:'Wanderlog, Lonely Planet · tél. 0690 75 34 84'},
 64:{t:'Mardi au jeudi 17h–23h, vendredi et samedi 11h–23h · fermé le dimanche et le lundi',o:1020,c:1380,w:{5:[660,1380],6:[660,1380]},d:[2,3,4,5,6],k:'u',s:WL},
 65:{t:'Lundi au vendredi 9h–18h, samedi 9h–13h, dimanche fermé selon Wanderlog · l\'office de tourisme n\'indique que le dimanche 9h–13h : appelle avant',o:540,c:1080,w:{6:[540,780]},d:[1,2,3,4,5,6],k:'d',s:'Wanderlog, lesilesdeguadeloupe.com · tél. 0590 25 42 20'},
 67:{t:'Tous les jours de 10h à minuit',o:600,c:1440,d:AL,k:'u',s:WL},
 69:{t:'Horaires non trouvés · une fiche le signale fermé temporairement et des visiteurs l\'ont trouvé fermé : appelle avant (0590 92 91 88)',k:'n',s:'Wanderlog, guide-tourisme-france.com'},
 104:{t:'Lundi au vendredi 9h–12h30 et 14h30–17h, samedi et dimanche le matin 9h–13h · fermé les jours fériés · Lonely Planet indique 9h–17h30 sans coupure en semaine',o:540,c:1020,i:[540,750,870,1020],w:{0:[540,780],6:[540,780]},d:AL,f:1,k:'d',s:'Routard, Lonely Planet · tél. 05 90 97 48 68'},
 106:{t:'Du lundi au samedi · distillerie 7h–14h30 · boutique 8h–17h30 (ou 18h) · fermé le dimanche et les jours fériés',o:420,c:870,d:[1,2,3,4,5,6],f:1,k:'c',s:'Lonely Planet, Mapstr, Tropicalement Votre · tél. 0590 23 55 55'},
 107:{t:'Du lundi au samedi 9h–17h · fermé le dimanche',o:540,c:1020,d:[1,2,3,4,5,6],k:'c',s:'Lonely Planet, bouger-voyager.com, Wanderlog'},
 109:{t:'Signalé fermé définitivement · le programme ne le propose plus : appelle avant d\'y aller',z:1,d:[],k:'u',s:WL},
 117:{t:'11h30–13h30 et 18h30–21h30 · fermé le mercredi et le jeudi',o:690,c:1290,i:[690,810,1110,1290],d:[0,1,2,5,6],k:'u',s:'Wanderlog (annuaire) · tél. 0590 97 20 75'},
 118:{f:['1-1','5-1','paques','12-25'],fh:[600,720]},
 133:{t:'Lundi au samedi 9h–18h, fermé le dimanche selon Wanderlog · l\'office de tourisme indique vendredi à dimanche 9h–13h · visite sur réservation',o:540,c:1080,d:[1,2,3,4,5,6],k:'d',s:'Wanderlog, lesilesdeguadeloupe.com · tél. 0590 86 07 91'},
 140:{t:'Du mardi au dimanche 8h–14h · fermé le lundi',o:480,c:840,d:[0,2,3,4,5,6],k:'u',s:WL},
 141:{t:'Le soir 18h30–22h, du mardi au samedi · fermé le dimanche et le lundi',o:1110,c:1320,d:[2,3,4,5,6],k:'u',s:WL},
 144:{t:'Tous les jours 10h–17h',o:600,c:1020,d:AL,k:'u',s:WL},
 145:{t:'Tous les jours 11h30–14h30 et 18h–22h',o:690,c:1320,i:[690,870,1080,1320],d:AL,k:'u',s:WL}};
P.forEach(p=>{const h=HW[p.id];if(h)p.h=h.t?{sd:'23/12/2026',...h}:{...(p.h||HOURS[p.id]||{}),...h}});

/* jours fériés de Guadeloupe */
const HF={'1-1':'1er janvier','5-1':'1er mai','5-8':'8 mai','5-27':'27 mai','7-14':'14 juillet','7-21':'21 juillet','8-15':'15 août','8-16':'16 août','11-1':'1er novembre','11-11':'11 novembre','12-25':'25 décembre',paques:'lundi de Pâques',asc:'jeudi de l\'Ascension',pent:'lundi de Pentecôte'};
function hoDate(d){if(!plan.date||!d||!d.id)return null;const t=new Date(plan.date+'T12:00:00');t.setDate(t.getDate()+parseInt(d.id.slice(1))-1);return isNaN(t)?null:t}
function hoFer(t){if(!t)return '';const k=(t.getMonth()+1)+'-'+t.getDate();if(HF[k])return k;
  const y=t.getFullYear(),a=y%19,b=y/100|0,c=y%100,e=(19*a+b-(b/4|0)-((b-((b+8)/25|0)+1)/3|0)+15)%30,l=(32+2*(b%4)+2*(c/4|0)-e-c%4)%7,m=(a+11*e+22*l)/451|0,n=e+l-7*m+114,E=new Date(y,(n/31|0)-1,n%31+1,12);
  return ({1:'paques',39:'asc',50:'pent'})[Math.round((t-E)/864e5)]||''}
const hoIsFer=k=>!!k&&k!=='8-16';
/* fermé toute la journée ? renvoie la raison */
function hoClosed(p,dow,t){const h=hoursOf(p);if(!h)return '';if(h.z)return 'Signalé fermé définitivement';
  if(dow!=null&&h.d&&!h.d.includes(dow))return `Fermé le ${JN[dow]} selon les horaires trouvés`;
  if(t){const k=hoFer(t);if(k&&h.f&&(h.f===1?hoIsFer(k):h.f.includes(k)))return `Fermé le ${HF[k]}`;if(h.m&&h.m.includes(t.getMonth()+1))return `Fermé en ${t.toLocaleDateString('fr-FR',{month:'long'})}`}
  return ''}
const hoShut=(p,d)=>hoClosed(p,dowOf(d),hoDate(d));
/* plages d'ouverture du jour : [[début, fin], …] ou null si inconnues */
function hoSlots(p,dow,t){const h=hoursOf(p);if(!h)return null;const f=h.fh&&t&&hoIsFer(hoFer(t))?h.fh:null,a=f||(h.w&&dow!=null&&h.w[dow])||h.i||(h.o!=null||h.c!=null||h.e!=null?[h.o??0,h.c??1440]:null);
  if(!a)return null;const o=[];for(let k=0;k<a.length;k+=2)o.push([a[k],a[k+1]]);return o}
/* heure d'arrivée utile : attend l'ouverture si elle est proche ; pour un repas, prochain service ouvert */
function hoArr(p,t,dow,dt){const S=hoSlots(p,dow,dt);
  if(p.cat==='resto'){if(S)for(const [a,b] of S){const s=restoAt(Math.max(t,a));if(s<=b-30)return s}return restoAt(t)}
  if(S)for(const [a,b] of S){if(t<a)return a-t<=60?a:t;if(t<b)return t}return t}
hourIssue=function(x,dow){const p=x.p,h=hoursOf(p);if(!h)return '';const cl=hoClosed(p,dow,x.dt);if(cl)return cl;
  const S=hoSlots(p,dow,x.dt),r=p.cat==='resto';
  if(S&&x.st!=null){const n=S.length;
    if(x.st<S[0][0])return `Ouvre à ${hm(S[0][0])} : arrivée prévue trop tôt`;
    if(h.e!=null&&x.st>h.e)return `Dernière entrée à ${hm(h.e)}`;
    const k=S.findIndex(s=>x.st>=s[0]&&x.st<s[1]);
    if(k<0){const j=S.findIndex(s=>x.st<s[0]);return j>0?`Fermé de ${hm(S[j-1][1])} à ${hm(S[j][0])}`:`Fermé à ${hm(S[n-1][1])}`}
    if(r?x.st>S[k][1]-30:x.en>S[k][1]+15)return `Ferme à ${hm(S[k][1])} : ${r?'trop tard pour le repas':'visite écourtée'}`}
  return r&&x.st!=null&&!restoOk(x.st)?'Repas hors des créneaux : déjeuner 11h–15h, dîner 19h–23h':''};
/* lieu classé « Soirées » mais ouvert en journée seulement (rhumerie Karukera) */
const dayBar=p=>{if(p.cat!=='soiree')return false;const h=hoursOf(p);return !!h&&h.c!=null&&h.c<=19*60};
const hoUnk=p=>(hoursOf(p)||{}).k==='n';
const hoLst=L=>L.length>1?L.slice(0,-1).join(', ')+' et '+L[L.length-1]:L[0]||'';
/* « Fermé lundi et mardi » : utile sans date d'arrivée */
function hoDaysTxt(p){const h=hoursOf(p);if(!h)return '';if(h.z)return 'Signalé fermé définitivement';if(!h.d||h.d.length>6)return '';const W=[1,2,3,4,5,6,0];
  return h.d.length<=3?'Ouvert seulement '+hoLst(W.filter(x=>h.d.includes(x)).map(x=>JN[x])):'Fermé '+hoLst(W.filter(x=>!h.d.includes(x)).map(x=>JN[x]))}

/* ---------- trouver un créneau ouvert ---------- */
/* simule une journée avec d'autres étapes, sur le vrai jour (une copie perdrait le logement de la veille) */
function hoT(d,steps,Hs,He){if(Hs!==undefined||!plan.days.includes(d))return timeline({...d,steps},Hs,He);const o=d.steps;d.steps=steps;try{return timeline(d)}finally{d.steps=o}}
const hoIss=(T,dow)=>T.L.filter(x=>!isDone(x.p.id)&&hourIssue(x,dow));
/* réordonne une journée si une étape tombe hors des horaires ; ne change rien sinon */
function hoOrder(d,Hs,He){const st=d.steps,dow=dowOf(d),run=s=>hoT(d,s,Hs,He);let cur=st,T=run(cur),B=hoIss(T,dow),n=0;
  while(B.length&&n++<4){let best=null;
    for(const x of B){if(hoShut(x.p,d)||x.s.mom)continue;const rest=cur.filter(s=>s!==x.s);
      for(let k=0;k<=rest.length;k++){const s=rest.slice(0,k).concat([x.s],rest.slice(k)),t=run(s),b=hoIss(t,dow).length;if(b>=B.length)continue;
        const sc=b*1e4+t.L.filter(y=>y.s.mom&&pgMom(y.st)[0]!==y.s.mom).length*1e5+t.end+t.road;if(!best||sc<best.sc)best={sc,s,t}}}
    if(!best||best.sc>=1e5)break;cur=best.s;T=best.t;B=hoIss(T,dow)}
  /* plage écourtée à 18h00 : la passer plus tôt si cela ne crée ni problème ni grand détour */
  for(const x of T.L.filter(x=>x.cut&&!x.s.mom&&!isDone(x.p.id))){const nc=T.L.filter(y=>y.cut).length,rest=cur.filter(s=>s!==x.s);let best=null;
    for(let k=0;k<=rest.length;k++){const s=rest.slice(0,k).concat([x.s],rest.slice(k)),t=run(s);if(t.L.filter(y=>y.cut).length>=nc||hoIss(t,dow).length>B.length||t.road>T.road+30||t.actEnd>Math.max(T.actEnd+60,1170)||t.L.some(y=>y.s.mom&&pgMom(y.st)[0]!==y.s.mom))continue;
      const sc=t.road+t.end/4;if(!best||sc<best.sc)best={sc,s,t}}
    if(best){cur=best.s;T=best.t}}
  return cur}
/* une journée reste-t-elle raisonnable ? (T0 : journée avant l'ajout) */
function hoFine(T,T0){const day=T.L.filter(x=>!EVE(x.p)),de=day.length?day[day.length-1].en:0,eve=T.L.some(x=>EVE(x.p));
  if(vlSev(T)>vlSev(T0))return false;if(de>18.5*60&&T.end>T0.end)return false;if(T.actEnd>(eve?21.5:19.5)*60&&T.actEnd>T0.actEnd)return false;
  if(T.road>Math.max(ROADMAX(),T0.road))return false;if(T.L.some(x=>EMB[x.p.id]&&x.en>1020))return false;
  return !(T.back&&T.back.port&&T.actEnd>1020&&T.actEnd>T0.actEnd)}
/* meilleure place d'une étape dans un jour, sans créer d'étape fermée ; null si impossible */
function hoBest(s,d,strict,on){const p=byId(s.id);if(hoShut(p,d))return null;const dow=dowOf(d),rest=(on||d.steps).filter(y=>y.id!==s.id),T0=hoT(d,rest),b0=hoIss(T0,dow).length;let best=null;
  for(let k=rest.length;k>=0;k--){const st=rest.slice(0,k).concat([s],rest.slice(k)),T=hoT(d,st);if(hoIss(T,dow).length>b0)continue;
    if(T.L.some(y=>y.s.mom&&pgMom(y.st)[0]!==y.s.mom))continue;if(strict&&!hoFine(T,T0))continue;
    const x=T.L.find(y=>y.s===s),sc=T.road-T0.road+(T.end-T0.end)/4+60*T.L.filter(y=>y.cut).length+3*vlSev(T);if(!best||sc<best.sc-.5)best={sc,steps:st,T,x,d}}
  return best}
const hoMax=()=>({calme:2,equilibre:3,intense:5}[RY()]||3);
const hoActs=d=>d.steps.filter(s=>{const p=byId(s.id);return p&&!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche'}).length;
/* jours possibles pour un lieu */
function hoDays(p,not){const t=todayId(),k0=t?plan.days.findIndex(d=>d.id===t):0;
  return plan.days.filter((d,k)=>d!==not&&k>=k0&&!['arr','rest','last'].includes(kindOf(k))&&isleOk(p.id,d)&&!needLodge(p.id,d)&&!(baseOf(d)&&isleZ(p)!==(DEFL[zoneLL(baseOf(d).lat,baseOf(d).lon)]?zoneLL(baseOf(d).lat,baseOf(d).lon):'G')&&DEFL[zoneLL(baseOf(d).lat,baseOf(d).lon)])&&!hoShut(p,d)&&!(hubOf(d)&&p.lat&&zone(p)===hubOf(d).z&&tmin(hubOf(d),p)>90))}
/* autre jour ouvert : le moins de route en plus, puis le plus proche dans le séjour */
function hoFind(s,from,plus=0,strict=true){const p=byId(s.id),i=from?dIdx(from):0;let best=null;const act=!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche';
  for(const d of hoDays(p,from)){if(act&&hoActs(d)>=hoMax()+plus)continue;if(p.cat==='resto'&&d.steps.some(y=>byId(y.id)?.cat==='resto'))continue;const r=hoBest({...s},d,strict);if(!r)continue;const sc=r.sc+Math.abs(dIdx(d)-i)*4;if(!best||sc<best.rk)best={...r,rk:sc}}
  return best}

/* ---------- corriger les étapes fermées (date d'arrivée indiquée ou changée, programme type) ---------- */
const hoWhen=(d,x)=>`${dayLabel(d).toLowerCase()}${plan.date?' ('+JN[dowOf(d)]+')':''} à ${hm(x.st)}`;
function hoSub(s,d){const p=byId(s.id),inP=new Set(plan.days.flatMap(x=>x.steps.map(y=>y.id))),g=grpOf(p.cat),rest=d.steps.filter(y=>y!==s),cl=[...rest.map(y=>byId(y.id)).filter(q=>q&&q.lat),p];
  const L=P.filter(q=>q.lat&&!inP.has(q.id)&&!q.na&&!isDone(q.id)&&!hideReason(q)&&zone(q)===zone(p)&&grpOf(q.cat)===g&&(q.cat==='resto')===(p.cat==='resto')&&EVE(q)===EVE(p)&&!hoUnk(q)&&!hoShut(q,d)).map(q=>[q,Math.min(...cl.map(c=>tmin(c,q)))]).filter(x=>x[1]<=40).sort((a,b)=>match(b[0])-b[1]-match(a[0])+a[1]);
  for(const [q] of L.slice(0,12)){const r=hoBest({id:q.id,d:null},d,true,rest);if(r)return [q,r]}return null}
function hoFixDay(d,out,move=true){d.steps=hoOrder(d);
  hoIss(timeline(d),dowOf(d)).filter(x=>!vlHi(x)).forEach(x=>{const s=x.s,p=x.p,why=hourIssue(x,dowOf(d));
    if(move){const r=hoFind(s,d);if(r){d.steps=d.steps.filter(y=>y!==s);r.d.steps=r.steps;out.push([p,`passe au ${hoWhen(r.d,r.x)}`]);return}
      /* tous les jours ouverts sont pleins : échange avec une étape proposée par l'application */
      for(const o of hoDays(p,d).sort((a,b)=>Math.abs(dIdx(a)-dIdx(d))-Math.abs(dIdx(b)-dIdx(d))))for(const y of o.steps.filter(y=>!y.lock&&!y.mom&&!isDone(y.id)&&byId(y.id)&&EVE(byId(y.id))===EVE(p)&&isleOk(y.id,d))){
        const a=hoBest({...s},o,true,o.steps.filter(z=>z!==y)),b=a&&hoBest({...y},d,true,d.steps.filter(z=>z!==s));
        if(a&&b){o.steps=a.steps;d.steps=b.steps;out.push([p,`passe au ${hoWhen(o,a.x)}, en échange de ${byId(y.id).nom}`]);return}}}
    if(s.lock||s.mom){out.push([p,`reste au ${dayLabel(d).toLowerCase()} (ton choix) : ${why.charAt(0).toLowerCase()+why.slice(1)}`]);return}
    const q=hoSub(s,d);if(q){d.steps=q[1].steps;out.push([p,`laisse la place à ${q[0].nom}`])}else{d.steps=d.steps.filter(y=>y!==s);out.push([p,'sort du programme : aucun jour d\'ouverture ne convient dans ton programme'])}});
  return out}
function hoFixAll(){const t=todayId(),k0=t?dIdx(plan.days.find(d=>d.id===t)):0,out=[];plan.days.slice(k0).forEach(d=>{if(d.steps.length&&hoIss(timeline(d),dowOf(d)).some(x=>!vlHi(x)))hoFixDay(d,out)});return out}
{const _sd=setDate;setDate=function(v){const same=(v||null)===(plan.date||null),fresh=plan.sig===sigNow();_sd(v);if(fresh){plan.sig=sigNow();savePlan();renderDay()} /* seules les étapes fermées sont corrigées : pas de rappel « Recalculer » */if(!v||same||!profDone())return;
  const old=JSON.stringify(plan),out=hoFixAll();if(!out.length)return;
  if(JSON.stringify(plan)!==old)undoPlan=old;savePlan();
  remember(`Horaires vérifiés pour ton arrivée le ${new Date(v+'T12:00:00').toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}).replace(' 1 ',' 1er ')}. ${out.map(([p,m])=>p.nom+' '+m).join(' · ')}.`);
  renderDay();renderFav();setTimeout(()=>toast(`${out.length} étape${out.length>1?'s':''} revue${out.length>1?'s':''} selon les jours d'ouverture : détail dans Programme`),60)}}

/* ---------- ajout ou déplacement à la main : prévenir et proposer mieux ---------- */
function hoAsk(p,why,alt,yes,force,no){const sh=$('sheet');
  sh.innerHTML=`<div class="body"><div class="dh"><h2>${/^Plage/.test(why)?'Trop tard pour la plage':'Fermé à ce moment-là'}</h2></div><p><b>${esc(p.nom)}</b></p><ul class="mompb"><li>${esc(why)}.</li></ul>
   ${alt?`<p>Je te propose le <b>${esc(hoWhen(alt.d,alt.x))}</b>, pendant les horaires d'ouverture trouvés.</p>`:`<p>Je n'ai pas trouvé de créneau ouvert qui convienne dans ton séjour.</p>`}
   <div class="row" style="margin-top:12px">${alt?`<button class="btn go" id="hoalt">Mettre au ${esc(hoWhen(alt.d,alt.x))}</button>`:''}<button class="btn" id="hoyes"${/^Plage/.test(why)?' hidden':''}>${esc(yes)}</button><button class="btn" id="hono">Annuler</button></div></div>`;
  $('hono').onclick=()=>{sh.close();if(no)no()};$('hoyes').onclick=()=>{force();sh.close()};
  if(alt)$('hoalt').onclick=()=>{alt.go();sh.close()};if(!sh.open)sh.showModal()}
const hoEnd=msg=>{savePlan();renderDay();renderFav();toast(msg)};
/* s : étape · d : jour voulu · from : jour d'origine si déplacement */
function hoPut(s,d,from){const p=byId(s.id),off=()=>{if(from){from.steps=from.steps.filter(y=>y.id!==s.id);from.mod=true;momClean(from)}},
    to=(o,st)=>{off();o.steps=st;o.mod=true},vb=from?'Déplacé vers le ':'';
  const say=(o,x)=>from?`Déplacé vers le ${dayLabel(o).toLowerCase()}${x?', à '+hm(x.st):''}`:`${p.nom} ajouté au ${dayLabel(o)}${x?', à '+hm(x.st):''}`;
  const st=d.steps.concat([s]),T=hoT(d,st),x=T.L.find(y=>y.s===s),dow=dowOf(d),T0=timeline(d),why=x&&!vlHi(x)&&hourIssue(x,dow);
  if(!why&&x&&x.cut){const r=hoBest(s,d),ok=r&&!r.T.L.some(y=>y.cut)&&hoFine(r.T,T0);to(d,ok?r.steps:st);hoEnd(ok?say(d,r.x):`${p.nom} : écourtée pour finir à 18h00 (${dur(x.du)} sur place)`);return}
  if(!why){to(d,st);hoEnd(say(d));return}
  const r=hoBest(s,d);if(r&&hoFine(r.T,T0)){to(d,r.steps);hoEnd(say(d,r.x)+' (heures d\'ouverture)');return}
  const f=hoFind(s,d)||hoFind(s,d,1)||hoFind(s,d,9,false),alt=f&&(!from||f.d!==from||f.d.steps.length>1)?f:null;
  if(alt)alt.go=()=>{to(alt.d,alt.steps);day=alt.d.id;hoEnd(say(alt.d,alt.x))};
  hoAsk(p,why,alt,from?'Déplacer quand même':'Ajouter quand même',()=>{to(d,st);hoEnd(say(d))},from?()=>renderDay():null);return 'ask'}
/* flèches : l'échange ferme-t-il une étape ? */
function hoSwapCheck(d,old,p){const dow=dowOf(d),was=new Set(hoIss(hoT(d,old),dow).map(x=>x.p.id)),bad=hoIss(timeline(d),dow).filter(x=>!was.has(x.p.id)&&!vlHi(x));if(!bad.length)return false;
  const x=bad[0],nw=d.steps,back=()=>{d.steps=old;renderDay()};d.steps=old;
  hoAsk(x.p,bad.map(b=>(b===x?'':b.p.nom+' : ')+hourIssue(b,dow)).join('. '),null,'Garder ce nouvel ordre',()=>{d.steps=nw;d.mod=true;hoEnd('Ordre modifié')},back);
  const q=$('sheet').querySelector('.mompb+p');if(q)q.textContent='Avec ce nouvel ordre, l\'étape tombe en dehors des horaires d\'ouverture.';return true}

