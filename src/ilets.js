/* ---------- îlets et réserves marines : départ depuis un embarcadère (demande de l'utilisateur, 23/12/2026) ----------
   Comme pour les îles : route jusqu'à l'embarcadère, traversée, et retour au logement du jour par l'embarcadère. Pas de nuit sur place.
   Embarcadères : coordonnées OpenStreetMap (Nominatim, 23/12/2026). Points de départ et durées de traversée d'après des guides et prestataires,
   à vérifier sur place [À VÉRIFIER]. */
const EMBS={
 /* point donné par l'utilisateur le 23/12/2026 : code Plus 6G43+532, Le Gosier 97190, puis coordonnées exactes 16.20464, -61.49731 (remplace le point « anse Tabarin » trouvé dans des guides) */
 gos:{nom:"Embarcadère de la navette pour l'îlet du Gosier (avenue de Montauban)",lat:16.20464,lon:-61.49731,x:10,xt:'navette, environ 10 min [À VÉRIFIER]'},
 sro:{nom:"Port de Sainte-Rose (départ des sorties vers l'îlet Caret)",lat:16.3353,lon:-61.69633,x:0,xt:'traversée comprise dans la sortie en bateau, point de rendez-vous donné par le prestataire [À VÉRIFIER]'},
 mal:{nom:'Plage de Malendure (ponton)',lat:16.17196,lon:-61.77643,x:5,xt:'bateau, environ 5 min [À VÉRIFIER]'}};
Object.values(EMBS).forEach(p=>{p.id=0;p.z='G';p.gc='v';p.cat='port'});
const EMB={2:EMBS.sro,26:EMBS.sro,27:EMBS.gos,35:EMBS.mal,61:EMBS.mal,62:EMBS.mal};
/* la Réserve Cousteau est autour des îlets Pigeon : son point est placé sur les îlets (coordonnées de la fiche « Ilet Pigeon ») */
{const ip=byId(62);[35,61].forEach(id=>{const p=byId(id);if(p&&ip){p.lat=ip.lat;p.lon=ip.lon}})}
/* îlet du Gosier : « M'y rendre » conduit à la navette, pas à l'îlet */
{const p=byId(27);if(p){p.dep=EMBS.gos;p.fix="Le point indique l'îlet. La navette part du Gosier, avenue de Montauban (GPS 16.20464, -61.49731) : « M'y rendre » te conduit à cet embarcadère."}}
const embOf=p=>p&&p.id?EMB[p.id]:null;
{const _leg=leg;leg=function(a,b){const ea=embOf(a),eb=embOf(b);if((!ea&&!eb)||ea===eb)return _leg(a,b);
  if(eb&&!ea){const r=_leg(a,eb);return {min:r.min+eb.x,km:r.km,t:'bateau',port:eb,road:r,emb:'to'}}
  if(ea&&!eb){const r=_leg(ea,b);return {min:r.min+ea.x,km:r.km,t:'bateau',port:ea,road:r,emb:'from'}}
  const r=_leg(ea,eb);return {min:r.min+ea.x+eb.x,km:r.km,t:'bateau',port:ea,port2:eb,road:r,emb:'both'}}}
/* pas d'itinéraire routier jusqu'à un îlet : la traversée est tracée en pointillés */
{const _rp=rPath;rPath=function(a,b){if(embOf(a)||embOf(b))return null;return _rp(a,b)}}
/* suite des points d'une journée : logement, embarcadères, étapes, retour */
function dayPath(T){const out=[];if(T.H)out.push(T.H);T.L.forEach(x=>{if(!x.p.lat)return;if(x.leg&&x.leg.port&&out.length){out.push(x.leg.port);if(x.leg.port2)out.push(x.leg.port2);if(x.leg.arr)out.push(x.leg.arr)}out.push(x.p)});
  const back=[];if(T.back&&(T.He||T.H)&&out.length){const lp=T.L.filter(x=>x.p.lat).pop();if(lp){back.push(lp.p);if(T.back.arr)back.push(T.back.arr);if(T.back.port)back.push(T.back.port);if(T.back.port2)back.push(T.back.port2);back.push(T.He||T.H)}}
  return {go:out,back}}
/* lignes de la frise pour un îlet */
function embRows(lg,a,b){const cr=(p,isl,dir)=>`<div class="leg">${pgi('boat')}<span>Traversée ${dir} ${esc(isl.nom)} · ${esc(p.xt)}</span></div>`,
  rd=(from,to,via)=>`<div class="leg">${pgi('car')}<span>≈ ${dur(lg.road.min)} de route · ${lg.road.km} km ${from===via?'depuis':'jusqu\'à'} : ${esc(via.nom)}</span><a href="${legUrl(from,to)}" target="_blank" rel="noopener">trajet</a></div>`;
  const ga=p=>p===EMBS.gos?`<div class="leg pt arr">${pgi('boat')}<span><b>Arrivée : ponton de l'îlet du Gosier</b>, puis à pied</span></div>`:''; /* ponton : OpenStreetMap (16.20032, -61.49184) */
  if(lg.emb==='to')return rd(a,lg.port,lg.port)+cr(lg.port,b,'vers')+ga(lg.port);
  if(lg.emb==='from')return cr(lg.port,a,'depuis')+rd(lg.port,b,lg.port);
  return cr(lg.port,a,'depuis')+rd(lg.port,lg.port2,lg.port)+cr(lg.port2,b,'vers')+ga(lg.port2)}

/* frise : port de départ, traversée, arrivée au port de l'île, route sur l'île (23/12/2026) */
function portRows(lg,a,b,t0,back){const isl={S:'Les Saintes',D:'La Désirade',M:'Marie-Galante'}[lg.arr.z]||"l'île";
  const row=(ic,tx,u)=>`<div class="leg pt">${pgi(ic)}<span>${tx}</span>${u?`<a href="${u}" target="_blank" rel="noopener">trajet</a>`:''}</div>`;
  const rd=(r,from,to,lab)=>row(r.t==='pied'?'walk':'car',(r.t==='pied'?'À pied, quelques minutes':'≈ '+dur(r.min)+' de route · '+r.km+' km')+' '+lab,legUrl(from,to));
  const P1=back?lg.arr:lg.port,P2=back?lg.port:lg.arr,rA=back?lg.road2:lg.road,rB=back?lg.road:lg.road2,tDep=t0+rA.min+lg.wait,tArr=tDep+lg.cross;
  return rd(rA,a,P1,"jusqu'à : "+esc(P1.nom))
   +row('time',`Attente et embarquement ≈ ${lg.wait} min`)
   +row('boat',`<b>${hm(tDep)}</b> Bateau ${back?'depuis':'vers'} ${isl} · traversée ≈ ${dur(lg.cross)} · horaires à vérifier [À VÉRIFIER]`)
   +`<div class="leg pt arr">${pgi('boat')}<span><b>${hm(tArr)} Arrivée : ${esc(P2.nom)}</b></span></div>`
   +rd(rB,P2,b,back?'jusqu\'au logement':'jusqu\'à l\'étape')}
