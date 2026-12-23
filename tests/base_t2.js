const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:860},geolocation:{latitude:16.30616,longitude:-61.7939},permissions:['geolocation']});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const U='file://'+__ROOT+'/app/index.html';const LS=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('gwada.'+k)),k);
await p.addInitScript(()=>{addEventListener('DOMContentLoaded',()=>new MutationObserver(()=>{const b=document.getElementById('islno'),s=document.getElementById('sheet');if(b&&s&&s.open)b.click()}).observe(document.body,{subtree:true,childList:true}))}); /* ferme « Où dors-tu sur l'île ? » (23/12/2026) */
await p.goto(U);await p.waitForTimeout(300);await p.evaluate(()=>location.hash='profil');await p.waitForTimeout(150);await p.click('#wskip');await p.goto(U+'#programme');await p.waitForTimeout(300);
const before=JSON.stringify((await LS('plan1'))?.days?.map(d=>d.steps.map(s=>s.id)));
await p.click("#dnum");await p.click('#days [data-d=J3]');await p.click('#bchg');await p.click('#sheet .lgd:not(#lgcom) summary');await p.fill('#bll','16,2245 ; -61,3862');await p.click('#bllok');await p.waitForTimeout(300);await p.click('#lgok');await p.waitForTimeout(400);
let pl=await LS('plan1');console.log('J3 base',JSON.stringify(pl.days[2].base),'J1 auto?',!!pl.days[0].auto,'J3 auto',!!pl.days[2].auto);
await p.click('#undo');await p.waitForTimeout(300);pl=await LS('plan1');console.log('undo -> base gone',!pl.days[2].base,'same as before',JSON.stringify(pl.days.map(d=>d.steps.map(s=>s.id)))===before||before==='undefined');
// GPS
await p.click('#bchg');await p.click('#bgps');await p.waitForTimeout(800);await p.click('#lgok');await p.waitForTimeout(300);pl=await LS('plan1');console.log('gps base',pl.days[2].base&&pl.days[2].base.n);
// replan button
await p.click("#dnum");await p.click('#days [data-d=J5]');await p.$eval("#dtools",e=>e.hidden=false);await p.click("#dreplan");await p.waitForTimeout(400);console.log('note:',await p.evaluate(()=>document.querySelector('.note.okn')?.innerText));
// remove base
await p.click("#dnum");await p.click('#days [data-d=J3]');await p.click('#bchg');await p.click('#bdel');await p.waitForTimeout(400);pl=await LS('plan1');console.log('removed',!pl.days[2].base,'J3 baseline:',await p.evaluate(()=>document.querySelector('#dbase').innerText.slice(0,80)));
// copy text day
await p.screenshot({path:'b7.png'});console.log('errors',errs);await b.close()})();
