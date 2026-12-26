/* composer sa journée : liste, confirmation, trajets longs, annulation, place libérée, recalcul ; haut du programme ; boussole */
const {chromium}=require('playwright'),path=require('path');(async()=>{const b=await chromium.launch(),err=[],S=process.argv[2],U='file://'+path.resolve(__dirname,'../app/_t.html');
const G={n:'Le Gosier',lat:16.206,lon:-61.492,src:'loc'};
const open=async(w,h=844,o={})=>{const c=await b.newContext({viewport:{width:w,height:h},...o}),p=await c.newPage();p.setDefaultTimeout(6000);p.on('pageerror',e=>err.push(w+' '+e.message));await p.goto(U+'#programme');await p.waitForTimeout(500);await p.click('#pinvfast');await p.waitForTimeout(200);await p.evaluate(g=>__t(`(()=>{setBase(plan.days[0],${JSON.stringify(g)});pgGo('J3')})()`),G);return p};
const T=(p,s)=>p.evaluate(s=>__t(s),s),sync=(p)=>T(p,"JSON.stringify(plan)"),ids=(p,j)=>T(p,`plan.days.find(d=>d.id==='${j}').steps.map(s=>s.id).join()`);
const yes=async p=>{await fit(p);if(await p.locator('#czyes').count())await p.click('#czyes')};
const J=[];
/* journée trop longue : on enlève l'activité ajoutée la première jusqu'à ce que la journée tienne */
async function fit(p){for(let i=0;i<9&&await p.locator('.vls').count();i++){if(await p.locator('#vlok').isEnabled())return p.click('#vlok');await p.locator('.vlr:not(.off) input:not([disabled])').first().click()}}
/* parcours complet sur 3 largeurs */
for(const w of [320,390,820])J.push((async()=>{const p=await open(w),ok=(c,m)=>{if(!c)err.push(w+' '+m)};
 const h=await p.evaluate(()=>({sw:document.documentElement.scrollWidth-innerWidth,r:[...document.querySelectorAll('.pgset>*')].map(e=>Math.round(e.getBoundingClientRect().top)),x:Math.max(...[...document.querySelectorAll('.pgset>*')].map(e=>e.getBoundingClientRect().right)),n:document.querySelector('.pgnav').getBoundingClientRect().bottom,t:document.querySelector('#dtitle').getBoundingClientRect().top}));
 ok(h.sw<=0&&h.x<=w,'haut déborde');ok(new Set(h.r).size===1,'réglages sur plusieurs lignes '+h.r);ok(h.t>=h.n-1,'titre sous les flèches');ok(await p.locator('#pgundo').isVisible(),'barre Annuler absente');
 const DUP="(a=>a.length-new Set(a).size)(plan.days.flatMap(d=>d.steps.map(s=>s.id)))",dup0=await T(p,DUP);const a0=await sync(p),i0=await ids(p,'J3');
 await p.click('#dcompo');ok(await p.locator('[data-off]').count()===i0.split(',').length,'étapes cochées');await p.click('#czx');ok(!await T(p,"$('sheet').open"),'fermeture sans changement');ok(await sync(p)===a0,'plan changé sans valider');
 await p.click('#dcompo');await p.click('#cznone');ok(await p.locator('[data-off]').count()===0,'tout décocher');
 await p.keyboard.press('Escape');ok(await p.locator('#czyes').count()===1,'question en quittant');await p.click('#cznon');
 await p.click('#czback');ok(await T(p,"CP.steps.map(s=>s.id).join()")===i0,'remettre');await p.click('#cznone');
 await p.locator('[data-on]').first().click();await yes(p);const one=await T(p,"CP.steps[0].id");
 /* idées adaptées : la première est proche du choix */
 ok(await T(p,"(L=>L[0].t!=null&&L[0].t<=35)(cpList())"),'idée loin des choix');
 /* déjà prévue : question puis déplacement */
 await p.click('[data-f=prevu]');const mv=+await p.locator('[data-on]').first().getAttribute('data-on'),from=await T(p,`plan.days.find(d=>d.steps.some(s=>s.id===${mv})).id`);
 await p.locator('[data-on]').first().click();ok(/déjà prévu/.test(await p.locator('#czb').innerText()),'pas de question');await p.click('#cznon');ok(!await T(p,`CP.steps.some(s=>s.id===${mv})`),'refus ignoré');
 await p.locator(`[data-on="${mv}"]`).click();await p.click('#czyes');ok(await T(p,`CP.steps.some(s=>s.id===${mv})`),'pas ajoutée');ok(await sync(p)===a0,'plan changé avant validation');
 /* thèmes */
 await p.click('[data-f=toi]');for(const g of ['mer','rando','gout','cult']){await p.click(`[data-g=${g}]`);ok(await T(p,`cpList().every(x=>grpOf(x.p.cat)==='${g}')&&cpList().length>0`),'thème '+g);await p.click(`[data-g=${g}]`)}
 /* fiche puis retour */
 const st=await T(p,"CP.steps.map(s=>s.id).join()");await p.locator('#czi [data-see]').first().click();await p.waitForTimeout(150);await T(p,"$('sheet').close()");await p.waitForTimeout(200);ok(await p.locator('.czo').isVisible()&&await T(p,"CP.steps.map(s=>s.id).join()")===st,'brouillon perdu après une fiche');
 const g=await p.evaluate(()=>{const s=document.getElementById('sheet'),d=document.querySelector('.czb').getBoundingClientRect();return [s.scrollWidth-s.clientWidth,Math.round(d.bottom-innerHeight),[...document.querySelectorAll('.czb button')].some(b=>b.scrollWidth>b.clientWidth+1)]});ok(g[0]<=0&&g[1]<=0&&!g[2],'liste déborde '+g);
 if(S)await p.screenshot({path:`${S}/cp${w}.png`});
 await p.click('#czok');await p.waitForTimeout(150);const now=await ids(p,'J3');ok(now.split(',').sort().join()===st.split(',').sort().join(),'journée validée '+now+' / '+st);ok(!(await ids(p,from)).split(',').includes(''+mv),'doublon');
 if(await T(p,"$('sheet').open")){ok(/se lib/.test(await p.locator('#sheet h2').innerText()),'place libérée');await p.locator('[data-gy]').first().click();await p.waitForTimeout(100);if(await T(p,"$('sheet').open"))await T(p,"$('sheet').close()")}
 ok(await T(p,DUP)<=dup0,'doublons');
 /* recalcul : la journée composée reste */
 const c3=await ids(p,'J3');await p.click('#undo');ok(await sync(p)===a0||await ids(p,'J3')===i0,'annuler');
 await p.click('#dcompo');await p.click('#cznone');await p.click('#czok');ok(await ids(p,'J3')===''&&await p.locator('#undo').isVisible(),'journée libre annulable');
 await T(p,"doReplan(plan.days[0])");ok(await ids(p,'J3')==='','journée libre remplie par le recalcul');
 await p.click('#dadd');ok(await p.locator('.czo').isVisible(),'Ajouter une étape');await p.click('#czfill');await p.click('#czyes');ok(await T(p,"CP.steps.length>0"),'complète');await p.click('#czok');await p.waitForTimeout(100);
 const f3=await ids(p,'J3');await T(p,"doReplan(plan.days[0])");ok(await ids(p,'J3')===f3,'composée changée par le recalcul');await T(p,"setNbDays(12)");ok(await ids(p,'J3')===f3,'composée changée par la durée');await T(p,"setBase(plan.days[0],{n:'Deshaies',lat:16.3056,lon:-61.7947})");ok(await ids(p,'J3')===f3,'composée changée par le logement');
 ok(await T(p,"plan.days.filter(d=>d.id!=='J3').every(d=>d.steps.every(s=>!plan.days[2].steps.some(x=>x.id===s.id)))"),'doublon de la journée composée')})());
/* trajets longs, tous les jours, position, date */
J.push((async()=>{const p=await open(390,844,{geolocation:{latitude:16.33,longitude:-61.70},permissions:['geolocation']}),ok=(c,m)=>{if(!c)err.push('route '+m)};
 await p.evaluate(()=>__t("setDate('2027-01-11')"));
 /* la question « Où dors-tu ? » d'une île s'ouvre 0,4 s après l'affichage du jour (testée dans isl1 et isl2) : coupée ici, elle masquait parfois le bouton */await T(p,'islAsk=()=>{}');
 for(let j=1;j<=15;j++){await p.evaluate(j=>__t(`(()=>{if($('sheet').open)$('sheet').close();pgGo('J${j}')})()`),j);const a=await sync(p);await p.click('#dcompo');if(await p.locator('#cznone').count())await p.click('#cznone');const n=await T(p,'cpList().length');if(n<3)err.push('J'+j+' '+n+' idées');
  await T(p,"(()=>{const x=cpList().find(x=>!x.w&&!x.cl);cpAdd(x.p.id)})()");ok(await T(p,'CP.steps.length')===1,'J'+j+' ajout');
  ok(await T(p,"(L=>{const k=L.findIndex(x=>x.cl);return k<0||L.slice(k).every(x=>x.cl)})(cpList())"),'J'+j+' fermés pas en dernier');
  await T(p,'cpQuit()');await yes(p);ok(await sync(p)===a,'J'+j+' plan modifié par le brouillon')}
 await T(p,"pgGo('J3')");await p.click('#dcompo');await p.click('#cznone');
 await T(p,"(()=>{const L=P.filter(p=>p.lat&&zone(p)==='G'&&!p.na&&!isDone(p.id)&&!hideReason(p)&&!EMB[p.id]&&p.cat!=='nautique'),H=cpHome(),far=L.slice().sort((a,b)=>tmin(H,b)-tmin(H,a)),a=far[0],b=L.slice().sort((x,y)=>tmin(a,y)-tmin(a,x))[0];cpAdd(a.id,1);cpAdd(b.id,1)})()");
 const dr=await T(p,"cpOn(d=>timeline(d)).drive"),tx=await p.locator('#czb').innerText();ok((dr>180)===/Trajets longs/.test(tx),'alerte '+dr+' '+tx);ok(dr>180,'cas trop court '+dr);
 if(S)await p.screenshot({path:`${S}/cplong.png`});await p.click('#cznear');ok(await T(p,"cpList().every(x=>x.t<=20)"),'plus proches');await p.click('#czok');await p.waitForTimeout(100);if(await T(p,"$('sheet').open"))await T(p,"$('sheet').close()");ok(/Trajets longs/.test(await p.locator('#dwarn').innerText()),'alerte dans le programme');
 await T(p,"pgGo('J4')");ok(!/Trajets longs/.test(await p.locator('#dwarn').innerText()),'alerte sur un jour proposé')})());
/* barre Annuler : disparaît, reste dans les outils */
J.push((async()=>{const p=await open(390),ok=(c,m)=>{if(!c)err.push('annuler '+m)};await p.waitForTimeout(9500);ok(!await p.locator('#pgundo').isVisible(),'barre toujours là');await p.click('#dtoolsb');ok(await p.locator('#dundo').isVisible(),'absent des outils');await p.click('#dundo');ok(!await T(p,'baseOf(plan.days[0])'),'pas annulé');ok(!await p.locator('#dundo').isVisible(),'encore proposé')})());
/* boussole : mots hors du cadran et dans le panneau */
for(const w of [320,390,820])J.push((async()=>{const p=await b.newPage({viewport:{width:w,height:844},deviceScaleFactor:2});p.setDefaultTimeout(5000);await p.addInitScript(()=>localStorage.setItem('gwada.profok','true'));await p.goto(U+'#lieux');await p.waitForTimeout(500);await T(p,"lxTab('exp',1)");await p.locator('[data-drw=env]').click();await p.waitForTimeout(500);
 const r=await p.evaluate(()=>{const i=document.querySelector('.lxbgi').getBoundingClientRect(),cx=i.left+i.width/2,cy=i.top+i.height/2,R=i.width/2*144/174,q=document.getElementById('lxdial').getBoundingClientRect();return {R,q:q.width,w:[...document.querySelectorAll('.lxcl')].map(t=>{const b=t.getBoundingClientRect(),dx=Math.max(b.left-cx,0,cx-b.right),dy=Math.max(b.top-cy,0,cy-b.bottom);return [t.textContent,Math.round(Math.hypot(dx,dy)-R),b.left>=q.left-1&&b.right<=q.right+1&&b.left>=0&&b.right<=innerWidth]})}});
 r.w.forEach(x=>{if(x[1]<0||!x[2])err.push('boussole '+w+' '+x)});console.log('boussole '+w+' diamètre '+Math.round(2*r.R)+' '+JSON.stringify(r.w));if(S){const s=p.locator('#lxdsvg');await s.scrollIntoViewIfNeeded();await p.waitForTimeout(200);await p.locator('#lxdial').screenshot({path:`${S}/bs${w}.png`})}})());
await Promise.all(J.map(j=>j.catch(e=>err.push(e.message.split('\n').slice(0,3).join(' ')))));
console.log(err.length?'ERREURS '+[...new Set(err)].join(' | '):'composer : tout est bon');await b.close()})()
