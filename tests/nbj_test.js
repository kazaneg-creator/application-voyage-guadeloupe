const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:860}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const U='file://'+__ROOT+'/app/index.html';const LS=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('gwada.'+k)),k);
const html=require('fs').readFileSync(__ROOT+'/app/index.html','utf8');const PP=JSON.parse(html.slice(html.indexOf('const P=')+8,html.indexOf('}];',html.indexOf('const P='))+2));const nm=id=>{const x=PP.find(q=>q.id===id);return x?x.nom.slice(0,14)+'/'+x.ile.slice(0,5):'#'+id};
const sum=async()=>{const pl=await LS('plan1');return pl.days.map(d=>d.id+(d.auto?' A':'')+' ['+d.steps.map(s=>nm(s.id)).join(' | ')+']').join('\n')};
await p.goto(U);await p.waitForTimeout(400);await p.evaluate(()=>location.hash='profil');await p.waitForTimeout(150);
await p.screenshot({path:'n1.png'});
await p.click('#wnext');await p.waitForTimeout(200);await p.fill('#nbz','7');await p.dispatchEvent('#nbz','change');
for(let i=0;i<6;i++){await p.click('#wnext');await p.waitForTimeout(150)}await p.click('#wprog');await p.waitForTimeout(300);
await p.goto(U+'#programme');await p.waitForTimeout(300);
console.log('prefs.nbj',(await LS('prefs2')).nbj);console.log(await sum());
console.log('header',await p.textContent('#nbjh'),'label',await p.textContent('#dsub'));
await p.screenshot({path:'n2.png'});
// Pratique -> 20
await p.goto(U+'#profil');await p.waitForTimeout(300);await p.click('[data-ed=nbj]');await p.click('#sheet [data-nb="1"]');await p.fill('#nbq','20');await p.dispatchEvent('#nbq','change');
await p.screenshot({path:'n3.png'});
await p.click('#nbok');await p.waitForTimeout(500);let pl=await LS('plan1');console.log('20 days:',pl.days.length,'empty days',pl.days.filter(d=>!d.steps.length).length,'total steps',pl.days.reduce((a,d)=>a+d.steps.length,0));
console.log(await sum());
// back to default 15 via Pratique
await p.goto(U+'#profil');await p.waitForTimeout(200);await p.click('[data-ed=nbj]');await p.fill('#nbq','15');await p.dispatchEvent('#nbq','change');await p.click('#nbok');await p.waitForTimeout(400);
pl=await LS('plan1');console.log('15 -> label',await p.textContent('#dsub'),pl.days.length);
// reset day in 20-day mode? test dreset on 7-day: set 7 then modify then reset
await p.goto(U+'#profil');await p.click('[data-ed=nbj]');await p.fill('#nbq','7');await p.dispatchEvent('#nbq','change');await p.click('#nbok');await p.waitForTimeout(400);
await p.click('#dnext');await p.waitForTimeout(200);await p.click('#dlist details.stm summary');await p.click('#dlist details[open] [data-a="del"]');await p.waitForTimeout(200);await p.$eval("#dtools",e=>e.hidden=false);await p.click("#dreset");await p.waitForTimeout(300);console.log('after reset label',await p.textContent('#dsub'));
console.log('errors',errs);await b.close()})();
