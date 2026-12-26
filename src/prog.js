var pgMapDay=null;
/* ---------- Programme : page de carnet, frise du jour, carte aquarelle, outils regroupés ---------- */
const PGI={car:'<path d="M4 15.5V12l1.8-4.6A2 2 0 0 1 7.7 6h8.6a2 2 0 0 1 1.9 1.4L20 12v3.5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1z"/><path d="M4 12h16"/><circle cx="7.5" cy="16.5" r="1.8"/><circle cx="16.5" cy="16.5" r="1.8"/>',
 boat:'<path d="M3 17c2 2 4 2 6 0 2 2 4 2 6 0 2 2 4 2 6 0"/><path d="M5 14 4 10h16l-1 4"/><path d="M12 10V4l5 6"/>',
 walk:'<circle cx="13" cy="4" r="2"/><path d="m9 21 3-7 3 3v4M7 12l3-4 4 1 2 4"/>',
 home:'<path d="M3 11 12 4l9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5 19 19M5 19l1.5-1.5M17.5 6.5 19 5"/>',
 rise:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 4v5M9 7l3-3 3 3"/>',
 set:'<path d="M3 18h18M7 18a5 5 0 0 1 10 0M12 9V4M9 6l3 3 3-3"/>',
 moon:'<path d="M20 14A8 8 0 1 1 10 4a6 6 0 0 0 10 10z"/>',
 meal:'<path d="M7 3v8M5 3v5a2 2 0 0 0 4 0V3M7 11v10M17 3c-2 2-2 6 0 8v10"/>',
 more:'<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
 steps:'<path d="M4 18c3 0 3-4 6-4s3 4 6 4 3-4 4-4"/><circle cx="6" cy="8" r="2"/><circle cx="18" cy="8" r="2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',swap:'<path d="M4 7h13l-3-3M20 17H7l3 3"/>',up2:'<path d="m6 15 6-6 6 6"/>',trash:'<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/>',
 map:'<path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',share:'<circle cx="6" cy="12" r="2.5"/><circle cx="18" cy="6" r="2.5"/><circle cx="18" cy="18" r="2.5"/><path d="m8.2 11 7.6-3.8M8.2 13l7.6 3.8"/>',
 expand:'<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'};
const pgi=(k,c='')=>`<svg class="fi ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PGI[k]||FI[k]}</svg>`;
/* lever et coucher du soleil à Pointe-à-Pitre (calcul astronomique, heure locale UTC−4) */
function sunTimes(dt){const r=Math.PI/180,lat=16.24,lon=-61.53,y=dt.getFullYear(),N=Math.round((Date.UTC(y,dt.getMonth(),dt.getDate())-Date.UTC(y,0,1))/864e5)+1,g=2*Math.PI/365*(N-1);
  const eq=229.18*(7.5e-5+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
  const de=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
  const ha=Math.acos(Math.cos(90.833*r)/(Math.cos(lat*r)*Math.cos(de))-Math.tan(lat*r)*Math.tan(de))/r;
  return {rise:Math.round(720-4*(lon+ha)-eq-240),set:Math.round(720-4*(lon-ha)-eq-240)}}
const pgDate=d=>{const t=plan.date?new Date(plan.date+'T12:00:00'):new Date();if(plan.date)t.setDate(t.getDate()+parseInt(d.id.slice(1))-1);return t};
const PGM=[['matin','Matin',0],['midi','Midi',720],['apm','Après-midi',840],['soir','Soir',1080]];
const pgMom=t=>PGM.filter(m=>t>=m[2]).pop();
const pgMain=L=>L.filter(p=>IMG[p.id]).sort((a,b)=>durMin(b.duree)-durMin(a.duree)||match(b)-match(a))[0];
const pgIsl=L=>{const c={};L.forEach(p=>{const k=p.geo||p.ile;c[k]=(c[k]||0)+1});return Object.keys(c).sort((a,b)=>c[b]-c[a])};
function pgAddDay(){const n=Math.max(...plan.days.map(d=>parseInt(d.id.slice(1))))+1;plan.days.push({id:'J'+n,start:'08:30',mod:true,steps:[]});prefs.nbj=plan.days.length;store.set('prefs2',prefs);day='J'+n;store.set('day',day);savePlan();renderDay();toast('Jour '+n+' ajouté')}
function pgGo(id,dir){if(!plan.days.some(d=>d.id===id))return;day=id;store.set('day',day);pgGo.dir=dir||0;$('dpanel').hidden=true;$('dnum').setAttribute('aria-expanded','false');renderDay();
  const v=$('v-programme');if(v.getBoundingClientRect().top<0)scrollTo({top:scrollY+v.getBoundingClientRect().top-8})}
/* carte aquarelle du jour : côte, trajet sur les routes, étapes numérotées */
function pgMap(T){const pts=T.L.map(x=>x.p).filter(p=>p.lat),all=(T.H?[T.H]:[]).concat(pts,T.He&&T.He!==T.H?[T.He]:[]);if(!all.length)return '<p class="pgmno">Pas d\'étape à placer sur la carte.</p>';
  const P2=all.map(p=>pj(p.lon,p.lat));let x0=Math.min(...P2.map(a=>a[0])),x1=Math.max(...P2.map(a=>a[0])),y0=Math.min(...P2.map(a=>a[1])),y1=Math.max(...P2.map(a=>a[1]));
  const A=2.3,cx=(x0+x1)/2,cy=(y0+y1)/2;let w=Math.max((x1-x0)*1.35,FULL[2]*CZMIN),h=Math.max((y1-y0)*1.45,FULL[2]*CZMIN/2.3);if(w/h<A)w=h*A;else h=w/A;const vb=[cx-w/2,cy-h/2,w,h],s=w/600;
  const pl=a=>a.map(q=>pj(q[0],q[1]).map(v=>v.toFixed(1)).join(',')).join(' ');
  const He=T.He||T.H,DP=dayPath(T),legs=rLegs(DP.go),bk=DP.back.length?rLegs(DP.back):[]; /* embarcadères des îles et des îlets compris (23/12/2026) */
  return `<svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" preserveAspectRatio="xMidYMid slice" role="img" class="cfsvg" style="background:${fondBg()}" aria-label="Carte du jour"><defs><filter id="pgE"><feTurbulence type="fractalNoise" baseFrequency="${(.05/s).toFixed(3)}" numOctaves="2" seed="7"/><feDisplacementMap in="SourceGraphic" scale="${3*s}"/></filter></defs>
   ${fondImg(vb)}
   ${legs.map(l=>`<polyline points="${pl(l.pts)}" fill="none" stroke="#fff" stroke-width="${7*s}" stroke-linecap="round" stroke-linejoin="round" opacity="${l.boat?.6:.9}"/><polyline points="${pl(l.pts)}" fill="none" stroke="#d93a5b" stroke-width="${3.6*s}" stroke-linecap="round" stroke-linejoin="round" ${l.boat?`stroke-dasharray="${6*s} ${5*s}"`:''}/>`).join('')}
   ${bk.map(l=>`<polyline points="${pl(l.pts)}" fill="none" stroke="#6f7d84" stroke-width="${2.4*s}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${3*s} ${4*s}" opacity=".85"/>`).join('')}
   ${He&&He!==T.H?(()=>{const [x,y]=pj(He.lon,He.lat);return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="11" fill="#6f7d84" stroke="#fff" stroke-width="2.5"/><g transform="translate(-7 -7) scale(.58)" fill="none" stroke="#fff" stroke-width="2.6">${PGI.home}</g></g>`})():''}
   ${T.H?(()=>{const [x,y]=pj(T.H.lon,T.H.lat);return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="13" fill="#1d2b36" stroke="#fff" stroke-width="2.5"/><g transform="translate(-8 -8) scale(.67)" fill="none" stroke="#fff" stroke-width="2.6">${PGI.home}</g></g>`})():''}
   ${T.L.map((x,k)=>{if(!x.p.lat)return '';const [px,py]=pj(x.p.lon,x.p.lat),c=isDone(x.p.id)?'#9aa5a8':CG[grpOf(x.p.cat)][1];return `<g class="pgpin" data-k="${k}" transform="translate(${px} ${py}) scale(${s})" tabindex="0" role="button" aria-label="Étape ${k+1} : ${esc(x.p.nom)}"><path d="M0 0C-4-7-13-11-13-21A13 13 0 1 1 13-21C13-11 4-7 0 0Z" fill="${c}" stroke="#fff" stroke-width="2.4"/><text y="-21" text-anchor="middle" dominant-baseline="central">${k+1}</text></g>`}).join('')}</svg>`}
function pgToMap(id){cFocOpen(id)}
/* carrousel de suggestions */
/* ordre des suggestions (23/12/2026) : favoris (♥, dont ceux gardés au Coup de foudre) à moins de 35 km, puis coups de cœur de Marc (note 5), puis les autres */
const pgRank=(p,k)=>fav.has(p.id)&&(k==null||k<=35)?0:p.note===5?1:2;
const pgBadge=p=>fav.has(p.id)?'<i class="pgbdg fav" title="Favori">♥<span class="sr"> favori</span></i>':p.note===5?'<i class="pgbdg marc" title="Coup de cœur de Marc">★<span class="sr"> coup de cœur de Marc</span></i>':'';
function pgCar(list,sub,add){return `<div class="pgcar">${list.map(([p,t])=>`<div class="pgsg"><button type="button" class="pgsgi" data-sug="${p.id}" style="background-image:url(${cImg(p)})" aria-label="Ouvrir la fiche : ${esc(p.nom)}${fav.has(p.id)?', favori':p.note===5?', coup de cœur de Marc':''}"></button>${pgBadge(p)}${add?`<button type="button" class="pgplus" data-add="${p.id}" aria-label="Ajouter ${esc(p.nom)} à ce jour">${pgi('plus')}</button>`:''}<b>${esc(p.nom)}</b><span>${esc(t)}</span></div>`).join('')}</div>`}
function pgSwap(d,k){const st=d.steps,cur=byId(st[k].id),inPlan=new Set(plan.days.flatMap(x=>x.steps.map(s=>s.id))),g=grpOf(cur.cat),sh=$('sheet');
  const L=P.filter(p=>p.lat&&!inPlan.has(p.id)&&!isDone(p.id)&&!hideReason(p)&&zone(p)===zone(cur)).map(p=>[p,km(cur,p)]).sort((a,b)=>(grpOf(b[0].cat)===g)-(grpOf(a[0].cat)===g)||a[1]-b[1]).slice(0,12);
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Remplacer « ${esc(cur.nom)} »</h2><button class="btn" id="swx">Fermer</button></div><p class="mute" style="margin:0;font-size:14px">Des lieux proches, pas encore au programme, en commençant par le même thème.</p>
   <div class="pgswl">${L.map(([p,dk])=>`<button type="button" class="pgsw" data-sw="${p.id}"><img src="${cImg(p)}" alt=""><span><b>${esc(p.nom)}</b><small>${CG[grpOf(p.cat)][0]} · ${dk<1?'à côté':'≈ '+Math.round(dk*1.35)+' km'} · ${match(p)} % pour toi</small></span></button>`).join('')||'<p class="empty">Pas d\'autre lieu proche disponible.</p>'}</div></div>`;
  $('swx').onclick=()=>sh.close();sh.querySelectorAll('[data-sw]').forEach(b=>b.onclick=()=>{st[k]={id:+b.dataset.sw,d:null,lock:true};d.mod=true;savePlan();sh.close();renderDay();renderFav();toast(cur.nom+' remplacé par '+byId(+b.dataset.sw).nom)});
  if(!sh.open)sh.showModal()}
/* changer une étape de jour : tous les jours du séjour avec date, île et étapes déjà prévues (24/12/2026) */
function pgMove(d,k){const s=d.steps[k],p=byId(s.id),sh=$('sheet'),D=plan.days,tid=todayId(),t0=tid?D.findIndex(x=>x.id===tid):-1,act=!EVE(p)&&p.cat!=='gouter'&&p.cat!=='marche';let only=false;
  const poss=new Set(hoDays(p,d));
  const R=D.map((x,i)=>{const LL=x.steps.map(y=>byId(y.id)).filter(Boolean),cur=x===d,ok=cur||isleOk(p.id,x),full=act&&hoActs(x)>=hoMax(),
      near=p.lat?LL.filter(q=>q.lat&&q!==p&&zone(q)===zone(p)).map(q=>tmin(p,q)).sort((a,b)=>a-b)[0]:null;
    return {x,i,LL,cur,ok,full,near,shut:hoShut(p,x),good:!cur&&poss.has(x)&&!full&&(!LL.length||(near!=null&&near<=30))}});
  const n=R.filter(r=>r.good).length;
  const row=r=>{const {x,i,LL}=r,m=pgMain(LL),is=pgIsl(LL)[0],kd={arr:'arrivée',last:'départ',rest:'repos',move:'changement de logement'}[kindOf(i)],tg=[];
    if(r.cur)tg.push('<span class="tag">Jour actuel de l\'étape</span>');else if(!r.ok)tg.push('<span class="tag">Impossible : autre île ce jour-là</span>');
    else{if(r.good)tg.push('<span class="tag okt">Conseillé</span>');if(r.shut)tg.push('<span class="tag tw">Fermé ce jour-là</span>');if(r.full)tg.push('<span class="tag tw">Journée déjà remplie</span>');if(t0>=0&&i<t0)tg.push('<span class="tag">Jour passé</span>');
      if(r.near!=null)tg.push(`<span class="mvn">${r.near<=5?'à côté d\'une étape':'≈ '+dur(Math.round(r.near))+' de l\'étape la plus proche'}</span>`)}
    return `<button type="button" class="mvd${r.cur?' cur':''}" data-mvd="${x.id}" ${r.cur||!r.ok?'disabled':''}><span class="pgdi" style="${m?`background-image:url(${cImg(m)})`:''}"></span><span class="mvt"><span class="mvh"><b>${dayLabel(x)}${x.id===tid?' · aujourd\'hui':''}</b>${plan.date?`<span>${esc(dateOf(x))}</span>`:''}</span><span class="mvi">${is?esc(is===ILETS?'Îlets':is):'Jour libre'}${kd?' · '+kd:''}</span>${LL.length?`<small>${LL.map(q=>esc(q.nom)).join(' · ')}</small>`:''}<span class="mvg">${tg.join('')}</span></span></button>`};
  sh.innerHTML=`<div class="body mvb"><div class="mvtop"><div class="dh"><h2 id="sname">Changer de jour</h2><button type="button" class="btn" id="mvx">Fermer</button></div><p>Où placer <b>${esc(p.nom)}</b> ?</p>${n?`<div class="row"><button type="button" class="chip" data-mvf="0">Tous les jours</button><button type="button" class="chip" data-mvf="1">Jours conseillés (${n})</button></div>`:''}</div><div id="mvlist"></div></div>`;
  const draw=()=>{const V=only?R.filter(r=>r.good):R,W=[];V.forEach(r=>{const w=Math.floor(r.i/7);(W[w]=W[w]||[]).push(r)});
    $('mvlist').innerHTML=(only?'<p class="mute mvnote">Ouvert selon les horaires trouvés, journée pas encore remplie, et libre ou à moins de 30 min d\'une étape.</p>':'')+W.map((L,w)=>L?`${D.length>7?`<h3 class="mvw">Semaine ${w+1}</h3>`:''}<div class="mvl">${L.map(row).join('')}</div>`:'').join('');
    sh.querySelectorAll('[data-mvf]').forEach(b=>b.setAttribute('aria-pressed',(b.dataset.mvf==='1')===only));
    sh.querySelectorAll('[data-mvd]').forEach(b=>b.onclick=()=>{const o=D.find(x=>x.id===b.dataset.mvd);if(!o||!isleOk(p.id,o))return;const r={...s,lock:true};delete r.mom;delete r.km;delete r.force;sh.close();hoPut(r,o,d)})};
  $('mvx').onclick=()=>sh.close();sh.querySelectorAll('[data-mvf]').forEach(b=>b.onclick=()=>{only=b.dataset.mvf==='1';draw();sh.scrollTop=0});
  draw();if(!sh.open)sh.showModal();sh.scrollTop=0;const c=sh.querySelector('.mvd.cur');if(c)c.scrollIntoView({block:'center'})}
function pgListSheet(title,L,txt){const sh=$('sheet');sh.innerHTML=`<div class="body"><div class="dh"><h2>${title}</h2><button class="btn" id="plx">Fermer</button></div>${txt?`<p class="mute" style="margin:0;font-size:14px">${txt}</p>`:''}<div class="list">${L.map(card).join('')||'<div class="empty">Rien pour l\'instant.</div>'}</div></div>`;
  $('plx').onclick=()=>sh.close();bindOpen(sh);if(!sh.open)sh.showModal()}

/* une ligne d'infos utiles sur place (25/12/2026, choix de l'utilisateur) : ni la catégorie (déjà dans la pastille), ni le coup de cœur (étoile), ni le profil */
function whyLine(p,d,x){const H=hubOf(d),o=[];
  if(hoUnk(p))o.push(CT[p.id]?.tel?.length?'Horaires non trouvés : appelle avant':'Horaires non trouvés : renseigne-toi avant');
  const dow=dowOf(d),h=hoursOf(p);if(dow!=null&&(p.cat==='marche'||p.cat==='soiree')&&h&&h.d&&h.d.includes(dow)&&h.d.length<7)o.push('c\'est le bon jour');
  if(SUNSET(p))o.push('spot de coucher de soleil [À VÉRIFIER]');else if(BUSY(p))o.push('très fréquenté : mieux tôt');else if(wetSeason()&&rainOf(p)==='eviter')o.push('saison des pluies : le matin');
  const fam={'moins6':'adapté aux moins de 6 ans','6-12':'adapté aux 6–12 ans','ados':'adapté aux ados'}[KIDS()];if(fam&&(PROF.famille.includes(p.cat)||p.cat==='rando'))o.push(fam);
  if(x&&x.cut)o.push('écourtée pour finir à 18h00');
  if(H&&H.cat==='home'&&!H.virt&&p.lat){const t=tmin(H,p);o.push(t<=5?'à côté du logement':'≈ '+dur(t)+' du logement')}
  return o.join(' · ').replace(/^./,c=>c.toUpperCase())}
/* trajet sur une ligne ; les détails (port, attente…) s'ouvrent avec le « i » */
const legTip=t=>`<button type="button" class="pgtip" aria-label="Détails du trajet" data-tip="${esc(t)}">${pgi('info')}</button>`;
renderDay=function(){
  {const np=!profDone();$('v-programme').classList.toggle('noprof',np);if(np){$('pinv').innerHTML=`<div class="pgiv"><div class="pgivi"><img src="img/h/26.jpg" alt=""><i class="lxai" title="Image générée par IA">IA</i></div>
    <div class="pgivb"><p class="stk">Ton programme</p><h2>Ton programme t'attend</h2><p>Réponds à 6 petites questions, en une minute, et le carnet construit un programme jour par jour à ta mesure : tes envies, ton rythme, ton logement, la durée du séjour.</p>
    <button type="button" class="btn go" id="pinvgo">Faire mon profil</button><button type="button" class="pglink" id="pinvfast">Pas le temps ? Programme avec les choix recommandés ★</button></div></div>`;
    $('pinvgo').onclick=()=>location.hash='profil';$('pinvfast').onclick=()=>{stSave();renderDay();scrollTo(0,0);toast('Programme calculé avec les choix recommandés ★ · modifiable dans Profil')};return}}
  if(!plan.days.some(d=>d.id===day))day=plan.days[0].id;
  const d=curDay(),T=timeline(d),L=T.L.map(x=>x.p),N=plan.days.length,i=dIdx(d),dow=dowOf(d),tid=todayId();T.L.forEach(x=>x.hi=hourIssue(x,dow));
  const sun=sunTimes(pgDate(d)),isl=pgIsl(L),main=pgMain(L);
  $('nbjh').textContent=N;$('nadr').textContent=P.length+' adresses';
  /* page de garde du jour */
  const im=main&&IMG[main.id],CI=CISL.find(c=>c[1]===(isl[0]===ILETS?'Basse-Terre':isl[0]));
  $('dhimg').innerHTML=im?`<img src="${im[0][0]}" alt="${esc(im[0][1])}">${/IA/.test(im[0][2])?'<i class="lxai" title="Image générée par IA">IA</i>':''}`:CI?`<img src="${CI[2]}" alt="">`:'';
  $('dhimg').className='pgimg'+(pgGo.dir>0?' fr':pgGo.dir<0?' fl':'');pgGo.dir=0;
  $('dnum').innerHTML=`<span>${dayLabel(d)} <small>/ ${N}</small></span>${plan.date?`<em>${esc(dateOf(d))}</em>`:''}${pgi('down')}`;
  $('dprev').disabled=!i;$('dnext').disabled=i>=N-1;$('dtoday').hidden=!tid||tid===d.id;
  $('dtitle').textContent=isl.length?isl.map(x=>x===ILETS?'Îlets':x).join(' et '):'Jour libre';
  const HI=HISLES.find(h=>h[0]===isl[0]);$('damb').textContent=L.length?(HI?HI[2]:''):'Une journée à remplir à ton rythme.';
  $('dsub').innerHTML=`<span class="tag dtheme">${esc(dayTheme(d))}</span>`; /* thème du jour (23/12/2026) */
  /* liste des jours */
  $('days').innerHTML=plan.days.map(x=>{const LL=x.steps.map(s=>byId(s.id)).filter(Boolean),m=pgMain(LL),is=pgIsl(LL)[0];return `<button type="button" class="pgd${x.id===d.id?' on':''}" data-d="${x.id}" aria-pressed="${x.id===d.id}"><span class="pgdi" style="${m?`background-image:url(${cImg(m)})`:''}"></span><span><b>${dayLabel(x)}${x.id===tid?' · aujourd\'hui':''}</b><small>${plan.date?esc(dateOf(x))+' · ':''}${is?esc(is===ILETS?'Îlets':is):'jour libre'}</small><small>${LL.length} étape${LL.length>1?'s':''}${({arr:' · arrivée',last:' · départ',rest:' · repos',move:' · changement de logement'})[kindOf(dIdx(x))]||''}${x.exc?' · excursion':''}${x.mod?' · modifié':''}</small></span></button>`}).join('')+'<button type="button" class="pgd add" id="addday">+ Ajouter un jour</button>';
  $('days').querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>pgGo(b.dataset.d));$('addday').onclick=pgAddDay;
  /* réglages : logement, départ, date */
  const B=baseOf(d);$('bchg').innerHTML=`${B?lgThumb(lgIsle(B.lat,B.lon),'pgth'):pgi('home')}<span>${B?esc(B.lab||B.n):'Où dors-tu ?'}</span>`;$('bchg').classList.toggle('need',!B);$('bchg').title=B?'Changer de logement':'Indique ton logement : le programme part de là, y revient et se recalcule pour limiter la route.';
  $('dstart').value=d.start||'08:30';$('dstartx').textContent=hm((([a,b])=>a*60+b)((d.start||'08:30').split(':').map(Number)));$('ddate').value=plan.date||'';$('dbdate').classList.toggle('need',!plan.date);{const b=$('hodate');b.innerHTML=pgi('cal')+(plan.date?'J1 : '+esc(new Date(plan.date+'T12:00:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short'}).replace(/^1 /,'1er ')):'Date ?');b.setAttribute('aria-label',plan.date?'Changer la date d\'arrivée':'Indiquer ma date d\'arrivée, pour éviter les jours de fermeture');b.onclick=()=>pedSheet('date')}
  /* journée libre (aucune étape) : message « Programme recalculé » masqué et carte du jour repliée (demande de l'utilisateur, 21/12/2026) */
  $('dbase').innerHTML=staleBox()+mixBox(d);pgUndo();bindBase(d);bindStale();bindMix(d);
  {const m=document.querySelector('#v-programme .pgmap');if(m&&pgMapDay!==d.id+':'+!d.steps.length){pgMapDay=d.id+':'+!d.steps.length;m.open=d.steps.length>0}}
  /* bilan et alertes */
  const lastP=L[L.length-1],eve=lastP&&(['resto','soiree'].includes(lastP.cat)||/nocturne/i.test(lastP.nom)),lim=(eve?21.5:19.5)*60,acts=T.L.filter(x=>!EVE(x.p)&&x.p.cat!=='gouter'&&x.p.cat!=='marche').length;
  const warn=[];if(NOTES[d.id]&&!d.mod&&!d.auto)warn.push(NOTES[d.id]);if(T.actEnd>lim)warn.push(`Fin estimée vers ${hm(T.end)} : journée chargée, pense à retirer ou déplacer une étape.`);
  if(d.mod){const f=cpFar(T,d);if(f)warn.push(f)}
  T.L.filter(x=>x.hi).forEach(x=>warn.push(`Horaires : ${x.p.nom} · ${x.hi}.`));seasonWarn(T).forEach(w=>warn.push(w));if(T.boat)warn.push('Traversée en bateau dans la journée : vérifie les horaires des ferries la veille.');
  T.L.filter(x=>grpOf(x.p.cat)==='rando'&&x.en>sun.set-15).forEach(x=>{x.dark=1;warn.push(`${x.p.nom} : fin estimée vers ${hm(x.en)}, après la tombée de la nuit (coucher du soleil ${hm(sun.set)}). Commence plus tôt ou raccourcis.`)});
  const mx={calme:2,equilibre:3,intense:5}[prefs?.rythme]||3;if(acts>mx)warn.push(`${acts} activités pour un rythme « ${({calme:'tranquille',equilibre:'équilibré',intense:'intense'})[prefs?.rythme]||'équilibré'} » : c'est beaucoup.`);
  const kn=L.filter(priceOk),bud=kn.reduce((a,p)=>a+price(p),0),unk=L.length-kn.length;
  $('dsumc').innerHTML=L.length?`<span>${pgi('clock')}<b>${T.L[0].free?hm(T.L[0].st-(T.L[0].leg?T.L[0].leg.min:0)-T.L[0].wait):$('dstartx').textContent} → ${hm(T.end)}</b></span><span>${pgi('steps')}<b>${L.length} étape${L.length>1?'s':''}</b></span><span>${pgi('car')}<b>${dur(T.drive)}</b>${T.boat?' + bateau':''}</span><span>${pgi('euro')}<b>${bud?'dès '+String(Math.round(bud*10)/10).replace('.',',')+' €':unk?'?':'Gratuit'}</b>${bud&&unk?' + ?':''}${bud?'<small>/pers.</small>':''}</span>`:'<span>Aucune étape pour l\'instant</span>';
  $('rainday').innerHTML=`${pgi('rain')}<span>${pluie?'Plans B affichés':'Il pleut ?'}</span>`;$('rainday').setAttribute('aria-pressed',!!pluie);
  $('dwarn').innerHTML=warn.map(w=>{const tip=w===NOTES[d.id];return `<div class="note ${tip?'':'warn'}">${pgi(tip?'info':'alert')}<span>${tip?'<b>Conseil :</b> ':''}${esc(w)}</span></div>`}).join('');
  /* carte */
  $('daymap').innerHTML=pgMap(T);$('dmapn').textContent=L.length?`${L.length} étape${L.length>1?'s':''}${T.H?' · départ du logement':''}`:'';
  $('daymap').querySelectorAll('.pgpin').forEach(g=>{const go=()=>{const c=$('dlist').querySelector(`.pgst[data-k="${g.dataset.k}"]`);if(c){c.scrollIntoView({behavior:'smooth',block:'center'});c.classList.remove('flash');void c.offsetWidth;c.classList.add('flash')}};g.onclick=go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();go()}}});
  /* frise */
  let mom=null,sunDone=false;const TIP='Temps de route estimés. Vérifie avec « Itinéraire ».';let tipShown=false;
  const legRow=(lg,a,b,k,home)=>{const ic=lg.t==='bateau'?'boat':lg.t==='pied'?'walk':'car',tx=lg.t==='bateau'?'Bateau · environ 2 h':lg.t==='pied'?'À pied':`≈ ${dur(lg.min)} · ${lg.km} km`;
    const tip=lg.t==='bateau'?legTip('Durée attente comprise. Horaires à vérifier auprès de la compagnie.'):lg.t==='route'&&!tipShown?(tipShown=true,`<button type="button" class="pgtip" aria-label="Comment sont estimés les temps de route" data-tip="${esc(TIP)}">${pgi('info')}</button>`):'';
    if(lg.emb)return embRows(lg,a,b);
    if(lg.port){const isl={S:'les Saintes',D:'La Désirade',M:'Marie-Galante'}[zone(k===-1?a:b)]||'l\'île',cr=`<div class="leg">${pgi('boat')}<span>Bateau ${k===-1?'depuis':'vers'} ${isl} · environ 2 h</span>${legTip('Durée attente comprise. Compagnies et horaires à vérifier.')}</div>`,
      rd=`<div class="leg">${pgi('car')}<span>≈ ${dur(lg.road.min)} · ${lg.road.km} km</span>${legTip((k===-1?'Depuis : ':'Jusqu\'à : ')+lg.port.nom)}<a href="${k===-1?legUrl(lg.port,b):legUrl(a,lg.port)}" target="_blank" rel="noopener">trajet</a></div>`;return k===-1?cr+rd:rd+cr}
    return `<div class="leg${home?' home':''}">${pgi(ic)}<span>${home?esc(home)+' · ':''}${tx}</span>${tip}<a href="${legUrl(a,b)}" target="_blank" rel="noopener">trajet</a></div>`};
  const sunRow=()=>`<div class="pgsun">${pgi('set')}<span>Coucher du soleil vers ${hm(sun.set)}</span></div>`;
  let h='';
  if(!T.H&&T.L.length)h+=`<div class="pgdep need">${pgi('home')}<span>Départ de ton logement<small>Indique-le pour voir le trajet jusqu'à la 1re étape et le retour.</small></span><button type="button" class="btn" id="pgneed">Où dors-tu ?</button></div>`;
  if(T.L.length&&T.L[0].free>=60)h+=`<div class="leg wait">${pgi('time')}<span>Temps libre jusqu'à ${hm(T.L[0].st-(T.L[0].leg?T.L[0].leg.min:0)-T.L[0].wait)}</span></div>`;
  if(T.H&&T.L.length)h+=`<div class="pgdep">${pgi('home')}<span><b>${hm(T.L[0].st-(T.L[0].leg?T.L[0].leg.min:0)-T.L[0].wait)}</b> Départ de ${esc(T.H.nom)}</span></div>`;
  T.L.forEach((x,k)=>{const p=x.p,m=pgMom(x.st),g=grpOf(p.cat),c=fCoins(p),dn=isDone(p.id),rb=pluie&&['eviter','reporter'].includes(rainOf(p));
    if(!sunDone&&x.st>=sun.set){h+=sunRow();sunDone=true}
    if(x.pause&&(!mom||mom[0]!=='midi')){mom=PGM[1];h+=`<div class="pgmom midi">${pgi('sun')}<b>Midi</b></div>`}
    if(x.pause)h+=`<div class="leg pause">${pgi('meal')}<span>Pause déjeuner · ${dur(x.pause)}</span></div>`;
    if(!mom||mom[0]!==m[0]){mom=m;h+=`<div class="pgmom ${m[0]}">${pgi(m[0]==='soir'?'moon':m[0]==='matin'?'rise':'sun')}<b>${m[1]}</b>${m[0]==='matin'?`<small>lever du soleil ${hm(sun.rise)}</small>`:''}</div>`}
    if(x.leg)h+=x.leg.arr?portRows(x.leg,k?T.L[k-1].p:T.H,p,x.st-x.wait-x.leg.min,false):legRow(x.leg,k?T.L[k-1].p:T.H,p,k,k||!T.H?'':'');
    if(x.wait)h+=`<div class="leg wait">${pgi('time')}<span>${x.wait>60?'Temps libre '+dur(x.wait)+' avant':'Attente '+dur(x.wait)+' avant l\'ouverture'}</span></div>`;
    const hgt=Math.round(Math.max(112,Math.min(250,78+x.du*.55)));
    h+=`<div class="step pgst${dn?' isdone':''}" data-k="${k}"><div class="when">${hm(x.st)}<span>${hm(x.en)}</span></div>
     <div class="pgc" data-id="${p.id}" role="button" tabindex="0" aria-label="${esc(p.nom)}, ouvrir la fiche" style="min-height:${hgt}px;--c:${CG[g][1]}"><span class="pgci" style="background-image:url(${cImg(p)})"></span>
      <span class="pgtop"><span class="pgtl"><span class="pgcat">${picon(g)}${esc(CATS[p.cat][0])}</span>${p.note===5?'<span class="pgmarc" title="Coup de cœur de Marc"><i aria-hidden="true">★</i> Marc</span>':''}</span>${dn?`<span class="pgok">${pgi('check')}Fait</span>`:''}</span>
      <span class="pgbot">${x.hi||x.dark||rb?`<span class="pgal">${pgi('alert')}${esc((x.hi||'').replace(/ selon les horaires trouvés/,'')||(x.dark?'Fin après la nuit tombée':'À reporter sous la pluie'))}</span>`:''}<h3>${esc(p.nom)}</h3><span class="pgmeta"><span>${pgi('time')}${dur(x.du)}</span>${c.n>=0?`<span>${c.n?'€'.repeat(c.n):'Gratuit'}</span>`:''}<span>${esc(p.lieu||p.ile)}</span></span>${x.s.mom?`<span class="pgmeta"><span class="pgmine">${pgi('check')}Ton choix : ${esc(MOML[x.s.mom])}</span></span>`:''}${(w=>w?`<span class="pgwhy">${esc(w)}</span>`:'')(whyLine(p,d,x))}</span></div>
     <div class="stc" data-k="${k}"><details class="stm"><summary class="pgmb" aria-label="Actions pour ${esc(p.nom)}">${pgi('more')}</summary><div class="stcm">
      ${!plan.date&&!hoUnk(p)&&hoDaysTxt(p)?`<p class="pgho">${pgi('time')}${esc(hoDaysTxt(p))}</p>`:''}
      ${p.lat?`<a class="pga" href="${dirUrl(p)}" target="_blank" rel="noopener">${pgi('go')}M'y rendre</a>`:''}
      <button type="button" class="pga done-b" data-a="done" aria-pressed="${dn}">${pgi('check')}${dn?'Fait (annuler)':'Marquer fait'}</button>
      ${momRow(x)}
      <div class="pgar"><span class="pglb">Ordre</span><button type="button" class="pga" data-a="up" aria-label="Placer avant l'étape précédente" ${k?'':'disabled'}>${pgi('up2')}Avant</button><button type="button" class="pga" data-a="down" aria-label="Descendre" ${k<T.L.length-1?'':'disabled'}>${pgi('down')}Après</button></div>
      <div class="pgdu" role="group" aria-label="Durée sur place"><div class="pgduh"><span class="pglb">Durée sur place</span><span class="pgdue">fin à ${hm(x.en)}</span></div>
       <div class="pgdus"><button type="button" data-a="minus" aria-label="Réduire de 30 minutes" ${x.du<=15?'disabled':''}>−</button><b>${dur(x.du)}</b><button type="button" data-a="plus" aria-label="Allonger de 30 minutes">+</button></div>
       <div class="pgdug">${[30,60,90,120,150,180,240,360].map(v=>`<button type="button" data-a="dur" data-m="${v}" aria-pressed="${v===x.du}">${dur(v)}</button>`).join('')}</div></div>
      <button type="button" class="pga" data-a="move">${pgi('cal')}Changer de jour</button>
      <button type="button" class="pga" data-a="swap">${pgi('swap')}Remplacer</button><button type="button" class="pga del" data-a="del">${pgi('trash')}Retirer</button></div></details></div></div>`});
  if(T.L.length&&!sunDone&&T.end>sun.set)h+=sunRow();
  if(T.back&&T.L.length&&T.back.arr){const b=T.back,lp=T.L[T.L.length-1].p,He=T.He||T.H,nm=He.virt?'au logement':'à '+esc(He.nom);
    h+=`<div class="leg back">${pgi('home')}<span>Retour ${He.virt?'au logement':'en bateau'}</span></div>`+portRows(b,lp,He,T.actEnd,true)+`<div class="leg back">${pgi('home')}<span><b>${hm(T.end)} Arrivée</b></span>${legTip('Arrivée '+(He.virt?'au logement':'à '+He.nom)+' vers '+hm(T.end)+'.')}</div>`}
  else if(T.back&&T.L.length){const b=T.back,lp=T.L[T.L.length-1].p,He=T.He||T.H,nm=He.virt?'au logement':'à '+esc(He.nom);
    h+=`<div class="leg back">${pgi(b.port?'boat':b.t==='pied'?'walk':'car')}<span>Retour${b.port||b.t==='bateau'?' en bateau':''} · <b>${hm(T.end)}</b></span>${legTip('Retour '+(He.virt?'au logement':'à '+He.nom)+', arrivée vers '+hm(T.end)+'.'+(b.t==='route'&&!b.port?' ≈ '+dur(b.min)+' de route.':b.t==='pied'?' À pied.':'')+(b.port?' Traversée'+(b.emb?' ('+b.port.xt+')':'')+', puis ≈ '+dur(b.road.min)+' de route depuis '+b.port.nom+'.':''))}<a href="${legUrl(b.port||lp,He)}" target="_blank" rel="noopener">trajet</a></div>`}
  $('dlist').innerHTML=T.L.length?h:`<div class="pgempty">${pgi('steps')}<b>Aucune étape ce jour-là.</b><span>Touche « Composer ma journée » : les idées tiennent compte de ton logement, de tes favoris et de ton profil.</span></div>`;
  $('dlist').querySelectorAll('.pgc').forEach(c=>{c.onclick=()=>openSheet(+c.dataset.id);c.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();openSheet(+c.dataset.id)}}});
  $('dlist').querySelectorAll('.leg a').forEach(a=>{if(a.textContent.trim()!=='trajet')return;a.classList.add('pgiti');a.setAttribute('aria-label','Itinéraire dans Google Maps');
    a.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path class="pgit1" d="M10.6 1.6a2 2 0 0 1 2.8 0l9 9a2 2 0 0 1 0 2.8l-9 9a2 2 0 0 1-2.8 0l-9-9a2 2 0 0 1 0-2.8z"/><path class="pgit2" d="M8.5 15.5v-3A1.5 1.5 0 0 1 10 11h5.5M13 8l3 3-3 3"/></svg>Itinéraire'});
  $('dlist').querySelectorAll('.pgtip').forEach(b=>b.onclick=()=>{const l=b.closest('.leg')||b.parentNode;let t=l.querySelector('.pgtipt');b.setAttribute('aria-expanded',!t);if(t){t.remove();return}t=document.createElement('span');t.className='pgtipt';t.textContent=b.dataset.tip;l.append(t)});
  {const nb=$('pgneed');if(nb)nb.onclick=()=>baseSheet(dIdx(d))}
  $('dlist').querySelectorAll('details.stm').forEach(x=>x.addEventListener('toggle',()=>{if(x.open)$('dlist').querySelectorAll('details.stm[open]').forEach(o=>o!==x&&(o.open=false))}));
  $('dlist').querySelectorAll('.stc').forEach(c=>{const k=+c.dataset.k;c.querySelectorAll('[data-mom]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();momSet(d,k,b.dataset.mom)}));c.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a,ev=a==='move'?'change':'click';b.addEventListener(ev,e=>{e.stopPropagation();
    const st=d.steps;openStep=a==='up'?k-1:a==='down'?k+1:(a==='minus'||a==='plus')?k:-1;if(a==='done'){toggleDone(st[k].id,d);return}if(a==='swap')return pgSwap(d,k);
    if(a==='up'){[st[k-1],st[k]]=[st[k],st[k-1]];momSwap(st[k-1],st[k]);st[k-1].lock=true}if(a==='down'){[st[k+1],st[k]]=[st[k],st[k+1]];momSwap(st[k+1],st[k]);st[k+1].lock=true}
    if(a==='minus'||a==='plus'){const cur=st[k].d??durMin(byId(st[k].id).duree);st[k].d=Math.max(15,cur+(a==='plus'?30:-30))}
    if(a==='del'){const r=st.splice(k,1)[0];momClean(d);toast(byId(r.id).nom+' retiré du '+dayLabel(d))}
    if(a==='move'){if(!b.value)return;const o=plan.days.find(x=>x.id===b.value);if(!isleOk(st[k].id,o)){toast(isleMsg(st[k].id,o));renderDay();return}const r=st.splice(k,1)[0];delete r.mom;delete r.km;delete r.force;momClean(d);r.lock=true;o.steps.push(r);o.mod=true;toast('Déplacé vers le '+dayLabel(o))}
    if(a==='plus'||a==='dur'){const y=timeline(d).L.find(y=>y.s===st[k]);if(y&&y.cut){st[k].d=y.du;toast('Plage de jour : fin à 18h00 au plus tard')}}
    d.mod=true;savePlan();renderDay();renderFav()})})});
  {const o=$('dlist').querySelector('.stc[data-k="'+openStep+'"] details');if(o)o.open=true;openStep=-1}
  /* plans B et idées pour compléter */
  const inPlan=new Set(plan.days.flatMap(x=>x.steps.map(s=>s.id))),pts=L.filter(p=>p.lat),hub=hubOf(d),ctr=pts.length?{lat:pts.reduce((a,p)=>a+p.lat,0)/pts.length,lon:pts.reduce((a,p)=>a+p.lon,0)/pts.length,z:zone(pts[0])}:hub;
  if((pluie||wetSeason())&&ctr){const B2=P.filter(p=>p.lat&&!L.includes(p)&&['abri','mi'].includes(rainOf(p))&&!hideReason(p)).map(p=>[p,km(ctr,p)]).sort((a,b)=>RORD[rainOf(a[0])]-RORD[rainOf(b[0])]||a[1]-b[1]).filter(x=>x[1]<35).slice(0,8);
    const bad=L.filter(p=>['eviter','reporter'].includes(rainOf(p))).length;
    $('planb').innerHTML=`<h3 class="pgh">${pgi('rain')}Plans B sous la pluie${!pluie?' <small>(saison des pluies)</small>':''}</h3><p class="pghs">${bad?bad+' étape'+(bad>1?'s':'')+' du jour à reporter ou à éviter sous la pluie. ':'Les étapes du jour restent faisables. '}Lieux couverts à moins de 35 km :</p>${B2.length?pgCar(B2.map(([p,k])=>[p,Math.round(k)+' km · '+RAINTXT[rainOf(p)][0]]),'',1):'<p class="empty">Pas de lieu couvert proche dans le carnet.</p>'}`}else $('planb').innerHTML='';
  const left=P.filter(p=>!inPlan.has(p.id)&&!isDone(p.id)&&!hideReason(p)),mg=left.some(p=>zone(p)==='M')&&!L.some(p=>zone(p)==='M');
  const sug=ctr?left.filter(p=>p.lat&&zone(p)===(ctr.z||zone(ctr))).map(p=>[p,km(ctr,p)]).sort((a,b)=>pgRank(a[0],a[1])-pgRank(b[0],b[1])||(!!IMG[b[0].id]-!!IMG[a[0].id])||a[1]-b[1]).slice(0,8):[];
  const MG=CISL.find(c=>c[1]==='Marie-Galante');
  $('dleft').innerHTML=(sug.length?`<h3 class="pgh">${pgi('plus')}Envie d'ajouter ?</h3><p class="pghs">Des lieux pas encore au programme, près de ce jour.</p>`:'')+
   (sug.length?pgCar(sug.map(([p,k])=>[p,(k<1?'à côté':'≈ '+Math.round(k*1.35)+' km')+' · '+match(p)+' % pour toi']),'',1):'')+
   (left.length?`<button type="button" class="pglink" id="dallleft">Tout ce qui n'est pas au programme (${left.length}) ›</button>`:'');
  const al=$('dallleft');if(al)al.onclick=()=>pgListSheet(`Pas encore au programme (${left.length})`,left.sort((a,b)=>pgRank(a)-pgRank(b)||match(b)-match(a)),'Trop loin des logements, plus de place dans les journées, ou retirées par toi. Ouvre une fiche pour l\'ajouter à un jour.');
  ['planb','dleft'].forEach(id=>$(id).querySelectorAll('[data-sug]').forEach(b=>b.onclick=()=>openSheet(+b.dataset.sug)));
  ['planb','dleft'].forEach(id=>$(id).querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addTo(+b.dataset.add,d.id)));
  /* outils */
  const ru=routeUrl(T.L,T.H);$('droute').hidden=!ru;$('droute').href=ru||'#';
  $('gpxday').onclick=()=>copyGPX(L,'Guadeloupe '+dayLabel(d));$('dreset').hidden=!(d.mod||d.auto);$('dreplan').hidden=!B;
  {const m=Math.max(1,...plan.days.map(mainCount));$('repbtn').innerHTML=`<span>Répartition du séjour : <b>${repOf()[1]}</b></span>${bars(plan.days.map(x=>mainCount(x)/m))}`;$('repbtn').onclick=repSheet}
  const dn=P.filter(p=>isDone(p.id));$('ddone').hidden=!dn.length;$('ddone').textContent=`Déjà fait (${dn.length})`;$('ddone').onclick=()=>pgListSheet(`Déjà fait (${dn.length})`,dn);
};
window.renderDay=renderDay;
/* liaisons fixes de la page */
$('dprev').onclick=()=>{const i=dIdx(curDay());if(i>0)pgGo(plan.days[i-1].id,-1)};
$('dnext').onclick=()=>{const i=dIdx(curDay());if(i<plan.days.length-1)pgGo(plan.days[i+1].id,1)};
$('dtoday').onclick=()=>{const t=todayId();if(t)pgGo(t)};
$('dnum').onclick=()=>{const p=$('dpanel'),o=p.hidden;p.hidden=!o;$('dnum').setAttribute('aria-expanded',o);if(o){const a=p.querySelector('.pgd.on');if(a)a.scrollIntoView({block:'nearest',inline:'center'})}};
$('dtoolsb').onclick=()=>{const t=$('dtools'),o=t.hidden;t.hidden=!o;$('dtoolsb').setAttribute('aria-expanded',o);if(o)t.scrollIntoView({behavior:'smooth',block:'nearest'})};
$('dmapbig').onclick=e=>{e.preventDefault();pgToMap(curDay().id)};
$('rainday').onclick=()=>setRain(!pluie);
$('addday2').onclick=pgAddDay;
$('dreplan').onclick=()=>{const d=curDay();if(confirm(`Recalculer le programme du ${dayLabel(d).toLowerCase()} et des jours suivants autour de tes logements ?\nTes changements sur ces jours seront remplacés (tu pourras annuler). Les activités faites restent.`))doReplan(d)};
document.addEventListener('click',e=>{if(!e.target.closest('details.stm'))document.querySelectorAll('#dlist details.stm[open]').forEach(x=>x.open=false);
  if(!e.target.closest('#dpanel,#dnum')&&!$('dpanel').hidden){$('dpanel').hidden=true;$('dnum').setAttribute('aria-expanded','false')}});
{let sx=0,sy=0,ok=false;const pg=$('v-programme');
  pg.addEventListener('touchstart',e=>{ok=!e.target.closest('.pgcar,#daymap,#dpanel,input,select,details.stm,.pgtm');if(e.touches.length===1){sx=e.touches[0].clientX;sy=e.touches[0].clientY}},{passive:true});
  pg.addEventListener('touchend',e=>{if(!ok)return;const t=e.changedTouches[0],dx=t.clientX-sx,dy=t.clientY-sy;if(Math.abs(dx)>70&&Math.abs(dy)<45){(dx<0?$('dnext'):$('dprev')).click()}},{passive:true})}
addEventListener('keydown',e=>{if(e.key!=='Escape'||document.body.dataset.v!=='programme'||$('sheet').open)return;
  if(!$('dpanel').hidden){$('dpanel').hidden=true;$('dnum').setAttribute('aria-expanded','false');$('dnum').focus()}
  document.querySelectorAll('#dlist details.stm[open]').forEach(x=>{x.open=false;x.querySelector('summary').focus()})});

/* jour affiché à l'ouverture du Programme (bouton de l'Accueil, onglet, fin du profil) :
   le jour d'aujourd'hui pendant le séjour, sinon le jour 1 (pas de date, séjour pas commencé ou terminé).
   Ouvrir une fiche ne quitte pas le Programme (fenêtre par-dessus) : on garde le jour regardé.
   Retour depuis la carte du jour en plein écran : on garde aussi le jour regardé. */
function pgDefDay(){return todayId()||plan.days[0]?.id}
let pgKeep=0;
addEventListener('hashchange',e=>{if(location.hash!=='#programme')return;const from=(e.oldURL||'').split('#')[1]||'';
  if(cFoc||Date.now()-pgKeep<1500||from==='programme'){pgKeep=0;return}
  const t=pgDefDay();if(t&&t!==day){day=t;store.set('day',day);if(profDone())renderDay()}});
if(location.hash==='#programme'){const t=pgDefDay();if(t){day=t;store.set('day',day)}}
