const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:860}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
p.on('dialog',d=>d.accept());
const U='http://localhost:8765/index.html';
await p.goto(U);await p.waitForTimeout(400);await p.evaluate(()=>location.hash='profil');await p.waitForTimeout(150);await p.click('#wskip');
await p.goto(U+'#programme');await p.waitForTimeout(300);
await p.screenshot({path:'b1.png'});
// set lodging on day 1 : Sainte-Anne
await p.click('#bchg');await p.waitForTimeout(200);await p.click('#lgcom summary');await p.fill('#bq','sainte anne');await p.waitForTimeout(150);
await p.screenshot({path:'b2.png'});
await p.click('#lgres .lgc');await p.waitForTimeout(300);await p.fill('#bname','Gîte Sainte-Anne');await p.click('#lgok');await p.waitForTimeout(500);
const html=require('fs').readFileSync(__ROOT+'/build/pwa/index.html','utf8');const PP=JSON.parse(html.slice(html.indexOf('const P=')+8,html.indexOf('}];',html.indexOf('const P='))+2));const nm=id=>{const x=PP.find(q=>q.id===id);return x?x.nom.slice(0,16)+'/'+x.ile.slice(0,6):'#'+id};
const LS=k=>p.evaluate(k=>JSON.parse(localStorage.getItem('gwada.'+k)),k);
const sum=async()=>{const pl=await LS('plan1');let lb=null;return pl.days.map(d=>{if(d.base&&!d.base.only)lb=d.base;const b=d.base||lb;return d.id+' '+(b?b.n:'-')+(d.auto?' A':'')+' ['+d.steps.map(s=>nm(s.id)).join(' | ')+']'}).join('\n')};
const dayInfo=async()=>p.evaluate(()=>document.querySelector('#dsum').innerText.replace(/\n/g,' ')+' || '+document.querySelector('#dbase').innerText.replace(/\n/g,' '));
console.log(await sum());console.log(await dayInfo());
await p.screenshot({path:'b3.png',fullPage:true});
// day 6 : move to Deshaies from that day
await p.click("#dnum");await p.click('#days [data-d=J6]');await p.click('#bchg');await p.click('#lgcom summary');await p.fill('#bq','Deshaies');await p.waitForTimeout(150);await p.click('#lgres .lgc');await p.waitForTimeout(300);await p.click('#lgok');await p.waitForTimeout(500);
// day 9 : Terre-de-Haut only that day
await p.click("#dnum");await p.click('#days [data-d=J9]');await p.click('#bchg');await p.click('#lgcom summary');await p.fill('#bq','Terre-de-Haut');await p.waitForTimeout(150);await p.click('#lgres .lgc');await p.waitForTimeout(300);await p.selectOption('#lgto',await p.inputValue('#lgfrom'));await p.click('#lgok');await p.waitForTimeout(500);
console.log('--- after Deshaies J6 + Saintes J9 only');console.log(await sum());
// done: mark first step of J6 done and check removal elsewhere
const pl=await LS('plan1');const id=pl.days.find(x=>x.id==='J6').steps[0].id;pl.days.find(x=>x.id==='J10').steps.push({id,d:null});await p.evaluate(v=>localStorage.setItem('gwada.plan1',v),JSON.stringify(pl));await p.reload();await p.waitForTimeout(300);
await p.click("#dnum");await p.click('#days [data-d=J6]');await p.waitForTimeout(200);
await p.click("#dlist details.stm summary");await p.click('#dlist .stc [data-a="done"]');await p.waitForTimeout(300);
console.log('done',JSON.stringify(await LS('done')),'id',nm(id),'still in J10?',(await LS('plan1')).days.find(x=>x.id==='J10').steps.some(s=>s.id===id));console.log(await dayInfo());
await p.screenshot({path:'b4.png',fullPage:true});
// undo test
console.log('undo button?',!!await p.$('#undo'));
// copy text
console.log(await p.evaluate(()=>document.querySelector('#dlist').innerText.slice(0,900)));
// fiche done button from Lieux
await p.goto(U+'#lieux');await p.waitForTimeout(200);if(await p.isHidden('#lxq'))await p.click('#lxsrb');await p.fill('#lxq','ACTe');await p.press('#lxq','Enter');await p.waitForTimeout(200);await p.click('#lxboard .polb');await p.waitForTimeout(200);await p.click('#sdone');await p.waitForTimeout(200);await p.screenshot({path:'b5.png'});await p.keyboard.press('Escape');
console.log('done now',Object.keys(await LS('done')));
await p.goto(U+'#lieux');await p.waitForTimeout(300);if(await p.isHidden('#lxq'))await p.click('#lxsrb');await p.fill('#lxq','ACTe');await p.press('#lxq','Enter');await p.waitForTimeout(200);await p.screenshot({path:'b6.png'});
// reload persistence
await p.goto(U+'#programme');await p.waitForTimeout(300);console.log('persist base J6:',(await LS('plan1')).days.find(x=>x.id==='J6').base?.n);
console.log('scrollWidth',await p.evaluate(()=>document.documentElement.scrollWidth),'errors',errs);await b.close()})();
