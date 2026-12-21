/* ---------- Lieux : ici et maintenant, boussole d'envies, polaroïds, tirage, passeport ---------- */
const LXN=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,' ');
const LXFAR=[5,10,20,35,60,Infinity],LXBUD=[0,10,20,40,80,Infinity],LXDUR=[60,120,240,Infinity];
const LXFARL=['≤ 5 km','≤ 10 km','≤ 20 km','≤ 35 km','≤ 60 km','Peu importe'],LXBUDL=['Gratuit','≤ 10 €','≤ 20 €','≤ 40 €','≤ 80 €','Peu importe'],LXDURL=['≤ 1 h','≤ 2 h','≤ demi-journée','Peu importe'];
const LXDEF0={x:null,y:null,far:5,bud:5,dur:3,ic:[],isl:[],com:'',t:[],nt:[],q:'',av:0};
const lxD0=()=>JSON.parse(JSON.stringify(LXDEF0));
let LX=Object.assign(lxD0(),store.get('lx',{}));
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
  afaire:'<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M9 12h6"/>',
  coeur:'<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'};
const LXIC=[['mer','Plages et mer'],['rando','Randos et nature'],['gout','Saveurs'],['cult','Culture et soirées'],['gratuit','Gratuit'],['abri','À l\'abri'],['ouvert','Ouvert maintenant'],['fav','Mes favoris'],['afaire','Pas encore fait'],['coeur','Coups de cœur de Marc']];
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
function lxNowList(){const [now]=lxRef(),H=lxHome(),mo=lxMom(now.getHours())[1],d=lxDay(),inDay=new Set(d.steps.map(s=>s.id));
  return P.filter(p=>!p.na&&!hideReason(p)&&lxIslOk(p)).map(p=>{const o=lxOpen(p,now),k=lxKm(p,H),mf=(LXMF[mo]||{})[p.cat]||0,r=rainOf(p);let s=match(p)/100+mf;
    if(o===1)s+=.2;else if(o===-1)s-=1;
    if(pluie)s+=r==='abri'?.35:r==='mi'?0:r==='eviter'?-1:-.45;
    if(k!=null)s+=Math.max(0,1-k/40)*.35;
    if(isDone(p.id))s-=.7;if(fav.has(p.id))s+=.1;if(inDay.has(p.id))s-=.15;
    return {p,s,o,k,mf,inDay:inDay.has(p.id)}}).sort((a,b)=>b.s-a.s).slice(0,8)}
function lxNow(){const el=$('lxnow'),L=lxNowList();if(!L.length){el.innerHTML='';return}
  const x=L[lxNowK%L.length],p=x.p,[now,late]=lxRef(),rn=new Date(),mo=lxMom(now.getHours()),H=lxHome(),d=lxDay(),tid=todayId(),h=hoursOf(p);
  const W=[`<li><b>Pour toi ${match(p)} %</b> selon ton profil</li>`];
  if(x.mf>0)W.push(`<li>Bon moment : ${late?'demain matin':mo[0].toLowerCase()}</li>`);
  if(x.o===1)W.push(h.k==='l'?'<li>Site en accès libre, en journée</li>':`<li>Ouvert maintenant selon les horaires trouvés${h.k==='c'?' (plusieurs sources concordent)':' [À VÉRIFIER]'}</li>`);
  else if(x.o===0)W.push('<li>Horaires [À VÉRIFIER] avant de partir</li>');
  else W.push(`<li>Probablement fermé ${late?'demain à 9h30':'à cette heure'} selon les horaires trouvés : à garder pour plus tard</li>`);
  if(x.k!=null)W.push(`<li>Environ ${Math.round(x.k)} km à vol d'oiseau de ${esc(H.nom)}</li>`);
  if(pluie)W.push(`<li>${rainOf(p)==='abri'?'À l\'abri de la pluie':'Pluie signalée : vérifie la météo sur place'}</li>`);
  if(fav.has(p.id))W.push('<li>Dans tes favoris</li>');
  if(x.inDay)W.push(`<li>Déjà prévu au ${esc(dayLabel(d))}</li>`);
  if(isDone(p.id))W.push('<li>Déjà fait</li>');
  const ctx=`${late?'Demain matin':esc(mo[0])} · ${late?'il est '+hm(rn.getHours()*60+rn.getMinutes()):hm(now.getHours()*60+now.getMinutes())} · ${pluie?'il pleut':'pas de pluie signalée'}${H?' · depuis '+esc(H.nom):''}${late?'<small>Il est tard : voici une idée pour demain matin.</small>':''}`;
  el.innerHTML=`<div class="lxnimg">${IMG[p.id]?`<img src="${bigImg(p)}" alt="" draggable="false">`:illus(p,'tart')}${lxAi(p)}<span class="lxtape lxhand">Ici et maintenant</span><span class="lxsx yes">J'aime</span><span class="lxsx no">Une autre</span><span class="lxswh" aria-hidden="true">← glisse →</span></div>
   <div class="lxnc"><p class="lxctx">${ctx}${tid?'':`<small>Voyage pas encore commencé : je pars du logement du ${esc(dayLabel(d))}.</small>`}</p>
    <h2 class="lxnt">${esc(p.nom)}</h2><p class="lxnm">${esc(p.lieu)}${p.lieu===p.ile?'':' · '+esc(p.ile)} · ${esc(p.duree||'Durée [À VÉRIFIER]')} · ${lxTarif(p)}</p>
    ${lxWord(p,'lxhand')}
    <details class="lxwhy"><summary>Pourquoi lui ?</summary><ul>${W.join('')}</ul><p>Suggestion calculée par l'application (recommandé), pas un avis vérifié.</p></details>
    <div class="lxna"><button class="btn go" data-lxo="${p.id}">Découvrir le lieu</button><button class="btn ghost" id="lxnext" type="button">Une autre idée <small>${lxNowK%L.length+1}/${L.length}</small></button>${favBtn(p)}<button class="lxadd" data-lxadd="${p.id}" type="button" aria-label="Ajouter ${esc(p.nom)} au programme" title="Ajouter au programme">+</button></div>
   </div>`}

/* ---------- phrase libre ---------- */
const LXSTOP=new Set('je j tu il elle on nous vous un une des de du la le les l d a au aux et ou en pour avec sans sur sous dans par pas tres plus moins peu envie veux voudrais aimerais aime faire aller voir trouver quelque chose truc endroit lieu lieux coin ce cet cette ces qui que quoi est c ai me m moi bien bon bonne belle beau joli jolie super genre style vers chez se s y'.split(' '));
const LXW=[
  [/\b(plages?|mer|baignades?|se baigner|snorkeling|tuba|plongees?|bateaux?|ilets?|lagons?|sable)\b/,'ic','mer'],
  [/\b(randos?|randonnees?|cascades?|forets?|nature|volcans?|soufriere|sentiers?|montagnes?)\b/,'ic','rando'],
  [/\b(manger|restaurants?|restos?|gouters?|saveurs?|rhums?|distilleries?|cuisine|dejeuner|diner|marches?)\b/,'ic','gout'],
  [/\b(musees?|culture|histoire|patrimoine|soirees?|danse|musique|concerts?|fetes?|sortir)\b/,'ic','cult'],
  [/\b(gratuite?s?|pas cher|sans payer)\b/,'ic','gratuit'],
  [/\b(abri|pluie|pleut|couverte?|interieur)\b/,'ic','abri'],
  [/\b(ouverte?s?|maintenant|tout de suite)\b/,'ic','ouvert'],
  [/\b(mes favoris|favoris?)\b/,'ic','fav'],
  [/\b(pas (encore )?fait|jamais fait|nouveaux?)\b/,'ic','afaire'],
  [/\b(incontournables?|coups? de coeur|meilleurs?)\b/,'ic','coeur'],
  [/\b(calmes?|tranquilles?|repos|farniente|detente|chill|paresser|lezarder|zen|reposant)\b/,'y',-.7],
  [/\b(aventures?|sportifs?|sportives?|sport|efforts?|sensations?|difficiles?|crapahuter|bouger)\b/,'y',.7],
  [/\b(court|courte|rapide|une heure|1 ?h)\b/,'dur',1],
  [/\b(demi[- ]?journee|matinee)\b/,'dur',2]];
const LXISA=[['les saintes','Les Saintes'],['saintes','Les Saintes'],['marie galante','Marie-Galante'],['desirade','La Désirade'],['grande terre','Grande-Terre'],['basse terre','Basse-Terre'],['cul de sac','Grand Cul-de-Sac marin']];
function lxCom(c){const L=P.filter(p=>p.lieu===c&&p.lat);if(!L.length)return null;return {lat:L.reduce((a,p)=>a+p.lat,0)/L.length,lon:L.reduce((a,p)=>a+p.lon,0)/L.length}}
function lxParse(raw){const s0=' '+LXN(raw).replace(/-/g,' ')+' ';let s=s0;
  Object.assign(LX,{ic:[],isl:[],com:'',t:[],nt:[],far:5,bud:5,dur:3,y:LX.y,x:LX.x,q:raw});
  const cut=re=>{s=s.replace(new RegExp(re.source,'g'),' ')};
  for(const [re,k,v] of LXW){if(re.test(s)){if(k==='ic'){if(!LX.ic.includes(v))LX.ic.push(v)}else if(k==='y'){LX.y=v;if(LX.x==null)LX.x=0}else LX[k]=v;cut(re)}}
  for(const [a,i] of LXISA)if(s.includes(' '+a+' ')){if(!LX.isl.includes(i))LX.isl.push(i);s=s.replace(' '+a+' ',' ')}
  const coms=[...new Set(P.map(p=>p.lieu))].filter(c=>c&&!LXISA.some(x=>x[1]===c)).sort((a,b)=>b.length-a.length);
  for(const c of coms){const n=' '+LXN(c).replace(/-/g,' ')+' ';if(s.includes(n)){LX.com=c;s=s.replace(n,' ');break}}
  const pr=/\b(pres|proche|proches|a cote|pas loin|autour)\b/;if(pr.test(s)){if(!LX.com&&lxHome())LX.far=1;cut(pr)}
  const m=s.match(/(\d+)\s*(e|eur|euros?)\b/)||s.match(/\b(?:moins de|max|maximum|jusqu a)\s*(\d+)\b/);
  if(m){const n=+m[1],i=LXBUD.findIndex(b=>b>=n);LX.bud=i<0?5:i;s=s.replace(m[0],' ')}
  const T=s.split(/[^a-z0-9]+/).filter(w=>w.length>2&&!LXSTOP.has(w));
  for(const w of T){const r=new RegExp('\\b'+w);(P.some(p=>r.test(LXN(p.nom+' '+p.lieu+' '+p.ile+' '+p.pres+' '+p.catL)))?LX.t:LX.nt).push(w)}
  lxSave()}

/* ---------- filtres et classement ---------- */
function lxList(){const H=lxHome(),now=new Date(),R=[],ic=LX.ic,th=ic.filter(k=>CG[k]),cc=LX.com?lxCom(LX.com):null;let hid=[],unk=0;
  for(const p of P){if(p.na)continue;const hr=hideReason(p);if(hr){hid.push(hr);continue}
    if(th.length&&!th.includes(grpOf(p.cat)))continue;
    if(ic.includes('gratuit')&&!/gratuit/i.test(p.tarif||''))continue;
    if(ic.includes('abri')&&rainOf(p)!=='abri')continue;
    if(ic.includes('ouvert')&&lxOpen(p,now)!==1)continue;
    if(ic.includes('fav')&&!fav.has(p.id))continue;
    if(ic.includes('afaire')&&isDone(p.id))continue;
    if(ic.includes('coeur')&&p.note!==5)continue;
    if(!lxIslOk(p))continue;
    if(LX.av&&lxAx(p).fa<.45)continue;
    if(cc&&(!p.lat||km(cc,p)>8))continue;
    const b=LXBUD[LX.bud];if(b!==Infinity){if(!priceOk(p)){unk++;continue}if(price(p)>b)continue}
    const dm=LXDUR[LX.dur];if(dm!==Infinity&&durMin(p.duree)>dm)continue;
    const k=lxKm(p,H),fk=LXFAR[LX.far];if(fk!==Infinity&&H&&(k==null||k>fk))continue;
    let tb=0;if(LX.t.length){const t=LXN(p.nom+' '+p.lieu+' '+p.ile+' '+p.pres+' '+p.catL),n=LXN(p.nom+' '+p.lieu),W=LX.t.map(w=>new RegExp('\\b'+w));if(!W.some(r=>r.test(t)))continue;tb=W.filter(r=>r.test(n)).length*.6}
    const a=lxAx(p),cd=LX.x==null?null:Math.hypot(a.mt-LX.x,a.fa-LX.y);
    R.push({p,k,cd,s:match(p)/100*(cd==null?1:.4)+(cd==null?0:(1-cd/2.7)*.6)-(isDone(p.id)?.05:0)+tb})}
  R.sort((a,b)=>b.s-a.s);return {R,hid,unk}}

/* ---------- boussole ---------- */
const lxPt=(x,y)=>[150+x*118,150-y*118];
function lxDial(R){const ok=new Set(R.map(x=>x.p.id)),set=LX.x!=null,[px,py]=set?lxPt(LX.x,LX.y):[150,150];
  const dots=P.filter(p=>!p.na).map(p=>{const a=lxAx(p),[x,y]=lxPt(a.jx,a.jy),near=set&&Math.hypot(a.mt-LX.x,a.fa-LX.y)<.42;
    return `<circle data-id="${p.id}" class="lxdot${ok.has(p.id)?' on':''}${near&&ok.has(p.id)?' nr':''}" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${near?5.4:3.6}" fill="${CG[grpOf(p.cat)][1]}"><title>${esc(p.nom)}</title></circle>`}).join('');
  $('lxdial').innerHTML=`<svg viewBox="0 0 300 300" id="lxdsvg" role="group" aria-label="Boussole d'envies : touche ou glisse pour choisir entre mer et terre, farniente et aventure">
   <defs><radialGradient id="lxgb" cx="50%" cy="50%" r="50%"><stop offset="0" stop-color="#fffaf0"/><stop offset="1" stop-color="#f3e6c8"/></radialGradient>
    <linearGradient id="lxgm" x1="0" x2="1"><stop offset="0" stop-color="#7cc7d8" stop-opacity=".55"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#8fc27a" stop-opacity=".55"/></linearGradient>
    <filter id="lxwc"><feTurbulence type="fractalNoise" baseFrequency=".035" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="7"/></filter></defs>
   <circle cx="150" cy="150" r="138" fill="url(#lxgb)" stroke="#c9b48a" stroke-width="1.5"/>
   <circle cx="150" cy="150" r="128" fill="url(#lxgm)" filter="url(#lxwc)"/>
   <g stroke="#b59e6e" stroke-width="1" opacity=".6"><path d="M150 18V282M18 150H282"/><circle cx="150" cy="150" r="64" fill="none" stroke-dasharray="2 5"/><circle cx="150" cy="150" r="128" fill="none"/></g>
   <g class="lxdl"><text x="150" y="13" text-anchor="middle">Aventure</text><text x="150" y="297" text-anchor="middle">Farniente</text><text x="9" y="154" text-anchor="start">Mer</text><text x="291" y="154" text-anchor="end">Terre</text></g>
   <g>${dots}</g>
   <g id="lxpuck" class="lxpuck${set?'':' idle'}" transform="translate(${px.toFixed(1)} ${py.toFixed(1)})" tabindex="0" role="button" aria-label="Aiguille de la boussole : ${esc(lxDialTxt())}. Flèches pour déplacer, Échap pour recentrer"><circle r="17" class="pk0"/><path d="M0-13l4.5 13L0 13l-4.5-13z" class="pk1"/><path d="M0-13l4.5 13h-9z" class="pk2"/><circle r="2.4" fill="#fff"/></g>
  </svg>
  <p class="lxdr lxhand" id="lxdr">${esc(lxDialTxt())}</p>${set?'<button class="lxdc" id="lxdc" type="button">Recentrer (sans préférence)</button>':''}`;
  lxDialBind()}
function lxDialTxt(){if(LX.x==null)return 'Touche le cadran pour donner ton envie';const a=LX.x,b=LX.y,w=v=>Math.abs(v)<.18?'':Math.abs(v)<.55?'plutôt ':'très ';
  const L=[];if(Math.abs(a)>=.18)L.push(w(a)+(a<0?'mer':'terre'));if(Math.abs(b)>=.18)L.push(w(b)+(b<0?'farniente':'aventure'));return L.length?L.join(' · ').replace(/^./,c=>c.toUpperCase()):'Un peu de tout'}
let lxDT=0;
function lxSetPuck(x,y,live){const r=Math.hypot(x,y);if(r>.95){x*=.95/r;y*=.95/r}LX.x=+x.toFixed(2);LX.y=+y.toFixed(2);
  const g=$('lxpuck');if(g){const [px,py]=lxPt(LX.x,LX.y);g.setAttribute('transform',`translate(${px.toFixed(1)} ${py.toFixed(1)})`);g.classList.remove('idle');$('lxdr').textContent=lxDialTxt()}
  if(live){const t=Date.now();if(t-lxDT>140){lxDT=t;lxResults(true)}}else{lxSave();lxRender()}}
function lxDialBind(){const sv=$('lxdsvg'),g=$('lxpuck');let drag=false;
  const at=e=>{const m=sv.getScreenCTM().inverse(),q=new DOMPoint(e.clientX,e.clientY).matrixTransform(m);return [(q.x-150)/118,(150-q.y)/118]};
  sv.addEventListener('pointerdown',e=>{drag=true;sv.setPointerCapture(e.pointerId);const [x,y]=at(e);lxSetPuck(x,y,true)});
  sv.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=at(e);lxSetPuck(x,y,true)});
  const end=()=>{if(!drag)return;drag=false;lxSave();lxRender()};
  sv.addEventListener('pointerup',end);sv.addEventListener('pointercancel',end);
  g.addEventListener('keydown',e=>{const st={ArrowLeft:[-.1,0],ArrowRight:[.1,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];
    if(e.key==='Escape'){e.preventDefault();e.stopPropagation();LX.x=LX.y=null;lxSave();lxRender();$('lxpuck').focus();return}
    if(!st)return;e.preventDefault();lxSetPuck((LX.x||0)+st[0],(LX.y||0)+st[1],false);$('lxpuck').focus()});
  const c=$('lxdc');if(c)c.onclick=()=>{LX.x=LX.y=null;lxSave();lxRender()}}

/* ---------- curseurs, icônes, îles ---------- */
function lxSliders(){const H=lxHome(),row=(k,lab,L,v,note,dis)=>`<label class="lxsl${dis?' dis':''}"><span class="lxslt">${lab}</span><input type="range" min="0" max="${L.length-1}" step="1" value="${v}" data-k="${k}" ${dis?'disabled':''} aria-valuetext="${esc(L[v])}" style="--v:${(v/(L.length-1)*100).toFixed(0)}%"><output>${esc(L[v])}</output><small>${note}</small></label>`;
  $('lxsls').innerHTML=row('far','Distance du logement',LXFARL,H?LX.far:5,H?'à vol d\'oiseau depuis '+esc(H.nom):'Indique ton logement dans le Programme pour l\'utiliser',!H)
   +row('bud','Budget par personne',LXBUDL,LX.bud,'tarifs connus seulement, à vérifier sur place')
   +row('dur','Durée sur place',LXDURL,LX.dur,'durées du carnet, indicatives');
  $('lxsls').querySelectorAll('input').forEach(i=>{const L={far:LXFARL,bud:LXBUDL,dur:LXDURL}[i.dataset.k];
    i.oninput=()=>{const v=+i.value;i.nextElementSibling.textContent=L[v];i.setAttribute('aria-valuetext',L[v]);i.style.setProperty('--v',(v/(L.length-1)*100).toFixed(0)+'%');LX[i.dataset.k]=v;lxResults(true)};
    i.onchange=()=>{lxSave();lxRender()}})}
function lxIcons(){$('lxicons').innerHTML=LXIC.map(([k,l],i)=>`${i===4?'<span class="lxsep" aria-hidden="true"></span>':''}<button type="button" class="lxic${CG[k]?' th':''}" data-ic="${k}" aria-pressed="${LX.ic.includes(k)}" style="${CG[k]?'--c:'+CG[k][1]:''}">${lxSvg(k)}<span>${l}</span></button>`).join('')}
let lxGB=null;
const LXIA={'Basse-Terre':[-61.72,16.13],'Grande-Terre':[-61.4,16.33],'Les Saintes':[-61.49,15.87],'Marie-Galante':[-61.27,15.93],'La Désirade':[-61.06,16.275],'Grand Cul-de-Sac marin':[-61.6,16.42],'Îlets et réserves marines':[-61.6,16.42]},LXIN={'Grand Cul-de-Sac marin':'Cul-de-Sac marin','Îlets et réserves marines':'Îlets et réserves'};
function lxIsl(R){const ok=new Set(R.map(x=>x.p.id));
  if(!lxGB){let a=[1e9,1e9,-1e9,-1e9];GP.forEach(r=>r.forEach(([x,y])=>{const [u,v]=pj(x,y);a=[Math.min(a[0],u),Math.min(a[1],v),Math.max(a[2],u),Math.max(a[3],v)]}));lxGB=a}
  const [x0,y0,x1,y1]=lxGB,w=x1-x0,h=y1-y0,pd=w*.04,s=w/340;
  const I=[...new Set(P.filter(p=>!p.na).map(p=>p.ile))].map(i=>{const L=P.filter(p=>p.ile===i&&p.lat);if(!L.length)return null;const A=LXIA[i]||[L.reduce((a,p)=>a+p.lon,0)/L.length,L.reduce((a,p)=>a+p.lat,0)/L.length],[u,v]=pj(A[0],A[1]);return {i,u,v,n:L.length}}).filter(Boolean);
  const nm=i=>LXIN[i]||i,OFF={};
  $('lxisl').innerHTML=`<p class="lxhand lxst">Les îles <small>touche pour choisir</small></p><svg viewBox="${(x0-pd).toFixed(1)} ${(y0-pd).toFixed(1)} ${(w+2*pd).toFixed(1)} ${(h+2*pd).toFixed(1)}" role="group" aria-label="Choisir les îles">
   <path d="${coast}" fill="#efe0bd" stroke="#c9b48a" stroke-width="${(1*s).toFixed(2)}"/>
   ${P.filter(p=>p.lat&&!p.na).map(p=>{const [u,v]=pj(p.lon,p.lat);return `<circle cx="${u.toFixed(1)}" cy="${v.toFixed(1)}" r="${((ok.has(p.id)?2.6:1.6)*s).toFixed(2)}" fill="${ok.has(p.id)?CG[grpOf(p.cat)][1]:'#b9ad93'}"/>`}).join('')}
   ${I.map(o=>{const on=LX.isl.includes(o.i),t=nm(o.i),tw=(t.length*6.2+16)*s,th=18*s,[dx,dy]=(OFF[o.i]||[0,0]).map(v=>v*s);
     return `<g class="lxil" data-i="${esc(o.i)}" role="button" tabindex="0" aria-pressed="${on}" aria-label="${esc(o.i)}" transform="translate(${(o.u+dx).toFixed(1)} ${(o.v+dy).toFixed(1)})"><rect x="${(-tw/2).toFixed(1)}" y="${(-th/2).toFixed(1)}" width="${tw.toFixed(1)}" height="${th.toFixed(1)}" rx="${(th/2).toFixed(1)}"/><text y="${(4*s).toFixed(1)}" text-anchor="middle" font-size="${(11*s).toFixed(1)}">${esc(t)}</text></g>`}).join('')}
  </svg>`}

/* ---------- polaroïds ---------- */
function lxPol(x){const p=x.p,rot=(rnd(p.id*13+1)()*6-3).toFixed(1),dn=isDone(p.id);
  return `<figure class="pol${dn?' pdone':''}" style="--r:${rot}deg"><button class="polb" type="button" data-lxo="${p.id}" aria-label="Découvrir : ${esc(p.nom)}"><span class="poli">${thumb(p)}${lxAi(p)}</span>
   <figcaption><b class="lxhand">${esc(p.nom)}</b><small>${esc(p.lieu)} · ${esc(p.duree||'durée ?')}${x.k!=null?' · '+Math.round(x.k)+' km':''}</small><small class="ppct">Pour toi ${match(p)} %</small></figcaption></button>
   ${favBtn(p)}${p.note===5?'<span class="pstamp">Coup de cœur</span>':''}${dn?'<span class="pstamp pdn">Fait</span>':''}</figure>`}
function lxChips(){const C=[];LX.ic.forEach(k=>C.push(['ic:'+k,lxIcL(k)]));LX.isl.forEach(i=>C.push(['isl:'+i,i]));
  if(LX.com)C.push(['com','Autour de '+LX.com+' (8 km)']);if(LX.x!=null)C.push(['dial',lxDialTxt()]);if(LX.av)C.push(['av','Aventure seulement']);
  if(LX.far<5&&lxHome())C.push(['far',LXFARL[LX.far]+' du logement']);if(LX.bud<5)C.push(['bud',LXBUDL[LX.bud]]);if(LX.dur<3)C.push(['dur',LXDURL[LX.dur]]);
  LX.t.forEach(w=>C.push(['t:'+w,'« '+w+' »']));
  $('lxund').innerHTML=(C.length?`<span class="lxul">J'ai compris :</span>${C.map(([k,l])=>`<button type="button" class="lxch" data-rm="${esc(k)}" aria-label="Retirer : ${esc(l)}">${esc(l)}<span aria-hidden="true">×</span></button>`).join('')}`:'')
   +(LX.nt.length?`<span class="lxnt2">Pas compris : ${LX.nt.map(esc).join(', ')}</span>`:'')}
function lxResults(live){const {R,hid,unk}=lxList(),n=R.length;
  $('lxcount').innerHTML=n?`${n} lieu${n>1?'x':''} pour toi`:'Aucun lieu ne correspond';
  const hs=[...new Set(hid)];
  $('lxhid').textContent=(hid.length?hid.length+' masqué(s) selon ton profil ('+hs.join(', ')+'). ':'')+(unk?unk+' au tarif inconnu exclus par le budget.':'');
  const M=lxMore?R:R.slice(0,24);
  $('lxboard').innerHTML=n?M.map(lxPol).join('')+(R.length>M.length?`<button class="btn ghost lxmore" id="lxmore" type="button">Voir les ${R.length-M.length} autres</button>`:''):`<div class="lxempty"><p class="lxhand">Rien ici…</p><p>Retire un filtre, recentre la boussole ou essaie d'autres mots.</p><button class="btn" id="lxclear2" type="button">Tout effacer</button></div>`;
  if(live){const ok=new Set(R.map(x=>x.p.id));document.querySelectorAll('#lxdial .lxdot').forEach(c=>{const id=+c.dataset.id,a=lxAx(byId(id)),nr=LX.x!=null&&ok.has(id)&&Math.hypot(a.mt-LX.x,a.fa-LX.y)<.42;c.classList.toggle('on',ok.has(id));c.classList.toggle('nr',nr);c.setAttribute('r',nr?5.4:3.6)});lxChips()}
  return R}

/* ---------- passeport et défis ---------- */
const LXDEFI=[['Trois plages','3 plages marquées « Fait »',3,p=>p.cat==='plage'],['Sous la surface','1 sortie en mer ou sous l\'eau',1,p=>p.cat==='marin'||p.cat==='nautique'],['Les pieds dans la trace','2 randonnées',2,p=>p.cat==='rando'],['Mémoire vivante','2 lieux de culture ou d\'histoire',2,p=>p.cat==='culture'||p.cat==='histoire'],['Papilles créoles','3 lieux de saveurs : marché, table ou dégustation',3,p=>['gouter','resto','marche'].includes(p.cat)],['Saute-îles','Des lieux faits sur 3 îles différentes',3,'isl'],['Sur les pas de Marc','5 coups de cœur de Marc',5,p=>p.note===5],['Lever de soleil','Un lever de soleil vu de tes yeux : à cocher toi-même',1,'sun']];
function lxPassport(){const D=P.filter(p=>isDone(p.id)),n=D.length,sun=store.get('lxsun',false);
  $('lxpassb').innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" stroke-dasharray="2 2"/></svg>${n} tampon${n>1?'s':''}`;
  $('lxpassb').setAttribute('aria-label',`Mon passeport : ${n} tampon${n>1?'s':''}`);
  const isl=[...new Set(P.filter(p=>!p.na).map(p=>p.ile))].map(i=>({i,L:P.filter(p=>p.ile===i&&!p.na)})).sort((a,b)=>b.L.length-a.L.length);
  const st=isl.map((o,k)=>{const d=o.L.filter(p=>isDone(p.id)),c=MAD[k%MAD.length],rot=(rnd(k*17+3)()*16-8).toFixed(0),t0=d.length?Math.min(...d.map(p=>done[p.id].t||Date.now())):0,nm=(LXIN[o.i]||o.i).toUpperCase();
    return `<figure class="lxstamp${d.length?' got':''}" style="--c:${c};--r:${rot}deg"><svg viewBox="0 0 120 120" role="img" aria-label="${esc(o.i)} : ${d.length} lieu${d.length>1?'x':''} sur ${o.L.length}"><defs><path id="lxsp${k}" d="M20 60a40 40 0 1 1 80 0"/></defs>
     <circle cx="60" cy="60" r="54" class="s0"/><circle cx="60" cy="60" r="46" class="s1"/><text class="s2"><textPath href="#lxsp${k}" startOffset="50%" text-anchor="middle">${esc(nm)}</textPath></text>
     <text x="60" y="72" text-anchor="middle" class="s3">${d.length}<tspan class="s4">/${o.L.length}</tspan></text><text x="60" y="92" text-anchor="middle" class="s5">${t0?new Date(t0).toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit'}):'à tamponner'}</text></svg></figure>`}).join('');
  const nIsl=new Set(D.map(p=>p.ile)).size;
  const df=LXDEFI.map(([t,s,g,f])=>{const v=f==='isl'?nIsl:f==='sun'?(sun?1:0):D.filter(f).length,ok=v>=g;
    return `<li class="${ok?'ok':''}"><span class="lxdm" aria-hidden="true">${ok?'✓':''}</span><div><b>${t}</b><small>${s}</small><span class="lxbar"><i style="width:${Math.min(100,v/g*100).toFixed(0)}%"></i></span></div><span class="lxdv">${Math.min(v,g)}/${g}</span>${f==='sun'?`<label class="lxsun"><input type="checkbox" id="lxsunc" ${sun?'checked':''}> vu</label>`:''}</li>`}).join('');
  const rt=sunTimes(pgDate(lxDay()));
  $('lxpass').innerHTML=`<h2 class="lxhand lxst" id="lxpasst">Mon passeport de l'archipel</h2><p class="lxpn">Un tampon par lieu marqué « Fait », dans ton programme ou sur sa fiche.${n?'':' Ton passeport attend son premier tampon.'}</p>
   <div class="lxstamps">${st}</div>
   <h3 class="lxhand lxst">Défis du séjour</h3><ul class="lxdefis">${df}</ul>
   <p class="lxpn">Lever du soleil le ${esc(pgDate(lxDay()).toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long'}))} : vers ${hm(rt.rise)} (calcul astronomique, à quelques minutes près).</p>`;
  const sc=$('lxsunc');if(sc)sc.onchange=()=>{store.set('lxsun',sc.checked);lxPassport()}}

/* ---------- tirage de cartes ---------- */
/* pile : lieux de la liste (même ordre : meilleur score en haut), sans les favoris, faits, passés ni ceux déjà au programme */
const lxInProg=()=>new Set(plan.days.flatMap(d=>d.steps.map(x=>x.id)));
const lxDeckBase=()=>lxList().R.map(x=>x.p).filter(p=>!lxPass.has(p.id)&&!fav.has(p.id)&&!isDone(p.id));
const lxDeckList=()=>{const g=lxInProg();return lxDeckBase().filter(p=>!g.has(p.id))};
const lxDeckOut=()=>{const g=lxInProg();return lxDeckBase().filter(p=>g.has(p.id)).length};
function lxDeckOpen(){const L=lxDeckList();
  lxDk={L,i:0,kept:0,prog:0,skip:0,K:[],placed:null,out:lxDeckOut()};lxDeckDraw();const d=$('lxdeck');if(!d.open)d.showModal()}
function lxCard(p,k){return `<article class="lxcard" data-k="${k}" style="--z:${3-k}"><div class="lxci">${IMG[p.id]?`<img src="${bigImg(p)}" alt="" draggable="false">`:illus(p,'tart')}${lxAi(p)}</div>
  <span class="lxsx yes">J'y vais</span><span class="lxsx no">Pas pour moi</span><span class="lxsx up">Au programme</span>
  <div class="lxcc"><h3>${esc(p.nom)}</h3><p class="lxcm">${esc(p.lieu)}${p.lieu===p.ile?'':' · '+esc(p.ile)}</p><p class="lxcm">${esc(p.duree||'Durée [À VÉRIFIER]')} · ${lxTarif(p)} · <b>Pour toi ${match(p)} %</b></p>${lxWord(p,'lxhand')}
  <button class="lxcf" type="button" data-lxo="${p.id}">Fiche complète</button></div></article>`}
function lxDeckDraw(){const d=$('lxdeck'),k=lxDk,left=k.L.length-k.i,tg=lxTarget();
  const head=`<div class="lxdh"><h2 id="lxdeckt" class="lxhand">Coup de foudre</h2><span class="lxdn">${left>0?left+' carte'+(left>1?'s':''):'Pile terminée'}</span><button class="lxdx" id="lxdx" type="button" aria-label="Fermer le tirage">×</button></div>${k.out?`<p class="lxdpg">${k.out} lieu${k.out>1?'x':''} déjà au programme ${k.out>1?'ne sont':'n\'est'} pas dans la pile</p>`:''}`;
  if(!k.L.length||left<=0){const K=k.K.map(byId).filter(Boolean);
    d.innerHTML=head+`<div class="lxdend">${K.length?`<p class="lxhand lxbig">Tes coups de foudre</p><p>${K.length} lieu${K.length>1?'x':''} gardé${K.length>1?'s':''} en favori${k.prog?` · ${k.prog} déjà ajouté${k.prog>1?'s':''} au programme`:''}${k.skip?` · ${k.skip} passé${k.skip>1?'s':''}`:''}</p>
      <div class="lxdk">${K.map(p=>lxPol({p,k:null})).join('')}</div>
      <div id="lxdplres">${k.placed||`<button class="btn go" id="lxdplace" type="button">Tout placer dans mon programme</button><p class="lxdpn">Chaque lieu va au jour dont le logement est le plus proche (ou au jour le moins chargé si aucun logement n'est indiqué). Tu pourras tout déplacer ensuite.</p>`}</div>`
     :`<p class="lxhand lxbig">${k.L.length?'Pile terminée !':'Aucune carte à tirer'}</p><p>${k.L.length?`Aucun coup de foudre cette fois${k.prog?` · ${k.prog} ajouté${k.prog>1?'s':''} au programme`:''} · ${k.skip} passé${k.skip>1?'s':''}`:'Tous les lieux de ta sélection sont déjà en favori, au programme, faits ou passés. Élargis tes filtres ou remets les cartes passées.'}</p>`}
    <div class="lxdeb">${lxPass.size?`<button class="btn" id="lxdre" type="button">Remettre les ${lxPass.size} cartes passées</button>`:''}<button class="btn ${K.length?'':'go'}" id="lxdok" type="button">Retour aux lieux</button></div></div>`;
    $('lxdx').onclick=$('lxdok').onclick=()=>d.close();const r=$('lxdre');if(r)r.onclick=()=>{lxPass.clear();store.set('lxpass',[]);lxDeckOpen()};
    const pl=$('lxdplace');if(pl)pl.onclick=()=>{k.placed=lxPlace(k.K);lxDeckDraw()};return}
  d.innerHTML=head+`<div class="lxstack" id="lxstack">${k.L.slice(k.i,k.i+3).map((p,j)=>lxCard(p,j)).reverse().join('')}</div>
   <p class="lxhint">→ J'y vais · ← Pas pour moi · ↑ Au programme <button type="button" class="lxdemo" id="lxdemo">Revoir le geste</button></p>
   <div class="lxdb"><button type="button" class="lxdbn no" id="lxdno" aria-label="Passer">${'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>'}</button>
    <button type="button" class="lxdbn up" id="lxdup" aria-label="Ajouter au programme"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>
    <button type="button" class="lxdbn yes" id="lxdyes" aria-label="Garder en favori">${lxSvg('fav')}</button></div>
   <label class="lxdd">Ajouter au programme du <select id="lxdday">${plan.days.map(x=>`<option value="${x.id}"${x.id===tg?' selected':''}>${esc(dayLabel(x))}</option>`).join('')}</select></label>`;
  $('lxdx').onclick=()=>d.close();$('lxdno').onclick=()=>lxFling('no');$('lxdyes').onclick=()=>lxFling('yes');$('lxdup').onclick=()=>lxFling('up');
  $('lxdday').onchange=e=>store.set('lxday',e.target.value);
  const c=d.querySelector('.lxcard[data-k="0"]');if(c){lxDrag(c);$('lxdemo').onclick=()=>lxDemo(c);if(!store.get('lxdemo',false)&&k.i===0)setTimeout(()=>lxDemo(c),450)}}
function lxDemo(c){if(!c.isConnected)return;store.set('lxdemo',true);if(matchMedia('(prefers-reduced-motion: reduce)').matches){toast('Glisse la carte : → j\'y vais, ← pas pour moi, ↑ au programme');return}
  const st=$('lxstack');let h=st.querySelector('.lxhandi');if(!h){h=document.createElement('span');h.className='lxhandi';h.setAttribute('aria-hidden','true');h.innerHTML='<svg viewBox="0 0 24 24"><path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.5 0-4-1-5.5-3L4 13.5a1.5 1.5 0 0 1 2.3-1.9L9 14V11"/></svg>';st.appendChild(h)}
  c.classList.remove('demo');h.classList.remove('demo');void c.offsetWidth;c.classList.add('demo');h.classList.add('demo');
  const stop=()=>{c.classList.remove('demo');h.classList.remove('demo')};c.addEventListener('pointerdown',stop,{once:true});setTimeout(stop,4300)}
function lxPlace(ids){if(!progGate(ids))return '';const out=[];for(const id of ids){const p=byId(id);if(!p)continue;const inD=plan.days.find(d=>d.steps.some(s=>s.id===id));if(inD){out.push([p,inD,1]);continue}
    const B=plan.days.map(d=>({d,b:baseOf(d)})).filter(x=>x.b&&p.lat);let d;
    if(B.length){const m=Math.min(...B.map(x=>km(x.b,p)));d=B.filter(x=>km(x.b,p)<=m+3).sort((a,b)=>a.d.steps.length-b.d.steps.length)[0].d}
    else d=plan.days.slice().sort((a,b)=>a.steps.length-b.steps.length)[0];
    d.steps.push({id,d:null,lock:true});d.mod=true;out.push([p,d,0])}
  savePlan();renderDay();const n=out.filter(x=>!x[2]).length;toast(n?n+' lieu'+(n>1?'x':'')+' ajouté'+(n>1?'s':'')+' au programme':'Déjà tous au programme');
  return `<ul class="lxdpl">${out.map(([p,d,a])=>`<li><b>${esc(dayLabel(d))}</b> ${esc(p.nom)}${a?' <small>(déjà prévu)</small>':''}</li>`).join('')}</ul><a class="btn go" href="#programme" id="lxdgo">Voir mon programme</a>`}
function lxDrag(c){let x0=0,y0=0,dx=0,dy=0,on=false;
  c.addEventListener('pointerdown',e=>{if(e.target.closest('button'))return;on=true;x0=e.clientX;y0=e.clientY;c.setPointerCapture(e.pointerId);c.classList.add('drag')});
  c.addEventListener('pointermove',e=>{if(!on)return;dx=e.clientX-x0;dy=e.clientY-y0;c.style.transform=`translate(${dx}px,${dy}px) rotate(${dx/18}deg)`;
    c.style.setProperty('--yes',Math.max(0,Math.min(1,dx/100)));c.style.setProperty('--no',Math.max(0,Math.min(1,-dx/100)));c.style.setProperty('--up',Math.max(0,Math.min(1,-dy/100))*(Math.abs(dx)<60?1:0))});
  const end=()=>{if(!on)return;on=false;c.classList.remove('drag');
    if(dy<-90&&Math.abs(dx)<90)lxFling('up');else if(dx>90)lxFling('yes');else if(dx<-90)lxFling('no');else{c.style.transform='';['--yes','--no','--up'].forEach(v=>c.style.setProperty(v,0))}dx=dy=0};
  c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end)}
function lxFling(a){const k=lxDk;if(!k||k.i>=k.L.length)return;const p=k.L[k.i],c=$('lxdeck').querySelector('.lxcard[data-k="0"]');
  if(a==='yes'){fav.add(p.id);store.set('fav',[...fav]);k.kept++;k.K.push(p.id)}
  else if(a==='no'){lxPass.add(p.id);store.set('lxpass',[...lxPass]);k.skip++}
  else if(!progGate([p.id])){k.kept++;k.K.push(p.id)}else{const dd=$('lxdday')?$('lxdday').value:lxTarget();store.set('lxday',dd);addTo(p.id,dd);k.prog++}
  k.i++;if(c){c.style.setProperty('--'+a,1);c.classList.add('fl-'+a);setTimeout(lxDeckDraw,230)}else lxDeckDraw()}

/* ---------- coup de foudre : pile visible, glisser « Ici et maintenant », bloc Accueil ---------- */
const LXLEG=`<ul class="lxleg"><li><span class="r">→</span>J'y vais <small>en favori</small></li><li><span class="l">←</span>Pas pour moi</li><li><span class="u">↑</span>Au programme</li></ul>`;
function lxFoudre(){const el=$('lxfd');if(!el)return;const L=lxDeckList(),T=L.slice(0,3);
  el.innerHTML=`<div class="lxfdt"><h2 class="lxhand" id="lxfdt">Coup de foudre</h2><p>Glisse les cartes comme sur une appli de rencontre, et trouve tes lieux en deux minutes.</p>${LXLEG}
   ${L.length?`<button class="btn go lxfgo" id="lxfgo" type="button">Commencer · ${L.length} carte${L.length>1?'s':''}</button>`:`<p class="lxfno">Toutes les cartes de ta sélection sont jouées.</p>${lxPass.size?'<button class="btn" id="lxunpass2" type="button">Remettre les cartes passées</button>':''}`}</div>
   ${T.length?`<button class="lxpile" id="lxpile" type="button" aria-label="Ouvrir Coup de foudre">${T.map((p,i)=>`<span class="lxpc" style="--i:${i}">${thumb(p)}${i===0?`<b>${esc(p.nom)}</b>`:''}</span>`).reverse().join('')}<span class="lxpih" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v7c0 4-2.5 7-6 7-2.5 0-4-1-5.5-3L4 13.5a1.5 1.5 0 0 1 2.3-1.9L9 14V11"/></svg></span></button>`:''}`;
  const pile=$('lxpile');if(pile){let x0=null;pile.addEventListener('pointerdown',e=>{x0=e.clientX});pile.addEventListener('pointerup',e=>{if(x0!=null&&Math.abs(e.clientX-x0)>20){e.preventDefault();lxDeckOpen()}x0=null})}}
function lxNowSwipe(){const im=document.querySelector('#lxnow .lxnimg');if(!im)return;let x0=0,y0=0,dx=0,on=false,id=0;
  im.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'&&e.button)return;on=true;x0=e.clientX;y0=e.clientY;dx=0;id=e.pointerId});
  im.addEventListener('pointermove',e=>{if(!on||e.pointerId!==id)return;dx=e.clientX-x0;const dy=e.clientY-y0;if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dx)<12){return}
    if(Math.abs(dx)>8&&!im.hasPointerCapture(id))im.setPointerCapture(id);im.style.transform=`translateX(${dx}px) rotate(${dx/30}deg)`;im.style.setProperty('--yes',Math.max(0,Math.min(1,dx/90)));im.style.setProperty('--no',Math.max(0,Math.min(1,-dx/90)))});
  const end=()=>{if(!on)return;on=false;const p=+($('lxnow').querySelector('[data-lxo]')||{}).dataset?.lxo;im.style.transform='';im.style.setProperty('--yes',0);im.style.setProperty('--no',0);
    if(dx>80&&p){if(!fav.has(p)){fav.add(p);store.set('fav',[...fav])}toast('♥ '+byId(p).nom+' gardé en favori');lxNowK++;lxRender()}else if(dx<-80){lxNowK++;lxNow();lxNowSwipe()}dx=0};
  im.addEventListener('pointerup',end);im.addEventListener('pointercancel',end)}
{const _rh=renderHome;renderHome=function(){_rh();const h=$('hhero');if(!h)return;const sv=LX.isl;LX.isl=[];const L=lxDeckList();LX.isl=sv;const T=L.slice(0,3),b=document.createElement('div');b.className='hsec hfd';
  b.innerHTML=`<button class="hfdb" id="hfdb" type="button"><span class="hfdp" aria-hidden="true">${T.map((p,i)=>`<span class="lxpc" style="--i:${i}">${thumb(p)}</span>`).reverse().join('')}</span>
   <span class="hfdx"><b class="lxhand">Coup de foudre</b><span>2 minutes pour trouver tes lieux : glisse les cartes comme sur une appli de rencontre.</span><em>${L.length?'Jouer · '+L.length+' cartes':'Voir mes lieux'} →</em></span></button>`;
  h.insertAdjacentElement('afterend',b);$('hfdb').onclick=()=>{if(LX.isl.length){LX.isl=[];lxSave()}location.hash='lieux';scrollTo(0,0);if(L.length)setTimeout(lxDeckOpen,200)}}}

/* ---------- rendu ---------- */
function lxResetFrom(){LX=Object.assign(lxD0(),{x:LX.x,y:LX.y});const q=$('lxq');if(q)q.value=''}
function lxRender(){
  if(typeof lisl!=='undefined'&&lisl){lxResetFrom();LX.isl=[lisl];lisl='';lxNowK=0;lxSave()}
  if(typeof lcat!=='undefined'&&lcat)lcat='';
  if(typeof favOnly!=='undefined'&&favOnly){lxResetFrom();LX.ic=['fav'];favOnly=false;lxSave()}
  if($('sort').value==='note'){lxResetFrom();LX.ic=['coeur'];$('sort').value=pluie?'pluie':'pref';lxSave()}
  lxNow();lxNowSwipe();lxFoudre();const R=lxResults();lxDial(R);lxSliders();lxIcons();lxIsl(R);lxChips();lxPassport();
  const g=$('gpxfav');if(g)g.hidden=!fav.size;const u=$('lxunpass');if(u){u.hidden=!lxPass.size;u.textContent=`Remettre les ${lxPass.size} cartes passées`}
  const q=$('lxq');if(q&&document.activeElement!==q)q.value=LX.q||''}
renderList=function(){lxRender()};
renderBan=function(){};
{const V=$('v-lieux');let qT=0;
  V.addEventListener('click',e=>{const o=e.target.closest('[data-lxo]');if(o){openSheet(+o.dataset.lxo);return}
    const a=e.target.closest('[data-lxadd]');if(a){const id=+a.dataset.lxadd,tg=lxTarget();addTo(id,tg);return}
    if(e.target.closest('#lxnext')){lxNowK++;lxNow();lxNowSwipe();return}
    if(e.target.closest('#lxfgo')||e.target.closest('#lxpile')){lxDeckOpen();return}
    if(e.target.closest('#lxunpass2')){lxPass.clear();store.set('lxpass',[]);lxRender();return}
    if(e.target.closest('#lxdgo')){$('lxdeck').close();return}
    const ic=e.target.closest('[data-ic]');if(ic){const k=ic.dataset.ic;LX.ic=LX.ic.includes(k)?LX.ic.filter(x=>x!==k):LX.ic.concat(k);lxMore=false;lxSave();lxRender();V.querySelector(`[data-ic="${k}"]`).focus();return}
    const il=e.target.closest('.lxil');if(il){lxTogIsl(il.dataset.i);return}
    const rm=e.target.closest('[data-rm]');if(rm){const k=rm.dataset.rm;
      LX.q='';if(k.startsWith('ic:'))LX.ic=LX.ic.filter(x=>x!==k.slice(3));else if(k.startsWith('isl:'))LX.isl=LX.isl.filter(x=>x!==k.slice(4));else if(k.startsWith('t:'))LX.t=LX.t.filter(x=>x!==k.slice(2));
      else if(k==='com')LX.com='';else if(k==='av')LX.av=0;else if(k==='dial')LX.x=LX.y=null;else if(k==='far')LX.far=5;else if(k==='bud')LX.bud=5;else if(k==='dur')LX.dur=3;
      lxSave();lxRender();return}
    if(e.target.closest('#lxav')){LX.av=1;lxSetPuck(LX.x==null?0:LX.x,.8,false);const r=$('lxcount');r&&r.scrollIntoView({behavior:'smooth',block:'start'});return}
    if(e.target.closest('#lxmore')){lxMore=true;lxResults();return}
    if(e.target.closest('#lxclear2')||e.target.closest('#lxclear')){LX=lxD0();$('lxq').value='';$('lxtools').hidden=true;$('lxtoolsb').setAttribute('aria-expanded','false');lxSave();lxRender();return}
    if(e.target.closest('#lxunpass')){lxPass.clear();store.set('lxpass',[]);toast('Les cartes passées reviennent dans le tirage');lxRender();return}
    if(e.target.closest('#lxtoolsb')){const t=$('lxtools'),o2=t.hidden;t.hidden=!o2;$('lxtoolsb').setAttribute('aria-expanded',o2);return}
    if(e.target.closest('#lxplay')){lxDeckOpen();return}
    if(e.target.closest('#lxpassb')){$('lxpass').scrollIntoView({behavior:'smooth',block:'start'});return}
    if(e.target.closest('[data-fav]'))setTimeout(()=>{if(LX.ic.includes('fav'))lxResults();lxPassport();const g=$('gpxfav');if(g)g.hidden=!fav.size},0)});
  V.addEventListener('keydown',e=>{const il=e.target.closest('.lxil');if(il&&(e.key==='Enter'||e.key===' ')){e.preventDefault();lxTogIsl(il.dataset.i)}});
  const q=$('lxq'),go=()=>{const v=q.value.trim();if(v)lxParse(v);else{LX.t=[];LX.nt=[];LX.q='';lxSave()}lxMore=false;lxRender()};
  q.addEventListener('input',()=>{clearTimeout(qT);qT=setTimeout(go,650)});q.addEventListener('change',()=>{clearTimeout(qT);go()});
  q.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();clearTimeout(qT);go();q.blur()}});
  document.addEventListener('keydown',e=>{if(!$('lxdeck').open||e.target.tagName==='SELECT'||$('sheet').open)return;const a={ArrowRight:'yes',ArrowLeft:'no',ArrowUp:'up'}[e.key];if(a&&lxDk&&lxDk.i<lxDk.L.length){e.preventDefault();lxFling(a)}});
  $('lxdeck').addEventListener('close',()=>{lxDk=null;lxRender()});
  document.addEventListener('click',e=>{const t=$('lxtools');if(t&&!t.hidden&&!e.target.closest('.lxtw')){t.hidden=true;$('lxtoolsb').setAttribute('aria-expanded','false')}})}
function lxTogIsl(i){LX.isl=LX.isl.includes(i)?LX.isl.filter(x=>x!==i):LX.isl.concat(i);lxNowK=0;lxMore=false;lxSave();lxRender();const g=document.querySelector(`.lxil[data-i="${CSS.escape(i)}"]`);if(g)g.focus()}
