import sys,json,html
sys.path.insert(0,'.')
from hours_data import H,WEB,SUG,NOTES_NONE
P={p['id']:p for p in json.load(open('data/places.json'))}
F='/home/user/guadeloupe-spec/index.html';S=open(F).read()
e=html.escape
K={'c':('Concordant','v'),'u':('Source unique','nv'),'d':('Divergent','nv'),'n':('Non trouvé','nv')}
rows=''.join(f"<tr><td>{e(P[i]['nom'])}</td><td>{e(h['t'])}</td><td><span class=\"tag {K[h['k']][1]}\">{K[h['k']][0]}</span></td><td>{e(h['s'])}</td></tr>" for i,h in H.items())
def av(r): return round(sum(x['v'] for x in r)/len(r),1) if r else None
srows=''
for s in sorted(SUG,key=lambda s:-(av(s['r']) or 0)):
    a=av(s['r'])
    det=' · '.join(f"<a href=\"{x['u']}\" target=\"_blank\" rel=\"noopener\">{e(x['s'])}</a> {str(x['v']).replace('.',',')} ({x['n']:,} avis)".replace(',',' ',1) if False else f"<a href=\"{x['u']}\" target=\"_blank\" rel=\"noopener\">{e(x['s'])}</a> {str(x['v']).replace('.',',')} ({x['n']} avis)" for x in s['r']) or e(NOTES_NONE.get(s['id'],''))
    srows+=f"<tr><td><b>{e(s['nom'])}</b><br><small>{e(s['lieu'])}, {e(s['ile'])}</small></td><td>{(str(a).replace('.',',')+' / 5') if a else '—'}</td><td>{det}</td><td>{e(s['h']['t'])}</td><td><code>{s['lat']:.5f},{s['lon']:.5f}</code></td></tr>"
block=f'''<h2 id="s5t">5 ter. Horaires d'ouverture et adresses proposées</h2>
<div class="box"><b>Ajouts du 19/12/2026.</b> Chaque fiche affiche désormais un bloc « Horaires d'ouverture » avec son niveau de fiabilité et sa source. Le planning signale les étapes prévues avant l'ouverture, après la fermeture ou la dernière entrée. Si l'on saisit la date du 1er jour, il signale aussi les jours de fermeture. Les sites naturels sont marqués « accès libre » ; les sorties en bateau renvoient aux horaires du prestataire.</div>
<h3>Horaires trouvés par recherche web</h3>
<p>Aucun horaire n'a été inventé : quand les sources se contredisent, l'application les cite toutes et retient pour les alertes le créneau commun. Tous ces horaires restent <b>[À VÉRIFIER]</b> avant de partir (saison, jours fériés, fermetures exceptionnelles). Pour les autres restaurants, stands et lieux sans horaire trouvé, la fiche l'indique.</p>
<div class="tw"><table><thead><tr><th>Lieu</th><th>Horaires</th><th>Fiabilité</th><th>Source et contact</th></tr></thead><tbody>{rows}</tbody></table></div>
<p><b>Conflits relevés dans la proposition de programme</b> (date d'essai : 1er jour = lundi 4 janvier 2027) : marché de Sainte-Anne (jeudi soir) prévu un vendredi, marché du Gosier (vendredi soir) prévu un dimanche, Plantation Grand Café et Parc des Mamelles atteints avant 9h, Maison du Cacao après la dernière visite de 15h30. Ces alertes dépendent des dates réelles du séjour.</p>
<h3>Adresses bien notées hors tableau : liste à cocher</h3>
<p>Dans l'onglet Lieux, un bandeau « adresses bien notées à valider » ouvre une liste à cocher. Les lieux cochés rejoignent les activités : carte, recherche, programme, favoris et export, avec le badge « Nouveau ». Leur note est la <b>moyenne simple des notes sur 5 trouvées sur Internet</b>, avec le détail par source ; « Avis partagés » s'affiche sous 4/5. Les positions GPS viennent d'Overture Maps. Deux sources seulement donnent un nombre d'avis élevé : les moyennes reposent souvent sur une seule plateforme.</p>
<div class="tw"><table><thead><tr><th>Lieu</th><th>Moyenne web</th><th>Notes trouvées</th><th>Horaires</th><th>GPS</th></tr></thead><tbody>{srows}</tbody></table></div>
<p class="mute" style="font-size:14px">Candidats écartés faute de position fiable ou de note : Gueule Grand Gouffre (aucune note propre au site), Habitation La Grivelière (fermée pour travaux en avril 2024, réouverture non confirmée), plages de Clugny et de l'Anse de la Perle (aucune note sur 5 trouvée). Note web ajoutée à un lieu existant : Le Mabouya dans la Bouteille, 4,4/5 sur Wanderlog (394 avis).</p>

'''
a='<h2 id="s6">6. Photos et direction artistique</h2>'
assert S.count(a)==1;S=S.replace(a,block+a)
old=S[S.index('<div class="box"><b>Pourquoi le prototype n'):]
old=old[:old.index('</div>')+6]
new='''<div class="box"><b>Une image pour chaque activité.</b> Chaque lieu a maintenant une illustration dessinée pour l'application (format 8:3 en en-tête de fiche, vignette carrée dans les listes). Elle varie selon le type de lieu (plage, cascade, volcan, marché, distillerie, fonds marins, soirée…) et passe sous la pluie en mode pluie. Ce sont des illustrations, pas des photographies : un badge « Illustration » le rappelle. Les pages Claude bloquent les images d'autres sites ; les vraies photos libres doivent donc être copiées dans l'application avec leur crédit. Le réseau de cette session ne permet pas encore de télécharger les fichiers Wikimedia Commons listés ci-dessous.</div>'''
S=S.replace(old,new)
S=S.replace('<li>Choisir 2 à 4 photos libres par lieu prioritaire (section 6).</li>','<li>Choisir 2 à 4 photos libres par lieu prioritaire (section 6) pour remplacer les illustrations.</li><li>Faire valider la liste des adresses proposées et confirmer les horaires par téléphone (section 5 ter).</li>')
open(F,'w').write(S);print('ok')
