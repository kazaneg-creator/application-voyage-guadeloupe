/* lieu fermé retiré de l'application : introuvable partout, étape déjà prévue retirée avec un message, balade corrigée */
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2],U='file://'+path.resolve(__dirname,'../app/_t.html');
await Promise.all([320,390,820].map(async w=>{const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:2}),ok=(c,m)=>{if(!c)err.push(w+' '+m)},T=s=>p.evaluate(s=>__t(s),s);p.setDefaultTimeout(5000);p.on('pageerror',e=>err.push(w+' '+e.message));p.on('requestfailed',r=>/109/.test(r.url())&&err.push('image '+r.url()));
await p.goto(U+'#programme');await p.waitForTimeout(500);await p.click('#pinvfast');await p.waitForTimeout(150);
ok(!await T("P.some(p=>p.id===109||/S[ée]verin/i.test(JSON.stringify(p)))||!!byId(109)||!!IMG[109]"),'encore présent');ok(!await p.locator('.fmbox').count(),'message sans raison');
ok(await T("BALADES.every(b=>b.s.every(i=>byId(i)))&&BALADES.some(b=>b.s.join()==='5,140,107'&&/Boukane/.test(b.t))"),'balade');
/* programme, favori et « fait » enregistrés avant la suppression */
await T("(()=>{plan.days[3].steps.push({id:109,d:null,lock:true});plan.days[3].mod=true;store.set('plan1',plan);fav.add(109);store.set('fav',[...fav]);done[109]={j:'J4',t:1};store.set('done',done)})()");
await p.reload();await p.waitForTimeout(500);ok(!await T("plan.days.some(d=>d.steps.some(s=>s.id===109))||fav.has(109)||!!done[109]"),'reste enregistré');
ok(/Séverin est fermé/.test(await p.locator('.fmbox').innerText())&&/jour 4/.test(await p.locator('.fmbox').innerText()),'message');ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'déborde');
if(S)await p.screenshot({path:`${S}/fm${w}.png`});
await p.reload();await p.waitForTimeout(500);ok(await p.locator('.fmbox').count()===1,'message perdu');await p.click('[data-fmc]');ok(await p.locator('.czo').isVisible()&&await T('CP.d.id')==='J4','choisir');await p.click('#czx');
await p.reload();await p.waitForTimeout(500);ok(!await p.locator('.fmbox').count(),'message après Compris');
for(const h of ['accueil','lieux','carte','programme','pratique','profil']){await p.evaluate(h=>location.hash=h,h);await p.waitForTimeout(250);ok(!/S[ée]verin/i.test(await p.evaluate(()=>document.body.innerText)),'texte '+h)}}).map((x,i)=>x.catch(e=>err.push(e.message.split('\n')[0]))));
console.log(err.length?'ERREURS '+[...new Set(err)].join(' | '):'lieu fermé : tout est bon');await b.close()})()
