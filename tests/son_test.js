/* son et vibreur de la boussole : déclenchement sur les points, force, cadence, niveau */
const {chromium}=require('playwright');const F=process.argv[2]||'index.html';(async()=>{const b=await chromium.launch({args:['--autoplay-policy=user-gesture-required']});const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});const p=await c.newPage(),err=[];p.on('pageerror',e=>err.push(e.message));
const ko=(ok,m)=>{if(!ok)err.push(m)};
await p.addInitScript(()=>{localStorage.setItem('gwada.profok','true');window.VB=[];navigator.vibrate=x=>{VB.push([Math.round(performance.now()),x]);return true}});
await p.goto('file://'+require('path').resolve(__dirname,'../app',F)+'#lieux');await p.waitForTimeout(500);
await p.evaluate(()=>{window.SN=[];window.OS=0;const o=AudioContext.prototype.createBiquadFilter,q=AudioContext.prototype.createOscillator;AudioContext.prototype.createOscillator=function(){OS++;return q.call(this)};AudioContext.prototype.createBiquadFilter=function(){SN.push([OS>0]);OS=0;return o.call(this)}});
await p.evaluate(()=>[...document.querySelectorAll('button')].find(b=>b.textContent.trim()==='Explorer').click());
await p.tap('[data-lxd="env"],#lxbenv,button:has-text("Envie")');await p.waitForTimeout(500);
ko(await p.evaluate(()=>lxAC&&lxAC.state)==='running','son non prêt après le premier toucher');
await p.evaluate(()=>document.getElementById('lxdsvg').scrollIntoView({block:'center'}));await p.waitForTimeout(200);
const pos=()=>p.evaluate(()=>{const s=document.getElementById('lxdsvg'),m=s.getScreenCTM(),q=(x,y)=>{const d=new DOMPoint(x,y).matrixTransform(m);return [d.x,d.y]};return {a:q(50,150),b:q(250,150),v:q(150,150),n:document.querySelectorAll('.lxdot').length}});
const P=await pos();const z=()=>p.evaluate(()=>{VB.length=0;SN.length=0});const g=()=>p.evaluate(()=>({v:VB.slice(),s:SN.slice()}));
await z();await p.mouse.move(...P.a);await p.mouse.down();for(let i=1;i<=40;i++){await p.mouse.move(P.a[0]+(P.b[0]-P.a[0])*i/40,P.a[1]);await p.waitForTimeout(25)}
const r1=await g();await z();for(let i=0;i<8;i++){await p.mouse.move(P.b[0]+(i%2)*.3,P.b[1]);await p.waitForTimeout(30)}const im=await g();await p.mouse.up();
ko(r1.s.length>=3,/* 3 lieux sur la ligne depuis que la Pointe Allègre est en Histoire (26/12/2026) */'trop peu de sons en traversant : '+r1.s.length);ko(r1.s.every(x=>x[0]),'mauvais son');ko(im.s.length===0,'son sans bouger');
const tac=r1.v.filter(x=>x[1]!==12);ko(tac.length===r1.s.length,'vibreur et son différents');ko(tac.every((x,i)=>!i||x[0]-tac[i-1][0]>=50),'cadence trop rapide');
/* points blancs = fort */
await p.waitForTimeout(300);const w=await p.evaluate(()=>{const s=document.getElementById('lxdsvg'),m=s.getScreenCTM(),n=[...s.querySelectorAll('.lxdot.nr')].map(c=>{const d=new DOMPoint(+c.getAttribute('cx'),+c.getAttribute('cy')).matrixTransform(m);return [d.x,d.y]});return n[0]});
if(w){await z();await p.mouse.move(w[0],w[1]);await p.mouse.down();await p.waitForTimeout(60);const r=await g();await p.mouse.up();ko(r.s.length>0&&r.v.some(x=>x[1]===22),'point blanc sans son marqué')}else err.push('aucun point blanc');
/* niveau */
const N=await p.evaluate(async()=>{const R={};for(const k of ['ka','cran'])for(const f of [false,true]){let c=0,q=0;/* le bruit du son est aléatoire : moyenne de 12 rendus */for(let j=0;j<12;j++){const o=new OfflineAudioContext(1,22050,44100);lxSon(o,.01,f,k);const d=(await o.startRendering()).getChannelData(0);let m=0,e=0;d.forEach((v,i)=>{if(Math.abs(v)>m)m=Math.abs(v);if(Math.abs(v)>.004)e=i});c+=m/12;q=Math.max(q,e)}R[k+(f?'+':'')]=[+c.toFixed(3),Math.round(q/44.1-10)]}return R});
ko(Object.values(N).every(x=>x[0]>.03&&x[0]<.9&&x[1]<260),'niveau '+JSON.stringify(N));ko(N['ka+'][0]>N.ka[0]&&N['cran+'][0]>N.cran[0],'fort pas plus fort');
console.log('sons',r1.s.length,'dont forts',tac.filter(x=>x[1]===22).length,'niveaux [crête, ms]',JSON.stringify(N));console.log(err.length?'ERREURS '+err.join(' | '):'son : tout est bon');await b.close()})()
