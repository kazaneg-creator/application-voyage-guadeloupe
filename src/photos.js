/* ---------- photos nettes (24/12/2026) : chaque photo prend la taille qui convient à sa place à l'écran ----------
   PXT = {nom: [vignette, moyenne, bandeau, HD]} (largeurs, src/photos.py). L'appli affiche d'abord l'image demandée, puis
   la remplace par la plus petite taille assez nette. HD (img/x/) : jamais sur téléphone ni en économie de données. */
const PXT=/*PXT*/{};
const pxBad=new Set(),pxOk=new Set();
const pxHd=()=>Math.min(screen.width,screen.height)>=600&&!(navigator.connection&&navigator.connection.saveData);
function pxInfo(u){const m=/(?:^|\/)img\/(?:(t|h|x)\/|m\/(?:t\/)?)?([\w-]+)\.(jpg|webp)/.exec(u||'');if(!m)return null;const w=m[3]==='webp',k=(w?'m':'')+m[2],s=PXT[k];if(!s)return null;
  const P=w?[`img/m/t/${m[2]}.webp`,`img/m/${m[2]}.webp`,'',`img/x/${m[2]}.webp`]:[`img/t/${m[2]}.jpg`,`img/${m[2]}.jpg`,`img/h/${m[2]}.jpg`,`img/x/${m[2]}.jpg`];
  const L=s.map((n,i)=>[n,P[i],i]).filter(x=>x[0]);return {L,cur:L.find(x=>u.endsWith(x[1]))}}
/* photo à utiliser pour couvrir r (px CSS) ; null = rien à changer */
function pxPick(u,r){const q=pxInfo(u);if(!q||!q.cur||r.width<8||r.height<8)return null;const need=Math.max(r.width,r.height*1.5)*Math.min(devicePixelRatio||1,3)*.92;
  if(q.cur[0]>=need)return null;const L=q.L.filter(x=>!pxBad.has(x[1])&&(x[2]!==3||pxHd())).sort((a,b)=>a[0]-b[0]);
  const b=L.find(x=>x[0]>=need)||L[L.length-1];return b&&b[0]>q.cur[0]?b[1]:null}
const pxUrl=e=>e.tagName==='IMG'?e.getAttribute('src'):(/url\(["']?([^"')]+)/.exec(e.style.backgroundImage)||[])[1];
function pxFix(e){if(!e.isConnected)return;const u=pxUrl(e),n=pxPick(u,{width:e.offsetWidth,height:e.offsetHeight});if(!n)return;
  const put=()=>{if(pxUrl(e)!==u)return;if(e.tagName==='IMG')e.src=n;else e.style.backgroundImage=`url(${n})`};
  if(pxOk.has(n))return put();const i=new Image();i.onerror=()=>{pxBad.add(n);pxFix(e)};
  i.onload=()=>{pxOk.add(n);(i.decode?i.decode():Promise.resolve()).then(put,put)};i.src=n}
if('IntersectionObserver' in window){
  const SEL='img[src*="img/"],[style*="img/"]',seen=new WeakSet(),all=()=>document.querySelectorAll(SEL);
  const io=new IntersectionObserver(L=>L.forEach(x=>x.isIntersecting&&pxFix(x.target)),{rootMargin:'300px'});
  const add=e=>{if(!seen.has(e)){seen.add(e);io.observe(e)}};
  new MutationObserver(M=>{const now=new Set();for(const m of M){if(m.type==='attributes'){now.add(m.target);continue}for(const n of m.addedNodes){if(n.nodeType!==1)continue;if(n.matches(SEL))add(n);n.querySelectorAll(SEL).forEach(add)}}now.forEach(e=>{if(e.matches(SEL)){add(e);pxFix(e)}})})
    .observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['src']});
  all().forEach(add);let t=0;const again=()=>{clearTimeout(t);t=setTimeout(()=>all().forEach(e=>{io.unobserve(e);io.observe(e)}),250)};
  addEventListener('resize',again);addEventListener('online',()=>{pxBad.clear();again()})}
