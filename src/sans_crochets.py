"""Retire les mentions entre crochets « [À VÉRIFIER] » de tous les textes de l'application (demande de l'utilisateur, 23/12/2026).
Dernière étape de la construction. Là où la phrase en a besoin, le sens est gardé en mots simples."""
import re, sys
F = sys.argv[1]; s = open(F).read(); T = r'\[À VÉRIFIER\]'
s = s.replace("tracés indicatifs, horaires et durées [À VÉRIFIER]", "tracés, horaires et durées indicatifs")
s = s.replace("Horaires [À VÉRIFIER] avant", "Horaires à vérifier avant")
a = "sourcée dans chaque fiche."; assert s.count(a) == 1
s = s.replace(a, a + " Les horaires, tarifs et traversées restent des indications : confirme-les avant de partir.")
s = s.replace("[À VÉRIFIER] avant de partir", "À vérifier avant de partir")
s = s.replace("Lien non vérifié [À VÉRIFIER]", "Lien non vérifié").replace("[position À VÉRIFIER]", "(position approximative)")
s = s.replace("[à vérifier : il existe deux anses de ce nom]", "(il existe deux anses de ce nom)")
s = re.sub(r' \[À VÉRIFIER à la réservation\]', ', à confirmer à la réservation', s)
s = re.sub(r' \[[ÀàV]\s?(?:VÉRIFIER|vérifier) sur place\]', ', à confirmer sur place', s)
# phrases qui n'ont plus de sens sans la mention
s = s.replace("Compagnies et horaires [À VÉRIFIER] la veille", "Compagnies et horaires à vérifier la veille")
s = re.sub(r'(Horaires|Tarif|Durée|[Ii]tinéraire|itinéraire exact|Programme exact|Distance et durée de marche|ponton exact|point exact au bout de l\\?\'allée|emplacement exact dans la (?:section|commune)) ' + T, r'\1 à vérifier', s)
s = re.sub(r' ?\[[Àà] (?:VÉRIFIER|vérifier)\]', '', s)
left = re.findall(r'\[[^\[\]]{0,60}(?:VÉRIFIER|vérifier)[^\[\]]{0,60}\]', s)
assert not left, left
open(F, 'w').write(s); print('sans crochets ok')
