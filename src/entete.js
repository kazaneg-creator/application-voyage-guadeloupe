/* ---------- en-tête « carte postale » (choix de l'utilisateur, 22/12/2026) ----------
   Ligne sous le titre selon la date d'arrivée : avant le voyage « Départ dans X jours », pendant « Jour X sur N », sinon « N jours, 5 îles ». */
function hdMsg(){const el=document.getElementById('hmsg');if(!el||typeof plan==='undefined')return;const N=plan.days.length;let m=`${N} jour${N>1?'s':''}, 5 îles à découvrir`;
  if(plan.date){const t0=new Date(plan.date+'T12:00:00'),n=new Date();n.setHours(12,0,0,0);const k=Math.round((t0-n)/864e5);
    if(k>1)m=`Départ dans ${k} jours · ${N} jours, 5 îles`;else if(k===1)m=`Départ demain · ${N} jours, 5 îles`;else if(-k<N)m=`Jour ${1-k} sur ${N} · bon voyage !`}
  if(el.textContent!==m)el.textContent=m}
hdMsg();addEventListener('hashchange',hdMsg);document.addEventListener('visibilitychange',hdMsg);
{const nb=document.getElementById('nbjh');if(nb)new MutationObserver(hdMsg).observe(nb,{childList:true,characterData:true,subtree:true})}
