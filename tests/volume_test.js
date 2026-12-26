/* journées réalistes : 7 h / 9 h / 12 h selon le rythme, jour fini à 20h00 retour compris, rien après minuit */
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2];let n=0;const T=(p,s)=>p.evaluate(s=>__t(s),s);
const mk=async w=>{const p=await b.newPage({viewport:{width:w||390,height:844}});p.setDefaultTimeout(6000);p.on('pageerror',e=>err.push(e.message));await p.goto('file://'+path.resolve(__dirname,'../app/_t.html')+'#programme');await p.waitForTimeout(400);await p.click('#pinvfast');return p};
const MX={calme:420,equilibre:540,intense:720};
/* programmes calculés : règle recalculée ici, sans vlSev */
const auto=['calme','equilibre','intense'].flatMap(r=>['','2027-07-10'].map(D=>[r,D])).map(async([r,D])=>{const p=await mk();for(const nb of [8,15])for(const B of [null,['Le Gosier',16.206,-61.492],['Deshaies',16.3056,-61.7947],['Sainte-Anne',16.2265,-61.3836],['Grand-Bourg',15.883,-61.314]]){
 const R=await T(p,`(()=>{prefs.rythme='${r}';plan.date='${D}'||null;plan.days.forEach(d=>{delete d.base;d.steps=[]});setNbDays(${nb},true);${B?`setBase(plan.days[0],{n:'${B[0]}',lat:${B[1]},lon:${B[2]}});`:''}return plan.days.filter(d=>d.steps.length).map(d=>{const t=timeline(d),e=t.He&&t.He.virt?t.actEnd:t.end;return {j:d.id,v:t.visit+t.drive,n:t.L.length,e,L:t.L.map(x=>[x.p.nom,x.en,late(x.p)||x.p.cat==='soiree'||(x.p.cat==='resto'&&x.st>=1080)])}})})()`);
 R.forEach(d=>{n++;const l=d.L[d.L.length-1],bad=(d.n>1&&d.v>MX[r])||d.e>1440||(!l[2]&&d.e>1200)||d.L.some(x=>!x[2]&&x[1]>1200);if(bad)err.push([r,D,nb,B&&B[0],JSON.stringify(d)].join(' '))})}await p.close()});
/* parcours à la main */
const hand=[320,390,820].map(async w=>{const p=await mk(w),ok=(c,m)=>{if(!c)err.push(w+' '+m)},ids=()=>T(p,"curDay().steps.map(s=>s.id).join()"),wait=()=>p.waitForTimeout(80);
 await T(p,"(()=>{setBase(plan.days[0],{n:'Le Gosier',lat:16.206,lon:-61.492,src:'loc'});pgGo('J3')})()");await wait();
 const pig=await T(p,"P.find(p=>/Ilet Pigeon/.test(p.nom)).id"),i0=await ids();
 await T(p,`plan.days.forEach(d=>{d.steps=d.steps.filter(s=>s.id!==${pig})})`);await T(p,'savePlan()');await wait();const i1=await ids();
 await T(p,`addTo(${pig},'J3')`);await wait();ok(await p.locator('.vls').isVisible(),'pas de choix à l\'ajout');ok(!await p.locator('#vlok').isEnabled(),'validation possible');
 const g=await p.evaluate(()=>{const s=document.getElementById('sheet'),r=document.querySelector('.vls .czb').getBoundingClientRect();return [s.scrollWidth-s.clientWidth,r.bottom-innerHeight,document.querySelector('.vll').clientHeight]});ok(g[0]<=0&&g[1]<=1&&g[2]>140,'écran '+g);
 if(S)await p.screenshot({path:`${S}/vl${w}.png`});
 await p.keyboard.press('Escape');await wait();ok(await ids()===i1&&!await T(p,"$('sheet').open"),'annuler');
 await T(p,`addTo(${pig},'J3')`);await wait();for(const s of i1.split(','))await p.locator(`[data-vl="${s}"]`).click();ok(await p.locator('#vlok').isEnabled(),'grande sortie seule refusée');await p.click('#vlok');await wait();ok(await ids()===''+pig,'journée gardée '+await ids());ok(await p.locator('#undo').isVisible(),'annuler après');await p.click('#undo');await wait();ok(await ids()===i1&&!await T(p,"$('sheet').open"),'retour');
 /* départ trop tardif */
 await T(p,"(()=>{const i=$('dstart');i.value='16:00';i.dispatchEvent(new Event('change'))})()");await wait();ok(await p.locator('.vls').isVisible(),'départ 16h');await p.click('#vlno');await wait();ok(await T(p,"curDay().start")!=='16:00','départ remis');
 /* durée */
 const x=await T(p,"(()=>{const k=timeline(curDay()).L.find(x=>x.p.cat!=='plage');curDay().steps.find(s=>s===k.s).d=700;curDay().mod=true;savePlan();return k.p.id})()");await wait();ok(await p.locator('.vls').isVisible(),'durée');await p.click('#vlno');await wait();ok(await T(p,`!(curDay().steps.find(s=>s.id===${x}).d>=700)`),'durée remise');
 /* journée déjà enregistrée trop longue */
 await T(p,`(()=>{const d=curDay();d.steps=[...d.steps,{id:${pig},d:null,lock:true}];d.mod=true;store.set('plan1',plan)})()`);await p.reload();await p.waitForTimeout(600);await T(p,"pgGo('J3')");const o=await ids();ok(o.includes(pig),'retirée sans accord');ok(await p.locator('.vlbox').isVisible(),'encadré');ok(!/2[4-9]h|3\dh/.test(await p.locator('#dlist').innerText()),'heure au-delà de minuit');
 ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'déborde');
 await p.click('#vlgo');await p.click('#vlno');ok(await ids()===o,'plus tard');await p.click('#vlgo');await p.locator(`[data-vl="${pig}"]`).click();await p.click('#vlok');await wait();ok(await p.locator('.vlbox').count()===0,'encadré après');
 /* composer */
 await p.click('#dcompo');const c0=await T(p,"CP.steps.length");await T(p,`cpAdd(${pig},1)`);ok(await p.locator('.vls').isVisible(),'composer');await p.click('#vlno');ok(await T(p,"CP.steps.length")===c0&&await p.locator('.czo').isVisible(),'composer retour');
 let k=0;while(k++<12){await p.locator('[data-on]').first().click();if(await p.locator('#czyes').count())await p.click('#czyes');if(await p.locator('.vls').count())break}ok(await p.locator('.vls').isVisible(),'jamais plein');
 if(await p.locator('#vlalt').count()){await p.click('#vlalt');ok(await p.locator('.czo').isVisible(),'autre jour')}else await p.click('#vlno');
 ok(await T(p,"cpOn(d=>vlSev(timeline(d)))")===0,'brouillon trop long');await p.click('#czok');await wait();ok(await T(p,"vlSev(timeline(plan.days[2]))")===0,'journée trop longue')});
await Promise.all([...auto,...hand].map(x=>x.catch(e=>err.push(e.message.split('\n').slice(0,3).join(' ')))));
console.log(err.length?'ERREURS '+[...new Set(err)].slice(0,10).join(' | '):`volume : ${n} journées calculées, tout est bon`);await b.close()})()
