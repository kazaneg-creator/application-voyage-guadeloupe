/* ---------- fiche d'un lieu : immersive, ticket à pictos, barre d'actions ---------- */
let fList=[],fIdx=0;
const FI={
 euro:'<path d="M17 6.5A7 7 0 1 0 17 17.5"/><path d="M4 10h9M4 14h9"/>',
 time:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 foot:'<path d="M8 3c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM6 15h4v3a2 2 0 0 1-4 0zM16 7c2 0 3 2 3 5s-1 5-3 5-3-2-3-5 1-5 3-5zM14 19h4v1a2 2 0 0 1-4 0z"/>',
 rain:'<path d="M3 12a9 9 0 0 1 18 0z"/><path d="M12 12v7a2 2 0 0 1-4 0"/>',
 tick:'<path d="M3 8a2 2 0 0 0 0 4v4h18v-4a2 2 0 0 1 0-4V4H3z" transform="translate(0 2)"/><path d="M9 6v12" stroke-dasharray="2 2"/>',
 go:'<path d="m3 11 18-8-8 18-2-8z"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 check:'<path d="m5 12 5 5 9-10"/>',
 heart:'<path d="M12 21s-7.5-4.6-9.6-9.3C.9 8.2 3 4.5 6.6 4.5c2.1 0 3.9 1.2 5.4 3.1 1.5-1.9 3.3-3.1 5.4-3.1 3.6 0 5.7 3.7 4.2 7.2C19.5 16.4 12 21 12 21z"/>',
 info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5h4"/>',
 phone:'<path d="M5 3h4l2 5-3 2a12 12 0 0 0 6 6l2-3 5 2v4a2 2 0 0 1-2 2A18 18 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
 web:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
 alert:'<path d="M12 3 2 20h20z"/><path d="M12 9v5M12 17v.5"/>',
 left:'<path d="m15 5-7 7 7 7"/>',right:'<path d="m9 5 7 7-7 7"/>',cam:'<path d="M4 7h4l2-2h4l2 2h4v12H4z"/><circle cx="12" cy="13" r="3.5"/>'};
const fi=(k,c='')=>`<svg class="fi ${c}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${FI[k]}</svg>`;
const RCOL={abri:'#2f8a3b',mi:'#d08a00',reporter:'#e06a1b',eviter:'#d93a3a'};
const RESA=[['Libre','Pas besoin de réserver'],['Conseillée','Mieux vaut réserver'],['Recommandée','Réserver à l\'avance'],['Indispensable','À réserver absolument']];
const fAlert=p=>p.ver&&/interdit|fermé|vigilance/i.test(p.ver)?p.ver:'';
function fListFrom(id){const v=document.querySelector('section.view.on');if(!v)return [id];
  const ids=[...v.querySelectorAll('[data-id],[data-open]')].map(e=>+(e.dataset.id||e.dataset.open)).filter((x,i,a)=>x&&a.indexOf(x)===i&&P.some(p=>p.id===x));
  return ids.includes(id)?ids:[id]}
const priceOk=p=>!!p.tarif&&(/gratuit/i.test(p.tarif)||/\d/.test(p.tarif));
function fCoins(p){if(!priceOk(p))return {n:-1,l:p.tarif?'À vérifier':'Non indiqué'};const v=price(p);return v===0?{n:0,l:'Gratuit'}:v<20?{n:1,l:'Petit budget'}:v<60?{n:2,l:'Budget moyen'}:{n:3,l:'Sortie plaisir'}}
function fDur(p){const m=durMin(p.duree);return {m,l:!m?'—':m<=120?'Courte visite':m<=270?'Demi-journée':'Journée'}}
function fEff(p){const d=(p.diff||'').toLowerCase();return d.startsWith('fac')?1:d.startsWith('mod')?2:d.startsWith('dif')?3:0}
function fTicket(p){const c=fCoins(p),d=fDur(p),e=fEff(p),r=rainOf(p),ct=CT[p.id],book=ct&&ct.web&&ct.k==='b';
  return `<div class="ftk" role="list">
   <div class="ftc" role="listitem">${fi('euro')}<small>Budget</small><span class="coins" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=c.n?'on':''}">€</i>`).join('')}</span><b>${c.l}</b><em>${esc(p.tarif||'—')}</em></div>
   <div class="ftc" role="listitem">${fi('time')}<small>Durée</small><span class="frise" aria-hidden="true"><i style="width:${Math.min(100,(d.m||0)/600*100)}%"></i></span><b>${d.l}</b><em>${esc(p.duree||'—')}</em></div>
   ${e?`<div class="ftc" role="listitem">${fi('foot')}<small>Effort</small><span class="dots" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=e?'on':''}"></i>`).join('')}</span><b>${esc(p.diff)}</b></div>`:''}
   <div class="ftc" role="listitem" style="--rc:${RCOL[r]}">${fi('rain','rc')}<small>S'il pleut</small><b style="color:var(--rc)">${RAINTXT[r][0]}</b></div>
   <div class="ftc" role="listitem">${fi('tick')}<small>Réservation</small><span class="dots resa" aria-hidden="true">${[1,2,3].map(i=>`<i class="${i<=p.resa?'on':''}"></i>`).join('')}</span><b>${RESA[p.resa][0]}</b>${book?`<a href="${esc(ct.web)}" target="_blank" rel="noopener">Réserver ›</a>`:''}</div>
  </div>`}
function fBadge(p){const r=webR(p),a=avg(r),n=r.reduce((s,x)=>s+(x.n||0),0),m=match(p),mk=!p.nouv&&p.note;
  if(!mk&&!a)return `<div class="fbg"><span class="fpt"><b>${m} %</b> pour toi</span></div>`;
  return `<details class="fbg"><summary>${mk?`<span class="fmk" aria-label="Note de Marc : ${p.note} sur 5">${'★'.repeat(p.note)}<i>${'★'.repeat(5-p.note)}</i><small>Marc</small></span>`:''}${a?`<span class="fwb"><b>${String(a).replace('.',',')} ★</b><small>${n.toLocaleString('fr-FR')} avis web</small></span>`:''}<span class="fpt"><b>${m} %</b> pour toi</span><span class="fmore">Sources</span></summary>
   <div class="fsrc">${mk?`<p>★ <b>Note de Marc</b> : ${p.note}/5 dans son tableau.</p>`:''}${r.map(x=>`<p><a href="${x.u}" target="_blank" rel="noopener">${esc(x.s)}</a> : ${String(x.v).replace('.',',')}/5 (${(x.n||0).toLocaleString('fr-FR')} avis)</p>`).join('')}<p><b>Pour toi</b> : score calculé selon ton profil (envies, budget, niveau, voyageurs).</p></div></details>`}
function fMini(p){if(!p.lat)return '';const isl=CISL.filter(x=>x[1]===cIsle(p)).map(x=>GP[x[0]]).flat();
  const pts=(isl.length?isl:GP.flat()).map(([lo,la])=>pj(lo,la)),[px,py]=pj(p.lon,p.lat);let x0=Math.min(...pts.map(a=>a[0]),px),x1=Math.max(...pts.map(a=>a[0]),px),y0=Math.min(...pts.map(a=>a[1]),py),y1=Math.max(...pts.map(a=>a[1]),py);
  const w=(x1-x0)*1.25+20,h=Math.max((y1-y0)*1.25+20,w*.55),cx=(x0+x1)/2,cy=(y0+y1)/2,vb=[cx-Math.max(w,h/.55)/2,cy-h/2,Math.max(w,h/.55),h],s=vb[2]/300;
  const H=uniqBases()[0],lg=H?leg(home(H),p):null,isle=cIsle(p);
  return `<button type="button" class="fmap" id="fmap" aria-label="Voir ${esc(p.nom)} sur la carte"><svg viewBox="${vb.map(v=>v.toFixed(1)).join(' ')}" class="cfsvg" style="background:${fondBg()}" aria-hidden="true"><defs><filter id="fmE"><feTurbulence type="fractalNoise" baseFrequency="${(.06/s).toFixed(3)}" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="${3*s}"/></filter></defs>
   ${fondImg(vb)}
   <g transform="translate(${px} ${py}) scale(${s})"><circle r="16" fill="#d93a5b" opacity=".2"/><path d="M0 0C-4-7-11-10-11-19A11 11 0 1 1 11-19C11-10 4-7 0 0Z" fill="#d93a5b" stroke="#fff" stroke-width="2"/><circle cy="-19" r="4" fill="#fff"/></g></svg>
   <span class="fmt"><b>${esc(isle)}</b><span>${esc(p.lieu&&p.lieu!==isle?p.lieu:'')}</span>${lg?`<span class="fmr">${lg.t==='bateau'?'Traversée en bateau depuis ton logement':'≈ '+dur(lg.min)+' de route depuis ton logement'}</span>`:'<span class="fmr">Voir sur la carte ›</span>'}</span></button>`}
function fGood(p){const h=hoursOf(p),k=HK[h.k],r=rainOf(p),ct=CT[p.id],tl=t=>t.replace(/\s/g,''),notes=sheetNotes(p);
  const row=(ic,t,b,c='')=>`<div class="fgr ${c}">${fi(ic)}<div><b>${t}</b><div>${b}</div></div></div>`;
  return `<details class="fgood"${fAlert(p)?' id="fgood"':''}><summary>${fi('info')}<span><b>Bon à savoir</b><small>Horaires, pluie, contact${p.ver?', vérifications':''}</small></span></summary>
   ${row('clock','Horaires',`<span class="rt rt-${k[1]}">${k[0]}</span> ${esc(h.t)}${h.k!=='l'?' <small class="mute">[À VÉRIFIER] avant de partir.</small>':''}`)}
   ${row('rain','S\'il pleut',`<span style="color:${RCOL[r]};font-weight:700">${RAINTXT[r][0]}.</span> ${esc(RAINX[p.id]||RAINTXT[r][1])}`)}
   ${p.ver?row('check','Vérifié le 19/12/2026',esc(p.ver),fAlert(p)?'warn':''):''}
   ${p.fix?row('info','À savoir sur place',esc(p.fix)):''}
   ${notes?`<div class="fgr">${fi('info')}<div>${notes.replace(/class="note[^"]*"/g,'class="fnote"')}</div></div>`:''}
   ${ct?row('phone','Contact',`${(ct.tel||[]).map(t=>`<a class="fln" href="tel:${tl(t)}">${esc(t)}</a>`).join(' ')}${ct.web?` <a class="fln" href="${esc(ct.web)}" target="_blank" rel="noopener">${ct.k==='b'?'Site du prestataire':'Site officiel'}</a>`:''}<small class="mute" style="display:block">Numéros et site non testés : [À VÉRIFIER].</small>`):''}
   ${p.lat?'':row('info','Pas de lieu fixe','Se renseigner sur place ou dans l\'agenda de l\'office de tourisme.')}
  </details>`}
function fPhotos(p){const L=PHOTOS[p.id];if(!L)return '';const th=L.filter(x=>x[3]),lk=L.filter(x=>!x[3]);
  return `<section class="fsec"><h3>${fi('cam')}Les vraies photos</h3>${th.length?`<div class="fph">${th.map(([u,c,cr,t])=>`<a href="https://commons.wikimedia.org/wiki/${encodeURI(u)}" target="_blank" rel="noopener"><img src="${t}" alt="${esc(c)}" loading="lazy"><span>${esc(c)}</span><small>${esc(cr)}</small></a>`).join('')}</div>`:''}
   ${lk.length?`<div class="fpl">${lk.map(([u,c,cr])=>`<a href="https://commons.wikimedia.org/wiki/${encodeURI(u)}" target="_blank" rel="noopener">${esc(c)}${cr?` <small>· ${esc(cr)}</small>`:''} ›</a>`).join('')}</div>`:''}
   <p class="fcap">Photos de Wikimedia Commons, avec leur auteur et leur licence. ${IMG[p.id]&&IMG[p.id][0][2]==='Image générée par IA'?'La grande image en tête est générée par IA pour illustrer le lieu.':''}</p></section>`}
function fCombo(p){if(!p.lat)return '';const L=P.filter(q=>q.id!==p.id&&q.lat&&!q.na&&!hideReason(q)&&IMG[q.id]&&zone(q)===zone(p)).map(q=>({q,l:leg(p,q)})).filter(x=>x.l.min<=30).sort((a,b)=>match(b.q)-match(a.q)).slice(0,3);
  if(!L.length)return '';const dj=daysOf(p.id)[0];
  return `<section class="fsec"><h3>${fi('plus')}À combiner dans la journée</h3><p class="fcap" style="margin-top:-4px">À moins de 30 min${dj?`, à ajouter au ${dayLabel(plan.days.find(d=>d.id===dj))}`:''}.</p><div class="fcb">${L.map(({q,l})=>`<div class="fcc"><button type="button" class="fco" data-fo="${q.id}"><img src="${IMG[q.id][0][3]||IMG[q.id][0][0]}" alt=""><b>${esc(q.nom)}</b><span>${l.t==='pied'?'à pied':'≈ '+dur(l.min)} · ${match(q)} %</span></button><button type="button" class="fca" data-fadd="${q.id}" aria-label="Ajouter ${esc(q.nom)} au programme">${fi('plus')}</button></div>`).join('')}</div></section>`}
function fBar(p){const dj=daysOf(p.id),isF=fav.has(p.id),dn=isDone(p.id);
  return `<div class="fbar">${p.lat?`<a class="fbt go" href="${dirUrl(p)}" target="_blank" rel="noopener">${fi('go')}<span>M'y rendre</span></a>`:''}
   <button type="button" class="fbt pg${dj.length?' on':''}" id="fprog" aria-haspopup="menu">${fi(dj.length?'check':'plus')}<span>${dj.length?dj.map(j=>'J'+j.slice(1)).join(', '):'Programme'}</span></button>
   <button type="button" class="fbt ic${isF?' on':''}" id="fv" aria-pressed="${isF}" aria-label="${isF?'Retirer des favoris':'Ajouter aux favoris'}">${fi('heart')}</button>
   <button type="button" class="fbt ic dn${dn?' on':''}" id="sdone" data-id="${p.id}" aria-pressed="${dn}" aria-label="${dn?'Déjà fait (annuler)':'Marquer comme fait'}">${fi('check')}</button>
   <div class="fdm" id="fdm" role="menu" hidden></div></div>`}
function fDayMenu(ids,anchor){const m=$('fdm');if(!m.hidden){m.hidden=true;return}
  m.innerHTML=`<p>Ajouter au programme</p>${plan.days.map(d=>{const has=ids.every(id=>d.steps.some(s=>s.id===id));return `<button type="button" role="menuitem" data-fd="${d.id}"${has?' aria-checked="true"':''}><b>${dayLabel(d)}</b><span>${has?'déjà prévu':d.steps.length+' étape'+(d.steps.length>1?'s':'')}</span></button>`}).join('')}`;
  m.hidden=false;m.querySelectorAll('[data-fd]').forEach(b=>b.onclick=()=>{let ask=0;ids.forEach(id=>{if(!ask&&addTo(id,b.dataset.fd)==='ask')ask=1});m.hidden=true;if(!ask)openSheet(fList[fIdx],1)})}
/* aucune phrase sur les photos (25/12/2026, choix de l'utilisateur) : seulement la pastille « IA » si l'image est générée ;
   un auteur à citer (licence libre) l'est en bas de la fiche */
heroOf=function(p){const im=IMG[p.id];return im?`<img class="art" src="${im[0][0]}" alt="${esc(im[0][1])}"><i class="lxai" title="Image générée par IA"${/IA/.test(im[0][2])?'':' hidden'}>IA</i>`:illus(p)};
/* restaurants dont la photo montre un bâtiment imaginé par l'IA (choix de l'utilisateur, 26/12/2026) */
const FILL=new Set([157,158]);
function fCred(p){const L=(IMG[p.id]||[]).filter(x=>!/IA|transmise/.test(x[2]));return L.length?`<p class="fcap fcred">${L.length>1?'Photos du haut':'Photo du haut'} : ${L.map(x=>esc(x[1].replace(/^Photo : /,''))+', '+esc(x[2])).join(' ; ')}.</p>`:''}
/* plusieurs photos : elles défilent toutes seules (25/12/2026, choix de l'utilisateur) ; pas de bouton ; le doigt, lui, change toujours de lieu.
   Réglage « Réduire les animations » de l'appareil : le carrousel reste à l'arrêt. */
let fCT=0,fCI=[0,0];const FCS=4500;
function fCar(d,p){clearInterval(fCT);const L=IMG[p.id],h=d.querySelector('.fhero');if(!L||L.length<2){fCI=[p.id,0];return}
  const n=L.length,ia=h.querySelector('.lxai'),im=[h.querySelector('img.art')];let k=fCI[0]===p.id?fCI[1]:0;
  h.classList.add('fcar');L.slice(1).forEach(x=>{const a=new Image();a.className='art';a.alt=x[1];a.decoding='async';a.src=x[0];im[im.length-1].after(a);im.push(a)});
  h.insertAdjacentHTML('beforeend',`<div class="fdots" aria-hidden="true">${'<i></i>'.repeat(n)}</div>`);
  const pts=[...h.querySelectorAll('.fdots i')],
    voir=()=>{fCI=[p.id,k];im.forEach((a,i)=>{a.classList.toggle('on',i===k);a.setAttribute('aria-hidden',i!==k)});pts.forEach((x,i)=>x.classList.toggle('on',i===k));ia.hidden=!/IA/.test(L[k][2])};
  voir();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
  fCT=setInterval(()=>{if(!h.isConnected||!d.open){clearInterval(fCT);return}if(document.hidden)return;const j=(k+1)%n;if(!im[j].complete)return;k=j;voir()},FCS)}
openSheet=function(id,keep){
  const p=P.find(x=>x.id===id);if(!p)return;const d=$('sheet');
  if(!keep||!fList.includes(id)){fList=fListFrom(id)}fIdx=fList.indexOf(id);
  const n=fList.length,al=fAlert(p),isle=cIsle(p),g=grpOf(p.cat);
  d.classList.add('fiche');
  d.innerHTML=`<div class="fsc" id="fsc">
   <div class="fmini" id="fmini" aria-hidden="true"><b>${esc(p.nom)}</b></div>
   <div class="hero fhero">${heroOf(p)}<div class="fhov"></div><button class="x" id="sx" aria-label="Fermer">×</button>
    ${n>1?`<div class="fnav"><button type="button" id="fprev" aria-label="Lieu précédent"${fIdx?'':' disabled'}>${fi('left')}</button><span>${fIdx+1} / ${n}</span><button type="button" id="fnext" aria-label="Lieu suivant"${fIdx<n-1?'':' disabled'}>${fi('right')}</button></div>`:''}
    <div class="fht"><span class="fcat" style="--c:${CG[g][1]}">${picon(g)}${esc(CATS[p.cat][0])}</span><h2 id="sname">${esc(p.nom)}</h2><p>${esc(p.lieu&&p.lieu!==isle?p.lieu+', ':'')}${esc(isle)}</p></div></div>
   <div class="fbody">
    ${al?`<button type="button" class="falert" id="falert">${fi('alert')}<span>${esc(al)}</span></button>`:''}
    ${FILL.has(p.id)?'<p class="fcap fill">Image d\'illustration : le vrai lieu peut être différent.</p>':''}
    ${fBadge(p)}
    ${fTicket(p)}
    ${p.pres?`<figure class="fquote"><blockquote>${esc(p.pres)}</blockquote><figcaption>— ${p.nouv?'Le carnet':'Marc, dans son carnet'}</figcaption></figure>`:''}
    ${fMini(p)}
    ${fGood(p)}
    ${fPhotos(p)}
    ${fCombo(p)}
    ${p.url||p.alt?`<div class="flinks">${p.url?`<a class="btn sea" href="${esc(p.url)}" target="_blank" rel="noopener">Découvrir le lieu</a>`:''}${p.alt?`<a class="btn" href="${esc(p.alt)}" target="_blank" rel="noopener">Une autre source</a>`:''}</div>`:''}
    ${fCred(p)}
   </div></div>${fBar(p)}`;
  const sc=$('fsc');
  $('sx').onclick=()=>d.close();
  $('fprev')&&($('fprev').onclick=()=>fGo(-1));$('fnext')&&($('fnext').onclick=()=>fGo(1));
  $('falert')&&($('falert').onclick=()=>{const g2=$('fgood');g2.open=true;g2.scrollIntoView({behavior:'smooth',block:'start'})});
  $('fmap')&&($('fmap').onclick=()=>{d.close();location.hash='carte';setTimeout(()=>typeof cFocusOn==='function'&&cFocusOn(id),drawn.c?80:600)});
  $('fprog').onclick=e=>{e.stopPropagation();fDayMenu([id])};
  $('fv').onclick=()=>{fav.has(id)?fav.delete(id):fav.add(id);store.set('fav',[...fav]);renderFav();renderList();toast(fav.has(id)?'Ajouté aux favoris':'Retiré des favoris');openSheet(id,1)};
  $('sdone').addEventListener('click',e=>{e.stopPropagation();toggleDone(id,null);toast(isDone(id)?'Bravo, c\'est fait !':'Marqué comme pas encore fait');openSheet(id,1)});
  d.querySelectorAll('[data-fo]').forEach(b=>b.onclick=()=>{fList=[id,...[...d.querySelectorAll('[data-fo]')].map(x=>+x.dataset.fo)];openSheet(+b.dataset.fo,1)});
  d.querySelectorAll('[data-fadd]').forEach(b=>b.onclick=e=>{e.stopPropagation();const q=+b.dataset.fadd,dj=daysOf(id)[0];if(dj){if(addTo(q,dj)!=='ask')openSheet(id,1)}else fDayMenu([q])});
  sc.onscroll=()=>{$('fmini').classList.toggle('on',sc.scrollTop>200)};
  /* balayage vers la fiche voisine */
  let sx=null,sy=0;sc.addEventListener('touchstart',e=>{if(e.target.closest('.fph,.fcb'))return;sx=e.touches[0].clientX;sy=e.touches[0].clientY},{passive:true});
  sc.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>70&&Math.abs(dx)>Math.abs(dy)*1.6)fGo(dx<0?1:-1)},{passive:true});
  fCar(d,p);if(!d.open)d.showModal();sc.scrollTop=0;
  if(keep&&fGo.dir){sc.classList.add(fGo.dir>0?'fin-r':'fin-l');fGo.dir=0}
};
function fGo(k){const j=fIdx+k;if(j<0||j>=fList.length)return;fGo.dir=k;openSheet(fList[j],1)}
$('sheet').addEventListener('close',()=>{const d=$('sheet');if(!d.open)d.classList.remove('fiche')});
$('sheet').addEventListener('click',e=>{const m=$('fdm');if(m&&!m.hidden&&!e.target.closest('#fdm,#fprog,[data-fadd]'))m.hidden=true});
addEventListener('keydown',e=>{const d=$('sheet');if(!d.open||!d.classList.contains('fiche')||e.target.closest('input,select,textarea'))return;if(e.key==='ArrowRight')fGo(1);if(e.key==='ArrowLeft')fGo(-1)});

window.openSheet=openSheet;
