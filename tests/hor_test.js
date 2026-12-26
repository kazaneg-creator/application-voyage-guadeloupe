/* Horaires et jours d'ouverture : contrôle indépendant de hourIssue() */
const path=require('path'),{chromium}=require('playwright');const U='file://'+path.resolve(__dirname,'../app/_t.html');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.addInitScript(()=>localStorage.setItem('gwada.profok','true'));await p.goto(U+'#programme');await p.waitForTimeout(600);
p.setDefaultTimeout(4000);const T=s=>p.evaluate(s=>__t(s),s);let ko=0;const ok=(n,c,x='')=>{if(!c)ko++;console.log((c?'ok  ':'KO  ')+n+(c?'':' '+x))};
/* oracle : relit les données brutes */
await p.evaluate(()=>{window.orc=__t(`(()=>{return ()=>{const bad=[];let n=0;plan.days.forEach((d,k)=>{const dt=plan.date?new Date(+plan.date.slice(0,4),+plan.date.slice(5,7)-1,+plan.date.slice(8)+k,12):null,w=dt?dt.getDay():null;
 timeline(d).L.forEach(x=>{n++;const h=hoursOf(x.p),say=m=>bad.push(d.id+(d.mgt?'mg ':' ')+x.p.nom+' '+hm(x.st)+'-'+hm(x.en)+' '+m);if(!h)return;
  if(h.z)say('définitif');if(w!=null&&h.d&&h.d.indexOf(w)<0)say('jour '+w);
  if(dt){const md=(dt.getMonth()+1)+'-'+dt.getDate();if(h.f===1&&['12-25','1-1','5-1','5-8','5-27','7-14','7-21','8-15','11-1','11-11'].includes(md))say('férié');if(Array.isArray(h.f)&&h.f.includes(md))say('férié')}
  let s=h.w&&w!=null&&h.w[w]||h.i||(h.o!=null||h.c!=null?[h.o||0,h.c||1440]:null);if(s){let good=false;for(let i=0;i<s.length;i+=2)if(x.st>=s[i]&&x.st<s[i+1]&&(x.p.cat==='resto'||x.en<=s[i+1]+15))good=true;if(!good)say('hors '+s.join('-'))}
  if(h.e!=null&&x.st>h.e)say('dernière entrée')})});return [n,bad]}})()`)});
let n=0,bad=[];const BS=[['Sainte-Anne',16.2265,-61.3836],['Deshaies',16.3056,-61.7947],['Grand-Bourg',15.883,-61.314],['Terre-de-Haut',15.868,-61.582],null];
for(const B of BS)for(const dt of ['','2027-02-01','2027-02-02','2027-02-03','2027-02-04','2027-02-05','2027-02-06','2027-02-07','2027-12-22','2027-09-10'])for(const ry of ['calme','equilibre','intense']){
 const r=await p.evaluate(([B,dt,ry])=>{__t(`prefs.rythme='${ry}';plan.date=${dt?`'${dt}'`:'null'};plan.days.forEach(d=>{delete d.base;d.steps=[]});setNbDays(12,true);${B?`setBase(plan.days[0],{n:'${B[0]}',lat:${B[1]},lon:${B[2]}});`:''}`);return orc()},[B,dt,ry]);n+=r[0];r[1].forEach(x=>bad.push([B?B[0]:'-',dt,ry,x].join(' ')))}
ok(`programmes calculés : ${n} étapes, ${bad.length} fermées`,!bad.length,'\n'+bad.slice(0,12).join('\n'));
/* date indiquée après coup */
let tot=0,fx=0,rest=[],empty=0,t0=Date.now();
for(const B of BS.slice(0,3))for(const dt of ['2027-02-01','2027-02-02','2027-02-03','2027-02-04','2027-02-05','2027-02-06','2027-02-07','2027-12-22']){
 const r=await p.evaluate(([B,dt])=>{__t(`prefs.rythme='equilibre';plan.date=null;plan.days.forEach(d=>{delete d.base;d.steps=[]});setNbDays(12,true);setBase(plan.days[0],{n:'${B[0]}',lat:${B[1]},lon:${B[2]}});`);
  const dup0=__t(`(()=>{const a=plan.days.flatMap(d=>d.steps.map(s=>s.id));return a.length-new Set(a).size})()`),s0=__t(`JSON.stringify(plan.days.map(d=>d.steps.map(s=>s.id)))`);__t(`plan.date='${dt}'`);const bf=orc()[1].length;__t(`plan.date=null;setDate('${dt}')`);const af=orc()[1],msg=__t('undoMsg'),e=__t('plan.days.filter(d=>!d.steps.length).length'),dup=__t(`(()=>{const a=plan.days.flatMap(d=>d.steps.map(s=>s.id));return a.length-new Set(a).size})()`);
  let un=true;if(bf){__t(`plan=JSON.parse(undoPlan);0`);un=s0===__t(`JSON.stringify(plan.days.map(d=>d.steps.map(s=>s.id)))`)&&__t('plan.date')===dt}return [bf,af,msg,e,un,dup-dup0]},[B,dt]);
 fx+=r[0];r[1].forEach(x=>rest.push(B[0]+' '+dt+' '+x));if(!r[4])rest.push('annulation '+B[0]+dt);if(/passe au jour 12/.test(r[2]))rest.push('jour du départ '+B[0]+dt);if(r[5]>0)rest.push('doublon '+B[0]+dt);if(r[0]&&!tot++)console.log('    ex. '+r[2])}
ok(`date indiquée après coup : ${fx} étapes fermées corrigées, reste ${rest.length} (${Date.now()-t0} ms)`,fx>0&&!rest.length,'\n'+rest.slice(0,8).join('\n'));
/* date saisie dans l'écran Programme + rappel */
await T(`plan.date=null;plan.days.forEach(d=>{delete d.base;d.steps=[]});setNbDays(8,true);setBase(plan.days[0],{n:'Sainte-Anne',lat:16.2265,lon:-61.3836});day='J3';renderDay()`);
ok('rappel de la date visible',await p.locator('#hodate').isVisible());await p.click('#hodate');ok('bouton : feuille de date',await p.locator('#pdate').isVisible());
await p.fill('#pdate','2027-02-01');await p.waitForTimeout(200);ok('pas de bandeau Recalculer après la date',!/ont changé/.test(await p.locator('#dbase').innerText()));ok('date affichée',!(await p.locator('#dbdate.need').count())&&/1er f/.test(await p.locator('#hodate').innerText())&&await T(`plan.date`)==='2027-02-01');
/* ajout un jour fermé : Mémorial ACTe (14) fermé le lundi ; J8 = lundi */
const clean=`plan.days.forEach(d=>{d.steps=d.steps.filter(s=>s.id!==14&&s.id!==106)})`;
await T(clean);const bf=await T(`JSON.stringify(plan.days)`);await T(`addTo(14,'J8')`);let tx=await p.locator('#sheet').innerText();
ok('ajout fermé : fenêtre',/Fermé le lundi/.test(tx)&&/Ajouter quand même/.test(tx),tx);ok('meilleur créneau proposé',/Mettre au jour \d \((?!lundi)/i.test(tx),tx);console.log('    '+tx.replace(/\n+/g,' | '));
await p.click('#hono');ok('annuler : rien ne change',bf===await T(`JSON.stringify(plan.days)`));
await T(`addTo(14,'J8')`);await p.click('#hoalt');ok('créneau proposé appliqué',await T(`plan.days.filter(d=>d.steps.some(s=>s.id===14)).length`)===1&&!(await T(`plan.days[7].steps.some(s=>s.id===14)`)));ok('… ouvert',!(await p.evaluate(()=>orc()))[1].some(x=>/ACTe/.test(x)));
await T(clean);await T(`addTo(14,'J8')`);await p.click('#hoyes');ok('ajouter quand même',await T(`plan.days[7].steps.some(s=>s.id===14)`));
/* bon jour, heure trop tardive en fin de journée : rangé à la bonne heure sans fenêtre */
await T(clean);await T(`plan.days[2].start='10:30';plan.days[2].steps=[{id:14,d:null}];addTo(106,'J3')`);
ok('bon jour : rangé à l\'heure d\'ouverture',!(await T(`$('sheet').open`))&&await T(`plan.days[2].steps.map(s=>s.id).join()`)==='106,14',await T(`plan.days[2].steps.map(s=>s.id).join()`));
/* déplacement vers un jour fermé */
await T(`day='J3';renderDay()`);const k=await T(`curDay().steps.findIndex(s=>s.id===14)`);await p.evaluate(k=>document.querySelector(`.stc[data-k="${k}"] button[data-a=move]`).click(),k);await p.evaluate(()=>document.querySelector('#sheet [data-mvd="J8"]').click());
ok('déplacement fermé : fenêtre',/Déplacer quand même/.test(await p.locator('#sheet').innerText()));await p.click('#hono');ok('… annulé',await T(`plan.days[2].steps.some(s=>s.id===14)&&!plan.days[7].steps.some(s=>s.id===14)`));
/* flèche */
await p.evaluate(()=>document.querySelector('.stc[data-k="0"] [data-a=down]').click());const op=await T(`$('sheet').open`);ok('flèche qui ferme Damoiseau : fenêtre',op,await T(`JSON.stringify(timeline(curDay()).L.map(x=>[x.p.nom,hm(x.st),hourIssue(x,dowOf(curDay()))]))`));if(op){await p.click('#hono');ok('… ordre rétabli',await T(`plan.days[2].steps.map(s=>s.id).join()`)==='106,14')}
/* inconnus signalés */
await T(`plan.days[3].steps=[{id:57,d:null},{id:6,d:null}];day='J4';renderDay()`);ok('horaires inconnus signalés',/Horaires non trouvés/.test(await p.locator('#dlist').innerText()));
ok('Séverin jamais proposé',!(await T(`plan.days.some(d=>d.steps.some(s=>s.id===109))`)));ok('Pâques 2027',await T(`hoFer(new Date(2027,2,29,12))`)==='paques');
ok('largeur mobile',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));ok('aucune erreur JS',!errs.length,errs.join(';'));
console.log(ko?ko+' KO':'hor : tout est bon');await b.close();process.exit(ko?1:0)})();
