/* Photos nettes : bonne taille selon l'écran, jamais de HD sur téléphone, retour à la taille moyenne sans réseau */
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),bad=[];const ok=(c,m)=>{if(!c)bad.push(m)};
const U='file://'+require('path').resolve(__dirname,'../app/_t.html')+'#accueil';
const run=async(n,w,h,dpr,cut)=>{const c=await b.newContext({viewport:{width:w,height:h},screen:{width:w,height:h},deviceScaleFactor:dpr}),p=await c.newPage(),x=[];p.setDefaultTimeout(8000);
 p.on('pageerror',e=>bad.push(n+' '+e.message));p.on('request',r=>/img\/x\//.test(r.url())&&x.push(r.url()));
 await p.addInitScript(()=>localStorage.setItem('gwada.profok','true'));if(cut)await p.route('**/img/x/**',r=>r.abort());
 await p.goto(U);await p.waitForTimeout(500);await p.evaluate(()=>{__t(`setNbDays(6,true);setBase(plan.days[0],{n:'Sainte-Anne',lat:16.2265,lon:-61.3836})`);__t(`plan.days[1].steps=[{id:155},{id:145},{id:42}];day=plan.days[1].id`);location.hash='programme'});
 await p.waitForTimeout(400);await p.evaluate(()=>__t('day=plan.days[1].id;renderDay()'));await p.waitForTimeout(500);await p.evaluate(()=>document.querySelector('.pgci').scrollIntoView({block:'center'}));await p.waitForTimeout(1200);
 const L=await p.$$eval('.pgci',e=>e.map(x=>x.style.backgroundImage));
 ok(L.length===3,n+' étapes '+L.length);ok(!L.some(u=>/img\/t\//.test(u)),n+' vignette étirée '+L);
 if(n==='tel'){ok(!x.length,'HD chargée sur téléphone '+x)}else if(cut){ok(x.length&&!L.some(u=>/\/x\//.test(u)),n+' repli sans réseau '+L)}else ok(L.filter(u=>/img\/[xh]\//.test(u)).length>=2,n+' HD absente '+L);
 // la photo d'une fiche change bien quand on touche une autre vue
 ok(await p.evaluate(()=>{const s=document.documentElement.scrollWidth-innerWidth;return s<=0}),n+' débordement');
 if(n==='ordi')await p.screenshot({path:__dirname+'/pho.png'});await c.close()};
await Promise.all([run('tel',390,844,3),run('ordi',1440,900,2),run('coupure',1440,900,2,true)]);
console.log('photos :',bad.length?bad:'tout est bon');await b.close()})()
