/* ---------- thème court de la journée sous la photo du Programme (demande de l'utilisateur, 23/12/2026) ----------
   Remplace « Ton programme », « Proposé selon ton logement », « Proposé par l'application », « Proposition de Marc »
   et les étiquettes de jour (arrivée, départ, Marie-Galante…). Recalculé à chaque affichage, d'après les étapes du jour. */
const THW={plage:'plages',nautique:'sortie en mer',marin:'fonds marins',rando:'randonnée',insolite:'découvertes',culture:'culture',histoire:'patrimoine',gouter:'saveurs',resto:'saveurs',marche:'marchés',soiree:'soirée'};
const THISL={S:'Les Saintes',M:'Marie-Galante',D:'La Désirade'};
const THEMB=e=>e===EMBS.sro?'Îlet Caret':e===EMBS.gos?'Îlet du Gosier':e===EMBS.mal?'Réserve Cousteau':'Îlet';
function themeOf(L){const w={},np=L.filter(p=>p.cat==='plage').length,M=L.filter(p=>p.cat!=='resto').length?L.filter(p=>p.cat!=='resto'):L; /* restaurant : thème seulement s'il est seul */
  M.forEach(p=>{let k=THW[p.cat];if(!k)return;if(k==='plages'&&np<2)k='plage';const v=durMin(p.duree)||60;w[k]=(w[k]||0)+v});
  const t=Object.entries(w).sort((a,b)=>b[1]-a[1]).slice(0,2).map(x=>x[0]);return t.length===2?t[0]+' et '+t[1]:t[0]||''}
const cap=s=>s?s[0].toUpperCase()+s.slice(1):s;
function dayTheme(d){const i=dIdx(d),k=kindOf(i),L=d.steps.map(s=>byId(s.id)).filter(Boolean);
  if(!L.length)return k==='arr'?'Arrivée · installe-toi':'Journée libre';
  const z=[...new Set(L.map(p=>isleZ(p)))].find(x=>x!=='G'),pt=L.find(p=>isPT(p)),em=L.map(p=>EMB[p.id]).find(Boolean);
  let pre='',rest=L;
  /* le nom de l'île est déjà le titre de la photo : pas répété ici */
  if(z){}
  else if(pt){pre='Petite-Terre';rest=L.filter(p=>!isPT(p))}
  else if(em){pre=THEMB(em);rest=L.filter(p=>!EMB[p.id])}
  if(z==='M'&&d.mgt&&!d.mod&&k!=='last')return d.mgt;
  const th=themeOf(rest);
  const lead=k==='arr'?'Arrivée':k==='last'?'Dernier matin':k==='rest'?'Repos':k==='move'?'Changement de logement':'';
  const head=[lead,pre].filter(Boolean).join(' · ');
  return head?(th?head+' · '+th:head):cap(th)||'Journée libre'}
