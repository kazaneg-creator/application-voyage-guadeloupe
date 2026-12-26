/* ---------- en-tête « carte postale » (choix de l'utilisateur, 22/12/2026) ----------
   Ligne sous le titre : date du jour en toutes lettres (26/12/2026), puis « Départ dans X jours » avant le voyage, « Jour X sur N » pendant, sinon « N jours, 5 îles ».
   Une seule ligne : si la place manque, la date passe en abrégé (« sam. 26 déc. »). */
let hdK='';
function hdMsg(force){const el=document.getElementById('hmsg');if(!el||typeof plan==='undefined')return;const N=plan.days.length,n=new Date();n.setHours(12,0,0,0);let m=`${N} jour${N>1?'s':''}, 5 îles`;
  if(plan.date){const k=Math.round((new Date(plan.date+'T12:00:00')-n)/864e5);if(k>1)m=`Départ dans ${k} jours`;else if(k===1)m='Départ demain';else if(-k<N)m=`Jour ${1-k} sur ${N}`}
  const f=w=>n.toLocaleDateString('fr-FR',{weekday:w,day:'numeric',month:w}).replace(/ 1 /,' 1er ').replace(/^./,c=>c.toUpperCase()),k=f('long')+m+innerWidth+(document.body.dataset.v||'');
  if(k===hdK&&force!==true)return;hdK=k;const put=w=>el.innerHTML=`<b>${f(w)}</b> · ${m}`;put('long');if(el.scrollWidth>el.clientWidth)put('short')}
hdMsg();addEventListener('hashchange',()=>setTimeout(hdMsg,0));document.addEventListener('visibilitychange',hdMsg);
{const nb=document.getElementById('nbjh');if(nb)new MutationObserver(hdMsg).observe(nb,{childList:true,characterData:true,subtree:true})}

addEventListener('resize',hdMsg);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>hdMsg(true));
/* le jour change à minuit, même si l'application reste ouverte */
setInterval(hdMsg,60000);
