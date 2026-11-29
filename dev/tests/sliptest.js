// sliptest.js -- the sidestep slips a two-handed shove. Runs from anywhere: node dev/tests/sliptest.js
const assert = require('assert'), fs = require('fs'), path = require('path');
const file = [path.join(__dirname, '..', 'sim.js'), path.join(__dirname, 'sim.js')].find(f => fs.existsSync(f));
const S = require(file);
S.setRnd(() => 0.5);
const DT = 1 / 120;

// two human wrestlers standing chest to chest in mid-ring
function bout() {
  const cfg = { arche: 'human', mass: 140, skill: 1, str: 1, name: 'x' }, g = S.newGame({ ...cfg }, { ...cfg });
  for (const w of [g.a, g.b]) { w.launched = true; w.x = -w.side * 0.4; }
  g.startT = -5; // well after the charge
  run(g, 2);
  return g;
}
function run(g, steps, seen) { for (let i = 0; i < steps; i++) { S.step(g, DT); if (seen) seen.push(...g.ev); g.ev.length = 0; } }

// a shoves; b dashes `lead` seconds before it lands. side/fwd are b's step, measured against the line between them.
function exchange({ lead = 0.08, side = 1, fwd = 0, before } = {}) {
  const g = bout(), a = g.a, b = g.b, seen = [];
  if (before) before(g, a, b);
  S.cmd(g, a, b, { t: 'shove' });
  assert(a.wind, 'the shove should wind up');
  let dashed = lead == null;
  for (let i = 0; i < 120 && a.wind; i++) {
    if (!dashed && a.wind.dur - a.wind.t <= lead) {
      assert(S.dash(g, b, b.nx * fwd - b.ny * side, b.ny * fwd + b.nx * side, a), 'dash should come out');
      dashed = true;
    }
    run(g, 1, seen);
  }
  const has = f => seen.some(f);
  return {
    g, a, b, seen,
    slipped: has(e => e.t === 'read' && e.k === 'denied' && e.w === a),
    hit: has(e => e.t === 'hit' && e.w === b),
  };
}

let n = 0; const test = (name, f) => { f(); n++; console.log('ok  ' + name); };

test('no sidestep: the shove lands', () => { const r = exchange({ lead: null }); assert(r.hit && !r.slipped); });

for (const side of [1, -1]) test(`sidestep ${side > 0 ? 'one way' : 'the other way'}: the shove misses and the shover is open`, () => {
  const r = exchange({ side });
  assert(r.slipped && !r.hit);
  assert(r.a.open > 0.3 && r.a.lock > 0, 'shover should be open and locked');
  assert(r.a.kz && r.a.kz.d === 'fwd', 'shover should be pitched forward');
  assert(r.b.sp > 0, 'the reader gains spirit');
  assert.strictEqual(r.a.chk, null);
});

test('hop back does not slip', () => { const r = exchange({ side: 0, fwd: -1 }); assert(!r.slipped); });
test('lunge in does not slip', () => { const r = exchange({ side: 0, fwd: 1 }); assert(!r.slipped); });
test('mostly-backward diagonal does not slip', () => { const r = exchange({ side: 0.5, fwd: -0.87 }); assert(!r.slipped); });
test('stepping too early does not slip', () => { const r = exchange({ lead: S.TUNE.slipWin + 0.07 }); assert(!r.slipped); });

test('a hand on the belt stops the slip', () => {
  const r = exchange({ before: (g, a, b) => { b.hr.want = true; run(g, 60); assert(S.grips(b) > 0, 'grip setup'); } });
  assert(!r.slipped);
});
test('fighting spirit cannot be slipped', () => { const r = exchange({ before: (g, a) => { a.kiai = true; a.sp = 1; } }); assert(!r.slipped); });
test('a true set-up (throat push into shove) cannot be slipped', () => {
  const r = exchange({ lead: 0.05, before: (g, a, b) => { b.kz = { d: 'back', t: g.t, src: 'nodowa' }; } });
  assert(!r.slipped);
});

test('the slipped shover can be slapped down', () => {
  const r = exchange(); assert(r.slipped);
  const { g, a, b } = r, seen = [];
  run(g, 24);
  assert(S.cmd(g, b, a, { t: 'slap' }) !== false, 'reply should come out');
  run(g, 90, seen);
  assert(seen.some(e => e.t === 'hit' && e.w === a), 'slap-down should connect');
});

test('same inputs give the same result', () => {
  const snap = () => { const r = exchange(); run(r.g, 60); return JSON.stringify([r.a, r.b].map(w => [w.x, w.y, w.lx, w.ly, w.st, w.sp, w.open])); };
  const one = snap(); S.setRnd(() => 0.9); const two = snap(); S.setRnd(() => 0.5);
  assert.strictEqual(one, two);
});

console.log(n + ' passed');
