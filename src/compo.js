/* ---------- composer sa journée (demande de l'utilisateur, 26/12/2026) ----------
   Une liste d'idées avec photos : on coche ce qu'on garde, on touche « + » pour ajouter. Rien ne change dans le programme avant « Voir ma journée ».
   Brouillon CP : d jour · steps étapes choisies · orig étapes du départ · mv {id: jour d'origine} · f filtre · g thème · q recherche · near lieux proches · prop propositions à valider */
let CP=null;
const CPMAX=180; /* route de la journée signalée au-delà de 3 h (choix de l'utilisateur) */
const cpExc=(d,st)=>!d.exc||(d.exc==='M'&&!d.base)?d.exc:st.some(s=>{const p=byId(s.id);return d.exc==='PT'?isPT(p):zone(p)===d.exc})?d.exc:undefined;
/* calcule avec le brouillon posé sur le vrai jour, puis remet le jour comme avant */
function cpOn(fn,st=CP.steps){const d=CP.d,o={steps:d.steps,exc:d.exc,start:d.start};d.exc=cpExc(d,st);if(o.exc&&!d.exc&&/^07/.test(d.start||''))d.start=START();d.steps=st;
  try{return fn(d)}finally{d.steps=o.steps;d.start=o.start;if(o.exc)d.exc=o.exc;else delete d.exc}}
const cpHome=()=>cpOn(d=>homeFor(d)||hubOf(d));
const cpRef=()=>lxAround==='me'&&lxGeo?lxRefPt():cpHome();
const cpMin=(a,p)=>a&&a.lat&&p.lat?(zone(a)===zone(p)?tmin(a,p):legPort(a,p).min):null;
/* ordre : garde celui de l'utilisateur et insère au mieux ; journée refaite de zéro : ordre conseillé */
function cpPlace(st,s){return cpOn(d=>{const all=st.concat([s]);
  if(st.some(x=>CP.orig.has(x.id))){const r=hoBest(s,d,false,st);if(r)return r.steps;d.steps=all;return hoOrder(d)}
  const H=homeFor(d)||hubOf(d);d.steps=momOrder(orderFrom(H,all.map(x=>x.id)).map(id=>all.find(x=>x.id===id)),d.start||'08:30',H,H);return hoOrder(d)},st)}
/* étape qui allonge le plus la route */
function cpWorst(run,st,drive){let b=null;if(st.length<2)return null;st.forEach(s=>{const v=drive-run(st.filter(x=>x!==s)).drive;if(!b||v>b[1])b=[byId(s.id),v]});return b&&b[1]>=20?b:null}
function cpFar(T,d){if(T.drive<=CPMAX)return '';const w=cpWorst(st=>hoT(d,st),d.steps,T.drive);return `Trajets longs : ${dur(T.drive)} de route dans la journée.${w?` ${w[0].nom} ajoute ${dur(w[1])}.`:''}`}
/* idées classées : profil, favoris, coups de cœur, distance aux lieux déjà choisis (sinon au logement ou à ta position), fermés en dernier */
function cpList(){const ref=cpRef(),sel=CP.steps.map(s=>byId(s.id)).filter(p=>p&&p.lat),ids=new Set(CP.steps.map(s=>s.id)),where={},cats={};plan.days.forEach(x=>{if(x!==CP.d)x.steps.forEach(s=>where[s.id]=x)});sel.forEach(p=>cats[p.cat]=(cats[p.cat]||0)+1);
  const q=nrm(CP.q.trim());
  return cpOn(d=>P.filter(p=>p.lat&&!p.na&&!ids.has(p.id)&&!isDone(p.id)&&!hideReason(p)&&isleOk(p.id,d)&&(CP.orig.has(p.id)||!needLodge(p.id,d))
    &&(!q||nrm(p.nom+' '+p.lieu+' '+CATS[p.cat][0]).includes(q))&&(!CP.g||grpOf(p.cat)===CP.g)&&(CP.f==='fav'?fav.has(p.id):CP.f==='marc'?p.note===5:CP.f==='prevu'?where[p.id]:true))
   .map(p=>{const t0=cpMin(ref,p),ts=sel.length?Math.min(...sel.map(a=>cpMin(a,p)??999)):null,t=ts!=null&&(t0==null||ts<=t0)?ts:t0,cl=hoShut(p,d),k=ts??t0??0;
     return {p,t,sel:t===ts&&ts!=null,cl,w:where[p.id],v:(cl?-1e4:0)+match(p)-k-Math.max(0,k-40)+(fav.has(p.id)&&k<=35?30:0)+(p.note===5?10:0)-12*(cats[p.cat]||0)-(where[p.id]?15:0)}})
   .filter(x=>!CP.near||(x.t!=null&&x.t<=20)).sort((a,b)=>b.v-a.v))}
function cpOpen(){const d=curDay();CP={d,steps:d.steps.map(s=>({...s})),orig:new Map(d.steps.map(s=>[s.id,{...s}])),mv:{},f:'toi',g:'',q:'',n:15,near:false,ask:null,prop:null,snap:JSON.stringify(d.steps)};cpShow()}
const cpDirty=()=>CP&&(CP.steps.length!==CP.orig.size||CP.steps.some(s=>!CP.orig.has(s.id)));
function cpShow(){const sh=$('sheet'),d=CP.d;
  sh.innerHTML=`<div class="czo"><div class="czh"><div class="czt"><h2 id="sname">Compose ton ${esc(dayLabel(d).toLowerCase())}</h2><button type="button" class="czx" id="czx" aria-label="Fermer">×</button></div>
   <div class="czr"><div class="czsg" role="radiogroup" aria-label="Idées autour de"><button type="button" role="radio" data-czr="home">Du logement</button><button type="button" role="radio" data-czr="me">De ma position</button></div><button type="button" class="czs" id="czs" aria-label="Rechercher un lieu" aria-expanded="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.500 4.500"/></svg></button></div>
   <input type="search" id="czq" placeholder="Rechercher un lieu, une commune…" aria-label="Rechercher un lieu" hidden>
   <div class="czc" id="czf"></div><div class="czc" id="czg"></div></div>
   <div class="czl" id="czl"><div id="czd"></div><div id="czi"></div></div><div class="czb" id="czb"></div></div>`;
  $('czx').onclick=()=>cpQuit();$('czs').onclick=()=>{const q=$('czq'),o=q.hidden;q.hidden=!o;$('czs').setAttribute('aria-expanded',o);if(o)q.focus();else if(CP.q){CP.q=q.value='';cpDraw()}};
  $('czq').value=CP.q;if(CP.q)$('czq').hidden=false;$('czq').oninput=e=>{CP.q=e.target.value;CP.n=15;cpDraw()};
  sh.querySelectorAll('[data-czr]').forEach(b=>b.onclick=()=>cpAround(b.dataset.czr));
  sh.oncancel=e=>{if(CP&&sh.querySelector('.czo')&&cpDirty()){e.preventDefault();cpQuit()}};
  cpDraw();if(!sh.open)sh.showModal();sh.scrollTop=0}
function cpAround(v){const go=x=>{lxAround=x;sessionStorage.setItem('gwada.lxaround',x);if(CP&&$('czi'))cpDraw()};if(v==='home'||lxGeo)return go(v);
  const fail=m=>{toast(m+' Je reste autour du logement.');go('home')};if(!navigator.geolocation||!window.isSecureContext)return fail('Localisation indisponible ici.');
  toast('Recherche de ta position…');navigator.geolocation.getCurrentPosition(g=>{const a=g.coords.latitude,b=g.coords.longitude;if(!(a>15.8&&a<16.56&&b>-61.9&&b<-60.95))return fail('Tu n\'es pas en Guadeloupe.');
    lxGeo={lat:+a.toFixed(5),lon:+b.toFixed(5)};sessionStorage.setItem('gwada.lxgeo',JSON.stringify(lxGeo));go('me')},e=>fail(e.code===1?'Localisation refusée.':'Position introuvable.'),{enableHighAccuracy:true,timeout:15000,maximumAge:120000})}
function cpDraw(){if(!CP)return;const me=lxAround==='me'&&!!lxGeo,ref=cpRef(),T=cpOn(d=>timeline(d)),dow=dowOf(CP.d);
  document.querySelectorAll('[data-czr]').forEach(b=>b.setAttribute('aria-checked',(b.dataset.czr==='me')===me));
  $('czf').innerHTML=[['toi','Pour toi'],['fav','♥ Favoris'],['marc','★ Marc'],['prevu','Déjà prévus']].map(([k,l])=>`<button type="button" class="czk" data-f="${k}" aria-pressed="${CP.f===k}">${l}</button>`).join('');
  $('czg').innerHTML=[['mer','Plages'],['rando','Randos'],['gout','Saveurs'],['cult','Culture']].map(([k,l])=>`<button type="button" class="czk th" data-g="${k}" style="--c:${CG[k][1]}" aria-pressed="${CP.g===k}">${picon(k)}${l}</button>`).join('');
  /* journée en cours */
  const lost=[...CP.orig.keys()].filter(id=>!CP.steps.some(s=>s.id===id)).length;
  $('czd').innerHTML=T.L.length||lost?`<div class="czdh"><h3>Ta journée</h3>${T.L.some(x=>!isDone(x.p.id))?'<button type="button" class="pglink" id="cznone">Tout décocher</button>':''}${lost?`<button type="button" class="pglink" id="czback">Remettre ${lost>1?'les '+lost+' retirées':'la retirée'}</button>`:''}</div>${T.L.map(x=>{const p=x.p,dn=isDone(p.id),hi=hourIssue(x,dow);return `<div class="czs1${CP.prop&&CP.prop.has(p.id)?' new':''}"><span class="czh1">${hm(x.st%1440)}</span><button type="button" class="czim" data-see="${p.id}" style="background-image:url(${cImg(p)})" aria-label="Voir la fiche : ${esc(p.nom)}"></button><span class="cztx"><b>${esc(p.nom)}</b>${hi?`<small class="czal">${esc(hi.replace(/ selon les horaires trouvés/,''))}</small>`:x.cut?`<small>Écourtée : ${dur(x.du)}, fin à 18h00</small>`:CP.mv[p.id]?`<small>Vient du ${esc(dayLabel(CP.mv[p.id]).toLowerCase())}</small>`:''}</span><button type="button" class="czp ok" data-off="${p.id}" ${dn?'disabled':''} aria-label="${dn?'Déjà fait : ':'Retirer '}${esc(p.nom)}">${pgi('check')}</button></div>`}).join('')||'<p class="cze">Rien pour l\'instant. Touche + sur une idée.</p>'}`:'';
  /* idées */
  const L=cpList(),S=L.slice(0,CP.n),ho=!me&&!ref,vc=!me&&ref&&!cpOn(d=>homeFor(d));
  $('czi').innerHTML=`<div class="czdh"><h3>${CP.near?'À moins de 20 min':T.L.length?'Autour de tes choix':me?'Autour de ta position':'Idées pour cette journée'}</h3>${CP.near?'<button type="button" class="pglink" id="cznear0">Tout revoir</button>':''}</div>${ho||vc?`<p class="cze">Indique ton logement pour des temps de route justes. <button type="button" class="pglink" id="czlog">Où dors-tu ?</button></p>`:''}
   ${S.map(x=>{const p=x.p,t=x.t==null?'':x.t<=5?'À côté':dur(x.t);return `<div class="czw${x.cl?' shut':''}"><button type="button" class="czim" data-see="${p.id}" style="background-image:url(${cImg(p)})" aria-label="Voir la fiche : ${esc(p.nom)}"></button><span class="cztx"><b>${esc(p.nom)}</b><small>${t?t+(x.sel?' de tes choix':me?' de ta position':vc?' du secteur du jour':' du logement')+' · ':''}<span class="cznw">${dur(durMin(p.duree))}</span></small><small>${fav.has(p.id)?'<i class="hf">♥</i> ':''}${p.note===5?'<i class="hm">★</i> Marc · ':''}${match(p)} % pour toi</small>${x.w||x.cl?`<span class="cztg">${x.w?`<i>Prévu ${esc(dayLabel(x.w).toLowerCase())}</i>`:''}${x.cl?`<i class="no">${esc(x.cl.replace(/ selon les horaires trouvés/,''))}</i>`:''}</span>`:''}</span><button type="button" class="czp" data-on="${p.id}" aria-label="Ajouter ${esc(p.nom)}">${pgi('plus')}</button></div>`}).join('')||`<p class="cze">${CP.f==='fav'&&!CP.g&&!CP.q?'Pas de favori disponible ce jour-là. Touche le cœur d\'une fiche pour en ajouter.':'Aucun lieu ne correspond. Enlève un filtre.'}</p>`}
   ${L.length>CP.n?`<button type="button" class="btn czmore" id="czmore">Voir plus d'idées (${L.length-CP.n})</button>`:''}`;
  /* pied : bilan, question ou alerte, boutons */
  const far=T.drive>CPMAX,hv=vlSev(T),V=vlVol(T),VM=vlMax(),w=far?cpWorst(st=>cpOn(d=>timeline(d),st),CP.steps,T.drive):null,A=CP.ask;
  $('czb').innerHTML=A?`<div class="czq" role="alertdialog" aria-label="Confirmation"><p>${A.t}</p><div><button type="button" class="czgo" id="czyes">${A.y}</button><button type="button" class="czno" id="cznon">${A.n}</button></div></div>`
   :`${far?`<div class="czwn" role="status"><b>Trajets longs : ${dur(T.drive)} de route.</b>${w?` ${esc(w[0].nom)} ajoute ${dur(w[1])}.`:''}${CP.near?'':' <button type="button" id="cznear">Voir des lieux plus proches</button>'}</div>`:''}
   <button type="button" class="czsum" id="czsum" aria-label="Voir ta journée en haut de la liste"><span>${T.L.length?`${T.L.length>1||V<=VM?`${dur(V)} sur ${dur(VM)}`:`${dur(V)}, une seule activité`}`:'Journée vide'}</span><span>${T.L.length?`${dur(T.drive)} de route${T.boat?' + bateau':''} · fin ${hm(T.end)}`:''}</span></button><i class="czvol${hv?' no':''}"><u style="width:${Math.min(100,V/VM*100)}%"></u></i>
   <div class="czbt"><button type="button" class="czno" id="czfill">Complète pour moi</button><button type="button" class="czgo" id="czok">${hv?'Alléger ma journée':T.L.length?'Voir ma journée':'Laisser libre'}</button></div>`;
  cpBind()}
function cpBind(){const all=(s,f)=>$('sheet').querySelectorAll(s).forEach(f),on=(id,f)=>{const b=$(id);if(b)b.onclick=f};
  all('[data-f]',b=>b.onclick=()=>{CP.f=b.dataset.f;CP.n=15;cpDraw();cpTop()});all('[data-g]',b=>b.onclick=()=>{CP.g=CP.g===b.dataset.g?'':b.dataset.g;CP.n=15;cpDraw();cpTop()});
  all('[data-on]',b=>b.onclick=()=>cpAdd(+b.dataset.on));all('[data-off]',b=>b.onclick=()=>cpOff(+b.dataset.off));all('[data-see]',b=>b.onclick=()=>cpSee(+b.dataset.see));
  on('cznone',()=>{CP.steps=CP.steps.filter(s=>isDone(s.id));CP.mv={};CP.near=false;cpDraw();$('czl').scrollTop=0});
  on('czback',()=>{[...CP.orig.values()].filter(s=>!CP.steps.some(x=>x.id===s.id)).forEach(s=>{if(cpOn(d=>isleOk(s.id,d)))CP.steps=CP.steps.length?cpPlace(CP.steps,{...s}):[{...s}]});if(!CP.steps.some(s=>!CP.orig.has(s.id)))CP.steps=[...CP.orig.values()].map(s=>({...s}));cpDraw()});
  on('czmore',()=>{CP.n+=15;cpDraw()});on('cznear',()=>{CP.near=true;CP.n=15;cpDraw();cpTop(1)});on('cznear0',()=>{CP.near=false;cpDraw()});
  on('czsum',()=>$('czl').scrollTo({top:0,behavior:'smooth'}));on('czlog',()=>cpLeave(()=>baseSheet(dIdx(CP.d))));
  on('czyes',()=>{const f=CP.ask.f;CP.ask=null;f()});on('cznon',()=>{const f=CP.ask.g;CP.ask=null;if(f)f();else cpDraw()});
  on('czfill',cpFill);on('czok',cpOk)}
/* remonte au début des idées si on est plus bas (elles viennent d'être reclassées) */
function cpTop(force){const l=$('czl'),y=$('czi').offsetTop-l.offsetTop;if(force||l.scrollTop>y)l.scrollTop=y}
function cpAsk(t,y,n,f,g){CP.ask={t,y,n,f,g};cpDraw();$('czyes').focus({preventScroll:true})}
function cpAdd(id,ok){const p=byId(id),d=CP.d,w=plan.days.find(x=>x!==d&&x.steps.some(s=>s.id===id)),cl=hoShut(p,d);
  if(!ok&&(w||cl))return cpAsk(`<b>${esc(p.nom)}</b>${w?` est déjà prévu au ${esc(dayLabel(w).toLowerCase())}. Le déplacer au ${esc(dayLabel(d).toLowerCase())} ?`:''}${cl?` ${w?'Attention, ce':'Ce'} jour-là : ${esc(cl.charAt(0).toLowerCase()+cl.slice(1))}.${w?'':' L\'ajouter quand même ?'}`:''}`,w?'Déplacer':'Ajouter','Non merci',()=>cpAdd(id,1));
  const o=CP.orig.get(id);const st=cpPlace(CP.steps,o?{...o}:{id,d:null,lock:true}),go=s=>{if(w&&s.some(x=>x.id===id))CP.mv[id]=w;CP.steps=s;cpMv();CP.near=false;CP.q=''};
  if(cpOn(d=>vlSev(timeline(d)),st)){const r=w?null:hoFind({id,d:null,lock:true},d)||hoFind({id,d:null,lock:true},d,1);
    return cpHeavy(st,id,go,r&&{t:`Mettre ${p.nom} au ${hoWhen(r.d,r.x)}`,go:()=>{r.d.steps=r.steps;r.d.mod=true;savePlan();cpShow();toast(`${p.nom} ajouté au ${dayLabel(r.d).toLowerCase()}`)}})}
  go(st);CP.n=15;CP.q='';if($('czq'))$('czq').value='';cpDraw();cpTop()}
/* journée trop longue : choisir quoi enlever (volume.js), puis retour à la liste */
const cpMv=()=>Object.keys(CP.mv).forEach(k=>{if(!CP.steps.some(x=>x.id===+k))delete CP.mv[k]});
function cpHeavy(st,nw,go,alt){vlSheet({d:CP.d,steps:st,nw,on:cpOn,alt,back:nw?'Ne pas l\'ajouter':'Retour',no:cpShow,ok:s=>{go(s);cpShow()}})}
function cpOff(id){CP.steps=CP.steps.filter(s=>s.id!==id);delete CP.mv[id];const y=$('czl').scrollTop;cpDraw();$('czl').scrollTop=y}
/* fiche ouverte depuis la liste : le brouillon revient à la fermeture */
function cpLeave(fn){const sh=$('sheet'),c=CP,y=$('czl').scrollTop,b=JSON.stringify(plan);fn();
  sh.addEventListener('close',()=>setTimeout(()=>{if(sh.open||location.hash!=='#programme'){if(CP===c)CP=null;return}
    const d=plan.days.find(x=>x.id===c.d.id);if(!d)return;CP=c;CP.d=d;if(JSON.stringify(plan)!==b){const cur=new Set(c.steps.map(s=>s.id));d.steps.forEach(s=>{if(!c.orig.has(s.id)){c.orig.set(s.id,{...s});if(!cur.has(s.id))c.steps.push({...s})}});Object.keys(c.mv).forEach(k=>{const w=plan.days.find(x=>x!==d&&x.steps.some(s=>s.id===+k));if(w)c.mv[k]=w;else delete c.mv[k]})}
    cpShow();$('czl').scrollTop=y},0),{once:true})}
function cpSee(id){cpLeave(()=>openSheet(id))}
function cpClose(){const sh=$('sheet');CP=null;sh.oncancel=null;sh.close()}
function cpQuit(){if(!cpDirty())return cpClose();cpAsk('Quitter sans garder tes choix ? Ta journée reste comme avant.','Quitter','Continuer',cpClose)}
/* « Complète pour moi » : mêmes règles que le programme automatique, autour des étapes choisies */
function cpFill(){const d=CP.d,used=new Set(plan.days.filter(x=>x!==d).flatMap(x=>x.steps.map(s=>s.id))),had=new Set(CP.steps.map(s=>s.id)),k=kindOf(dIdx(d));
  if(k==='arr')return toast('Jour d\'arrivée : choisis toi-même, je ne le remplis pas');
  if(!cpHome())return toast('Indique d\'abord ton logement (« Où dors-tu ? »)');
  const sv=JSON.stringify(d),pool=new Set(P.filter(p=>!used.has(p.id)&&!isDone(p.id)&&!CP.orig.has(p.id)&&!p.na).map(p=>p.id));let r=null;
  try{cpOn(x=>{x.steps=CP.steps.map(s=>({...s,lock:true}));fillDay(x,pool,k==='last'?'last':undefined);r=x.steps.map(s=>({...s,lock:true}))})}finally{const o=JSON.parse(sv);Object.keys(d).forEach(q=>{if(!(q in o))delete d[q]});Object.assign(d,o)}
  const add=r.filter(s=>!had.has(s.id));if(!add.length)return toast('Rien à ajouter : ta journée est bien remplie pour ton rythme');
  const old=CP.steps;CP.steps=r;CP.prop=new Set(add.map(s=>s.id));
  cpAsk(`Je te propose <b>${add.map(s=>esc(byId(s.id).nom)).join(', ')}</b>.`,'Garder','Non merci',()=>{CP.prop=null;cpDraw()},()=>{CP.steps=old;CP.prop=null;cpDraw()});$('czl').scrollTop=0}
function cpOk(){const c=CP,d=c.d;if(cpOn(d=>vlSev(timeline(d))))return cpHeavy(c.steps,null,s=>{CP.steps=s;cpMv()});if(!cpDirty()&&JSON.stringify(c.steps)===c.snap)return cpClose();
  const old=JSON.stringify(plan),exc=cpExc(d,c.steps),gaps=[];
  Object.entries(c.mv).forEach(([id,o])=>{if(!c.steps.some(s=>s.id===+id))return;o.steps=o.steps.filter(s=>s.id!==+id);o.mod=true;momClean(o);gaps.push({o,p:byId(+id),k:0})});
  if(d.exc&&!exc){delete d.exc;if(/^07/.test(d.start||''))d.start=START()}delete d.rest;delete d.mgt;
  d.steps=c.steps.map(s=>({...s,lock:true}));momClean(d);d.mod=true;d.auto=false;d.compo=1;savePlan();undoPlan=old;
  const n=d.steps.length;remember(n?`${dayLabel(d)} composé : ${n} activité${n>1?'s':''}.`:`${dayLabel(d)} laissé libre.`);
  cpClose();renderDay();renderFav();const y=$('dcompo').getBoundingClientRect().top+scrollY-80;scrollTo({top:Math.max(0,y)});
  gaps.forEach(g=>g.L=cpGap(g));const G=gaps.filter(g=>g.L.length);if(G.length)cpGapSheet(G)}
/* place libérée un autre jour : jusqu'à 3 idées ouvertes, proches et de même moment */
function cpGap({o,p}){const inP=new Set(plan.days.flatMap(x=>x.steps.map(s=>s.id))),near=o.steps.map(s=>byId(s.id)).filter(q=>q&&q.lat),H=hubOf(o),R=near.length?near:H?[H]:[];if(!R.length)return [];
  const L=P.filter(q=>q.lat&&q.id!==p.id&&!q.na&&!inP.has(q.id)&&!isDone(q.id)&&!hideReason(q)&&!hoUnk(q)&&EVE(q)===EVE(p)&&(q.cat==='resto')===(p.cat==='resto')&&zone(q)===zone(p)&&isleOk(q.id,o)&&!needLodge(q.id,o)&&soloOk(q.id,o)&&!hoShut(q,o)).map(q=>[q,Math.min(...R.map(a=>tmin(a,q)))]).filter(x=>x[1]<=40)
    .sort((a,b)=>match(b[0])-b[1]+(fav.has(b[0].id)?30:0)-match(a[0])+a[1]-(fav.has(a[0].id)?30:0)).slice(0,20),out=[];
  for(const [q,t] of L){const r=hoBest({id:q.id,d:null,lock:true},o,true);if(r)out.push([q,r.x.st,t]);if(out.length>2)break}return out}
function cpGapSheet(G){const sh=$('sheet'),draw=()=>{const A=G.filter(g=>!g.ok);if(!A.length)return sh.close();
   sh.innerHTML=`<div class="body czgp"><div class="dh"><h2 id="sname">${A.length>1?'Des places se libèrent':'Une place se libère'}</h2></div>${A.map((g,i)=>{const [q,st,t]=g.L[g.k%g.L.length];return `<section><p>Au <b>${esc(dayLabel(g.o).toLowerCase())}</b>, à la place de ${esc(g.p.nom)} :</p><div class="czw"><button type="button" class="czim" style="background-image:url(${cImg(q)})" tabindex="-1" aria-hidden="true"></button><span class="cztx"><b>${esc(q.nom)}</b><small>À ${hm(st)} · ${dur(durMin(q.duree))} sur place</small><small>${match(q)} % pour toi</small></span></div><div class="row"><button type="button" class="btn go" data-gy="${G.indexOf(g)}">Ajouter</button>${g.L.length>1?`<button type="button" class="btn" data-gn="${G.indexOf(g)}">Autre idée</button>`:''}<button type="button" class="btn" data-gx="${G.indexOf(g)}">Laisser libre</button></div></section>`}).join('')}</div>`;
   sh.querySelectorAll('[data-gy]').forEach(b=>b.onclick=()=>{const g=G[+b.dataset.gy],q=g.L[g.k%g.L.length][0],r=hoBest({id:q.id,d:null,lock:true},g.o,true);if(r){g.o.steps=r.steps;g.o.mod=true;savePlan();renderDay();toast(`${q.nom} ajouté au ${dayLabel(g.o).toLowerCase()}`)}g.ok=1;G.forEach(h=>{if(!h.ok){h.L=cpGap(h);h.k=0;if(!h.L.length)h.ok=1}});draw()});
   sh.querySelectorAll('[data-gn]').forEach(b=>b.onclick=()=>{G[+b.dataset.gn].k++;draw()});sh.querySelectorAll('[data-gx]').forEach(b=>b.onclick=()=>{G[+b.dataset.gx].ok=1;draw()})};
  draw();if(!sh.open)sh.showModal();sh.scrollTop=0}
picker=()=>cpOpen();
$('dcompo').onclick=()=>cpOpen();
/* un recalcul (logement, profil, durée du séjour) ne touche pas une journée composée à la main */
{const _r=replanFrom;replanFrom=function(i){const K=plan.days.slice(i).filter(d=>d.compo).map(d=>[d,d.steps,d.start,d.exc]);K.forEach(([d])=>d.steps.forEach(s=>s.lock=true));const n=_r(i);
  if(K.length){const kept=new Set(K.flatMap(k=>k[1].map(s=>s.id)));plan.days.forEach(d=>{if(!d.compo)d.steps=d.steps.filter(s=>!kept.has(s.id))});
    K.forEach(([d,st,h,x])=>{d.steps=st;d.start=h;d.mod=true;d.auto=false;delete d.rest;delete d.mgt;if(x)d.exc=x;else delete d.exc});savePlan()}
  return n-K.length}}
{const _r=resetDay;resetDay=function(d){const old=JSON.stringify(plan);if(d.compo){delete d.compo;d.steps.forEach(s=>{delete s.lock})}undoPlan=old;remember(`${dayLabel(d)} recalculé.`);_r(d)}}

/* ---------- « Annuler » : petite barre en bas du Programme, puis dans les outils du jour ---------- */
let pgUT=0,pgUM='',pgUA='';
function pgUndo(){const b=$('pgundo'),d=curDay(),show=undoMsg&&(d.steps.length||d.compo),now=JSON.stringify(plan);
  if(undoMsg&&undoMsg!==pgUM){pgUM=undoMsg;pgUA=now;clearTimeout(pgUT);pgUT=setTimeout(()=>{undoMsg='';$('pgundo').hidden=true;pgUndoT()},Math.max(8000,undoMsg.length*70))}
  if(!undoMsg&&!undoPlan)pgUM='';
  b.hidden=!show;b.innerHTML=show?`<span>${esc(undoMsg)}</span>${undoPlan?'<button type="button" id="undo">Annuler</button>':''}<button type="button" class="x1" id="undox" aria-label="Fermer ce message">×</button>`:'';pgUndoT()}
/* proposé seulement si rien d'autre n'a changé depuis */
function pgUndoT(){const b=$('dundo');b.hidden=!(undoPlan&&pgUM&&JSON.stringify(plan)===pgUA);if(!b.hidden)b.querySelector('small').textContent=pgUM.length>90?pgUM.slice(0,88)+'…':pgUM;
  b.onclick=()=>{plan=JSON.parse(undoPlan);savePlan();undoPlan=null;undoMsg='';renderDay();renderFav();toast('Programme précédent rétabli')}}
