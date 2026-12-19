import pyarrow.parquet as pq,json,unicodedata,math,re
G='/tmp/claude-0/s/121878052145/scratchpad/geo/'
def n(s):return re.sub(r'[^a-z0-9 ]',' ',unicodedata.normalize('NFKD',s or '').encode('ascii','ignore').decode().lower())
rows=[]
for name in ['places','land','water']:
    for r in pq.read_table(G+f'gp_{name}.parquet').to_pylist():
        b=r['bbox'];nm=(r['names'] or {}).get('primary') or ''
        cat=r.get('basic_category') or ((r.get('class') or '')+'/'+(r.get('subtype') or ''))
        loc=''
        if r.get('addresses'):a=r['addresses'][0];loc=(a.get('freeform') or '')+' '+(a.get('locality') or '')
        rows.append(dict(src=name,nm=nm,n=n(nm),cat=cat,lat=(b['ymin']+b['ymax'])/2,lon=(b['xmin']+b['xmax'])/2,loc=loc.strip(),conf=r.get('confidence'),st=r.get('operating_status'),web=(r.get('websites') or [''])[0],ph=(r.get('phones') or [''])[0]))
json.dump(rows,open(G+'all.json','w'))
P={p['id']:p for p in json.load(open('/tmp/claude-0/s/121878052145/scratchpad/data/places.json'))}
KW={2:['caret'],3:['fond de verre','glass bottom','aquarium'],4:['mangrov'],5:['kayak'],6:['paddle'],7:['napoleon'],8:['cacao'],9:['grand cafe'],10:['bologne'],11:['maison de la foret','traversee'],12:['frebault','pietonne'],13:['saint john perse','st john perse'],14:['memorial acte','memorial'],15:['valombreuse'],16:['victoire'],17:['youyoutte','desirs du palais'],21:['maniocrie','germaine','kassaverie'],22:['pointe des chateaux'],23:['anse a la barque'],24:['mamelles','zoo'],25:['jardin botanique'],27:['ilet du gosier','gosier'],28:['canot'],29:['marche'],31:['saint antoine','marche'],32:['marche'],33:['pompierre'],34:['pain de sucre'],35:['malendure'],36:['laborde'],37:['grande anse'],38:['datcha'],39:['petit havre'],40:['souffleur'],41:['sainte anne'],42:['caravelle'],43:['marina','petite terre'],44:['corossol','bras saint jean'],45:['chameau'],46:['carbet'],47:['bassin bleu'],48:['moreau'],49:['ecrevisse'],50:['lezarde'],51:['savane a mulets','soufriere'],52:['kabana'],53:['chill'],54:['paradise'],55:['touna'],56:['balaou'],57:['fernande'],58:['reflet'],59:['chez coco'],60:['mabouya'],62:['pigeon'],64:['tiki'],65:['karukera','marquisat'],67:['rhumerie'],68:['esclave'],69:['roches gravees']}
def d(a,b,c,e):return 6371*2*math.asin(math.sqrt(math.sin(math.radians(c-a)/2)**2+math.cos(math.radians(a))*math.cos(math.radians(c))*math.sin(math.radians(e-b)/2)**2))
out={}
for i,kws in KW.items():
    p=P[i];c=[r for r in rows if any(k in r['n'] for k in kws)]
    c.sort(key=lambda r:d(p['lat'],p['lon'],r['lat'],r['lon']))
    print(f"\n## {i} {p['nom']} [{p['lieu']}] approx {p['lat']},{p['lon']}")
    for r in c[:6]:print(f"   {d(p['lat'],p['lon'],r['lat'],r['lon']):5.1f}km | {r['nm'][:45]} | {r['cat'][:22]} | {r['lat']:.5f},{r['lon']:.5f} | {r['loc'][:40]} | {r['src']} {r['st'] or ''}")
