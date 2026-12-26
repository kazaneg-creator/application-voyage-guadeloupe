/* ---------- Carte : aquarelle plein écran, thèmes, cartes postales, calques ---------- */
const CG={mer:['Plages et mer','#138a9c'],rando:['Randos et nature','#3f8a3c'],gout:['Saveurs','#d0603a'],cult:['Culture et soirées','#7b4bb7']};
const CISL=[ // anneau du trait de côte, nom, photo, phrase
 [5,'Grande-Terre','img/h/108.jpg','Plages de sable blanc, lagons et falaises'],
 [4,'Basse-Terre','img/h/46.jpg','Forêt tropicale, cascades et volcan'],
 [3,'Les Saintes','img/h/7.jpg','Une baie, un fort et des petites routes'],
 [2,'Les Saintes','img/h/7.jpg','Une baie, un fort et des petites routes'],
 [0,'Marie-Galante','img/h/104.jpg','Moulins, champs de canne et plages'],
 [1,'La Désirade','img/h/des.jpg','Plages sauvages, cactus et réserve naturelle']];
/* 8 balades, uniquement avec les lieux du carnet */
const BALADES=[
 {n:'Cascades et forêt de Basse-Terre',i:'Basse-Terre',g:'rando',s:[49,15,46,21],t:'Cascade aux écrevisses, jardin de Valombreuse, chutes du Carbet, et une cassave pour finir.'},
 {n:'Côte sous le vent, de Bouillante à Deshaies',i:'Basse-Terre',g:'mer',s:[24,61,25,37],t:'Parc des Mamelles, snorkeling à la Réserve Cousteau, jardin de Deshaies et coucher de soleil à Grande Anse.'},
 {n:'Mangrove et rhum de Sainte-Rose',i:'Basse-Terre',g:'mer',s:[5,140,107],t:'Kayak dans les palétuviers, déjeuner au Boukane, puis le musée du Rhum.'},
 {n:'Plages et saveurs du sud de Grande-Terre',i:'Grande-Terre',g:'mer',s:[27,42,17,22],t:'Îlet du Gosier, plage de la Caravelle, sorbets de Sainte-Anne, Pointe des Châteaux au bout de la route.'},
 {n:'Le nord sauvage de Grande-Terre',i:'Grande-Terre',g:'cult',s:[103,68,101,102,36],t:'Cimetière en damier, mémoire de Petit-Canal, falaises de la Grande Vigie, Porte d\'Enfer et Anse Laborde.'},
 {n:'Pointe-à-Pitre, marché et mémoire',i:'Grande-Terre',g:'cult',s:[31,16,12,14],t:'Marché couvert, bokit place de la Victoire, rue piétonne et Mémorial ACTe.'},
 {n:'Une journée aux Saintes',i:'Les Saintes',g:'mer',s:[7,33,20,34],t:'Fort Napoléon, plage de Pompierre, un tourment d\'amour et le Pain de Sucre.'},
 {n:'La Désirade sauvage',i:'La Désirade',g:'mer',s:[112,110,113,111],t:'Chapelle du Calvaire, jardin du Désert, plage à Fifi et plage du Souffleur.'}];
/* liaisons en bateau : tracés indicatifs, horaires et durées à vérifier */
const FERRY=[[[15.9727,-61.645],[15.869,-61.583]],[[16.231,-61.537],[15.884,-61.315]],[[16.2525,-61.268],[16.302,-61.079]],[[16.2525,-61.268],[16.173,-61.112],1]];
const DAYC=['#d93a5b','#138a9c','#e08a00','#3f8a3c','#7b4bb7','#0a5f8c','#b8860b','#c0392b'];
let cth=new Set(store.get('cth',Object.keys(CG))),CL=Object.assign({amb:true,prog:false,bal:false,near:false},store.get('carteL',{}));
let cFav=store.get('cfav',false),cFanT=0;
/* fond de carte illustré fourni par l'utilisateur (cahier des charges : 3000 × 2500 px, cadrage 61,90° O → 60,95° O et 16,56° N → 15,80° N) */
var CBG='';
/* fonds de carte IGN (22/12/2026) : photo aérienne par défaut, aquarelle en option, choix mémorisé et appliqué à toutes les cartes */
var CFOND=store.get('cfond','photo'),CFONDS={photo:['img/fond/photo.webp','#155276'],aqua:['img/fond/aquarelle.webp','#73afc7']},CZMIN=.05;
/* tuiles HD (6000 × 5000 découpé en 4 × 4) : chargées seulement quand on zoome et pour la zone visible */
const FHDN=4,FHDZ=.42;
function fondKey(){return CFOND==='aqua'?'aqua':'photo'}
function fondTiles(vb){if(!vb||vb[2]>FULL[2]*FHDZ)return [];const tw=FULL[2]/FHDN,th=FULL[3]/FHDN,L=[];
  for(let r=Math.max(0,Math.floor(vb[1]/th));r<=Math.min(FHDN-1,Math.floor((vb[1]+vb[3])/th));r++)for(let c=Math.max(0,Math.floor(vb[0]/tw));c<=Math.min(FHDN-1,Math.floor((vb[0]+vb[2])/tw));c++)L.push([r,c]);return L}
function fondTile(r,c){const tw=FULL[2]/FHDN,th=FULL[3]/FHDN;return `<image class="cfhd" data-t="${r}_${c}" href="img/fond/hd/${fondKey()}_${r}_${c}.webp" x="${(c*tw).toFixed(2)}" y="${(r*th).toFixed(2)}" width="${(tw+.15).toFixed(2)}" height="${(th+.15).toFixed(2)}" preserveAspectRatio="none" pointer-events="none"/>`}
function fondHD(vb){return fondTiles(vb).map(([r,c])=>fondTile(r,c)).join('')}
let cHDt=0;function cHD(){clearTimeout(cHDt);cHDt=setTimeout(()=>{const g=document.querySelector('#bigmap .cfhdg');if(!g||!cv)return;const have=new Set([...g.children].map(i=>i.dataset.t));
  fondTiles(cv).forEach(([r,c])=>{if(!have.has(r+'_'+c))g.insertAdjacentHTML('beforeend',fondTile(r,c))})},160)}
function fondSrc(){return (CFONDS[CFOND]||CFONDS.photo)[0]}
function fondBg(){return (CFONDS[CFOND]||CFONDS.photo)[1]}
/* bords de l'image fondus dans la couleur de la mer, pour ne pas voir de cadre */
function fondImg(vb){const W=FULL[2],H=FULL[3],c=fondBg(),e=W*.06,st=`<stop class="cfstop" offset="0" stop-color="${c}"/><stop class="cfstop" offset="1" stop-color="${c}" stop-opacity="0"/>`;
  return `<defs><linearGradient id="cfgT" x1="0" y1="0" x2="0" y2="1">${st}</linearGradient><linearGradient id="cfgB" x1="0" y1="1" x2="0" y2="0">${st}</linearGradient><linearGradient id="cfgL" x1="0" y1="0" x2="1" y2="0">${st}</linearGradient><linearGradient id="cfgR" x1="1" y1="0" x2="0" y2="0">${st}</linearGradient></defs>
   <image class="cfondi" href="${fondSrc()}" x="0" y="0" width="${W}" height="${H}" preserveAspectRatio="none" pointer-events="none"/><g class="cfhdg">${vb?fondHD(vb):''}</g>
   <g pointer-events="none"><rect x="0" y="0" width="${W}" height="${e}" fill="url(#cfgT)"/><rect x="0" y="${H-e}" width="${W}" height="${e}" fill="url(#cfgB)"/><rect x="0" y="0" width="${e}" height="${H}" fill="url(#cfgL)"/><rect x="${W-e}" y="0" width="${e}" height="${H}" fill="url(#cfgR)"/></g>`}
function fondSet(k){CFOND=k;store.set('cfond',k);document.querySelectorAll('image.cfhd').forEach(i=>i.setAttribute('href',`img/fond/hd/${fondKey()}_${i.dataset.t}.webp`));document.querySelectorAll('image.cfondi').forEach(i=>i.setAttribute('href',fondSrc()));document.querySelectorAll('svg.cfsvg').forEach(v=>v.style.background=fondBg());document.querySelectorAll('.cfstop').forEach(x=>x.setAttribute('stop-color',fondBg()));document.documentElement.dataset.fond=k;if(typeof lxDialBg==='function')document.querySelectorAll('image.lxbgi').forEach(i=>i.setAttribute('href',lxDialBg()));
  document.querySelectorAll('[data-fond]').forEach(b=>b.setAttribute('aria-checked',b.dataset.fond===k))}
document.documentElement.dataset.fond=CFOND;
let cv=null,cSel=null,cBal=-1,cDay='all',cIsl=null,cIslL=null,cNear=null,cSup=0,cZ=0;
const cIsle=p=>p.ile===ILETS?(p.geo==='Grand Cul-de-Sac marin'?'Basse-Terre':p.geo):p.ile;
const cVis=()=>P.filter(p=>p.lat&&cth.has(grpOf(p.cat))&&mcat.has(p.cat)&&!hideReason(p)&&(!cFav||fav.has(p.id)));
/* sans photo : l'illustration dessinée sert aussi de fond (26/12/2026) */
const cIll={},cImg=p=>IMG[p.id]?(IMG[p.id][0][3]||IMG[p.id][0][0]):cIll[p.id]||(cIll[p.id]='data:image/svg+xml,'+encodeURIComponent(illus(p).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="450" ')).replace(/[()']/g,c=>'%'+c.charCodeAt(0).toString(16)));
const cTop=L=>L.filter(p=>IMG[p.id]&&!p.na&&!isDone(p.id)).sort((a,b)=>match(b)-match(a)).slice(0,6).map(p=>p.id);
const U=()=>FULL[2]/1000;
const cK=()=>{const s=$('bigmap')?.querySelector('svg');return cv&&s&&s.clientWidth?cv[2]/s.clientWidth:U()*2.6};
const cU=()=>cK();
function cDeco(k){const svg=$('bigmap').querySelector('svg');svg.querySelectorAll('.cdk').forEach(g=>g.setAttribute('transform',`translate(${g.dataset.x} ${g.dataset.y}) scale(${k*.75*g.dataset.s})`));svg.querySelectorAll('.cil').forEach(t=>{t.style.fontSize=(27*k)+'px';t.style.strokeWidth=(5*k)+'px'})}
const LAYI='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/></svg>';
function cArt(){const u=U(),P2=(a,b)=>pj(b,a),pt=(lat,lon)=>P2(lat,lon).map(v=>v.toFixed(1)).join(' ');
  const blob=(lat,lon,rx,ry,c,o)=>{const [x,y]=pj(lon,lat);return `<ellipse cx="${x}" cy="${y}" rx="${rx*u}" ry="${ry*u}" fill="${c}" opacity="${o}"/>`};
  const tree=(lat,lon,s=1)=>{const [x,y]=pj(lon,lat);return `<g class="cdk" data-x="${x}" data-y="${y}" data-s="${s}" transform="translate(${x} ${y}) scale(${u*s})"><circle cy="-9" r="7" fill="#5f9e4f" opacity=".75"/><circle cx="5" cy="-6" r="5" fill="#4b8a44" opacity=".7"/><path d="M0 -3v8" stroke="#6b4f2a" stroke-width="1.6"/></g>`};
  const palm=(lat,lon,s=1)=>{const [x,y]=pj(lon,lat);return `<g class="cdk" data-x="${x}" data-y="${y}" data-s="${s}" transform="translate(${x} ${y}) scale(${u*s})" fill="none" stroke-linecap="round"><path d="M0 0c1-6 0-12-2-17" stroke="#7a5a32" stroke-width="1.8"/><path d="M-2-17c-5-2-9 0-11 3M-2-17c-3-4-8-5-11-4M-2-17c2-4 7-6 11-4M-2-17c4-1 8 1 10 5M-2-17c0-4 2-7 5-8" stroke="#4b8a44" stroke-width="2.2"/></g>`};
  const [vx,vy]=pj(-61.663,16.044),[mx,my]=pj(-61.27,15.95),[tx,ty]=pj(-61.84,16.165),[b1x,b1y]=pj(-61.5,15.83),[b2x,b2y]=pj(-61.46,16.165),[lx,ly]=pj(-61.6,16.335);
  return `<defs><filter id="wcE" x="-10%" y="-10%" width="120%" height="120%"><feTurbulence type="fractalNoise" baseFrequency="${(.035/u).toFixed(4)}" numOctaves="3" seed="7" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${5*u}" xChannelSelector="R" yChannelSelector="G"/></filter>
   <filter id="wcB" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${7*u}"/></filter><filter id="wcB2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${2.2*u}"/></filter>
   <clipPath id="landC"><path d="${coast}"/></clipPath></defs>
   ${CBG?`<image href="${CBG}" x="0" y="0" width="${FULL[2]}" height="${FULL[3]}" preserveAspectRatio="none" pointer-events="none"/>`:fondImg()}<g class="wc" pointer-events="none" display="none">
    <ellipse cx="${lx}" cy="${ly}" rx="${70*u}" ry="${30*u}" fill="#c9f1e8" opacity=".75" filter="url(#wcB)"/>
    <path d="${coast}" fill="none" stroke="#d6f4ee" stroke-width="${16*u}" stroke-linejoin="round" opacity=".85" filter="url(#wcB2)"/>
    <path d="${coast}" fill="#f4e6c4" filter="url(#wcE)"/>
    <g clip-path="url(#landC)" filter="url(#wcB)">${blob(16.15,-61.69,95,150,'#8fbf72',.75)}${blob(16.05,-61.66,40,45,'#5e9a52',.7)}${blob(16.3,-61.75,40,60,'#a7cc85',.6)}${blob(16.33,-61.4,150,70,'#d9e3a6',.6)}${blob(16.42,-61.47,60,50,'#c9dc95',.5)}${blob(15.95,-61.27,70,70,'#bcd889',.65)}${blob(16.32,-61.04,50,25,'#e6c891',.7)}${blob(15.865,-61.59,30,25,'#a9cf8a',.6)}</g>
    <path d="${coast}" fill="none" stroke="#b8894a" stroke-width="${1.4*u}" opacity=".45" filter="url(#wcE)"/>
    ${[[16.2,-61.71],[16.12,-61.665],[16.26,-61.73],[16.09,-61.62],[16.17,-61.645],[16.23,-61.69],[16.0,-61.7]].map(a=>tree(a[0],a[1],1.2)).join('')}
    <g class="cdk" data-x="${vx}" data-y="${vy}" data-s="1.5" transform="translate(${vx} ${vy}) scale(${u*1.5})"><path d="M-16 4 L-3 -14 L0 -11 L4 -15 L17 4Z" fill="#9b7a55" opacity=".7"/><path d="M-3 -14 L0 -11 L4 -15" fill="none" stroke="#6b4f2a" stroke-width="1.2"/><path d="M1 -18c-3-3 1-6-1-9M4 -19c2-3-1-5 1-8" fill="none" stroke="#a9a9a9" stroke-width="1.4" stroke-linecap="round" opacity=".8"/></g>
    ${palm(16.318,-61.78)}${palm(16.232,-61.39)}${palm(16.257,-61.31,1.1)}${palm(16.208,-61.47)}${palm(15.872,-61.575,.8)}${palm(16.31,-61.05,.9)}
    <g class="cdk" data-x="${mx}" data-y="${my}" data-s="1.3" transform="translate(${mx} ${my}) scale(${u*1.3})"><path d="M-5 6 L-4 -8 L4 -8 L5 6Z" fill="#c9a26b" opacity=".8"/><path d="M0 -8 l9-9M0 -8l-9-9M0 -8l9 9M0-8l-9 9" stroke="#6b4f2a" stroke-width="1.4"/></g>
    <g class="cdk" data-x="${tx}" data-y="${ty}" data-s="1.2" transform="translate(${tx} ${ty}) scale(${u*1.2})" opacity=".8"><ellipse rx="8" ry="6" fill="#6f9b6a"/><circle cx="9" cy="-1" r="3" fill="#6f9b6a"/><path d="M-5-5l-5-4M5-5l4-5M-5 5l-5 4M5 5l4 5" stroke="#6f9b6a" stroke-width="2.5" stroke-linecap="round"/></g>
    ${[[b1x,b1y],[b2x,b2y]].map(([x,y])=>`<g class="cdk" data-x="${x}" data-y="${y}" data-s="1.2" transform="translate(${x} ${y}) scale(${u*1.2})" opacity=".85"><path d="M-9 2h18l-4 5h-10z" fill="#8a5a2b"/><path d="M0 1V-14l9 13z" fill="#fff" stroke="#8a5a2b" stroke-width=".8"/><path d="M-1 0V-11l-7 11z" fill="#f6efe0" stroke="#8a5a2b" stroke-width=".8"/><path d="M-14 9c4-2 6 2 10 0s6 2 10 0 6 2 10 0" fill="none" stroke="#4fa7b3" stroke-width="1"/></g>`).join('')}
   </g>
   ${GP.map((r,i)=>`<path class="cisl" data-ring="${i}" d="M${r.map(([x,y])=>pj(x,y).map(v=>v.toFixed(1)).join(',')).join('L')}Z"/>`).join('')}
   <g class="clab">${LABELS.map(([t,a,b])=>{const [x,y]=pj(a,b);return `<text class="cil" data-isl="${t}" x="${x}" y="${y}" text-anchor="middle" style="font-size:${30*u}px">${t}</text>`}).join('')}</g>
   <g id="camb"></g><g id="crt"></g><g id="cpins"></g>`}
function cAmb(){const u=cU(),g=$('camb');if(!g)return;if(!CL.amb){g.innerHTML='';return}
  const [cx,cy]=pj(-61.03,16.11);
  g.innerHTML=SEA.map(([t,a,b])=>{const [x,y]=pj(a,b);return `<text class="csea" x="${x}" y="${y}" text-anchor="middle" style="font-size:${15*u}px">${t}</text>`}).join('')+
   `<text class="csea" x="${pj(-61.112,16.173)[0]}" y="${pj(-61.112,16.173)[1]+14*u}" text-anchor="middle" style="font-size:${13*u}px">Petite-Terre</text><circle cx="${pj(-61.112,16.173)[0]}" cy="${pj(-61.112,16.173)[1]}" r="${3*u}" fill="#f4e6c4" stroke="#b8894a" stroke-width="${.8*u}"/>`+
   FERRY.map(([a,b,f])=>{const [x1,y1]=pj(a[1],a[0]),[x2,y2]=pj(b[1],b[0]),mx=(x1+x2)/2+(y2-y1)*.18,my=(y1+y2)/2-(x2-x1)*.18;return `<path d="M${x1} ${y1}Q${mx} ${my} ${x2} ${y2}" fill="none" stroke="#2c7f8c" stroke-width="${1.6*u}" stroke-dasharray="${5*u} ${4*u}" opacity="${f?.45:.7}" stroke-linecap="round"/><g transform="translate(${(x1+2*mx+x2)/4} ${(y1+2*my+y2)/4}) scale(${u})"><circle r="8" fill="#fff" opacity=".85"/><path d="M-5 1h10l-2 3h-6zM-1 0v-6l4 6" fill="#2c7f8c"/></g>`}).join('')+
   `<g transform="translate(${cx} ${cy}) scale(${u*1.2})" class="crose"><circle r="22" fill="#fff" opacity=".35"/><circle r="22" fill="none" stroke="#8a6d45" stroke-width=".7"/><path d="M0-30 4-4 0 0-4-4ZM0 30 4 4 0 0-4 4Z" fill="#8a6d45"/><path d="M-30 0-4 4 0 0-4-4ZM30 0 4 4 0 0 4-4Z" fill="#c9a26b"/><path d="M0-30 4-4 0 0Z" fill="#d93a5b"/><text y="-34" text-anchor="middle" style="font-size:11px">N</text></g>`}
/* itinéraire du jour comme dans la carte du programme : départ du logement (ou de la veille), route jusqu'à l'embarcadère,
   traversée, étapes, puis retour par le port vers le logement du soir (22/12/2026) */
function cDayPts(d){const T=timeline(d);if(!T.L.some(x=>x.p.lat))return [];const D=dayPath(T);return D.back.length?D.go.concat(D.back.slice(1)):D.go}
function cRoutes(){const u=cU(),g=$('crt');if(!g)return;let h='';
  const line=(pts,c,w,dash)=>pts.length>1?`<polyline points="${pts.map(p=>(Array.isArray(p)?pj(p[0],p[1]):pj(p.lon,p.lat)).map(v=>v.toFixed(1)).join(',')).join(' ')}" fill="none" stroke="${c}" stroke-width="${w*u}" stroke-linecap="round" stroke-linejoin="round" ${dash?`stroke-dasharray="${dash*u} ${dash*u}"`:''} opacity=".9"/>`:'';
  if(CL.prog)plan.days.forEach((d,i)=>{if(cDay!=='all'&&cDay!==d.id)return;const pts=cDayPts(d);
    h+=rLegs(pts).map(l=>line(l.pts,DAYC[i%DAYC.length],cDay==='all'?2.4:4,l.boat?4:0)).join('')});
  if(CL.bal&&cBal>=0){const pts=BALADES[cBal].s.map(byId).filter(p=>p&&p.lat);h+=rLegs(pts).map(l=>line(l.pts,'#fff',l.boat?5:8)+line(l.pts,'#d93a5b',l.boat?3:4.2,l.boat?5:0)).join('')}
  if(CL.near&&cNear){const [x,y]=pj(cNear.lon,cNear.lat),k=pj(-61.5,16.2)[1]-pj(-61.5,16.2+1/111.32)[1];
    h+=[5,15].map(r=>`<circle cx="${x}" cy="${y}" r="${r*k}" fill="none" stroke="#2c7f8c" stroke-width="${1.2*u}" stroke-dasharray="${3*u} ${3*u}" opacity=".7"/>`).join('')}
  g.innerHTML=h}
function cPins(){const g=$('cpins'),svg=$('bigmap').querySelector('svg');if(!g||!svg)return;
  const k=cv[2]/(svg.clientWidth||1);cDeco(k);if(!cPins.k||Math.abs(k-cPins.k)/k>.02){cPins.k=k;cAmb();cRoutes()}const L=cList(),vis=cVis(),top=new Set(cTop(cIslL?L:vis)),inL=new Set(L.map(p=>p.id));
  const stops=CL.bal&&cBal>=0?BALADES[cBal].s:CL.prog&&cDay!=='all'?(plan.days.find(d=>d.id===cDay)?.steps||[]).map(s=>s.id):null;
  let ps=stops?stops.map(byId).filter(p=>p&&p.lat):cIslL?L:vis;
  const pos=p=>pj(p.lon,p.lat);let out='',cl=[];
  const pin=(p,i)=>{const [x,y]=pos(p),c=isDone(p.id)?'#9aa5a8':CG[grpOf(p.cat)][1],sel=p.id===cSel,s=k*(sel?1.3:1);
    if(stops)return `<g class="cp" data-id="${p.id}" transform="translate(${x} ${y}) scale(${s})" tabindex="0" role="button" aria-label="${i+1}. ${esc(p.nom)}"><path d="M0 0C-4-7-13-11-13-21A13 13 0 1 1 13-21C13-11 4-7 0 0Z" fill="${CL.bal&&cBal>=0?'#d93a5b':c}" stroke="#fff" stroke-width="2.2"/><text y="-21" text-anchor="middle" dominant-baseline="central" class="cpn">${i+1}</text></g>`;
    if(top.has(p.id)&&!stops)return `<g class="cp ph${sel?' on':''}" data-id="${p.id}" transform="translate(${x} ${y}) scale(${s})" tabindex="0" role="button" aria-label="${esc(p.nom)}, recommandé pour toi"><path d="M0 0-7-9H7Z" fill="#fff"/><circle cy="-33" r="25" fill="#fff"/><clipPath id="cc${p.id}"><circle cy="-33" r="22"/></clipPath><image href="${cImg(p)}" x="-22" y="-55" width="44" height="44" preserveAspectRatio="xMidYMid slice" clip-path="url(#cc${p.id})"/><circle cx="17" cy="-51" r="8" fill="${c}" stroke="#fff" stroke-width="2"/></g>`;
    return `<g class="cp${sel?' on':''}" data-id="${p.id}" transform="translate(${x} ${y}) scale(${s})" tabindex="0" role="button" aria-label="${esc(p.nom)}"><path d="M0 0C-4-7-12-10-12-20A12 12 0 1 1 12-20C12-10 4-7 0 0Z" fill="${c}" stroke="#fff" stroke-width="2"/><g transform="translate(-7 -27) scale(.58)" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${PICON[grpOf(p.cat)]}</g></g>`};
  if(stops)out=ps.map(pin).join('');
  else{const free=ps.filter(p=>!top.has(p.id)&&p.id!==cSel),cell=66,grid={};
    const noCl=cv[2]<FULL[2]*.16;
    free.forEach(p=>{const [x,y]=pos(p),key=noCl?p.id:Math.floor((x-cv[0])/k/cell)+':'+Math.floor((y-cv[1])/k/cell);(grid[key]=grid[key]||[]).push(p)});
    Object.values(grid).forEach(a=>{if(a.length===1)out+=pin(a[0]);else{const xs=a.map(pos),x=xs.reduce((s,q)=>s+q[0],0)/a.length,y=xs.reduce((s,q)=>s+q[1],0)/a.length;cl.push(a.map(p=>p.id));
      {const C2=2*Math.PI*19;let off=0;const ring=Object.keys(CG).map(g=>{const m=a.filter(p=>grpOf(p.cat)===g).length;if(!m)return '';const L2=m/a.length*C2,o=`<circle r="19" fill="none" stroke="${CG[g][1]}" stroke-width="5" stroke-dasharray="${L2.toFixed(1)} ${(C2-L2).toFixed(1)}" stroke-dashoffset="${(-off).toFixed(1)}" transform="rotate(-90)"/>`;off+=L2;return o}).join('');
      out+=`<g class="cc" data-cl="${cl.length-1}" transform="translate(${x} ${y}) scale(${k})" tabindex="0" role="button" aria-label="${a.length} lieux, zoomer"><circle r="22" fill="#fffdf6" opacity=".95"/>${ring}<circle r="15" fill="#0b4f57"/><text text-anchor="middle" dominant-baseline="central">${a.length}</text></g>`}}});
    out+=ps.filter(p=>top.has(p.id)&&p.id!==cSel).map(pin).join('');const sp=ps.find(p=>p.id===cSel);if(sp)out+=pin(sp)}
  const homes=(cFoc?[cFocHome()]:uniqBases()).filter(Boolean);out+=homes.map(hh=>{const [x,y]=pj(hh.lon,hh.lat),s=11*k;return `<path class="homepin" d="M${x-s} ${y+s*.9}V${y-s*.1}L${x} ${y-s}L${x+s} ${y-s*.1}V${y+s*.9}Z" fill="#1d2b36" stroke="#fff" stroke-width="${s*.25}"><title>Logement</title></path>`}).join('');
  if(CL.near&&cNear&&cNear.src==='gps'){const [x,y]=pj(cNear.lon,cNear.lat);out+=`<g transform="translate(${x} ${y}) scale(${k})" class="cme"><circle r="16" fill="#1a73e8" opacity=".18"/><circle r="7" fill="#1a73e8" stroke="#fff" stroke-width="2.5"/></g>`}
  g.innerHTML=out;g._cl=cl}
/* ---------- liste du carrousel selon le calque actif ---------- */
const cIslP=n=>P.filter(p=>p.lat&&cIsle(p)===n).sort((a,b)=>(!!hideReason(a)-!!hideReason(b))||match(b)-match(a));
function cList(){if(cIslL)return cIslP(cIslL);
  if(CL.bal&&cBal>=0)return BALADES[cBal].s.map(byId).filter(p=>p&&p.lat);
  const vis=cVis();
  if(CL.near&&cNear)return vis.slice().sort((a,b)=>km(cNear,a)-km(cNear,b)).slice(0,15);
  if(CL.prog&&cDay!=='all')return (plan.days.find(d=>d.id===cDay)?.steps||[]).map(s=>byId(s.id)).filter(p=>p&&p.lat);
  return vis.filter(p=>!p.na).sort((a,b)=>match(b)-match(a)).slice(0,20)}
function cCard(p,i){const g=grpOf(p.cat),sub=CL.near&&cNear&&!(CL.bal&&cBal>=0)?('à '+(Math.round(km(cNear,p)*10)/10).toString().replace('.',',')+' km'):match(p)+' % pour toi';
  return `<button type="button" class="ccard${p.id===cSel?' on':''}" data-id="${p.id}"><span class="cim" style="background-image:url(${cImg(p)})">${(CL.bal&&cBal>=0)||(CL.prog&&cDay!=='all')?`<i class="cnum">${i+1}</i>`:''}</span><span class="ctx"><small style="color:${CG[g][1]}">${CG[g][0]}</small><b>${esc(p.nom)}</b><span>${esc(p.lieu||cIsle(p))} · ${sub}</span></span></button>`}
function cBottom(){const b=$('cbot');if(!b)return;
  if(cFoc)return cFocBot();
  if(cIsl)return cPost();
  let head='',body='';
  if(CL.bal&&cBal<0)cBal=cBalDef();
  {const L=cList();
    if(cIslL)head=`<div class="chd bal"><button type="button" class="cback" id="cislx" aria-label="Retour à la carte postale">‹</button><span><b>${esc(cIslL)}</b><span>${L.length} lieu${L.length>1?'x':''} sur l'île</span></span>${ISLES.includes(cIslL)?'<button type="button" class="btn sea cadd" id="cislv">En liste</button>':''}</div>`;
    else if(CL.near&&cNear)head=`<div class="chd"><b>Autour ${cNear.src==='gps'?'de toi':'de ton logement'}</b><span>Les ${L.length} lieux les plus proches, à vol d'oiseau</span></div>`;

    body=L.length?`<div class="cdeckw"><div class="cdeck" id="ccar" role="group" aria-roledescription="pile" aria-label="Lieux, glisse pour passer au suivant">${!cIslL&&CL.bal&&cBal>=0?cBalCard(cBal):''}${L.map(cCard).join('')}</div><div class="cdn"><button type="button" id="cdp" aria-label="Lieu précédent">‹</button><span id="cdc" aria-live="polite"></span><button type="button" id="cdnx" aria-label="Lieu suivant">›</button></div></div>`:'<p class="cempty">Aucun lieu avec ces filtres. Active un autre thème.</p>'}
  /* sélecteur de jour compact ‹ J8 · 2 étapes › (22/12/2026) */
  const days=CL.prog?(()=>{const K=['all',...plan.days.map(d=>d.id)],k=Math.max(0,K.indexOf(cDay)),di=plan.days.findIndex(d=>d.id===cDay),d=plan.days[di],tid=todayId(),
    n=d?d.steps.filter(x=>byId(x.id)?.lat).length:plan.days.reduce((a,x)=>a+x.steps.length,0),col=d?DAYC[di%DAYC.length]:'#0b4f57',
    lab=d?`J${di+1} · ${n?n+' étape'+(n>1?'s':''):'journée libre'}`:'Tous les jours';
    return `<div class="cdsel" style="--dc:${col}"><button type="button" class="cdar" data-dstep="-1" aria-label="Jour précédent"${k===0?' disabled':''}>‹</button><button type="button" class="cdmid" id="cdmid" aria-expanded="false" aria-controls="cdgrid"><i></i><span>${lab}</span>${d&&d.id===tid?'<em>aujourd\'hui</em>':''}</button><button type="button" class="cdar" data-dstep="1" aria-label="Jour suivant"${k===K.length-1?' disabled':''}>›</button>
     <div class="cdgrid" id="cdgrid" hidden role="group" aria-label="Choisir un jour"><button type="button" class="cdall" data-day="all" aria-pressed="${cDay==='all'}">Tous les jours</button>${plan.days.map((x,i)=>`<button type="button" data-day="${x.id}" aria-pressed="${cDay===x.id}" class="${x.steps.length?'':'vide'}${x.id===tid?' auj':''}" style="--dc:${DAYC[i%DAYC.length]}" aria-label="Jour ${i+1}${x.steps.length?', '+x.steps.length+' étapes':', journée libre'}${x.id===tid?', aujourd\'hui':''}">J${i+1}</button>`).join('')}</div></div>`})():'';
  /* pastille ‹ balade › (22/12/2026), sur le modèle du sélecteur de jour */
  const bals=CL.bal&&cBal>=0&&!cIslL?(()=>{const x=BALADES[cBal],col=CG[x.g][1];
    return `<div class="cdsel cbsel" style="--dc:${col}"><button type="button" class="cdar" data-bstep="-1" aria-label="Balade précédente"${cBal===0?' disabled':''}>‹</button><button type="button" class="cdmid" id="cbmid" aria-expanded="false" aria-controls="cbgrid"><i></i><span>${esc(x.n)}</span><small>${x.s.length} étapes</small></button><button type="button" class="cdar" data-bstep="1" aria-label="Balade suivante"${cBal===BALADES.length-1?' disabled':''}>›</button>
     <div class="cbgrid" id="cbgrid" hidden role="group" aria-label="Choisir une balade">${BALADES.map((y,i)=>`<button type="button" data-bal="${i}" aria-pressed="${i===cBal}" style="--dc:${CG[y.g][1]}"><i></i><span><b>${esc(y.n)}</b><small>${esc(y.i)} · ${y.s.length} étapes</small></span></button>`).join('')}</div></div>`})():'';
  const near=CL.near?`<div class="cnear"><span>Autour de</span><button type="button" data-near="gps" aria-pressed="${cNear?.src==='gps'}">Ma position</button><button type="button" data-near="home" aria-pressed="${cNear?.src==='home'}"${uniqBases().length?'':' disabled'}>Mon logement</button></div>`:'';
  b.innerHTML=days+bals+near+head+body;
  b.querySelectorAll('[data-day]').forEach(x=>x.onclick=()=>cDaySet(x.dataset.day));
  b.querySelectorAll('[data-dstep]').forEach(x=>x.onclick=()=>{const K=['all',...plan.days.map(d=>d.id)],k=K.indexOf(cDay)+ +x.dataset.dstep;if(K[k])cDaySet(K[k])});
  const cm=$('cdmid');if(cm){const g=$('cdgrid');cm.onclick=e=>{e.stopPropagation();g.hidden=!g.hidden;cm.setAttribute('aria-expanded',!g.hidden);if(!g.hidden)(g.querySelector('[aria-pressed=true]')||g.querySelector('button')).focus()};
    g.onkeydown=e=>{if(e.key==='Escape'){g.hidden=true;cm.setAttribute('aria-expanded','false');cm.focus()}}}
  b.querySelectorAll('[data-near]').forEach(x=>x.onclick=()=>cNearSet(x.dataset.near));
  b.querySelectorAll('[data-bal]').forEach(x=>x.onclick=()=>cBalSet(+x.dataset.bal));
  b.querySelectorAll('[data-bstep]').forEach(x=>x.onclick=()=>{const k=cBal+ +x.dataset.bstep;if(BALADES[k])cBalSet(k)});
  const bm=$('cbmid');if(bm){const g=$('cbgrid');bm.onclick=e=>{e.stopPropagation();g.hidden=!g.hidden;bm.setAttribute('aria-expanded',!g.hidden);if(!g.hidden)(g.querySelector('[aria-pressed=true]')||g.querySelector('button')).focus()};
    g.onkeydown=e=>{if(e.key==='Escape'){g.hidden=true;bm.setAttribute('aria-expanded','false');bm.focus()}}}
  $('cbadd')&&($('cbadd').onclick=()=>cBalAdd(cBal));
  $('cislx')&&($('cislx').onclick=()=>{cIsl=cIslL;cIslL=null;cSel=null;cBottom();cPins()});
  $('cislv')&&($('cislv').onclick=()=>{lisl=cIslL;lcat='';favOnly=false;$('q').value='';renderList();location.hash='lieux';scrollTo(0,0)});
  cDeckBind();
}
let cDeckI=0;
/* pile de cartes : glisser, flèches, clavier (partagé par la carte et le plein écran du programme) */
function cDeckBind(){const car=$('ccar');if(car){cDeck();const ids=[...car.querySelectorAll('.ccard[data-id]')].map(c=>+c.dataset.id),go=d=>{const k=Math.max(0,Math.min(ids.length-1,cDeckI+d));if(k!==cDeckI||cSel==null)cPick(ids[k],1)};
    car.querySelectorAll('.ccard[data-id]').forEach(c=>c.onclick=e=>{if(car._sw)return;if(c.dataset.id==='0'){if(e.target.closest('.cbadd'))cBalAdd(cBal);else if(cSel!==0)cPick(0,1);return}if(+c.dataset.id===cSel)openSheet(cSel);else cPick(+c.dataset.id,1)});
    $('cdp').onclick=()=>go(-1);$('cdnx').onclick=()=>go(1);
    car.onkeydown=e=>{if(e.key==='ArrowRight'){e.preventDefault();go(1)}else if(e.key==='ArrowLeft'){e.preventDefault();go(-1)}};
    let x0=null;car.addEventListener('pointerdown',e=>{x0=e.clientX;car._sw=0});car.addEventListener('pointerup',e=>{if(x0==null)return;const dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40){car._sw=1;setTimeout(()=>car._sw=0,50);go(dx<0?1:-1)}});car.addEventListener('pointercancel',()=>x0=null)}}
function cBalDef(){const v=+sessionStorage.getItem('gwada.cbal');return v>=0&&v<BALADES.length?v:0}
function cBalSet(k){cBal=k;sessionStorage.setItem('gwada.cbal',k);cSel=null;cDeckI=0;cRoutes();cBottom();cPins();cFit(BALADES[k].s.map(byId).filter(p=>p&&p.lat))}
function cBalCard(i){const x=BALADES[i],p=byId(x.s[0]);return `<div class="ccard cbcard" data-id="0" role="group" aria-label="Balade : ${esc(x.n)}"><span class="cim" style="background-image:url(${p?cImg(p):''})"><i class="cbtag">Balade</i></span><span class="ctx"><small style="color:${CG[x.g][1]}">${esc(x.i)} · ${x.s.length} étapes</small><span class="cbt">${esc(x.t)}</span><button type="button" class="cbadd">+ Ajouter au programme</button></span></div>`}
function cDeck(){const car=$('ccar');if(!car||!car.classList.contains('cdeck'))return;const C=[...car.querySelectorAll('.ccard[data-id]')],k=C.findIndex(c=>+c.dataset.id===cSel);if(k>=0)cDeckI=k;else if(cDeckI>=C.length)cDeckI=0;
  C.forEach((c,i)=>{const d=i-cDeckI;c.dataset.d=d<0?'g':d>3?'h':d;c.tabIndex=d===0?0:-1;c.setAttribute('aria-hidden',d<0||d>2?'true':'false')});
  const n=$('cdc');if(n)n.textContent=(cDeckI+1)+' / '+C.length;const a=$('cdp'),b=$('cdnx');if(a)a.disabled=cDeckI===0;if(b)b.disabled=cDeckI===C.length-1}
function cDaySet(k){cDay=k;sessionStorage.setItem('gwada.cday',k);cSel=null;cRoutes();cBottom();cPins();if(cDay!=='all'){const d=plan.days.find(y=>y.id===cDay);cFit([home(baseOf(d)),...d.steps.map(s=>byId(s.id))].filter(p=>p&&p.lat))}else cFit(null)}
/* jour affiché à l'activation du calque : aujourd'hui pendant le séjour, sinon tous les jours ; puis le dernier choix de la session */
function cDayDef(){const v=sessionStorage.getItem('gwada.cday');return v&&(v==='all'||plan.days.some(d=>d.id===v))?v:(todayId()||'all')}
function cPick(id,scroll){cSel=id;if(id===0&&CL.bal&&cBal>=0){$('bigmap').querySelectorAll('.ccard').forEach(c=>c.classList.toggle('on',c.dataset.id==='0'));cPins();cDeck();cFit(BALADES[cBal].s.map(byId).filter(p=>p&&p.lat));return}const p=byId(id);$('bigmap').querySelectorAll('.ccard').forEach(c=>c.classList.toggle('on',+c.dataset.id===id));cPins();if(p)cGo(p);
  if($('ccar')&&$('ccar').classList.contains('cdeck')){cDeck();return}
  if(scroll){const c=$('cbot').querySelector(`.ccard[data-id="${id}"]`);if(c){cSup=1;c.scrollIntoView({behavior:'smooth',inline:'center',block:'nearest'});setTimeout(()=>cSup=0,600)}}}
/* ---------- carte postale d'une île ---------- */
function cPost(){const b=$('cbot'),I=CISL.find(x=>x[1]===cIsl),L=P.filter(p=>cIsle(p)===cIsl&&!p.na&&!hideReason(p)),t3=L.filter(p=>IMG[p.id]).sort((a,b)=>match(b)-match(a)).slice(0,3),n=cIslP(cIsl).length;
  b.innerHTML=`<div class="cpost"><div class="cph" style="--x:url(${I[2]})"><button type="button" class="cx" id="cpx" aria-label="Fermer la carte postale">×</button><span class="cstamp">Gwada</span><h3>${esc(cIsl)}</h3><p>${esc(I[3])}</p></div>
   <div class="cpb"><small>Tes 3 coups de cœur ici</small>${t3.map(p=>`<button type="button" class="cprow" data-open="${p.id}"><img src="${cImg(p)}" alt=""><span><b>${esc(p.nom)}</b><span>${match(p)} % pour toi</span></span></button>`).join('')||'<p class="cempty">Aucun lieu pour ton profil sur cette île.</p>'}
   <button type="button" class="btn go" id="cpisl">Voir les ${n} lieux de l'île</button></div></div>`;
  $('cpx').onclick=()=>{cIsl=cIslL=null;cBottom();cFit(null)};
  b.querySelectorAll('[data-open]').forEach(x=>x.onclick=()=>openSheet(+x.dataset.open));
  $('cpisl').onclick=()=>{cIslL=cIsl;cIsl=null;cSel=null;cBottom();cPins();const c=$('ccar');if(c)c.scrollLeft=0}}
function cIsle0(name){cIsl=name;cIslL=null;cSel=null;cBottom();const rings=CISL.filter(x=>x[1]===name).map(x=>GP[x[0]]).flat();cFit(rings.map(([lon,lat])=>({lon,lat})),1)}
/* ---------- vue : déplacement animé, cadrage ---------- */
function cSafe(){const m=$('bigmap'),svg=m.querySelector('svg'),r=svg.getBoundingClientRect(),top=((cFoc?$('cfh'):$('ctop'))?.getBoundingClientRect().bottom||r.top)-r.top+8,bot=r.bottom-($('cbot')?.getBoundingClientRect().top||r.bottom)+8;return {r,top:Math.max(0,top),bot:Math.max(0,bot)}}
function cAnim(to){const from=cv.slice(),t0=performance.now(),D=matchMedia('(prefers-reduced-motion:reduce)').matches?0:420;cancelAnimationFrame(cAnim.f);
  const st=t=>{const e=D?1:Math.min(1,(t-t0)/D),q=1-Math.pow(1-e,3);cv=from.map((v,i)=>v+(to[i]-v)*q);cSet();if(e<1)cAnim.f=requestAnimationFrame(st);else cPins()};cAnim.f=requestAnimationFrame(st)}
function cAspect(){const s=cSafe();return s.r.height/s.r.width}
function cGo(p){const s=cSafe(),k=cv[2]/s.r.width,[x,y]=pj(p.lon,p.lat);let w=cv[2];if(w>FULL[2]*.6)w=FULL[2]*.45;const k2=w/s.r.width,h=s.r.height*k2,cy=(s.top+(s.r.height-s.top-s.bot)/2)*k2;
  const sx=(x-cv[0])/k,sy=(y-cv[1])/k;if(w===cv[2]&&sx>40&&sx<s.r.width-40&&sy>s.top+30&&sy<s.r.height-s.bot-20)return;cAnim([x-w/2,y-cy,w,h])}
function cFit(pts,tight){const s=cSafe();let x0,x1,y0,y1;if(!pts||!pts.length)pts=GP.flat().map(([lon,lat])=>({lon,lat}));{const xs=pts.map(p=>pj(p.lon,p.lat));x0=Math.min(...xs.map(a=>a[0]));x1=Math.max(...xs.map(a=>a[0]));y0=Math.min(...xs.map(a=>a[1]));y1=Math.max(...xs.map(a=>a[1]))}
  const pad=tight?1.25:1.12,mw=Math.max(x1-x0,FULL[2]*.08)*pad,mh=Math.max(y1-y0,FULL[2]*.06)*pad,aw=s.r.width,ah=Math.max(120,s.r.height-s.top-s.bot),k=Math.max(mw/aw,mh/ah),w=aw*k,h=s.r.height*k;
  cAnim([(x0+x1)/2-w/2,(y0+y1)/2-(s.top+ah/2)*k,w,h])}
function cSet(){const mn=FULL[2]*CZMIN;if(cv&&cv[2]<mn){const f=mn/cv[2],cx=cv[0]+cv[2]/2,cy=cv[1]+cv[3]/2;cv=[cx-cv[2]*f/2,cy-cv[3]*f/2,cv[2]*f,cv[3]*f]}const svg=$('bigmap').querySelector('svg');if(svg)svg.setAttribute('viewBox',cv.map(v=>v.toFixed(2)).join(' '));cHD()}
function cZoom(f,px,py){const svg=$('bigmap').querySelector('svg'),r=svg.getBoundingClientRect(),k=cv[2]/r.width,cx=cv[0]+(px??r.width/2)*k,cy=cv[1]+(py??r.height/2)*k,w=Math.min(Math.max(cv[2]*f,FULL[2]*.03),FULL[2]*1.6),h=w*r.height/r.width;
  cv=[cx-(cx-cv[0])*w/cv[2],cy-(cy-cv[1])*h/cv[3],w,h];cSet();clearTimeout(cZoom.t);cZoom.t=setTimeout(cPins,60)}
/* ---------- calques, thèmes, filtres ---------- */
function cSave(){store.set('carteL',CL);store.set('cth',[...cth]);store.set('cfav',cFav)}
/* bouton éventail des thèmes (22/12/2026) */
const CFI={fav:'<path d="M12 21s-8-5.3-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.7-8 11-8 11z"/>'};
function cThemes(){const t=$('cthm');if(!t)return;const all=P.filter(p=>p.lat&&!hideReason(p)),open=t.classList.contains('open'),n=cVis().length,allOn=cth.size===4&&!cFav&&mcat.size===Object.keys(CATS).length;
  const one=cth.size===1?[...cth][0]:null,lab=allOn?'Tout':one?CG[one][0]+(cFav?' · ♥':''):cFav&&cth.size===4?'Mes favoris':(cth.size<4?cth.size+' thème'+(cth.size>1?'s':''):'Filtré')+(cFav&&cth.size<4?' · ♥':'');
  const it=[...Object.entries(CG).map(([k,[l,c]])=>({k,l,c,ic:picon(k),n:all.filter(p=>grpOf(p.cat)===k&&mcat.has(p.cat)).length,on:cth.has(k)&&!(allOn)})),{k:'fav',l:'Mes favoris',c:'#d93a5b',ic:`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">${CFI.fav}</svg>`,n:all.filter(p=>fav.has(p.id)).length,on:cFav}];
  const N=it.length;
  t.innerHTML=`<button type="button" class="cfanb${allOn?'':' on'}" id="cfanb" aria-expanded="${open}" aria-controls="cfanl" style="${one?'--c:'+CG[one][1]:''}">${one?picon(one):'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="7" cy="7" r="3"/><circle cx="17" cy="7" r="3"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/></svg>'}<span>${esc(lab)}</span><b>${n}</b></button>
   <div class="cfanl" id="cfanl" role="group" aria-label="Thèmes de la carte">${it.map((x,i)=>`<button type="button" class="cfi${x.on?' on':''}" ${x.k==='more'?'id="cmore"':`data-g="${x.k}" aria-pressed="${x.on}"`} style="--c:${x.c};--i:${i};--x:${Math.round(34*Math.sin(i/(N-1)*Math.PI))}px" tabindex="${open?0:-1}"><span class="cfo">${x.ic}</span><span class="cfl">${esc(x.l)}${x.n!==''?` <b>${x.n}</b>`:''}</span></button>`).join('')}</div>`;
  $('cfanb').onclick=()=>{t.classList.toggle('open');cThemes();if(t.classList.contains('open')){const f=t.querySelector('.cfi');if(f)f.focus()}};
  const shut=()=>{clearTimeout(cFanT);cFanT=setTimeout(()=>{t.classList.remove('open');cThemes()},1100)};
  t.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g;
    if(k==='fav')cFav=!cFav;else if(cth.has(k)&&cth.size===4)cth=new Set([k]);else if(cth.has(k)){cth.delete(k);if(!cth.size)cth=new Set(Object.keys(CG))}else cth.add(k);
    cSave();cSel=null;cThemes();cPins();if(!cIsl)cBottom();shut();const nb=t.querySelector(`[data-g="${k}"]`);if(nb)nb.focus()});
  $('cfanl').onclick=e=>{if(e.target.id==='cfanl'){t.classList.remove('open');cThemes()}};
  t.onkeydown=e=>{if(e.key==='Escape'&&t.classList.contains('open')){t.classList.remove('open');cThemes();$('cfanb').focus()}}}
function cMore(){const sh=$('sheet');
  sh.innerHTML=`<div class="body"><div class="dh"><h2 id="sname">Plus de filtres</h2><button class="btn" id="rclose">Fermer</button></div><p class="mute" style="margin-top:0;font-size:14px">Affine les 4 thèmes catégorie par catégorie.</p>
   ${Object.entries(CG).map(([g,[l,c]])=>`<h3 style="margin:14px 0 6px;font-size:16px;color:${c}">${l}</h3><div class="chips" style="flex-wrap:wrap">${GROUPS.find(x=>x[0]===g)[3].map(k=>`<button class="chip" data-c="${k}" aria-pressed="${mcat.has(k)}">${CATS[k][0]}</button>`).join('')}</div>`).join('')}
   <div class="row" style="margin-top:16px"><button class="btn" id="mall">Tout afficher</button></div></div>`;
  const up=()=>{cThemes();cPins();if(!cIsl)cBottom()};
  sh.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const k=b.dataset.c;mcat.has(k)?mcat.delete(k):mcat.add(k);b.setAttribute('aria-pressed',mcat.has(k));up()});
  $('mall').onclick=()=>{Object.keys(CATS).forEach(k=>mcat.add(k));cth=new Set(Object.keys(CG));cSave();sh.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed','true'));up()};
  $('rclose').onclick=()=>sh.close();if(!sh.open)sh.showModal()}
const CLD=[['amb','Ambiance et repères','Rose des vents, noms des mers, liaisons en bateau'],['prog','Mon programme','Le trajet de chaque jour, une couleur par jour'],['bal','Balades thématiques','8 idées de journées à ajouter au programme'],['near','Autour de moi','Les lieux les plus proches de toi ou de ton logement']];
function cLayers(){const m=$('clay');if(!m.hidden){m.hidden=true;$('clb').setAttribute('aria-expanded','false');return}
  m.innerHTML=`<p class="clt">Calques</p>${CLD.map(([k,l,d])=>`<label class="csw"><span><b>${l}</b><small>${d}</small></span><input type="checkbox" data-l="${k}" ${CL[k]?'checked':''}><i></i></label>`).join('')}<p class="cnote">Liaisons en bateau : tracés indicatifs, horaires et durées [À VÉRIFIER]. Positions des lieux : 49 précises, 13 probables, 5 approximatives (voir chaque fiche).</p>`;
  m.hidden=false;$('clb').setAttribute('aria-expanded','true');
  m.querySelectorAll('[data-l]').forEach(i=>i.onchange=()=>{const k=i.dataset.l;CL[k]=i.checked;cSave();cIsl=cIslL=null;cSel=null;
    if(k==='bal'){cBal=CL.bal?cBalDef():-1;cDeckI=0}if(k==='prog'&&!CL.prog)cDay='all';if(k==='prog'&&CL.prog)cDay=cDayDef();if(k==='near'){if(CL.near&&!cNear&&uniqBases().length)cNearSet('home',1);if(!CL.near)cNear=null}
    $('cmb').classList.toggle('act',CL.prog||CL.bal||CL.near);cAmb();cRoutes();cBottom();cPins();if(k==='bal'&&!CL.bal||k==='near'&&!CL.near)cFit(null);if(k==='bal'&&CL.bal)cFit(BALADES[cBal].s.map(byId).filter(p=>p&&p.lat))})}
function cNearSet(src,quiet){if(src==='home'){const h=uniqBases()[0];if(!h)return toast('Indique d\'abord un logement dans le programme');cNear={lat:h.lat,lon:h.lon,src:'home'};cAfterNear();return}
  if(!navigator.geolocation)return toast('Localisation indisponible sur cet appareil');toast('Recherche de ta position…');
  navigator.geolocation.getCurrentPosition(g=>{const a=g.coords.latitude,b=g.coords.longitude;if(!(a>15.8&&a<16.56&&b>-61.9&&b<-60.95))return toast('Ta position est hors de la Guadeloupe');cNear={lat:a,lon:b,src:'gps'};cAfterNear()},()=>toast('Position refusée ou introuvable'),{enableHighAccuracy:true,timeout:15000})}
function cAfterNear(){cSel=null;cRoutes();cBottom();cPins();const d=.05;cFit([cNear,...cList().slice(0,6),{lat:cNear.lat+d,lon:cNear.lon+d},{lat:cNear.lat-d,lon:cNear.lon-d}])}
function cBalAdd(i){const x=BALADES[i],sh=$('sheet');if(!progGate(x.s))return;
  sh.innerHTML=`<div class="body"><div class="dh"><h2 id="sname">Ajouter la balade</h2><button class="btn" id="rclose">Fermer</button></div><p style="margin-top:0"><b>${esc(x.n)}</b> · ${x.s.length} étapes. Choisis le jour : les étapes s'ajoutent à la fin de ce jour, tu pourras les réordonner dans le programme.</p>
   <div class="opts">${plan.days.map(d=>`<button type="button" class="opt" data-d="${d.id}"><b>${dayLabel(d)}</b><span>${d.steps.length} étape${d.steps.length>1?'s':''} déjà prévue${d.steps.length>1?'s':''}</span></button>`).join('')}</div></div>`;
  $('rclose').onclick=()=>sh.close();
  sh.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const d=plan.days.find(y=>y.id===b.dataset.d);const bad=x.s.find(id=>!isleOk(id,d));if(bad){toast(isleMsg(bad,d));return}const other=id=>plan.days.find(y=>y!==d&&y.steps.some(s=>s.id===id)),dup=x.s.filter(other);
    const put=mv=>{let n=0;x.s.forEach(id=>{const o=other(id);if(o){if(!mv||isDone(id))return;plan.days.forEach(y=>{if(y!==d&&y.steps.some(s=>s.id===id)){y.steps=y.steps.filter(s=>s.id!==id);y.mod=true}})}if(!d.steps.some(s=>s.id===id)){d.steps.push({id,d:null});n++}});d.mod=true;savePlan();renderDay();sh.close();toast(`Balade ajoutée au ${dayLabel(d)} : ${n} étape${n>1?'s':''}`+(dup.length&&!mv?` (${dup.length} déjà prévue${dup.length>1?'s':''} un autre jour)`:''))};
    if(!dup.length)return put(0);
    /* un lieu n'apparaît qu'une fois dans le programme (23/12/2026) */
    sh.querySelector('.body').innerHTML=`<div class="dh"><h2 id="sname">Déjà au programme</h2></div><p>${dup.length>1?'Ces étapes de la balade sont':'Cette étape de la balade est'} déjà prévue${dup.length>1?'s':''} un autre jour :</p><ul>${dup.map(id=>`<li><b>${esc(byId(id).nom)}</b> · ${esc(dayLabel(other(id)).toLowerCase())}${isDone(id)?' (déjà fait, reste à sa place)':''}</li>`).join('')}</ul>
     <div class="row" style="margin-top:8px"><button class="btn go" id="bmv">Les déplacer au ${esc(dayLabel(d).toLowerCase())}</button><button class="btn" id="bkeep">Les laisser où elles sont</button></div>`;
    $('bmv').onclick=()=>put(1);$('bkeep').onclick=()=>put(0)});
  if(!sh.open)sh.showModal()}
/* ---------- montage ---------- */
function cDims(){const v=$('v-carte'),n=document.querySelector('nav.tabs');if(!v||!n)return;const r=n.getBoundingClientRect(),bottom=r.top>innerHeight/2;
  v.style.setProperty('--ct',bottom?'0px':r.bottom+'px');v.style.setProperty('--cb',bottom?(innerHeight-r.top)+'px':'0px')}
renderBig=function(){
  const m=$('bigmap');cDims();
  m.innerHTML=`<svg role="img" class="cfsvg" style="background:${fondBg()}" aria-label="Carte de la Guadeloupe">${cArt()}</svg>
   <div class="ctop" id="ctop"><div class="ctitle"><span>Gwada</span><small>carte du carnet</small></div><div class="cfan" id="cthm"></div></div>
   <div class="cctl"><button type="button" class="cbtn${CL.prog||CL.bal||CL.near?' act':''}" id="cmb" aria-label="Options de la carte" aria-expanded="false" aria-controls="cmenu"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg></button><div class="cmenu" id="cmenu" hidden role="menu"><button type="button" role="menuitem" id="clb" aria-controls="clay" aria-expanded="false">${LAYI}<span>Calques<small>programme, balades, repères</small></span></button><button type="button" role="menuitem" data-z="0"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><span>Tout l'archipel</span></button><button type="button" role="menuitem" data-cn="home"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 11l9-7 9 7v9H3z"/><path d="M9 20v-6h6v6"/></svg><span>Autour de mon logement</span></button><button type="button" role="menuitem" data-cn="gps"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="8"/><path d="M12 1v3M12 20v3M1 12h3M20 12h3"/></svg><span>Autour de moi</span></button><div class="cfond" role="radiogroup" aria-label="Fond de carte"><span>Fond</span><button type="button" role="radio" data-fond="photo" aria-checked="${CFOND==='photo'}">Photo aérienne</button><button type="button" role="radio" data-fond="aqua" aria-checked="${CFOND==='aqua'}">Aquarelle</button></div><p class="cmh">Zoom : deux doigts ou double-touche</p></div><div class="clay" id="clay" hidden></div></div>
   <div class="cbot" id="cbot"></div>`;
  const svg=m.querySelector('svg');cv=FULL.slice();cSet();if(CL.prog&&!cFoc)cDay=cDayDef();
  cThemes();cAmb();cRoutes();cBottom();
  requestAnimationFrame(()=>{cFit(null);setTimeout(cPins,450)});
  const mb=$('cmb'),mn=$('cmenu'),mClose=()=>{mn.hidden=true;mb.setAttribute('aria-expanded','false')};
  mb.onclick=e=>{e.stopPropagation();const o=mn.hidden;mn.hidden=!o;mb.setAttribute('aria-expanded',o);$('clay').hidden=true;if(o)mn.querySelector('button').focus()};
  $('clb').onclick=e=>{e.stopPropagation();mClose();cLayers()};
  mn.querySelectorAll('[data-cn]').forEach(b=>b.onclick=()=>{mClose();if(!CL.near){CL.near=true;cSave()}mb.classList.add('act');cNearSet(b.dataset.cn)});
  mn.onkeydown=e=>{if(e.key==='Escape'){mClose();mb.focus()}};
  mn.querySelectorAll('[data-fond]').forEach(b=>b.onclick=e=>{e.stopPropagation();fondSet(b.dataset.fond)});
  m.querySelectorAll('[data-z]').forEach(b=>b.onclick=()=>{$('cmenu').hidden=true;$('cmb').setAttribute('aria-expanded','false');+b.dataset.z?cZoom(+b.dataset.z):(cIsl=cIslL=null,cSel=null,cBottom(),cFit(null))});
  svg.addEventListener('dblclick',e=>{e.preventDefault();const r=svg.getBoundingClientRect();cZoom(.55,e.clientX-r.left,e.clientY-r.top);setTimeout(cPins,60)});
  m.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.key==='+'||e.key==='='){cZoom(.7);setTimeout(cPins,60)}else if(e.key==='-'){cZoom(1.4);setTimeout(cPins,60)}});
  /* déplacement au doigt, pincement, molette */
  const pts=new Map();let st=null,moved=0;
  svg.addEventListener('pointerdown',e=>{pts.set(e.pointerId,[e.clientX,e.clientY]);moved=0;
    if(pts.size===1)st={x:e.clientX,y:e.clientY,v:cv.slice()};else if(pts.size===2){const [a,b]=[...pts.values()];st={d:Math.hypot(a[0]-b[0],a[1]-b[1]),m:[(a[0]+b[0])/2,(a[1]+b[1])/2],v:cv.slice()}}});
  svg.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId)||!st)return;pts.set(e.pointerId,[e.clientX,e.clientY]);const r=svg.getBoundingClientRect();
    if(pts.size===1&&st.x!=null){const k=st.v[2]/r.width,dx=e.clientX-st.x,dy=e.clientY-st.y;if(!moved&&Math.abs(dx)+Math.abs(dy)>6){moved=1;try{svg.setPointerCapture(e.pointerId)}catch(_){}}if(!moved)return;cv=[st.v[0]-dx*k,st.v[1]-dy*k,st.v[2],st.v[3]];cSet()}
    else if(pts.size===2&&st.d){if(!moved){moved=1;[...pts.keys()].forEach(id=>{try{svg.setPointerCapture(id)}catch(_){}})}const [a,b]=[...pts.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]),f=Math.min(Math.max(st.d/d*st.v[2],FULL[2]*CZMIN),FULL[2]*1.6)/st.v[2],k=st.v[2]/r.width,mx=st.m[0]-r.left,my=st.m[1]-r.top,cx=st.v[0]+mx*k,cy=st.v[1]+my*k;
      cv=[cx-mx*k*f,cy-my*k*f,st.v[2]*f,st.v[3]*f];cSet()}});
  const up=e=>{pts.delete(e.pointerId);if(pts.size===0){if(st&&st.d)cPins();st=null}else if(pts.size===1){const [a]=[...pts.values()];st={x:a[0],y:a[1],v:cv.slice()}}};
  svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);
  svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();cZoom(e.deltaY<0?.85:1.18,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  svg.addEventListener('click',e=>{if(moved)return;const c=e.target.closest('.cp'),cc=e.target.closest('.cc'),il=e.target.closest('[data-isl],[data-ring]');
    if(c){const id=+c.dataset.id;if(id===cSel)return openSheet(id);if(cIsl){cIsl=cIslL=null;cBottom()}return cPick(id,1)}
    if(cc){const ids=$('cpins')._cl[+cc.dataset.cl];return cFit(ids.map(byId),1)}
    if(il){const n=il.dataset.isl||CISL.find(x=>x[0]===+il.dataset.ring)?.[1];if(n&&CISL.some(x=>x[1]===n))cIsle0(n)}});
  svg.addEventListener('keydown',e=>{if(e.key!=='Enter'&&e.key!==' ')return;const c=e.target.closest('.cp,.cc');if(c){e.preventDefault();c.dispatchEvent(new MouseEvent('click',{bubbles:true}))}});
  document.addEventListener('click',e=>{const m2=$('clay');if(m2&&!m2.hidden&&!e.target.closest('.cctl'))m2.hidden=true,$('clb').setAttribute('aria-expanded','false');const m3=$('cmenu');if(m3&&!m3.hidden&&!e.target.closest('.cctl'))m3.hidden=true,$('cmb').setAttribute('aria-expanded','false');const f=$('cthm');if(f&&e.target.isConnected&&f.classList.contains('open')&&!e.target.closest('#cthm')){f.classList.remove('open');cThemes()}});
};
addEventListener('resize',()=>{if(document.body.dataset.v==='carte'&&$('bigmap').querySelector('svg')){cDims();cFit(null)}});
addEventListener('hashchange',()=>{if(location.hash==='#carte'&&drawn.c){cDims();cThemes();cAmb();cRoutes();if(!cIsl)cBottom();setTimeout(cPins,50)}});

function cFocusOn(id){const p=byId(id);if(!p||!p.lat||!$('bigmap').querySelector('svg'))return;cIsl=cIslL=null;cSel=id;cBottom();const s=cSafe(),w=FULL[2]*.22,k=w/s.r.width,[x,y]=pj(p.lon,p.lat);cAnim([x-w/2,y-(s.top+(s.r.height-s.top-s.bot)/2)*k,w,s.r.height*k]);const c=$('cbot').querySelector(`.ccard[data-id="${id}"]`);if(c){cSup=1;c.scrollIntoView({inline:'center',block:'nearest'});setTimeout(()=>cSup=0,600)}}

/* ---------- carte du jour en plein écran (ouverte depuis le Programme) ----------
   Sans filtres, calques, zoom ni barre des jours : le trajet, le logement, les étapes numérotées,
   un bouton pour recentrer, et ‹ › pour passer au jour voisin. ✕ ramène au Programme sur le même jour. */
let cFoc=null,cFocSv=null;
const cFocDay=()=>plan.days.find(d=>d.id===cFoc);
function cFocHome(){const d=cFocDay();return d?home(baseOf(d)):null}
function cFocPts(){const d=cFocDay();if(!d)return [];const q=cDayPts(d);return q.length?q:[cFocHome(),...d.steps.map(s=>byId(s.id))].filter(p=>p&&p.lat)}
function cFocOpen(id){if(!cFoc)cFocSv={CL:{...CL},cDay,cBal};cFoc=id;Object.assign(CL,{prog:true,bal:false,near:false,amb:false});cBal=-1;cDay=id;cIsl=cIslL=null;cSel=null;
  document.body.classList.add('cfoc');if(location.hash!=='#carte')location.hash='carte';let n=0;const go=()=>{if($('bigmap').querySelector('svg'))cFocDraw();else if(n++<40)setTimeout(go,60)};setTimeout(go,60)}
function cFocEnd(){if(!cFoc)return;pgKeep=Date.now();day=cFoc;store.set('day',day);try{renderDay()}catch(e){}Object.assign(CL,cFocSv.CL);cDay=cFocSv.cDay;cBal=cFocSv.cBal;cFoc=null;cSel=null;document.body.classList.remove('cfoc');$('cfh')?.remove();$('cfre')?.remove()}
function cFocGo(id){cFoc=cDay=id;cSel=null;day=id;store.set('day',day);cFocDraw()}
function cFocDraw(){const m=$('bigmap'),d=cFocDay();if(!m||!d)return;const i=plan.days.indexOf(d),T=timeline(d),n=T.L.filter(x=>x.p.lat).length,dt=dateOf(d);
  let h=$('cfh');if(!h){h=document.createElement('div');h.className='cfh';h.id='cfh';m.appendChild(h);const b=document.createElement('button');b.type='button';b.className='cbtn cfre';b.id='cfre';b.setAttribute('aria-label','Revoir toute la journée');b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2.5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3"/></svg>';b.onclick=()=>cFit(cFocPts(),1);m.appendChild(b)}
  h.innerHTML=`<button type="button" class="cfx" id="cfx" aria-label="Revenir au programme">✕</button><button type="button" class="cfa" id="cfp" aria-label="Jour précédent"${i?'':' disabled'}>‹</button><div class="cft"><b>${dayLabel(d)}</b><span>${dt?esc(dt)+' · ':''}${n?`${n} étape${n>1?'s':''}${T.drive?' · '+dur(T.drive)+' de route'+(T.boat?' + bateau':''):''}`:'aucune étape'}</span></div><button type="button" class="cfa" id="cfn" aria-label="Jour suivant"${i<plan.days.length-1?'':' disabled'}>›</button>`;
  $('cfx').onclick=()=>{location.hash='programme'};
  $('cfp').onclick=()=>i&&cFocGo(plan.days[i-1].id);$('cfn').onclick=()=>i<plan.days.length-1&&cFocGo(plan.days[i+1].id);
  cRoutes();cBottom();cPins();cFit(cFocPts(),1)}
/* étapes du jour en pile de cartes avec mini photo (23/12/2026) */
function cFocBot(){const b=$('cbot'),T=timeline(cFocDay()),L=T.L.filter(x=>x.p.lat);
  b.innerHTML=L.length?`<div class="cdeckw cfdeck"><div class="cdeck" id="ccar" role="group" aria-roledescription="pile" aria-label="Étapes du jour, glisse pour passer à la suivante">${L.map((x,i)=>{const g=grpOf(x.p.cat);return `<button type="button" class="ccard${x.p.id===cSel?' on':''}" data-id="${x.p.id}"><span class="cim" style="background-image:url(${cImg(x.p)})"><i class="cnum" style="background:${isDone(x.p.id)?'#9aa5a8':CG[g][1]}">${i+1}</i></span><span class="ctx"><small style="color:${CG[g][1]}">${CG[g][0]}</small><b>${esc(x.p.nom)}</b><span>${hm(x.st)} · ${dur(x.du)}${isDone(x.p.id)?' · fait':''}</span></span></button>`}).join('')}</div><div class="cdn"><button type="button" id="cdp" aria-label="Étape précédente">‹</button><span id="cdc" aria-live="polite"></span><button type="button" id="cdnx" aria-label="Étape suivante">›</button></div></div>`:'<p class="cempty">Aucune étape ce jour-là.</p>';
  cDeckBind()}
addEventListener('hashchange',()=>{if(cFoc&&location.hash!=='#carte')cFocEnd()});
