/* ---------- Marie-Galante : programme type de 2 jours quand le logement est sur l'île ---------- */
/* jour « nord » : charrette à bœufs le matin, Gueule Grand Gouffre, bokits chez Jeannette, plage de l'Anse Canot
   jour « sud » : distillerie Bielle à l'ouverture (fermée l'après-midi), écomusée Murat avant 13h, Roussel-Trianon (accès libre), O'Vivier */
const MGP=[{t:'Nord sauvage, charrette et bokits',ids:[121,119,116,28],we:1},{t:'Rhum, moulins et poisson du jour',ids:[118,104,120,117]}];
const MG1={t:'L\'essentiel en une journée',ids:[118,119,116,28]};
const mgDay=d=>{if(d.exc==='M'&&!d.base)return true;const B=baseOf(d);return !!B&&zoneLL(B.lat,B.lon)==='M'};
function mgApply(i){
  const days=plan.days.slice(i).filter(mgDay).slice(0,2);if(!days.length)return 0;
  let T=days.length===1?[MG1]:MGP.slice();
  /* la charrette n'est annoncée que le week-end : on place le jour « nord » sur un samedi ou un dimanche si possible */
  if(T.length===2){const we=d=>[0,6].includes(dowOf(d));if(!we(days[0])&&we(days[1]))T=[T[1],T[0]]}
  const all=new Set(T.flatMap(t=>t.ids));
  plan.days.slice(i).forEach(x=>{if(!days.includes(x))x.steps=x.steps.filter(s=>!all.has(s.id)||isDone(s.id))});
  days.forEach((d,k)=>{const keep=d.steps.filter(s=>isDone(s.id)||s.lock);
    d.steps=keep.concat(T[k].ids.filter(id=>byId(id)&&!isDone(id)&&!hideReason(byId(id))&&!keep.some(s=>s.id===id)).map(id=>({id,d:null})));
    const f=byId(d.steps[0]?.id),h=f&&hoursOf(f),w=h&&h.w&&h.w[dowOf(d)],o=w?w[0]:h&&h.o,H=homeFor(d),se=dayEnds(d),Hs=se&&se[0],l0=Hs&&H&&f&&Hs.z!==H.z?legPort(Hs,f):null,m=l0&&l0.port?(o?Math.max(390,Math.ceil((o-l0.min)/5)*5):Math.max(390,Math.floor((510-(l0.road?l0.road.min:0))/5)*5)):o&&H?Math.max(510,Math.ceil((o-tmin(H,f))/5)*5):510; /* en venant de Guadeloupe : départ avancé selon la route jusqu'au port et la traversée, jamais avant 6h30 (23/12/2026) */d.start=String(Math.floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');d.auto=true;d.mod=false;d.mgt=T[k].t});
  plan.sig=sigNow();savePlan();return days.length}
{const _rp=replanFrom;replanFrom=function(i){plan.days.slice(i).forEach(d=>{delete d.mgt});const n=_rp(i);mgApply(i);return n}}
{const _rd=renderDay;renderDay=function(){_rd.apply(this,arguments);const d=curDay(),s=$('dsub');
  if(d&&d.mgt&&!d.mod&&s&&!s.querySelector('.mgt')){s.querySelectorAll('.tag').forEach(t=>{if(/léger/.test(t.textContent))t.remove()});s.insertAdjacentHTML('beforeend',` <span class="tag mgt">Programme type · ${esc(d.mgt)}</span>`)}}}
{const _sb=setBase;setBase=function(d,b){_sb(d,b);if(mgDay(d)){const i=dIdx(d),nx=plan.days[i+2];
  undoMsg+=' Programme type de Marie-Galante sur '+(b.only||!plan.days[i+1]?'1 jour':'2 jours')+'.'+(!b.only&&nx&&baseDay(nx)===d?' Indique ton logement suivant au '+dayLabel(nx).toLowerCase()+' pour quitter l\'île.':'');renderDay()}}}
/* horaires différents selon le jour (h.w = {jour: [ouverture, fermeture]}), par exemple le dimanche à la distillerie Bielle */
{const _hi=hourIssue;hourIssue=function(x,dow){const h=hoursOf(x.p),w=h&&h.w&&dow!=null&&h.w[dow];return w?_hi({...x,p:{...x.p,h:{...h,o:w[0],c:w[1]}}},dow):_hi(x,dow)}}
