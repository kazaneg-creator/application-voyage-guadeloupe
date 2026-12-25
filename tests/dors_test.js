/* « Où dors-tu ? » : listes fermées à chaque arrivée, coche sur l'île, une île ouverte à la fois */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2];
await Promise.all([320,390,820].map(async w=>{const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:2});p.setDefaultTimeout(8000);p.on('pageerror',e=>err.push(w+' '+e.message));
const ok=(c,m)=>{if(!c)err.push(w+' '+m)},nb=()=>p.evaluate(()=>document.querySelectorAll('#sheet details[open]').length),op=()=>p.evaluate(()=>{__t('baseSheet(0)')});
await p.goto('file://'+require('path').resolve(__dirname,'../app/_t.html')+'#programme');await p.waitForTimeout(600);await p.click('#pinvfast');await p.waitForTimeout(400);
await op();ok(await nb()===0,'1re fois ouvert');ok(await p.locator('.lgok1').count()===0,'coche sans logement');
const com=()=>p.click('#lgcom>summary'),isl=k=>p.locator('.lgi>summary').nth(k).click();
await com();await isl(0);await p.waitForTimeout(150);await isl(1);await p.waitForTimeout(250);ok(await p.locator('.lgi[open]').count()===1,'deux îles ouvertes');
ok(await p.evaluate(()=>{const r=document.querySelector('.lgi[open]>summary').getBoundingClientRect();return r.top>=-1&&r.bottom<=innerHeight}),'île ouverte hors écran');
await p.click('#bclose');await op();ok(await nb()===0,'ouvert après fermeture');
await com();await isl(0);await p.waitForTimeout(150);const n=await p.locator('.lgi[open] .lgc b').first().textContent();await p.locator('.lgi[open] .lgc').first().click();
await p.click('#lgback');ok(await nb()===0,'ouvert après Changer d\'endroit');
await com();await isl(0);await p.waitForTimeout(150);await p.locator('.lgi[open] .lgc').first().click();await p.click('#lgok');await p.waitForTimeout(500);
await p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close()));await op();ok(await nb()===0,'ouvert avec un logement choisi');
await com();ok(await p.locator('.lgi[open]').count()===0,'île ouverte');ok(await p.locator('.lgok1').count()===1&&(await p.locator('.lgok1').innerText()).includes(n),'coche absente');
await p.evaluate(()=>__t("(()=>{const l=LOC.find(l=>l[0]==='Capesterre-de-Marie-Galante');plan.days[0].base={n:l[0],lat:l[1],lon:l[2],src:'loc'};baseSheet(0)})()"));await com();
ok(await p.evaluate(()=>{const a=document.querySelector('.lgok1'),r=a.getBoundingClientRect(),s=a.closest('summary'),c=s.querySelector(':scope>small').getBoundingClientRect();return a.closest('.lgi').innerText.includes('Marie-Galante')&&a.scrollWidth<=a.clientWidth+1&&(!c.width||r.right<=c.left+1)&&r.bottom<=s.getBoundingClientRect().bottom+1}),'coche qui chevauche');
ok(await p.evaluate(()=>{const s=document.getElementById('sheet');return s.scrollWidth<=s.clientWidth}),'déborde');
await p.waitForTimeout(3500);if(S)await p.locator('#lgcom').evaluate(e=>e.scrollIntoView({block:'start'})),await p.waitForTimeout(300),await p.screenshot({path:`${S}/dors${w}.png`});
await p.locator('.lgn').nth(3).click();ok(await nb()===0,'ouvert après changement de jour')}));
console.log(err.length?'ERREURS '+err.join(' | '):'où dors-tu : tout est bon');await b.close()})()
