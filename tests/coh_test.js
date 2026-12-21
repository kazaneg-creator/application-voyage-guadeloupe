const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const U='file://'+__ROOT+'/app/index.html';const LS=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('gwada.'+k)),k);
await p.goto(U);await p.waitForTimeout(400);await p.evaluate(()=>location.hash='profil');await p.waitForTimeout(150);
await p.click('#wnext');await p.waitForTimeout(200);await p.fill('#wdate','2027-01-04');await p.dispatchEvent('#wdate','change');
for(let i=0;i<7;i++){await p.click('#wnext');await p.waitForTimeout(150)}await p.click('#wprog');await p.waitForTimeout(300);
await p.goto(U+'#profil');await p.waitForTimeout(250);await p.click('#wedit');for(let i=0;i<7;i++){await p.click('#wnext');await p.waitForTimeout(120)}console.log('details:',(await p.$$eval('.stdr>span',a=>a.map(x=>x.textContent))).join(' | '));
await p.click('[data-dk=transport][data-dv=bus]');await p.click('[data-dk=saison][data-dv=hivernage]');await p.click('#wnext');await p.waitForTimeout(500);
await p.goto(U+'#programme');await p.waitForTimeout(200);if(await p.$('#stalego')){await p.click('#stalego');await p.waitForTimeout(400)}
console.log('date',(await LS('plan1')).date);
await p.goto(U+'#programme');await p.waitForTimeout(300);
await p.click("#dnum");await p.click('#days [data-d=J3]');console.log('pause rows:',await p.$$eval('#dlist .leg.pause',a=>a.map(x=>x.textContent)));
console.log('warnings:',await p.$$eval('#dsum .note',a=>a.map(x=>x.textContent.slice(0,90))));
// menu
await p.click('#dlist details.stm summary');await p.waitForTimeout(100);await p.click('#dlist details[open] [data-a=plus]');await p.waitForTimeout(200);
console.log('menu stays open after +30:',await p.$$eval('#dlist details[open]',a=>a.length));
await p.screenshot({path:'c1.png',fullPage:true});
// stale banner : change profile
await p.goto(U+'#profil');await p.waitForTimeout(250);await p.click('#wedit');for(let i=0;i<6;i++){await p.click('#wnext');await p.waitForTimeout(120)}await p.click('.sttile[data-v=intense]');await p.waitForTimeout(600);await p.click('#wskip');await p.waitForTimeout(400);await p.goto(U+'#programme');await p.waitForTimeout(200);
console.log('stale banner (recalcul automatique, attendu false):',!!await p.$('#stalego'));
// lodging + excursion
await p.click('#bchg');await p.click('#lgcom summary');await p.fill('#bq','Sainte-Anne');await p.click('#lgres .lgc');await p.waitForTimeout(300);await p.click('#lgok');await p.waitForTimeout(400);
const pl=await LS('plan1');console.log('exc days:',pl.days.filter(d=>d.exc).map(d=>d.id+' '+d.steps.length+' steps start '+d.start));
const ex=pl.days.find(d=>d.exc);if(ex){await p.click("#dnum");await p.click(`#days [data-d=${ex.id}]`);await p.waitForTimeout(200);console.log('exc dsub:',await p.textContent('#dsub'));console.log(await p.$$eval('#dlist .leg',a=>a.map(x=>x.textContent.slice(0,70))));await p.screenshot({path:'c2.png'})}
console.log('MG note:',await p.evaluate(()=>!!document.querySelector('#dleft .note')));
// bus tag in Lieux
await p.goto(U+'#lieux');await p.waitForTimeout(200);console.log('tags loin/crue:',await p.$$eval('#llist .tag.tw',a=>[...new Set(a.map(x=>x.textContent))].join(', '),));
await p.goto(U+'#carte');await p.waitForTimeout(200);console.log('home pins on map:',await p.$$eval('#bigmap .homepin',a=>a.length));
console.log('errors',errs);await b.close()})();
