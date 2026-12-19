import os as _os
SRC = _os.path.dirname(_os.path.abspath(__file__))
ROOT = _os.path.dirname(SRC)
import json, sys, re
sys.path.insert(0, SRC)
from hours_data import H, WEB, SUG, NOTES_NONE
F = ROOT + '/app/index.html'
S = open(F).read()
IMG = json.load(open(SRC + '/img.json')) if len(sys.argv) > 1 else {}

def rep(old, new, count=1):
    global S
    n = S.count(old)
    assert n == count, (n, old[:80])
    S = S.replace(old, new)

j = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
feat = open(SRC + '/feat.js').read()
feat = feat.replace('__HOURS__', j(H)).replace('__WEB__', j(WEB)).replace('__SUG__', j(SUG)).replace('__SUGNONE__', j(NOTES_NONE)).replace('__IMG__', j(IMG))

# 1. insert feature block before the fiche section
rep('/* ---------- fiche ---------- */', feat + '\n/* ---------- fiche ---------- */')

# 2. card: illustrated thumbnail + web rating
rep('<div class="ico" style="background:${CATS[p.cat][1]}">${ico(p.cat)}</div>', '<div class="ico" data-th>${thumb(p)}</div>', 2)
rep('<div style="font-size:14px">${stars(p.note)}', '<div style="font-size:14px">${p.nouv?\'<span class="tag nv">Nouveau</span> \':stars(p.note)}${webTag(p)?\' \'+webTag(p):\'\'}')

# 3. fiche hero: real photo if available, else labelled illustration
rep('d.innerHTML=`<div class="hero">${art(p)}', 'd.innerHTML=`<div class="hero">${heroOf(p)}')
rep('function openSheet(id){', '''function heroOf(p){const im=IMG[p.id];return im?`<img class="art" src="${im[0][0]}" alt="${esc(im[0][1])}"><span class="badge">${esc(im[0][2])}</span>`:illus(p)+'<span class="badge">Illustration</span>'}
function openSheet(id){''')
# 4. fiche facts: Marc / web rating + hours block
rep('<div><b>Note de Marc</b>${stars(p.note)||\'—\'}</div>', '<div><b>Note de Marc</b>${p.nouv?\'— (hors tableau)\':stars(p.note)||\'—\'}</div>${webR(p).length?`<div><b>Moyenne web</b>${webTag(p)}<small class="mute" style="display:block">${webR(p).map(x=>`<a href="${x.u}" target="_blank" rel="noopener">${esc(x.s)}</a> ${String(x.v).replace(\'.\',\',\')} (${x.n.toLocaleString(\'fr-FR\')} avis)`).join(\' · \')}</small></div>`:\'\'}')
rep('''   <div class="note" style="border-left-color:#3b6fb6;background:light-dark(#eef4fc,#152a44)"><b>S'il pleut :</b>''', '''   ${hoursBox(p)}
   <div class="note" style="border-left-color:#3b6fb6;background:light-dark(#eef4fc,#152a44)"><b>S'il pleut :</b>''')
rep('function heroOf(p){', '''function hoursBox(p){const h=hoursOf(p),k=HK[h.k];return `<div class="hrs"><b>Horaires d'ouverture</b> <span class="rt rt-${k[1]}">${k[0]}</span><div>${esc(h.t)}</div>${h.s?`<small class="mute">Source : ${esc(h.s)} · recherche du 19/12/2026</small>`:''}${h.k!=='l'?'<small class="mute">[À VÉRIFIER] avant de partir : les horaires changent selon la saison et les jours fériés.</small>':''}</div>`}
function heroOf(p){''')
# Commons link label when real photos present
rep("<small class=\"mute\">Les photos s'ouvrent sur Commons : l'application ne peut pas afficher d'images venant d'autres sites.</small>", "<small class=\"mute\">${IMG[p.id]?'Le bandeau est une image de synthèse calculée pour l\\'application, pas une photographie. Ces liens ouvrent de vraies photos sur Commons.':'Les photos s\\'ouvrent sur Commons. Le bandeau est une illustration dessinée pour l\\'application, pas une photographie.'}</small>")

# 5. planner: trip date + hour warnings
rep('<input type="time" id="dstart" value="08:30">', '<input type="time" id="dstart" value="08:30"><label for="ddate" class="mute" style="font-size:14px">1er jour</label><input type="date" id="ddate" aria-describedby="ddh">')
rep('''  <div id="dsum"></div>''', '''  <p class="mute" id="ddh" style="font-size:13px;margin:-4px 0 10px">Indiquez la date du 1er jour pour vérifier les jours de fermeture.</p>
  <div id="dsum"></div>''')
rep("$('dsub').innerHTML=`<span class=\"tag\">${d.mod?'Votre programme':'Proposition de Marc'}</span>`;", "$('dsub').innerHTML=`<span class=\"tag\">${d.mod?'Votre programme':'Proposition de Marc'}</span>${plan.date?` <span class=\"tag\">${dateOf(d)}</span>`:''}`;$('ddate').value=plan.date||'';const dow=dowOf(d);T.L.forEach(x=>x.hi=hourIssue(x,dow));")
rep("if(T.boat)warn.push(", "T.L.filter(x=>x.hi).forEach(x=>warn.push(`Horaires : ${x.p.nom} · ${x.hi}.`));if(T.boat)warn.push(")
rep('''   <div class="stc" data-k="${k}">''', '''   <div class="hline${x.hi?' bad':''}">${x.hi?'⚠ '+esc(x.hi)+' · ':''}${esc(hoursOf(p).t)}</div>
   <div class="stc" data-k="${k}">''')
rep("$('dstart').addEventListener('change',", "$('ddate').addEventListener('change',e=>{plan.date=e.target.value||null;savePlan();renderDay()});\n$('dstart').addEventListener('change',")
# copied text: date + hour warning
rep("let t=`${dayLabel(d)} · ${isl} · ${hm(T.L[0].st)} → ${hm(T.end)}\\n`;", "const dw=dowOf(d);let t=`${dayLabel(d)}${plan.date?' ('+dateOf(d)+')':''} · ${isl} · ${hm(T.L[0].st)} → ${hm(T.end)}\\n`;")
rep("${x.p.resa>=2?' · à réserver':''}\\n`});", "${x.p.resa>=2?' · à réserver':''}${hourIssue(x,dw)?' · ⚠ '+hourIssue(x,dw):''}\\n`});")

# 6. suggestions bar in Lieux
rep(''' <div class="tools"><input type="search" id="q"''', ''' <div id="sugbar"></div>
 <div class="tools"><input type="search" id="q"''')
# 7. export + init
rep("'Par temps de pluie':RAINTXT[rainOf(p)][0]}", "'Par temps de pluie':RAINTXT[rainOf(p)][0],Horaires:hoursOf(p).t,'Moyenne web':avg(webR(p))||''}")
rep("renderDay();renderList();renderFav();renderQ();renderVal();route();", "renderDay();renderList();renderFav();renderQ();renderVal();sugBar();route();")

# 8. CSS
css = '''
.ico[data-th]{overflow:hidden;background:var(--sea2)}.ico[data-th] svg,.ico[data-th] img{width:100%;height:100%;object-fit:cover;display:block}
.hero img.art{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.hero::after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 45%,rgba(0,0,0,.45))}.hero h2,.hero .x{z-index:1}
.badge{position:absolute;top:10px;left:12px;z-index:1;font-size:12px;background:rgba(0,0,0,.45);color:#fff;padding:3px 8px;border-radius:99px;max-width:70%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.wn{display:inline-flex;align-items:baseline;gap:1px;font-weight:700;color:light-dark(#8a5a00,#ffd36b);background:light-dark(#fff3c4,#3a300c);padding:1px 7px;border-radius:8px}.wn small{font-weight:500;font-size:11px}
.tag.nv{background:var(--hib,#D93A5B);color:#fff;border-color:transparent}
.hrs{border-left:4px solid #0F8F5A;background:light-dark(#eaf7f0,#12301f);padding:10px 12px;border-radius:8px;font-size:14px;display:grid;gap:4px}.hrs small{font-size:12.5px}
.hline{font-size:13px;color:var(--mute);margin:6px 2px 0}.hline.bad{color:light-dark(#a3122f,#ff8fa3);font-weight:600}
.sugl{display:grid;gap:10px}.sugi{display:grid;grid-template-columns:22px 64px minmax(0,1fr);gap:10px;align-items:start;border:1px solid var(--line);border-radius:14px;padding:10px;background:var(--card);cursor:pointer}.sugi input{width:20px;height:20px;margin-top:20px;accent-color:#0F8F5A}.sugi b{display:block}.sugi small{display:block;font-size:13px;color:var(--mute);margin-top:2px}.sugi .sr{display:block;margin:4px 0}.sugi .sr small{display:inline}
.sth{display:block;width:64px;height:64px;border-radius:12px;overflow:hidden}.sth svg,.sth img{width:100%;height:100%;display:block;object-fit:cover}
.sugb{display:grid;grid-template-columns:64px minmax(0,1fr) auto;gap:12px;align-items:center;width:100%;text-align:left;border:1px solid var(--line);border-radius:16px;padding:10px 12px;background:linear-gradient(90deg,light-dark(#fff8e1,#2c2710),var(--card));margin-bottom:12px;font:inherit;color:inherit;cursor:pointer}.sugb b{display:block}.sugb small{color:var(--mute);font-size:13px}.sugb>span:last-child{font-size:26px;color:var(--mute)}
'''
rep('[hidden]{display:none!important}', '[hidden]{display:none!important}' + css)
open(F, 'w').write(S)
print('ok', len(S))
S=open(F).read()
rep("et mode pluie qui propose des activités à l'abri.", "mode pluie qui propose des activités à l'abri, horaires d'ouverture avec alertes dans le planning, illustrations pour chaque lieu et liste d'adresses bien notées à valider, avec la moyenne des notes du web.")
open(F,'w').write(S);print('meta ok')
# ---- contacts (Overture Maps) ----
from contacts import CT
S=open(F).read()
rep("const SUGNONE=", "const CT="+j(CT)+";\nconst SUGNONE=")
rep("function hoursBox(p){", """function contactBox(p){const c=CT[p.id];if(!c)return '';const tl=t=>t.replace(/\\s/g,'');return `<div class="ctc"><b>Contact</b>${c.tel?`<div class="row">${c.tel.map(t=>`<a class="btn" href="tel:${tl(t)}">📞 ${esc(t)}</a>`).join('')}</div>`:''}${c.web?`<a class="btn sea" href="${esc(c.web)}" target="_blank" rel="noopener">${c.k==='b'?'Réserver / prestataire':'Site officiel'}</a>`:''}<small class="mute">${c.n?esc(c.n)+' · ':''}Sources : recherche web du 19/12/2026 et Overture Maps (données ouvertes, décembre 2026). Numéros et site non testés : [À VÉRIFIER].</small></div>`}
function hoursBox(p){""")
rep("   ${hoursBox(p)}\n", "   ${hoursBox(p)}\n   ${contactBox(p)}\n")
rep("Horaires:hoursOf(p).t,", "Horaires:hoursOf(p).t,Téléphone:(CT[p.id]?.tel||[]).join(' / '),'Site officiel':CT[p.id]?.web||'',")
rep(".hline{", ".ctc{display:grid;gap:6px;border:1px solid var(--line);border-radius:10px;padding:10px 12px;font-size:14px}.ctc small{font-size:12.5px}.hline{")
open(F,'w').write(S);print('contacts ok')
