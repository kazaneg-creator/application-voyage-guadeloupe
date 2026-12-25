/* étiquettes Envie / Type / Mes lieux touchées au milieu de la liste : retour au menu, puis à sa place */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2];
await Promise.all([[390,844],[320,640],[820,1180],[1280,860]].map(async([w,h])=>{const p=await b.newPage({viewport:{width:w,height:h}});p.setDefaultTimeout(8000);p.on('pageerror',e=>err.push(w+' '+e.message));
const pause=async()=>{let a=-1;for(let i=0;i<25;i++){await p.waitForTimeout(110);const y=await p.evaluate(()=>scrollY);if(y===a)return;a=y}},ko=(c,m)=>{if(!c)err.push(w+' '+m)};
await p.addInitScript(()=>{localStorage.setItem('gwada.profok','true');localStorage.setItem('gwada.fav','[26,49,31]')});await p.goto('file://'+require('path').resolve(__dirname,'../app/index.html')+'#lieux');await p.waitForTimeout(400);await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Explorer').click());
const st=()=>p.evaluate(()=>{const bas=lxfbar.getBoundingClientRect().bottom,o=['env','type','mine'].filter(k=>!document.getElementById('lx'+k).hidden),d=o.length?document.getElementById('lx'+o[0]).getBoundingClientRect().top-bas:null,c=[...lxboard.children].find(x=>x.getBoundingClientRect().bottom>bas+40);return {o:o.join(),d:d&&Math.round(d),c:c&&c.textContent.slice(0,30),t:c&&Math.round(c.getBoundingClientRect().top),n:Math.round(lxcount.getBoundingClientRect().top-bas),y:scrollY}});
const tag=async k=>{await p.click(`[data-drw=${k}]`);await pause()};
await tag('type');await p.click('#lxtype [data-ic=mer]');await p.waitForTimeout(200);
for(const k of ['type','mine','env']){await p.evaluate(()=>scrollTo(0,1700));await pause();const a=await st();await tag(k);let r=await st();ko(r.o===k&&r.d>=-2&&r.d<20,k+' menu non visible '+JSON.stringify(r));if(S)await p.screenshot({path:`${S}/rt${w}${k}.png`});
 await tag(k);r=await st();ko(!r.o&&r.c===a.c&&Math.abs(r.t-a.t)<4,k+' place perdue '+JSON.stringify([a,r]))}
/* d'un menu à l'autre, puis retour */
await p.evaluate(()=>scrollTo(0,1700));await pause();const a=await st();await tag('type');await tag('mine');let r=await st();ko(r.o==='mine'&&r.d>=-2&&r.d<20,'passage '+JSON.stringify(r));await tag('mine');r=await st();ko(r.c===a.c&&Math.abs(r.t-a.t)<4,'retour après passage '+JSON.stringify([a,r]));
/* filtre changé : début de la liste, menu resté ouvert entre-temps */
await tag('type');await p.click('#lxtype [data-ic=rando]');await pause();r=await st();ko(r.o==='type'&&r.d>-60,'menu perdu après choix '+JSON.stringify(r));await tag('type');r=await st();ko(!r.o&&r.n>=-4&&r.n<40,'début de liste '+JSON.stringify(r));
/* en haut de page : ouvre et ferme sans bouger */
await p.evaluate(()=>scrollTo(0,0));await pause();await tag('type');r=await st();ko(r.o==='type'&&r.y===0,'haut '+JSON.stringify(r));await tag('type');r=await st();ko(!r.o&&r.y===0,'haut fermé '+JSON.stringify(r))}));
console.log(err.length?'ERREURS '+err.join(' | '):'retour au menu : tout est bon');await b.close()})()
