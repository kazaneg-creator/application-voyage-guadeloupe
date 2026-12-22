/* ---------- Pratique : saveurs à cocher, valise avec jauge ---------- */
let gdone=new Set(store.get('gout',[]));
const PTFI={'Petit déjeuner':['#d08700','<path d="M4 10h13v4a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H17M8 3c0 2 1 2 1 4M12 3c0 2 1 2 1 4"/>'],
 'Déjeuner':['#d0603a','<circle cx="12" cy="13" r="7"/><circle cx="12" cy="13" r="3.5"/><path d="M3 4v6M21 4v16"/>'],
 'Goûters':['#D93A5B','<path d="M7 10a5 5 0 0 1 10 0z"/><path d="M8 10l4 11 4-11"/>'],
 'Apéros':['#7b4bb7','<path d="M6 3h12l-6 9z"/><path d="M12 12v8M8 21h8"/>'],
 'Sur le pouce':['#c46a00','<path d="M3 13c0-4 4-7 9-7s9 3 9 7z"/><path d="M3 13h18M5 16h14a2 2 0 0 1-2 3H7a2 2 0 0 1-2-3z"/>'],
 'Dîner':['#0a5f8c','<path d="M12 3a7 7 0 1 0 8 8 5.5 5.5 0 0 1-8-8z"/>'],
 'Desserts':['#11a39a','<path d="M4 14h16l-2 7H6z"/><path d="M6 14c0-4 3-6 6-6s6 2 6 6M12 8V5"/>'],
 'Boissons':['#2f8a3b','<path d="M7 3h10l-1.5 18h-7z"/><path d="M7.5 9h9M14 3l2-2"/>']};
/* blocs « Ce qu'il faut goûter » et « La valise » en listes déroulantes (demande de l'utilisateur, 22/12/2026) ; un bloc ouvert le reste quand on coche */
const PTOPEN=new Set();
function ptAcc(id){$(id).querySelectorAll('details.ptacc').forEach(d=>d.addEventListener('toggle',()=>{d.open?PTOPEN.add(d.dataset.acc):PTOPEN.delete(d.dataset.acc)}))}
function renderFood(){const all=Object.values(FOOD).flat(),n=all.filter(x=>gdone.has(x)).length;
  $('fcount').textContent=`${n}/${all.length} goûtées`;
  $('food').innerHTML=Object.entries(FOOD).map(([k,v])=>{const [c,ic]=PTFI[k]||['#075E68',''],d=v.filter(x=>gdone.has(x)).length;
    return `<details class="ptmeal ptacc" style="--c:${c}" data-acc="f:${esc(k)}"${PTOPEN.has('f:'+k)?' open':''}><summary><h3><span class="pti"><svg viewBox="0 0 24 24" aria-hidden="true">${ic}</svg></span>${esc(k)}<small>${d}/${v.length}</small><svg class="ptchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></h3></summary>
     <div class="ptdish">${v.map(x=>`<button type="button" class="ptd" aria-pressed="${gdone.has(x)}" data-g="${esc(x)}">${gdone.has(x)?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>':''}${esc(x)}</button>`).join('')}</div></details>`}).join('');ptAcc('food');
  $('food').querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const x=b.dataset.g;gdone.has(x)?gdone.delete(x):gdone.add(x);store.set('gout',[...gdone]);renderFood();const nb=$('food').querySelector(`[data-g="${CSS.escape(x)}"]`);if(nb)nb.focus()})}
const PTVI={'Vêtements':'<path d="M8 3l-5 3 2 4 2-1v12h10V9l2 1 2-4-5-3c0 2-2 3-4 3S8 5 8 3z"/>','Équipement':'<circle cx="8" cy="15" r="4"/><circle cx="17" cy="15" r="4"/><path d="M12 15h1M4 15V8l3-3M21 15V8l-3-3"/>','Papiers et paiement':'<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h4"/>','Plus cher sur place, à emporter':'<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>'};
renderVal=function(){const all=Object.values(VALISE).flat(),n=all.filter(x=>vdone.has(x)).length,pc=all.length?Math.round(n/all.length*100):0;
  $('vcount').textContent=`${n}/${all.length}${n===all.length?' · prête !':''}`;$('vbar').style.width=pc+'%';
  $('valise').innerHTML=Object.entries(VALISE).map(([k,v])=>{const d=v.filter(x=>vdone.has(x)).length;
    return `<details class="ptbag ptacc${d===v.length?' full':''}" data-acc="v:${esc(k)}"${PTOPEN.has('v:'+k)?' open':''}><summary><h3><span class="pti"><svg viewBox="0 0 24 24" aria-hidden="true">${PTVI[k]||''}</svg></span>${esc(k)}<small>${d}/${v.length}</small><svg class="ptchev" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></h3></summary><div class="ptaccb">`+v.map((x,i)=>`<label class="chk ${vdone.has(x)?'done':''}"><input type="checkbox" id="v-${k.slice(0,3)}-${i}" data-x="${esc(x)}" ${vdone.has(x)?'checked':''}><span>${esc(x)}</span></label>`).join('')+'</div></details>'}).join('');ptAcc('valise');
  $('valise').querySelectorAll('input').forEach(c=>c.onchange=()=>{c.checked?vdone.add(c.dataset.x):vdone.delete(c.dataset.x);store.set('valise',[...vdone]);const id=c.id;renderVal();const nc=$(id);if(nc)nc.focus()})};
renderFood();
/* sommaire : défiler jusqu'à la rubrique sans changer l'adresse (sinon le routage des onglets renvoie à l'Accueil) */
document.querySelectorAll('.ptnav a').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();const t=document.getElementById(a.getAttribute('href').slice(1));if(!t)return;
  const top=document.querySelector('nav.tabs'),off=top&&getComputedStyle(top).position==='sticky'&&top.getBoundingClientRect().top<=0?top.offsetHeight:0;
  scrollTo({top:t.getBoundingClientRect().top+scrollY-off-12,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});
  const h=t.querySelector('h2');if(h){h.tabIndex=-1;h.focus({preventScroll:true})}}));
