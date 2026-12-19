F='feat.js';S=open(F).read()
a="  else if(c==='plage'||(c==='insolite'"
assert S.count(a)==1
S=S.replace(a,"  else if((c==='plage'&&id!==44)||(c==='insolite'")
b="  else if(c==='rando'){"
assert S.count(b)==1
S=S.replace(b,"  else if(c==='rando'||id===44){")
open(F,'w').write(S)
