/* ===== Muscu simple : exercices, tank programmable, routine, souplesse ===== */
'use strict';
const KEY = 'muscu_v2';
let S = { tank:{ m:'bike', w:10, rr:20, n:6, pre:5 }, saved:[], rt:null, pd:{} };
try { Object.assign(S, JSON.parse(localStorage.getItem('muscu_v1') || '{}'), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
{ const T = S.tank; T.w = T.w ?? T.s ?? 10; T.rr = T.rr ?? T.p ?? 20; T.n = T.n ?? T.r ?? 6; T.pre = T.pre ?? 5; T.m = T.m || 'bike'; S.pd = S.pd || {}; S.saved = S.saved || []; }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({ tank:S.tank, saved:S.saved, rt:S.rt, pd:S.pd, pa:S.pa, th:S.th })); } catch (e) {} };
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
const SUN = (n = 16, R = 46, r = 34, col = 'currentColor') => {          // le « soleil noir » de l'icône
  let d = ''; const P = (q, a) => `${(q * Math.sin(a)).toFixed(1)} ${(-q * Math.cos(a)).toFixed(1)}`;
  for (let i = 0; i < n; i++) { const a = i * 2 * Math.PI / n, w = Math.PI / n * .42; d += `M${P(r, a - w)}L${P(R, a)}L${P(r, a + w)}`; }
  return `<svg class="sun s" viewBox="-50 -50 100 100" aria-hidden="true"><path fill="${col}" d="${d}Z"/><circle r="${r + 1}" fill="${col}"/></svg>`;
};
const I_ = p => `<svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>`;
const ICO = { x:I_('<path d="M6 6l12 12M18 6L6 18"/>'), back:I_('<path d="M15 5l-7 7 7 7"/>'),
  info:I_('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.6v.01"/>'), tempo:I_('<path d="M9 18V6l10-2v12"/><circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/>'),
  swap:I_('<path d="M4 8h13l-3-3M20 16H7l3 3"/>') };
function setTheme(v) {                                                   // sombre (défaut), clair ou auto
  if (v) { S.th = v; save(); }
  document.documentElement.dataset.t = S.th || 'dark';
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = (S.th === 'light' || (S.th === 'auto' && window.matchMedia && matchMedia('(prefers-color-scheme:light)').matches)) ? '#e5ede8' : '#08130e';
  if (v) draw();
}
function pulse() { const d = document.createElement('div'); d.className = 'pulse'; document.body.appendChild(d); setTimeout(() => d.remove(), 650); try { navigator.vibrate && navigator.vibrate(30); } catch (e) {} }

// Illustrations SVG minimalistes : [x tête, y tête, tracé du corps, décor (barre, banc, chaise...)]
const POSES = {
  push:  [84,30,'M12 52L76 34M76 34V55',''],
  pexp:  [82,22,'M12 46L74 28M74 28L90 32',''],
  dips:  [50,14,'M50 20V40H70L74 56M50 22L38 36','M26 38H42M30 38V58'],
  pull:  [50,9,'M30 12L44 28M70 12L56 28M50 28V46L46 60M50 46L54 60','M16 12H84'],
  neg:   [50,20,'M28 5L44 30M72 5L56 30M50 30V48L46 60M50 48L54 60','M16 5H84'],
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
  return `<p class="tip">Choisis un programme et appuie sur Lancer : un chrono te guide, avec pause. Les étirements se font des deux côtés.</p>
    <h3 style="margin-top:8px">Après la séance</h3>${['full','up','low'].map(progCard).join('')}
    <h3>Tous les jours</h3>${progCard('grip')}
    <details class="more card"><summary>🧘 Les règles pour bien s'étirer</summary>${lst(STIP)}</details>`;
}
const resp = () => `<h3 style="margin-top:8px">Respirer</h3>${breathCard()}`;

/* ===== Respiration guidée (cercle animé) ===== */
let Br = null;
function startBreath(k) { Br = { k, el:0, pi:0, ps:0, p:false }; go('breath'); }
function breath() {
  return `<div class="topbar"><span style="width:44px"></span><small>${BR[Br.k].n}</small><button class="x" onclick="go('resp')" aria-label="Arrêter">${ICO.x}</button></div>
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
  if (left <= 0) { stop(); S.pd = S.pd || {}; S.pd[ds(new Date()) + 'breath'] = 1; save(); toast('😮‍💨 Bien respiré'); bdCheck(); go('resp'); }
}
function brStart() { const o = $('#orb'); o.style.transform = 'scale(.55)'; void o.offsetWidth; brApply(); tm = setInterval(brTick, 1000); }
function brPause() { Br.p = !Br.p; Br.p ? stop() : (tm = setInterval(brTick, 1000)); $('#bpb').textContent = Br.p ? '▶ Reprendre' : '⏸ Pause'; }

let XF = 'all', XI = null, fx = -1;
const GR = { all:'Tous', push:'Pousser', pull:'Tirer', legs:'Jambes', core:'Abdos', el:'🎗️ Élastiques' };
const lst = (s, t = 'ul') => `<${t} class="bl">${s.split('|').map(i => `<li>${i}</li>`).join('')}</${t}>`;
function exos() {
  const ks = Object.keys(INFO).filter(k => k !== 'gaine2' && (XF === 'all' || (XF === 'el' ? INFO[k].el : INFO[k].g === XF)));
  return `<header><h1>Exercices</h1><small>${ks.length} exercices</small></header>
    <p class="tip">Touche un exercice : explication, conseils et façons de le rendre plus difficile.</p>
    <div class="seg sc">${Object.keys(GR).map(k => `<button class="${XF === k ? 'on' : ''}" onclick="XF='${k}';draw()">${GR[k]}</button>`).join('')}</div>
    <ul class="xl">${ks.map(k => { const e = E[k]; return `<li onclick="XI='${k}';go('exo')"><div class="th">${svg(e.p)}</div><b>${e.n}<small>${INFO[k].m}</small></b><span class="ch">›</span></li>`; }).join('')}</ul>`;
}
function exo() {
  const e = E[XI], I = INFO[XI];
  return `<div class="topbar"><button class="x" onclick="exoBack()" aria-label="Retour">${ICO.back}</button><small>${I.mat}</small><span style="width:44px"></span></div>
    <div class="fig">${svg(e.p)}</div><h2>${e.n}</h2><p class="tip">💪 ${I.m}</p>
    <section class="card"><h3 style="margin-top:0">Comment faire</h3>${lst(I.how, 'ol')}</section>
    <section class="card"><h3 style="margin-top:0">💡 Conseils</h3>${lst(I.tips)}</section>
    <section class="card tank"><h3 style="margin-top:0">🔥 Pour augmenter la difficulté</h3>${lst(I.up)}</section>
    <section class="card"><h3 style="margin-top:0">🌱 Trop dur ?</h3><p>${I.down}</p></section>
    ${e.t === 't' ? `<button class="big" onclick="exoHold()">▶ Chrono · ${e.r} s</button>` : ''}<button class="ghost" onclick="exoRest()">⏱ Repos de ${e.rest} s</button>
    <p class="tip" style="text-align:center">Programme conseillé : ${e.s} × ${e.r}${unit(e)}</p>`;
}


/* ================= NAVIGATION : 4 onglets =================
   Aujourd'hui · Exercices · Récup (routine, étirements, respirer, tank) · Moi (programme, nutrition, progrès, réglages) */
let lastView = '', view = 'home', RS = 'tank', MS = 'pg', tm = null, RUN = null, RTO = false;
const stop = () => clearInterval(tm);
const ALIAS = { prog:['home'], tank:['rec','tank'], routine:['rec','routine'], flex:['rec','flex'], resp:['rec','resp'],
  nutri:['me','nutri'], pg:['me','pg'], plan:['me','plan'], set:['me','set'] };
const TABS = ['home', 'exos', 'rec', 'me'], TABOF = { psess:'home', pend:'home', exo:'exos' };
function go(v) {
  stop(); const a = ALIAS[v];
  if (a) { view = a[0]; if (a[0] === 'rec') RS = a[1]; else if (a[0] === 'me') MS = a[1]; } else view = v;
  draw();
}
const seg = (cur, list, fn) => `<div class="seg">${list.map(([k, t]) => `<button class="${cur === k ? 'on' : ''}" onclick="${fn}('${k}')">${t}</button>`).join('')}</div>`;
const setRS = k => { RS = k; draw(); $('#app').scrollTop = 0; };
const setMS = k => { MS = k; draw(); $('#app').scrollTop = 0; };
function rec() {
  return `<header><h1>Récup</h1><small>avant · après · calme</small></header>
    ${seg(RS, [['tank', 'Tank'], ['routine', 'Routine'], ['flex', 'Étirements'], ['resp', 'Respirer']], 'setRS')}
    ${({ routine, flex, resp, tank })[RS]()}`;
}
function me() {
  return `<header><h1>Moi</h1><small>${PAOK && PA().start ? 'semaine ' + Math.max(1, paWeek()) : ''}</small></header>
    ${seg(MS, [['pg', 'Progrès'], ['nutri', 'Nutrition'], ['plan', 'Programme'], ['set', 'Réglages']], 'setMS')}
    ${({ pg, nutri, plan, set })[MS]()}`;
}
function draw() {
  const tab = TABOF[view] || view;
  $('#nav').style.display = TABS.includes(view) ? 'flex' : 'none';
  document.querySelectorAll('#nav button').forEach(b => b.classList.toggle('on', b.dataset.v === tab));
  $('#app').innerHTML = ({ home, psess, pend, tempo, exos, exo, rec, me, run, breath })[view]();
  if (view !== lastView) $('#app').scrollTop = (view === 'psess' && (lastView === 'run' || lastView === 'tempo')) ? PSCROLL : 0; lastView = view;
  if (view === 'run' && !RUN.p) runTick();
  if (view === 'tempo') tm = setInterval(tpStep, 1000);
  if (view === 'breath') brStart();
}
document.querySelectorAll('#nav button').forEach(b => b.onclick = () => go(b.dataset.v));

/* ================= CHRONO UNIQUE (tank, routine, étirements, repos de séance) =================
   steps : [{ ic, n, sec, tip, kind:'work'|'rest', side, cnt, info, after, adj }]
   Commandes : ⏮ retour (relance l'étape, ou revient à la précédente) · ⏸ pause · ⏭ suivant · −10 s / +adj s · ✕ arrêt */
const RC = 2 * Math.PI * 88;
function runSet() { const s = RUN.steps[RUN.k]; RUN.t = s.sec; RUN.tot = s.sec; RUN.p = false; }
function runStart(title, steps, back, done) {
  RUN = { title, steps, back, done, k:0, t:steps[0].sec, tot:steps[0].sec, p:false };
  if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(() => {});   // écran allumé
  go('run');
}
const ringOff = R => (RC * (1 - Math.max(0, R.t) / Math.max(1, R.tot))).toFixed(1);
function run() {
  const R = RUN, s = R.steps[R.k], nx = R.steps[R.k + 1], adj = s.adj || 10, rest = s.kind === 'rest';
  return `<div class="topbar"><span style="width:44px"></span><small>${R.title}${s.cnt ? ' · ' + s.cnt : ''}</small><button class="x" onclick="runQuit()" aria-label="Arrêter">${ICO.x}</button></div>
    <div class="bar"><i style="width:${R.k / R.steps.length * 100}%"></i></div>
    <div class="center"><div style="font-size:52px;line-height:1.1">${s.ic}</div><h2>${s.n}</h2>${s.side ? `<p class="combo">${s.side}</p>` : ''}<p class="tip">${s.tip || ''}</p>${s.info || ''}
    <div class="ring ${rest ? 'rest' : ''}"><svg viewBox="0 0 200 200"><circle class="tr" cx="100" cy="100" r="88"/><circle class="pr" id="rg" cx="100" cy="100" r="88" stroke-dasharray="${RC.toFixed(1)}" stroke-dashoffset="${ringOff(R)}"/></svg><div class="timer" id="t">${R.t}</div></div>
    <p class="tip">${s.after || (nx ? 'Ensuite : ' + nx.n : 'Dernière étape !')}</p>
    <div class="ctl"><button onclick="runPrev()" aria-label="Précédent">⏮</button><button class="pp" id="pb" onclick="runPause()" aria-label="Pause">${R.p ? '▶' : '⏸'}</button><button onclick="runNext()" aria-label="Suivant">⏭</button></div>
    <div class="ctl"><button class="ghost" onclick="runAdd(-10)">−10 s</button><button class="ghost" onclick="runAdd(${adj})">+${adj} s</button></div></div>`;
}
function runShow() { const el = $('#t'), rg = $('#rg'); if (el) el.textContent = RUN.t; if (rg) rg.style.strokeDashoffset = ringOff(RUN); }
function runTick() {
  stop();
  tm = setInterval(() => {
    RUN.t--; runShow();
    if (RUN.t > 0 && RUN.t <= 3) beep(660, .1);
    if (RUN.t <= 0) { buzz(); runNext(); }
  }, 1000);
}
function runNext() { RUN.k++; if (RUN.k >= RUN.steps.length) return runEnd(); runSet(); draw(); }
function runPrev() {
  const s = RUN.steps[RUN.k];
  if (RUN.t < s.sec - 2 || RUN.k === 0) { /* relance l'étape */ } else RUN.k--;
  runSet(); draw();
}
function runPause() { RUN.p = !RUN.p; RUN.p ? stop() : runTick(); const b = $('#pb'); if (b) b.textContent = RUN.p ? '▶' : '⏸'; }
function runAdd(n) { RUN.t = Math.max(1, RUN.t + n); RUN.tot = Math.max(RUN.tot, RUN.t); runShow(); }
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
  runStart(p.n, stepsFrom(p.list.map((x, i) => ({ ic:x[0], n:x[1], sec:x[2], tip:x[3], two:!!x[4], x:p.x[i] })), 0), k === 'warm' ? 'routine' : 'flex',
    () => { S.pd[ds(new Date()) + k] = 1; save(); toast(p.ic + ' ' + p.n + ' terminé'); bdCheck(); });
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
const mmss = s => Math.floor(s / 60) + ':' + pad(s % 60);
const tkTotal = T => T.pre + T.n * T.w + Math.max(0, T.n - 1) * T.rr;
const tkWeek = () => { const m = monOf(todayS()); return Object.keys(S.pd).filter(k => /^\d{4}-\d\d-\d\dtank$/.test(k) && monOf(k.slice(0, 10)) === m).reduce((s, k) => s + (+S.pd[k] || 1), 0); };
const tkRun = k => { Object.assign(S.tank, PRE[k][1]); save(); tankGo(); };
const tkLine = T => `${TANKS[T.m][0]} · ${T.w} s d'effort / ${T.rr} s de repos × ${T.n}`;
function tank() {
  const T = S.tank, wk = tkWeek(), all = Object.keys(S.pd).filter(k => /tank$/.test(k)).reduce((s, k) => s + (+S.pd[k] || 1), 0);
  return `<div class="stat" style="margin-top:0"><div><b>${wk}</b><small>tank${wk > 1 ? 's' : ''} cette semaine</small></div><div><b>${all}</b><small>au total</small></div></div>
    <button class="qr" onclick="tankGo()"><div class="h"><h3>⚡ Mon tank</h3><span class="t">${mmss(tkTotal(T))}</span></div><p>${tkLine(T)}</p><span class="go">Lancer</span></button>
    <h3>Autres formats</h3>
    <div class="pgrid">${Object.keys(PRE).map(k => { const p = PRE[k][1], t = p.w * p.n + p.rr * (p.n - 1); return `<button onclick="tkRun('${k}')"><b>${PRE[k][0]}</b><small>${mmss(t)} · ${TANKS[T.m][0]}</small></button>`; }).join('')}</div>
    <h3>Activité</h3><div class="chips">${Object.keys(TANKS).map(k => `<button class="chip ${T.m === k ? 'on' : ''}" onclick="tkAct('${k}')">${TANKS[k][0]}</button>`).join('')}</div>
    ${det('tkm', '🎛️ Régler à la main', `${ns('w', '⚡ Effort')}${ns('rr', '😮‍💨 Repos')}${ns('n', '🔁 Rounds')}${ns('pre', '⏱️ Préparation')}
      <p class="tip" style="text-align:center">Durée totale ≈ ${fmt(tkTotal(T))}</p><button class="ghost" onclick="tkSave()">💾 Enregistrer ce programme</button>`)}
    ${S.saved.length ? `<h3>Mes programmes</h3><section class="card">${S.saved.map((s, i) => `<div class="nr"><span>${s.name}</span><div class="ns"><button onclick="tkLoad(${i})">▸</button><button onclick="tkDel(${i})">✕</button></div></div>`).join('')}</section>` : ''}`;
}
function tankGo() {
  const T = S.tank, m = TANKS[T.m], st = [];
  if (T.pre) st.push({ ic:'⏱️', n:'Prépare-toi', sec:T.pre, tip:m[0] + ' : le premier round arrive.', kind:'rest' });
  for (let i = 0; i < T.n; i++) {
    st.push({ ic:'⚡', n:m[0], sec:T.w, tip:T.m === 'boxe' ? '🥊 ' + COMBOS[i % COMBOS.length] : m[1], kind:'work', cnt:`Round ${i + 1}/${T.n}` });
    if (T.rr && i < T.n - 1) st.push({ ic:'😮‍💨', n:'Récupère', sec:T.rr, tip:'Respire profondément, secoue les bras.', kind:'rest', cnt:`Prochain : round ${i + 2}/${T.n}` });
  }
  runStart('Réservoir', st, 'tank', () => { S.pd[todayS() + 'tank'] = (S.pd[todayS() + 'tank'] || 0) + 1; save(); toast('🏆 ' + BRAVO[Math.floor(Math.random() * BRAVO.length)]); bdCheck(); });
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
const rtItems = k => TPL[k][1].map(([g, i]) => mkItem(g, i));
const rtLen = k => { const it = rtItems(k); return Math.round(rtTime({ items:it, gap:5 }) / 60); };
function routine() {
  const txt = { express:'Réveil rapide : épaules, hanches, poignets.', boxeur:'Mobilité complète + corde pour partir en garde.', complet:'Tout le corps, plus cardio pour monter en température.' };
  return `<p class="tip" style="margin-top:0">Un toucher et c'est parti. Chrono guidé, avec pause.</p>
    ${Object.keys(TPL).map(k => `<button class="qr" onclick="rtQuick('${k}')"><div class="h"><h3>${TPL[k][0]}</h3><span class="t">${rtLen(k)} min</span></div><p>${txt[k]}</p><span class="go">Lancer</span></button>`).join('')}`;
}
function rtQuick(k) { runStart(TPL[k][0].replace(/^\S+\s/, ''), stepsFrom(rtItems(k), 5), 'routine', () => toast('🔥 Routine terminée, bon entraînement !')); }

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
  return base;
}
function paBanner(w, short) {
  const P = PROG_ADRIEN;
  if (paDeload(w)) return `<div class="banner">🟡 <b>Semaine ${w} : allégée.</b> Séries divisées par 2 pour récupérer. Ensuite, retour aux séries normales.</div>`;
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

/* ---------- Motivation : semaines de suite, trophées ---------- */
const TARGET = () => PROG_ADRIEN.semaine.filter(t => PROG_ADRIEN.seances[t]).length || 3;   // séances par semaine
const monOf = d => { const t = parseD(d); t.setDate(t.getDate() - ((t.getDay() + 6) % 7)); return ds(t); };
function wkCounts() { const m = {}, seen = {}; PA().log.forEach(l => { if (seen[l.d]) return; seen[l.d] = 1; const k = monOf(l.d); m[k] = (m[k] || 0) + 1; }); return m; }
function streaks() {            // semaines (lundi→dimanche) avec toutes les séances faites, de suite
  const m = wkCounts(), T = TARGET(), keys = Object.keys(m).sort();
  let best = 0, run = 0, prev = null, full = 0;
  keys.forEach(k => { if (m[k] < T) { run = 0; prev = null; return; } full++; run = (prev && dayDiff(prev, k) === 7) ? run + 1 : 1; prev = k; best = Math.max(best, run); });
  let cur = 0, k = monOf(todayS());
  if ((m[k] || 0) >= T) cur++;
  for (let g = 0; g < 600; g++) { const t = parseD(k); t.setDate(t.getDate() - 7); k = ds(t); if ((m[k] || 0) >= T) cur++; else break; }
  return { cur, best, full, week:m[monOf(todayS())] || 0, T };
}
const bandIx = b => PROG_ADRIEN.bandes.indexOf(b);
function recordsOf(log) {       // records battus (reps) et montées d'élastique dans tout l'historique
  const best = {}, bd = {}; let rec = 0, up = 0;
  log.forEach(l => l.ex.forEach(v => {
    const mx = Math.max(...v.sets.map(s => s.r)), bx = Math.max(...v.sets.map(s => bandIx(s.b)));
    if (!l.dl) { if (best[v.id] !== undefined && mx > best[v.id]) rec++; if (bd[v.id] !== undefined && bx > bd[v.id]) up++; }
    best[v.id] = Math.max(best[v.id] ?? 0, mx); bd[v.id] = Math.max(bd[v.id] ?? -1, bx);
  }));
  return { rec, up };
}
const pdCount = suf => Object.keys(S.pd || {}).filter(k => k.endsWith(suf)).length;
function bdCtx() {
  const A = PA(), L = A.log, st = streaks();
  return { n:L.length, st, r:recordsOf(L), tank:pdCount('tank'), weights:A.weights.length, deload:L.some(l => l.dl),
    stretch:['full', 'up', 'low', 'warm', 'grip'].reduce((a, k) => a + pdCount(k), 0),
    perfect:L.some(l => !l.dl && l.ex.length && l.ex.every(v => v.sets.length >= v.p && v.sets.every(s => s.r >= v.hi))) };
}
const BADGES = [
  ['first', '🥊', 'Première séance', c => c.n >= 1],
  ['wk1', '📅', 'Première semaine complète', c => c.st.full >= 1],
  ['rec', '📈', 'Premier record battu', c => c.r.rec >= 1],
  ['band', '🎗️', 'Premier élastique supérieur', c => c.r.up >= 1],
  ['perf', '💎', 'Séance parfaite', c => c.perfect],
  ['s10', '🔟', '10 séances', c => c.n >= 10],
  ['mois', '🔥', 'Un mois sans rater', c => c.st.best >= 4],
  ['allege', '🟡', 'Semaine allégée respectée', c => c.deload],
  ['tank', '⚡', 'Réservoir vidé', c => c.tank >= 1],
  ['souple', '🧘', '5 séances de souplesse', c => c.stretch >= 5],
  ['bal', '⚖️', '4 pesées', c => c.weights >= 4],
  ['s25', '🏅', '25 séances', c => c.n >= 25],
  ['s50', '🏆', '50 séances', c => c.n >= 50],
  ['sem8', '☀️', '8 semaines de suite', c => c.st.best >= 8]
];
const bdAll = () => { const c = bdCtx(), A = PA().bd || {}; return BADGES.map(([id, ic, n, f]) => ({ id, ic, n, on:!!f(c), d:A[id] })); };
function bdCheck(silent) {      // enregistre les trophées gagnés et renvoie les nouveaux
  if (!PAOK) return [];
  const A = PA(); if (!A.bd) A.bd = {}; const nw = [];
  bdAll().forEach(b => { if (b.on && !A.bd[b.id]) { A.bd[b.id] = todayS(); nw.push(b); } });
  save(); if (!silent && nw.length) toast('🏅 Trophée : ' + nw.map(b => b.n).join(', ')); return nw;
}
const FELI = ['Chaque série compte. Celle-ci est dans la poche.', 'Voilà comment on construit des épaules.', 'La régularité gagne toujours.', 'Bien joué : le ring te dira merci.', 'Un pas de plus vers la silhouette visée.'];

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
let FOC = null, FSEL = null;    // exercice affiché (index) et série choisie
function paStart(k) {
  const A = PA();
  if (A.draft && A.draft.k !== k && !confirm('Une autre séance est en cours. La remplacer ?')) return;
  if (!A.draft || A.draft.k !== k) A.draft = { k, d:todayS(), t0:Date.now(), alt:{}, opt:A.opt, sets:{} };
  FOC = null; FSEL = null; paFill(A.draft); save(); go('psess');
}
function focCur(D) {
  const list = paEx(D.k, D);
  const e = list.find(v => v.i === FOC) || list.find(v => D.sets[v.i].s.some(s => !s.d)) || list[list.length - 1], arr = D.sets[e.i].s;
  let j = (FSEL && FSEL.i === e.i && FSEL.j < arr.length) ? FSEL.j : arr.findIndex(s => !s.d);
  if (j < 0) j = arr.length - 1;
  return { list, e, arr, j };
}
const focEx = i => { FOC = i; FSEL = null; draw(); $('#app').scrollTop = 0; };
const focSet = j => { const C = focCur(PA().draft); FSEL = { i:C.e.i, j }; draw(); };
function focNext() {
  const D = PA().draft;
  for (const v of paEx(D.k, D)) { const j = D.sets[v.i].s.findIndex(z => !z.d); if (j >= 0) { FOC = v.i; FSEL = { i:v.i, j }; return draw(); } }
}
const paNextLeft = D => {       // prochaine série à faire, en commençant par l'exercice affiché
  const list = paEx(D.k, D), cur = list.find(v => v.i === FOC), order = cur ? [cur, ...list.filter(v => v !== cur)] : list;
  for (const e of order) { const st = D.sets[e.i], j = st.s.findIndex(s => !s.d); if (j >= 0) return `${exLabel(e)} · série ${j + 1}/${st.s.length}`; }
  return '';
};
function paRestGo(next) {
  PSCROLL = $('#app').scrollTop;
  runStart('Repos', [{ ic:'😮‍💨', n:'Repos', sec:PA().rest, kind:'rest', adj:30, tip:'Respire. Tempo : 2–3 s au retour, 1 s de pause en tension max.',
    after:next ? 'Prochain : ' + next : 'Dernière série faite !' }], 'psess');
}
function paDone(i, j) {
  const D = PA().draft, s = D.sets[i].s[j]; s.d = !s.d; save(); FSEL = null; FOC = i;
  if (!s.d) return draw();
  pulse();
  if (D.sets[i].s.every(v => v.d)) {                       // exercice terminé : passe au suivant à faire
    const list = paEx(D.k, D), p = list.findIndex(v => v.i === i), nx = list.slice(p + 1).concat(list.slice(0, p)).find(v => D.sets[v.i].s.some(z => !z.d));
    if (nx) FOC = nx.i;
  }
  const left = paNextLeft(D);
  if (PA().auto && left) return paRestGo(left);
  if (!left) toast('🏁 Toutes les séries sont faites');
  draw();
}
const paRestNow = () => paRestGo(paNextLeft(PA().draft));
const paRep = (i, j, d) => { const s = PA().draft.sets[i].s[j]; s.r = Math.max(0, s.r + d); save(); draw(); };
const paRepSet = (i, j, v) => { PA().draft.sets[i].s[j].r = v; save(); draw(); };
function paBand(i, j, v) {       // l'élastique choisi se propage aux séries suivantes non faites
  const arr = PA().draft.sets[i].s; arr[j].b = v; arr.forEach((s, k) => { if (k > j && !s.d) s.b = v; }); save(); draw();
}
const paAlt = i => { const D = PA().draft; D.alt[i] = !D.alt[i]; paFill(D); save(); draw(); };
const paOpt = () => { const D = PA().draft; D.opt = !D.opt; PA().opt = D.opt; paFill(D); save(); draw(); };
const paAuto = () => { PA().auto = !PA().auto; save(); draw(); };
const paRestAdj = d => { PA().rest = Math.min(300, Math.max(30, PA().rest + d * 15)); save(); draw(); };
const paInfo = id => { XI = id; XBACK = 'psess'; go('exo'); };
function paAbandon() { if (confirm('Abandonner la séance en cours ? Les séries cochées seront perdues.')) { PA().draft = null; save(); go('home'); } }
function paFinish() {
  const A = PA(), D = A.draft, w = paWeek(), ex = [];
  paEx(D.k, D).forEach(e => {
    const done = D.sets[e.i].s.filter(s => s.d).map(s => ({ r:s.r, b:s.b }));
    if (done.length) ex.push({ id:e.id, n:exLabel(e), p:D.sets[e.i].s.length, hi:e.r[1], sets:done });
  });
  if (!ex.length) { if (confirm('Aucune série cochée. Quitter sans enregistrer ?')) { A.draft = null; save(); go('home'); } return; }
  const prior = A.log.slice(), plan = paEx(D.k, D).reduce((a, e) => a + D.sets[e.i].s.length, 0), recs = [], bups = [];
  if (!paDeload(w)) ex.forEach(v => {                      // records : on compare à tout l'historique de cet exercice
    const pr = prior.map(l => l.ex.find(z => z.id === v.id)).filter(Boolean); if (!pr.length) return;
    const pm = Math.max(...pr.map(z => Math.max(...z.sets.map(s => s.r)))), nm = Math.max(...v.sets.map(s => s.r));
    if (nm > pm) recs.push({ n:v.n, a:pm, b:nm });
    const pb = Math.max(...pr.map(z => Math.max(...z.sets.map(s => bandIx(s.b))))), nb = Math.max(...v.sets.map(s => bandIx(s.b)));
    if (nb > pb) bups.push({ n:v.n, a:PROG_ADRIEN.bandes[pb] || '', b:PROG_ADRIEN.bandes[nb] });
  });
  A.log.push({ d:D.d, k:D.k, w, dl:paDeload(w), ex });
  if (A.log.length > 400) A.log.shift();
  const n = ex.reduce((a, v) => a + v.sets.length, 0), mins = D.t0 ? Math.round((Date.now() - D.t0) / 60000) : 0;
  PEND = { k:D.k, n, plan, vol:ex.reduce((a, v) => a + v.sets.reduce((b, s) => b + s.r, 0), 0), dur:mins > 0 && mins < 240 ? mins : 0, full:n >= plan, recs, bups,
    ups:paDeload(w) ? [] : ex.filter(v => v.sets.length >= v.p && v.sets.every(s => s.r >= v.hi)).map(v => v.n), msg:FELI[Math.floor(Math.random() * FELI.length)] };
  A.draft = null; FOC = null; FSEL = null; save(); PEND.nb = bdCheck(true); go('pend');
}

/* ---------- Écran de séance : un exercice à la fois ---------- */
const splitNom = nom => { const p = String(nom).split(' – '); return { k:p[0], t:p[1] || p[0] }; };
function psess() {
  const A = PA(), D = A.draft, P = PROG_ADRIEN;
  if (!D) return `<p class="tip">Aucune séance en cours.</p><button class="big" onclick="go('home')">Retour</button>`;
  const w = paWeek(), SS = P.seances[D.k], C = focCur(D), e = C.e, s = C.arr[C.j], SN = splitNom(SS.nom);
  const tot = C.list.reduce((a, v) => a + D.sets[v.i].s.length, 0), fait = C.list.reduce((a, v) => a + D.sets[v.i].s.filter(z => z.d).length, 0);
  const L = paLast(e.id), up = paUp(e.id, e.r[1]);
  const lo = Math.min(e.r[0], s.r), hi = Math.max(e.r[1], s.r), a = lo === hi ? Math.max(1, lo - 2) : lo, b = lo === hi ? hi + 2 : hi, reps = [];
  for (let v = a; v <= b && reps.length < 12; v++) reps.push(v);
  const dock = fait === tot ? `<button class="big" onclick="paFinish()">Terminer la séance</button>`
    : s.d ? `<div class="two"><button class="ghost" onclick="paDone(${e.i},${C.j})">Rouvrir</button><button class="big" onclick="focNext()">Suivant</button></div>`
    : `<button class="big" onclick="paDone(${e.i},${C.j})">Valider la série</button>`;
  return `<div class="foc"><div class="topbar"><button class="x" onclick="go('home')" aria-label="Quitter (tu pourras reprendre)">${ICO.back}</button><small>${SN.k} · ${SN.t}</small><span style="width:44px"></span></div>
    <div class="bar"><i style="width:${tot ? fait / tot * 100 : 0}%"></i></div><small>${fait}/${tot} séries validées</small>
    ${paBanner(w, true)}
    <div class="fig">${svg((E[e.id] || {}).p)}</div>
    <h2>${exLabel(e)}</h2><small>${C.arr.length} × ${repTxt(e)}</small>
    ${L ? `<p class="tip" style="margin:6px 0 0">Dernière fois · ${paLastTxt(L)}</p>` : `<p class="tip" style="margin:6px 0 0">Première fois : élastique de départ « ${A.sb[e.id] || 'moyen'} » (réglable dans Moi › Réglages). Garde 1–2 reps de marge.</p>`}
    ${up ? `<p class="up">⬆️ Passe à l'élastique supérieur (ou double-le / raccourcis la prise)</p>` : ''}
    <div class="sl">${C.arr.map((x, j) => `<button class="${x.d ? 'ok' : ''} ${j === C.j ? 'cur' : ''}" onclick="focSet(${j})"><span class="n">${x.d ? '✓' : j + 1}</span><span class="v">${x.r} reps<small>${x.b || ''}</small></span><small>${x.d ? 'validée' : j === C.j ? 'en cours' : ''}</small></button>`).join('')}</div>
    <div class="lbl">Élastique · série ${C.j + 1}</div>
    <div class="opts">${P.bandes.map(v => `<button class="${v === s.b ? 'on' : ''}" onclick="paBand(${e.i},${C.j},'${v}')">${v}</button>`).join('')}</div>
    <div class="lbl">Répétitions</div>
    <div class="opts r">${reps.map(v => `<button class="${v === s.r ? 'on' : ''}" onclick="paRepSet(${e.i},${C.j},${v})">${v}</button>`).join('')}</div>
    <div class="tools"><button onclick="tempoGo(${e.i})">${ICO.tempo}Tempo</button><button onclick="paInfo('${e.id}')">${ICO.info}Fiche</button>${e.alt ? `<button onclick="paAlt(${e.i})">${ICO.swap}${D.alt[e.i] ? 'Normal' : 'Variante'}</button>` : ''}</div>
    ${det('pl', 'Plan de la séance', `<div class="plan">${C.list.map(v => { const z = D.sets[v.i].s, dn = z.filter(q => q.d).length; return `<button class="${v.i === e.i ? 'cur' : ''}" onclick="focEx(${v.i})"><span class="cn">${dn}/${z.length}</span><span>${exLabel(v)}</span></button>`; }).join('')}</div>
      <div class="nr"><span>Repos entre séries</span><div class="ns"><button onclick="paRestAdj(-1)">−</button><b>${A.rest} s</b><button onclick="paRestAdj(1)">+</button></div></div>
      <div class="nr"><span>Chrono auto après chaque série</span><button class="sw ${A.auto ? 'on' : ''}" onclick="paAuto()" aria-label="Chrono auto"></button></div>
      ${SS.ex.some(v => v.opt) ? `<div class="nr"><span>Exercice optionnel</span><button class="sw ${D.opt ? 'on' : ''}" onclick="paOpt()" aria-label="Exercice optionnel"></button></div>` : ''}
      <button class="ghost" onclick="paRestNow()">Lancer le repos maintenant</button>
      <button class="ghost" onclick="paFinish()">Terminer et enregistrer</button>
      <button class="ghost" onclick="go('home')">Pause (je reprendrai plus tard)</button>
      <button class="ghost" onclick="paAbandon()">Abandonner la séance</button>`)}
    ${det('rg', 'Règles de la séance', lst(P.regles.join('|')))}
    <div class="dock">${dock}</div></div>`;
}

/* ---------- Fin de séance : résumé ---------- */
function pend() {
  const P = PROG_ADRIEN, e = PEND || { k:'', n:0, plan:0, vol:0, dur:0, full:false, recs:[], bups:[], ups:[], nb:[], msg:'' }, st = streaks();
  return `<div style="text-align:center"><div class="sumsun">${SUN(16, 48, 36)}<span>${e.full ? '🏆' : '💪'}</span></div>
    <h2>${e.full ? 'Séance complète !' : 'Séance enregistrée'}</h2><p class="tip">${(P.seances[e.k] || {}).nom || ''}<br>${e.msg}</p></div>
    <div class="sumg"><div><b>${e.dur || '–'}</b><small>minutes</small></div><div><b>${e.n}/${e.plan}</b><small>séries</small></div><div><b>${e.vol}</b><small>reps au total</small></div></div>
    ${e.recs.length || e.bups.length || e.nb.length ? `<h3>Du nouveau</h3>${e.recs.map(r => `<div class="rec"><i>▲</i><span>${r.n} : record ${r.a} → ${r.b} reps</span></div>`).join('')}${e.bups.map(r => `<div class="rec"><i>▲</i><span>${r.n} : élastique ${r.a} → ${r.b}</span></div>`).join('')}${e.nb.map(b => `<div class="rec"><i>${b.ic}</i><span>Trophée : ${b.n}</span></div>`).join('')}` : ''}
    ${e.ups.length ? `<h3>À monter la prochaine fois</h3><ul class="bl">${e.ups.map(n => `<li>${n} : élastique supérieur (ou double-le / raccourcis la prise)</li>`).join('')}</ul>` : `<p class="tip" style="margin-top:14px">Pour monter d'élastique : vise le haut de la fourchette sur toutes les séries.</p>`}
    <p class="tip" style="text-align:center;margin-top:14px">Cette semaine : ${st.week}/${st.T} séances${st.cur ? ` · 🔥 ${st.cur} semaine${st.cur > 1 ? 's' : ''} de suite` : ''}</p>
    <div class="dock"><button class="big" onclick="go('home')">Terminer</button></div>`;
}

/* ---------- Aujourd'hui ---------- */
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
const heroH = (cls, small, title, text) => `<div class="hero ${cls}">${SUN(16, 46, 34)}<small>${small}</small><h2>${title}</h2><p>${text}</p></div>`;
function mealsCard() {
  const N = PROG_ADRIEN.nutrition, A = PA(), td = todayS(), meals = A.meals[td] || [], nb = N.repasParJour || 3, nm = meals.filter(Boolean).length;
  return `<div class="row" style="margin:0"><h3 style="margin:0">Repas du jour</h3><b style="color:var(--ac);font-family:var(--dsp);font-size:24px">${nm}/${nb}</b></div>
    <ul class="mk">${Array.from({ length:nb }, (_, i) => `<li class="${meals[i] ? 'on' : ''}" onclick="nuMeal(${i})"><i>${meals[i] ? '✓' : ''}</i>Repas ${i + 1}</li>`).join('')}</ul>`;
}
function weightQuick() {
  const A = PA(), last = A.weights[A.weights.length - 1], td = todayS();
  return `<h3>Poids</h3><p class="tip" style="margin-top:0">${last ? `Dernière pesée : ${fr1(last.kg)} kg (${last.d === td ? 'aujourd\'hui' : dfr(last.d)})` : 'Pèse-toi le matin, à jeun.'}</p>
    <div class="nr" style="border:0;gap:10px;padding-top:0"><input id="wkg" type="text" inputmode="decimal" autocomplete="off" placeholder="ex : 75,2"><button class="chip on" onclick="nuWeight()">Enregistrer</button></div>`;
}
function home() {
  if (!PAOK) return `<header><h1>Aujourd'hui</h1></header><p class="tip">Le fichier programme-adrien.js est introuvable : ajoute-le dans le dépôt, à côté de app.js.</p>`;
  const P = PROG_ADRIEN, A = PA(), td = todayS(), w = paWeek(), now = new Date(), dow = now.getDay(), type = P.semaine[dow], fait = A.log.some(l => l.d === td), D = A.draft;
  const hello = `<div class="hello"><div><small style="text-transform:capitalize">${JNOM[dow]}</small><div class="dsp">${now.getDate()} ${MOIS[now.getMonth()]}</div></div>${A.start && w > 0 ? `<span class="wkn">Semaine ${w}</span>` : ''}</div>`;
  if (!A.start) return hello + heroH('', 'Programme élastiques', 'Prêt à démarrer ?', 'Épaules larges, dos développé : 3 séances par semaine, une séance du jour proposée chaque jour.')
    + `<button class="big" onclick="paActivate()">Activer le programme</button><h3>Ta semaine type</h3>${paWeekStrip(false)}<p class="tip">📌 ${P.note}</p>`;
  const st = streaks();
  let hero, dock = '';
  if (D) { const SN = splitNom((P.seances[D.k] || {}).nom || D.k); hero = heroH('', 'Séance en cours', SN.t, `${SN.k} · commencée le ${dfr(D.d)}`); dock = `<button class="big" onclick="paStart('${D.k}')">Reprendre la séance</button>`; }
  else if (type === 'Course') hero = heroH('rest', 'Aujourd\'hui', 'Jour de course', `${P.courseKm} km tranquilles. Pas de muscu aujourd'hui.`);
  else if (type === 'Repos') hero = heroH('rest', 'Aujourd\'hui', 'Jour de repos', 'Mange bien, hydrate-toi et dors 7 h 30 ou plus.');
  else if (P.seances[type]) {
    const SN = splitNom(P.seances[type].nom);
    hero = heroH(fait ? 'done' : '', fait ? '✓ ' + SN.k + ' faite' : SN.k + ' · séance du jour', SN.t, `${paEx(type, null).length} exercices · ≈ ${paMin(type)} min`);
    dock = `<button class="${fait ? 'ghost' : 'big'}" onclick="paStart('${type}')">${fait ? 'Refaire la séance' : 'Commencer'}</button>`;
  }
  const mess = st.cur ? `🔥 ${st.cur} semaine${st.cur > 1 ? 's' : ''} de suite sans rater une séance` : `Fais tes ${st.T} séances cette semaine pour lancer ta série.`;
  const TK = S.tank, tkc = tkWeek(), tankCard = `<button class="qr" onclick="tankGo()" style="margin-top:12px"><div class="h"><h3>⚡ Tank</h3><span class="t">${mmss(tkTotal(TK))}</span></div><p>${tkLine(TK)}${tkc ? ' · ' + tkc + ' cette semaine' : ''}</p><span class="go">Lancer</span></button>`;
  return hello + (dayDiff(A.start, td) < 0 ? `<div class="banner">⏳ Le programme commence le ${dfr(A.start)}.</div>` : paBanner(w)) + bkNag() + hero + tankCard
    + (P.seances[type] && !D ? det('hx', 'Voir les exercices du jour', paCard(type)) : '')
    + `<h3>Cette semaine</h3><div class="bars">${Array.from({ length:st.T }, (_, i) => `<i class="${i < st.week ? 'on' : ''}"></i>`).join('')}</div>
      <div class="stat"><div><b>${st.week}/${st.T}</b><small>séances faites</small></div><div><b>${st.cur}</b><small>semaine${st.cur > 1 ? 's' : ''} de suite</small></div></div>
      <p class="tip" style="margin-top:0">${mess}</p>${paWeekStrip()}
    <div class="sec">${weightQuick().replace('<h3>', '<h3 style="margin-top:12px">')}</div>
    <details class="more"><summary>Faire une autre séance</summary><div class="chips" style="margin-top:8px">${['A', 'B', 'C'].map(k => `<button class="chip" onclick="paStart('${k}')">${P.seances[k].nom.split(' – ')[0]}</button>`).join('')}</div></details>
    <p class="tip">📌 ${P.note}</p>
    ${dock ? `<div class="dock">${dock}</div>` : ''}`;
}

/* ---------- Moi : programme, progrès, réglages ---------- */
function plan() {
  if (!PAOK) return `<p class="tip">Le fichier programme-adrien.js est introuvable.</p>`;
  const P = PROG_ADRIEN, pr = P.profil;
  return `<section class="card"><h3 style="margin:0 0 6px">${P.titre}</h3>
    <p class="tip" style="margin:0">👤 <b style="color:var(--tx)">${pr.prenom}</b> · ${pr.age} ans · ${pr.taille} · ${pr.poids}<br>🎯 ${pr.objectif}<br>🎗️ Matériel : ${pr.materiel}<br>🏃 ${pr.activites}</p></section>
    <h3>Semaine type</h3>${paWeekStrip(false)}
    ${['A', 'B', 'C'].map(k => `<details class="more card"><summary>${P.seances[k].nom}</summary>${paCard(k)}</details>`).join('')}
    <details class="more"><summary>Règles de progression</summary>${lst(P.regles.join('|'))}</details><p class="tip">📌 ${P.note}</p>`;
}
function heat() {
  const A = PA(), mon = parseD(monOf(todayS())), td = todayS(); mon.setDate(mon.getDate() - 49);
  const cols = []; for (let w = 0; w < 8; w++) { let c = ''; for (let d = 0; d < 7; d++) { const t = new Date(mon); t.setDate(mon.getDate() + w * 7 + d); const k = ds(t), s = A.log.some(l => l.d === k), tk = !!S.pd[k + 'tank'];
    c += `<i class="${k > td ? 'f' : s && tk ? 'b' : s ? 's' : tk ? 't' : ''}"></i>`; } cols.push(`<div>${c}</div>`); }
  return `<div class="heat">${cols.join('')}</div><p class="tip"><span class="lg s"></span> séance &nbsp; <span class="lg t"></span> tank</p>`;
}
function recList() {
  const best = {}; PA().log.forEach(l => l.ex.forEach(v => v.sets.forEach(s => { const b = best[v.id]; if (!b || s.r > b.r || (s.r === b.r && bandIx(s.b) > bandIx(b.b))) best[v.id] = { n:v.n, r:s.r, b:s.b, d:l.d }; })));
  const L = Object.values(best).sort((x, y) => y.r - x.r);
  return L.length ? L.map(v => `<div class="rec"><i>▲</i><span style="flex:1">${v.n}</span><b>${v.r} reps${v.b ? ' · ' + v.b : ''}</b></div>`).join('') : '<p class="tip">Fais ta première séance : tes records apparaîtront ici.</p>';
}
function pg() {
  if (!PAOK) return `<p class="tip">Le fichier programme-adrien.js est introuvable.</p>`;
  const A = PA(), st = streaks(), B = bdAll(), on = B.filter(b => b.on).length, P = PROG_ADRIEN;
  const hist = A.log.slice(-10).reverse().map(l => `<details class="more"><summary>${dfr(l.d)} · ${(P.seances[l.k] || {}).nom || l.k}${l.dl ? ' (allégée)' : ''}</summary>
    ${l.ex.map(v => `<p><b style="color:var(--tx)">${v.n}</b><br>${v.sets.map(s => s.r + (s.b ? ' (' + s.b + ')' : '')).join(' · ')}</p>`).join('')}</details>`).join('');
  return `<div class="stat"><div><b>${A.log.length}</b><small>séances</small></div><div><b>${st.cur}</b><small>semaine${st.cur > 1 ? 's' : ''} de suite</small></div><div><b>${st.best}</b><small>meilleure série</small></div></div>
    <h3>Régularité <small>8 semaines</small></h3>${heat()}
    <h3>Tes records</h3>${recList()}
    <h3>Trophées <small>${on} sur ${B.length}</small></h3>
    <div class="bg">${B.map(b => `<div class="${b.on ? 'on' : 'off'}"><div class="md">${SUN(12, 46, 34)}<span>${b.ic}</span></div><b>${b.n}</b></div>`).join('')}</div>
    <h3>Courbes</h3>${paProgress()}
    ${det('hist', `Historique (${A.log.length} séance${A.log.length > 1 ? 's' : ''})`, hist || '<p class="tip">Rien pour l\'instant.</p>')}`;
}
function set() {
  const A = PAOK ? PA() : null;
  return `<h3 style="margin-top:8px">Thème</h3><div class="chips">${[['dark', 'Sombre'], ['light', 'Clair'], ['auto', 'Auto']].map(([k, t]) => `<button class="chip ${(S.th || 'dark') === k ? 'on' : ''}" onclick="setTheme('${k}')">${t}</button>`).join('')}</div>
    ${PAOK ? `<h3>Programme</h3><section class="card">${A.start ? `<div class="nr"><span>Date de début</span><input type="date" value="${A.start}" onchange="paSetStart(this.value)"></div>` : `<p class="tip" style="margin:0 0 8px">Le programme n'est pas activé.</p><button class="ghost" style="margin:0" onclick="paActivate()">Activer le programme</button>`}
      <div class="nr"><span>Exercice optionnel (séance C)</span><button class="sw ${A.opt ? 'on' : ''}" onclick="paTogOpt()" aria-label="Exercice optionnel"></button></div>
      ${A.start ? `<button class="ghost" onclick="paStop()">Arrêter le programme</button>` : ''}</section>${sbCard()}` : ''}
    ${PAOK ? bkCard() : ''}`;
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
  save(); toast('⚖️ Poids enregistré'); bdCheck(); draw();
}
const nuDelW = d => { const A = PA(); A.weights = A.weights.filter(x => x.d !== d); save(); draw(); };
function nuApply(g) {
  const A = PA(), t = new Date(); t.setDate(t.getDate() + 1);
  A.riceAdj += g; A.adjDate = ds(t);           // la moyenne repart de zéro à partir de demain
  save(); toast('🍚 Riz ajusté : ' + (A.riceAdj > 0 ? '+' : '') + A.riceAdj + ' g par repas'); draw();
}
const nuReset = () => { const A = PA(); A.riceAdj = 0; A.adjDate = null; save(); draw(); };
function nutri() {
  if (!PAOK) return `<p class="tip">Le fichier programme-adrien.js est introuvable.</p>`;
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
  return `<section class="card"><small>Cible par jour</small><p style="margin:2px 0 0"><b>${N.cible}</b></p></section>
    ${(N.prepJours || []).includes(dow) ? `<div class="banner">🍳 <b>Jour de préparation :</b> cuis tes repas pour les prochains jours.</div>` : ''}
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
const OPN = { pg:true, bk:true };      // état ouvert / fermé des sections repliables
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
  return `<div class="topbar"><span style="width:44px"></span><small>Tempo · ${e ? exLabel(e) : ''}</small><button class="x" onclick="tpQuit()" aria-label="Fermer">${ICO.x}</button></div>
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
  const band = o.band ? `<rect x="${L}" y="${Y(o.band[1])}" width="${W - L - R}" height="${Y(o.band[0]) - Y(o.band[1])}" style="fill:var(--ac,#2f9e6b);opacity:.14"/>` : '';
  const dots = pts.map((p, i) => `<circle cx="${X(i)}" cy="${Y(p.y)}" r="3.5" style="fill:${p.dl ? '#ffd24a' : 'var(--ac,#2f9e6b)'}"/>${p.t ? `<text x="${X(i)}" y="${H - 20}" text-anchor="middle" style="fill:var(--mu,#8e8b86);font-size:9px">${p.t}</text>` : ''}`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Courbe de progression" style="width:100%;height:auto;display:block">${grid}${band}
    <polyline points="${pts.map((p, i) => X(i) + ',' + Y(p.y)).join(' ')}" style="fill:none;stroke:var(--ac,#2f9e6b);stroke-width:2.5;stroke-linejoin:round"/>${dots}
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
  return det('pg', '📈 Progression', `<div class="seg sc" style="margin-bottom:8px">${ids.map(id => `<button class="chip ${id === PGX ? 'on' : ''}" onclick="paPick('${id}')">${paName(id)}</button>`).join('')}</div>
    ${s.length > 1 ? `${chart(s)}<p class="tip" style="margin:4px 0">Reps moyennes par série. Lettres : élastique (L léger, M moyen, F fort, TF très fort, D doublé). Point jaune : semaine allégée.</p>
      <p class="tip" style="margin:0">${s.length} séances · meilleure série : ${Math.max(...s.map(v => v.best))} reps · évolution : ${gain > 0 ? '+' : ''}${fr1(gain)} rep</p>`
      : `<p class="tip">Refais cet exercice une fois de plus pour voir la courbe.</p>`}`);
}

/* 1) Sauvegarde et restauration (texte à copier, à garder dans une note ou un message) */
const BK = 'MUSCU1:';
const bkText = () => BK + JSON.stringify({ tank:S.tank, saved:S.saved, rt:S.rt, pd:S.pd, pa:S.pa, th:S.th });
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
  ['tank', 'saved', 'rt', 'pd', 'th'].forEach(k => { if (o[k] !== undefined) S[k] = o[k]; });
  S.pa = o.pa; normTank(); paDefaults(); save(); toast('✅ Sauvegarde restaurée'); draw();
}
const bkCard = () => det('bk', '💾 Sauvegarde', `<p class="tip">Tes données sont dans le téléphone : si tu désinstalles l'appli, elles disparaissent. Copie ta sauvegarde et garde-la dans une note ou un message à toi-même.</p>
  <p class="tip">Dernière sauvegarde : ${PA().bk ? dfr(PA().bk) : 'jamais'}</p>
  <button class="big" onclick="bkCopy()">📋 Copier ma sauvegarde</button>
  ${navigator.share ? `<button class="ghost" onclick="bkShare()">📤 Partager / envoyer</button>` : ''}
  <p class="tip" style="margin-bottom:4px">Restaurer : colle ici une sauvegarde, puis touche Restaurer.</p>
  <textarea id="bkin" rows="3" placeholder="MUSCU1:…"></textarea><button class="ghost" onclick="bkRestore()">📥 Restaurer</button>`);
const bkNag = () => { const A = PA(); return A.log.length >= 3 && (!A.bk || dayDiff(A.bk, todayS()) > 14) ? `<div class="banner" onclick="go('set')">💾 <b>Pense à sauvegarder</b> tes séances (Moi › Réglages › Sauvegarde).</div>` : ''; };

/* ---------- Démarrage ---------- */
setTheme();
if (PAOK && !PA().bd) bdCheck(true);        // trophées déjà acquis avant cette version : enregistrés sans notification
if (PAOK && PA().draft && PA().draft.t0 === undefined) PA().draft.t0 = Date.now();
draw();
{ const sp = $('#splash'); if (sp) { sp.querySelector('.sun').outerHTML = SUN(16, 46, 34).replace('class="sun s"', 'class="sun"').replace('</svg>', '<circle r="30" fill="#2f9e6b"/></svg>'); setTimeout(() => sp.remove(), 1800); } }
