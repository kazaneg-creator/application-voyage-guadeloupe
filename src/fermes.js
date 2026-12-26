/* ---------- lieux fermés retirés de l'application (26/12/2026) ----------
   Fiches archivées dans archive/. Une étape déjà prévue est retirée à l'ouverture, avec un message dans le Programme jusqu'à « Compris ». */
/* fiches en double fusionnées : l'ancienne devient la fiche gardée dans le programme, les favoris et les lieux faits */
const FUSION={35:61};
{let c=0;Object.entries(FUSION).forEach(([a,b])=>{a=+a;const has=plan.days.some(d=>d.steps.some(s=>s.id===b));let keep=has;
  plan.days.forEach(d=>{d.steps=d.steps.filter(s=>{if(s.id!==a)return true;c++;if(keep)return false;s.id=b;keep=true;return true})});
  if(fav.delete(a)){fav.add(b);store.set('fav',[...fav])}if(done[a]){if(!done[b])done[b]=done[a];delete done[a];saveDone()}});if(c)store.set('plan1',plan)}
const FERMES={109:'Domaine de Séverin'};
{const L=store.get('fermes',[]),is=id=>FERMES[id]&&!SUG.some(s=>s.id===id);let n=0;
  plan.days.forEach(d=>{const k=d.steps.filter(s=>is(s.id));if(!k.length)return;d.steps=d.steps.filter(s=>!is(s.id));k.forEach(s=>{L.push([s.id,d.id]);n++})});
  if(n){store.set('fermes',L);store.set('plan1',plan)}
  Object.keys(FERMES).map(Number).filter(is).forEach(id=>{if(fav.delete(id))store.set('fav',[...fav]);if(done[id]){delete done[id];saveDone()}})}
function fmBox(){const L=store.get('fermes',[]).filter(x=>FERMES[x[0]]);if(!L.length)return '';return L.map(([id,j],i)=>{const d=plan.days.find(x=>x.id===j);return `<div class="vlbox fmbox" role="status"><b>${esc(FERMES[id])} est fermé</b><p>Je l'ai retiré${d?' du '+esc(dayLabel(d).toLowerCase()):' de ton programme'}. La place est libre.</p><div class="row">${d?`<button type="button" class="btn go" data-fmc="${j}">Choisir une autre activité</button>`:''}<button type="button" class="btn" data-fmx="${i}">Compris</button></div></div>`}).join('')}
function fmBind(){const off=()=>{store.set('fermes',[]);};document.querySelectorAll('[data-fmx]').forEach(b=>b.onclick=()=>{off();renderDay()});
  document.querySelectorAll('[data-fmc]').forEach(b=>b.onclick=()=>{off();pgGo(b.dataset.fmc);cpOpen()})}
