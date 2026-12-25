/* rubrique « Îlets et réserves marines » : Grand Cul-de-Sac marin + Petite-Terre */
const ILETS='Îlets et réserves marines';
P.forEach(p=>{if(p.ile==='Grand Cul-de-Sac marin'||[5,43,114,115].includes(p.id)){p.geo=p.ile;p.ile=ILETS}});
/* ---------- accueil (style magazine) ---------- */
const HERO=[101,26,125,139,46,134,7,145,37,146,102];
const HISLES=[['Grande-Terre',108,'Plages de sable blanc, lagons et falaises'],['Basse-Terre',46,'Forêt tropicale, cascades et volcan'],['Les Saintes',7,'Une baie, un fort et des petites routes'],['Marie-Galante',104,'Moulins, champs de canne et plages'],['La Désirade','des','Plages sauvages, cactus et réserve naturelle'],[ILETS,26,'Grand Cul-de-Sac marin et Petite-Terre']];
const HSRC={108:1,46:1,7:1,104:1,26:1,des:1};
const isleImg=id=>HSRC[id]?`<img src="${hImg(id)}" alt="" loading="lazy" decoding="async">`:IMG[id]?`<img src="${IMG[id][0][0]}" alt="" loading="lazy" decoding="async">`:illus(byId(id)||{id,nom:'',cat:'plage'},'tart').replace('<svg','<svg preserveAspectRatio="xMidYMid slice"');
let hIdx=0,hTimer=null;
const hImg=id=>'img/h/'+id+'.jpg';
const bigImg=p=>IMG[p.id]?IMG[p.id][0][0]:'';
function hCard(p,extra){return `<div class="hcw"><button class="hcard open" data-id="${p.id}"><span class="hci">${IMG[p.id]?`<img src="${bigImg(p)}" alt="" loading="lazy" decoding="async">`:illus(p,'tart')}</span><b>${esc(p.nom)}</b><small>${esc(p.lieu)}${p.lieu===p.ile?'':' · '+esc(p.ile)}</small>${extra||''}</button>${favBtn(p)}</div>`}
function renderHome(){
  const saved=profDone(),ok=P.filter(p=>!hideReason(p));
  const top=ok.filter(p=>!p.nouv&&p.note>=5).sort((a,b)=>match(b)-match(a)).slice(0,10);
  const web=ok.filter(p=>avg(webR(p))).sort((a,b)=>avg(webR(b))-avg(webR(a))||webR(b).length-webR(a).length).slice(0,10);
  $('v-accueil').innerHTML=`<div class="hhero" id="hhero">${HERO.map((id,k)=>{const p=byId(id);return `<figure class="hs${k===hIdx?' on':''}" data-k="${k}"><img src="${hImg(id)}" alt="${esc(p?p.nom:'')}" ${k?'loading="lazy"':'fetchpriority="high"'} decoding="async"></figure>`}).join('')}
   <div class="hov"><p class="hkick">Carnet de route</p><h1>Guadeloupe</h1><p class="hsub">Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante et La Désirade · ${P.length} adresses</p>
    <div class="hbtns">${saved?'<a class="btn go" href="#programme">'+(todayId()?'Voir ma journée · '+dayLabel(plan.days.find(d=>d.id===todayId())):'Voir mon programme')+'</a><a class="btn ghost" href="#profil">Mon profil</a>':'<a class="btn go" href="#profil">Préparer mon voyage</a><a class="btn ghost" href="#lieux">Explorer les lieux</a>'}</div>
    <div class="hfoot"><button class="hcap" id="hcap"></button><div class="hdots" role="tablist" aria-label="Images">${HERO.map((id,k)=>`<button role="tab" aria-label="Image ${k+1}" aria-selected="${k===hIdx}" data-k="${k}"></button>`).join('')}</div></div></div></div>
  <div class="hsec"><h2>Les îles et les îlets</h2><div class="hisl">${HISLES.map(([n,id,t])=>`<button class="hil" data-i="${n}">${isleImg(id)}<span><b>${n}</b><small>${t}</small><em>${P.filter(p=>p.ile===n).length} lieux</em></span></button>`).join('')}</div>
   </div>
  <div class="hsec"><div class="hh"><h2>Les incontournables de Marc</h2><a href="#lieux" id="htopall">Tout voir</a></div><p class="mute hnote">Les 5 étoiles de Marc, classées selon votre profil</p><div class="hrow">${top.map(p=>hCard(p,`<span class="stars" aria-label="5 étoiles sur 5">★★★★★</span>`)).join('')}</div></div>
  <div class="hsec"><div class="hh"><h2>Les mieux notées sur le web</h2></div><p class="mute hnote">Moyenne des notes trouvées sur Internet (relevé de décembre 2026).</p><div class="hrow">${web.map(p=>hCard(p,webTag(p,1))).join('')}</div></div>
  <p class="mute hnote" style="margin-top:18px">Les images sont générées par IA pour illustrer les lieux, sauf les photos transmises pour La Désirade et Petite-Terre. Chaque fiche indique de quoi il s'agit.</p>`;
  bindOpen($('v-accueil'));
  $('v-accueil').querySelectorAll('.hil').forEach(b=>b.onclick=()=>{lisl=b.dataset.i;lcat='';favOnly=false;$('q').value='';renderList();location.hash='lieux';scrollTo(0,0)});
  $('htopall').onclick=e=>{e.preventDefault();lisl='';lcat='';favOnly=false;$('q').value='';$('sort').value='note';renderList();location.hash='lieux';scrollTo(0,0)};
  $('hhero').querySelectorAll('.hdots button').forEach(b=>b.onclick=()=>{hShow(+b.dataset.k);hPlay()});
  $('hcap').onclick=()=>openSheet(HERO[hIdx]);
  let x0=null;const h=$('hhero');h.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});h.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){hShow(hIdx+(dx<0?1:-1));hPlay()}});
  hShow(hIdx);hPlay();
}
function hShow(k){const h=$('hhero');if(!h)return;hIdx=(k+HERO.length)%HERO.length;
  h.querySelectorAll('.hs').forEach(f=>f.classList.toggle('on',+f.dataset.k===hIdx));
  h.querySelectorAll('.hdots button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.k===hIdx));
  const p=byId(HERO[hIdx]);$('hcap').innerHTML=p?`${esc(p.nom)} <span aria-hidden="true">›</span>`:''}
function hPlay(){clearInterval(hTimer);if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;hTimer=setInterval(()=>{if(!document.hidden&&document.body.dataset.v==='accueil')hShow(hIdx+1)},6000)}

/* ---------- cœur favori sur les vignettes ---------- */
function favBtn(p){const on=fav.has(p.id);return `<button class="hfav" data-fav="${p.id}" aria-pressed="${on}" aria-label="${on?'Retirer des favoris':'Ajouter aux favoris'} : ${esc(p.nom)}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg></button>`}
document.addEventListener('click',e=>{const b=e.target.closest('[data-fav]');if(!b)return;e.preventDefault();e.stopPropagation();
  const id=+b.dataset.fav,p=byId(id);fav.has(id)?fav.delete(id):fav.add(id);store.set('fav',[...fav]);const on=fav.has(id);
  document.querySelectorAll('[data-fav="'+id+'"]').forEach(x=>{x.setAttribute('aria-pressed',on);x.setAttribute('aria-label',(on?'Retirer des favoris':'Ajouter aux favoris')+' : '+(p?p.nom:''))});
  if(favOnly)renderList();else{const n=fav.size,f=$('favf');if(f){f.innerHTML=favLab(n);f.setAttribute('aria-label','Mes favoris'+(n?' ('+n+')':''))}}
  toast(on?'Ajouté aux favoris ♥':'Retiré des favoris')},true);

/* ---------- bandeau de photos en tête de Lieux ---------- */
let bIdx=0,bTimer=null,bKey=null,BAN=[];
function banPick(){const sc=p=>avg(webR(p))||p.note||0,has=p=>!!IMG[p.id];
  if(lisl)return P.filter(p=>p.ile===lisl&&has(p)).sort((a,b)=>sc(b)-sc(a)).slice(0,8);
  const by=ISLES.map(i=>P.filter(p=>p.ile===i&&has(p)).sort((a,b)=>sc(b)-sc(a))),out=[];
  for(let r=0;r<4;r++)by.forEach(l=>{if(l[r]&&out.length<12)out.push(l[r])});return out}
function renderBan(){const el=$('lban');if(!el)return;const key=lisl+'|'+P.length;if(key===bKey)return;bKey=key;BAN=banPick();bIdx=0;clearInterval(bTimer);
  if(!BAN.length){el.innerHTML='';return}
  const t=lisl||'Toutes les îles',n=lisl?P.filter(p=>p.ile===lisl).length:P.length;
  el.innerHTML=`<div class="lban" id="lbanr" aria-roledescription="carrousel" aria-label="Photos : ${esc(t)}">${BAN.map((p,k)=>`<figure class="hs${k?'':' on'}" data-k="${k}"><img src="${IMG[p.id][0][0]}" alt="${esc(IMG[p.id][0][1])}" ${k?'loading="lazy"':''} decoding="async"></figure>`).join('')}<i class="lxai" id="lbbadge" title="Image générée par IA">IA</i>
   <div class="lbov"><h2>${esc(t)}</h2><p>${n} lieux</p><div class="lbfoot"><button class="hcap" id="lbcap"></button><div class="hdots">${BAN.map((p,k)=>`<button aria-label="Photo ${k+1} sur ${BAN.length}" aria-selected="${!k}" data-k="${k}"></button>`).join('')}</div></div></div></div>`;
  const r=$('lbanr');r.querySelectorAll('.hdots button').forEach(b=>b.onclick=()=>{bShow(+b.dataset.k);bPlay()});
  $('lbcap').onclick=()=>openSheet(BAN[bIdx].id);
  let x0=null;r.addEventListener('touchstart',e=>x0=e.touches[0].clientX,{passive:true});r.addEventListener('touchend',e=>{if(x0===null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>40){bShow(bIdx+(dx<0?1:-1));bPlay()}});
  bShow(0);bPlay()}
function bShow(k){const r=$('lbanr');if(!r||!BAN.length)return;bIdx=(k+BAN.length)%BAN.length;
  r.querySelectorAll('.hs').forEach(f=>f.classList.toggle('on',+f.dataset.k===bIdx));
  r.querySelectorAll('.hdots button').forEach(b=>b.setAttribute('aria-selected',+b.dataset.k===bIdx));
  const p=BAN[bIdx];$('lbcap').innerHTML=`${esc(p.nom)}${lisl?'':' · '+esc(p.ile)} <span aria-hidden="true">›</span>`;$('lbbadge').hidden=!/IA/.test(IMG[p.id][0][2])}
function bPlay(){clearInterval(bTimer);if(BAN.length<2||matchMedia('(prefers-reduced-motion: reduce)').matches)return;bTimer=setInterval(()=>{if(!document.hidden&&document.body.dataset.v==='lieux')bShow(bIdx+1)},6000)}

/* ---------- en-tête de Lieux simplifié : profil repliable, favoris et tri en icônes ---------- */
const HEART='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg>';
const favLab=n=>HEART+(n?`<span class="cnt">${n}</span>`:'');
const SORTS=[['pref','Recommandés pour vous','Selon votre profil : envies, rythme, budget'],['pluie','À l\'abri d\'abord','Mode pluie : lieux couverts en premier'],['note','Mieux notés par Marc','Les 5 étoiles du tableau en premier'],['web','Mieux notés sur le web','Moyenne des notes trouvées sur Internet'],['prix','Prix croissant','Les lieux gratuits en premier'],['nom','A → Z','Par ordre alphabétique']];
function sortSync(){const v=$('sort').value,o=SORTS.find(x=>x[0]===v)||SORTS[0],b=$('sortb');if(!b)return;b.setAttribute('aria-label','Trier : '+o[1]);b.title='Trier : '+o[1];b.classList.toggle('on',v!=='pref'&&!(pluie&&v==='pluie'))}
function sortMenu(open){const m=$('sortm'),b=$('sortb');if(open===undefined)open=m.hidden;
  if(open){const v=$('sort').value;m.innerHTML=`<p class="smh">Trier les lieux</p>`+SORTS.filter(x=>x[0]!=='pluie'||pluie).map(([k,t,d])=>`<button role="menuitemradio" aria-checked="${k===v}" data-s="${k}"><b>${t}</b><small>${d}</small></button>`).join('');
    m.querySelectorAll('[data-s]').forEach(x=>x.onclick=()=>{$('sort').value=x.dataset.s;sortMenu(false);renderList();b.focus()});}
  m.hidden=!open;b.setAttribute('aria-expanded',open);if(open)(m.querySelector('[aria-checked=true]')||m.querySelector('button')).focus()}
$('sortb').onclick=e=>{e.stopPropagation();sortMenu()};
document.addEventListener('click',e=>{const m=$('sortm');if(m&&!m.hidden&&!e.target.closest('#sortm'))sortMenu(false)});
document.addEventListener('keydown',e=>{const m=$('sortm');if(e.key==='Escape'&&m&&!m.hidden){sortMenu(false);$('sortb').focus()}});
$('profd').addEventListener('toggle',()=>store.set('profd',$('profd').open));
