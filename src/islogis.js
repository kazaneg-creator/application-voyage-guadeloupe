/* ---------- logement obligatoire pour les nuits sur une île (demande de l'utilisateur, 23/12/2026) ----------
   Un jour où tu dors à Marie-Galante, aux Saintes ou à La Désirade sans logement renseigné (logement « à réserver » proposé par l'app) :
   fenêtre à l'ouverture du jour (une fois par jour et par session, avec « Plus tard »), bandeau rouge sur le jour tant qu'il manque, rappel sur l'Accueil.
   En attendant, le programme reste proposé autour du logement provisoire. */
function islNeed(d){if(!d)return null;if(d.exc==='M'&&!d.base)return 'M';const b=baseOf(d);if(b&&b.src==='def'){const z=zoneLL(b.lat,b.lon);if(DEFL[z])return z}return null}
/* jours consécutifs sur la même île sans logement, à partir du premier : c'est là qu'on indique le logement, les suivants en héritent */
function islRun(d){const D=plan.days,z=islNeed(d);let i=dIdx(d);while(i>0&&islNeed(D[i-1])===z)i--;const r=[];for(let k=i;k<D.length&&islNeed(D[k])===z;k++)r.push(D[k]);return r}
const islDays=r=>r.length>1?'les '+r.map(x=>dayLabel(x).toLowerCase().replace('jour ','')).join(', ').replace(/, ([^,]*)$/,' et $1').replace(/^/,'jours '):'le '+dayLabel(r[0]).toLowerCase();
const islNights=r=>{const n=r.filter(x=>{const e=dayEnds(x);return !(e&&e[1])}).length||1;return n+' nuit'+(n>1?'s':'')};
function islGo(d){const r=islRun(d),sh=$('sheet');if(sh.open)sh.close();baseSheet(dIdx(r[0]))}
function islBanner(d){const z=islNeed(d);if(!z)return '';const r=islRun(d);
  return `<div class="note islneed" role="status"><span><b>Où dors-tu ${ISLDE[z]} ?</b>Logement obligatoire pour ${islDays(r)}. Ce programme est provisoire, calculé autour d'un logement à réserver à ${esc(DEFL[z].n)}.</span><button type="button" class="btn go" data-islgo="${d.id}">Indiquer mon logement</button></div>`}
function islAsk(d){const z=islNeed(d),k='gwada.islask',seen=JSON.parse(sessionStorage.getItem(k)||'[]'),r=islRun(d),sh=$('sheet');
  if(!z||seen.includes(r[0].id)||sh.open)return;seen.push(r[0].id);sessionStorage.setItem(k,JSON.stringify(seen));
  sh.innerHTML=`<div class="body"><div class="dh"><h2>Où dors-tu ${ISLDE[z]} ?</h2></div>
   <p>Ton programme compte ${islNights(r)} ${ISLDE[z]} (${islDays(r)}) : indique ton logement sur l'île. Le programme de ${r.length>1?'ces jours':'ce jour'} sera recalculé autour.</p>
   <p class="why" style="font-size:14px">En attendant, le programme est provisoire, calculé autour d'un logement à réserver à ${esc(DEFL[z].n)}.</p>
   <div class="row" style="margin-top:8px"><button class="btn go" id="islyes">Indiquer mon logement</button><button class="btn" id="islno">Plus tard</button></div></div>`;
  $('islno').onclick=()=>sh.close();$('islyes').onclick=()=>islGo(d);sh.showModal()}
{const _rd=renderDay;renderDay=function(){_rd.apply(this,arguments);const d=curDay(),s=$('dsub');if(!d||!s)return;
  const old=document.getElementById('islneed');if(old)old.remove();const h=islBanner(d);
  if(h){const hero=s.closest('.pghero')||s;hero.insertAdjacentHTML('afterend',h.replace('class="note islneed"','class="note islneed" id="islneed"'));$('islneed').querySelector('[data-islgo]').onclick=()=>islGo(d);
    if(location.hash.replace('#','')==='programme')setTimeout(()=>{if(curDay()===d&&location.hash.replace('#','')==='programme')islAsk(d)},400)}}}
{const _rh=renderHome;renderHome=function(){_rh.apply(this,arguments);const v=$('v-accueil'),hh=v&&v.querySelector('.hhero');if(!hh||!profDone())return;
  const D=plan.days.filter(islNeed),seen=new Set(),runs=[];D.forEach(d=>{const r=islRun(d);if(!seen.has(r[0].id)){seen.add(r[0].id);runs.push(r)}});if(!runs.length)return;
  hh.insertAdjacentHTML('afterend',`<div class="note islneed ishome"><span><b>Logement à indiquer</b>${runs.map(r=>`${esc(islDays(r)).replace(/^./,c=>c.toUpperCase())} : ${islNights(r)} ${ISLDE[islNeed(r[0])]}`).join(' · ')}.</span><button type="button" class="btn go" id="islhome">Indiquer</button></div>`);
  $('islhome').onclick=()=>{const d=runs[0][0];day=d.id;location.hash='programme';setTimeout(()=>islGo(d),300)}}}
