import os as _os
SRC = _os.path.dirname(_os.path.abspath(__file__))
ROOT = _os.path.dirname(SRC)
import json
F = ROOT + '/app/index.html'
S = open(F).read()
SP = SRC + '/'
def rep(old, new, count=1):
    global S
    n = S.count(old); assert n == count, (n, old[:90]); S = S.replace(old, new)

LOC = open(SP + 'places_loc.json').read()
js = open(SP + 'base.js').read().replace('__LOC__', LOC)
rep("let day=store.get('day','J1');", "let day=store.get('day','J1');" + js)

# zone : le logement porte sa propre zone
rep("const zone=p=>p.ile==='Les Saintes'", "const zone=p=>p.z||(p.ile==='Les Saintes'")
i = S.index("const zone=p=>p.z||("); j = S.index(";", i); S = S[:j] + ")" + S[j:]

# chronologie : départ du logement et retour
rep("function timeline(d){", "function timeline(d,H){if(H===undefined)H=home(baseOf(d));")
rep("if(k){x.leg=leg(L[k-1].p,x.p);", "const pv=k?L[k-1].p:H;if(pv){x.leg=leg(pv,x.p);")
rep("return {L,end:t,visit,road,boat}}", "let back=null;const actEnd=t;if(H&&L.length){back=leg(L[L.length-1].p,H);back.t==='bateau'?boat++:road+=back.min;t+=back.min}\n  return {L,end:t,actEnd,visit,road,boat,H,back}}")

rep("x.st=t;x.du=", "{const h=hoursOf(x.p);let g=0;x.wait=0;if(h&&h.o!=null&&t<h.o&&h.o-t<=60)g=h.o;if(late(x.p))g=Math.max(g,lateAt(x.p));if(k===L.length-1&&(x.p.cat==='resto'||x.p.cat==='soiree')&&t<19*60)g=Math.max(g,19*60);if(g>t){x.wait=g-t;t=g}}x.st=t;x.du=")
rep("<div class=\"hline${x.hi?' bad':''}\">${x.hi?'⚠ '+esc(x.hi)+' · ':''}", "<div class=\"hline${x.hi?' bad':''}\">${x.hi?'⚠ '+esc(x.hi)+' · ':''}${x.wait?(x.wait>60?'Temps libre '+dur(x.wait)+' avant':'Attente '+dur(x.wait)+' avant l\\'ouverture')+' · ':''}")
rep("acts=T.L.filter(x=>x.du>=60&&x.p.cat!=='gouter').length", "acts=T.L.filter(x=>!EVE(x.p)&&x.p.cat!=='gouter'&&x.p.cat!=='marche').length")
rep("const mx=MAXST[prefs?.rythme]||5;", "const mx={calme:2,equilibre:3,intense:5}[prefs?.rythme]||3;")
# itinéraires
rep("function routeUrl(L){", "function routeUrl(L,H){")
rep("if(pts.length<2)return", "if(H&&pts.length){const h=H.lat.toFixed(5)+','+H.lon.toFixed(5);pts.unshift(h);pts.push(h)}if(pts.length<2)return")
rep("routeUrl(T.L)", "routeUrl(T.L,T.H)", 2)

# carte du jour : le logement
rep("const xs=list.map(p=>pj(p.lon,p.lat))", "const xs=[...list,...(opt.home?[opt.home]:[])].map(p=>pj(p.lon,p.lat))")
rep("${lab}${pins}</svg>", "${lab}${pins}${[opt.home,...(opt.homes||[])].filter(Boolean).map(hh=>(([x,y],s)=>`<path class=\"homepin\" d=\"M${x-s} ${y+s*.9}V${y-s*.1}L${x} ${y-s}L${x+s} ${y-s*.1}V${y+s*.9}Z\" fill=\"#1d2b36\" stroke=\"#fff\" stroke-width=\"${s*.25}\"><title>Logement</title></path>`)(pj(hh.lon,hh.lat),2.2*r)).join('')}</svg>")
rep("mapSVG($('daymap'),L.filter(p=>p.lat),{fit:1,num:1});", "mapSVG($('daymap'),L.filter(p=>p.lat),{fit:1,num:1,home:T.H});")

# vue Programme
rep('<div class="dh"><h2 id="dtitle">Jour 1</h2><span id="dsub"></span></div>', '<div class="dh"><h2 id="dtitle">Jour 1</h2><span id="dsub"></span></div>\n  <div id="dbase"></div>')
rep('<div id="planb"></div>', '<div id="planb"></div><div id="dleft"></div>')
rep("$('dstart').value=d.start||'08:30';", "$('dstart').value=d.start||'08:30';$('dbase').innerHTML=undoBox()+baseLine(d);bindBase(d);")
rep("$('planb').innerHTML=planB(L);", "$('planb').innerHTML=planB(L);$('dleft').innerHTML=leftBox();bindOpen($('dleft'));")
rep("${d.mod?' ✎':''}", "${d.mod?' ✎':''}${d.id===todayId()?' · auj.':''}")
rep("d.mod?'Votre programme':'Proposition de Marc'", "d.mod?'Votre programme':d.auto?'Proposé selon votre logement':'Proposition de Marc'")
rep("$('dreset').hidden=!d.mod;", "$('dreset').hidden=!(d.mod||d.auto);")
rep("Object.assign(d,JSON.parse(JSON.stringify(o)))}", "Object.assign(d,JSON.parse(JSON.stringify(o)));d.auto=false}")
rep("if(NOTES[d.id]&&!d.mod)", "if(NOTES[d.id]&&!d.mod&&!d.auto)")
rep("if(T.end>lim)", "if(T.actEnd>lim)")
rep("d.steps=nnOrder(d.steps.map(s=>s.id))", "d.steps=orderFrom(home(baseOf(d)),d.steps.map(s=>s.id))")
rep('<div class="leg">${x.leg.t===', '<div class="leg${k?\'\':\' home\'}">${k?\'\':\'Départ du logement · \'}${x.leg.t===')
rep("legUrl(T.L[k-1].p,p)", "legUrl(k?T.L[k-1].p:T.H,p)")
rep("}).join(''):'<div class=\"empty\"><b>Aucune étape", "}).join('')+backRow(T):'<div class=\"empty\"><b>Aucune étape")
rep('<div class="step"><div class="when">', '<div class="step${isDone(p.id)?\' isdone\':\'\'}"><div class="when">')
rep('<div class="stc" data-k="${k}"><button class="btn" data-a="up"', '<div class="stc" data-k="${k}"><button class="btn done-b" data-a="done" aria-pressed="${isDone(p.id)}">${isDone(p.id)?\'✓ Fait\':\'Marquer fait\'}</button><button class="btn" data-a="up"')
rep("const st=d.steps;if(a===", "const st=d.steps;if(a==='done'){toggleDone(st[k].id,d);return}if(a===")
rep('Les temps de route sont des estimations (distance × 1,35 à 40 km/h, plus 5 min de stationnement).', "Les temps de route sont des estimations (distance × 1,35 à 40 km/h, plus 5 min de stationnement). Quand le logement est indiqué, l'aller et le retour sont comptés.")

# texte copié
rep("if(x.leg)t+=x.leg.t==='bateau'", "if(x.leg)t+=x.leg.t==='bateau'")
i = S.index("function dayText(d)"); j = S.index("T.L.forEach((x,k)=>{if(x.leg)", i)
S = S[:j] + "if(T.H)t+=`Départ : ${T.H.nom}\\n`;" + S[j:]
rep("x.p.resa>=2?' · à réserver':''}", "x.p.resa>=2?' · à réserver':''}${isDone(x.p.id)?' · ✓ fait':''}")
rep("const u=routeUrl(T.L,T.H);", "if(T.back)t+=T.back.t==='bateau'?'   ↳ retour en bateau\\n':`   ↳ retour au logement ≈ ${dur(T.back.min)} · ${T.back.km} km (vers ${hm(T.end)})\\n`;const u=routeUrl(T.L,T.H);")

# ajout d'activité : départ du logement, sans les activités faites
rep("last=d.steps.length?byId(d.steps[d.steps.length-1].id):null", "last=d.steps.length?byId(d.steps[d.steps.length-1].id):home(baseOf(d))")
rep("'Classé par distance depuis la dernière étape ('+esc(last.nom)+').'", "'Classé par distance depuis '+(last.cat==='home'?'le logement':'la dernière étape')+' ('+esc(last.nom)+').'")
rep("!d.steps.some(s=>s.id===p.id)&&!hideReason(p)", "!d.steps.some(s=>s.id===p.id)&&!isDone(p.id)&&!hideReason(p)")

# cartes et fiche
rep("<div class=\"card${pluie&&rainOf(p)==='eviter'?' dim':''}\">", "<div class=\"card${pluie&&rainOf(p)==='eviter'?' dim':''}${isDone(p.id)?' isdone':''}\">")
rep("${p.nouv?'<span class=\"tag nv\">Nouveau</span> ':stars(p.note)}", "${isDone(p.id)?'<span class=\"tag okt\">✓ Fait</span> ':''}${p.nouv?'<span class=\"tag nv\">Nouveau</span> ':stars(p.note)}")
rep('${p.pres?`<p style="margin:0">${esc(p.pres)}</p>`:\'\'}', '<div class="row"><button class="btn done-b" id="sdone" data-id="${p.id}" aria-pressed="${isDone(p.id)}">${isDone(p.id)?\'✓ Déjà fait (annuler)\':\'Marquer comme fait\'}</button></div>\n   ${p.pres?`<p style="margin:0">${esc(p.pres)}</p>`:\'\'}')

CSS = '''.baseline{display:flex;align-items:center;gap:10px;flex-wrap:wrap;background:#eef7f6;border:1px solid var(--line);border-radius:14px;padding:10px 12px;margin:0 0 10px}
.baseline>svg{flex:none;color:#075E68}.baseline>div{flex:1 1 180px;font-size:14px}
.leg.home{background:#eef7f6;border-radius:10px;padding:6px 10px;font-weight:600}
.isdone{opacity:.6}.isdone h3{text-decoration:line-through;text-decoration-thickness:1px}
.tag.okt{background:#e1f3e7;color:#0f6b3a;border-color:#bfe3cb}
.btn.done-b[aria-pressed=true]{background:#0F8F5A;color:#fff;border-color:#0F8F5A}
.note.okn{background:#e1f3e7;border-color:#bfe3cb;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.note.okn .btn{min-height:34px}
.bscope{border:0;padding:0;margin:0;display:grid;gap:6px;font-size:14px}.bscope label{display:flex;gap:8px;align-items:flex-start}
.bpick{text-align:left;width:100%;font:inherit;cursor:pointer}
details.more{margin-top:14px}details.more summary{cursor:pointer;font-weight:700;padding:8px 0}
'''
rep('</style>', CSS + '</style>')
open(F, 'w').write(S); print('base ok', len(S))
S = open(F).read()
rep("avec la moyenne des notes du web.", "avec la moyenne des notes du web. Logement du jour par commune, quartier ou GPS : les journées se recalculent autour du logement pour limiter la route, et les activités cochées comme faites disparaissent des jours suivants.")
open(F, 'w').write(S); print('meta2 ok')

S = open(F).read()
rep("· 15 jours ·", "· <span id=\"nbjh\">15</span> jours ·")
rep("$('dstart').value=d.start||'08:30';", "$('dstart').value=d.start||'08:30';$('nbjh').textContent=plan.days.length;")
rep("plan.days.push({id:'J'+n,start:'08:30',mod:true,steps:[]});", "plan.days.push({id:'J'+n,start:'08:30',mod:true,steps:[]});prefs.nbj=plan.days.length;store.set('prefs2',prefs);")
rep("$('dreset').onclick=()=>{const d=curDay(),o=PROPO.days.find(x=>x.id===d.id);", "$('dreset').onclick=()=>{const d=curDay(),o=null;if(hubOf(d))return resetDay(d);")
rep("d.mod?'Votre programme':d.auto?'Proposé selon votre logement':'Proposition de Marc'", "d.mod?'Votre programme':d.auto?(baseOf(d)?'Proposé selon votre logement':'Proposé par l\\'application'):'Proposition de Marc'")
rep("${qs.map(q=>`<fieldset class=\"q\"><legend><h3>${q.t}</h3></legend>${q.w?slidersHTML('z'):optsHTML(q)}</fieldset>`).join('')}", "${n===0?nbHTML('z'):''}${qs.map(q=>`<fieldset class=\"q\"><legend><h3>${q.t}</h3></legend>${q.w?slidersHTML('z'):optsHTML(q)}</fieldset>`).join('')}")
rep("bindQ(d,()=>{});", "bindQ(d,()=>{});bindNb(d,'z');")
rep("store.set('prefs2',prefs);d.close();renderQ();refresh();location.hash='lieux';toast('Profil enregistré", "store.set('prefs2',prefs);d.close();renderQ();refresh();setNbDays(prefs.nbj||NBDEF(),true);location.hash='lieux';toast('Profil enregistré")
rep("prefs=JSON.parse(JSON.stringify(DEF));store.set('prefs2',prefs);d.close();renderQ();refresh()", "prefs=JSON.parse(JSON.stringify(DEF));store.set('prefs2',prefs);d.close();renderQ();refresh();setNbDays(NBDEF())")
rep("$('qf').innerHTML=QS.map(", "$('qf').innerHTML=nbHTML('q')+QS.map(")
rep("bindQ($('qf'),refresh);", "bindQ($('qf'),refresh);bindNb($('qf'),'q');")
rep('</style>', '.nbj{display:flex;align-items:center;gap:8px;flex-wrap:wrap}.nbj input{width:72px;text-align:center;font-size:18px;font-weight:700}.nbj .btn[data-nb]{min-width:44px;font-size:20px}\n</style>')
open(F, 'w').write(S); print('nbj ok')

S = open(F).read()
rep("${n===0?nbHTML('z'):''}", "${n===0?nbHTML('z')+repHTML('z'):''}")
rep("bindNb(d,'z');", "bindNb(d,'z');bindRep(d,'z');")
rep('<div class="chips" id="days"', '<div class="repbar"><button class="btn" id="repbtn"></button></div>\n <div class="chips" id="days"')
rep("$('nbjh').textContent=plan.days.length;", "$('nbjh').textContent=plan.days.length;{const m=Math.max(1,...plan.days.map(mainCount));$('repbtn').innerHTML=`<span>Répartition : <b>${repOf()[1]}</b></span>${bars(plan.days.map(x=>mainCount(x)/m))}`;$('repbtn').onclick=repSheet}")
rep(":'Proposition de Marc'}</span>", ":'Proposition de Marc'}</span>${dayKind(d)}")
rep('</style>', '.repbar{margin:0 0 8px}#repbtn{display:flex;align-items:center;gap:12px;width:100%;justify-content:space-between}\n.bars{display:inline-flex;align-items:flex-end;gap:2px;height:28px}.bars i{display:block;width:6px;border-radius:2px;background:#11a39a}.bars i.lt{background:#bfe3df}\n.bars.big{height:30px;margin:6px 0 4px;gap:3px}.bars.big i{width:10px}.opt.rep .bars{margin:6px 0}\n</style>')
open(F, 'w').write(S); print('rep ok')

S = open(F).read()
rep("if(firstRun)wizard(0);", "if(!plan.rep&&!plan.days.some(d=>d.mod||d.base||d.auto))setNbDays(prefs.nbj||NBDEF(),true),undoMsg='',undoPlan=null,renderDay();\n if(firstRun)wizard(0);")
open(F, 'w').write(S); print('init ok')
S = open(F).read()
rep(">Revenir à la proposition<", ">Recalculer ce jour<")
rep("toast('Journée recalculée')", "toast('Journée recalculée autour du secteur ou du logement')")
rep("'Jours (proposition)'", "'Jours (proposition de Marc)'")
rep("68 adresses choisies par Marc · ", "<span id=\"nadr\">68 adresses choisies par Marc</span> · ")
rep("$('nbjh').textContent=plan.days.length;", "$('nbjh').textContent=plan.days.length;{const a=P.filter(p=>p.nouv).length;$('nadr').textContent=P.filter(p=>!p.nouv).length+' adresses choisies par Marc'+(a?' + '+a+' validée'+(a>1?'s':''):'')}")
open(F, 'w').write(S); print('fix ok')

S = open(F).read()
# A. profil ou date modifiés
rep("$('dbase').innerHTML=undoBox()+baseLine(d);bindBase(d);", "$('dbase').innerHTML=staleBox()+undoBox()+baseLine(d);bindBase(d);bindStale();")
# B. bus et saison ; questions photo et alimentation retirées
rep("const STEPS=[[0],[1],[2],[3],[4,5,6,7,8,9,10]];", "const QHIDE=['photo','alim'];const STEPS=[[0],[1],[2],[3],QS.map((q,i)=>i).filter(i=>i>3&&!QHIDE.includes(QS[i].k))];")
rep("QS.map(q=>`<fieldset", "QS.filter(q=>!QHIDE.includes(q.k)).map(q=>`<fieldset")
rep("${isDone(p.id)?'<span class=\"tag okt\">✓ Fait</span> ':''}", "${isDone(p.id)?'<span class=\"tag okt\">✓ Fait</span> ':''}${extraTags(p)}")
rep("</button></div>\n   ${p.pres?", "</button></div>${sheetNotes(p)}\n   ${p.pres?")
rep("if(T.boat)warn.push(", "seasonWarn(T).forEach(w=>warn.push(w));if(T.boat)warn.push(")
# C. pause déjeuner
rep("function timeline(d,H){if(H===undefined)H=home(baseOf(d));", "function timeline(d,H){if(H===undefined)H=home(baseOf(d));let lunch=0;")
rep("L.forEach((x,k)=>{const pv=k?L[k-1].p:H;", "L.forEach((x,k)=>{x.pause=0;if(k&&!lunch&&t>=750&&!EVE(x.p)){x.pause=prefs?.rythme==='intense'?60:90;t+=x.pause;lunch=1}const pv=k?L[k-1].p:H;")
rep("x.en=t;visit+=x.du", "x.en=t;visit+=x.du;if(x.p.cat==='resto'&&x.st>=690&&x.st<=840)lunch=1")
rep("return (x.leg?", "return (x.pause?`<div class=\"leg pause\">Pause déjeuner · ${dur(x.pause)}</div>`:'')+(x.leg?")
rep("T.L.forEach((x,k)=>{if(x.leg)t+=", "T.L.forEach((x,k)=>{if(x.pause)t+=`   ↳ pause déjeuner ${dur(x.pause)}\\n`;if(x.leg)t+=")
# D. date au démarrage
rep("${n===0?nbHTML('z')+repHTML('z'):''}", "${n===0?nbHTML('z')+dateHTML()+repHTML('z'):''}")
rep("bindNb(d,'z');bindRep(d,'z');", "bindNb(d,'z');bindRep(d,'z');{const w=$('wdate');if(w)w.onchange=()=>{plan.date=w.value||null;savePlan()}}")
# E. menu des actions d'étape
rep('<button class="btn" data-a="up"', '<details class="stm"><summary class="btn">⋯ Modifier</summary><div class="stcm"><button class="btn" data-a="up"')
rep('<button class="btn" data-a="del">Retirer</button></div>', '<button class="btn" data-a="del">Retirer</button></div></details></div>')
rep("const st=d.steps;if(a==='done')", "const st=d.steps;openStep=a==='up'?k-1:a==='down'?k+1:(a==='minus'||a==='plus')?k:-1;if(a==='done')")
rep("mapSVG($('daymap'),", "{const o=$('dlist').querySelector('.stc[data-k=\"'+openStep+'\"] details');if(o)o.open=true;openStep=-1}mapSVG($('daymap'),")
# G. cartes
rep("fill=\"${CATS[p.cat][1]}\"", "fill=\"${isDone(p.id)?'#9aa5a8':CATS[p.cat][1]}\"")
rep("mapSVG($('bigmap'),P.filter(p=>p.lat&&mcat.has(p.cat)),{ctl:1});", "mapSVG($('bigmap'),P.filter(p=>p.lat&&mcat.has(p.cat)),{ctl:1,homes:uniqBases()});")
rep('</style>', '.leg.pause{background:#fff6dc;border-radius:10px;padding:6px 10px;font-weight:600}\n.stc{display:flex!important;flex-wrap:wrap;gap:6px;align-items:center}details.stm{display:inline-block}details.stm>summary{list-style:none;cursor:pointer}details.stm>summary::-webkit-details-marker{display:none}\n.stcm{display:flex;flex-wrap:wrap;gap:6px;margin-top:6px;width:100%}details.stm[open]{display:block;width:100%}\n</style>')
open(F, 'w').write(S); print('coh ok')
S = open(F).read()
rep("const refresh=()=>{renderList();$('psum').textContent=profSummary()};", "const refresh=()=>{renderList();$('psum').textContent=profSummary();if(typeof plan!=='undefined')renderDay()};")
open(F, 'w').write(S); print('refresh ok')
S = open(F).read()
# images de la galerie (générées par IA) : mention adaptée, bandeau plus haut, vignettes plus grandes
rep("${IMG[p.id]?'Le bandeau est une image de synthèse calculée pour l\\'application, pas une photographie. Ces liens ouvrent de vraies photos sur Commons.'", "${IMG[p.id]?(IMG[p.id][0][2]==='Image générée par IA'?'Le bandeau est une image générée par IA pour illustrer l\\'activité, pas une photographie du lieu.':'Le bandeau est une image de synthèse calculée pour l\\'application, pas une photographie.')+' Ces liens ouvrent de vraies photos sur Commons.'")
rep('</style>', '.hero{height:clamp(200px,58vw,320px)}\n.card:has(>.ico[data-th]){grid-template-columns:96px minmax(0,1fr);align-items:start}.card>.ico[data-th]{width:96px;height:84px;border-radius:12px}.card:has(>.ico[data-th])>:nth-child(3){grid-column:2;justify-self:start}\n.hero img.art{object-position:center 45%}\n</style>')
open(F, 'w').write(S); print('gal ok')
S = open(F).read()
# ---- 9 adresses intégrées aux activités (toutes validées) ----
rep("let sugOk=new Set(store.get('sug',[]));", "let sugOk=new Set(SUG.map(s=>s.id));")
rep("st:'adresse proposée',just:'Ajoutée depuis la liste « Adresses à valider ».'", "st:'pas de site officiel dans le tableau',just:'Adresse ajoutée au tableau de Marc (hors tableau d\\'origine, notée par la moyenne du web).'")
rep("function sugBar(){", "function sugBar(){return;")
rep('<div id="sugbar"></div>', '')
rep("${p.nouv?'<span class=\"tag nv\">Nouveau</span> ':stars(p.note)}", "${p.nouv?'':stars(p.note)}")
rep("${p.nouv?'— (hors tableau)':stars(p.note)||'—'}", "${p.nouv?'— (ajoutée au tableau)':stars(p.note)||'—'}")
rep("20*(p.note/5)", "20*((p.note||(p.nouv?avg(p.r):0))/5)")
rep("$('nadr').textContent=P.filter(p=>!p.nouv).length+' adresses choisies par Marc'+(a?' + '+a+' validée'+(a>1?'s':''):'')", "$('nadr').textContent=P.length+' adresses'")
# ---- page Profil ----
i = S.index('<div class="panel" id="qcm">'); j = S.index('</form></div>', i) + len('</form></div>')
QCM = S[i:j]; S = S[:i] + S[j:]
rep('<section class="view" id="v-favoris">', '<section class="view" id="v-profil">\n <div id="pwz" hidden></div>\n <div id="pfull"><div class="dh"><h2>Mon profil</h2></div><div class="prof"><span id="psum2"></span></div>\n ' + QCM + '</div>\n</section>\n\n<section class="view" id="v-favoris">')
rep(' <a href="#plus" data-v="plus">', ' <a href="#profil" data-v="profil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>Profil</a>\n <a href="#plus" data-v="plus">')
rep("const VIEWS=['programme','carte','lieux','favoris','plus']", "const VIEWS=['programme','carte','lieux','favoris','profil','plus']")
rep("grid-template-columns:repeat(5,minmax(0,1fr))", "grid-template-columns:repeat(6,minmax(0,1fr))")
rep("grid-template-columns:repeat(5,auto)", "grid-template-columns:repeat(6,auto)")
n = S.count("$('psum').textContent=profSummary()"); rep("$('psum').textContent=profSummary()", "$('psum').textContent=$('psum2').textContent=profSummary()", n)
rep("$('pedit').onclick=()=>wizard(0);", "$('pedit').onclick=()=>location.hash='profil';")
rep('<dialog id="wiz" class="wizd" aria-label="Questionnaire de démarrage"></dialog>', '')
rep("const d=$('wiz'),qs=STEPS[n]", "const d=$('pwz'),qs=STEPS[n]")
rep("tout reste modifiable dans « Pratique ».", "tout reste modifiable ensuite sur cette page « Profil ».")
rep("store.set('prefs2',prefs);d.close();renderQ();refresh();setNbDays(prefs.nbj||NBDEF(),true);location.hash='lieux';toast('Profil enregistré : tri « Pour vous » mis à jour')", "store.set('prefs2',prefs);wzShow(false);renderQ();refresh();setNbDays(prefs.nbj||NBDEF(),true);location.hash='programme';toast('Profil enregistré : programme calculé')")
rep("store.set('prefs2',prefs);d.close();renderQ();refresh();setNbDays(NBDEF())", "store.set('prefs2',prefs);wzShow(false);renderQ();refresh();setNbDays(NBDEF());location.hash='programme'")
rep("location.hash='programme'});\n  if(!d.open)d.showModal();d.scrollTop=0;\n}", "location.hash='programme'});\n  wzShow(true);\n}\nfunction wzShow(on){$('pwz').hidden=!on;$('pfull').hidden=on;if(!on)$('pwz').innerHTML='';else{if(location.hash!=='#profil')location.hash='profil';scrollTo(0,0)}}")
rep('</style>', 'nav.tabs a{font-size:12px}#pwz .wz{padding:4px 0}#pwz .wzf{bottom:calc(64px + env(safe-area-inset-bottom));border-top:1px solid var(--line)}\n@media(min-width:900px){nav.tabs a{font-size:15px}#pwz .wzf{bottom:0}}\n#v-plus .grid2{grid-template-columns:1fr}\n</style>')
rep("$('qf').innerHTML=nbHTML('q')+", "$('qf').innerHTML=nbHTML('q')+dateHTML().replaceAll('wdate','pdate')+repHTML('p')+")
rep("bindQ($('qf'),refresh);bindNb($('qf'),'q');", "bindQ($('qf'),refresh);bindNb($('qf'),'q');bindRep($('qf'),'p');{const w=$('pdate');if(w)w.onchange=()=>{plan.date=w.value||null;savePlan();renderDay();toast(plan.date?'Date d\\'arrivée enregistrée':'Date d\\'arrivée retirée')}}")
rep("if(x==='s'){$('sheet').close();setNbDays(plan.days.length,true)}", "if(x==='s'){$('sheet').close();setNbDays(plan.days.length,true)}if(x==='p'){setNbDays(plan.days.length,true);toast('Programme recalculé : '+repOf()[1])}")
rep('<div class="dh"><h2>Mon profil</h2></div>', '<div class="dh"><h2>Mon profil de voyage</h2></div>')
rep('<div class="panel" id="qcm"><h3>Mon profil de voyage</h3>', '<div class="panel" id="qcm">')
rep("avec un questionnaire de démarrage (profil, budget,", "avec une page Profil et un questionnaire de démarrage pas à pas (profil, budget,")
rep("illustrations pour chaque lieu et liste d'adresses bien notées à valider, avec la moyenne des notes du web.", "images générées par IA pour chacun des 77 lieux, dont 9 adresses ajoutées au tableau de Marc avec la moyenne des notes du web.")
open(F, 'w').write(S); print('prof ok')
S = open(F).read()
# ---- page d'accueil ----
HOME = open(SP + 'home.js').read()
rep("/* ---------- routage ---------- */", HOME + "\n/* ---------- routage ---------- */")
rep('<section class="view" id="v-programme">', '<section class="view" id="v-accueil"></section>\n<section class="view" id="v-programme">')
# onglets : Accueil, Profil, Carte, Programme, Lieux, Pratique
import re as _re
i = S.index('<nav class="tabs"'); j = S.index('</nav>', i)
A = dict((m.group(1), m.group(0)) for m in _re.finditer(r' <a href="#(\w+)" data-v="\w+">.*?</a>', S[i:j]))
A['accueil'] = ' <a href="#accueil" data-v="accueil"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 11 12 3l9 8"/><path d="M5 10v10h5v-6h4v6h5V10"/></svg>Accueil</a>'
S = S[:i] + '<nav class="tabs" aria-label="Sections">\n' + '\n'.join(A[k] for k in ['accueil','profil','carte','programme','lieux','plus']) + '\n' + S[j:]
rep("const VIEWS=['programme','carte','lieux','favoris','profil','plus']", "const VIEWS=['accueil','profil','carte','programme','lieux','plus']")
rep("const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'programme';", "if(location.hash==='#favoris'){favOnly=true;renderList();history.replaceState(null,'','#lieux')}\n  const v=VIEWS.includes(location.hash.slice(1))?location.hash.slice(1):'accueil';document.body.dataset.v=v;if(v==='accueil')renderHome();")
# favoris : filtre dans Lieux
i = S.index('<section class="view" id="v-favoris">'); j = S.index('</section>', i) + len('</section>')
S = S[:i] + S[j:]
rep(' <div class="chips" id="icats"', ' <div class="favrow"><button class="chip" id="favf" aria-pressed="false">♥ Mes favoris</button><button class="btn" id="gpxfav" hidden>Copier le GPX des favoris</button></div>\n <div class="chips" id="icats"')
rep("function renderList(){", "let favOnly=false;\nfunction renderList(){")
rep("let L=P.filter(p=>(!lcat||p.cat===lcat)", "{const n=P.filter(p=>fav.has(p.id)).length,b=$('favf');b.textContent='♥ Mes favoris'+(n?' ('+n+')':'');b.setAttribute('aria-pressed',favOnly);$('gpxfav').hidden=!favOnly||!n}\n  let L=P.filter(p=>(!favOnly||fav.has(p.id))&&(!lcat||p.cat===lcat)")
rep("'<div class=\"empty\">Aucun lieu ne correspond. Essayez un autre mot ou retirez un filtre.</div>'", "(favOnly&&!P.some(p=>fav.has(p.id))?'<div class=\"empty\"><b>Pas encore de favoris.</b><br>Ouvrez une fiche et touchez « Ajouter aux favoris » pour composer votre propre itinéraire.</div>':'<div class=\"empty\">Aucun lieu ne correspond. Essayez un autre mot ou retirez un filtre.</div>')")
i = S.index('function renderFav(){'); j = S.index('\n}', i) + 2
S = S[:i] + "function renderFav(){renderList()}" + S[j:]
rep("$('q').addEventListener('input',renderList);", "$('q').addEventListener('input',renderList);$('favf').onclick=()=>{favOnly=!favOnly;renderList()};")
# premier lancement : l'accueil d'abord, le questionnaire attend sur la page Profil
rep("if(firstRun)wizard(0);", "if(firstRun){wzQuiet=1;wizard(0);wzQuiet=0}")
rep("function wzShow(on){", "let wzQuiet=0;\nfunction wzShow(on){")
rep("if(location.hash!=='#profil')location.hash='profil';scrollTo(0,0)", "if(!wzQuiet){if(location.hash!=='#profil')location.hash='profil';scrollTo(0,0)}")
rep("avec une page Profil et un questionnaire", "avec une page d'accueil en diaporama (images des îles, incontournables de Marc, adresses les mieux notées), une page Profil et un questionnaire")
rep('</style>', '''body[data-v=accueil]>header{display:none}
.hhero{position:relative;height:min(84svh,760px);min-height:520px;margin:-16px calc(50% - 50vw) 0;overflow:hidden;background:#0b3b40;color:#fff}
.hs{position:absolute;inset:0;margin:0;opacity:0;transition:opacity 1.2s ease}.hs.on{opacity:1}
.hs img{width:100%;height:100%;object-fit:cover;transform:scale(1.02)}.hs.on img{animation:hkb 9s ease-out forwards}
@keyframes hkb{from{transform:scale(1.02)}to{transform:scale(1.12)}}
@media(prefers-reduced-motion:reduce){.hs{transition:none}.hs.on img{animation:none}}
.hov{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:flex-end;padding:24px 20px 22px;background:linear-gradient(180deg,rgba(0,0,0,.28) 0,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 42%,rgba(4,30,34,.86) 100%)}
.hov>*{max-width:1208px;width:100%;margin-left:auto;margin-right:auto}
.hkick{font-size:13px;letter-spacing:.2em;text-transform:uppercase;color:#ffd75e;margin:0 auto 6px;font-weight:700}
.hov h1{font-size:clamp(54px,16vw,120px);font-weight:800;letter-spacing:-.02em;line-height:.92;text-shadow:0 2px 28px rgba(0,0,0,.35)}
.hsub{margin:12px auto 18px;font-size:16px;color:#e7f6f4}
.hbtns{display:flex;gap:10px;flex-wrap:wrap}
.btn.ghost{background:rgba(255,255,255,.14);border-color:rgba(255,255,255,.6);color:#fff;-webkit-backdrop-filter:blur(6px);backdrop-filter:blur(6px)}
.hfoot{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:20px}
.hcap{background:none;border:0;color:#fff;font-size:14px;padding:10px 0;text-align:left;min-height:44px}
.hdots{display:flex}.hdots button{width:22px;height:44px;border:0;background:none;padding:0;display:flex;align-items:center;justify-content:center}
.hdots button::before{content:"";width:8px;height:8px;border-radius:99px;background:rgba(255,255,255,.5);transition:width .3s}.hdots button[aria-selected=true]::before{width:20px;background:#fff}
.hsec{margin-top:30px}.hsec h2{font-size:clamp(25px,6.4vw,34px);font-weight:800}
.hh{display:flex;align-items:baseline;justify-content:space-between;gap:12px}.hh a{color:var(--sea);font-weight:600;font-size:15px;white-space:nowrap}
.hnote{font-size:14px;margin:6px 0 12px}
.hisl{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:14px}
.hil{position:relative;border:0;padding:0;border-radius:18px;overflow:hidden;aspect-ratio:4/5;background:#0b3b40;color:#fff;text-align:left}
.hil img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .6s}.hil:hover img{transform:scale(1.05)}
.hil span{position:absolute;left:0;right:0;bottom:0;padding:48px 12px 12px;background:linear-gradient(transparent,rgba(4,30,34,.88));display:flex;flex-direction:column;gap:3px}
.hil b{font-family:Outfit,Inter,sans-serif;font-size:21px;line-height:1.1}.hil small{font-size:13px;line-height:1.3;color:#e3f3f1}.hil em{font-style:normal;font-size:12px;font-weight:700;color:#ffd75e;margin-top:2px}
@media(min-width:900px){.hisl{grid-template-columns:repeat(4,1fr)}.hil{aspect-ratio:3/4}}
.hrow{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;padding:2px 16px 12px;margin:0 -16px;scroll-padding-left:16px}
.hcard.open{flex:none;width:224px;scroll-snap-align:start;border:1px solid var(--line);background:var(--card);border-radius:16px;padding:0 0 14px;overflow:hidden;text-align:left;display:flex;flex-direction:column;gap:3px}
.hci{display:block;height:150px;overflow:hidden;margin-bottom:8px}.hci img,.hci svg{width:100%;height:100%;object-fit:cover;display:block}
.hcard b,.hcard small,.hcard .stars,.hcard .wn{margin:0 12px}.hcard b{font-family:Outfit,Inter,sans-serif;font-size:17px;line-height:1.15}.hcard small{color:var(--mute);font-size:13px}.hcard .wn{align-self:flex-start;margin-top:4px}
.favrow{display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:2px}
</style>''')
open(F, 'w').write(S); print('home ok')
S = open(F).read()
# ---- cœur favori + La Désirade ----
rep('<div class="ico" data-th>${thumb(p)}</div>', '<div class="ico" data-th>${thumb(p)}${favBtn(p)}</div>', 2)
rep("const ISLES=['Grande-Terre','Basse-Terre','Les Saintes','Marie-Galante',", "const ISLES=['Grande-Terre','Basse-Terre','Les Saintes','Marie-Galante','La Désirade',")
rep("Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante</p>", "Grande-Terre, Basse-Terre, Les Saintes, Marie-Galante, La Désirade</p>")
rep("RAIN.mi.push(103,104,106,109);", "RAIN.mi.push(103,104,106,109,110);Object.assign(RAINX,{110:'Jardin en plein air : faisable entre deux averses.',111:'Plage : à reporter à un jour sec.',112:'Montée raide et glissante sous la pluie : à reporter.',113:'Plage : à reporter à un jour sec.'});")
rep("function sheetNotes(p){let h='';", "function sheetNotes(p){let h='';if(p.ile==='La Désirade')h+='<div class=\"note\"><b>La Désirade :</b> l\\'île se rejoint en bateau depuis Saint-François. Compagnies et horaires [À VÉRIFIER] la veille. Ses activités ne sont pas ajoutées automatiquement au programme : utilisez « Ajouter au programme » pour choisir le jour.</div>';")
rep('</style>', '''.ico[data-th]{position:relative}
.hfav{position:absolute;top:4px;right:4px;width:32px;height:32px;border-radius:50%;border:0;background:rgba(4,30,34,.45);color:#fff;display:grid;place-items:center;padding:0;z-index:2;-webkit-backdrop-filter:blur(4px);backdrop-filter:blur(4px);transition:transform .15s}
.hfav::after{content:"";position:absolute;inset:-6px}.hfav:active{transform:scale(.88)}
.hfav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2}
.hfav[aria-pressed=true]{background:#fff;color:var(--hib)}.hfav[aria-pressed=true] svg{fill:currentColor}
.hcw{position:relative;flex:none;scroll-snap-align:start;display:flex}.hcw .hfav{top:8px;right:8px;width:36px;height:36px}
.hisl>.hil:nth-child(5){grid-column:1/-1;aspect-ratio:16/9}.hil>svg{position:absolute;inset:0;width:100%;height:100%}
@media(min-width:900px){.hisl{grid-template-columns:repeat(5,1fr)}.hisl>.hil:nth-child(5){grid-column:auto;aspect-ratio:3/4}}
</style>''')
open(F, 'w').write(S); print('fav des ok')
S = open(F).read()
# ---- rubrique îlets et réserves marines ; zone de La Désirade ----
rep("'La Désirade','Grand Cul-de-Sac marin']", "'La Désirade','Îlets et réserves marines']")
rep("const zone=p=>p.z||(p.ile==='Les Saintes'?'S':p.ile==='Marie-Galante'?'M':'G');", "const zone=p=>p.z||(p.ile==='Les Saintes'?'S':p.ile==='Marie-Galante'?'M':p.ile==='La Désirade'?'D':'G');")
rep("const isl=[...new Set(L.map(p=>p.ile))];", "const isl=[...new Set(L.map(p=>p.geo||p.ile))];")
rep("const isl=[...new Set(T.L.map(x=>x.p.ile))].join(' et ');", "const isl=[...new Set(T.L.map(x=>x.p.geo||x.p.ile))].join(' et ');")
rep(".hisl>.hil:nth-child(5){grid-column:1/-1;aspect-ratio:16/9}", "")
rep("@media(min-width:900px){.hisl{grid-template-columns:repeat(5,1fr)}.hisl>.hil:nth-child(5){grid-column:auto;aspect-ratio:3/4}}", "@media(min-width:900px){.hisl{grid-template-columns:repeat(3,1fr)}.hil{aspect-ratio:16/10}}")
open(F, 'w').write(S); print('ilets ok')
S = open(F).read()
rep("$('icats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{lisl=b.dataset.i;renderList()});", "$('icats').querySelectorAll('.chip').forEach(b=>b.onclick=()=>{lisl=b.dataset.i;renderList()});{const c=$('icats'),a=c.querySelector('[aria-pressed=true]');if(a&&a.dataset.i)setTimeout(()=>{c.scrollLeft=a.offsetLeft-c.offsetLeft-16},80)}")
open(F, 'w').write(S); print('chip ok')
S = open(F).read()
# ---- Petite-Terre : top 4 des sorties, jamais placées automatiquement ----
rep("function sheetNotes(p){let h='';", "function sheetNotes(p){let h='';if([43,114,115].includes(p.id))h+='<div class=\"note\"><b>Petite-Terre :</b> réserve naturelle nationale (1998), sans habitants, accessible seulement en sortie à la journée depuis Saint-François. Sur place : snorkeling dans le lagon (tortues, raies, jeunes requins-citrons), sentier vers le phare de Terre-de-Bas, iguanes des Petites Antilles (ne pas les nourrir). Une seule sortie suffit : '+(p.na?'cette compagnie est une alternative à l\\'excursion proposée par Marc ; elle n\\'est pas ajoutée automatiquement au programme.':'c\\'est la sortie proposée par Marc ; deux autres compagnies bien notées sont dans la rubrique : l\\'une ajoute une escale à La Désirade, l\\'autre mise sur le confort en catamaran.')+' Réservez à l\\'avance en haute saison.</div>';")
open(F, 'w').write(S); print('pt ok')
S = open(F).read()
# ---- plusieurs photos par fiche : vignettes pour changer l'image du haut ----
rep("function heroOf(p){const im=IMG[p.id];return im?`<img class=\"art\" src=\"${im[0][0]}\" alt=\"${esc(im[0][1])}\"><span class=\"badge\">${esc(im[0][2])}</span>`",
    "function heroOf(p){const im=IMG[p.id];return im?`<img class=\"art\" src=\"${im[0][0]}\" alt=\"${esc(im[0][1])}\"><span class=\"badge\">${esc(im[0][2])}</span>${im.length>1?`<div class=\"hsw\">${im.map((x,i)=>`<button type=\"button\" data-hsw=\"${i}\" data-pid=\"${p.id}\" aria-label=\"Photo ${i+1} sur ${im.length}\" aria-pressed=\"${!i}\"><img src=\"${x[3]||x[0]}\" alt=\"\"></button>`).join('')}</div>`:''}`")
rep("/* ---------- routage ---------- */", "document.addEventListener('click',e=>{const b=e.target.closest('[data-hsw]');if(!b)return;e.preventDefault();e.stopPropagation();const x=IMG[b.dataset.pid][+b.dataset.hsw],h=b.closest('.hero'),a=h.querySelector('img.art');a.src=x[0];a.alt=x[1];h.querySelector('.badge').textContent=x[2];h.querySelectorAll('[data-hsw]').forEach(y=>y.setAttribute('aria-pressed',String(y===b)))},true);\n/* ---------- routage ---------- */")
rep("</style>", ".hero .hsw{position:absolute;top:42px;left:12px;z-index:2;display:flex;gap:6px}.hero .hsw button{width:54px;height:36px;padding:0;border:2px solid rgba(255,255,255,.8);border-radius:8px;overflow:hidden;opacity:.8;background:#000;cursor:pointer}.hero .hsw button[aria-pressed=true]{opacity:1;border-color:#f4b400}.hero .hsw img{width:100%;height:100%;object-fit:cover;display:block}\n</style>")
open(F, 'w').write(S); print('photos ok')
S = open(F).read()
# ---- bandeau de photos qui défilent en tête de Lieux ----
rep('<section class="view" id="v-lieux">\n <div class="prof">', '<section class="view" id="v-lieux">\n <div id="lban"></div>\n <div class="prof">')
rep("function renderList(){", "function renderList(){renderBan();")
rep("images générées par IA pour chacun des 77 lieux, dont 9 adresses ajoutées au tableau de Marc avec la moyenne des notes du web", "une image pour chaque lieu (générée par IA, sauf les photos transmises pour La Désirade et Petite-Terre), y compris les adresses ajoutées au tableau de Marc avec la moyenne des notes du web, et un bandeau de photos qui défilent en tête de Lieux pour chaque île")
rep("</style>", ".lban{position:relative;height:clamp(210px,54vw,360px);border-radius:18px;overflow:hidden;margin:0 0 14px;background:#0b3b40;color:#fff}.lban .badge{z-index:2}.lbov{position:absolute;inset:0;z-index:1;display:flex;flex-direction:column;justify-content:flex-end;padding:14px 16px 2px;background:linear-gradient(transparent 38%,rgba(0,0,0,.62))}.lbov h2{margin:0;font-size:clamp(26px,6.5vw,38px);line-height:1.1;text-shadow:0 1px 8px rgba(0,0,0,.4)}.lbov p{margin:2px 0 0;font-size:14px;opacity:.92}.lbfoot{display:flex;align-items:center;justify-content:space-between;gap:8px}.lbfoot .hcap{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}.lbfoot .hdots{flex:none;max-width:60%;overflow:hidden}.lbfoot .hdots button{width:14px}\n</style>")
open(F, 'w').write(S); print('ban ok')
S = open(F).read()
# ---- en-tête de Lieux simplifié + onglet actif plus visible ----
rep(' <div class="prof"><span id="psum"></span><button class="btn" id="pedit">Modifier mon profil</button></div>\n',
    ' <details class="profd" id="profd"><summary><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/></svg>Mon profil<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></summary><div class="prof"><span id="psum"></span><button class="btn" id="pedit">Modifier mon profil</button></div></details>\n')
rep(""" <div class="tools"><input type="search" id="q" placeholder="Rechercher un lieu, une commune…" aria-label="Rechercher">
 <select id="sort" aria-label="Trier"><option value="pluie">À l'abri d'abord</option><option value="pref">Pour vous</option><option value="note">Note de Marc</option><option value="prix">Prix croissant</option><option value="nom">A → Z</option></select></div>
 <div class="favrow"><button class="chip" id="favf" aria-pressed="false">♥ Mes favoris</button><button class="btn" id="gpxfav" hidden>Copier le GPX des favoris</button></div>
""", """ <div class="tools ltools"><input type="search" id="q" placeholder="Rechercher un lieu, une commune…" aria-label="Rechercher">
 <button class="ibtn favb" id="favf" aria-pressed="false" aria-label="Mes favoris"></button>
 <div class="sortw"><button class="ibtn" id="sortb" aria-haspopup="menu" aria-expanded="false" aria-controls="sortm"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M7 4v16M3 16l4 4 4-4M17 20V4M13 8l4-4 4 4"/></svg></button><div class="sortm" id="sortm" role="menu" aria-label="Trier les lieux" hidden></div></div>
 <select id="sort" aria-label="Trier" hidden><option value="pluie">À l'abri d'abord</option><option value="pref">Recommandés pour vous</option><option value="note">Mieux notés par Marc</option><option value="web">Mieux notés sur le web</option><option value="prix">Prix croissant</option><option value="nom">A → Z</option></select></div>
""")
rep("""<p class="mute" id="lcount" style="margin:0 0 8px;font-size:14px"></p>""", """<div class="lcrow"><p class="mute" id="lcount" style="margin:0;font-size:14px"></p><button class="btn" id="gpxfav" hidden>Copier le GPX des favoris</button></div>""")
rep("b.textContent='♥ Mes favoris'+(n?' ('+n+')':'');b.setAttribute('aria-pressed',favOnly);", "b.innerHTML=favLab(n);b.setAttribute('aria-label','Mes favoris'+(n?' ('+n+')':''));b.setAttribute('aria-pressed',favOnly);sortSync();")
rep("s==='nom'?(a,b)=>a.nom.localeCompare(b.nom,'fr'):", "s==='nom'?(a,b)=>a.nom.localeCompare(b.nom,'fr'):s==='web'?(a,b)=>(avg(webR(b))||0)-(avg(webR(a))||0)||webR(b).length-webR(a).length||match(b)-match(a):")
rep("$('pedit').onclick=()=>location.hash='profil'", "$('pedit').onclick=()=>location.hash='profil';if(store.get('profd',false))$('profd').open=true")
rep("</style>", """.profd{margin:0 0 10px}.profd>summary{list-style:none;display:inline-flex;align-items:center;gap:8px;min-height:44px;padding:8px 14px;border:1px solid var(--line);border-radius:99px;background:var(--card,#fff);font-weight:600;font-size:15px;cursor:pointer;color:inherit}.profd>summary::-webkit-details-marker{display:none}.profd>summary svg{width:20px;height:20px}.profd>summary .chev{width:18px;height:18px;transition:transform .2s}.profd[open]>summary .chev{transform:rotate(180deg)}.profd[open]>summary{border-color:var(--sea)}.profd .prof{margin:8px 0 0}
.ltools{grid-template-columns:minmax(0,1fr) auto auto;align-items:center}.ibtn{position:relative;width:48px;height:48px;border-radius:14px;border:1px solid var(--line);background:var(--card,#fff);color:inherit;display:flex;align-items:center;justify-content:center;padding:0;cursor:pointer}.ibtn svg{width:22px;height:22px}.favb svg{fill:none;stroke:currentColor;stroke-width:2}.favb[aria-pressed=true]{background:var(--sea);border-color:var(--sea);color:#fff}.favb[aria-pressed=true] svg{fill:#fff}.ibtn .cnt{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border-radius:99px;background:#d6385e;color:#fff;font-size:12px;font-weight:700;line-height:20px;text-align:center}#sortb.on{border-color:var(--sea);color:var(--sea);box-shadow:inset 0 0 0 1px var(--sea)}#sortb.on::after{content:"";position:absolute;top:7px;right:7px;width:8px;height:8px;border-radius:99px;background:#d6385e}
.sortw{position:relative}.sortm{position:absolute;right:0;top:54px;z-index:30;width:min(300px,86vw);background:var(--card,#fff);color:inherit;border:1px solid var(--line);border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.18);padding:6px}.sortm .smh{margin:6px 10px 4px;font-size:13px;font-weight:700;color:var(--mute)}.sortm button{display:block;width:100%;text-align:left;border:0;background:none;color:inherit;padding:10px 12px 10px 36px;border-radius:10px;position:relative;cursor:pointer;min-height:44px}.sortm button small{display:block;color:var(--mute);font-size:12.5px;margin-top:1px}.sortm button[aria-checked=true]{background:var(--sea2)}.sortm button[aria-checked=true]::before{content:"✓";position:absolute;left:12px;top:10px;color:var(--sea);font-weight:800}.sortm button:hover{background:var(--sea2)}
.lcrow{display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;margin:0 0 8px}
nav.tabs a{gap:3px}nav.tabs svg{padding:4px 18px;box-sizing:content-box;border-radius:99px;transition:background .2s}nav.tabs a[aria-current=page]{font-weight:700}nav.tabs a[aria-current=page] svg{background:rgba(7,94,104,.16)}:root[data-theme=dark] nav.tabs a[aria-current=page] svg{background:rgba(127,216,207,.2)}@media (prefers-color-scheme:dark){:root:not([data-theme=light]) nav.tabs a[aria-current=page] svg{background:rgba(127,216,207,.2)}}
@media(min-width:900px){nav.tabs svg{padding:0;background:none!important}nav.tabs a{border-radius:99px;padding:8px 18px;margin:6px 0}nav.tabs a[aria-current=page]{background:rgba(7,94,104,.14)}:root[data-theme=dark] nav.tabs a[aria-current=page]{background:rgba(127,216,207,.18)}}
@media (max-width:380px){nav.tabs svg{padding:4px 12px}}
</style>""")
open(F, 'w').write(S); print('ux ok')
S = open(F).read()
# ---- profil : récit plein écran (7 écrans), portrait révélé, carte d'embarquement ----
rep(""" <div id="pfull"><div class="dh"><h2>Mon profil de voyage</h2></div><div class="prof"><span id="psum2"></span></div>
 <div class="panel" id="qcm"><p class="mute" style="margin-top:0;font-size:14px">L'étoile ★ marque le choix recommandé. Profil, budget, centres d'intérêt et niveau physique calculent le score « Pour vous » de chaque lieu. Le niveau physique et l'accessibilité masquent les sorties qui ne conviennent pas.</p><form id="qf"></form></div></div>""",
    """ <div id="pfull"><span id="psum2" hidden></span></div>""")
PROFJS = open(SP + 'profile.js').read()
rep("/* ---------- routage ---------- */", PROFJS + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'profile.css').read() + "</style>")
open(F, 'w').write(S); print('profil ok')
S = open(F).read()
# ---- tutoiement complice dans toute l'appli (les descriptions d'origine du tableau restent telles quelles) ----
TU = [
 ("Indiquez la date du 1er jour", "Indique la date du 1er jour"),
 ("Vérifiez-les avec « trajet »", "Vérifie-les avec « trajet »"),
 ("Touchez une épingle", "Touche une épingle"),
 ("Recommandés pour vous", "Recommandés pour toi"),
 ("appelez le prestataire", "appelle le prestataire"),
 ("N\\'y allez pas s\\'il a plu", "N\\'y va pas s\\'il a plu"),
 ("puis comptez environ 1 h de route", "puis compte environ 1 h de route"),
 ("score « Pour vous »", "score « Pour toi »"),
 ("Votre programme actuel", "Ton programme actuel"),
 ("autour de vos logements", "autour de tes logements"),
 ("Où dormez-vous ?", "Où dors-tu ?"),
 ("Indiquez le logement :", "Indique le logement :"),
 ("Quand vous changez d'hébergement, indiquez-le le jour", "Quand tu changes d'hébergement, indique-le le jour"),
 ("faites un appui long sur le logement puis copiez les chiffres", "fais un appui long sur le logement puis copie les chiffres"),
 ("Essayez sans accent, ou saisissez les coordonnées", "Essaie sans accent, ou saisis les coordonnées"),
 ("Recherche de votre position", "Recherche de ta position"),
 ("Votre position est hors de la Guadeloupe", "Ta position est hors de la Guadeloupe"),
 ("introuvable : choisissez la commune", "introuvable : choisis la commune"),
 ("ou retirées par vous. Ouvrez une fiche", "ou retirées par toi. Ouvre une fiche"),
 ("Combien de jours voulez-vous planifier ?", "Combien de jours veux-tu planifier ?"),
 ("Votre profil ou la date d'arrivée ont changé", "Ton profil ou ta date d'arrivée ont changé"),
 ("Réservez à l\\'avance en haute saison", "Réserve à l\\'avance en haute saison"),
 ("au programme : utilisez « Ajouter au programme »", "au programme : utilise « Ajouter au programme »"),
 ("Prévoyez un taxi ou une excursion organisée", "Prévois un taxi ou une excursion organisée"),
 ("Consultez la vigilance de Météo-France avant de partir, et renoncez", "Consulte la vigilance de Météo-France avant de partir, et renonce"),
 ("Consultez la vigilance de Météo-France le matin même", "Consulte la vigilance de Météo-France le matin même"),
 ("loin d\\'un bourg, prévoyez un taxi", "loin d\\'un bourg, prévois un taxi"),
 ("'Votre programme':d.auto?(baseOf(d)?'Proposé selon votre logement'", "'Ton programme':d.auto?(baseOf(d)?'Proposé selon ton logement'"),
 ("journée chargée, pensez à retirer", "journée chargée, pense à retirer"),
 ("dans la journée : vérifiez les horaires", "dans la journée : vérifie les horaires"),
 ("Ajoutez des activités avec le bouton ci-dessous, depuis une fiche ou depuis vos favoris", "Ajoute des activités avec le bouton ci-dessous, depuis une fiche ou depuis tes favoris"),
 ("copié : collez-le dans", "copié : colle-le dans"),
 ("Copiez ce texte", "Copie ce texte"),
 ("et enregistrez-le dans un fichier", "et enregistre-le dans un fichier"),
 ("'Votre programme');", "'Ton programme');"),
 ("Pour vous ${match(p)} %", "Pour toi ${match(p)} %"),
 ("'Classé selon votre profil.'", "'Classé selon ton profil.'"),
 ("masqué(s) selon votre profil", "masqué(s) selon ton profil"),
 ("Ouvrez une fiche et touchez « Ajouter aux favoris » pour composer votre propre itinéraire", "Ouvre une fiche et touche « Ajouter aux favoris » pour composer ton propre itinéraire"),
 ("Essayez un autre mot ou retirez un filtre", "Essaie un autre mot ou retire un filtre"),
 ("musée de Marie-Galante. Comptez 1 h à 1 h 30.", "musée de Marie-Galante. Compte 1 h à 1 h 30."),
 ("Cochez ceux à ajouter aux activités, puis validez.", "Coche ceux à ajouter aux activités, puis valide."),
 ("Qu\\'est-ce qui compte le plus pour vous ?", "Qu\\'est-ce qui compte le plus pour toi ?"),
 ("Quel est votre niveau physique ?", "Quel est ton niveau physique ?"),
 ("un fort dénivelé ne vous font pas peur", "un fort dénivelé ne te font pas peur"),
 ("Comment vous déplacez-vous ?", "Comment te déplaces-tu ?"),
 ("Quand partez-vous ?", "Quand pars-tu ?"),
 ("Demandez « pas de piment »", "Demande « pas de piment »"),
 ("Répartissez 100 % entre les 4 thèmes", "Répartis 100 % entre les 4 thèmes"),
 ("Préparons votre voyage", "Préparons ton voyage"),
 ("Changez seulement ce qui ne vous correspond pas", "Change seulement ce qui ne te correspond pas"),
 ("classées selon votre profil", "classées selon ton profil"),
 ("'Selon votre profil : envies, rythme, budget'", "'Selon ton profil : envies, rythme, budget'"),
 ("'Jours (votre programme)'", "'Jours (ton programme)'"),
]
for o, n in TU:
    assert S.count(o) >= 1, o
    S = S.replace(o, n)
open(F, 'w').write(S); print('tu ok')
S = open(F).read()
# ---- Carte : aquarelle plein écran, 4 thèmes, cartes postales des îles, calques, balades ----
rep(""" <div class="chips" id="mcats" role="toolbar" aria-label="Catégories sur la carte"></div>
 <div class="mapbox big" id="bigmap"></div>
 <p class="mute" style="font-size:14px">Touche une épingle pour ouvrir la fiche. 49 positions sont précises, 13 probables et 5 approximatives : la précision est indiquée dans chaque fiche. Le fond de carte est simplifié, donc certaines épingles côtières semblent en mer.</p>""",
    """ <div class="mapbox big" id="bigmap"></div>""")
rep("family=Inter:wght@400;500;600&display=swap", "family=Inter:wght@400;500;600&family=Caveat:wght@600;700&display=swap")
rep("/* ---------- routage ---------- */", open(SP + 'carte.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'carte.css').read() + "</style>")
open(F, 'w').write(S); print('carte ok')
S = open(F).read()
# ---- fiche d'un lieu : immersive, ticket à pictos, badge, mot de Marc, mini-carte, bon à savoir, vraies photos ----
import json as _j, os as _os
_i = S.find('const PHOTOS=') + 13; _k = S.find(';\n', _i)
_PH = _j.loads(S[_i:_k])
for _id, _L in _PH.items():
    for _n, _x in enumerate(_L):
        for _ext in ('jpg', 'png'):
            _f = 'img/c/%s_%d.%s' % (_id, _n, _ext)
            if _os.path.exists(ROOT + '/app/' + _f) and open(ROOT + '/app/' + _f, 'rb').read(3) in (b'\xff\xd8\xff', b'\x89PN'):
                _x.append(_f)
S = S[:_i] + _j.dumps(_PH, ensure_ascii=False) + S[_k:]
rep("/* ---------- routage ---------- */", open(SP + 'fiche.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'fiche.css').read() + "</style>")
open(F, 'w').write(S); print('fiche ok')
S = open(F).read()
# ---- itinéraires en voiture sur le vrai réseau routier (Overture Maps / OpenStreetMap, ODbL) ----
import sys as _sys; _sys.path.insert(0, SRC); from roads_enc import encode as _renc
rep("/* ---------- routage ---------- */", "let ROADS=" + _renc(SP + 'roads.json') + ";\n" + open(SP + 'routes.js').read() + "\n/* ---------- routage ---------- */")
rep("Fond de carte : Natural Earth.</p>", "Fond de carte : Natural Earth. Tracés des trajets en voiture sur la carte : réseau routier OpenStreetMap, extrait d'Overture Maps (version du 16/12/2026), licence ODbL ; les traversées en bateau restent en pointillés.</p>")
open(F, 'w').write(S); print('routes ok')
S = open(F).read()
# ---- Programme : page de carnet, frise du jour, carte aquarelle, outils regroupés ----
import re as _re
_m = _re.search(r'<section class="view" id="v-programme">.*?</section>', S, _re.S)
assert _m and S.count('<section class="view" id="v-programme">') == 1
S = S[:_m.start()] + open(SP + 'prog.html').read().rstrip('\n') + S[_m.end():]
rep("/* ---------- routage ---------- */", open(SP + 'prog.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'prog.css').read() + "</style>")
open(F, 'w').write(S); print('programme ok')
S = open(F).read()
# ---- revue du code : tri par prix, tarifs inconnus en fin de liste ----
rep("s==='prix'?(a,b)=>price(a)-price(b)", "s==='prix'?(a,b)=>(priceOk(b)-priceOk(a))||price(a)-price(b)")
open(F, 'w').write(S); print('revue ok')
S = open(F).read()
# ---- Lieux : ici et maintenant, boussole d'envies, polaroïds, tirage, passeport ----
_m = _re.search(r'<section class="view" id="v-lieux">.*?</section>', S, _re.S)
assert _m and S.count('<section class="view" id="v-lieux">') == 1
S = S[:_m.start()] + open(SP + 'lieux.html').read().rstrip('\n') + S[_m.end():]
rep("/* ---------- routage ---------- */", open(SP + 'lieux.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'lieux.css').read() + "</style>")
open(F, 'w').write(S); print('lieux ok')
S = open(F).read()
# ---- Pratique : carnet de bord (urgences en tuiles, rituel du matin, réflexes, saveurs à cocher, valise) ----
_m = _re.search(r'<section class="view" id="v-plus">.*?</section>', S, _re.S)
assert _m and S.count('<section class="view" id="v-plus">') == 1
_c = _re.search(r'<h3>À propos des données</h3>.*?(<p style="margin:0;font-size:14px" class="mute">.*?</p>)', _m.group(0), _re.S)
assert _c
S = S[:_m.start()] + open(SP + 'pratique.html').read().rstrip('\n').replace('<!--credits-->', _c.group(1)) + S[_m.end():]
rep("/* ---------- routage ---------- */", open(SP + 'pratique.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'pratique.css').read() + "</style>")
open(F, 'w').write(S); print('pratique ok')
S = open(F).read()
# ---- Marie-Galante : programme type de 2 jours ----
rep("/* ---------- routage ---------- */", open(SP + 'mg.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", ".tag.mgt{background:#e6f4f1;color:#0b5d55}\n</style>")
open(F, 'w').write(S); print('marie-galante ok')
S = open(F).read()
# ---- Restaurants : déjeuner 11h–14h ou dîner 19h–22h (début du repas), replacés automatiquement ----
rep("if(k===L.length-1&&(x.p.cat==='resto'||x.p.cat==='soiree')&&t<19*60)g=Math.max(g,19*60);", "if(x.p.cat==='resto')g=Math.max(g,restoAt(t));else if(k===L.length-1&&x.p.cat==='soiree'&&t<19*60)g=Math.max(g,19*60);")
rep("x.p.cat==='resto'&&x.st>=690&&x.st<=840", "x.p.cat==='resto'&&x.st>=660&&x.st<=840")
rep("const savePlan=()=>store.set('plan1',plan);", "const savePlan=()=>{try{restoFixAll()}catch(e){}store.set('plan1',plan)};")
rep("/* ---------- routage ---------- */", open(SP + 'resto.js').read() + "\n/* ---------- routage ---------- */")
open(F, 'w').write(S); print('restos ok')
S = open(F).read()
# ---- logo « Le carnet » en tête de l'Accueil : retiré à la demande de l'utilisateur (20/12/2026) ----
open(F, 'w').write(S); print('logo ok')
S = open(F).read()
# ---- chaque onglet s'ouvre en haut de page (demande de l'utilisateur, 20/12/2026) ----
rep("addEventListener('hashchange',route);",
    "if('scrollRestoration' in history)history.scrollRestoration='manual';\n"
    "addEventListener('hashchange',()=>{route();scrollTo(0,0)});\n"
    "/* toucher l'onglet déjà ouvert ramène aussi en haut */\n"
    "document.querySelectorAll('nav.tabs a').forEach(a=>a.addEventListener('click',()=>{if(a.getAttribute('href')===location.hash||(!location.hash&&a.dataset.v==='accueil'))scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}));")
open(F, 'w').write(S); print('haut de page ok')
S = open(F).read()
# ---- conseils du carnet ajoutés dans des fiches existantes (sélection travelwithtm.com validée le 20/12/2026) ----
rep("function sheetNotes(p){let h='';", "const TIPS={51:'<b>Au pied de la Soufrière :</b> au parking de départ, les Bains Jaunes sont de petits bassins d\\'eau chaude sulfurée, agréables après la randonnée (gratuit). Plus haut sur le flanc du volcan, la Ravine Blanche du Galion offre une petite cascade et un bassin bleu turquoise sur roche blanche, à l\\'eau froide ; accès depuis le même parking, itinéraire [À VÉRIFIER]. Source : blog travelwithtm.com.',28:'<b>Plage voisine :</b> l\\'Anse de Mays, dans le prolongement de l\\'Anse Moustique à Saint-Louis, est une longue plage de sable blanc plus calme, appréciée pour le snorkeling (tortues). C\\'est la plage préférée des auteurs du blog travelwithtm.com à Marie-Galante.',118:'<b>Autre distillerie gratuite :</b> la distillerie Poisson (rhum du Père Labat), à Grand-Bourg, se visite aussi librement et gratuitement, avec un restaurant sur le domaine. Note : 4,2 sur 97 avis Google (cité par Pixidia), un peu en dessous de Bielle (4,4 sur 381). Horaires [À VÉRIFIER].',125:'<b>Crique en chemin :</b> le Trou à Man Louis, petite crique peu fréquentée, est tout près du départ. Depuis le parking de l\\'Anse Laborde, monter le sentier derrière les restaurants puis prendre à droite dans la forêt au croisement (blog travelwithtm.com) ; itinéraire exact [À VÉRIFIER].'};\nfunction sheetNotes(p){let h=TIPS[p.id]?'<div class=\"note\">'+TIPS[p.id]+'</div>':'';")
open(F, 'w').write(S); print('conseils ok')
S = open(F).read()
# ---- programme individualisé : règles validées par l'utilisateur (20/12/2026) ----
rep("function timeline(d,H){if(H===undefined)H=home(baseOf(d));let lunch=0;", "function timeline(d,H){if(H===undefined)H=homeFor(d);let lunch=0;")
rep("x.pause=prefs?.rythme==='intense'?60:90;", "x.pause=KIDS()==='moins6'?120:prefs?.rythme==='intense'?60:90;")
rep("if(prefs.profil==='famille'&&p.cat==='soiree')s-=10;", "if(prefs.profil==='famille'&&p.cat==='soiree'&&prefs.enfants!=='ados')s-=10;if(prefs.profil==='famille'&&prefs.enfants==='ados'&&(p.cat==='nautique'||p.cat==='marin'))s+=5;if(p.note===5)s+=10;")
rep("d.steps.push({id,d:null});d.mod=true;savePlan();renderDay();toast(byId(id).nom+' ajouté au '+dayLabel(d))}", "d.steps.push({id,d:null,lock:true});d.mod=true;savePlan();renderDay();toast(byId(id).nom+' ajouté au '+dayLabel(d))}")
open(F, 'w').write(S); print('programme ok')
S = open(F).read()
# ---- pas de programme avant le profil (demande de l'utilisateur, 20/12/2026) ----
rep("function addTo(id,dayId){", "function addTo(id,dayId){if(!progGate([id]))return;")
rep("if(!plan.rep&&!plan.days.some(d=>d.mod||d.base||d.auto))setNbDays(prefs.nbj||NBDEF(),true),undoMsg='',undoPlan=null,renderDay();",
    "if(!profDone()){if(!plan.days.some(d=>d.mod||d.base||d.steps.some(s=>s.lock||isDone(s.id)))){plan.days.forEach(d=>{d.steps=[];d.auto=false});store.set('plan1',plan)}renderDay()}\n else if(!plan.rep&&!plan.days.some(d=>d.mod||d.base||d.auto))setNbDays(prefs.nbj||NBDEF(),true),undoMsg='',undoPlan=null,renderDay();")
open(F, 'w').write(S); print('sans profil ok')
# ---- notes données par l'utilisateur dans le chat (21/12/2026) ----
# Elles deviennent la note de Marc (étoiles, tri, score) ; une note de 3 à 5 fait entrer le lieu dans les incontournables.
import json as _json
S = open(F).read()
_NU = _json.load(open(SP + 'notes_user.json'))
i = S.index('const P=['); j = S.index('\n', i)
S = S[:j] + "\n/* notes de l'utilisateur (21/12/2026) : remplacent la note du tableau ; 3 à 5 → incontournables de l'Accueil */\nconst NOTEU=" + _json.dumps({int(k): v for k, v in _NU.items()}, separators=(',', ':')) + ";P.forEach(p=>{if(NOTEU[p.id]){p.note=NOTEU[p.id];p.nu=1}});" + S[j:]
rep("plan.days.forEach(d=>d.steps=d.steps.filter(x=>byId(x.id)))}", "plan.days.forEach(d=>d.steps=d.steps.filter(x=>byId(x.id)));P.forEach(p=>{if(NOTEU[p.id]){p.note=NOTEU[p.id];p.nu=1}})}")
rep("const top=ok.filter(p=>!p.nouv&&p.note>=5)", "const top=ok.filter(p=>(!p.nouv&&!p.nu&&p.note>=5)||(p.nu&&p.note>=3))")
rep("Les 5 étoiles de Marc, classées selon ton profil", "Les 5 étoiles de Marc et tes lieux notés 3 ou plus, classés selon ton profil")
rep("mk=!p.nouv&&p.note", "mk=(!p.nouv||p.nu)&&p.note")
rep("${p.nouv?'':stars(p.note)}", "${p.nouv&&!p.nu?'':stars(p.note)}")
rep("p.nouv?'— (ajoutée au tableau)'", "p.nouv&&!p.nu?'— (ajoutée au tableau)'")
open(F, 'w').write(S); print('notes ok')

# ---- « Où dors-tu ? » en 2 étapes (21/12/2026) ----
S = open(F).read()
rep("/* ---------- routage ---------- */", open(SP + 'logis.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'logis.css').read() + "</style>")
rep("les traversées en bateau restent en pointillés.</p>", "les traversées en bateau restent en pointillés. Images des maisons de l'écran « Où dors-tu ? » : créations photoréalistes générées par IA, maisons imaginaires.</p>")
open(F, 'w').write(S); print('logis ok')

# ---- fonds de carte IGN pour toutes les cartes (22/12/2026) ----
S = open(F).read()
rep('el.innerHTML=`<svg viewBox="${vb.join(\' \')}" role="img" aria-label="Carte de la Guadeloupe"><path class="land" d="${coast}"/>', 'el.innerHTML=`<svg viewBox="${vb.join(\' \')}" role="img" class="cfsvg" style="background:${fondBg()}" aria-label="Carte de la Guadeloupe">${fondImg(vb)}')
rep("const w=Math.min(Math.max(v[2]*f,40),FULL[2]*1.3)", "const w=Math.min(Math.max(v[2]*f,FULL[2]*CZMIN),FULL[2]*1.3)")
rep("Fond de carte : Natural Earth.", "Fonds de carte (photo aérienne et aquarelle) : données et photographies © IGN, Licence Ouverte 2.0 : BD ORTHO® (Guadeloupe 2024, catalogue du 21/12/2026), BD TOPO® (12/11/2026), RGE ALTI® (01/10/2026), CARTO VÉGÉTATION DROM (Guadeloupe 2024, catalogue du 18/09/2026) et Registre parcellaire graphique (2024, catalogue du 29/09/2026). Composition et adaptation pour Gwada, carnet de route. Version aquarelle : texture aquarelle générée par IA. Le dégradé de la mer est décoratif et n'indique pas de profondeurs. Fonds de la boussole d'envies (onglet Lieux), versions Aquarelle et Gravure : images générées par IA.")
open(F, 'w').write(S); print('fonds ok')

# ---- « Préparer un nouveau voyage » : réinitialisation (22/12/2026) ----
S = open(F).read()
rep("/* ---------- routage ---------- */", open(SP + 'reset.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'reset.css').read() + "</style>")
# ---- aller vers l'étape 1, retour, ports (22/12/2026) ----
rep("function timeline(d,H){if(H===undefined)H=homeFor(d);", "function timeline(d,H){let He;if(H===undefined){H=homeFor(d);He=H;const se=dayEnds(d);if(se){H=se[0]||H;He=se[1]||He}}else He=H;")
rep("const pv=k?L[k-1].p:H;if(pv){x.leg=leg(pv,x.p);", "const pv=k?L[k-1].p:H;if(pv){x.leg=k?leg(pv,x.p):legPort(pv,x.p);")
rep("if(H&&L.length){back=leg(L[L.length-1].p,H);", "if(He&&L.length){back=legPort(L[L.length-1].p,He,1);")
rep("return {L,end:t,actEnd,visit,road,boat,H,back}}", "return {L,end:t,actEnd,visit,road,boat,H,He,back}}")
# ---- en-tête « carte postale » (22/12/2026) ----
import re as _re
_m=_re.search(r'<header>\n <div class="top">.*?</header>',S,_re.S);assert _m
_btn=_re.search(r'<button class="rainbtn" id="rain" aria-pressed="false">(<svg.*?</svg>)',_m.group(0),_re.S).group(1)
S=S[:_m.start()]+'<header class="hpc">\n <span class="hpcr">Image générée par IA</span>\n <div class="top"><div class="hpct"><span class="hpck">Carnet de route</span><h1>Bienvenue en Gwada !</h1><p id="hmsg">5 îles à découvrir</p><span hidden><span id="nadr"></span><span id="nbjh">15</span></span></div><button class="rainbtn" id="rain" aria-pressed="false" aria-label="Il pleut : lieux à l\'abri en premier" title="Il pleut">'+_btn+'</button></div>\n <div class="madras" aria-hidden="true"></div>\n</header>'+S[_m.end():]
rep("/* ---------- routage ---------- */", open(SP + 'entete.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'entete.css').read() + "</style>")
# ---- « N min de route » affiché : compte aussi la route jusqu'à l'embarcadère (23/12/2026) ; T.road (planning) ne change pas ----
rep("return {L,end:t,actEnd,visit,road,boat,H,He,back}}", "const drive=road+(L[0]&&L[0].leg&&L[0].leg.t==='bateau'&&L[0].leg.road&&!L[0].leg.emb?L[0].leg.road.min+(L[0].leg.road2?L[0].leg.road2.min:0):0)+(back&&back.t==='bateau'&&back.road&&!back.emb?back.road.min+(back.road2?back.road2.min:0):0);\n  return {L,end:t,actEnd,visit,road,drive,boat,H,He,back}}")
rep("<div><b>${dur(T.road)}</b>de route${T.boat?' + bateau':''}</div>", "<div><b>${dur(T.drive)}</b>de route${T.boat?' + bateau':''}</div>")
# ---- timeline : point d'arrivée du soir optionnel (23/12/2026) ----
rep("function timeline(d,H){", "function timeline(d,H,He2){")
rep("}else He=H;let lunch=0;", "}else He=He2!==undefined?He2:H;let lunch=0;")
# ---- logement obligatoire pour les nuits sur une île (23/12/2026) ----
rep("/* ---------- routage ---------- */", open(SP + 'islogis.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'islogis.css').read() + "\n</style>")
# ---- îlets et réserves marines : embarcadères (23/12/2026) ----
rep("/* ---------- routage ---------- */", open(SP + 'ilets.js').read() + "\n/* ---------- routage ---------- */")
rep("t+=x.leg.min;x.leg.t==='bateau'?boat++:road+=x.leg.min}", "t+=x.leg.min;x.leg.t==='bateau'?(boat++,x.leg.emb&&(road+=x.leg.road.min)):road+=x.leg.min}")
rep("back.t==='bateau'?boat++:road+=back.min;", "back.t==='bateau'?(boat++,back.emb&&(road+=back.road.min)):road+=back.min;")
# ---- thème court de la journée (23/12/2026) ----
rep("/* ---------- routage ---------- */", open(SP + 'daytheme.js').read() + "\n/* ---------- routage ---------- */")
# ---- frise des traversées (23/12/2026) ----
rep("</style>", ".leg.pt{flex-wrap:nowrap;align-items:flex-start}.leg.pt>span{flex:1}.leg.pt .fi{margin-top:2px}.leg.pt.arr{background:#eef7f6;background:light-dark(#eef7f6,#14302e);border-radius:0 10px 10px 0;color:var(--ink)}\n</style>")
# ---- moment de la journée (23/12/2026) ----
rep("L.forEach((x,k)=>{x.pause=0;if(k&&!lunch&&t>=750&&!EVE(x.p)){", "L.forEach((x,k)=>{x.pause=0;x.free=0;const mf=momFloor(x.s);if(k&&!lunch&&t>=750&&!EVE(x.p)&&(x.s.mom||x.s.km)!=='midi'){")
rep("{const h=hoursOf(x.p);let g=0;x.wait=0;", "const t0=t;if(mf>t){t=mf;if(t0<750&&t>=810)lunch=1}{const h=hoursOf(x.p);let g=0;x.wait=0;")
rep("if(g>t){x.wait=g-t;t=g}}x.st=t;", "if(x.s.force)g=0;if(g>t)t=g;if(!k&&mf>t0){x.free=mf-t0;x.wait=t-mf}else x.wait=t-t0}x.st=t;")
rep("const d=curDay();d.steps=orderFrom(home(baseOf(d)),d.steps.map(s=>s.id)).map(id=>d.steps.find(s=>s.id===id));", "const d=curDay();d.steps.forEach(s=>{delete s.km});d.steps=momOrder(orderFrom(home(baseOf(d)),d.steps.map(s=>s.id)).map(id=>d.steps.find(s=>s.id===id)),d.start||'08:30',homeFor(d),homeFor(d));")
rep("/* ---------- routage ---------- */", open(SP + 'moment.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'moment.css').read() + "</style>")
# ---- « M'y rendre » vers l'embarcadère quand il est connu (23/12/2026) ----
rep("const dirUrl=p=>'https://www.google.com/maps/dir/?api=1&destination='+(byCoord(p)?", "const dirUrl=p=>'https://www.google.com/maps/dir/?api=1&destination='+(p.dep?p.dep.lat+','+p.dep.lon:byCoord(p)?")
# ---- horaires et jours d'ouverture (23/12/2026) ----
rep("/* ---------- routage ---------- */", open(SP + 'horaires.js').read() + "\n/* ---------- routage ---------- */")
rep("</style>", open(SP + 'horaires.css').read() + "</style>")
rep("const EVE=p=>p.cat==='soiree'||p.cat==='resto'||late(p);", "const EVE=p=>(p.cat==='soiree'&&!dayBar(p))||p.cat==='resto'||late(p);")
rep("{const h=hoursOf(x.p);let g=0;x.wait=0;if(h&&h.o!=null&&t<h.o&&h.o-t<=60)g=h.o;", "{x.dt=hdt;let g=hoArr(x.p,t,hdw,hdt);x.wait=0;")
rep("if(x.p.cat==='resto')g=Math.max(g,restoAt(t));else if(k===L.length-1&&x.p.cat==='soiree'&&t<19*60)", "if(k===L.length-1&&x.p.cat==='soiree'&&!dayBar(x.p)&&t<19*60)")
rep("let [h,m]=(d.start||'08:30').split(':').map(Number),t=h*60+m,visit=0", "const hdt=hoDate(d),hdw=hdt?hdt.getDay():null;let [h,m]=(d.start||'08:30').split(':').map(Number),t=h*60+m,visit=0")
rep("(i=>i&&!/trop tôt/.test(i))(hourIssue(x,dow))", "hourIssue(x,dow)")
rep("const test=ids=>{const tmp={start:d.start,steps:seq(ids)},T=", "const test=ids=>{const tmp={id:d.id,start:d.start,steps:seq(ids)};if(T0iss(tmp,keep))tmp.steps=hoOrder(tmp,Hs,He);const T=")
rep("const seq=ids=>momOrder(orderFrom(H,ids)", "const T0iss=(t,k)=>hoIss(timeline(t,Hs,He),dow).some(x=>!k.includes(x.p.id));const seq=ids=>momOrder(orderFrom(H,ids)")
rep("&&!isPT(p)&&!p.na&&zone(p)===H.z&&isleOk(p.id,d)", "&&!isPT(p)&&!p.na&&!hoShut(p,d)&&zone(p)===H.z&&isleOk(p.id,d)")
rep("const hi=hourIssue(x,dow);if(hi&&!/trop tôt/.test(hi))s+=1000;", "const hi=hourIssue(x,dow);if(hi)s+=1000;")
rep("x.p.cat==='soiree'&&!x.s.mom&&x.st<1080)", "x.p.cat==='soiree'&&!dayBar(x.p)&&!x.s.mom&&x.st<1080)")
# date saisie dans le Programme : même correction qu'ailleurs
rep("$('ddate').addEventListener('change',e=>{plan.date=e.target.value||null;savePlan();renderDay()});", "$('ddate').addEventListener('change',e=>setDate(e.target.value));")
rep("$('dbase').innerHTML=staleBox()+mixBox(d)+", "$('dbase').innerHTML=hoDateBox()+staleBox()+mixBox(d)+")
rep("bindBase(d);bindStale();bindMix(d);", "bindBase(d);bindStale();bindMix(d);{const b=$('hodate');if(b)b.onclick=()=>pedSheet('date')}")
rep("</span></span>`:''}${d.auto?`<span class=\"pgwhy\">", "</span></span>`:''}${hoUnk(p)||(!plan.date&&hoDaysTxt(p))?`<span class=\"pgmeta\"><span class=\"pghu\">${pgi('time')}${hoUnk(p)?(CT[p.id]?.tel?.length?'Horaires non trouvés : appelle avant':'Horaires non trouvés : renseigne-toi avant'):esc(hoDaysTxt(p))}</span></span>`:''}${d.auto?`<span class=\"pgwhy\">")
# ajouts et déplacements à la main
rep("  d.steps.push({id,d:null,lock:true});d.mod=true;savePlan();renderDay();toast(byId(id).nom+' ajouté au '+dayLabel(d))}\n/* un lieu", "  return hoPut({id,d:null,lock:true},d)}\n/* un lieu")
rep("const r=st.splice(k,1)[0];delete r.mom;delete r.km;delete r.force;momClean(d);r.lock=true;o.steps.push(r);o.mod=true;toast('Déplacé vers le '+dayLabel(o))}", "const r={...st[k],lock:true};delete r.mom;delete r.km;delete r.force;hoPut(r,o,d);return}")
rep("if(a==='swap')return pgSwap(d,k);", "if(a==='swap')return pgSwap(d,k);const st0=st.map(s=>({...s}));")
rep("momSwap(st[k+1],st[k]);st[k+1].lock=true}", "momSwap(st[k+1],st[k]);st[k+1].lock=true}if((a==='up'||a==='down')&&hoSwapCheck(d,st0))return;")
rep("const L=P.filter(p=>p.lat&&!inPlan.has(p.id)&&!isDone(p.id)&&!hideReason(p)&&zone(p)===zone(cur))", "const hoOk=p=>{const T=hoT(d,st.map((s,j)=>j===k?{id:p.id,d:null}:s)),x=T.L[k];return !(x&&hourIssue(x,dowOf(d)))},L=P.filter(p=>p.lat&&!inPlan.has(p.id)&&!isDone(p.id)&&!hideReason(p)&&zone(p)===zone(cur)&&hoOk(p))")
rep("pas encore au programme, en commençant par le même thème.", "pas encore au programme et ouverts à ce moment-là selon les horaires trouvés, en commençant par le même thème.")
rep("const OK=plan.days.filter(d=>isleOk(id,d));", "const OK0=plan.days.filter(d=>isleOk(id,d)),OK1=OK0.filter(d=>hoBest({id,d:null},d)),OK=OK1.length?OK1:OK0;")
rep("    d.steps.push({id,d:null,lock:true});d.mod=true;out.push([p,d,0])}", "    {const s={id,d:null,lock:true},r=hoBest(s,d);d.steps=r?r.steps:d.steps.concat([s])}d.mod=true;out.push([p,d,0])}")
rep("  d.steps.push({id:p.id,d:null,lock:true});d.mod=true;return [d,lg]}", "  {const s={id:p.id,d:null,lock:true},r=hoBest(s,d);d.steps=r?r.steps:d.steps.concat([s])}d.mod=true;return [d,lg]}")
# « ouvert maintenant » dans Lieux : jours fériés, coupures et horaires propres au jour
rep("  if(h.o==null||h.c==null)return 0;\n  if(h.d&&!h.d.includes(now.getDay()))return -1;\n  return m>=h.o&&m<h.c?1:-1}", "  if(hoClosed(p,now.getDay(),now))return -1;if(h.o==null||h.c==null)return 0;\n  return hoSlots(p,now.getDay(),now).some(([a,b])=>m>=a&&m<b)?1:-1}")
rep("recherche du 19/12/2026</small>`:''}${h.k!=='l'", "recherche du ${h.sd||'19/12/2026'}</small>`:''}${h.k!=='l'")
# Marie-Galante : programme type ajusté aux jours d'ouverture
rep("if(T.length===2){const we=d=>[0,6].includes(dowOf(d));if(!we(days[0])&&we(days[1]))T=[T[1],T[0]]}", "if(T.length===2){const cl=(t,d)=>t.ids.filter(id=>hoShut(byId(id),d)).length;if(cl(T[1],days[0])+cl(T[0],days[1])<cl(T[0],days[0])+cl(T[1],days[1]))T=[T[1],T[0]]}")
rep("    d.steps=momOrder(d.steps,d.start||'08:30',homeFor(d),homeFor(d));\n    const f=", "    mgOpen(d,all);d.steps=momOrder(d.steps,d.start||'08:30',homeFor(d),homeFor(d));\n    const f=")
rep("w=h&&h.w&&h.w[dowOf(d)],o=w?w[0]:h&&h.o,H=homeFor(d)", "w=f&&hoSlots(f,dowOf(d),hoDate(d)),o=w&&w[0][0]?w[0][0]:null,H=homeFor(d)")
rep("d.auto=true;d.mod=false;d.mgt=T[k].t});", "d.steps=hoOrder(d);d.auto=true;d.mod=false;d.mgt=T[k].t});days.forEach(d=>hoFixDay(d,[],false));")
rep("function mgApply(i){", "/* étape du programme type fermée ce jour-là : remplacée par un lieu ouvert de l'île, sinon retirée */\nfunction mgOpen(d,all){d.steps.slice().forEach(s=>{const p=byId(s.id);if(s.lock||s.mom||isDone(s.id)||!hoShut(p,d))return;const inP=new Set([...all,...plan.days.flatMap(x=>x.steps.map(y=>y.id))]),r=p.cat==='resto';\n  const q=P.filter(x=>x.lat&&zone(x)==='M'&&!inP.has(x.id)&&!x.na&&!isDone(x.id)&&!hideReason(x)&&!hoShut(x,d)&&(r?x.cat==='resto':!EVE(x))).sort((a,b)=>match(b)-tmin(p,b)-match(a)+tmin(p,a))[0];\n  d.steps=q?d.steps.map(y=>y===s?{id:q.id,d:null}:y):d.steps.filter(y=>y!==s)})}\nfunction mgApply(i){")
# ---------- modifications faites par l'utilisateur dans la page de test (24/12/2026) ----------
rep("momSet(d,k,b.dataset.mom)}));c.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a,ev=a==='move'?'change':'click';", "momSet(d,k,b.dataset.mom)}));c.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a,ev='click';")
rep("if(a==='swap')return pgSwap(d,k);const st0=", "if(a==='swap')return pgSwap(d,k);if(a==='dur'){openStep=k;st[k].d=+b.dataset.m}const st0=")
rep("if(a==='move'){if(!b.value)return;const o=plan.days.find(x=>x.id===b.value);if(!isleOk(st[k].id,o)){toast(isleMsg(st[k].id,o));renderDay();return}const r={...st[k],lock:true};delete r.mom;delete r.km;delete r.force;hoPut(r,o,d);return}",
    "if(a==='move'){c.querySelector('details.stm').open=false;pgMove(d,k);return}")

# ---------- photos nettes : taille choisie selon l'écran (24/12/2026) ----------
rep("/* ---------- routage ---------- */", open(SP + 'photos.js').read().replace('/*PXT*/{}', open(SP + 'photos_tailles.json').read().strip()) + "\n/* ---------- routage ---------- */")
rep("(src.match(/img\\/(\\d+)\\.jpg/)", "(src.match(/img\\/(?:[thx]\\/)?(\\d+)\\.jpg/)")

open(F, 'w').write(S); print('reset ok')
