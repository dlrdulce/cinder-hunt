// Cinder Hunt game logic. Data lives in data.js, monster art in art.js.
const R = 7, C = 7, ASH = 5, EMPTY = -1;
const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const rnd = n => Math.floor(Math.random() * n);
const RANK_NAME = { low: 'Low', high: 'High', g: 'G' };

// ---------- State ----------
let fallMap = null;
let board, ice, php, shield, mhp, planIdx, plan, busy, sel, over, flash, run;
let burn, chill, poison, charge, stun, stunMax, stunned, stagger, pdmg, ptier, away, queue;
let mon = 'cinder', rank = 'low', weapon = 'plain', armor = 'none';
let stock = { scale: 0, claw: 0, parts: {}, crafted: [] };

try { const s = JSON.parse(localStorage.getItem('cinder-stock')); if (s) stock = Object.assign(stock, s); } catch (e) {}
try { const p = JSON.parse(localStorage.getItem('cinder-prefs')); if (p) { if (MONSTERS[p.mon]) mon = p.mon; if (RANK_NAME[p.rank]) rank = p.rank; if (WEAPONS[p.weapon]) weapon = p.weapon; if (ARMORS[p.armor]) armor = p.armor; } } catch (e) {}
if (!stock.parts) stock.parts = {};
if (!stock.crafted) stock.crafted = [];
if (!owned(weapon)) weapon = 'plain';
if (!owned(armor)) armor = 'none';

function saveStock() { try { localStorage.setItem('cinder-stock', JSON.stringify(stock)); } catch (e) {} }
function savePrefs() { try { localStorage.setItem('cinder-prefs', JSON.stringify({ mon, rank, weapon, armor })); } catch (e) {} }

const M = () => MONSTERS[mon];
const RK = () => M().ranks[rank];
const W = () => WEAPONS[weapon];
const A = () => ARMORS[armor];
const maxHp = () => 50 + (A().hp || 0);
const need = (i, k) => Math.round(RK().hp * M().parts[i].f * TIER_MULT[k - 1]);  // damage to reach tier k (1-3)
const partOf = c => c <= 1 ? 0 : c <= 4 ? 1 : 2;
const burnDmg = () => A().burnHalf ? Math.ceil(RK().dot / 2) : RK().dot;
function owned(k) { const it = WEAPONS[k] || ARMORS[k]; return !it.craft || stock.crafted.includes(k); }

// ---------- Board ----------
const randTile = () => rnd(5);
const grid = v => Array.from({ length: R }, () => Array(C).fill(v));
function makeBoard() {
  ice = grid(false);
  do { board = Array.from({ length: R }, () => Array.from({ length: C }, randTile)); }
  while (findMatches().length || !hasMove());
}
function findMatches() {
  const runs = [];
  for (let r = 0; r < R; r++) { let c = 0; while (c < C) { const t = board[r][c]; if (t < 0 || t >= ASH) { c++; continue; } let e = c; while (e + 1 < C && board[r][e + 1] === t) e++; if (e - c + 1 >= 3) { const cells = []; for (let i = c; i <= e; i++) cells.push([r, i]); runs.push({ t, cells, vert: false }); } c = e + 1; } }
  for (let c = 0; c < C; c++) { let r = 0; while (r < R) { const t = board[r][c]; if (t < 0 || t >= ASH) { r++; continue; } let e = r; while (e + 1 < R && board[e + 1][c] === t) e++; if (e - r + 1 >= 3) { const cells = []; for (let i = r; i <= e; i++) cells.push([i, c]); runs.push({ t, cells, vert: true }); } r = e + 1; } }
  return runs;
}
function swap(a, b, c, d) { const t = board[a][b]; board[a][b] = board[c][d]; board[c][d] = t; }
function hasMove() {
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (ice[r][c]) continue;
    if (c + 1 < C && !ice[r][c + 1]) { swap(r, c, r, c + 1); const m = findMatches().length; swap(r, c, r, c + 1); if (m) return true; }
    if (r + 1 < R && !ice[r + 1][c]) { swap(r, c, r + 1, c); const m = findMatches().length; swap(r, c, r + 1, c); if (m) return true; }
  }
  return false;
}
function reshuffle() {
  let tries = 0;
  do {
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (board[r][c] !== ASH) board[r][c] = randTile();
    if (++tries > 60) ice = grid(false);
  } while ((findMatches().length || !hasMove()) && tries < 200);
  log('No moves left. The board reshuffles.');
}
// Drops tiles into gaps and records how far each one fell, so render() can animate the fall.
function gravity() {
  fallMap = grid(0);
  for (let c = 0; c < C; c++) {
    const col = [];
    for (let r = R - 1; r >= 0; r--) if (board[r][c] !== EMPTY) col.push([board[r][c], ice[r][c], r]);
    const fresh = R - col.length;
    for (let r = R - 1, i = 0; r >= 0; r--, i++) {
      if (i < col.length) { board[r][c] = col[i][0]; ice[r][c] = col[i][1]; fallMap[r][c] = r - col[i][2]; }
      else { board[r][c] = randTile(); ice[r][c] = false; fallMap[r][c] = fresh; }
    }
  }
}

// ---------- Game feel ----------
function floatText(txt, cls, x, y) {
  const w = $('arenaWrap'); if (!w || !w.appendChild) return;
  const e = document.createElement('div');
  e.className = 'float ' + cls; e.textContent = txt;
  e.style.left = (x + rnd(8) - 4) + '%'; e.style.top = (y + rnd(8) - 4) + '%';
  w.appendChild(e); setTimeout(() => e.remove(), 950);
}
const monX = () => 62, monY = () => away && M().evade.kind === 'fly' ? 14 : away ? 55 : 32;
function hurtFloat(x) {
  if (x < 0) floatText('MISS', 'miss', 14, 34);
  else if (x > 0) { floatText('-' + x, 'hurt' + (x >= 10 ? ' big' : ''), 14, 40); if (x >= 10) anim('arenaWrap', 'shake', 380); }
  else floatText('BLOCKED', 'shield', 14, 40);
}
function combo(chain) { const e = $('combo'); if (!e) return; e.textContent = 'COMBO x' + chain + '!'; anim('combo', 'show', 820); }
// Slides two tiles into each other's place before the board re-renders.
async function slide(a, b, c, d) {
  const k = $('board').children, e1 = k && k[a * C + b], e2 = k && k[c * C + d];
  if (!e1 || !e2 || !e1.getBoundingClientRect) return;
  const r1 = e1.getBoundingClientRect(), r2 = e2.getBoundingClientRect(), dx = r2.left - r1.left, dy = r2.top - r1.top;
  [e1, e2].forEach(e => { e.style.transition = 'transform .14s ease'; e.style.zIndex = 2; });
  e1.style.transform = 'translate(' + dx + 'px,' + dy + 'px)'; e2.style.transform = 'translate(' + (-dx) + 'px,' + (-dy) + 'px)';
  await sleep(150);
}

// ---------- Hunt ----------
function newHunt() {
  makeBoard();
  php = maxHp(); shield = 0; mhp = RK().hp; planIdx = 0; busy = false; sel = null; over = false; flash = null;
  run = { scale: 0, claw: 0 }; burn = 0; chill = 0; poison = 0; charge = 0; stun = 0; stunMax = 6; stunned = false; stagger = 0; away = false; queue = [];
  pdmg = [0, 0, 0]; ptier = [0, 0, 0];
  $('over').className = 'over'; $('log').innerHTML = '';
  setArt();
  log(RANK_NAME[rank] + ' Rank ' + M().name + ' appears. Weak to ' + ELEMENT_ICON[M().weak] + '.');
  savePrefs(); planNext(); render();
}
function log(t) { const d = document.createElement('div'); d.textContent = t; const l = $('log'); l.prepend(d); while (l.children.length > 5) l.lastChild.remove(); }
function anim(id, cls, ms = 450) { const e = $(id); if (!e) return; e.classList.remove(cls); if (e.getBoundingClientRect) e.getBoundingClientRect(); e.classList.add(cls); setTimeout(() => e.classList.remove(cls), ms); }
function pulse(id, ms = 600) { const e = $(id); if (!e) return; e.classList.add('show'); setTimeout(() => e.classList.remove('show'), ms); }

async function resolveAll(st) {
  let chain = 0;
  for (;;) {
    const runs = findMatches(); if (!runs.length) break; chain++;
    const mult = 1 + 0.25 * (chain - 1), clear = new Set(), d0 = st.dmg, h0 = st.heal, s0 = st.shield;
    if (chain >= 2) combo(chain);
    for (const rn of runs) {
      const n = rn.cells.length; rn.cells.forEach(([r, c]) => clear.add(r + ',' + c));
      if (rn.t === 0) {
        const w = W();
        let d = n * w.per;
        if (w.slash && n >= 4) { d += w.slash; st.slash++; }
        if (w.element && w.element === M().weak) { d *= 1.3; st.weak = 1; }
        if (chill > 0) d *= 0.5;
        if (ptier[1] >= 2) d *= 1.15;
        if (away) { d *= 0.3; st.away = 1; }
        d = Math.round(d * mult); mhp -= d; st.dmg += d;
        if (!away) rn.cells.forEach(([r, c]) => { pdmg[partOf(c)] += d * w.part / n; });
        if (w.poison) st.atk++;
        if (w.stun && rn.vert) st.stun += n * w.stun;
      }
      if (rn.t === 1) { const s = n * 3; shield = Math.min(20, shield + s); st.shield += s; }
      if (rn.t === 2) { const h = n * 2; php = Math.min(maxHp(), php + h); st.heal += h; if (burn > 0 || chill > 0) { burn = 0; chill = 0; st.cured = 1; } }
      if (rn.t === 3) { const m = n + (n >= 4 ? 1 : 0); run.scale += m; st.scale += m; }
      if (rn.t === 4) { const m = n + (n >= 4 ? 1 : 0); run.claw += m; st.claw += m; }
    }
    for (let p = 0; p < 3; p++) while (ptier[p] < 3 && pdmg[p] >= need(p, ptier[p] + 1)) tierUp(p, st);
    // Matches clear neighboring ash and thaw neighboring ice.
    [...clear].forEach(k => {
      const [r, c] = k.split(',').map(Number);
      [[1, 0], [-1, 0], [0, 1], [0, -1]].forEach(([dr, dc]) => {
        const rr = r + dr, cc = c + dc;
        if (rr < 0 || rr >= R || cc < 0 || cc >= C) return;
        if (board[rr][cc] === ASH && !clear.has(rr + ',' + cc)) { clear.add(rr + ',' + cc); st.ash++; }
        else if (ice[rr][cc] && !clear.has(rr + ',' + cc)) { ice[rr][cc] = false; st.thaw++; }
      });
    });
    const sd = st.dmg - d0;
    if (sd) { floatText('-' + sd, 'dmg' + (sd >= 15 ? ' big' : ''), monX(), monY()); if (sd >= 15) anim('arenaWrap', 'shake', 380); }
    if (st.heal - h0) floatText('+' + (st.heal - h0), 'heal', 14, 30);
    if (st.shield - s0) floatText('+' + (st.shield - s0) + ' 🛡️', 'shield', 14, 22);
    flash = clear; render(); await sleep(260);
    clear.forEach(k => { const [r, c] = k.split(',').map(Number); if (ice[r][c]) st.thaw++; board[r][c] = EMPTY; ice[r][c] = false; });
    flash = null; gravity(); render(); await sleep(240);
  }
  if (st.atk) { charge += st.atk; while (charge >= 3) { charge -= 3; poison = 3; st.pois = 1; } }
  if (st.stun && !stunned && !stagger) { stun += st.stun; if (stun >= stunMax) { stun = 0; stunMax += 3; stunned = true; st.stunned = 1; } }
  if (away && (stunned || stagger)) { away = false; queue = []; st.grounded = 1; planNext(); }
  return chain;
}
function tierUp(p, st) {
  const k = ++ptier[p], P = M().parts[p];
  st.breaks.push(P.n + ' ' + k + '/3: ' + P.tiers[k - 1]);
  const t = $('burst' + p).querySelector('text'); if (t) t.textContent = k === 3 ? 'STAGGER!' : 'BREAK ' + k + '/3';
  pulse('burst' + p, 1100); anim(['mhead', 'mbody', 'mtail'][p], 'hit');
  if (p === 2 && k === 2 && (plan.type === 'sweep' || plan.type === 'gust')) plan.type = 'strike';
  if (k === 2 && M().evade.lostWith === p && plan.type === 'evade') plan.type = 'strike';
  if (k === 3) { stagger = 2 + rnd(2); stunned = false; st.stagger = stagger; }
}
const newStats = () => ({ dmg: 0, shield: 0, heal: 0, scale: 0, claw: 0, slash: 0, ash: 0, thaw: 0, atk: 0, stun: 0, cured: 0, pois: 0, weak: 0, stunned: 0, stagger: 0, away: 0, grounded: 0, breaks: [] });

function planNext() {
  let type;
  if (queue.length) type = queue.shift();
  else { const cyc = RK().cycle; type = cyc[planIdx % cyc.length]; planIdx++; }
  if (type === 'evade' && M().evade.lostWith !== undefined && ptier[M().evade.lostWith] >= 2) type = 'strike';
  if ((type === 'sweep' || type === 'gust') && ptier[2] >= 2) type = 'strike';
  const rows = [], cells = new Set();
  const want = type === 'burn1' || type === 'blizzard' ? 1 : type === 'burn2' ? 2 : 0;
  while (rows.length < want) { const r = rnd(R); if (!rows.includes(r)) rows.push(r); }
  if (type === 'freeze') {
    const open = []; for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) if (board[r][c] !== ASH && !ice[r][c]) open.push(r + ',' + c);
    while (cells.size < RK().freeze && open.length) cells.add(open.splice(rnd(open.length), 1)[0]);
  }
  plan = { type, rows, cells };
}
// Returns damage taken, or -1 if the attack missed (head scarred at tier 2+).
function hit(d, ignoreShield) {
  if (ptier[0] >= 2 && Math.random() < .25) return -1;
  let take = d;
  if (!ignoreShield) { const a = Math.min(shield, d); shield -= a; take = d - a; }
  php -= take; return take;
}
function teleText() {
  const d = RK().dmg, rows = plan.rows.map(r => r + 1).join(' and '), after = x => ' (you would take ' + Math.max(0, x - shield) + ' after your shield)';
  switch (plan.type) {
    case 'strike': return '<b>' + M().strike + '</b>: hits for ' + d + after(d) + '.';
    case 'breath': return '<b>Fire Breath</b>: sets you ablaze for 3 turns, ' + burnDmg() + ' damage per turn. Match 🌿 to cure it.';
    case 'burn1': case 'burn2': return '<b>Ember Breath</b>: burns row ' + rows + ' to ash. Ash cannot be matched. Match next to it to clear it.';
    case 'sweep': return '<b>Tail Sweep</b>: hits for ' + d + ', ignores your shield and breaks it.';
    case 'rage': return '<b>Rage</b>: hits for ' + (d * 2) + after(d * 2) + '.';
    case 'freeze': return '<b>Frost Bite</b>: freezes the ' + plan.cells.size + ' outlined tiles. Frozen tiles can\'t be swapped. Match them or next to them to thaw.';
    case 'chill': { const x = Math.round(d * 0.6); return '<b>Frost Breath</b>: hits for ' + x + after(x) + (A().chillImmune ? '. Your armor blocks the Chill.' : ' and chills you for 2 turns (attacks deal half). Match 🌿 to cure.'); }
    case 'gust': return '<b>Wing Gust</b>: hits for ' + d + ', ignores your shield and breaks it.';
    case 'evade': { const e = M().evade, fly = e.kind === 'fly'; return '<b>' + e.names[0] + '</b>: ' + M().name + (fly ? ' flies out of reach' : ' digs underground') + ' for 2 turns. Your attacks deal only 30% and can\'t hit its parts, then it lands with ' + e.names[2] + ' for ' + (d * 2) + '. Build shield! A stun knocks it ' + (fly ? 'down' : 'out') + '.' + (e.lostWith !== undefined ? ' Breaking its ' + M().parts[e.lostWith].n.toLowerCase() + ' to 2/3 grounds it for good.' : ''); }
    case 'evmid': { const x = Math.round(d * 0.6); return '<b>' + M().evade.names[1] + '</b> (out of reach): hits for ' + x + after(x) + '.'; }
    case 'evend': return '<b>' + M().evade.names[2] + '</b>: lands for ' + (d * 2) + after(d * 2) + '. Last chance to build shield, or stun it to cancel!';
    case 'blizzard': return '<b>Blizzard</b>: freezes all of row ' + rows + ' and hits for ' + d + after(d) + '.';
  }
}
async function monsterTurn() {
  await sleep(450);
  if (poison > 0) { mhp -= 3; poison--; floatText('-3 ☠️', 'poison', monX(), monY()); log('Poison eats at ' + M().name + ' for 3.'); render(); if (mhp <= 0) return win(); await sleep(300); }
  if (burn > 0) { const bd = burnDmg(); php -= bd; burn--; floatText('-' + bd + ' 🔥', 'hurt', 14, 40); log('You burn for ' + bd + (burn ? '' : ' (the flames die out)') + '.'); render(); if (php <= 0) return lose(); await sleep(300); }
  if (chill > 0) { chill--; if (!chill) log('The chill wears off.'); }
  if (stagger > 0) {
    stagger--; anim('monAnim', 'hit');
    log(M().name + ' is staggered and can\'t move! (' + (stagger ? stagger + ' more turn' + (stagger > 1 ? 's' : '') : 'it recovers next turn') + ')');
    busy = false; render(); return;
  }
  if (stunned) {
    stunned = false; anim('monAnim', 'hit');
    log(M().name + ' is stunned and loses its turn! Its ' + plan.type.replace(/\d/, '') + ' move is delayed.');
    busy = false; render(); return;
  }
  const d = RK().dmg, t = plan.type;
  if (['breath', 'burn1', 'burn2', 'chill', 'freeze', 'blizzard'].includes(t)) { pulse('breath', 700); anim('monAnim', 'hit'); }
  if (['strike', 'sweep', 'rage', 'gust'].includes(t)) { anim('monAnim', 'lunge2'); anim('hunterAnim', 'hit'); }
  const took = x => { hurtFloat(x); return x < 0 ? 'it misses! (scarred eye)' : 'you take ' + x; };
  if (t === 'strike') log(M().strike + ': ' + took(hit(d)) + '.');
  if (t === 'breath') { burn = 3; log('Fire Breath! You are burning. Match 🌿 to cure it.'); }
  if (t === 'burn1' || t === 'burn2') { plan.rows.forEach(r => { for (let c = 0; c < C; c++) { board[r][c] = ASH; ice[r][c] = false; } }); log('Ember Breath! Row ' + plan.rows.map(r => r + 1).join(' and ') + ' turns to ash.'); }
  if (t === 'sweep') { const x = hit(d, true); if (x >= 0) shield = 0; log('Tail Sweep: ' + took(x) + (x >= 0 ? ' and your shield breaks.' : '')); }
  if (t === 'rage') log('Rage! ' + took(hit(d * 2)) + '.');
  if (t === 'freeze') { plan.cells.forEach(k => { const [r, c] = k.split(',').map(Number); if (board[r][c] !== ASH) ice[r][c] = true; }); log('Frost Bite! ' + plan.cells.size + ' tiles freeze solid.'); }
  if (t === 'chill') { const x = hit(Math.round(d * 0.6)); if (x >= 0 && !A().chillImmune) chill = 2; log('Frost Breath: ' + took(x) + (x < 0 ? '' : A().chillImmune ? '. Your armor shrugs off the chill.' : ' and you are chilled.')); }
  if (t === 'gust') { const x = hit(d, true); if (x >= 0) shield = 0; log('Wing Gust: ' + took(x) + (x >= 0 ? ' and your shield breaks.' : '')); }
  if (t === 'evade') { away = true; queue = ['evmid', 'evend']; log(M().evade.names[0] + '! ' + M().name + (M().evade.kind === 'fly' ? ' takes to the sky.' : ' burrows underground.')); }
  if (t === 'evmid') log(M().evade.names[1] + ': ' + took(hit(Math.round(d * 0.6))) + '.');
  if (t === 'evend') { away = false; anim('monAnim', 'lunge2'); anim('hunterAnim', 'hit'); log(M().evade.names[2] + '! ' + took(hit(d * 2)) + '.'); }
  if (t === 'blizzard') { plan.rows.forEach(r => { for (let c = 0; c < C; c++) if (board[r][c] !== ASH) ice[r][c] = true; }); log('Blizzard! Row ' + (plan.rows[0] + 1) + ' freezes; ' + took(hit(d)) + '.'); }
  render();
  if (php <= 0) return lose();
  if (!hasMove()) reshuffle();
  planNext(); busy = false; render();
}

async function tap(r, c) {
  if (busy || over) return;
  if (!sel) { sel = [r, c]; render(); return; }
  const [sr, sc] = sel;
  if (sr === r && sc === c) { sel = null; render(); return; }
  if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) { sel = [r, c]; render(); return; }
  sel = null;
  if (ice[sr][sc] || ice[r][c]) { log('That tile is frozen. Match it or next to it to thaw it.'); render(); return; }
  busy = true;
  await slide(sr, sc, r, c);
  swap(sr, sc, r, c); render();
  if (!findMatches().length) { await slide(sr, sc, r, c); swap(sr, sc, r, c); render(); log('No match there. Try another swap.'); busy = false; return; }
  const st = newStats();
  const chain = await resolveAll(st);
  if (st.dmg) { anim('hunterAnim', 'lunge'); anim('monAnim', 'hit'); }
  const bits = [];
  if (st.dmg) bits.push(st.dmg + ' damage' + (st.slash ? ' (Power Slash!)' : '') + (st.weak ? ' (weak point ' + ELEMENT_ICON[M().weak] + ')' : ''));
  if (st.shield) bits.push('+' + st.shield + ' shield'); if (st.heal) bits.push('+' + st.heal + ' HP');
  if (st.scale) bits.push('+' + st.scale + ' ore'); if (st.claw) bits.push('+' + st.claw + ' shard');
  if (st.ash) bits.push(st.ash + ' ash cleared'); if (st.thaw) bits.push(st.thaw + ' tiles thawed');
  if (st.away) bits.push('(out of reach: 30% damage)');
  if (st.grounded) bits.push(M().name + (M().evade.kind === 'fly' ? ' is knocked out of the sky!' : ' is knocked out of the ground!'));
  if (st.breaks.length) bits.push(st.breaks.join('; ') + '!');
  if (st.stagger) { bits.push(M().name + ' is STAGGERED for ' + st.stagger + ' turns!'); const t = $('stunBanner').querySelector('text'); if (t) t.textContent = '💥 STAGGERED!'; pulse('stunBanner', 1800); }
  if (st.pois) bits.push(M().name + ' is poisoned!'); if (st.cured) bits.push('status cured');
  if (st.stunned) { bits.push(M().name + ' is STUNNED!'); const t = $('stunBanner').querySelector('text'); if (t) t.textContent = '💫 STUNNED!'; pulse('stunBanner', 1600); anim('monAnim', 'hit'); }
  log('You: ' + bits.join(', ') + (chain > 1 ? ' (' + chain + 'x cascade)' : '') + '.');
  if (mhp <= 0) return win();
  await monsterTurn();
}

function win() {
  over = true; busy = false; const w = DROP_WEIGHTS[rank];
  stock.scale += run.scale; stock.claw += run.claw;
  const lines = M().parts.map((P, i) => {
    const tier = ptier[i];
    const rolls = 1 + tier + (tier === 0 && pdmg[i] >= need(i, 1) / 2 ? 1 : 0);
    const rare = tier === 3 ? w[2] * 2 : w[2];
    const got = [];
    for (let k = 0; k < rolls; k++) { const x = rnd(100); got.push(x < rare ? 2 : x < rare + w[1] ? 1 : 0); }
    if (tier >= 2 && Math.max(...got) < 1) got[0] = 1;
    const cnt = {};
    got.forEach(t => { const nm = P.items[t]; stock.parts[nm] = (stock.parts[nm] || 0) + 1; const lab = (t === 2 ? '💎 ' : t === 1 ? '★ ' : '') + nm; cnt[lab] = (cnt[lab] || 0) + 1; });
    return '<div><b>' + P.n + '</b> ' + tier + '/3, ' + rolls + ' roll' + (rolls > 1 ? 's' : '') + ': ' + Object.entries(cnt).map(([k, v]) => k + ' x' + v).join(', ') + '</div>';
  });
  saveStock(); render(); renderForge();
  const o = $('over');
  o.innerHTML = '<h2>Hunt complete!</h2>' + lines.join('') + '<div style="font-size:13px">Harvested: ◆ ' + run.scale + ' Ember Ore, ▲ ' + run.claw + ' Bone Shard</div><div style="font-size:12px;opacity:.8">Each damage tier adds a roll. Tier 2 guarantees a ★ or better; tier 3 doubles the 💎 chance. Open ⚒️ Forge to craft gear.</div><button id="o1">Hunt again</button>';
  o.className = 'over show'; $('o1').onclick = newHunt;
}
function lose() {
  over = true; busy = false; render(); const o = $('over');
  o.innerHTML = '<h2>Hunt failed</h2><div>You were carted. The ore and shards from this hunt are lost, and you get no part drops. Build shield before big hits, and cure burn or chill with 🌿.</div><button id="o2">Retry</button>';
  o.className = 'over show'; $('o2').onclick = newHunt;
}

// ---------- Forge ----------
function have(m) { return m === 'ore' ? stock.scale : m === 'shard' ? stock.claw : (stock.parts[m] || 0); }
const mname = m => m === 'ore' ? '◆ Ember Ore' : m === 'shard' ? '▲ Bone Shard' : m;
const canCraft = r => Object.entries(r.need).every(([m, q]) => have(m) >= q);
function craft(k) {
  const r = RECIPES.find(x => x.k === k); if (!r || owned(k) || !canCraft(r) || busy) return;
  Object.entries(r.need).forEach(([m, q]) => { if (m === 'ore') stock.scale -= q; else if (m === 'shard') stock.claw -= q; else stock.parts[m] -= q; });
  stock.crafted.push(k); saveStock();
  if (WEAPONS[k]) weapon = k; else armor = k;
  newHunt(); log('Forged ' + (WEAPONS[k] || ARMORS[k]).n + '! It is now equipped.'); renderForge();
}
function giveTest() {
  stock.scale += 20; stock.claw += 20;
  Object.values(MONSTERS).forEach(m => m.parts.forEach(P => P.items.forEach(it => stock.parts[it] = (stock.parts[it] || 0) + 3)));
  saveStock(); render(); renderForge();
}
function renderForge() {
  const f = $('forge'); if (!f.classList.contains('open')) return;
  f.innerHTML = '<h3>⚒️ Forge</h3>' + RECIPES.map(r => {
    const it = WEAPONS[r.k] || ARMORS[r.k], own = owned(r.k);
    return '<div class="rec"><div class="top"><b>' + it.n + ' <span style="font-weight:400;color:var(--mute);font-size:12px">' + r.type + '</span></b><button data-k="' + r.k + '"' + (own || !canCraft(r) ? ' disabled' : '') + '>' + (own ? 'Owned' : 'Craft') + '</button></div><div class="eff">' + it.desc + '</div><div class="need">' + Object.entries(r.need).map(([m, q]) => '<span class="' + (have(m) >= q ? 'ok' : 'no') + '">' + mname(m) + ' ' + have(m) + '/' + q + '</span>').join(' · ') + '</div></div>';
  }).join('') + '<button class="dbg" id="dbg">Prototype only: add test materials</button>';
}

// ---------- Rendering ----------
function setArt() {
  $('monSlot').innerHTML = ART[mon];
  $('monAnim').style.setProperty('--brk', M().broken);
  $('b1').setAttribute('fill', M().breath[0]); $('b2').setAttribute('fill', M().breath[1]);
  $('arena').classList.toggle('ice', M().element === 'ice');
}
function render() {
  const b = $('board'); b.innerHTML = '';
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    const v = board[r][c], e = document.createElement('button');
    const warn = !over && (plan.rows.includes(r) || plan.cells.has(r + ',' + c));
    e.className = 'tile' + (sel && sel[0] === r && sel[1] === c ? ' sel' : '') + (warn ? ' warn' : '') + (ice[r][c] ? ' ice' : '') + (flash && flash.has(r + ',' + c) ? ' clr' : '') + (fallMap && fallMap[r][c] > 0 ? ' fall' : '');
    if (fallMap && fallMap[r][c] > 0) e.style.setProperty('--f', fallMap[r][c]);
    e.style.background = v >= 0 ? TILES[v].c : 'transparent'; e.textContent = v >= 0 ? TILES[v].g : '';
    e.onclick = () => tap(r, c); b.appendChild(e);
  }
  fallMap = null;
  const mm = RK().hp, w = W();
  $('mname').textContent = M().name + ' ' + ELEMENT_ICON[M().element] + '  ·  weak to ' + ELEMENT_ICON[M().weak];
  $('mfill').style.width = Math.max(0, mhp / mm * 100) + '%'; $('pfill').style.width = Math.max(0, php / maxHp() * 100) + '%';
  $('mtxt').textContent = Math.max(0, mhp) + ' / ' + mm + (poison ? '  ☠️' + poison : '') + (stunned ? '  💫 stunned' : '') + (stagger ? '  💥 staggered' : '');
  $('stunRow').style.display = w.stun ? '' : 'none';
  $('stunRow').classList.toggle('full', stunned);
  $('stunTxt').textContent = stunned ? 'STUNNED' : Math.floor(stun) + ' / ' + stunMax;
  $('stunFill').style.width = (stunned ? 100 : Math.min(100, stun / stunMax * 100)) + '%';
  $('ptxt').textContent = Math.max(0, php) + ' / ' + maxHp() + '  🛡️' + shield + (burn ? '  🔥' + burn : '') + (chill ? '  🥶' + chill : '') + '  ◆' + run.scale + ' ▲' + run.claw;
  $('wdesc').textContent = w.desc + (w.poison ? ' Charge: ' + '●'.repeat(charge) + '○'.repeat(3 - charge) : '') + (w.stun ? ' Stun: ' + Math.floor(stun) + '/' + stunMax + '.' : '') + (A().desc ? ' | ' + A().desc : '');
  $('tele').innerHTML = over ? 'The hunt is over.' : stagger ? '💥 <b>Staggered!</b> ' + M().name + ' can\'t move for ' + stagger + ' more turn' + (stagger > 1 ? 's' : '') + '.<br>After that: ' + teleText() : stunned ? '💫 <b>Stunned!</b> ' + M().name + ' skips its next turn.<br>After that: ' + teleText() : 'Next monster move:<br>' + teleText();
  const pl = Object.entries(stock.parts).filter(([, v]) => v > 0).map(([k, v]) => k + ' x' + v).join(', ');
  $('stock').innerHTML = '<span><b>Bag:</b> ◆ Ember Ore ' + stock.scale + ' &nbsp; ▲ Bone Shard ' + stock.claw + (pl ? '<br><span style="font-size:12px;color:var(--mute)">' + pl + '</span>' : '') + '</span>';
  $('parts').innerHTML = M().parts.map((P, i) => {
    const k = ptier[i], lo = k ? need(i, k) : 0, pc = k >= 3 ? 100 : Math.min(100, (pdmg[i] - lo) / (need(i, k + 1) - lo) * 100);
    return '<div class="part' + (k ? ' brk' : '') + '" style="grid-column:span ' + (i === 1 ? 3 : 2) + '">' + P.n + ' ' + k + '/3<div class="pt"><div class="pf" style="width:' + pc + '%"></div></div></div>';
  }).join('');
  ['mhead', 'mbody', 'mtail'].forEach((id, i) => { const e = $(id); if (e) [1, 2, 3].forEach(k => e.classList.toggle('t' + k, ptier[i] >= k)); });
  $('flames').classList.toggle('show', burn > 0); $('frost').classList.toggle('show', chill > 0); $('bubbles').classList.toggle('show', poison > 0);
  $('stars').classList.toggle('show', stunned || stagger > 0);
  $('monSlot').classList.toggle('air', away && M().evade.kind === 'fly');
  $('monSlot').classList.toggle('under', away && M().evade.kind === 'burrow');
  $('hsword').style.display = w.cls === 'hammer' ? 'none' : ''; $('hhammer').style.display = w.cls === 'hammer' ? '' : 'none';
  $('hblade').setAttribute('fill', w.col); $('hhead').setAttribute('fill', w.col);
  $('htorso').setAttribute('fill', armor === 'mail' ? '#a8402a' : armor === 'rmail' ? '#4f8fc0' : '#2f6fb5');
  $('hpauld').style.display = armor === 'none' ? 'none' : '';
  $('monAnim').classList.toggle('dead', mhp <= 0); $('hunterAnim').classList.toggle('down', php <= 0);
  renderPickers();
}
function renderPickers() {
  const btn = (attr, k, label, on, ok) => '<button data-' + attr + '="' + k + '"' + (on ? ' class="on"' : '') + (ok ? '' : ' disabled') + '>' + (ok ? '' : '🔒 ') + label + '</button>';
  $('monsters').innerHTML = Object.entries(MONSTERS).map(([k, m]) => btn('m', k, m.name + ' ' + ELEMENT_ICON[m.element], k === mon, true)).join('');
  $('weapons').innerHTML = Object.entries(WEAPONS).map(([k, w]) => btn('w', k, w.n + (w.element ? ' ' + ELEMENT_ICON[w.element] : ''), k === weapon, owned(k))).join('');
  $('armors').innerHTML = Object.entries(ARMORS).map(([k, a]) => btn('a', k, a.n, k === armor, owned(k))).join('');
  document.querySelectorAll('#ranks button').forEach(x => x.classList.toggle('on', x.dataset.r === rank));
}
function renderNotes() {
  $('notesBody').innerHTML = CHANGELOG.map(e => '<div class="ver-entry"><h3>v' + e.v + ' · ' + e.title + '</h3><div class="d">' + e.date + '</div><ul>' + e.notes.map(n => '<li>' + n + '</li>').join('') + '</ul></div>').join('');
}

// ---------- Wiring ----------
const pick = (attr, fn) => e => { const v = e.target.dataset && e.target.dataset[attr]; if (v && !busy) fn(v); };
$('monsters').onclick = pick('m', v => { mon = v; newHunt(); });
$('ranks').onclick = pick('r', v => { rank = v; newHunt(); });
$('weapons').onclick = pick('w', v => { if (owned(v)) { weapon = v; newHunt(); } });
$('armors').onclick = pick('a', v => { if (owned(v)) { armor = v; newHunt(); } });
$('again').onclick = () => { if (!busy) newHunt(); };
$('forgeBtn').onclick = () => { $('forge').classList.toggle('open'); renderForge(); };
$('forge').onclick = e => { const k = e.target.dataset && e.target.dataset.k; if (k) craft(k); if (e.target.id === 'dbg') giveTest(); };
$('verBtn').textContent = '📜 v' + VERSION;
$('verBtn').onclick = () => { renderNotes(); $('notes').classList.add('show'); };
$('notesX').onclick = () => $('notes').classList.remove('show');
$('notes').onclick = e => { if (e.target.id === 'notes') $('notes').classList.remove('show'); };
newHunt();
