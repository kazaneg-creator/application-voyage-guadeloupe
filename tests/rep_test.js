const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:860}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('dialog',d=>d.accept());
const U='file://'+__ROOT+'/app/index.html';const setNb=async n=>{await p.goto(U+'#profil');await p.waitForTimeout(250);await p.click('#wedit');await p.click('#wnext');await p.waitForTimeout(150);await p.fill('#nbz',String(n));await p.dispatchEvent('#nbz','change');await p.click('#wskip');await p.waitForTimeout(500);await p.goto(U+'#programme');await p.waitForTimeout(300)};const LS=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('gwada.'+k)),k);
const html=require('fs').readFileSync(__ROOT+'/app/index.html','utf8');const PP=JSON.parse(html.slice(html.indexOf('const P=')+8,html.indexOf('}];',html.indexOf('const P='))+2));
const main=id=>{const x=PP.find(q=>q.id===id);return x&&!['resto','soiree','gouter','marche'].includes(x.cat)&&!/nocturne/i.test(x.nom)};
const prof=async()=>{const pl=await LS('plan1');return pl.days.map(d=>d.steps.filter(s=>main(s.id)).length+'/'+d.steps.length).join(' ')};
await p.goto(U);await p.waitForTimeout(400);await p.evaluate(()=>location.hash='profil');await p.waitForTimeout(150);
await p.click('#wnext');await p.waitForTimeout(200);await p.fill('#nbz','12');await p.dispatchEvent('#nbz','change');
for(let i=0;i<7;i++){await p.click('#wnext');await p.waitForTimeout(150)}await p.click('#wprog');await p.waitForTimeout(300);await p.goto(U+'#programme');await p.waitForTimeout(200);await p.$eval('#dtools',e=>e.hidden=false);await p.click('#repbtn');await p.click('#sheet [data-rep="debut"]');await p.waitForTimeout(500);await p.screenshot({path:'r1.png'});
console.log('debut 12j  main/total:',await prof());
await p.goto(U+'#programme');await p.waitForTimeout(300);await p.screenshot({path:'r2.png'});
for(const r of ['fin','bords','milieu','eq']){await p.$eval("#dtools",e=>e.hidden=false);await p.click("#repbtn");await p.waitForTimeout(150);if(r==='fin')await p.screenshot({path:'r3.png'});await p.click(`#sheet [data-rep="${r}"]`);await p.waitForTimeout(400);console.log(r.padEnd(7),await prof())}
// 20 days eq: balanced?
await setNb(20);await p.waitForTimeout(500);console.log('eq 20j  ',await prof());
await setNb(15);await p.waitForTimeout(500);console.log('eq 15j (Marc)',await prof(),await p.textContent('#dsub'));
await p.$eval("#dtools",e=>e.hidden=false);await p.click("#repbtn");await p.click('#sheet [data-rep="debut"]');await p.waitForTimeout(400);console.log('debut 15j',await prof());
console.log('arrival tag:',await p.textContent('#dsub'));
console.log('errors',errs);await b.close()})();
