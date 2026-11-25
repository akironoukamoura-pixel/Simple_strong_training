/* ===== Muscu simple : exercices, tank programmable, routine, souplesse ===== */
'use strict';
const KEY = 'muscu_v2';
let S = { tank:{ m:'bike', w:10, rr:20, n:6, pre:5 }, saved:[], rt:null, pd:{} };
try { Object.assign(S, JSON.parse(localStorage.getItem('muscu_v1') || '{}'), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
{ const T = S.tank; T.w = T.w ?? T.s ?? 10; T.rr = T.rr ?? T.p ?? 20; T.n = T.n ?? T.r ?? 6; T.pre = T.pre ?? 5; T.m = T.m || 'bike'; S.pd = S.pd || {}; S.saved = S.saved || []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tank:S.tank, saved:S.saved, rt:S.rt, pd:S.pd })); } catch (e) {} };
const $ = s => document.querySelector(s);

const x = (id,n,s,r,rest,t,p,tip,rec) => ({id,n,s,r,rest,t,p,tip,rec});
const E = {
  pompes: x('pompes','Pompes',4,12,60,'r','push','Corps gainé, poitrine au sol, poussée franche.','pompes'),
  pexp:   x('pexp','Pompes explosives',3,6,75,'r','pexp','Pousse fort : les mains décollent du sol.'),
  dips:   x('dips','Dips sur chaise',3,10,60,'r','dips','Descends à 90°, remonte fort.','dips'),
  tract:  x('tract','Tractions',4,5,90,'r','pull','Menton au-dessus de la barre, descente contrôlée.','tractions'),
  neg:    x('neg','Négatives de tractions',3,3,60,'r','neg','Saute en haut, puis descends en 5 secondes : le meilleur moyen de gagner des tractions.'),
  rows:   x('rows','Rows inversés',4,10,60,'r','rows','Sous une table solide, tire la poitrine vers elle.'),
  super:  x('super','Supermans',3,15,45,'r','super','Ventre au sol, lève bras et jambes, serre le dos.'),
  squat:  x('squat','Squats sautés',4,12,60,'r','jump','Descends bas, saute le plus haut possible.','squat'),
  fentes: x('fentes','Fentes',3,12,60,'r','lunge','Genou arrière près du sol, buste droit.'),
  banc:   x('banc','Montées sur banc',3,10,60,'r','step','Monte avec une jambe, pousse dans le talon.'),
  burpee: x('burpee','Burpees',3,10,60,'r','burpee','Pompe, saut, enchaîne sans pause.'),
  jambes: x('jambes','Relevés de jambes',3,15,45,'r','legs','Lombaires plaquées au sol, jambes tendues.'),
  crunch: x('crunch','Crunchs',3,20,30,'r','crunch','Enroule le haut du dos, souffle en montant.'),
  bike:   x('bike','Crunchs vélo',3,30,30,'r','bike','Coude vers genou opposé, sans à-coup.'),
  mont:   x('mont','Mountain climbers',3,30,45,'t','mont','Genoux vers la poitrine, rythme rapide.'),
  gaine:  x('gaine','Gainage (planche)',3,30,45,'t','plank','Corps aligné, ventre serré, respire.','gainage'),
  gaine2: x('gaine2','Gainage (planche)',3,45,45,'t','plank','Corps aligné, ventre serré, respire.','gainage')
};
EEX.forEach(o => E[o.id] = x(o.id,o.n,o.s,o.r,o.rest,o.t||'r',o.p,o.tip));   // exercices élastiques (exos.js)
const unit = e => e.t === 't' ? ' s' : '';
function toast(t) { const el = $('#toast'); el.textContent = t; el.classList.add('show'); setTimeout(() => el.classList.remove('show'), 2000); }
const pad = n => String(n).padStart(2,'0');
const ds = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
let AC;   // un seul contexte audio pour tous les bips
const beep = (f = 880, d = .12) => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); const o = AC.createOscillator(); o.frequency.value = f; o.connect(AC.destination); o.start(); o.stop(AC.currentTime + d); } catch (e) {} };
const buzz = () => { try { navigator.vibrate && navigator.vibrate(200); } catch (e) {} beep(880, .25); };
const fmt = s => `${Math.floor(s / 60)} min ${pad(s % 60)} s`;
const CSS = `.ns{display:flex;align-items:center;gap:8px}.ns button{width:44px;height:44px;border-radius:50%;background:var(--card,#17171b);border:1px solid var(--line,#26262c);color:var(--tx,#fff);font-size:20px}
.ns b{min-width:72px;text-align:center;font-size:20px}.nr{display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-top:1px solid var(--line,#26262c)}
.rt{list-style:none;margin:0;padding:0}.rt li{padding:10px 0;border-top:1px solid var(--line,#26262c);display:block}.rt li:first-child{border-top:0}.rt .ns{margin-top:6px}.rt .ns button{width:40px;height:40px}
.ctl{display:flex;gap:10px;margin-top:12px}.ctl button{flex:1;min-height:60px;border-radius:16px;font-size:22px;background:var(--card,#17171b);border:1px solid var(--line,#26262c);color:var(--tx,#fff)}
.ctl .pp{background:var(--ac,#ff6a1f);border:0;font-size:26px}.ctl .ghost{width:auto;margin-top:0;font-size:16px}`;
document.head.appendChild(Object.assign(document.createElement('style'), { textContent:CSS }));

// Illustrations SVG minimalistes : [x tête, y tête, tracé du corps, décor (barre, banc, chaise...)]
const POSES = {
  push:  [84,30,'M12 52L76 34M76 34V55',''],
  pexp:  [82,22,'M12 46L74 28M74 28L90 32','M58 14V4M55 8L58 4L61 8'],
  dips:  [50,14,'M50 20V40H70L74 56M50 22L38 36','M26 38H42M30 38V58'],
  pull:  [50,9,'M30 12L44 28M70 12L56 28M50 28V46L46 60M50 46L54 60','M16 12H84'],
  neg:   [50,20,'M28 5L44 30M72 5L56 30M50 30V48L46 60M50 48L54 60','M16 5H84M88 20V42M84 38L88 42L92 38'],
  rows:  [18,40,'M26 42L86 52M32 43L40 30','M24 30H54M30 30V58'],
  super: [16,40,'M24 46H72M24 46L6 36M72 46L92 38',''],
  legs:  [10,50,'M16 52H50M50 52V16M16 52L30 56',''],
  crunch:[32,28,'M50 54L36 34M50 54L66 38L80 54M38 36L52 32',''],
  bike:  [28,30,'M44 54L32 36M44 54L58 38L66 46M44 54H88M34 38L48 36',''],
  jump:  [50,10,'M50 16V34M50 20L36 8M50 20L64 8M50 34L40 44L44 50M50 34L60 44L56 50',''],
  lunge: [46,10,'M46 16V34M46 34L66 38V56M46 34L30 50L18 56',''],
  step:  [50,8,'M50 14V32M50 32L66 36L68 40M50 32L44 58','M60 40H94V58'],
  burpee:[64,22,'M30 34L58 26M30 34L36 50L24 56M58 26L66 56',''],
  mont:  [86,26,'M22 46L80 30M80 30V54M22 46L10 56M22 46L50 48L46 56',''],
  plank: [86,30,'M16 50L82 36M82 36V52L92 52','']
};
Object.assign(POSES, EPOSES);
const svg = p => { const [a, b, d, o] = POSES[p]; return `<svg viewBox="0 0 100 62"><path class="g" d="M4 58H96"/>${o ? `<path class="o" d="${o}"/>` : ''}<circle cx="${a}" cy="${b}" r="6"/><path d="${d}"/></svg>`; };

const TANKS = {
  bike:   ['Assault bike',     'Pédale et pousse à fond.'],
  sprint: ['Sprint sur place', 'Genoux hauts, bras puissants.'],
  burpee: ['Burpees',          'Enchaîne sans pause.'],
  corde:  ['Corde à sauter',   'Rythme maximal.'],
  boxe:   ['Shadow boxing',    'Coups rapides et secs.'],
  stairs: ['Escaliers (style Rocky)', 'Monte les marches deux par deux à fond, bras en l\'air en haut, redescends en marchant.']
};
const COMBOS = ['Jab – Direct','Jab – Direct – Crochet','Jab – Jab – Direct – Esquive','Direct – Crochet – Direct','Jab – Direct – Uppercut – Crochet','Jab – Crochet – Esquive – Direct'];
const BRAVO = ['Tu as tout donné, champion !','Voilà comment on forge un mental d\'acier.','Le réservoir est à sec, la fierté est pleine.','Ça, c\'est un vrai round de boxeur.'];

/* ===== Souplesse : routine express (modifie la liste ici) ===== */
// [icône, nom, secondes, consigne]
const STR = [
  ['🤷','Cercles d\'épaules',20,'Grands cercles lents, vers l\'arrière.'],
  ['🚪','Pectoraux (contre un mur)',30,'Avant-bras au mur, tourne doucement le buste.',2],
  ['🧗','Suspension à la barre',30,'Relâche les épaules et laisse le dos s\'étirer.'],
  ['🏃','Fente basse (hanches)',30,'Genou arrière au sol, pousse les hanches vers l\'avant.',2],
  ['🦵','Arrière des cuisses',30,'Jambe tendue devant, dos plat, penche-toi.',2],
  ['🦶','Avant des cuisses',30,'Talon vers la fesse, genoux joints.',2],
  ['🐱','Chat-vache',30,'Dos rond puis creux, au rythme du souffle.'],
  ['🧘','Posture de l\'enfant',30,'Fesses sur les talons, bras loin devant, respire.'],
  ['🙆','Triceps (coude derrière la tête)',30,'Main dans le dos, l\'autre main tire doucement le coude.',2],
  ['🐾','Mollets au mur',30,'Mains au mur, jambe tendue derrière, talon au sol.',2],
  ['🍑','Fessiers (le 4)',30,'Allongé, cheville sur le genou opposé, tire la cuisse vers toi.',2],
  ['🙇','Nuque',20,'Penche l\'oreille vers l\'épaule, main sur la tête, très doucement.',2]
];
let F = null;
const SEL = idx => ({ list:idx.map(i => STR[i]), x:idx.map(i => STRX[i]) });
const PG = {
  warm:{ ic:'🔥', n:'Échauffement', d:'Réveille articulations et muscles avant de t\'entraîner.', kind:'mob', list:MOB, x:MOBX, title:'Échauffement', tip:'Mouvements fluides, monte doucement en intensité.' },
  full:{ ic:'🧘', n:'Étirements complets', d:'Tout le corps, après la séance ou avant de dormir.', kind:'flex', ...SEL([0,1,8,11,2,3,4,10,5,9,6,7]), title:'Étirement', tip:'Respire lentement, sans forcer.' },
  up:  { ic:'💪', n:'Haut du corps', d:'Épaules, pectoraux, bras, nuque : après pompes et tractions.', kind:'flex', ...SEL([0,11,8,1,2]), title:'Étirement', tip:'Respire lentement, sans forcer.' },
  low: { ic:'🦵', n:'Bas du corps', d:'Hanches, cuisses, fessiers, mollets : après squats et fentes.', kind:'flex', ...SEL([3,4,10,5,9]), title:'Étirement', tip:'Respire lentement, sans forcer.' },
  grip:{ ic:'🤜', n:'Poigne d\'acier', d:'Avant-bras et doigts : chaque jour, avec des objets de la maison.', kind:'grip', list:GRIP, x:GRX, title:'Poigne', tip:'Serre fort, respire, garde les épaules basses.' }
};
const dur = p => Math.round(p.list.reduce((s, x) => s + x[2] * (x[4] ? 2 : 1) + (x[4] ? 5 : 0), 0) / 60);
const progCard = k => {
  const p = PG[k], fait = !!(S.pd || {})[ds(new Date()) + k];
  return `<section class="card"><div class="row" style="margin:0"><h3 style="margin:0">${p.ic} ${p.n}</h3><b style="color:var(--ac)">${fait ? '✓ ' : ''}${dur(p)} min</b></div>
    <p class="tip">${p.d}</p>${k === 'grip' ? `<p class="combo" style="font-size:16px">${DEFIS[Math.floor(Date.now() / 864e5) % DEFIS.length]}</p>` : ''}
    <details class="more"><summary>Voir les mouvements</summary>${p.list.map((x, i) => `<p><b style="color:var(--tx)">${x[0]} ${x[1]}</b> · ${x[4] ? '2×' : ''}${x[2]} s<br>${x[3]}<br><small>${p.x[i].why}</small></p>`).join('')}</details>
    <button class="ghost" onclick="startProg('${k}')">${fait ? 'Refaire' : 'Lancer'}</button></section>`;
};
const breathCard = () => `<section class="card"><p class="tip" style="margin-top:0">Un cercle te dit quand inspirer et expirer. Parfait pour récupérer ou s'endormir.</p>
  ${Object.keys(BR).map(k => `<button class="ghost" style="text-align:left;padding:10px 16px;min-height:72px" onclick="startBreath('${k}')">${BR[k].ic} ${BR[k].n} · ${BR[k].min} min<br><small>${BR[k].d}</small></button>`).join('')}</section>`;
function flex() {
  return `<header><h1>Souplesse</h1></header>
    <p class="tip">Choisis un programme et appuie sur Lancer : un chrono te guide, avec pause. Les étirements se font des deux côtés.</p>
    <h3>Avant la séance</h3>${progCard('warm')}
    <h3>Après la séance</h3>${['full','up','low'].map(progCard).join('')}
    <h3>Tous les jours</h3>${progCard('grip')}
    <h3>Calme et récupération</h3>${breathCard()}
    <details class="more card"><summary>🧘 Les règles pour bien s'étirer</summary>${lst(STIP)}</details>`;
}

/* ===== Respiration guidée (cercle animé) ===== */
let Br = null;
function startBreath(k) { Br = { k, el:0, pi:0, ps:0, p:false }; go('breath'); }
function breath() {
  return `<div class="topbar"><small>${BR[Br.k].n}</small><button class="x" onclick="go('flex')">✕</button></div>
    <div class="center"><div class="orb" id="orb"></div><h2 id="bph">Prépare-toi</h2><div class="timer sm" id="bt"></div><p class="tip" id="bl"></p>
    <button class="ghost" id="bpb" onclick="brPause()">⏸ Pause</button></div>`;
}
function brApply() { const [n, d, s] = BR[Br.k].ph[Br.pi], o = $('#orb'); if (!o) return; o.style.transition = `transform ${d}s ease-in-out`; o.style.transform = `scale(${s})`; $('#bph').textContent = n; $('#bt').textContent = d; }
function brTick() {
  const m = BR[Br.k]; Br.ps++; Br.el++;
  if (Br.ps >= m.ph[Br.pi][1]) { Br.pi = (Br.pi + 1) % m.ph.length; Br.ps = 0; brApply(); }
  const left = m.min * 60 - Br.el, bt = $('#bt'), bl = $('#bl');
  if (bt) bt.textContent = m.ph[Br.pi][1] - Br.ps;
  if (bl) bl.textContent = `Reste ${Math.floor(left / 60)}:${pad(left % 60)}`;
  if (left <= 0) { stop(); S.pd = S.pd || {}; S.pd[ds(new Date()) + 'breath'] = 1; save(); toast('😮‍💨 Bien respiré'); go('flex'); }
}
function brStart() { const o = $('#orb'); o.style.transform = 'scale(.55)'; void o.offsetWidth; brApply(); tm = setInterval(brTick, 1000); }
function brPause() { Br.p = !Br.p; Br.p ? stop() : (tm = setInterval(brTick, 1000)); $('#bpb').textContent = Br.p ? '▶ Reprendre' : '⏸ Pause'; }

let XF = 'all', XI = null, fx = -1;
const GR = { all:'Tous', push:'Pousser', pull:'Tirer', legs:'Jambes', core:'Abdos', el:'🎗️ Élastiques' };
const lst = (s, t = 'ul') => `<${t} class="bl">${s.split('|').map(i => `<li>${i}</li>`).join('')}</${t}>`;
function exos() {
  const ks = Object.keys(INFO).filter(k => k !== 'gaine2' && (XF === 'all' || (XF === 'el' ? INFO[k].el : INFO[k].g === XF)));
  return `<header><h1>Exercices</h1><small>${ks.length}</small></header>
    <p class="tip">Touche un exercice : explication, conseils et façons de le rendre plus difficile.</p>
    <div class="chips" style="margin-bottom:12px">${Object.keys(GR).map(k => `<button class="chip ${XF === k ? 'on' : ''}" onclick="XF='${k}';draw()">${GR[k]}</button>`).join('')}</div>
    <section class="card"><ul>${ks.map(k => { const e = E[k]; return `<li onclick="XI='${k}';go('exo')">${svg(e.p)}<b>${e.n}<small>${INFO[k].m}</small></b><span>›</span></li>`; }).join('')}</ul></section>`;
}
function exo() {
  const e = E[XI], I = INFO[XI];
  return `<div class="topbar"><button class="x" onclick="go('exos')">‹</button><small>${I.mat}</small><span style="width:40px"></span></div>
    <div class="fig">${svg(e.p)}</div><h2>${e.n}</h2><p class="tip">💪 ${I.m}</p>
    <section class="card"><h3 style="margin-top:0">Comment faire</h3>${lst(I.how, 'ol')}</section>
    <section class="card"><h3 style="margin-top:0">💡 Conseils</h3>${lst(I.tips)}</section>
    <section class="card tank"><h3 style="margin-top:0">🔥 Pour augmenter la difficulté</h3>${lst(I.up)}</section>
    <section class="card"><h3 style="margin-top:0">🌱 Trop dur ?</h3><p>${I.down}</p></section>
    ${e.t === 't' ? `<button class="big" onclick="exoHold()">▶ Chrono · ${e.r} s</button>` : ''}<button class="ghost" onclick="exoRest()">⏱ Repos de ${e.rest} s</button>
    <p class="tip" style="text-align:center">Programme conseillé : ${e.s} × ${e.r}${unit(e)}</p>`;
}


/* ================= NAVIGATION ================= */
let lastView = '', view = 'exos', tm = null, RUN = null, RTO = false;
const stop = () => clearInterval(tm);
function go(v) { stop(); view = v; draw(); }
function draw() {
  $('#nav').style.display = ['exos','tank','routine','flex'].includes(view) ? 'flex' : 'none';
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  $('#app').innerHTML = ({ exos, exo, tank, routine, run, flex, breath })[view]();
  if (view !== lastView) $('#app').scrollTop = 0; lastView = view;
  if (view === 'run' && !RUN.p) runTick();
  if (view === 'breath') brStart();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));

/* ================= CHRONO UNIQUE (tank, routine, étirements, exercices) =================
   steps : [{ ic, n, sec, tip, kind:'work'|'rest', side, cnt, info }]
   Commandes : ⏮ retour (relance l'étape, ou revient à la précédente) · ⏸ pause · ⏭ suivant · ±10 s · ✕ arrêt */
function runStart(title, steps, back, done) {
  RUN = { title, steps, back, done, k:0, t:steps[0].sec, p:false };
  if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});   // écran allumé
  go('run');
}
function run() {
  const R = RUN, s = R.steps[R.k], nx = R.steps[R.k + 1];
  return `<div class="topbar"><small>${R.title}${s.cnt ? ' · ' + s.cnt : ''}</small><button class="x" onclick="runQuit()">✕</button></div>
    <div class="bar"><i style="width:${R.k / R.steps.length * 100}%"></i></div>
    <div class="center"><div style="font-size:72px">${s.ic}</div><h2>${s.n}</h2>${s.side ? `<p class="combo">${s.side}</p>` : ''}<p class="tip">${s.tip || ''}</p>${s.info || ''}
    <div class="timer" id="t" style="${s.kind === 'rest' ? 'background:#4aa8ff;-webkit-background-clip:text;background-clip:text' : ''}">${R.t}</div>
    <p class="tip">${nx ? 'Ensuite : ' + nx.n : 'Dernière étape !'}</p>
    <div class="ctl"><button onclick="runPrev()">⏮</button><button class="pp" id="pb" onclick="runPause()">${R.p ? '▶' : '⏸'}</button><button onclick="runNext()">⏭</button></div>
    <div class="ctl"><button class="ghost" onclick="runAdd(-10)">−10 s</button><button class="ghost" onclick="runAdd(10)">+10 s</button></div></div>`;
}
function runTick() {
  stop();
  tm = setInterval(() => {
    RUN.t--; const el = $('#t'); if (el) el.textContent = RUN.t;
    if (RUN.t > 0 && RUN.t <= 3) beep(660, .1);
    if (RUN.t <= 0) { buzz(); runNext(); }
  }, 1000);
}
function runNext() { RUN.k++; if (RUN.k >= RUN.steps.length) return runEnd(); RUN.t = RUN.steps[RUN.k].sec; RUN.p = false; draw(); }
function runPrev() {
  const s = RUN.steps[RUN.k];
  if (RUN.t < s.sec - 2 || RUN.k === 0) RUN.t = s.sec; else { RUN.k--; RUN.t = RUN.steps[RUN.k].sec; }
  RUN.p = false; draw();
}
function runPause() { RUN.p = !RUN.p; RUN.p ? stop() : runTick(); const b = $('#pb'); if (b) b.textContent = RUN.p ? '▶' : '⏸'; }
function runAdd(n) { RUN.t = Math.max(1, RUN.t + n); const el = $('#t'); if (el) el.textContent = RUN.t; }
function runQuit() { if (confirm('Arrêter ici ? (tu peux aussi juste mettre pause)')) { stop(); go(RUN.back); } }
function runEnd() { stop(); if (RUN.done) RUN.done(); go(RUN.back); }

const infoHTML = x => x ? `<details class="more"><summary>Comment faire / aller plus loin</summary><p>${x.why}</p>${lst(x.how, 'ol')}<p><b>Aller plus loin :</b></p>${lst(x.up)}</details>` : '';
function stepsFrom(items, gap) {     // items : { ic, n, sec, tip, two, x } → étapes (2 côtés = gauche, change, droit)
  const st = [];
  items.forEach((it, i) => {
    const b = { ic:it.ic, n:it.n, tip:it.tip, info:infoHTML(it.x), cnt:`${i + 1}/${items.length}`, kind:'work' };
    if (it.two) st.push({ ...b, sec:it.sec, side:'◀ Côté GAUCHE' }, { ic:'🔄', n:'Change de côté', sec:5, tip:'Prépare ton côté droit : ' + it.n, kind:'rest', cnt:b.cnt }, { ...b, sec:it.sec, side:'Côté DROIT ▶' });
    else st.push({ ...b, sec:it.sec });
    if (gap && i < items.length - 1) st.push({ ic:'⏳', n:'Transition', sec:gap, tip:'Prochain : ' + items[i + 1].n, kind:'rest', cnt:b.cnt });
  });
  return st;
}
const startProg = k => {              // programmes de la page Souplesse
  const p = PG[k];
  runStart(p.n, stepsFrom(p.list.map((x, i) => ({ ic:x[0], n:x[1], sec:x[2], tip:x[3], two:!!x[4], x:p.x[i] })), 0), 'flex',
    () => { S.pd[ds(new Date()) + k] = 1; save(); toast(p.ic + ' ' + p.n + ' terminé'); });
};
const exoRest = () => { const e = E[XI]; runStart('Repos · ' + e.n, [{ ic:'😮‍💨', n:'Repos', sec:e.rest, tip:'Respire, secoue les muscles.', kind:'rest' }], 'exo'); };
const exoHold = () => { const e = E[XI]; runStart(e.n, [{ ic:'⏱️', n:'Prépare-toi', sec:3, tip:'Place-toi.', kind:'rest' }, { ic:'💪', n:e.n, sec:e.r, tip:e.tip, kind:'work' }], 'exo'); };

/* ================= TANK : programme tes rounds ================= */
const PRE = { sprint:['⚡ Sprint 10/20 ×8', { w:10, rr:20, n:8 }], tabata:['🔥 Tabata 20/10 ×8', { w:20, rr:10, n:8 }], rocky:['🪜 Rocky 30/30 ×6', { w:30, rr:30, n:6 }], round:['🥊 Round 3 min ×3', { w:180, rr:60, n:3 }] };
const TKS = { w:[5,5,300,' s'], rr:[5,0,300,' s'], n:[1,1,20,''], pre:[5,0,30,' s'] };
const ns = (f, label) => `<div class="nr"><span>${label}</span><div class="ns"><button onclick="tk('${f}',-1)">−</button><b>${S.tank[f]}${TKS[f][3]}</b><button onclick="tk('${f}',1)">+</button></div></div>`;
function tk(f, d) { const v = S.tank[f], st = (f === 'w' || f === 'rr') && v >= 60 ? 15 : TKS[f][0]; S.tank[f] = Math.min(TKS[f][2], Math.max(TKS[f][1], v + d * st)); save(); draw(); }
const tkPre = k => { Object.assign(S.tank, PRE[k][1]); save(); draw(); };
const tkAct = m => { S.tank.m = m; save(); draw(); };
function tkSave() { const T = S.tank; S.saved.push({ ...T, name:`${TANKS[T.m][0]} ${T.w}/${T.rr} ×${T.n}` }); save(); toast('💾 Programme enregistré'); draw(); }
const tkLoad = i => { Object.assign(S.tank, S.saved[i]); save(); draw(); };
const tkDel = i => { S.saved.splice(i, 1); save(); draw(); };
function tank() {
  const T = S.tank, tot = T.pre + T.n * T.w + Math.max(0, T.n - 1) * T.rr;
  return `<header><h1>Brûler le réservoir</h1></header>
    <p class="tip">Programme ton effort, ton repos et tes rounds. Tout est mémorisé.</p>
    <h3>Préréglages</h3><div class="chips">${Object.keys(PRE).map(k => `<button class="chip" onclick="tkPre('${k}')">${PRE[k][0]}</button>`).join('')}</div>
    <h3>Activité</h3><div class="chips">${Object.keys(TANKS).map(k => `<button class="chip ${T.m === k ? 'on' : ''}" onclick="tkAct('${k}')">${TANKS[k][0]}</button>`).join('')}</div>
    <section class="card" style="margin-top:14px">${ns('w','⚡ Effort')}${ns('rr','😮‍💨 Repos')}${ns('n','🔁 Rounds')}${ns('pre','⏱️ Préparation')}</section>
    <p class="tip" style="text-align:center">Durée totale ≈ ${fmt(tot)}</p>
    <button class="big" onclick="tankGo()">⚡ Lancer</button>
    <button class="ghost" onclick="tkSave()">💾 Enregistrer ce programme</button>
    ${S.saved.length ? `<h3>Mes programmes</h3><section class="card">${S.saved.map((s, i) => `<div class="nr"><span>${s.name}</span><div class="ns"><button onclick="tkLoad(${i})">▸</button><button onclick="tkDel(${i})">✕</button></div></div>`).join('')}</section>` : ''}`;
}
function tankGo() {
  const T = S.tank, m = TANKS[T.m], st = [];
  if (T.pre) st.push({ ic:'⏱️', n:'Prépare-toi', sec:T.pre, tip:m[0] + ' : le premier round arrive.', kind:'rest' });
  for (let i = 0; i < T.n; i++) {
    st.push({ ic:'⚡', n:m[0], sec:T.w, tip:T.m === 'boxe' ? '🥊 ' + COMBOS[i % COMBOS.length] : m[1], kind:'work', cnt:`Round ${i + 1}/${T.n}` });
    if (T.rr && i < T.n - 1) st.push({ ic:'😮‍💨', n:'Récupère', sec:T.rr, tip:'Respire profondément, secoue les bras.', kind:'rest', cnt:`Prochain : round ${i + 2}/${T.n}` });
  }
  runStart('Réservoir', st, 'tank', () => toast('🏆 ' + BRAVO[Math.floor(Math.random() * BRAVO.length)]));
}

/* ================= ROUTINE AVANT L'ENTRAÎNEMENT (programmable) ================= */
const CARDIO = [
  ['🤸','Jumping jacks',30,'Rythme régulier, bras amples.'],
  ['🪢','Corde à sauter',60,'Petits sauts sur les pointes, poignets souples.'],
  ['🔥','Burpees doux',30,'Rythme tranquille pour monter en température.'],
  ['💥','Squats sautés légers',20,'Petits sauts, réception souple.']
];
const CATS = { 'Mobilité':MOB, 'Cardio':CARDIO, 'Étirements':STR, 'Poigne':GRIP };
const XM = { 'Mobilité':MOBX, 'Étirements':STRX, 'Poigne':GRX };
const mkItem = (g, i) => { const x = CATS[g][i]; return { ic:x[0], n:x[1], sec:x[2], tip:x[3], two:!!x[4], x:XM[g] ? XM[g][i] : null }; };
const TPL = {
  express:['⚡ Express', [['Mobilité',0],['Mobilité',1],['Mobilité',3],['Cardio',0]]],
  boxeur: ['🥊 Boxeur',  [['Mobilité',0],['Mobilité',1],['Mobilité',2],['Mobilité',3],['Cardio',1],['Mobilité',6]]],
  complet:['🔥 Complet', [0,1,2,3,4,5,6].map(i => ['Mobilité', i]).concat([['Cardio',0],['Cardio',1]])]
};
const RT = () => S.rt || (S.rt = { items:TPL.express[1].map(([g, i]) => mkItem(g, i)), gap:5 });
const rtTime = R => R.items.reduce((s, it) => s + it.sec * (it.two ? 2 : 1) + (it.two ? 5 : 0), 0) + R.gap * Math.max(0, R.items.length - 1);
const rtTpl = k => { S.rt = { items:TPL[k][1].map(([g, i]) => mkItem(g, i)), gap:RT().gap }; save(); draw(); };
const rtMv = (i, d) => { const a = RT().items, j = i + d; if (j < 0 || j >= a.length) return; [a[i], a[j]] = [a[j], a[i]]; save(); draw(); };
const rtSec = (i, d) => { const it = RT().items[i]; it.sec = Math.max(5, it.sec + d); save(); draw(); };
const rtDel = i => { RT().items.splice(i, 1); save(); draw(); };
const rtAdd = (g, i) => { RT().items.push(mkItem(g, i)); save(); toast('➕ ' + CATS[g][i][1]); draw(); };
const rtGap = d => { const R = RT(); R.gap = Math.min(30, Math.max(0, R.gap + d * 5)); save(); draw(); };
function routine() {
  const R = RT();
  return `<header><h1>Ma routine</h1></header>
    <p class="tip">Compose ton échauffement : ajoute, retire, réordonne et règle la durée de chaque mouvement.</p>
    <div class="chips">${Object.keys(TPL).map(k => `<button class="chip" onclick="rtTpl('${k}')">${TPL[k][0]}</button>`).join('')}</div>
    <section class="card" style="margin-top:14px">${R.items.length ? `<ul class="rt">${R.items.map((it, i) => `<li><b>${it.ic} ${it.n}</b><small>${it.two ? '2 côtés · ' : ''}${it.sec} s</small>
      <div class="ns"><button onclick="rtMv(${i},-1)">▲</button><button onclick="rtMv(${i},1)">▼</button><button onclick="rtSec(${i},-5)">−</button><button onclick="rtSec(${i},5)">+</button><button onclick="rtDel(${i})">✕</button></div></li>`).join('')}</ul>` : '<p class="tip">Routine vide : ajoute un mouvement ci-dessous.</p>'}</section>
    <details class="more" ${RTO ? 'open' : ''} ontoggle="RTO=this.open"><summary>➕ Ajouter un mouvement</summary>${Object.keys(CATS).map(g => `<h3>${g}</h3><div class="chips">${CATS[g].map((x, i) => `<button class="chip" onclick="rtAdd('${g}',${i})">${x[0]} ${x[1]}</button>`).join('')}</div>`).join('')}</details>
    <section class="card" style="margin-top:14px"><div class="nr" style="border:0"><span>⏳ Pause entre mouvements</span><div class="ns"><button onclick="rtGap(-1)">−</button><b>${R.gap} s</b><button onclick="rtGap(1)">+</button></div></div></section>
    <p class="tip" style="text-align:center">${R.items.length} mouvements · ≈ ${fmt(rtTime(R))}</p>
    <button class="big" onclick="rtGo()">▶ Lancer la routine</button>`;
}
function rtGo() {
  const R = RT(); if (!R.items.length) return toast('Ajoute d\'abord un mouvement');
  runStart('Ma routine', stepsFrom(R.items, R.gap), 'routine', () => toast('🔥 Routine terminée, bon entraînement !'));
}

draw();
