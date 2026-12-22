/* bouton « Télécharger les cartes HD » (22/12/2026) */
{const b=$('hdbtn');if(b)b.onclick=async()=>{const st=$('hdst'),L=[];['photo','aqua'].forEach(k=>{for(let r=0;r<4;r++)for(let c=0;c<4;c++)L.push(`img/fond/hd/${k}_${r}_${c}.webp`)});
  if(!navigator.onLine){st.textContent='Pas de connexion pour le moment : réessaie avec le wifi.';return}
  b.disabled=true;let n=0,ko=0;for(const u of L){try{const r=await fetch(u);if(!r.ok)ko++}catch(e){ko++}n++;st.textContent=`Téléchargement : ${n} / ${L.length}`}
  b.disabled=false;st.textContent=ko?`${L.length-ko} tuiles gardées, ${ko} en échec : réessaie plus tard.`:'Cartes HD disponibles hors connexion (photo aérienne et aquarelle).'}}
