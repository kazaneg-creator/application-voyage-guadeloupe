/* ---------- restaurants : seulement au déjeuner (début du repas 11h–14h) ou au dîner (19h–22h) ---------- */
/* règle de l'utilisateur (20/12/2026) : un repas d'environ 1 h tient dans le créneau 11h–15h ou 19h–23h */
function restoWin(){return [[660,840],[1140,1320]]}
function restoAt(t){const [l,s]=restoWin();return t<l[0]?l[0]:t<=l[1]?t:t<s[0]?s[0]:t}
function restoOk(t){return restoWin().some(([a,b])=>t>=a&&t<=b)}
/* note d'un ordre d'étapes : problèmes d'horaires, créneau du repas, attentes, route, fin de journée */
function restoScore(d,steps){const T=timeline({...d,steps}),dow=dowOf(d);let s=T.road;
  T.L.forEach(x=>{const hi=hourIssue(x,dow);if(hi&&!/trop tôt/.test(hi))s+=1000;
    if(x.p.cat==='resto'){if(!restoOk(x.st))s+=2000;s+=x.wait*(restoOk(x.st-x.wait)?.5:2);const h=hoursOf(x.p);if(h&&h.c!=null&&h.c<=21*60&&x.st>=1140)s+=300}
    else s+=Math.max(0,x.wait-60)*.3});
  if(T.actEnd>21.5*60)s+=200;return s}
/* place les restaurants d'un jour : on essaie chaque position et on garde la meilleure */
function restoPlace(d){const ids=d.steps.filter(s=>{const p=byId(s.id);return p&&p.cat==='resto'&&!isDone(s.id)&&!s.mom});if(!ids.length)return false;
  const T=timeline(d),bad=T.L.some(x=>x.p.cat==='resto'&&(!restoOk(x.st)||(x.wait>30&&!restoOk(x.st-x.wait))));
  const free=d.auto&&!d.mod&&!d.mgt;if(!free&&!bad)return false;
  let best=d.steps,bs=restoScore(d,best);const base=best;
  ids.forEach(r=>{const rest=best.filter(s=>s!==r);for(let i=0;i<=rest.length;i++){const c=rest.slice(0,i).concat([r],rest.slice(i)),sc=restoScore(d,c);if(sc<bs-.5){bs=sc;best=c}}});
  if(best===base)return false;d.steps=best;return true}
function restoFixAll(){let moved=[];plan.days.forEach(d=>{if(restoPlace(d)&&d.mod)moved.push(d)});
  if(moved.length)setTimeout(()=>toast('Restaurant replacé au déjeuner (11h–14h) ou au dîner (19h–22h) : '+moved.map(d=>dayLabel(d).toLowerCase()).join(', ')),50)}
/* signalement si aucun ordre ne permet le créneau (par exemple journée trop chargée) */
{const _hi=hourIssue;hourIssue=function(x,dow){const r=_hi(x,dow);if(r)return r;return x.p&&x.p.cat==='resto'&&x.st!=null&&!restoOk(x.st)?'Repas hors des créneaux : déjeuner 11h–15h, dîner 19h–23h':''}}
