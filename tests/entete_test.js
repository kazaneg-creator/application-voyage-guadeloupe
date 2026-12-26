/* en-tête : date du jour, une seule ligne, même hauteur, changement à minuit */
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2];
await Promise.all([320,360,390,820,1280].map(async w=>{const p=await b.newPage({viewport:{width:w,height:800},deviceScaleFactor:2,locale:'en-US'});p.on('pageerror',e=>err.push(e.message));await p.clock.install({time:new Date('2026-12-26T10:00:00')});await p.goto('file://'+path.resolve(__dirname,'../app/_t.html')+'#programme');await p.clock.runFor(800);
const T=s=>p.evaluate(s=>__t(s),s);
const see=async(date,nb,now,re,tag)=>{await p.clock.setFixedTime(new Date(now+'T10:00:00'));for(const v of ['programme','accueil','lieux','pratique']){await p.evaluate(v=>location.hash=v,v);await p.clock.runFor(200);await T(`(()=>{plan.date=${date?`'${date}'`:'null'};while(plan.days.length<${nb})plan.days.push({id:'J'+(plan.days.length+1),start:'08:30',steps:[]});plan.days.length=${nb};hdMsg(true)})()`);
 const r=await p.evaluate(()=>{const e=document.getElementById('hmsg'),c=getComputedStyle(e);return {t:e.textContent,o:e.scrollWidth-e.clientWidth,h:e.getBoundingClientRect().height,l:parseFloat(c.fontSize)*1.8,vis:e.getBoundingClientRect().width>0}});
 if(!r.vis)continue;if(!re.test(r.t)||r.o>0||r.h>r.l)err.push([w,v,tag,JSON.stringify(r)].join(' '));if(S&&w===390&&v==='programme')await p.locator('header.hpc').screenshot({path:`${S}/hd_${tag}.png`})}};
await see('2026-12-21',30,'2026-12-26',/^(Samedi 26 décembre|Sam\. 26 déc\.) · Jour 6 sur 30$/,'pendant');
await see('2027-01-11',15,'2026-12-26',/^(Samedi 26 décembre|Sam\. 26 déc\.) · Départ dans 16 jours$/,'avant');
await see(null,15,'2026-12-26',/^(Samedi 26 décembre|Sam\. 26 déc\.) · 15 jours, 5 îles$/,'sans');
await see('2027-04-20',21,'2026-09-23',/^(Mercredi 23 septembre|Mer\. 23 sept\.) · Départ dans 209 jours$/,'long');
await see('2027-02-02',15,'2027-02-01',/^(Lundi 1er février|Lun\. 1er févr\.) · Départ demain$/,'demain');
await see('2026-12-01',15,'2026-12-26',/^(Samedi 26 décembre|Sam\. 26 déc\.) · 15 jours, 5 îles$/,'apres');
await T("(()=>{plan.date='2026-12-21';hdMsg(true)})()");await p.clock.setFixedTime(new Date('2026-12-27T00:00:30'));await p.clock.runFor(61000);const t=await p.locator('#hmsg').textContent();if(!/27 déc.*Jour 7/.test(t))err.push(w+' minuit '+t)}).map(x=>x.catch(e=>err.push(e.message.split('\n')[0]))));
console.log(err.length?'ERREURS '+err.slice(0,8).join(' | '):'en-tête : tout est bon');await b.close()})()
