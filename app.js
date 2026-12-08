/* ===== Muscu simple : exercices, tank programmable, routine, souplesse ===== */
'use strict';
const KEY = 'muscu_v2';
let S = { tank:{ m:'bike', w:10, rr:20, n:6, pre:5 }, saved:[], rt:null, pd:{} };
try { Object.assign(S, JSON.parse(localStorage.getItem('muscu_v1') || '{}'), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
{ const T = S.tank; T.w = T.w ?? T.s ?? 10; T.rr = T.rr ?? T.p ?? 20; T.n = T.n ?? T.r ?? 6; T.pre = T.pre ?? 5; T.m = T.m || 'bike'; S.pd = S.pd || {}; S.saved = S.saved || []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tank:S.tank, saved:S.saved, rt:S.rt, pd:S.pd, pa:S.pa })); } catch (e) {} };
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
  return `<div class="topbar"><button class="x" onclick="exoBack()">‹</button><small>${I.mat}</small><span style="width:40px"></span></div>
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
  $('#nav').style.display = ['prog','exos','tank','routine','flex','nutri'].includes(view) ? 'flex' : 'none';
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === view));
  $('#app').innerHTML = ({ prog, psess, pend, nutri, tempo, exos, exo, tank, routine, run, flex, breath })[view]();
  if (view !== lastView) $('#app').scrollTop = (view === 'psess' && (lastView === 'run' || lastView === 'tempo')) ? PSCROLL : 0; lastView = view;
  if (view === 'run' && !RUN.p) runTick();
  if (view === 'tempo') tm = setInterval(tpStep, 1000);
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
    <p class="tip">${s.after || (nx ? 'Ensuite : ' + nx.n : 'Dernière étape !')}</p>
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

/* ================= PROGRAMME ADRIEN + NUTRITION =================
   Données dans programme-adrien.js. Si ce fichier manque, le reste de l'appli fonctionne quand même. */
const PAOK = typeof PROG_ADRIEN !== 'undefined';
let PSCROLL = 0, XBACK = null, PEND = null;
const MOIS = ['janv.','févr.','mars','avr.','mai','juin','juil.','août','sept.','oct.','nov.','déc.'];
const JOURS = ['Dim','Lun','Mar','Mer','Jeu','Ven','Sam'];
const JNOM = ['dimanche','lundi','mardi','mercredi','jeudi','vendredi','samedi'];
const parseD = d => { const [y, m, j] = d.split('-').map(Number); return new Date(y, m - 1, j); };
const dfr = d => { const [, m, j] = d.split('-').map(Number); return j + ' ' + MOIS[m - 1]; };
const dayDiff = (a, b) => Math.round((parseD(b) - parseD(a)) / 864e5);     // b − a, en jours
const todayS = () => ds(new Date());
const fr1 = v => (Math.round(v * 10) / 10).toString().replace('.', ',');
const thou = n => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

const paDefaults = () => {
  const t = PROG_ADRIEN.tempo || {};
  S.pa = Object.assign({ start:null, rest:PROG_ADRIEN.reposDefaut || 90, auto:true, opt:false, log:[], draft:null, weights:[], meals:{}, riceAdj:0, adjDate:null, sb:{}, bk:null, tp:{ up:t.effort ?? 1, pause:t.pause ?? 1, down:t.retour ?? 3 } }, S.pa || {});
};
if (PAOK) {
  paDefaults();
  // ajoute les fiches / dessins du programme à l'onglet Exercices
  Object.entries(PROG_ADRIEN.fiches).forEach(([id, f]) => {
    E[id] = x(id, f.n, f.s || 3, f.r || 12, f.rest || 90, 'r', f.p, f.tip);
    INFO[id] = { g:f.g, el:1, mat:f.mat, m:f.m, how:f.how, tips:f.tips, up:f.up, down:f.down };
  });
  Object.assign(POSES, PROG_ADRIEN.poses);
}
const PA = () => S.pa;
function exoBack() { const b = XBACK || 'exos'; XBACK = null; go(b); }

/* ---------- Semaine du programme : adaptation, semaine allégée ---------- */
function paWeek() { const A = PA(); if (!A.start) return 0; const d = dayDiff(A.start, todayS()); return d < 0 ? 0 : Math.floor(d / 7) + 1; }
const paDeload = w => w > 0 && w % (PROG_ADRIEN.allegeeTous || 7) === 0;
function paSets(base, w = paWeek()) {
  const P = PROG_ADRIEN;
  if (paDeload(w)) return Math.max(1, Math.ceil(base / 2));
  if (w > 0 && w <= (P.adaptSemaines || 2)) return Math.min(base, P.adaptSeries || 2);
  return base;
}
function paBanner(w, short) {
  const P = PROG_ADRIEN;
  if (paDeload(w)) return `<div class="banner">🟡 <b>Semaine ${w} : allégée.</b> Séries divisées par 2 pour récupérer. Ensuite, retour aux séries normales.</div>`;
  if (w > 0 && w <= (P.adaptSemaines || 2)) return `<div class="banner">🌱 <b>Semaine ${w} : adaptation.</b> ${P.adaptSeries || 2} séries par exercice. Apprends les gestes et garde de la marge.</div>`;
  if (short || !w) return '';
  return `<div class="banner">💪 <b>Semaine ${w}.</b> Séries normales. Prochaine semaine allégée : semaine ${Math.floor(w / (P.allegeeTous || 7)) * (P.allegeeTous || 7) + (P.allegeeTous || 7)}.</div>`;
}

/* ---------- Exercices d'une séance ---------- */
const paEx = (k, D) => PROG_ADRIEN.seances[k].ex
  .map((e, i) => ({ ...e, i, base:e.id, id:(D && D.alt[i] && e.alt) ? e.alt : e.id }))
  .filter(e => !e.opt || (D ? D.opt : PA().opt));
const exLabel = e => (e.id !== e.base ? e.altLabel : e.label) || (E[e.id] && E[e.id].n) || e.id;
const repTxt = e => (e.r[0] === e.r[1] ? e.r[0] : e.r[0] + '–' + e.r[1]) + (e.per ? ' par ' + e.per : '');
const paMin = k => Math.round(paEx(k, null).reduce((a, e) => a + paSets(e.s) * (45 + PA().rest), 0) / 60);
const paCard = k => {
  const SS = PROG_ADRIEN.seances[k], l = paEx(k, null);
  return `<h3 style="margin:2px 0">${SS.nom}</h3><small>${l.length} exercices · ≈ ${paMin(k)} min</small>
    <ul>${l.map(e => `<li><b>${exLabel(e)}</b><span>${paSets(e.s)} × ${repTxt(e)}</span></li>`).join('')}</ul>`;
};

/* ---------- Historique : dernière performance et montée d'élastique ---------- */
function paLast(id) {
  const L = PA().log;
  for (let i = L.length - 1; i >= 0; i--) { const e = L[i].ex.find(v => v.id === id); if (e && e.sets.length) return { d:L[i].d, e }; }
  return null;
}
const paLastTxt = l => {
  const bs = [...new Set(l.e.sets.map(s => s.b).filter(Boolean))];
  return `${dfr(l.d)} : ${l.e.sets.map(s => s.r).join(' · ')} reps${bs.length ? ' · élastique ' + bs.join(' / ') : ''}`;
};
function paUp(id, hi) {          // haut de la fourchette atteint sur toutes les séries (dernière séance non allégée)
  const L = PA().log;
  for (let i = L.length - 1; i >= 0; i--) {
    if (L[i].dl) continue;
    const e = L[i].ex.find(v => v.id === id);
    if (e && e.sets.length) return e.sets.length >= (e.p || 2) && e.sets.every(s => s.r >= hi);
  }
  return false;
}

/* ---------- Séance en cours (brouillon sauvegardé : on peut quitter et reprendre) ---------- */
function paFill(D) {
  paEx(D.k, D).forEach(e => {
    const n = paSets(e.s), L = paLast(e.id), cur = D.sets[e.i] && D.sets[e.i].id === e.id ? D.sets[e.i].s : [], arr = [];
    for (let j = 0; j < n; j++) {
      const p = L ? (L.e.sets[j] || L.e.sets[L.e.sets.length - 1]) : null;
      arr.push(cur[j] || { d:false, r:p ? p.r : e.r[0], b:(p && p.b) || PA().sb[e.id] || 'moyen' });
    }
    D.sets[e.i] = { id:e.id, s:arr };
  });
}
function paStart(k) {
  const A = PA();
  if (A.draft && A.draft.k !== k && !confirm('Une autre séance est en cours. La remplacer ?')) return;
  if (!A.draft || A.draft.k !== k) A.draft = { k, d:todayS(), alt:{}, opt:A.opt, sets:{} };
  paFill(A.draft); save(); go('psess');
}
const paNextLeft = D => {
  for (const e of paEx(D.k, D)) { const st = D.sets[e.i], j = st.s.findIndex(s => !s.d); if (j >= 0) return `${exLabel(e)} · série ${j + 1}/${st.s.length}`; }
  return '';
};
function paRestGo(next) {
  PSCROLL = $('#app').scrollTop;
  runStart('Repos', [{ ic:'😮‍💨', n:'Repos', sec:PA().rest, kind:'rest', tip:'Respire. Tempo : 2–3 s au retour, 1 s de pause en tension max.',
    after:next ? 'Prochain : ' + next : 'Dernière série faite !' }], 'psess');
}
function paDone(i, j) {
  const D = PA().draft, s = D.sets[i].s[j]; s.d = !s.d; save();
  if (!s.d) return draw();
  const left = paNextLeft(D);
  if (PA().auto && left) return paRestGo(left);
  if (!left) toast('🏁 Dernière série faite : termine la séance');
  draw();
}
const paRestNow = () => paRestGo(paNextLeft(PA().draft));
const paRep = (i, j, d) => { const s = PA().draft.sets[i].s[j]; s.r = Math.max(0, s.r + d); save(); draw(); };
function paBand(i, j, v) {       // l'élastique choisi se propage aux séries suivantes non faites
  const arr = PA().draft.sets[i].s; arr[j].b = v; arr.forEach((s, k) => { if (k > j && !s.d) s.b = v; }); save(); draw();
}
const paAlt = i => { const D = PA().draft; D.alt[i] = !D.alt[i]; paFill(D); save(); draw(); };
const paOpt = () => { const D = PA().draft; D.opt = !D.opt; PA().opt = D.opt; paFill(D); save(); draw(); };
const paAuto = () => { PA().auto = !PA().auto; save(); draw(); };
const paRestAdj = d => { PA().rest = Math.min(300, Math.max(30, PA().rest + d * 15)); save(); draw(); };
const paInfo = id => { XI = id; XBACK = 'psess'; go('exo'); };
function paAbandon() { if (confirm('Abandonner la séance en cours ? Les séries cochées seront perdues.')) { PA().draft = null; save(); go('prog'); } }
function paFinish() {
  const A = PA(), D = A.draft, w = paWeek(), ex = [];
  paEx(D.k, D).forEach(e => {
    const done = D.sets[e.i].s.filter(s => s.d).map(s => ({ r:s.r, b:s.b }));
    if (done.length) ex.push({ id:e.id, n:exLabel(e), p:D.sets[e.i].s.length, hi:e.r[1], sets:done });
  });
  if (!ex.length) { if (confirm('Aucune série cochée. Quitter sans enregistrer ?')) { A.draft = null; save(); go('prog'); } return; }
  A.log.push({ d:D.d, k:D.k, w, dl:paDeload(w), ex });
  if (A.log.length > 400) A.log.shift();
  PEND = { k:D.k, n:ex.reduce((a, v) => a + v.sets.length, 0),
    ups:paDeload(w) ? [] : ex.filter(v => v.sets.length >= v.p && v.sets.every(s => s.r >= v.hi)).map(v => v.n) };
  A.draft = null; save(); go('pend');
}

/* ---------- Écrans : séance, fin, accueil du programme ---------- */
function psess() {
  const A = PA(), D = A.draft, P = PROG_ADRIEN;
  if (!D) return `<p class="tip">Aucune séance en cours.</p><button class="big" onclick="go('prog')">Retour</button>`;
  const w = paWeek(), SS = P.seances[D.k], list = paEx(D.k, D);
  const tot = list.reduce((a, e) => a + D.sets[e.i].s.length, 0), fait = list.reduce((a, e) => a + D.sets[e.i].s.filter(s => s.d).length, 0);
  const cards = list.map(e => {
    const st = D.sets[e.i], L = paLast(e.id), up = paUp(e.id, e.r[1]);
    return `<section class="card"><div class="row" style="margin:0"><b style="color:var(--tx);font-size:18px">${exLabel(e)}</b><span style="display:flex;gap:8px"><button class="x" onclick="tempoGo(${e.i})" aria-label="Tempo guidé">🎵</button><button class="x" onclick="paInfo('${e.id}')" aria-label="Fiche de l'exercice">ℹ</button></span></div>
      <small>${st.s.length} × ${repTxt(e)}</small>
      ${L ? `<p class="tip" style="margin:4px 0">Dernière fois · ${paLastTxt(L)}</p>` : `<p class="tip" style="margin:4px 0">Première fois : élastique de départ « ${A.sb[e.id] || 'moyen'} » (réglable dans Programme). Garde 1–2 reps de marge.</p>`}
      ${up ? `<p class="up">⬆️ Passe à l'élastique supérieur (ou double-le / raccourcis la prise)</p>` : ''}
      ${e.alt ? `<button class="chip" style="margin:4px 0" onclick="paAlt(${e.i})">↔ ${D.alt[e.i] ? 'Revenir à : ' + e.label : 'Variante : ' + e.altLabel}</button>` : ''}
      ${st.s.map((s, j) => `<div class="srow ${s.d ? 'ok' : ''}"><button class="ck ${s.d ? 'on' : ''}" onclick="paDone(${e.i},${j})">${s.d ? '✓' : ''}</button><span class="sn">S${j + 1}</span>
        <div class="ns"><button onclick="paRep(${e.i},${j},-1)">−</button><b>${s.r}</b><button onclick="paRep(${e.i},${j},1)">+</button></div>
        <select onchange="paBand(${e.i},${j},this.value)">${P.bandes.map(b => `<option ${b === s.b ? 'selected' : ''}>${b}</option>`).join('')}</select></div>`).join('')}
    </section>`;
  }).join('');
  return `<div class="topbar"><button class="x" onclick="go('prog')">‹</button><small>${SS.nom}</small><span style="width:40px"></span></div>
    <div class="bar"><i style="width:${tot ? fait / tot * 100 : 0}%"></i></div><small>${fait}/${tot} séries validées</small>
    ${paBanner(w, true)}
    <section class="card" style="margin-top:10px"><div class="nr" style="border:0"><span>⏱️ Repos entre séries</span><div class="ns"><button onclick="paRestAdj(-1)">−</button><b>${A.rest} s</b><button onclick="paRestAdj(1)">+</button></div></div>
      <div class="nr"><span>Chrono auto après chaque série</span><button class="sw ${A.auto ? 'on' : ''}" onclick="paAuto()"></button></div>
      ${SS.ex.some(e => e.opt) ? `<div class="nr"><span>Ajouter l'exercice optionnel</span><button class="sw ${D.opt ? 'on' : ''}" onclick="paOpt()"></button></div>` : ''}</section>
    <details class="more"><summary>📏 Règles de la séance</summary>${lst(P.regles.join('|'))}</details>
    ${cards}
    <button class="ghost" onclick="paRestNow()">⏱ Lancer le repos maintenant</button>
    <button class="big" onclick="paFinish()">✅ Terminer et enregistrer</button>
    <button class="ghost" onclick="go('prog')">Mettre en pause (je reprendrai plus tard)</button>
    <button class="ghost" onclick="paAbandon()">Abandonner la séance</button>`;
}
function pend() {
  const P = PROG_ADRIEN, e = PEND || { k:'', n:0, ups:[] };
  return `<div class="center"><div style="font-size:84px">🏆</div><h2>Séance enregistrée</h2><p class="tip">${(P.seances[e.k] || {}).nom || ''}<br>${e.n} série(s) validée(s)</p>
    ${e.ups.length ? `<section class="card tank" style="text-align:left"><b>⬆️ À monter la prochaine fois</b><ul class="bl">${e.ups.map(n => `<li>${n} : élastique supérieur (ou double-le / raccourcis la prise)</li>`).join('')}</ul></section>`
      : `<p class="tip">Vise le haut de la fourchette sur toutes les séries pour monter d'élastique.</p>`}
    <button class="big" onclick="go('prog')">Retour au programme</button></div>`;
}
function paWeekStrip(mark = true) {
  const P = PROG_ADRIEN, A = PA(), mon = new Date(), td = todayS();
  mon.setDate(mon.getDate() - ((mon.getDay() + 6) % 7));
  return `<div class="wk">${[0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = new Date(mon); d.setDate(mon.getDate() + i);
    const key = ds(d), dw = d.getDay(), t = P.semaine[dw];
    return `<div class="wd ${key === td ? 'td' : ''}"><small>${JOURS[dw]}</small><b>${t === 'Course' ? '🏃' : t === 'Repos' ? '😴' : t}</b>${mark && A.log.some(l => l.d === key) ? '<i>✓</i>' : ''}</div>`;
  }).join('')}</div>`;
}
const paActivate = () => { PA().start = todayS(); save(); toast('📋 Programme activé'); draw(); };
const paSetStart = v => { if (v) { PA().start = v; save(); draw(); } };
const paStop = () => { if (confirm('Arrêter le programme ? Ton historique est conservé.')) { PA().start = null; save(); draw(); } };
const paTogOpt = () => { PA().opt = !PA().opt; save(); draw(); };
function prog() {
  if (!PAOK) return `<header><h1>Programme</h1></header><p class="tip">Le fichier programme-adrien.js est introuvable : ajoute-le dans le dépôt, à côté de app.js.</p>`;
  const P = PROG_ADRIEN, A = PA(), pr = P.profil, td = todayS(), w = paWeek(), dow = new Date().getDay(), type = P.semaine[dow];
  let h = `<header><h1>Programme</h1></header>
    <section class="card"><h3 style="margin:0 0 6px">${P.titre}</h3>
    <p class="tip" style="margin:0">👤 <b style="color:var(--tx)">${pr.prenom}</b> · ${pr.age} ans · ${pr.taille} · ${pr.poids}<br>🎯 ${pr.objectif}<br>🎗️ Matériel : ${pr.materiel}<br>🏃 ${pr.activites}</p></section>`;
  if (!A.start) {
    return h + `<p class="tip">Active le programme : l'accueil te proposera la séance du jour, et les séries s'adapteront aux semaines (adaptation, semaine allégée).</p>
      <button class="big" onclick="paActivate()">Activer le programme (début aujourd'hui)</button>
      <h3>Semaine type</h3>${paWeekStrip(false)}
      ${['A', 'B', 'C'].map(k => `<details class="more card"><summary>${P.seances[k].nom}</summary>${paCard(k)}</details>`).join('')}
      <p class="tip">📌 ${P.note}</p>${paExtras()}`;
  }
  h += dayDiff(A.start, td) < 0 ? `<div class="banner">⏳ Le programme commence le ${dfr(A.start)}.</div>` : paBanner(w);
  h += paWeekStrip() + bkNag();
  if (A.draft) h += `<section class="card tank"><small>Séance en cours · commencée le ${dfr(A.draft.d)}</small><h3 style="margin:2px 0 6px">${(P.seances[A.draft.k] || {}).nom || A.draft.k}</h3>
    <button class="big" onclick="paStart('${A.draft.k}')">▶ Reprendre la séance</button><button class="ghost" onclick="paAbandon()">Abandonner cette séance</button></section>`;
  const fait = A.log.some(l => l.d === td);
  if (type === 'Course') h += `<section class="card"><small>Aujourd'hui · ${JNOM[dow]}</small><h2>🏃 Jour de course</h2><p>${P.courseKm} km tranquilles. Pas de séance de muscu aujourd'hui.</p></section>`;
  else if (type === 'Repos') h += `<section class="card"><small>Aujourd'hui · ${JNOM[dow]}</small><h2>😴 Jour de repos</h2><p>Pas de séance. Mange bien, hydrate-toi et dors 7 h 30 ou plus.</p></section>`;
  else if (P.seances[type]) h += `<section class="card"><small>${fait ? '✓ Séance du jour faite' : 'Séance du jour'} · ${JNOM[dow]}</small>${paCard(type)}
    <button class="big" onclick="paStart('${type}')">${fait ? 'Refaire la séance' : 'Commencer la séance'}</button></section>`;
  h += `<p class="tip">📌 ${P.note}</p>
    <details class="more"><summary>Faire une autre séance</summary><div class="chips" style="margin-top:8px">${['A', 'B', 'C'].map(k => `<button class="chip" onclick="paStart('${k}')">${P.seances[k].nom}</button>`).join('')}</div></details>
    <details class="more"><summary>📏 Règles de progression</summary>${lst(P.regles.join('|'))}</details>`;
  const hist = A.log.slice(-10).reverse().map(l => `<details class="more"><summary>${dfr(l.d)} · ${(P.seances[l.k] || {}).nom || l.k}${l.dl ? ' (allégée)' : ''}</summary>
    ${l.ex.map(v => `<p><b style="color:var(--tx)">${v.n}</b><br>${v.sets.map(s => s.r + (s.b ? ' (' + s.b + ')' : '')).join(' · ')}</p>`).join('')}</details>`).join('');
  h += `<details class="more"><summary>📈 Historique (${A.log.length} séance${A.log.length > 1 ? 's' : ''})</summary>${hist || '<p class="tip">Rien pour l\'instant.</p>'}</details>
    ${paExtras()}
    <details class="more"><summary>⚙️ Réglages du programme</summary>
      <div class="nr"><span>Date de début</span><input type="date" value="${A.start}" onchange="paSetStart(this.value)"></div>
      <div class="nr"><span>Exercice optionnel (séance C)</span><button class="sw ${A.opt ? 'on' : ''}" onclick="paTogOpt()"></button></div>
      <button class="ghost" onclick="paStop()">Arrêter le programme</button></details>`;
  return h;
}

/* ---------- Nutrition ---------- */
const nuMeal = i => {
  const A = PA(), td = todayS(), m = (A.meals[td] || [false, false, false]).slice();
  m[i] = !m[i]; A.meals[td] = m;
  Object.keys(A.meals).forEach(k => { if (dayDiff(k, td) > 30) delete A.meals[k]; });   // remise à zéro chaque jour
  save(); if (m.every(Boolean)) toast('✅ Les 3 repas sont faits'); draw();
};
function nuAvg() {
  const A = PA(), N = PROG_ADRIEN.nutrition, td = todayS();
  const win = A.weights.filter(v => { const d = dayDiff(v.d, td); return d >= 0 && d < N.poids.fenetreJours && (!A.adjDate || v.d >= A.adjDate); });
  return win.length ? { avg:win.reduce((a, v) => a + v.kg, 0) / win.length, n:win.length } : null;
}
function nuWeight() {
  const A = PA(), v = parseFloat(String($('#wkg').value || '').replace(',', '.'));
  if (!(v >= 30 && v <= 200)) return toast('Entre un poids valide (en kg)');
  const td = todayS(); A.weights = A.weights.filter(x => x.d !== td).concat({ d:td, kg:Math.round(v * 10) / 10 }).sort((a, b) => a.d < b.d ? -1 : 1).slice(-200);
  save(); toast('⚖️ Poids enregistré'); draw();
}
const nuDelW = d => { const A = PA(); A.weights = A.weights.filter(x => x.d !== d); save(); draw(); };
function nuApply(g) {
  const A = PA(), t = new Date(); t.setDate(t.getDate() + 1);
  A.riceAdj += g; A.adjDate = ds(t);           // la moyenne repart de zéro à partir de demain
  save(); toast('🍚 Riz ajusté : ' + (A.riceAdj > 0 ? '+' : '') + A.riceAdj + ' g par repas'); draw();
}
const nuReset = () => { const A = PA(); A.riceAdj = 0; A.adjDate = null; save(); draw(); };
function nutri() {
  if (!PAOK) return `<header><h1>Nutrition</h1></header><p class="tip">Le fichier programme-adrien.js est introuvable.</p>`;
  const N = PROG_ADRIEN.nutrition, R = N.repas, A = PA(), td = todayS(), dow = new Date().getDay();
  const dim = (N.joursRizReduit || [0]).includes(dow), nb = N.repasParJour || 3;
  const rice = Math.max(0, (dim ? R.riz.cruDim : R.riz.cru) + A.riceAdj);
  const cuit = (g, o) => Math.round(g * o.cuit / o.cru / 5) * 5;
  const kcal = Math.round(R.kcal + (rice - R.riz.cru) * R.riz.kcal100 / 100), prot = Math.round(R.prot + (rice - R.riz.cru) * R.riz.prot100 / 100);
  const meals = A.meals[td] || [], nm = meals.filter(Boolean).length;
  const av = nuAvg(), last = A.weights[A.weights.length - 1], P = N.poids;
  let msg = '', act = 0;
  if (av) {
    if (av.avg > P.haut) { msg = `Retire ${P.pas} g de riz cru par repas`; act = -P.pas; }
    else if (av.avg < P.bas) { msg = `Ajoute ${P.pas} g de riz cru par repas`; act = P.pas; }
    else msg = `✅ Poids dans la cible (${fr1(P.bas)}–${fr1(P.haut)} kg) : ne change rien.`;
  }
  return `<header><h1>Nutrition</h1></header>
    <section class="card"><small>Cible par jour</small><p style="margin:2px 0 0"><b>${N.cible}</b></p></section>
    ${(N.prepJours || []).includes(dow) ? `<div class="banner">🍳 <b>Jour de préparation :</b> cuis tes repas pour les prochains jours.</div>` : ''}
    <section class="card"><div class="row" style="margin:0 0 6px"><h3 style="margin:0">✅ Mes repas du jour</h3><b style="color:var(--ac)">${nm}/${nb}</b></div>
      <ul class="mk">${Array.from({ length:nb }, (_, i) => `<li class="${meals[i] ? 'on' : ''}" onclick="nuMeal(${i})"><i>${meals[i] ? '✓' : ''}</i>Repas ${i + 1}</li>`).join('')}</ul></section>
    <section class="card tank"><small>${dim ? 'Dimanche (repos) : riz allégé' : 'Chaque repas'} · cru → cuit</small>
      <ul><li><b>🥩 ${R.boeuf.n}</b><span>${R.boeuf.cru} g → ≈ ${R.boeuf.cuit} g</span></li>
      <li><b>🍚 ${R.riz.n}${A.riceAdj ? ` <small>(${A.riceAdj > 0 ? '+' : ''}${A.riceAdj} g)</small>` : ''}</b><span>${rice} g → ≈ ${cuit(rice, R.riz)} g</span></li>
      <li><b>🥦 ${R.legumes.n}</b><span>${R.legumes.cru} g → ≈ ${R.legumes.cuit} g</span></li></ul>
      <p class="tip">Par repas : ≈ ${kcal} kcal · ${prot} g de protéines. + ${N.huile.label} par jour.</p>
      <p class="tip" style="margin:0">Total du jour (cru) : bœuf ${nb * R.boeuf.cru} g, riz ${nb * rice} g, légumes ${nb * R.legumes.cru} g, huile 1 c. à soupe → ≈ ${thou(nb * kcal + N.huile.kcal)} kcal · ${nb * prot} g de protéines.</p></section>
    <section class="card"><h3 style="margin:0 0 4px">⚖️ Poids hebdomadaire</h3>
      <p class="tip" style="margin-top:0">Pèse-toi le matin, à jeun. La moyenne porte sur les ${P.fenetreJours} derniers jours. Cible : ${fr1(P.bas)}–${fr1(P.haut)} kg.</p>
      <div class="nr" style="border:0;gap:10px"><input id="wkg" type="text" inputmode="decimal" autocomplete="off" placeholder="ex : 75,2"><button class="chip on" onclick="nuWeight()">Enregistrer</button></div>
      ${av ? `<p style="margin:8px 0 4px"><b>Moyenne : ${fr1(av.avg)} kg</b> <small>(${av.n} pesée${av.n > 1 ? 's' : ''})</small></p><p class="${act ? 'up' : 'tip'}" style="margin:0">${msg}</p>
        ${act ? `<button class="ghost" onclick="nuApply(${act})">Appliquer ${act > 0 ? '+' : '−'}${P.pas} g de riz par repas</button>` : ''}`
        : `<p class="tip" style="margin:8px 0 0">${last ? `Dernière pesée : ${fr1(last.kg)} kg (${dfr(last.d)}). Pèse-toi pour calculer la moyenne.` : 'Aucune pesée pour l\'instant.'}</p>`}
      ${A.riceAdj ? `<div class="nr"><span>Ajustement du riz : ${A.riceAdj > 0 ? '+' : ''}${A.riceAdj} g / repas</span><button class="chip" onclick="nuReset()">Remettre à zéro</button></div>` : ''}
      ${A.weights.length > 1 ? chart(A.weights.slice(-12).map(v => ({ x:v.d, y:v.kg })), { band:[P.bas, P.haut] }) + `<p class="tip" style="margin:0 0 6px">Zone colorée : ta cible ${fr1(P.bas)}–${fr1(P.haut)} kg.</p>` : ''}
      ${A.weights.slice(-5).reverse().map(v => `<div class="nr"><span>${dfr(v.d)}</span><span>${fr1(v.kg)} kg <button class="x" style="width:32px;height:32px;margin-left:8px" onclick="nuDelW('${v.d}')">✕</button></span></div>`).join('')}</section>
    <details class="more"><summary>🛒 Courses de la semaine</summary>
      <ul class="bl"><li>Bœuf : ${N.courses.boeuf}</li><li>Riz : ${N.courses.riz}</li><li>Légumes : ${N.courses.legumes}</li><li>Huile d'olive : ${N.courses.huile}</li></ul><p class="tip">${N.coursesNote || ''}</p></details>
    <section class="card"><h3 style="margin:0 0 4px">💡 Conseils</h3>${lst(N.tips.join('|'))}</section>`;
}

/* ---------- Améliorations : élastique de départ, tempo, courbes, sauvegarde ---------- */
const OPN = {};      // état ouvert / fermé des sections repliables
const det = (k, title, body) => `<details class="more" ${OPN[k] ? 'open' : ''} ontoggle="OPN['${k}']=this.open"><summary>${title}</summary>${body}</details>`;
const normTank = () => { const T = S.tank || (S.tank = {}); T.w = T.w ?? T.s ?? 10; T.rr = T.rr ?? T.p ?? 20; T.n = T.n ?? T.r ?? 6; T.pre = T.pre ?? 5; T.m = T.m || 'bike'; S.pd = S.pd || {}; S.saved = S.saved || []; };
const paLabelOf = id => { for (const s of Object.values(PROG_ADRIEN.seances)) for (const e of s.ex) { if (e.id === id) return e.label; if (e.alt === id) return e.altLabel; } return id; };
const paName = id => (E[id] && E[id].n) || paLabelOf(id);

/* 5) Élastique de départ par exercice */
function paIds() {
  const seen = [];
  Object.values(PROG_ADRIEN.seances).forEach(s => s.ex.forEach(e => [e.id, e.alt].filter(Boolean).forEach(id => { if (!seen.includes(id)) seen.push(id); })));
  return seen;
}
const bandOpts = cur => PROG_ADRIEN.bandes.map(b => `<option ${b === cur ? 'selected' : ''}>${b}</option>`).join('');
const paSB = (id, v) => { PA().sb[id] = v; save(); };
function paSBAll(v) { if (!v) return; paIds().forEach(id => { PA().sb[id] = v; }); save(); toast('🎗️ Tous les exercices : ' + v); draw(); }
const sbCard = () => det('sb', '🎗️ Mes élastiques de départ',
  `<p class="tip">Choisis l'élastique avec lequel tu commences chaque exercice. Il est proposé à la première séance, puis l'appli reprend ton dernier élastique.</p>
   <div class="nr"><span>Tout régler sur</span><select onchange="paSBAll(this.value)"><option value="">—</option>${PROG_ADRIEN.bandes.map(b => `<option>${b}</option>`).join('')}</select></div>
   ${paIds().map(id => `<div class="nr"><span>${paLabelOf(id)}</span><select onchange="paSB('${id}',this.value)">${bandOpts(PA().sb[id] || 'moyen')}</select></div>`).join('')}`);

/* 4) Tempo guidé : effort → pause → retour lent, avec un bip à chaque phase */
let TP = null;
const TPH = () => { const t = PA().tp; return [
  { n:'Effort', ic:'💥', s:Math.max(1, t.up), f:880, tip:'Pousse ou tire fort, de façon contrôlée.' },
  { n:'Pause', ic:'⏸', s:Math.max(0, t.pause), f:660, tip:'Garde la tension maximale.' },
  { n:'Retour lent', ic:'⬅️', s:Math.max(1, t.down), f:440, tip:"Reviens doucement, sans relâcher l'élastique." }]; };
function tempoGo(i) {
  const st = PA().draft.sets[i], j0 = st.s.findIndex(s => !s.d), j = j0 < 0 ? st.s.length - 1 : j0;
  TP = { i, j, reps:Math.max(1, st.s[j].r), rep:1, ph:0, t:TPH()[0].s, pre:3, p:false };
  PSCROLL = $('#app').scrollTop; go('tempo');
}
function tempo() {
  const T = TP, D = PA().draft, e = paEx(D.k, D).find(v => v.i === T.i), ph = TPH()[T.ph];
  return `<div class="topbar"><small>Tempo · ${e ? exLabel(e) : ''}</small><button class="x" onclick="tpQuit()">✕</button></div>
    <div class="bar"><i style="width:${(T.rep - 1) / T.reps * 100}%"></i></div>
    <div class="center"><small>Répétition</small><h1 style="font-size:64px">${T.rep}/${T.reps}</h1>
    ${T.pre ? `<h2>Prépare-toi</h2><p class="tip">Place-toi, tension sur l'élastique.</p>` : `<h2>${ph.ic} ${ph.n}</h2><p class="tip">${ph.tip}</p>`}
    <div class="timer" id="t">${T.pre || T.t}</div>
    <div class="ctl"><button class="pp" onclick="tpPause()">${T.p ? '▶' : '⏸'}</button></div>
    <div class="nr" style="justify-content:center;gap:12px"><span>Retour lent</span><div class="ns"><button onclick="tpDown(-1)">−</button><b>${PA().tp.down} s</b><button onclick="tpDown(1)">+</button></div></div></div>`;
}
const tpDraw = () => { if (view === 'tempo') $('#app').innerHTML = tempo(); };
function tpStep() {
  const T = TP;
  if (T.pre > 0) { T.pre--; if (T.pre === 0) { beep(880, .2); T.t = TPH()[0].s; } else beep(660, .08); return tpDraw(); }
  if (--T.t <= 0) {
    do { T.ph++; if (T.ph > 2) { T.ph = 0; T.rep++; if (T.rep > T.reps) return tpEnd(); } } while (!TPH()[T.ph].s);
    T.t = TPH()[T.ph].s; beep(TPH()[T.ph].f, .12);
  }
  tpDraw();
}
function tpEnd() { stop(); buzz(); toast(`✅ ${TP.reps} reps : coche la série`); go('psess'); }
const tpQuit = () => { stop(); go('psess'); };
function tpPause() { TP.p = !TP.p; stop(); if (!TP.p) tm = setInterval(tpStep, 1000); tpDraw(); }
function tpDown(d) { const t = PA().tp; t.down = Math.min(6, Math.max(1, t.down + d)); save(); tpDraw(); }

/* 2) Courbes de progression */
const BI = { 'léger':'L', 'moyen':'M', 'fort':'F', 'très fort':'TF', 'doublé':'D' };
function chart(pts, o = {}) {
  if (pts.length < 2) return '';
  const W = 300, H = 160, L = 34, R = 12, T = 12, B = 36, ys = pts.map(p => p.y).concat(o.band || []);
  let dmin = Math.min(...ys), dmax = Math.max(...ys); if (dmax - dmin < 1) { dmin -= .5; dmax += .5; }
  const pad = (dmax - dmin) * .12, lo = dmin - pad, hi = dmax + pad;
  const X = i => L + i * (W - L - R) / (pts.length - 1), Y = v => T + (hi - v) / (hi - lo) * (H - T - B);
  const grid = [dmin, (dmin + dmax) / 2, dmax].map(v => `<line x1="${L}" x2="${W - R}" y1="${Y(v)}" y2="${Y(v)}" style="stroke:var(--line,#26262c)"/><text x="${L - 4}" y="${Y(v) + 3}" text-anchor="end" style="fill:var(--mu,#8e8b86);font-size:9px">${fr1(v)}</text>`).join('');
  const band = o.band ? `<rect x="${L}" y="${Y(o.band[1])}" width="${W - L - R}" height="${Y(o.band[0]) - Y(o.band[1])}" style="fill:var(--ac,#ff6a1f);opacity:.14"/>` : '';
  const dots = pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.5" style="fill:${p.dl ? '#ffd24a' : 'var(--ac,#ff6a1f)'}"/>${p.t ? `<text x="${X(i)}" y="${H - 20}" text-anchor="middle" style="fill:var(--mu,#8e8b86);font-size:9px">${p.t}</text>` : ''}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de progression" style="width:100%;height:auto;display:block">${grid}${band}
    <polyline points="${pts.map((p, i) => X(i) + ',' + Y(p.y)).join(' ')}" style="fill:none;stroke:var(--ac,#ff6a1f);stroke-width:2.5;stroke-linejoin:round"/>${dots}
    <text x="${L}" y="${H - 5}" style="fill:var(--mu,#8e8b86);font-size:9px">${dfr(pts[0].x)}</text><text x="${W - R}" y="${H - 5}" text-anchor="end" style="fill:var(--mu,#8e8b86);font-size:9px">${dfr(pts[pts.length - 1].x)}</text></svg>`;
}
let PGX = null;
function paSeries(id) {
  return PA().log.filter(l => l.ex.some(v => v.id === id)).slice(-12).map(l => {
    const v = l.ex.find(z => z.id === id);
    return { x:l.d, y:v.sets.reduce((a, s) => a + s.r, 0) / v.sets.length, t:BI[v.sets[v.sets.length - 1].b] || '', dl:l.dl, best:Math.max(...v.sets.map(s => s.r)) };
  });
}
const paPick = id => { PGX = id; draw(); };
function paProgress() {
  const A = PA(), ids = [...new Set(A.log.flatMap(l => l.ex.map(v => v.id)))];
  if (!ids.length) return det('pg', '📈 Progression', `<p class="tip">Les courbes apparaissent après ta première séance enregistrée.</p>`);
  if (!ids.includes(PGX)) PGX = A.log[A.log.length - 1].ex[0].id;
  const s = paSeries(PGX), first = s[0], last = s[s.length - 1], gain = Math.round((last.y - first.y) * 10) / 10;
  return det('pg', '📈 Progression', `<div class="chips" style="margin:8px 0">${ids.map(id => `<button class="chip ${id === PGX ? 'on' : ''}" onclick="paPick('${id}')">${paName(id)}</button>`).join('')}</div>
    ${s.length > 1 ? `${chart(s)}<p class="tip" style="margin:4px 0">Reps moyennes par série. Lettres : élastique (L léger, M moyen, F fort, TF très fort, D doublé). Point jaune : semaine allégée.</p>
      <p class="tip" style="margin:0">${s.length} séances · meilleure série : ${Math.max(...s.map(v => v.best))} reps · évolution : ${gain > 0 ? '+' : ''}${fr1(gain)} rep</p>`
      : `<p class="tip">Refais cet exercice une fois de plus pour voir la courbe.</p>`}`);
}

/* 1) Sauvegarde et restauration (texte à copier, à garder dans une note ou un message) */
const BK = 'MUSCU1:';
const bkText = () => BK + JSON.stringify({ tank:S.tank, saved:S.saved, rt:S.rt, pd:S.pd, pa:S.pa });
async function bkCopy() {
  const t = bkText(); let ok = false;
  try { await navigator.clipboard.writeText(t); ok = true; } catch (e) {}
  if (!ok) { try { const ta = document.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;opacity:0;top:0'; document.body.appendChild(ta); ta.select(); ok = document.execCommand('copy'); ta.remove(); } catch (e) {} }
  if (!ok) return toast('Copie impossible ici : utilise « Partager »');
  PA().bk = todayS(); save(); toast('💾 Copié : colle-le dans une note ou un message'); draw();
}
async function bkShare() { try { await navigator.share({ title:'Sauvegarde Muscu', text:bkText() }); PA().bk = todayS(); save(); draw(); } catch (e) {} }
function bkRestore() {
  const raw = (($('#bkin') || {}).value || '').trim();
  if (!raw.startsWith(BK)) return toast('Sauvegarde non reconnue');
  let o; try { o = JSON.parse(raw.slice(BK.length)); } catch (e) { return toast('Sauvegarde incomplète : recopie tout le texte'); }
  if (!o || typeof o !== 'object' || !o.pa) return toast('Sauvegarde non reconnue');
  if (!confirm(`Restaurer cette sauvegarde (${(o.pa.log || []).length} séance(s)) ? Tes données actuelles seront remplacées.`)) return;
  ['tank', 'saved', 'rt', 'pd'].forEach(k => { if (o[k] !== undefined) S[k] = o[k]; });
  S.pa = o.pa; normTank(); paDefaults(); save(); toast('✅ Sauvegarde restaurée'); draw();
}
const bkCard = () => det('bk', '💾 Sauvegarde', `<p class="tip">Tes données sont dans le téléphone : si tu désinstalles l'appli, elles disparaissent. Copie ta sauvegarde et garde-la dans une note ou un message à toi-même.</p>
  <p class="tip">Dernière sauvegarde : ${PA().bk ? dfr(PA().bk) : 'jamais'}</p>
  <button class="big" onclick="bkCopy()">📋 Copier ma sauvegarde</button>
  ${navigator.share ? `<button class="ghost" onclick="bkShare()">📤 Partager / envoyer</button>` : ''}
  <p class="tip" style="margin-bottom:4px">Restaurer : colle ici une sauvegarde, puis touche Restaurer.</p>
  <textarea id="bkin" rows="3" placeholder="MUSCU1:…"></textarea><button class="ghost" onclick="bkRestore()">📥 Restaurer</button>`);
const bkNag = () => { const A = PA(); return A.log.length >= 3 && (!A.bk || dayDiff(A.bk, todayS()) > 14) ? `<div class="banner">💾 <b>Pense à sauvegarder</b> tes séances (Programme → Sauvegarde).</div>` : ''; };
const paExtras = () => paProgress() + sbCard() + bkCard();

/* ---------- Styles propres au programme et à la nutrition ---------- */
document.head.appendChild(Object.assign(document.createElement('style'), { textContent:`
nav button{font-size:11px;padding:8px 0;min-width:0}nav button span{font-size:20px}
input,select,textarea{-webkit-user-select:text;user-select:text}
textarea{width:100%;background:var(--card,#17171b);color:var(--tx,#fff);border:1px solid var(--line,#26262c);border-radius:12px;padding:10px;font:inherit;font-size:13px;box-sizing:border-box}
.nr select{flex:0 0 112px}
input[type=number],input[type=date]{background:var(--card,#17171b);color:var(--tx,#fff);border:1px solid var(--line,#26262c);border-radius:12px;padding:10px;font:inherit;min-width:0;flex:1}
select{background:var(--card,#17171b);color:var(--tx,#fff);border:1px solid var(--line,#26262c);border-radius:12px;padding:8px 6px;font:inherit;font-size:14px;flex:1;min-width:0}
.srow{display:flex;align-items:center;gap:6px;padding:8px 0;border-top:1px solid var(--line,#26262c)}.srow.ok{opacity:.55}
.ck{width:40px;height:40px;border-radius:50%;border:2px solid #3a3a42;background:none;color:#fff;font-weight:700;font-size:20px;flex:none}
.ck.on{background:var(--ac,#ff6a1f);border-color:transparent}
.sn{font-weight:700;color:var(--mu,#8e8b86);min-width:24px}
.srow .ns{gap:4px}.srow .ns button{width:36px;height:36px;font-size:18px}.srow .ns b{min-width:30px;font-size:20px}
.up{color:#ffd24a;font-weight:700;margin:4px 0}
.banner{border-radius:14px;padding:10px 14px;margin:10px 0;background:#2a2410;border:1px solid #5a4a10;line-height:1.35}
.wk{display:flex;gap:6px;margin:10px 0}
.wd{flex:1;text-align:center;background:var(--card,#17171b);border:1px solid var(--line,#26262c);border-radius:12px;padding:8px 0;position:relative;min-width:0}
.wd.td{border-color:var(--ac,#ff6a1f)}.wd b{display:block;font-size:18px;font-weight:400;font-family:Impact,sans-serif}
.wd i{position:absolute;top:2px;right:4px;color:var(--ac,#ff6a1f);font-style:normal;font-size:12px}
.mk{list-style:none;margin:0;padding:0}.mk li{display:flex;align-items:center;gap:12px;padding:13px 0;border-top:1px solid var(--line,#26262c)}
.mk li i{width:28px;height:28px;border-radius:50%;border:2px solid #3a3a42;display:flex;align-items:center;justify-content:center;font-style:normal;font-weight:700;flex:none}
.mk li.on{color:var(--mu,#8e8b86);text-decoration:line-through}.mk li.on i{background:var(--ac,#ff6a1f);border-color:transparent;color:#fff}
` }));

if (PAOK && PA().start) view = 'prog';
draw();
