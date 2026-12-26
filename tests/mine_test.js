/* « Mes lieux » : cartes, filtres, état vide, barre d'avancée */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2]||'';const ko=(c,m)=>{if(!c)err.push(m)};
const go=async(w,h,fav,done,n)=>{const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:S?2:1}),p=await c.newPage();p.on('pageerror',e=>err.push(n+' '+e.message));p.on('requestfailed',r=>/ABORTED/.test(r.failure().errorText)||err.push(n+' KO '+r.url()));
await p.addInitScript(([f,d])=>{if(localStorage.getItem('gwada.profok'))return;localStorage.setItem('gwada.profok','true');localStorage.setItem('gwada.fav',JSON.stringify(f));localStorage.setItem('gwada.done',JSON.stringify(Object.fromEntries(d.map((i,k)=>[i,{t:1e12+k}]))))},[fav,done]);
await p.goto('file://'+require('path').resolve(__dirname,'../app/index.html')+'#lieux');await p.waitForTimeout(400);await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Explorer').click());await p.click('[data-drw=mine]');await p.waitForTimeout(400);
const q=()=>p.evaluate(()=>({n:document.getElementById('lxcount').textContent.trim(),on:[...document.querySelectorAll('#lxmine [aria-checked=true]')].map(x=>x.dataset.ic).join(),bad:[...document.querySelectorAll('#lxmine .lxmy')].filter(x=>{const t=x.querySelector('.lxtyt').getBoundingClientRect(),r=x.getBoundingClientRect(),m=x.querySelector('.lxmn');return t.top<r.top||t.right>r.right||(m&&m.getBoundingClientRect().bottom>t.top)}).length,sw:document.documentElement.scrollWidth-innerWidth}));
const shot=async s=>{if(S){await p.addStyleTag({content:'nav{display:none!important}'});await p.waitForTimeout(500);await(await p.$('#lxmine')).screenshot({path:`${S}/mt_${n}${s}.png`})}};
let r=await q();ko(!r.bad,n+' textes qui se chevauchent');ko(r.sw<=0,n+' déborde');await shot('');
if(fav.length){await p.click('[data-ic=fav]');await p.waitForTimeout(250);r=await q();ko(r.on==='fav'&&r.n.startsWith(fav.length+' '),n+' favoris '+JSON.stringify(r));await shot('_on');await p.click('[data-ic=fav]')}
else{await p.click('[data-deck]');await p.waitForTimeout(300);ko(await p.evaluate(()=>document.getElementById('lxdeck').open),n+' pile non ouverte');await p.click('#lxdx');await p.waitForTimeout(200)}
await p.click('[data-ic=afaire]');await p.waitForTimeout(200);r=await q();ko(r.n.startsWith((117-done.length)+' '),n+' à découvrir '+r.n);
if(done.length){await p.click('[data-ic=faits]');await p.waitForTimeout(200);r=await q();ko(r.on==='faits'&&r.n.startsWith(done.length+' '),n+' faits '+JSON.stringify(r));const w=await p.evaluate(()=>parseFloat(document.querySelector('.lxmp i').style.width));ko(w>=4&&w<100,n+' barre '+w)}
else ko(await p.isDisabled('[data-ic=faits]'),n+' faits actif à vide');await c.close()};
const F=[26,49,31,42,20,16,62,24],D=[2,5,7,12,29,30,33,46,50,59];
await Promise.all([go(390,844,F,D,'tel'),go(320,700,F,D,'petit'),go(390,844,[],[],'vide'),go(390,844,F.slice(0,3),D.slice(0,2),'trois'),go(820,1180,F,D,'tab'),go(1280,860,[],[],'ordi')]);
console.log(err.length?'ERREURS '+err.join(' | '):'mes lieux : tout est bon');await b.close()})()
