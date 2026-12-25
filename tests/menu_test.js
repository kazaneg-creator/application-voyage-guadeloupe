/* menu « ⋯ » d'une étape faite : opaque, y compris ses parents, en clair et en sombre */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),err=[];
await Promise.all([[390,844,'light'],[390,844,'dark'],[820,1180,'light']].map(async([w,h,cs])=>{const p=await(await b.newContext({viewport:{width:w,height:h},colorScheme:cs})).newPage();p.setDefaultTimeout(8000);p.on('pageerror',e=>err.push(e.message));
await p.goto('file://'+require('path').resolve(__dirname,'../app/_t.html')+'#programme');await p.waitForTimeout(700);await p.click('#pinvfast');await p.waitForTimeout(300);
await p.evaluate(()=>__t("pgGo(plan.days.find(d=>d.steps.length>1).id)"));await p.waitForTimeout(300);await p.click('.pgmb');await p.click('details[open] [data-a=done]');await p.waitForTimeout(300);
await p.evaluate(()=>{document.querySelector('.isdone details').open=true});await p.waitForTimeout(300);
const r=await p.evaluate(()=>{let e=document.querySelector('details[open] .stcm'),o=1;const bg=getComputedStyle(e).backgroundColor;for(;e;e=e.parentElement)o*=getComputedStyle(e).opacity;return {o,bg,c:getComputedStyle(document.querySelector('.isdone .pgc')).opacity}});
if(r.o!==1||/rgba\(.*, ?0?\.?\d*\)$/.test(r.bg)&&!/, 1\)$/.test(r.bg)||r.c==='1')err.push(w+cs+JSON.stringify(r))}));
console.log(err.length?'ERREURS '+err.join(' | '):'menu : tout est bon');await b.close()})()
