/* ---------- changer une étape de moment : matin, midi, après-midi, soir (demande de l'utilisateur, 23/12/2026) ----------
   s.mom   : moment choisi par l'utilisateur, gardé quand le programme est recalculé
   s.km    : moment gardé par les autres étapes du jour quand l'une d'elles est déplacée (heure au plus tôt seulement)
   s.force : « Déplacer quand même » : les règles d'horaires (ouverture, repas, soirée) ne décalent plus l'étape */
const MOMR={matin:0,midi:1,apm:2,soir:3},MOMT={matin:0,midi:720,apm:840,soir:1080},MOML={matin:'le matin',midi:'à midi',apm:'l\'après-midi',soir:'le soir'};
const momFloor=s=>MOMT[s.mom||s.km]||0;
const momH=t=>t>=1440?'après minuit':'vers '+hm(t);
const momClean=d=>{if(!d.steps.some(s=>s.mom))d.steps.forEach(s=>{delete s.km})};
/* place les étapes à moment choisi dans un ordre recalculé */
function momOrder(steps,start,Hs,He){const pin=steps.filter(s=>s.mom).sort((a,b)=>MOMR[a.mom]-MOMR[b.mom]);if(!pin.length)return steps;
  let seq=steps.filter(s=>!s.mom);
  pin.forEach(p=>{let best=null,bs=1e9;for(let i=0;i<=seq.length;i++){const c=seq.slice(0,i).concat([p],seq.slice(i)),T=timeline({start,steps:c},Hs||null,He||null);
    let sc=T.actEnd+T.road;T.L.forEach(x=>{if(x.s.mom&&pgMom(x.st)[0]!==x.s.mom)sc+=1e4;if(x.p.cat==='resto'&&!x.s.force&&!restoOk(x.st))sc+=2e3;if(x.p.cat==='soiree'&&!x.s.mom&&x.st<1080)sc+=2e3});
    if(sc<bs){bs=sc;best=c}}seq=best});
  return seq}
/* essaie toutes les places possibles dans le moment demandé et garde celle qui fait le moins de route */
function momTry(d,k,m){const keep=d.steps,T0=timeline(d),was=new Map(T0.L.map(x=>[x.s.id,pgMom(x.st)[0]])),dow=dowOf(d),A=keep[k];
  const rest=keep.filter((s,i)=>i!==k).map(s=>s.mom?{...s}:{...s,km:was.get(s.id)}),rk=s=>MOMR[s.mom||s.km]??0;
  let lo=0,hi=rest.length;while(lo<rest.length&&rk(rest[lo])<MOMR[m])lo++;while(hi>lo&&rk(rest[hi-1])>MOMR[m])hi--;
  const run=f=>{let best=null;for(let i=lo;i<=hi;i++){const a={id:A.id,d:A.d??null,lock:true,mom:m,...(f?{force:1}:{})},steps=rest.slice(0,i).concat([a],rest.slice(i));
      d.steps=steps;const T=timeline(d);d.steps=keep;
      const xa=T.L.find(x=>x.s===a),push=T.L.filter(x=>x!==xa&&pgMom(x.st)[0]!==was.get(x.s.id)),bad=T.L.filter(x=>x!==xa&&hourIssue(x,dow)&&!hourIssue(T0.L.find(y=>y.s.id===x.s.id),dow)),inM=pgMom(xa.st)[0]===m;
      const sc=(inM?0:1e6)+push.length*1e5+(hourIssue(xa,dow)?5e4:0)+bad.length*2e4+T.drive*10+T.end/10;
      if(!best||sc<best.sc)best={sc,steps,T,xa,push,bad,inM}}return best};
  let r=run(false);if(!r.inM){const f=run(true);if(f.inM)r=f}
  const sun=sunTimes(pgDate(d)),xa=r.xa,p=xa.p,T=r.T,pb=[],is=hourIssue(xa,dow);
  if(!r.inM)pb.push(`Il n'y a plus assez de temps : l'activité commencerait vers ${hm(xa.st)}.`);
  if(is)pb.push(is+'.');
  if(late(p)&&xa.st<lateAt(p)&&!/trop tôt/.test(is))pb.push(`Cette activité se fait plutôt à partir de ${hm(lateAt(p))}.`);
  if(!late(p)&&(['plage','rando','nautique','marin'].includes(p.cat)||(p.cat==='insolite'&&!['abri','mi'].includes(rainOf(p))))&&xa.en>sun.set+15)pb.push(`Il ferait nuit avant la fin : coucher du soleil vers ${hm(sun.set)}, fin prévue ${momH(xa.en)}.`);
  r.push.forEach(x=>pb.push(`${x.p.nom} serait décalé : ${MOML[pgMom(x.st)[0]]}, ${momH(x.st)}.`));
  r.bad.forEach(x=>pb.push(`${x.p.nom} : ${hourIssue(x,dow)}.`));
  const sea=t=>!!(t.back&&t.back.port&&t.actEnd>1020)||t.L.some(x=>EMB[x.p.id]&&x.en>1020);
  if(sea(T)&&!sea(T0))pb.push('Tu risques de manquer le dernier bateau : départ après 17h [À VÉRIFIER].');
  const eve=T.L.some(x=>EVE(x.p))||m==='soir',lim=(T.boat?20.5:eve?22.5:20)*60;
  if(T.end>lim&&T.end>T0.end)pb.push(`Journée longue : retour ${momH(T.end)}.`);
  return {...r,pb}}
function momApply(d,r,m){const old=JSON.stringify(plan),p=r.xa.p;d.steps=r.steps;d.mod=true;undoPlan=old;remember(`L'étape « ${p.nom} » est maintenant prévue ${MOML[m]}.`);
  savePlan();renderDay();renderFav();toast(`${p.nom} : ${MOML[m]}, vers ${hm(r.xa.st)}`);momShow(p.id)}
function momShow(id){const c=$('dlist').querySelector('.pgc[data-id="'+id+'"]');if(!c)return;c.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});c.focus({preventScroll:true})}
function momSet(d,k,m){const s=d.steps[k],p=byId(s.id),x=timeline(d).L.find(y=>y.s===s);
  if(m==='auto'){const old=JSON.stringify(plan);delete s.mom;delete s.force;momClean(d);d.mod=true;undoPlan=old;remember(`Le moment de l'étape « ${p.nom} » est de nouveau choisi automatiquement.`);savePlan();renderDay();toast(`${p.nom} : moment automatique`);momShow(p.id);return}
  if(s.mom===m&&pgMom(x.st)[0]===m)return;
  if(pgMom(x.st)[0]===m){s.mom=m;s.lock=true;d.mod=true;savePlan();renderDay();toast(`${p.nom} restera ${MOML[m]}`);momShow(p.id);return}
  const r=momTry(d,k,m);if(!r.pb.length)return momApply(d,r,m);
  const sh=$('sheet');sh.innerHTML=`<div class="body"><div class="dh"><h2>Passer ${{matin:'au matin',midi:'à midi',apm:'à l\'après-midi',soir:'au soir'}[m]} ?</h2></div><p><b>${esc(p.nom)}</b></p>
   <ul class="mompb">${r.pb.map(t=>`<li>${esc(t)}</li>`).join('')}</ul>
   <div class="row" style="margin-top:12px"><button class="btn go" id="momyes"${r.pb.some(t=>/au plus tard|après minuit/.test(t))?' hidden':''}>Déplacer quand même</button><button class="btn" id="momno">Annuler</button></div></div>`;
  $('momno').onclick=()=>sh.close();$('momyes').onclick=()=>{sh.close();momApply(d,r,m)};if(!sh.open)sh.showModal()}
/* boutons du menu ⋯ */
function momRow(x){const c=pgMom(x.st)[0];return `<div class="momr" role="group" aria-label="Moment de la journée"><span class="momh">Moment de la journée</span><div class="momb">${PGM.map(m=>`<button type="button" data-mom="${m[0]}" aria-pressed="${m[0]===c}">${pgi(m[0]==='soir'?'moon':m[0]==='matin'?'rise':m[0]==='midi'?'sun':'set')}${m[1]}</button>`).join('')}</div>${x.s.mom?'<button type="button" class="momauto" data-mom="auto">Revenir à Automatique</button>':''}</div>`}
/* flèches ↑ ↓ : les deux étapes échangent aussi leur moment */
function momSwap(a,b){const f=['mom','km','force'],A=f.map(k=>a[k]),B=f.map(k=>b[k]);f.forEach((k,i)=>{B[i]===undefined?delete a[k]:a[k]=B[i];A[i]===undefined?delete b[k]:b[k]=A[i]});
  [a,b].forEach(s=>{if(s.mom){s.lock=true}})}
