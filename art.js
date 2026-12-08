'use strict';
/* ===== Illustrations : silhouette épaisse, matériel, flèches de mouvement =====
   Les tracés des corps sont dans POSES (app.js, exos.js, programme-adrien.js).
   Ici : les flèches (ARW) et le dessin final. Flèche = [x1,y1, xc,yc, x2,y2] (courbe quadratique, la pointe est en x2,y2). */
const ARW = {
  push:[[94,50,96,42,94,34]],           pexp:[[94,46,97,36,94,24]],
  dips:[[84,46,86,38,84,30]],           pull:[[91,50,93,36,91,22]],
  neg:[[92,18,94,30,92,42]],            rows:[[92,58,95,50,92,42]],
  super:[[96,52,98,44,96,34]],          legs:[[66,14,76,32,66,50]],
  crunch:[[22,52,15,40,22,28]],         bike:[[70,22,82,26,84,38]],
  jump:[[86,44,88,26,86,8]],            lunge:[[82,12,85,24,82,36]],
  step:[[30,52,28,38,34,26]],           burpee:[[88,52,91,36,88,20]],
  mont:[[90,44,95,50,92,58]],           plank:[],
  epress:[[40,4,48,2,60,4]],            erow:[[74,36,80,38,86,36]],
  efac:[[52,40,70,40,84,34]],           ecurl:[[70,38,74,28,68,18]],
  etri:[[70,6,76,14,70,22]],            elat:[[14,16,10,24,14,32]],
  epull:[[26,14,50,6,74,14]],           esquat:[[30,30,28,40,30,50]],
  ewalk:[[26,58,40,60,46,60]],          ehing:[[72,44,84,46,90,40]],
  epal:[[70,36,80,36,88,34]],           eassist:[[90,50,93,36,90,22]],
  erot:[[70,48,80,50,88,48]],
  omil:[[78,40,82,22,78,4]],            tirvert:[[84,22,88,34,84,46]],
  rowpen:[[78,44,86,40,92,32]],         pompel:[[94,50,96,42,94,34]],
  row1:[[80,34,88,32,92,24]],           pullover:[[36,14,40,4,60,2]],
  ecart:[[8,12,6,20,10,28]],            yraise:[[10,14,12,24,20,30]],
  pike:[[60,12,66,22,64,34]],           milsit:[[66,28,68,18,66,8]],
  tirvert1:[[80,22,82,32,78,44]],       curlm:[[70,36,74,26,68,16]],
  bulg:[[78,20,82,32,78,44]]
};
// poses dont le décor est un élastique (orange) ; les autres décors (barre, chaise, banc) restent discrets
const ELA = new Set('epress erow efac ecurl etri elat epull esquat ewalk ehing epal eassist erot omil tirvert rowpen pompel row1 pullover ecart yraise tirvert1 curlm'.split(' '));
const arrow = a => {
  const [x1, y1, cx, cy, x2, y2] = a, g = Math.atan2(y2 - cy, x2 - cx), L = 6.5, f = s => `${(x2 - L * Math.cos(g + s)).toFixed(1)} ${(y2 - L * Math.sin(g + s)).toFixed(1)}`;
  return `<path class="ar" d="M${x1} ${y1}Q${cx} ${cy} ${x2} ${y2}"/><path class="ah" d="M${f(.55)}L${x2} ${y2}L${f(-.55)}"/>`;
};
const svg = p => {
  const P = POSES[p] || POSES.push, [a, b, d, o] = P;
  return `<svg viewBox="0 0 100 62" class="il" role="img" aria-hidden="true"><path class="gr" d="M3 59H97"/>${o ? `<path class="${ELA.has(p) ? 'el' : 'eq'}" d="${o}"/>` : ''}<path class="bd" d="${d}"/><circle class="hd" cx="${a}" cy="${b}" r="6.5"/>${(ARW[p] || []).map(arrow).join('')}</svg>`;
};
