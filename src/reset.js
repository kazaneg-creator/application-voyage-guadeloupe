/* ---------- « Préparer un nouveau voyage » : réinitialisation complète du carnet (22/12/2026) ----------
   Accès : bas du Profil, Pratique › Mon carnet, bandeau de l'Accueil une fois le séjour terminé.
   Confirmation formelle : récapitulatif + case à cocher obligatoire. Efface tout (choix de l'utilisateur) :
   profil, dates, logements, programme, valise, favoris, lieux faits, notes et réglages. */
var RZP='gwada.';
var RZICO='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5"/><path d="M3.5 3.5v5h5"/><path d="M12 8v4l2.5 2"/></svg>';
function rzEnded(){if(!plan||!plan.date||!plan.days||!plan.days.length)return false;const e=new Date(plan.date+'T12:00:00');e.setDate(e.getDate()+plan.days.length-1);const n=new Date();n.setHours(12,0,0,0);return n>e}
function rzHas(){try{for(let i=0;i<localStorage.length;i++)if((localStorage.key(i)||'').startsWith(RZP))return true}catch(e){}return false}
function rzBlock(where){return `<section class="rzbox" data-rz="${where}" aria-labelledby="rzt-${where}"><span class="rzi">${RZICO}</span><div><h3 id="rzt-${where}">Nouveau voyage</h3><p>Tu repars en Guadeloupe à d'autres dates ou avec d'autres voyageurs ? Remets le carnet à zéro et recommence ta préparation.</p><button type="button" class="rzbtn" data-rzopen>Préparer un nouveau voyage</button></div></section>`}
function rzBind(root){(root||document).querySelectorAll('[data-rzopen]').forEach(b=>b.onclick=rzOpen)}
function rzMount(id,where){const el=$(id);if(!el||el.querySelector('.rzbox[data-rz="'+where+'"]'))return;el.insertAdjacentHTML('beforeend',rzBlock(where));rzBind(el)}
function rzList(){const L=[],pl=n=>n>1?'s':'',st=plan.days.reduce((a,d)=>a+d.steps.length,0),B=uniqBases().length,F=fav.size,D=Object.keys(done||{}).length;
  if(store.get('profok',false))L.push('ton profil de voyageur et tes envies');
  if(plan.date)L.push('tes dates (arrivée le '+fmtDate(plan.date)+')');
  L.push(plan.days.length+' jour'+pl(plan.days.length)+' de programme'+(st?' ('+st+' étape'+pl(st)+')':''));
  if(B)L.push(B+' logement'+pl(B));if(F)L.push(F+' favori'+pl(F));if(D)L.push(D+' lieu'+(D>1?'x':'')+' marqué'+pl(D)+' « déjà fait »');
  L.push('ta valise, tes notes et tes réglages (fond de carte, filtres…)');return L}
function rzOpen(){let d=$('rzdlg');if(!d){d=document.createElement('dialog');d.id='rzdlg';d.className='rzdlg';d.setAttribute('role','alertdialog');d.setAttribute('aria-labelledby','rzh');d.setAttribute('aria-describedby','rzd');document.body.appendChild(d)}
  d.innerHTML=`<form method="dialog" class="rzf"><span class="rzi big">${RZICO}</span><h2 id="rzh">Effacer ce voyage et recommencer ?</h2>
   <p id="rzd">Le carnet reviendra comme au premier lancement. <b>Seront effacés de ce téléphone :</b></p>
   <ul class="rzul">${rzList().map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
   <p class="rzw">Cette action est définitive : rien ne pourra être récupéré.</p>
   <label class="rzck"><input type="checkbox" id="rzok"><span>Je comprends que mon voyage actuel sera effacé définitivement.</span></label>
   <div class="rzact"><button type="submit" value="no" class="btn" id="rzno">Annuler</button><button type="button" class="rzgo" id="rzgo" disabled>Effacer et recommencer</button></div></form>`;
  const ok=$('rzok'),go=$('rzgo');ok.onchange=()=>{go.disabled=!ok.checked};go.onclick=()=>{if(ok.checked)rzDo()};
  d.showModal();$('rzno').focus()}
function rzDo(){try{const K=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(RZP))K.push(k)}K.forEach(k=>localStorage.removeItem(k))}catch(e){}
  try{const K=[];for(let i=0;i<sessionStorage.length;i++){const k=sessionStorage.key(i);if(k&&k.startsWith(RZP))K.push(k)}K.forEach(k=>sessionStorage.removeItem(k));sessionStorage.setItem(RZP+'rzdone','1')}catch(e){}
  location.replace(location.pathname+location.search)}
{try{if(sessionStorage.getItem(RZP+'rzdone')){sessionStorage.removeItem(RZP+'rzdone');setTimeout(()=>toast('Carnet remis à zéro : bon nouveau voyage !'),600)}}catch(e){}}
/* points d'accès */
{const _bp=typeof renderBP==='function'?renderBP:null;if(_bp)renderBP=function(){_bp.apply(this,arguments);rzMount('pfull','profil')}}
{const _rq=renderQ;renderQ=function(){_rq.apply(this,arguments);rzMount('pfull','profil')}}
{const _rh=renderHome;renderHome=function(){_rh.apply(this,arguments);const v=$('v-accueil');if(!v||!rzEnded()||v.querySelector('.rzban'))return;
  const h=$('hhero'),ban=`<div class="rzban" role="note"><span class="rzi">${RZICO}</span><p><b>Ton voyage est terminé.</b> Tu prépares un nouveau séjour ?</p><button type="button" class="rzbtn" data-rzopen>Nouveau voyage</button></div>`;
  if(h)h.insertAdjacentHTML('afterend',ban);else v.insertAdjacentHTML('afterbegin',ban);rzBind(v)}}
rzBind($('v-plus'));
/* onglet Profil = portrait de voyageur (revealView) : accès sous « Modifier mon profil » */
{const _rv=revealView;revealView=function(){_rv.apply(this,arguments);const f=$('pwz')&&$('pwz').querySelector('.stfoot');if(!f||f.querySelector('.rzst'))return;
  f.insertAdjacentHTML('beforeend',`<button type="button" class="rzst" data-rzopen>${RZICO}<span>Préparer un nouveau voyage</span></button>`);rzBind(f)}}
