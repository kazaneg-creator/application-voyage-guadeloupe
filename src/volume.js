/* ---------- journées réalistes (demande de l'utilisateur, 26/12/2026) ----------
   Temps sur place + route : 7 h (calme), 9 h (équilibré), 12 h (intense). Activités de jour : retour au logement à 20h00 au plus tard.
   Soirées (dîner, plage nocturne, sortie du soir) : retour avant minuit. Une seule grande activité dans la journée n'est pas limitée en volume.
   VLX = minutes de dépassement ; 0 = journée possible. */
const VLJ=1200,VLN=1440,vlMax=()=>({calme:420,equilibre:540,intense:720}[RY()]||540);
const vlEve=x=>late(x.p)||(x.p.cat==='soiree'&&EVE(x.p))||(x.p.cat==='resto'&&x.st>=1080);
const vlVol=T=>T.visit+T.drive;
const vlEnd=T=>T.He&&T.He.virt?T.actEnd:T.end;
function vlDay(T){const k=T.L.map(x=>!vlEve(x)).lastIndexOf(true);return k<0?0:k===T.L.length-1?vlEnd(T):T.L[k].en}
function vlSev(T){if(!T.L.length||T.L.every(x=>isDone(x.p.id)))return 0;return (T.L.length>1?Math.max(0,vlVol(T)-vlMax()):0)+Math.max(0,vlDay(T)-VLJ)+Math.max(0,vlEnd(T)-VLN)}
function vlWhy(T){const o=[],v=vlVol(T),e=vlEnd(T),j=vlDay(T);if(T.L.length>1&&v>vlMax())o.push(`${dur(v)} sur place et sur la route, pour ${dur(vlMax())} maximum à ton rythme`);
  if(e>VLN)o.push('fin après minuit');else if(j>VLJ)o.push(`${j===e?'retour':'fin des activités de jour'} vers ${hm(j)}, au lieu de 20h00 au plus tard`);return o}
const vlPast=d=>{const t=todayId();return !!t&&dIdx(d)<dIdx(plan.days.find(x=>x.id===t))};
/* étape de jour trop tardive : même traitement que les horaires d'ouverture (signalée, réordonnée, jamais proposée) */
{const _hi=hourIssue;hourIssue=function(x,dow){const r=_hi(x,dow);if(r||x.en==null)return r;return x.en>VLN?'Finit après minuit':x.en>VLJ&&!vlEve(x)?'Activité de jour : fin à 20h00 au plus tard':''}}
const vlHi=x=>/minuit$|20h00 au plus tard/.test(hourIssue(x,null)||'');
function vlBox(d){if(vlPast(d))return '';const T=timeline(d);return vlSev(T)?`<div class="vlbox" role="status"><b>Journée trop longue</b><p>${vlWhy(T).map(esc).join(' · ').replace(/^./,c=>c.toUpperCase())}.</p><button type="button" class="btn go" id="vlgo">Alléger ma journée</button></div>`:''}
/* choisir ce qu'on enlève. o : d jour · steps · on(fn,steps) simulation · nw id ajouté · alt {t,go} autre jour · ok(steps) · no() · back texte */
function vlSheet(o){const sh=$('sheet'),off=new Set(),fit=st=>o.on(d=>vlSev(timeline(d))?hoOrder(d):d.steps,st),run=st=>o.on(d=>timeline(d),st),all=o.steps,V0=vlVol(run(all));
  const draw=()=>{const st=fit(all.filter(s=>!off.has(s.id))),T=run(st),ok=!vlSev(T),v=vlVol(T),m=vlMax(),big=T.L.length===1&&v>m;
    const y=sh.querySelector('.vll')?.scrollTop||0;
    sh.innerHTML=`<div class="vls"><div class="vlh"><h2 id="sname">${ok?'Ta journée tient':'Trop pour une journée'}</h2><p>${ok?'Tu peux la garder ainsi.':'Décoche ce que tu enlèves pour revenir à une journée réaliste.'}</p>
      <div class="vlg${ok?' ok':''}" role="status"><div><b>${dur(v)}</b><span>${big?'une seule grande activité':'sur '+dur(m)+' maximum'}</span></div><i><u style="width:${Math.min(100,v/m*100)}%"></u></i>${ok?`<small>${T.L.length?'Retour vers '+hm(vlEnd(T)):'Journée libre'}</small>`:`<small>${vlWhy(T).slice(T.L.length>1&&v>m?1:0).map(esc).join(' · ').replace(/^./,c=>c.toUpperCase())||'Encore '+dur(Math.max(5,v-m))+' à enlever'}</small>`}</div></div>
     <div class="vll">${all.map(s=>{const p=byId(s.id);if(!p)return '';const x=off.has(s.id),dn=isDone(s.id),r=run(all.filter(z=>z!==s)),g=V0-vlVol(r),un=!x&&!off.size&&!vlSev(run(fit(all.filter(z=>z!==s))));
       return `<label class="vlr${x?' off':''}"><input type="checkbox" data-vl="${s.id}" ${x?'':'checked'} ${dn?'disabled':''}><span class="vlim" style="background-image:url(${cImg(p)})"></span><span class="cztx"><b>${esc(p.nom)}</b><small>${dn?'Déjà fait':g>0?'Libère '+dur(g):dur(durMin(p.duree))}</small>${s.id===o.nw?'<span class="cztg"><i>Nouveau</i></span>':''}${un?'<span class="cztg"><i class="yes">Suffit à elle seule</i></span>':''}</span><span class="czp${x?'':' ok'}" aria-hidden="true">${pgi(x?'plus':'check')}</span></label>`}).join('')}</div>
     <div class="czb">${o.alt&&!ok?`<button type="button" class="czno vlalt" id="vlalt">${esc(o.alt.t)}</button>`:''}<div class="czbt"><button type="button" class="czno" id="vlno">${esc(o.back)}</button><button type="button" class="czgo" id="vlok" ${ok?'':'disabled'}>Garder cette journée</button></div></div></div>`;
    sh.querySelector('.vll').scrollTop=y;
    sh.querySelectorAll('[data-vl]').forEach(c=>c.onchange=()=>{const id=+c.dataset.vl;c.checked?off.delete(id):off.add(id);draw();sh.querySelector(`[data-vl="${id}"]`).focus({preventScroll:true})});
    const end=f=>()=>{sh.oncancel=null;f()};
    $('vlno').onclick=end(o.no);$('vlok').onclick=end(()=>o.ok(st,all.filter(s=>off.has(s.id))));if(o.alt&&!ok)$('vlalt').onclick=end(o.alt.go)};
  sh.oncancel=e=>{e.preventDefault();sh.oncancel=null;o.no()};draw();if(!sh.open)sh.showModal();sh.scrollTop=0}
const vlOn=d=>(fn,st)=>{const k=d.steps;d.steps=st;try{return fn(d)}finally{d.steps=k}};
const vlNoms=L=>L.map(s=>byId(s.id).nom).join(', ');
const vlOut=(d,L,old)=>{if(L.length){undoPlan=old;remember(`${dayLabel(d)} allégé : ${vlNoms(L)} ${L.length>1?'retirées':'retirée'}.`.replace(/ (retirées?)\.$/,L.length>1?' ne sont plus prévus.':' n\'est plus prévu.'))}};
function vlLight(d){const old=JSON.stringify(plan),sh=$('sheet');vlSheet({d,steps:d.steps,on:vlOn(d),back:'Plus tard',no:()=>sh.close(),ok:(st,L)=>{d.steps=st;d.mod=true;momClean(d);savePlan();vlOut(d,L,old);sh.close();renderDay();renderFav()}})}
/* garde-fou : un changement fait à la main qui rend la journée trop longue ouvre ce choix, quel que soit l'écran */
let vlP=plan,vlJ='',vlS={},vlT=0;
const vlSig=d=>JSON.stringify([d.steps.map(s=>[s.id,s.d,s.mom]),d.start]),vlBs=d=>JSON.stringify([d.base||null,d.exc||null]);
function vlSnap(){vlP=plan;vlJ=JSON.stringify(plan);vlS={};plan.days.forEach(d=>vlS[d.id]={g:vlSig(d),b:vlBs(d),v:vlSev(timeline(d)),i:d.steps.map(s=>s.id)})}
function vlCheck(){vlT=0;if(plan!==vlP)return vlSnap();
  const d=plan.days.find(d=>{const o=vlS[d.id];return o&&d.mod&&!vlPast(d)&&o.g!==vlSig(d)&&o.b===vlBs(d)&&vlSev(timeline(d))>o.v+4});if(!d)return vlSnap();
  const old=vlJ,o=vlS[d.id],nw=d.steps.find(s=>!o.i.includes(s.id)),sh=$('sheet');vlSnap();
  const back=()=>{plan=JSON.parse(old);undoPlan=null;undoMsg='';savePlan();sh.close();renderDay();renderFav();toast('Rien n\'a changé : ta journée reste comme avant')};
  let alt=null;if(nw){const was=JSON.parse(old).days.find(x=>x.id!==d.id&&x.steps.some(s=>s.id===nw.id)),r=was?null:hoFind(nw,d)||hoFind(nw,d,1);if(r&&r.d!==d)alt={t:`Mettre ${byId(nw.id).nom} au ${hoWhen(r.d,r.x)}`,go:()=>{d.steps=d.steps.filter(s=>s.id!==nw.id);r.d.steps=r.steps;r.d.mod=true;day=r.d.id;savePlan();undoPlan=old;remember(`${byId(nw.id).nom} ajouté au ${hoWhen(r.d,r.x)}.`);sh.close();renderDay();renderFav()}}}
  vlSheet({d,steps:d.steps,nw:nw&&nw.id,on:vlOn(d),alt,back:'Annuler l\'ajout'.replace('l\'ajout',nw?'l\'ajout':'le changement'),no:back,ok:(st,L)=>{d.steps=st;d.mod=true;momClean(d);savePlan();vlOut(d,L,old);sh.close();renderDay();renderFav()}})}
setTimeout(vlSnap,0);
/* journée calculée par l'application (jamais une journée modifiée à la main) : retire l'étape la moins utile tant que c'est trop long */
function vlTrim(d){for(let n=0;n<6;n++){d.steps=hoOrder(d);if(!vlSev(timeline(d)))return;let b=null;
    d.steps.filter(s=>!s.lock&&!s.mom&&!isDone(s.id)).forEach(s=>{const st=d.steps.filter(x=>x!==s),v=vlSev(hoT(d,st)),k=(v?1e5+v*100:0)+(dzR(byId(s.id))?500:0)+match(byId(s.id))+durMin(byId(s.id).duree)/10;if(!b||k<b[0])b=[k,st]});
    if(!b)return;d.steps=b[1]}}
{const _s=savePlan;savePlan=function(){plan.days.forEach(d=>{if(!d.mod&&!d.compo&&d.steps.length&&!vlPast(d)&&(plan!==vlP||!vlS[d.id]||vlS[d.id].g!==vlSig(d))&&vlJ)vlTrim(d)});_s();if(!vlT)vlT=setTimeout(vlCheck,0)}}
