import json,html
e=html.escape
C='https://commons.wikimedia.org/wiki/'
PH={
37:[('File:Plage_de_Grande_Anse_in_Deshaies_(5).jpg','Grande Anse, vue panoramique','Tournasol7, CC BY 4.0'),('File:Plage_de_Grande_Anse_vers_le_sud.JPG','La plage vers le sud et le Gros Morne','LPLT, CC BY-SA 3.0'),('Category:Grande_Anse_(Deshaies)','Toutes les photos de Grande Anse','')],
53:[('File:Anse_de_la_Perle_(Guadeloupe).jpg','Anse de la Perle, Deshaies','')],
22:[('File:GUAD-stfranc-pointe-des-chateaux.jpg','La pointe et ses rochers','Bgabel, CC BY-SA 3.0'),('File:Pointedeschateauxasaintfrancois.jpg','La Pointe des Châteaux, Saint-François',''),('Category:Pointe_des_Châteaux','Toutes les photos','')],
46:[('File:Chutesducarbet.jpg','La première et la deuxième chute','bobyfume'),('File:Guadeloupe_-_bassin_paradise_près_des_chutes_du_Carbet.jpg','Bassin Paradise, près des chutes','Sylvain Joris, CC BY-SA 4.0'),('Category:Chutes_du_Carbet','Toutes les photos','')],
48:[('Category:Chutes_Moreau','Photos des chutes Moreau','')],
51:[('File:Sommet_de_la_Soufrière_2.jpg','Le sommet de la Soufrière','CC BY-SA 2.0'),('File:Soufriere_Guadeloupe_Gouffre_Tarissan.JPG','Le gouffre Tarissan','GFDL / CC BY-SA 3.0'),('File:Guadeloupe_123_-_Massif_de_la_Soufrière_1467m_-_Chemin_des_bains_jaunes.jpg','Le chemin des Bains Jaunes',''),('Category:Soufrière,_Guadeloupe','Toutes les photos','')],
34:[('File:Pain_de_sucre_-_Saintes.jpg','Plage du Pain de Sucre','Blejuez, CC BY-SA 3.0'),('File:Pain_Sucre_Saintes.JPG','Le Pain de Sucre, Terre-de-Haut','Stéphane Batigne'),('Category:Pain_de_Sucre_(Les_Saintes)','Toutes les photos','')],
7:[('File:Terre-de-Haut_-_Fort_Napoleon.jpg','Le bâtiment principal du fort','P. Hughes, CC BY-SA 4.0'),('File:Baie_des_Saintes_depuis_le_Fort_Napoléon_des_Saintes.jpg','La baie des Saintes vue du fort',''),('Category:Fort_Napoléon_des_Saintes','Toutes les photos','')],
45:[('Category:Chameau_(Guadeloupe)','Photos du Chameau','')],
14:[('File:Pointe-à-pitre_ACTe_Memorial.jpg','Le Mémorial sur le site de l\'ancienne usine Darboussier',"Filo gèn', CC BY-SA 4.0"),('File:Mémorial_ACTe.jpg','Façade du Mémorial ACTe','Gregor Julien Straube, CC BY-SA 4.0'),('Category:Mémorial_ACTe','Toutes les photos','')],
31:[('File:Place_marche_Pointe_a_Pitre.jpg','La place du marché','')],
16:[('File:Place_de_la_Victoire_de_Pointe-à-Pitre.JPG','La place de la Victoire',''),('Category:Place_de_la_Victoire_(Pointe-à-Pitre)','Toutes les photos','')],
62:[('File:Ilet_Pigeon,_Parc_National_de_Guadeloupe.jpg','Les îlets Pigeon vus de Petite Malendure',''),('File:Malendure_et_ilets_pigeon_-_Guadeloupe_-_2006.JPG','Malendure et les îlets Pigeon',''),('Category:Îlets_Pigeon','Toutes les photos','')],
43:[('Category:Réserve_naturelle_nationale_des_îles_de_la_Petite-Terre','Photos de la réserve de Petite-Terre','')],
42:[('File:Matin_à_la_plage_de_la_caravelle_-_07_2006.JPG','Matin sur la plage de la Caravelle','Grook Da Oger')],
41:[('File:St_Anne_(_Plage_municipale_).jpg','La plage municipale de Sainte-Anne',''),('File:Plage_Sainte_Anne.JPG','Plage de Sainte-Anne','KoS')],
27:[('File:Ilet_du_Gosier_-_Phare_(2).JPG','Le phare de l\'îlet','Rémi Jouan, CC BY-SA'),('File:Gosier(Ilet).jpg','L\'îlet du Gosier et son phare','CC BY-SA 2.0'),('Category:Îlet_du_Gosier','Toutes les photos','')],
28:[('Category:Saint-Louis_(Guadeloupe)','Photos de Saint-Louis de Marie-Galante (pas encore de photo de l\'Anse Canot)','')],
23:[('File:Anse_à_la_Barque.JPG','Anse à la Barque [à vérifier : il existe deux anses de ce nom]','')],
}
for k in (35,61,63):PH[k]=PH[62]
PH[26]=[];PH[2]=[]
p='/home/user/guadeloupe-app/index.html';s=open(p).read()
js='const PHOTOS='+json.dumps({k:v for k,v in PH.items() if v},ensure_ascii=False)+';\n'
a='/* ---------- fiche ---------- */'
assert a in s;s=s.replace(a,js+a,1)
old='<a class="btn" href="${commons}" target="_blank" rel="noopener">Photos libres de droits</a></div>'
assert old in s
s=s.replace(old,'<a class="btn" href="${commons}" target="_blank" rel="noopener">Chercher d\'autres photos</a></div>\n   ${PHOTOS[p.id]?`<div class="ph"><b>Photos libres de droits (Wikimedia Commons)</b>${PHOTOS[p.id].map(([u,c,cr])=>`<a href="https://commons.wikimedia.org/wiki/${encodeURI(u)}" target="_blank" rel="noopener"><span>${esc(c)}</span><small>${u.startsWith(\'Category\')?\'Galerie\':\'Photo\'}${cr?\' · \'+esc(cr):\' · auteur et licence sur la page\'}</small></a>`).join(\'\')}<small class="mute">Les photos s\'ouvrent sur Commons : l\'application ne peut pas afficher d\'images venant d\'autres sites.</small></div>`:\'\'}',1)
s=s.replace('.toast{position:fixed','.ph{display:grid;gap:6px;background:var(--sea2);border-radius:12px;padding:10px 12px}.ph a{display:grid;text-decoration:none;padding:6px 0;border-top:1px solid var(--line)}.ph a span{font-weight:600;text-decoration:underline}.ph small{font-size:13px;color:var(--mute)}\n.toast{position:fixed',1)
open(p,'w').write(s)
# spec section 6
q='/home/user/guadeloupe-spec/index.html';t=open(q).read()
P={x['id']:x for x in json.load(open('/tmp/claude-0/s/121878052145/scratchpad/data/places.json'))}
rows=''
for k,v in PH.items():
  if not v or k in(35,61,63):continue
  for u,c,cr in v:
    rows+=f"<tr><td>{e(P[k]['nom'])}</td><td><a href=\"{e(C+u)}\" target=\"_blank\" rel=\"noopener\">{e(u.replace('_',' '))}</a></td><td>{e(c)}</td><td>« {e(c)} – {e(P[k]['nom'])}, Guadeloupe »</td><td>{e(cr) or 'À relever sur la page'}</td></tr>"
i=t.index('<h3>Sélection à constituer (12 lieux prioritaires)</h3>');j=t.index('</table></div>',i)+len('</table></div>')
t=t[:i]+f'''<h3>Photos trouvées sur Wikimedia Commons (19/12/2026)</h3>
<p>Wikimedia Commons n'accepte que des fichiers sous licence libre. Les auteurs et licences indiqués viennent des résultats de recherche. Quand ils ne sont pas connus, il faut les relever sur la page du fichier avant de publier. <span class="tag v">Vérifié</span> : le fichier existe. <span class="tag nv">Non vérifié</span> : le cadrage et la qualité.</p>
<div class="tw"><table><thead><tr><th>Lieu</th><th>Fichier ou galerie</th><th>Légende</th><th>Texte alternatif (alt)</th><th>Crédit</th></tr></thead><tbody>{rows}</tbody></table></div>
<p>Pas encore de photo trouvée pour l'Anse Canot (Marie-Galante), la plage de Pompierre ni les restaurants : utiliser le bouton « Chercher d'autres photos » de chaque fiche.</p>'''+t[j:]
b='<div class="box"><b>Pourquoi le prototype n\'affiche pas de photos.</b>'
t=t.replace(b,'<div class="box"><b>Pourquoi le prototype n\'affiche pas les photos directement.</b>',1)
open(q,'w').write(t)
print('ok')
