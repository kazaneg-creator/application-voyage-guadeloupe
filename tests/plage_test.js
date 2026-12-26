/* plages de jour : fin à 18h00 au plus tard, 1 h minimum ; nocturnes non concernées */
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),err=[];let n=0,cut=0;
const mk=async()=>{const p=await b.newPage({viewport:{width:390,height:844}});p.setDefaultTimeout(5000);p.on('pageerror',e=>err.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../app/_t.html')+'#programme');await p.waitForTimeout(400);await p.click('#pinvfast');return p};
const T=(p,s)=>p.evaluate(s=>__t(s),s);
const BS=[null,['Le Gosier',16.206,-61.492],['Deshaies',16.3056,-61.7947],['Sainte-Anne',16.2265,-61.3836],['Grand-Bourg',15.883,-61.314]];
await Promise.all([['','2027-02-01'],['2027-07-10','2027-12-22']].flatMap(D=>['calme','equilibre','intense'].map(r=>[D,r])).map(async([D,r])=>{const p=await mk();for(const dt of D)for(const B of BS)for(const nb of [8,15]){
 const R=await T(p,`(()=>{prefs.rythme='${r}';plan.date=${dt?`'${dt}'`:'null'};plan.days.forEach(d=>{delete d.base;d.steps=[]});setNbDays(${nb},true);${B?`setBase(plan.days[0],{n:'${B[0]}',lat:${B[1]},lon:${B[2]}});`:''}return plan.days.flatMap(d=>timeline(d).L.filter(x=>x.p.cat==='plage'&&!/nocturne/i.test(x.p.nom)).map(x=>[d.id,x.p.nom,x.st,x.en,x.cut]))})()`);
 R.forEach(x=>{n++;if(x[4])cut++;if(x[3]>1080||x[3]-x[2]<60)err.push([B&&B[0],dt,r,nb,...x].join(' '))})}await p.close()}));
/* ajout à la main, durée, moment, enregistrement ancien */
const p=await mk(),ok=(c,m)=>{if(!c)err.push(m)};
const base=(st,start)=>T(p,`(()=>{const d=plan.days[2];plan.date=null;delete d.exc;d.base={n:'Le Gosier',lat:16.206,lon:-61.492,src:'loc'};plan.days.forEach(x=>{if(x!==d)x.steps=[]});d.start='${start}';d.steps=${st};d.mod=true;day=d.id;savePlan();renderDay()})()`);
const car=await T(p,"P.find(p=>p.nom==='Plage de la Caravelle').id"),dat=await T(p,"P.find(p=>p.nom.includes('Datcha')).id");
await base('[]','15:30');await T(p,`addTo(${car},'J3')`);ok(await T(p,"(x=>x.cut&&x.en===1080)(timeline(plan.days[2]).L[0])"),'ajout écourté');ok(/écourtée/.test(await p.locator('#toast').innerText()),'message');ok(/courtée pour finir à 18h00/.test(await p.locator('#dlist .pgwhy').first().innerText()),'phrase étape');
await base('[]','17:30');await T(p,`addTo(${car},'J3')`);ok(/Trop tard pour la plage/.test(await p.locator('#sheet').innerText()),'trop tard');ok(!await p.locator('#hoyes').isVisible(),'forçage possible');await T(p,"$('sheet').close()");
await base(`[{id:${car},d:60}]`,'15:30');await p.locator('#dlist .stm summary').first().click();await p.locator('#dlist [data-m="360"]').first().click();ok(await T(p,"timeline(plan.days[2]).L[0].en")===1080,'durée');
await base('[]','19:00');await T(p,`addTo(${dat},'J3')`);ok(await T(p,"timeline(plan.days[2]).L[0].en>1080"),'nocturne');
await base(`[{id:${car},d:180}]`,'17:40');await p.reload();await p.waitForTimeout(500);ok(await T(p,"plan.days.length>0"),'rechargement');
console.log(err.length?'ERREURS '+err.slice(0,12).join(' | '):`plages : ${n} étapes, ${cut} écourtées, tout est bon`);await b.close()})()
