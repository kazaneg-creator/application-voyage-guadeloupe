// Version installable : service worker, hors connexion, fonds de carte, tuiles HD au fil de l'eau (22/12/2026)
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844}});const p=await c.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
const U='http://localhost:8765/index.html';
await p.addInitScript(()=>{localStorage.setItem('gwada.profok','true')});
await p.goto(U);await p.evaluate(()=>navigator.serviceWorker.ready);await p.waitForTimeout(3000);await p.reload();await p.waitForTimeout(800);
console.log('SW actif :',await p.evaluate(()=>!!navigator.serviceWorker.controller));
const ck=()=>p.evaluate(async()=>{const o={};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).length;return o});
console.log('caches :',JSON.stringify(await ck()));
console.log('tuiles HD hors cache principal :',await p.evaluate(async()=>{const k=(await caches.keys()).find(x=>/^gwada-[0-9a-f]{8}$/.test(x));const L=(await (await caches.open(k)).keys()).map(r=>r.url);return !L.some(u=>u.includes('/fond/hd/'))&&L.some(u=>u.endsWith('/img/fond/photo.webp'))&&L.some(u=>u.endsWith('/img/boussole/gravure.webp'))}));
// zoom sur la carte : des tuiles HD se chargent et sont gardées
await p.goto(U+'#carte');await p.waitForTimeout(1500);
const sv=await p.$('#bigmap svg'),bb=await sv.boundingBox();for(let k=0;k<4;k++){await p.mouse.dblclick(bb.x+bb.width*.3,bb.y+bb.height*.45);await p.waitForTimeout(400)}
await p.waitForTimeout(1500);const hd1=(await ck())['gwada-cartes-hd']||0;console.log('tuiles HD gardées après zoom :',hd1);
// bouton « Télécharger les cartes HD »
await p.goto(U+'#plus');await p.waitForTimeout(600);await p.$eval('#hdbtn',e=>e.scrollIntoView());await p.click('#hdbtn');await p.waitForFunction(()=>/disponibles|échec/.test(document.getElementById('hdst').textContent),null,{timeout:30000});
console.log('bouton HD :',await p.textContent('#hdst'),'| cache HD :',(await ck())['gwada-cartes-hd']);
// hors connexion
await c.setOffline(true);await p.goto(U+'#carte');await p.waitForTimeout(1500);
const okImg=src=>p.evaluate(async s=>{try{const r=await fetch(s);return r.ok}catch(e){return false}},src);
console.log('hors ligne : fond',await okImg('img/fond/photo.webp'),'| tuile HD',await okImg('img/fond/hd/aqua_2_1.webp'),'| boussole',await okImg('img/boussole/aquarelle.webp'),'| carte affichée',!!await p.$('#bigmap image.cfondi'));
await p.goto(U+'#lieux');await p.waitForTimeout(800);console.log('hors ligne : Lieux',!!await p.$('#lxhero'));
await c.setOffline(false);
console.log('errors',errs);await b.close()})();
