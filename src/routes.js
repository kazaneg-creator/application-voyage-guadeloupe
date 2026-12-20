/* ---------- itinéraires en voiture : réseau routier OpenStreetMap (données Overture Maps, licence ODbL) ---------- */
let RG=null;
/* décodage du réseau compact (entiers zigzag en base 64), fait une seule fois au premier trajet */
function rDec(R){if(R.n)return R;const A='ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_',s=R.s;let i=0;
  const nx=()=>{let z=0,k=0,c;do{c=A.indexOf(s[i++]);z+=(c&31)*2**k;k+=5}while(c&32);return z%2?-(z+1)/2:z/2};
  const N=nx(),n=new Array(2*N);let x=0,y=0;for(let j=0;j<N;j++){x+=nx();y+=nx();n[2*j]=x;n[2*j+1]=y}
  const M=nx(),e=new Array(M);let a=0;for(let j=0;j<M;j++){a+=nx();const b=a+nx(),t=nx()/10,q=nx(),r=[a,b,t];for(let k=0;k<2*q;k++)r.push(nx());e[j]=r}
  return {o:R.o,n,e,src:R.src}}
const rKm=(x1,y1,x2,y2)=>Math.hypot((x2-x1)*.9603,y2-y1)*111.32;
function rInit(){if(RG)return RG;ROADS=rDec(ROADS);const [X0,Y0,S]=ROADS.o,n=ROADS.n,N=n.length/2,E=ROADS.e;
  const EG=E.map(e=>{let x=n[2*e[0]],y=n[2*e[0]+1];const pts=[[X0+x/S,Y0+y/S]];for(let i=3;i<e.length;i+=2){x+=e[i];y+=e[i+1];pts.push([X0+x/S,Y0+y/S])}pts.push([X0+n[2*e[1]]/S,Y0+n[2*e[1]+1]/S]);return pts});
  const EF=EG.map(g=>{const c=[0];for(let i=1;i<g.length;i++)c.push(c[i-1]+rKm(g[i-1][0],g[i-1][1],g[i][0],g[i][1]));const t=c[c.length-1]||1;return c.map(v=>v/t)});
  const adj=Array.from({length:N},()=>[]);E.forEach((e,k)=>{adj[e[0]].push(k);if(e[1]!==e[0])adj[e[1]].push(k)});
  const comp=new Int32Array(N).fill(-1);let c=0;
  for(let i=0;i<N;i++){if(comp[i]>=0)continue;const st=[i];comp[i]=c;while(st.length){const u=st.pop();for(const k of adj[u]){const v=E[k][0]===u?E[k][1]:E[k][0];if(comp[v]<0){comp[v]=c;st.push(v)}}}c++}
  const G=new Map(),cell=.01;EG.forEach((g,k)=>g.forEach((p,i)=>{const key=Math.floor(p[0]/cell)+':'+Math.floor(p[1]/cell);if(!G.has(key))G.set(key,[]);G.get(key).push(k,i)}));
  return RG={EG,EF,adj,comp,G,cell,N,cache:new Map()}}
/* point de route le plus proche d'un lieu (sommet d'un tronçon) */
function rNear(p){const g=rInit(),cx=Math.floor(p.lon/g.cell),cy=Math.floor(p.lat/g.cell);let best=null,bd=1e9;
  for(let r=1;r<=4&&(!best||r<=2);r++)for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++){const L=g.G.get((cx+i)+':'+(cy+j));if(!L)continue;
    for(let q=0;q<L.length;q+=2){const k=L[q],v=L[q+1],pt=g.EG[k][v],d=rKm(p.lon,p.lat,pt[0],pt[1]);if(d<bd){bd=d;best={k,i:v,d}}}}
  return best}
/* plus court chemin en temps entre deux lieux ; null si le trajet demande un bateau */
function rPath(a,b){if(!a||!b||!a.lat||!b.lat)return null;const g=rInit(),key=a.lat+','+a.lon+'>'+b.lat+','+b.lon;if(g.cache.has(key))return g.cache.get(key);
  const A=rNear(a),B=rNear(b),E=ROADS.e;let res=null;
  if(A&&B&&A.d<3&&B.d<3&&g.comp[E[A.k][0]]===g.comp[E[B.k][0]]){
    const ea=E[A.k],eb=E[B.k],fa=g.EF[A.k][A.i],fb=g.EF[B.k][B.i];
    const dist=new Float64Array(g.N).fill(Infinity),via=new Int32Array(g.N).fill(-1),h=[];
    const push=x=>{h.push(x);let i=h.length-1;while(i){const p=(i-1)>>1;if(h[p][0]<=h[i][0])break;[h[p],h[i]]=[h[i],h[p]];i=p}};
    const pop=()=>{const t=h[0],l=h.pop();if(h.length){h[0]=l;let i=0;for(;;){const a2=2*i+1,b2=a2+1;let m=i;if(a2<h.length&&h[a2][0]<h[m][0])m=a2;if(b2<h.length&&h[b2][0]<h[m][0])m=b2;if(m===i)break;[h[m],h[i]]=[h[i],h[m]];i=m}}return t};
    const seed=(u,c)=>{if(c<dist[u]){dist[u]=c;push([c,u])}};seed(ea[0],ea[2]*fa);seed(ea[1],ea[2]*(1-fa));
    while(h.length){const [d,u]=pop();if(d>dist[u])continue;for(const k of g.adj[u]){const e=E[k],v=e[0]===u?e[1]:e[0],nd=d+e[2];if(nd<dist[v]){dist[v]=nd;via[v]=k;push([nd,v])}}}
    const c0=dist[eb[0]]+eb[2]*fb,c1=dist[eb[1]]+eb[2]*(1-fb),same=A.k===B.k?ea[2]*Math.abs(fa-fb):Infinity,G2=g.EG;
    let pts=null;
    if(same<=Math.min(c0,c1))pts=A.i<=B.i?G2[A.k].slice(A.i,B.i+1):G2[A.k].slice(B.i,A.i+1).reverse();
    else if(Math.min(c0,c1)<Infinity){const end=c0<=c1?eb[0]:eb[1];
      const tail=c0<=c1?G2[B.k].slice(0,B.i+1):G2[B.k].slice(B.i).reverse();
      const parts=[];let u=end,guard=0;while(via[u]>=0&&guard++<g.N){const k=via[u],e=E[k],f=e[0]===u?e[1]:e[0];parts.push(e[0]===f?G2[k]:G2[k].slice().reverse());u=f}
      const head=u===ea[0]?G2[A.k].slice(0,A.i+1).reverse():G2[A.k].slice(A.i);
      pts=head.slice();parts.reverse().forEach(s=>pts.push(...s.slice(1)));pts.push(...tail.slice(1))}
    if(pts)res=[[a.lon,a.lat],...pts,[b.lon,b.lat]]}
  g.cache.set(key,res);return res}
/* découpe un parcours en tronçons route (pleins) et bateau (pointillés) */
function rLegs(pts){const out=[];for(let k=1;k<pts.length;k++){const a=pts[k-1],b=pts[k];if(a.lat===b.lat&&a.lon===b.lon)continue;const r=rPath(a,b);
  if(r){const l=out[out.length-1];if(l&&!l.boat)l.pts.push(...r.slice(1));else out.push({pts:r.slice(),boat:false})}else out.push({pts:[[a.lon,a.lat],[b.lon,b.lat]],boat:true})}return out}
