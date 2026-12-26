/* ---------- plages de jour : fin à 18h00 au plus tard (demande de l'utilisateur, 26/12/2026) ----------
   Hors plages nocturnes. La durée est réduite pour finir à 18h00, avec 1 h sur place au minimum ; en dessous, l'étape est signalée et l'application cherche un autre moment. */
const PLFIN=1080,plDay=p=>!!p&&p.cat==='plage'&&!late(p);
function plDu(x,t){const du=x.s.d??durMin(x.p.duree);x.cut=false;if(!plDay(x.p)||t+du<=PLFIN)return du;const r=PLFIN-t;if(r<Math.min(60,du))return Math.min(60,du);x.cut=true;return r}
{const _hi=hourIssue;hourIssue=function(x,dow){const r=_hi(x,dow);return r||(plDay(x.p)&&x.en!=null&&x.en>PLFIN?'Plage de jour : fin à 18h00 au plus tard':'')}}
/* programme déjà enregistré : on avance les plages trop tardives */
{let n=0;const t=todayId(),k0=t?dIdx(plan.days.find(d=>d.id===t)):0;plan.days.slice(k0).forEach(d=>{const T=timeline(d);if(T.L.some(x=>plDay(x.p)&&!isDone(x.p.id)&&(x.cut||x.en>PLFIN))){const s=hoOrder(d);if(s!==d.steps){d.steps=s;n++}}});if(n)savePlan()}
