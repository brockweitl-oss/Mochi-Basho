// node --test dev/tests/footwork.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sim.js');
const human = { arche: 'human', mass: 140, str: 1, launched: true };
const dt = 1 / 120;

function advance(g, ticks) {
  for (let i = 0; i < ticks; i++) S.step(g, dt);
}
function bout(distance = 0.76, x = -distance / 2) {
  const g = S.newGame(human, human);
  g.startT = -5;
  g.a.x = x;
  g.b.x = x + distance;
  advance(g, 1);
  return g;
}
function hold(w, k, age = 1) {
  Object.assign(S.hand(w, k), { g: true, want: true, pos: 'in', age });
}
function near(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} vs ${expected}`);
}

test('circling escapes the rim at any distance but only turns a close driver', () => {
  for (const d of [0.73, 0.90, 2, 3.9]) {
    const g = bout(d, -2.05), { a, b } = g;
    b.pushing = true;
    b.wt = 0.6;
    assert.ok(S.dash(g, a, 0, 1, b));
    assert.ok(a.vx > 0 && a.vy > 4);
    const close = d === 0.73;
    assert.equal(b.open, close ? S.TUNE.circOpen : 0);
    near(b.wt, close ? 0.85 : 0.6);
    assert.equal(b.kz?.src, close ? 'circle' : undefined);
  }
});

test('backstep drag scales with the best attached hand, including grip stress', () => {
  for (const [left, right, spike, factor] of [
    [null, 0, 0, 0.2], [0.125, null, 0, 0.6], [0, 1, 0, 1],
    [1, 1, 2, 1], [null, 1, 2, 0.42], [null, null, 0, 0]
  ]) {
    const g = bout(), { a, b } = g;
    if (left !== null) hold(a, 'l', left);
    if (right !== null) hold(a, 'r', right);
    a.hr.spike = spike * S.gripStrength(a, a.hr, 'r');
    assert.ok(S.dash(g, a, -1, 0, b));
    near(b.vx, -1.2 * factor);
    near(b.wt, 0.3 * factor);
    near(a.vx, -4);
  }
});

function drive(ticks, x) {
  const g = bout(0.76, x);
  hold(g.a, 'r');
  g.b.pushing = true;
  advance(g, ticks);
  assert.ok(g.b.wasPush && g.b.burst > 0);
  return g;
}
test('a planted wheel cuts the early burst, preserves continuous pressure and allows recovery', () => {
  const g = drive(23), { a, b } = g;
  assert.ok(S.dash(g, a, 0, 1, b));
  assert.equal(b.kz.src, 'wheel');
  assert.equal(b.burst, 0);
  advance(g, 8);
  assert.ok(b.wasPush && b.burst === 0);
  b.sx = b.nx;
  b.sy = b.ny;
  advance(g, 1);
  assert.equal(b.kz, null);
  assert.ok(b.rep);
});
test('a later wheel still sets up a throw but leaves the burst intact', () => {
  const g = drive(25), { a, b } = g;
  const before = b.burst;
  assert.ok(S.dash(g, a, 0, 1, b));
  assert.equal(b.burst, before);
  assert.equal(b.kz.src, 'wheel');
  assert.ok(S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'side' }));
  assert.ok(a.wind.dur < S.WIND.side);
});
test('a pin, bad footing or poor facing prevents the wheel and protects the burst', () => {
  for (const key of ['pin', 'stepT', 'oneLeg', 'legOut', 'hop', 'slip', 'fd']) {
    const g = drive(8), { a, b } = g;
    if (key === 'pin') b.ott.l = true;
    else a[key] = 0.1;
    const before = b.burst;
    assert.ok(S.dash(g, a, 0, 1, b));
    assert.equal(b.burst, before, key);
    assert.equal(b.kz, undefined, key);
  }
});
test('a rim pivot keeps the wheel route without also exposing the driver', () => {
  const g = drive(8, -2.05), { a, b } = g;
  assert.ok(S.dash(g, a, 0, 1, b));
  assert.ok(g.ev.some(e => e.t === 'circle'));
  assert.equal(b.kz.src, 'wheel');
  assert.equal(b.open, 0);
});

test('standard shove still slips 23 ticks before impact and hits at 25', () => {
  assert.equal(S.TUNE.slipWin, 0.2);
  for (const lead of [23, 25]) {
    const g = bout(), { a, b } = g;
    assert.ok(S.cmd(g, a, b, { t: 'shove' }));
    advance(g, Math.ceil(a.wind.dur / dt) - lead);
    assert.ok(S.dash(g, b, 0, 1, a));
    advance(g, lead);
    assert.equal(g.ev.some(e => e.t === 'hit' && e.w === b), lead === 25);
    assert.equal(a.kz?.src === 'slip', lead === 23);
  }
});
