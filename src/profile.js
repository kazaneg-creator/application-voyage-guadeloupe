/* ---------- profil : récit plein écran + carte d'embarquement ---------- */
/* nouvelles questions du programme individualisé (20/12/2026) */
QS.push({k:'enfants',t:'Âge du plus jeune enfant',o:[['6-12','6 à 12 ans','Pas de randonnée difficile au programme.',1],['moins6','Moins de 6 ans','Randos de 1 h au plus, pause de 2 h à midi (sieste), retour au logement avant 17 h 30, 30 min de route en moins par jour.'],['ados','Ados (13 ans et plus)','Sorties en mer mises en avant, soirées possibles.']]},
 {k:'lever',t:'À quelle heure démarrer la journée ?',o:[['normal','Vers 8 h 30','',1],['tot','Lève-tôt : 7 h 30','Randos et sites très fréquentés avant la chaleur et la foule.'],['tard','Grasse matinée : 10 h','Des journées plus courtes.']]},
 {k:'vol',t:'Heure du vol retour',o:[['','Non indiquée','',1]]});
Object.assign(DEF,{enfants:'6-12',lever:'normal',vol:''});
const PQ=k=>QS.find(q=>q.k===k);
const PLAB=(k,v)=>{if(k==='vol'){const t=v??prefs.vol;return t?t.replace(':',' h '):'Non indiquée'}const o=(PQ(k).o.find(o=>o[0]===(v??prefs[k]))||PQ(k).o[0]);return o[1]};
const STIMG={famille:2,couple:37,amis:64,solo:24,doux:42,sportif:51,serre:29,confort:61,calme:28,equilibre:33,intense:22,mer:108,rando:46,gout:59,cult:66};
const STIMGK={physique:{moyen:49},budget:{moyen:2}};
const imgOf=id=>IMG[id]?IMG[id][0][0]:'';
const tileImg=(k,v)=>imgOf((STIMGK[k]&&STIMGK[k][v])||STIMG[v]);
const ENV=[['mer','Plages','Lagons, îlets, snorkeling'],['rando','Randos','Cascades, forêt, volcan'],['gout','Saveurs','Bokits, marchés, restos créoles'],['cult','Culture et soirées','Histoire, rhum, léwoz']];
const HEARTP='<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.9 1.2 5.4 3.1 1.5-1.9 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/>';
const heartSvg=on=>`<svg viewBox="0 0 24 24" aria-hidden="true" class="${on?'on':''}">${HEARTP}</svg>`;
/* coups de cœur (0 à 3 par thème) -> répartition en % (pas de 5, total 100) */
function coeurs(){if(prefs.coeurs)return prefs.coeurs;const w=prefs.interets,mx=Math.max(...Object.values(w)),mn=Math.min(...Object.values(w));
  return Object.fromEntries(GROUPS.map(g=>[g[0],mx===mn?2:Math.round(w[g[0]]/mx*3)]))}
function setCoeurs(c){prefs.coeurs=c;const t=Object.values(c).reduce((a,b)=>a+b,0),w={};
  if(!t)GROUPS.forEach(g=>w[g[0]]=25);else{let acc=0;GROUPS.forEach(g=>{w[g[0]]=Math.round(c[g[0]]/t*20)*5;acc+=w[g[0]]});
    if(acc!==100){const k=GROUPS.map(g=>g[0]).sort((a,b)=>c[b]-c[a])[0];w[k]+=100-acc}}
  prefs.interets=w;store.set('prefs2',prefs)}
function envHTML(x){const c=coeurs(),w=prefs.interets;return `<div class="env">${ENV.map(e=>`<div class="envc${c[e[0]]?' lit':''}" style="--im:url(${imgOf(STIMG[e[0]])})">
  <button type="button" class="envp" data-cyc="${e[0]}" aria-label="${e[1]} : ${c[e[0]]} cœur${c[e[0]]>1?'s':''} sur 3, toucher pour en ajouter"><b>${e[1]}</b><span>${e[2]}</span></button>
  <div class="envh" role="group" aria-label="${e[1]}">${[1,2,3].map(n=>`<button type="button" data-hk="${e[0]}" data-hn="${n}" aria-label="${n} cœur${n>1?'s':''}" aria-pressed="${c[e[0]]>=n}">${heartSvg(c[e[0]]>=n)}</button>`).join('')}</div>
  <output data-ep="${e[0]}">${w[e[0]]} %</output></div>`).join('')}</div>`}
function bindEnv(root,after){const upd=()=>{const c=coeurs(),w=prefs.interets;ENV.forEach(e=>{const k=e[0];root.querySelector(`[data-ep=${k}]`).textContent=w[k]+' %';
    root.querySelectorAll(`[data-hk=${k}]`).forEach(b=>{const on=c[k]>=+b.dataset.hn;b.setAttribute('aria-pressed',on);b.querySelector('svg').classList.toggle('on',on)});
    const card=root.querySelector(`[data-cyc=${k}]`);card.parentNode.classList.toggle('lit',c[k]>0);card.setAttribute('aria-label',`${e[1]} : ${c[k]} cœur${c[k]>1?'s':''} sur 3, toucher pour en ajouter`)});after&&after()};
  root.querySelectorAll('[data-hk]').forEach(b=>b.onclick=()=>{const c={...coeurs()},k=b.dataset.hk,n=+b.dataset.hn;c[k]=c[k]===n?n-1:n;setCoeurs(c);upd()});
  root.querySelectorAll('[data-cyc]').forEach(b=>b.onclick=()=>{const c={...coeurs()},k=b.dataset.cyc;c[k]=(c[k]+1)%4;setCoeurs(c);upd();b.parentNode.classList.remove('pop');void b.offsetWidth;b.parentNode.classList.add('pop')})}
/* portrait du voyageur */
const PNAME={mer:['Amoureux du lagon','Amoureux·se du lagon'],rando:['Aventuriers des cascades','Aventurier·e des cascades'],gout:['Gourmets créoles','Gourmet créole'],cult:['Curieux de culture','Curieux·se de culture'],mix:['Explorateurs touche-à-tout','Explorateur·rice touche-à-tout']};
const PSUF={famille:' en famille',couple:' en duo',amis:' entre amis',solo:' en solo'};
const RTAG={calme:'Tou dousman : une belle découverte par jour, le reste les pieds dans l\'eau.',equilibre:'Le bon dosage : 2 ou 3 temps forts par jour, et une pause aux heures chaudes.',intense:'Départ à l\'aube : tu veux tout voir, et tu as raison.'};
const BTAG={serre:'Les trésors gratuits d\'abord : plages, randos, marchés.',moyen:'1 ou 2 belles sorties payantes, le reste en liberté.',confort:'Catamaran, plongée, Petite-Terre : tu te fais plaisir.'};
const FTAG={doux:'Balades faciles, sans grosse randonnée.',moyen:'Jusqu\'à 2 à 3 h de marche.',sportif:'La Soufrière et les grandes randos au menu.'};
function persona(){const w=prefs.interets,ks=GROUPS.map(g=>g[0]).sort((a,b)=>w[b]-w[a]),top=w[ks[0]]-w[ks[3]]<=10?'mix':ks[0];
  return {k:top,name:PNAME[top][prefs.profil==='solo'?1:0]+PSUF[prefs.profil],tag:RTAG[prefs.rythme]+' '+BTAG[prefs.budget]+' '+FTAG[prefs.physique]}}
function top3(){const L=P.filter(p=>!p.na&&!hideReason(p)&&IMG[p.id]).map(p=>({p,m:match(p)})).sort((a,b)=>b.m-a.m),out=[],gs=new Set();
  for(const x of L){if(out.length>=3)break;const g=grpOf(x.p.cat);if(gs.has(g)&&L.length>6&&out.length<2)continue;gs.add(g);out.push(x)}
  for(const x of L){if(out.length>=3)break;if(!out.includes(x))out.push(x)}return out}
const PICON={mer:'<path d="M2 16c2 0 2-1.5 4-1.5S8 16 10 16s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5M2 20c2 0 2-1.5 4-1.5S8 20 10 20s2-1.5 4-1.5 2 1.5 4 1.5 2-1.5 4-1.5"/><circle cx="16" cy="7" r="3"/>',rando:'<path d="m3 20 6-10 4 6 3-4 5 8z"/><path d="M14 4v4"/>',gout:'<path d="M4 11h16a8 8 0 0 1-16 0z"/><path d="M9 4c0 2 2 2 2 4M14 4c0 2 2 2 2 4"/>',cult:'<path d="M9 18V5l11-2v13"/><circle cx="6" cy="18" r="3"/><circle cx="17" cy="16" r="3"/>',mix:'<circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-2 5-5 2 2-5z"/>'};
const picon=k=>`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true">${PICON[k]}</svg>`;
const fmtDate=d=>d?new Date(d+'T12:00').toLocaleDateString('fr-FR',{day:'numeric',month:'short',year:'numeric'}):'À choisir';
const seasonOf=d=>{const m=+d.slice(5,7);return m>=7&&m<=11?'hivernage':m===5||m===6?'mai':'careme'};
function setDate(v){plan.date=v||null;savePlan();if(v)prefs.saison=seasonOf(v),store.set('prefs2',prefs);renderDay()}

/* ---------- le récit : 7 écrans plein écran ---------- */
const STN=8;let stFirst=false;
const SBG=['img/h/102.jpg','img/h/37.jpg','img/h/108.jpg','img/h/26.jpg','img/h/46.jpg','img/h/7.jpg','img/h/101.jpg','img/h/125.jpg','img/h/104.jpg'];
function tiles(k){return `<div class="stt" role="radiogroup" aria-label="${esc(PQ(k).t)}">${PQ(k).o.map(o=>`<button type="button" class="sttile" role="radio" data-k="${k}" data-v="${o[0]}" aria-checked="${prefs[k]===o[0]}" style="--im:url(${tileImg(k,o[0])})"><b>${esc(o[1])}${o[3]?' <i class="rec">★</i>':''}</b><span>${esc(o[2])}</span></button>`).join('')}</div>`}
const STQ=[
 ()=>`<p class="stk">Byenvini !</p><h2>Quel est ton profil ?</h2><p class="stl">6 petites questions et quelques détails, une minute, et le carnet dessine un programme à ta mesure. Tu pourras tout changer ensuite.</p>
   <ul class="stp"><li>${picon('mix')}<span>Un portrait de voyageur rien qu'à toi</span></li><li>${picon('mer')}<span>Les lieux classés selon tes envies</span></li><li>${picon('rando')}<span>Un programme jour par jour, modifiable</span></li></ul>
   <button type="button" class="stlink" id="wfast">Pas le temps ? Je prends les choix recommandés ★</button>`,
 ()=>{const N=prefs.nbj||plan.days.length||NBDEF();return `<p class="stk">Étape 1 · Ton séjour</p><h2>Tu pars quand, et combien de temps ?</h2>
   <label class="stf1"><span>Date d'arrivée <small>(facultatif)</small></span><input type="date" id="wdate" value="${plan.date||''}"></label><p class="sts" id="wseas">${plan.date?'Saison : '+esc(PLAB('saison',seasonOf(plan.date)))+'. Le carnet en tient compte.':'Elle sert à écarter les lieux fermés ce jour-là et à adapter les conseils à la saison.'}</p>
   <div class="stnb"><button type="button" data-nb="-1" aria-label="Un jour de moins">−</button><output><input type="number" id="nbz" min="1" max="30" value="${N}" aria-label="Nombre de jours"><span>jours</span></output><button type="button" data-nb="1" aria-label="Un jour de plus">+</button></div>
   <p class="sts">Par défaut, ${NBDEF()} jours : la durée proposée par le carnet.</p>
   <label class="stf1"><span>Heure du vol retour <small>(facultatif)</small></span><input type="time" id="wvol" value="${prefs.vol||''}"></label><p class="sts">Rien n'est prévu le jour d'arrivée. Le dernier jour se termine 6 h avant le vol, près du logement.</p>`},
 ()=>`<p class="stk">Étape 2 · Les voyageurs</p><h2>Avec qui pars-tu ?</h2>${tiles('profil')}<div id="wkids"${prefs.profil==='famille'?'':' hidden'}><p class="stl">Âge du plus jeune enfant :</p>${kidTiles()}</div>`,
 ()=>`<p class="stk">Étape 3 · Tes envies</p><h2>Qu'est-ce qui te fait vibrer ?</h2><p class="stl">Jusqu'à 3 cœurs par thème. Touche une photo pour ajouter un cœur.</p>${envHTML('s')}`,
 ()=>`<p class="stk">Étape 4 · La forme</p><h2>Côté marche, tu es plutôt…</h2>${tiles('physique')}`,
 ()=>`<p class="stk">Étape 5 · Le budget</p><h2>Pour les activités, tu prévois…</h2>${tiles('budget')}`,
 ()=>`<p class="stk">Étape 6 · Le rythme</p><h2>Et tes journées, à quel tempo ?</h2>${tiles('rythme')}`,
 ()=>`<p class="stk">Étape 7 · Derniers détails <small>(facultatif)</small></p><h2>Quelques réglages</h2><p class="stl">Les choix ★ sont déjà cochés. Change seulement ce qui ne te correspond pas.</p>${detHTML()}`];
function kidTiles(){return `<div class="stt stkids" role="radiogroup" aria-label="Âge du plus jeune enfant">${PQ('enfants').o.map(o=>`<button type="button" class="sttile" role="radio" data-k="enfants" data-v="${o[0]}" aria-checked="${(prefs.enfants||'6-12')===o[0]}"><b>${esc(o[1])}${o[3]?' <i class="rec">★</i>':''}</b><span>${esc(o[2])}</span></button>`).join('')}</div>`}
/* écran « Derniers détails » : réglages compacts, sans passage automatique à l'écran suivant */
const DET=['lever','transport','mobilite','saison','resa','alim','photo'];
function detHTML(){const row=(k,t,opts,cur,h)=>`<div class="stdr"><span>${esc(t)}${h?`<small>${esc(h)}</small>`:''}</span><div class="stdc" role="radiogroup" aria-label="${esc(t)}">${opts.map(o=>`<button type="button" role="radio" data-dk="${k}" data-dv="${o[0]}" aria-checked="${cur===o[0]}">${esc(o[1])}${o[3]?' ★':''}</button>`).join('')}</div></div>`;
  return `<div class="stdet">${DET.map(k=>{const q=PQ(k);return row(k,q.t,q.o,prefs[k]??DEF[k],k==='saison'&&plan.date?'d\'après ta date d\'arrivée':'')}).join('')}${row('rep','Répartition sur le séjour',REP.map((r,i)=>[r[0],r[1],'',i===0]),prefs.rep||'eq','')}</div>`}
function stBar(n){return `<div class="stbar" aria-hidden="true">${[...Array(STN)].map((_,i)=>`<i class="${i<n?'d':i===n?'c':''}"></i>`).join('')}</div>`}
function story(n){
  if(n===0&&!$('pwz').querySelector('.sto'))stFirst=!profDone();
  const d=$('pwz');
  d.innerHTML=`<div class="sto" style="--bg:url(${SBG[n]})"><div class="stbg"></div>
   <div class="sttop">${stBar(n)}<button type="button" class="stx" id="wskip" aria-label="Fermer : garder mes réponses et compléter avec les choix recommandés"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
   <div class="scx" role="group" aria-label="Écran ${n+1} sur ${STN}">${STQ[n]()}</div>
   <div class="stfoot">${n?'<button type="button" class="stbtn ghost" id="wprev">Retour</button>':'<span></span>'}<button type="button" class="stbtn go" id="wnext">${n===0?'C\'est parti':n===STN-1?'Révéler mon portrait':'Suivant'}</button></div>
   <p class="stai">Images générées par IA</p></div>`;
  const go=()=>{if(n<STN-1)story(n+1);else reveal()};
  $('wnext').onclick=go;$('wprev')&&($('wprev').onclick=()=>story(n-1));$('wskip').onclick=stClose;$('wfast')&&($('wfast').onclick=stClose);
  d.querySelectorAll('.sttile').forEach(b=>b.onclick=()=>{prefs[b.dataset.k]=b.dataset.v;store.set('prefs2',prefs);d.querySelectorAll(`.sttile[data-k="${b.dataset.k}"]`).forEach(x=>x.setAttribute('aria-checked',x===b));clearTimeout(story.t);
    if(b.dataset.k==='profil'){const w=$('wkids');if(w)w.hidden=b.dataset.v!=='famille';if(b.dataset.v==='famille'){w.scrollIntoView({behavior:'smooth',block:'nearest'});return}}story.t=setTimeout(()=>{if(b.isConnected)go()},420)});
  if(n===1){const inp=$('nbz'),set=v=>{v=Math.max(1,Math.min(30,(v|0)||1));inp.value=v;prefs.nbj=v;store.set('prefs2',prefs)};
    d.querySelectorAll('[data-nb]').forEach(b=>b.onclick=()=>set(+inp.value+ +b.dataset.nb));inp.onchange=()=>set(+inp.value);
    $('wvol').onchange=e=>{prefs.vol=e.target.value||'';store.set('prefs2',prefs)};
    $('wdate').onchange=e=>{setDate(e.target.value);$('wseas').textContent=e.target.value?'Saison : '+PLAB('saison')+'. Le carnet en tient compte.':'Elle sert à écarter les lieux fermés ce jour-là.'}}
  if(n===3)bindEnv(d);
  if(n===7)d.querySelectorAll('[data-dk]').forEach(b=>b.onclick=()=>{prefs[b.dataset.dk]=b.dataset.dv;store.set('prefs2',prefs);d.querySelectorAll(`[data-dk="${b.dataset.dk}"]`).forEach(x=>x.setAttribute('aria-checked',x===b))});
  wzShow(true);d.querySelector('.scx').focus?.();
}
/* profil réalisé = parcours terminé ou fermé (les choix ★ complètent) ; les anciens profils terminés ont prefs.coeurs */
function profDone(){const v=store.get('profok',null);return v!=null?!!v:!!(store.get('prefs2',null)||{}).coeurs}
/* avant le profil, pas de programme : ajouter un lieu invite à faire le profil, et le lieu est gardé en favori */
function progGate(ids){if(profDone())return true;let n=0;ids.forEach(id=>{if(!fav.has(id)){fav.add(id);n++}});store.set('fav',[...fav]);profInvite(n?ids.length:0);return false}
function profInvite(kept){const sh=$('sheet');if(sh.open)sh.close();
  sh.innerHTML=`<div class="body"><h2 style="margin:0 0 8px">D'abord, ton profil</h2>
   <p style="margin:0">Ton programme se construit à partir de ton profil : 6 petites questions, une minute.${kept?` ${kept>1?'Ces lieux sont gardés':'Ce lieu est gardé'} dans tes favoris : tu pourras ${kept>1?'les':'l\'y'} ajouter ensuite.`:''}</p>
   <div class="row" style="margin-top:14px"><button class="btn go" id="pingo">Faire mon profil</button><button class="btn" id="pinx">Plus tard</button></div></div>`;
  $('pinx').onclick=()=>sh.close();$('pingo').onclick=()=>{sh.close();location.hash='profil'};sh.showModal()}
function stSave(){if(!prefs.coeurs)prefs.coeurs=coeurs();store.set('prefs2',prefs);store.set('profok',true);renderQ();refresh();setNbDays(prefs.nbj||NBDEF(),true)}
/* ✕ : on garde les réponses données ; le reste vaut les choix recommandés ★ (ou le profil déjà enregistré) */
function stClose(){const first=stFirst;stSave();revealView(1);
  toast(first?'Profil enregistré : le reste suit les choix recommandés ★':'Profil enregistré')}
function reveal(){stSave();revealView(1)}
/* portrait final : aussi l'écran d'ouverture de l'onglet Profil quand le profil est fait */
function revealView(fresh){const ps=persona(),t3=top3(),d=$('pwz');
  d.innerHTML=`<div class="sto rv" style="--bg:url(${t3[0]?imgOf(t3[0].p.id):SBG[8]})"><div class="stbg"></div>
   <div class="sttop">${stBar(STN)}<button type="button" class="stx" id="wskip" aria-label="Fermer"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>
   <div class="scx"><div class="rvb">${picon(ps.k)}</div><p class="stk">Ton portrait de voyageur</p><h2 class="rvn">${esc(ps.name)}</h2><p class="stl">${esc(ps.tag)}</p>
   <p class="rvh">Tes 3 coups de cœur probables</p><div class="rvl">${t3.map((x,i)=>`<button type="button" class="rvc" data-open="${x.p.id}" style="--i:${i}"><img src="${IMG[x.p.id][0][3]||imgOf(x.p.id)}" alt=""><span><b>${esc(x.p.nom)}</b><small>${esc(x.p.geo||x.p.ile)} · ${x.m} % pour toi</small></span></button>`).join('')}</div>
   ${(()=>{const nf=P.filter(p=>fav.has(p.id)).length,nd=P.filter(p=>isDone(p.id)).length;return `<div class="rvx"><button type="button" class="rvxb" id="wfav"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/></svg><span><b>Mes favoris</b><small>${nf?nf+' lieu'+(nf>1?'x':''):'aucun pour l\'instant'}</small></span></button><button type="button" class="rvxb" id="wpass"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" stroke-dasharray="2 2"/></svg><span><b>Mon passeport</b><small>${nd} tampon${nd>1?'s':''} · défis</small></span></button></div>`})()}</div>
   <div class="stfoot col"><button type="button" class="stbtn go" id="wprog">${fresh?'Découvrir':'Voir'} mon programme</button><button type="button" class="stbtn ghost" id="wlieux">Explorer les lieux</button><button type="button" class="stlink" id="wedit">Modifier mon profil</button></div>
   <p class="stai">Images générées par IA</p></div>`;
  const out=h=>{wzShow(false);location.hash=h;scrollTo(0,0)};
  $('wskip').onclick=()=>out('accueil');$('wprog').onclick=()=>{out('programme');if(fresh)toast('Profil enregistré : programme calculé')};$('wlieux').onclick=()=>out('lieux');
  $('wedit').onclick=()=>story(0);$('wfav').onclick=lxFavSheet;$('wpass').onclick=lxPassSheet;wzShow(true);
  d.querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(+b.dataset.open));
}
wizard=n=>story(Math.min(n,STN-1));
wzShow=function(on){$('pwz').hidden=!on;$('pfull').hidden=on;document.body.classList.toggle('story',on);if(!on)$('pwz').innerHTML='';else if(!wzQuiet){if(location.hash!=='#profil')location.hash='profil';scrollTo(0,0)}};
addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('story')&&document.body.dataset.v==='profil'&&!$('sheet').open)$('wskip')?.click()});

/* ---------- carte d'embarquement (profil enregistré) ---------- */
const AFF=['vol','lever','enfants','transport','mobilite','saison','resa','alim','photo'];let affOpen=false;
const PLANE='<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/></svg>';
const CHEV='<svg class="chv" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" aria-hidden="true"><path d="m9 6 6 6-6 6"/></svg>';
function renderBP(){
  const ps=persona(),t3=top3(),N=plan.days.length,w=prefs.interets,c=coeurs();
  const f=(k,l,v)=>`<button type="button" class="bpf" data-ed="${k}"><small>${l}</small><b>${esc(v)}</b></button>`;
  $('pfull').innerHTML=`<div class="bphero" style="--bg:url(${t3[0]?imgOf(t3[0].p.id):SBG[0]})"><div class="bpin">
    <p class="stk">Bon vwayaj !</p><h2>Ta carte d'embarquement</h2><p class="bpsub">Touche une case pour la modifier.</p>
    <div class="bp" id="bp"><div class="bpt"><div><small>Départ</small><b>CHEZ TOI</b></div><span class="bpl">${PLANE}</span><div class="r"><small>Destination</small><b>GWADA</b><small>Guadeloupe</small></div></div>
     <div class="bpg">${f('date','Arrivée',fmtDate(plan.date))}${f('nbj','Durée',N+' jour'+(N>1?'s':''))}${f('profil','Voyageurs',{famille:'En famille',couple:'En couple',amis:'Entre amis',solo:'En solo'}[prefs.profil])}${f('rythme','Rythme',PLAB('rythme'))}${f('budget','Budget',PLAB('budget'))}${f('physique','Niveau',PLAB('physique'))}</div>
     <div class="bpcut" aria-hidden="true"></div>
     <div class="bps"><div><small>Passager</small><b>${esc(ps.name)}</b></div><span class="bpbar" aria-hidden="true"></span></div></div></div></div>
   <section class="pcard pers"><div class="pph">${picon(ps.k)}<div><small>Ton portrait de voyageur</small><h3>${esc(ps.name)}</h3></div></div><p>${esc(ps.tag)}</p>
    <p class="rvh">Tes 3 coups de cœur probables</p><div class="rvl in">${t3.map(x=>`<button type="button" class="rvc" data-open="${x.p.id}"><img src="${IMG[x.p.id][0][3]||imgOf(x.p.id)}" alt=""><span><b>${esc(x.p.nom)}</b><small>${esc(x.p.geo||x.p.ile)} · ${x.m} % pour toi</small></span></button>`).join('')}</div>
    <p class="mute pnote">Images générées par IA, sauf photos transmises.</p></section>
   <section class="pcard"><button type="button" class="pch" data-ed="envies"><span><h3>Tes envies</h3><small>Calculées à partir de tes coups de cœur</small></span>${CHEV}</button>
    <div class="gg">${ENV.map(e=>`<div class="gz"><span class="gl">${e[1]}</span><span class="gh">${[1,2,3].map(n=>heartSvg(c[e[0]]>=n)).join('')}</span><span class="gb"><i style="width:${w[e[0]]}%"></i></span><b>${w[e[0]]} %</b></div>`).join('')}</div></section>
   <details class="pcard affd" id="aff"${affOpen?' open':''}><summary class="pch"><span><h3>Affiner mon profil <em>facultatif</em></h3><small>Réglages par défaut (★) déjà appliqués${plan.date?', saison déduite de ta date d\'arrivée':''}. Touche pour les modifier.</small></span>${CHEV}</summary>
    <div class="affl">${AFF.map(k=>`<button type="button" class="affr" data-ed="${k}"><span>${esc(PQ(k).t)}${k==='saison'&&plan.date?'<small class="affh">d\'après ta date d\'arrivée</small>':''}</span><b>${esc(PLAB(k))}</b>${CHEV}</button>`).join('')}<button type="button" class="affr" data-ed="rep"><span>Répartition sur le séjour</span><b>${esc(repOf()[1])}</b>${CHEV}</button></div></details>
   <div class="prow"><button type="button" class="btn sea" id="qwiz">Refaire le récit</button><button type="button" class="btn" id="qreset">Revenir aux choix recommandés ★</button></div>
   <p class="mute pnote">Profil, budget, envies et niveau physique calculent le score « Pour toi » de chaque lieu. Le niveau physique et l'accessibilité masquent les sorties qui ne te conviennent pas.</p><span id="psum2" hidden></span>`;
  $('psum2').textContent=profSummary();
  $('aff').addEventListener('toggle',e=>{affOpen=e.target.open});
  $('pfull').querySelectorAll('[data-ed]').forEach(b=>b.onclick=()=>pedSheet(b.dataset.ed));
  $('pfull').querySelectorAll('[data-open]').forEach(b=>b.onclick=()=>openSheet(+b.dataset.open));
  $('qwiz').onclick=()=>story(0);
  $('qreset').onclick=()=>{prefs=JSON.parse(JSON.stringify(DEF));if(plan.date)prefs.saison=seasonOf(plan.date);store.set('prefs2',prefs);renderQ();refresh();toast('Choix recommandés rétablis')};
}
/* l'onglet Profil n'affiche plus que le parcours « Quel est ton profil ? » (demande de l'utilisateur, 20/12/2026) */
renderQ=function(){$('pfull').innerHTML='<span id="psum2" hidden></span>';$('psum2').textContent=profSummary()};
function profOpen(){if(location.hash!=='#profil'||!$('pwz').hidden)return;if(profDone())revealView();else story(0)}
addEventListener('hashchange',profOpen);setTimeout(profOpen,0);
const PEDT={vol:'Heure du vol retour',date:'Ta date d\'arrivée',nbj:'La durée du séjour',envies:'Tes envies',rep:'Répartition des activités'};
function pedSheet(k){const sh=$('sheet'),q=PQ(k);
  const done=(msg)=>{renderQ();refresh();if(msg)toast(msg)};
  let body='';
  if(k==='vol')body=`<label class="stf1 lt"><span>Heure du vol retour</span><input type="time" id="pvol" value="${prefs.vol||''}"></label><p class="mute" style="font-size:14px">Rien n'est prévu le jour d'arrivée. Le dernier jour du programme se termine 6 h avant le vol, près du dernier logement. Sans heure de vol, le dernier jour reste léger.</p><button type="button" class="btn" id="pvclr">Retirer l'heure</button>`;
  else if(k==='date')body=`<label class="stf1 lt"><span>Date d'arrivée</span><input type="date" id="pdate" value="${plan.date||''}"></label><p class="mute" style="font-size:14px">Sert à écarter les lieux fermés ce jour-là, à repérer « aujourd'hui » pendant le voyage et à déduire la saison.</p><button type="button" class="btn" id="pdclr">Retirer la date</button>`;
  else if(k==='nbj')body=nbHTML('q');
  else if(k==='envies')body=`<p class="mute" style="margin-top:0;font-size:14px">Jusqu'à 3 cœurs par thème : le carnet en déduit la répartition.</p>${envHTML('p')}`;
  else if(k==='rep')body=repHTML('p');
  else body=(q.k==='profil'||q.k==='physique'||q.k==='budget'||q.k==='rythme')?tiles(k).replace('class="stt"','class="stt lt"'):optsHTML(q);
  sh.innerHTML=`<div class="body psh"><div class="dh"><h2 id="sname">${esc(PEDT[k]||q.t)}</h2><button class="btn" id="rclose">Fermer</button></div>${body}</div>`;
  $('rclose').onclick=()=>{sh.close();if(k==='envies')done()};
  if(k==='vol'){const sv=v=>{prefs.vol=v||'';store.set('prefs2',prefs);done(v?'Heure du vol enregistrée':'Heure du vol retirée');sh.close()};$('pvol').onchange=e=>sv(e.target.value);$('pvclr').onclick=()=>sv('')}
  else if(k==='date'){$('pdate').onchange=e=>{setDate(e.target.value);done(e.target.value?'Date d\'arrivée enregistrée':'');sh.close()};$('pdclr').onclick=()=>{setDate('');done('Date d\'arrivée retirée');sh.close()}}
  else if(k==='nbj'){bindNb(sh,'q');$('nbok').addEventListener('click',()=>{sh.close();renderQ()})}
  else if(k==='envies'){bindEnv(sh);sh.addEventListener('close',()=>done(),{once:true})}
  else if(k==='rep'){bindRep(sh,'p');sh.querySelectorAll('[data-rep]').forEach(b=>b.addEventListener('click',()=>{renderQ();setTimeout(()=>sh.close(),250)}))}
  else{sh.querySelectorAll('.sttile').forEach(b=>b.onclick=()=>{prefs[k]=b.dataset.v;store.set('prefs2',prefs);sh.querySelectorAll('.sttile').forEach(x=>x.setAttribute('aria-checked',x===b));done();setTimeout(()=>sh.close(),260)});
    bindQ(sh,()=>{done();setTimeout(()=>sh.close(),260)})}
  if(!sh.open)sh.showModal()}

/* ---------- Profil : mes favoris et mon passeport (déplacés depuis l'onglet Lieux, choix de l'utilisateur, 21/12/2026) ---------- */
function lxFavSheet(){const sh=$('sheet'),L=P.filter(p=>fav.has(p.id)).sort((a,b)=>match(b)-match(a));
  sh.className='';sh.innerHTML=`<div class="body pfav"><div class="dh"><h2 id="sname">Mes favoris</h2><button class="btn" id="rclose">Fermer</button></div>
   ${L.length?`<p class="mute">${L.length} lieu${L.length>1?'x':''} gardé${L.length>1?'s':''} avec ♥, depuis les lieux, les fiches ou le Coup de foudre de l'Accueil.</p>
    <div class="lxboard pfb">${L.map(p=>lxPol({p,k:lxKm(p,lxHome())})).join('')}</div>
    <div class="prow"><button class="btn go" id="pfplace" type="button">Tout placer dans mon programme</button><button class="btn" id="pfgpx" type="button">Copier le GPX des favoris</button></div><div id="pfres"></div>`
   :`<p>Aucun favori pour l'instant. Touche ♥ sur un lieu, ou joue au Coup de foudre sur l'Accueil.</p><button class="btn go" type="button" id="pfgo">Explorer les lieux</button>`}</div>`;
  $('rclose').onclick=()=>sh.close();
  sh.querySelectorAll('[data-lxo]').forEach(b=>b.onclick=()=>openSheet(+b.dataset.lxo));
  const g=$('pfgpx');if(g)g.onclick=()=>copyGPX(P.filter(p=>fav.has(p.id)),'Mes favoris Guadeloupe');
  const pl=$('pfplace');if(pl)pl.onclick=()=>{const r=lxPlace(P.filter(p=>fav.has(p.id)).map(p=>p.id));if(r)$('pfres').innerHTML=r;const gg=$('lxdgo');if(gg)gg.onclick=()=>{sh.close();wzShow(false)}};
  const go=$('pfgo');if(go)go.onclick=()=>{sh.close();wzShow(false);lxTab('exp',1);location.hash='lieux'};
  if(!sh.open)sh.showModal();sh.scrollTop=0}
function lxPassSheet(){const sh=$('sheet');sh.className='';sh.innerHTML=`<div class="body"><div class="dh" style="justify-content:flex-end"><button class="btn" id="rclose">Fermer</button></div><section class="lxpass" id="pfpass" style="margin-top:8px"></section></div>`;
  lxPassport($('pfpass'));$('rclose').onclick=()=>sh.close();if(!sh.open)sh.showModal();sh.scrollTop=0}
