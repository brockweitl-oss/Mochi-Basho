// sweep.js -- developer tool. Runs every real heavy move against every real counter at several reaction times.
// node sweep.js [TUNE overrides k=v ...]     No randomness: Math.random is pinned, both wrestlers are scripted.
Math.random = () => 0.5;
const S = require('./sim.js');
for (const a of process.argv.slice(2)) { const [k, v] = a.split('='); if (k in S.GRIP) S.GRIP[k] = +v; else S.TUNE[k] = +v; }
const TIMINGS = [6, 12, 18, 24, 30]; // frames at 60 Hz before the defender reacts
const H = 2; // sim steps per 60 Hz frame
const toward = (w, k) => { w.sx = w.nx * k; w.sy = w.ny * k; };
// each move: { grip: hands the attacker holds going in, f(g, a, b, frame) called every frame }
const MOVES = {
  shove:        { grip: 0, tall: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'shove' }); toward(a, 0.8); a.pushing = f > 30; } },
  nodowa_shove: { grip: 0, tall: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'nodowa' }); if (f === 16) S.cmd(g, a, b, { t: 'shove' }); toward(a, 0.8); a.pushing = f > 46; } },
  thrusts:      { grip: 0, f(g, a, b, f) { if (f % 30 === 0 && f < 150) S.cmd(g, a, b, { t: 'thrust' }); toward(a, 0.7); } },
  steady_push:  { grip: 0, raw: 1, f(g, a, b, f) { toward(a, 1); a.pushing = true; } },
  pull_down:    { grip: 0, pre: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'slap' }); toward(a, f < 40 ? -0.4 : 0.6); a.pushing = f > 60; } },
  belt_throw:   { grip: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'side' }); toward(a, 0.4); a.pushing = f > 50; } },
  tug_throw:    { grip: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'tug', k: 'r' }); if (f === 8) S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'side' }); toward(a, 0.4); a.pushing = f > 50; } },
  belt_pull:    { grip: 1, pre: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'down' }); toward(a, f < 40 ? -0.3 : 0.5); a.pushing = f > 60; } },
  tug_twist:    { grip: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'tug', k: 'r' }); if (f === 8) S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'up' }); toward(a, 0.4); a.pushing = f > 50; } },
  bump_legthrow:{ grip: 2, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'thrust' }); if (f === 8) S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'fwd' }); toward(a, 0.5); a.pushing = f > 50; } },
  bump_trip:    { grip: 2, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'thrust' }); if (f === 8) S.cmd(g, a, b, { t: 'trip', dir: 'fwd' }); toward(a, 0.5); a.pushing = f > 60; } },
  bump_lift:    { grip: 2, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'thrust' }); if (f === 8) S.cmd(g, a, b, { t: 'lift' }); toward(a, 0.8); a.pushing = true; } },
  shove_trip:   { grip: 1, raw: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'nodowa' }); if (f === 30) S.cmd(g, a, b, { t: 'trip', dir: 'fwd' }); toward(a, 0.5); a.pushing = f > 80; } },
  raw_trip:     { grip: 1, raw: 1, f(g, a, b, f) { if (f === 0) S.cmd(g, a, b, { t: 'trip', dir: 'fwd' }); toward(a, 0.5); a.pushing = f > 60; } },
  belt_drive:   { grip: 2, raw: 1, f(g, a, b, f) { toward(a, 1); a.pushing = true; } },
};
// each counter: f(g, b, a, framesSinceReaction)
const COUNTERS = {
  no_answer:     (g, b, a, f) => neutral(g, b, a),
  recover:       (g, b, a, f) => { const k = b.kz && b.kz.d; if (k === 'fwd') toward(b, -0.5); else if (k === 'back') { b.sx = -b.ny; b.sy = b.nx; } else if (k === 'side') toward(b, f % 6 < 2 ? 0 : 1); else toward(b, 0.5); b.pushing = false; },
  ride:          (g, b, a, f) => { const td = a.wind ? S.throwDir(a, a.wind.sp) : null; if (td) { b.sx = td.x; b.sy = td.y; } else toward(b, 0.5); b.pushing = false; },
  brace:         (g, b, a, f) => { toward(b, 0); b.pushing = false; },
  drive:         (g, b, a, f) => { toward(b, 1); b.pushing = true; },
  back_away:     (g, b, a, f) => { toward(b, -0.8); b.pushing = false; },
  pull_down:     (g, b, a, f) => { if (f === 0) S.cmd(g, b, a, { t: 'slap' }); toward(b, f < 30 ? -0.3 : 0.7); b.pushing = f > 45; },
  swat:          (g, b, a, f) => { if (f === 0) S.cmd(g, b, a, { t: 'swat', s: 1 }); toward(b, f < 20 ? 0 : 0.7); b.pushing = f > 40; },
  shove:         (g, b, a, f) => { if (f === 0) S.cmd(g, b, a, { t: 'shove' }); toward(b, 0.8); b.pushing = f > 30; },
  jab:           (g, b, a, f) => { if (f === 0 || f === 30) S.cmd(g, b, a, { t: 'thrust' }); toward(b, 0.6); b.pushing = f > 45; },
  counter_throw: (g, b, a, f) => { if (f === 0) S.cmd(g, b, a, { t: 'hand', k: 'r', dir: 'side' }); toward(b, 0.3); b.pushing = f > 50; },
};
for (const k of Object.keys(COUNTERS)) { const f0 = COUNTERS[k]; if (k === 'drive' || k === 'shove' || k === 'no_answer') continue; COUNTERS[k] = (g, b, a, f) => { if (f < 36) return f0(g, b, a, f); if (f === 36) S.cmd(g, b, a, { t: 'shove' }); toward(b, 0.8); b.pushing = f > 60; }; }
const neutral = (g, b, a) => { toward(b, 0.7); b.pushing = false; }; // an ordinary push before he reacts
function runExchange(m, c, react, maxFrames = 210) {
  const cfg = { arche: 'human', mass: 140, skill: 1, str: 1, name: 'x' }, g = S.newGame(Object.assign({}, cfg), Object.assign({}, cfg)), a = g.a, b = g.b, M = MOVES[m];
  S.step(g, 0); S.aiLaunch(g, a); S.aiLaunch(g, b);
  for (let n = 0; n < 150; n++) { toward(a, 0.45); toward(b, 0.45); a.hr.want = M.grip >= 1; a.hl.want = M.grip >= 2; b.hr.want = M.grip >= 1; S.step(g, 1 / 120); g.ev.length = 0; } // settle into contact
  if ((a.hr.g ? 1 : 0) + (a.hl.g ? 1 : 0) < M.grip) return { winner: 'none', how: 'setup failed', frame: 0 };
  a.loseT = b.loseT = null; let tA = 0, tB = 0; const sa = a.steps, sb = b.steps, ra = Math.hypot(a.x, a.y), rb = Math.hypot(b.x, b.y);
  const trouble = w => (w.stagger > 0 ? 1 : 0) + (w.open > 0 ? 1 : 0) + Math.min(1, Math.hypot(w.lx, w.ly) / 0.3);
  for (let f = 0; f < maxFrames; f++) {
    M.f(g, a, b, f); if (f < react || c === 'no_answer') { neutral(g, b, a); if (M.pre) { toward(b, 1); b.pushing = true; } if (M.tall) { toward(b, 1); b.pushing = false; } } /* 'no answer' to a shove means standing tall in front of it; a low, light push is itself the answer (low hips) */ else COUNTERS[c](g, b, a, f - react);
    for (let h = 0; h < H; h++) { S.step(g, 1 / 120); g.ev.length = 0; tA += trouble(a) / 120; tB += trouble(b) / 120; }
    if (a.loseT != null || b.loseT != null) { const aw = b.loseT != null && (a.loseT == null || b.loseT <= a.loseT); return { winner: aw ? 'a' : 'b', how: (aw ? b : a).loseHow, frame: f }; }
  }
  // nobody went down: who spent more time staggered, open or leaning, was made to step, or was moved toward the straw?
  const adv = (tB + 0.3 * (b.steps - sb) + 0.6 * Math.max(0, Math.hypot(b.x, b.y) - rb)) - (tA + 0.3 * (a.steps - sa) + 0.6 * Math.max(0, Math.hypot(a.x, a.y) - ra));
  return { winner: adv > 0.3 ? 'a+' : adv < -0.3 ? 'b+' : 'none', how: 'trouble ' + adv.toFixed(2), frame: maxFrames };
}
function findProblems(rows, moves, counters) {
  const P = [], A = x => x.winner === 'a' || x.winner === 'a+', B = x => x.winner === 'b' || x.winner === 'b+';
  for (const m of moves) { const mine = rows.filter(r => r.move === m); if (!mine.some(r => r.cells.some(B))) P.push(`UNBEATABLE: nothing ever beats "${m}"`); if (!MOVES[m].raw && !mine.some(r => r.cells.some(A))) P.push(`USELESS: "${m}" never wins`); }
  for (const m of moves) { const r = rows.find(x => x.move === m && x.counter === 'no_answer'); if (r && !MOVES[m].raw && !r.cells.every(A)) P.push(`NEEDS NO ANSWER: "${m}" does not beat a man who does nothing`); }
  for (const c of counters) { if (c === 'no_answer') continue; const mine = rows.filter(r => r.counter === c); if (mine.every(r => r.cells.some(B)) && moves.length > 1) P.push(`UNIVERSAL: "${c}" can beat every move`); if (!mine.some(r => r.cells.some(B))) P.push(`DEAD COUNTER: "${c}" never beats anything`); }
  let irr = 0; for (const r of rows) { const k = r.cells[0].winner[0]; if (r.cells.every(x => x.winner[0] === k)) irr++; }
  P.push(`(timing made no difference in ${irr} of ${rows.length} pairings)`);
  return P;
}
const mark = { a: 'MOVE', 'a+': 'move', b: 'CNTR', 'b+': 'cntr', none: ' -- ' };
const moves = Object.keys(MOVES), counters = Object.keys(COUNTERS), rows = [];
for (const m of moves) for (const c of counters) rows.push({ move: m, counter: c, cells: TIMINGS.map(t => runExchange(m, c, t)) });
console.log('MOVE = move wins the bout, move = move leaves him in more trouble, CNTR/cntr = counter does, -- = even');
console.log('move          counter        ' + TIMINGS.map(t => ('f' + t).padEnd(6)).join(''));
for (const r of rows) console.log(r.move.padEnd(14) + r.counter.padEnd(15) + r.cells.map(x => mark[x.winner].padEnd(6)).join(''));
console.log('\n' + findProblems(rows, moves, counters).join('\n'));
