const __ROOT=require('path').resolve(__dirname,'..');
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const c=await b.newContext({viewport:{width:400,height:860}});const p=await c.newPage();
await p.goto('http://localhost:8765/index.html#carte');await p.waitForTimeout(500);await p.click('#wskip').catch(()=>{});
await p.goto('http://localhost:8765/index.html#carte');await p.waitForTimeout(500);await p.click('#lmbtn');await p.waitForTimeout(1200);
console.log(await p.$eval('#lmap',e=>JSON.stringify(e.getBoundingClientRect())+' '+getComputedStyle(e).display));
await p.$eval('#lmap',e=>e.scrollIntoView());await p.screenshot({path:'o4.png'});await b.close()})();
