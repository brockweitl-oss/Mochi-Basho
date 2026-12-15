// node --test dev/tests/tactics.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sim.js');
const human = { arche: 'human', mass: 140, str: 1, skill: 1 };
function advance(g, ticks) {
  for (let i = 0; i < ticks; i++) S.step(g, 1 / 120);
}
function bout(b = human, spacing = 0.8) {
  const g = S.newGame(human, b);
  for (const w of [g.a, g.b]) { w.x = -w.side * spacing / 2; w.launched = true; }
  g.startT = -1;
  advance(g, 1);
  return g;
}
function hold(w, k, age = 1) {
  Object.assign(S.hand(w, k), { g: true, want: true, age, pos: 'in' });
}
test('a newer thrust replaces a buffered shove during recovery', () => {
  const g = bout(), { a, b } = g;
  a.lock = 0.12;
  assert.equal(S.cmd(g, a, b, { t: 'shove' }), false);
  advance(g, 6);
  const next = { t: 'thrust' };
  assert.equal(S.cmd(g, a, b, next), false);
  advance(g, 10);
  assert.equal(S.cmd(g, a, b, next), true);
  assert.equal(a.last.act, 'thrust');
  assert.ok(!g.ev.some(e => e.t === 'wind'));
});
test('retries preserve the original buffer deadline and invalid inputs leave the press intact', () => {
  const g = bout(), { a, b } = g, shove = { t: 'shove' };
  a.lock = 0.12;
  S.cmd(g, a, b, shove);
  const start = g.t;
  advance(g, 6);
  S.cmd(g, a, b, shove);
  assert.equal(a.buf.t, start);
  for (const invalid of [null, { t: 'bogus' }, { t: 'hand', k: 'r', dir: 'bogus' }, { t: 'tug' }]) {
    assert.equal(S.cmd(g, a, b, invalid), false);
    assert.equal(a.buf.sp, shove);
  }
  advance(g, 10);
  assert.equal(a.wind.sp, shove);
  assert.equal(a.buf, null);
});
function pin(guards, ticks = 8, side = 1) {
  const g = bout();
  g.a.armSide = side;
  for (const k of guards) g.b.ott[k] = true;
  advance(g, ticks);
  assert.equal(S.cmd(g, g.a, g.b, { t: 'thrust' }), true);
  return g;
}
test('one timely free hand diverts the opposite palm and opens a follow-up', () => {
  for (const g of [pin('r'), pin('l', 8, -1)]) {
    assert.equal(g.a.kz.src, 'pin');
    assert.equal(g.b.lvx, 0);
    assert.ok(g.ev.some(e => e.t === 'read' && e.k === 'perfect' && e.w === g.a));
    assert.ok(g.b.sp > 0);
    S.cmd(g, g.b, g.a, { t: 'shove' });
    assert.equal(g.b.wind.su, true);
    advance(g, 30);
    assert.ok(g.ev.some(e => e.rn === 'Pin and drive'));
  }
});
test('a late, wrong or double pin loses to a single palm', () => {
  for (const g of [pin('r', 40), pin('l'), pin('lr')]) {
    assert.ok(g.ev.some(e => e.t === 'hit' && e.w === g.b));
    assert.equal(g.b.sp, 0);
  }
});
test('switching hands cannot refresh the parry window', () => {
  const g = bout();
  g.b.ott.l = true;
  advance(g, 4);
  g.b.ott = { l: false, r: true };
  advance(g, 4);
  S.thrust(g, g.a, g.b);
  assert.ok(g.b.lvx > 0);
});
test('a two-handed shove beats a fresh pin', () => {
  const g = bout();
  S.cmd(g, g.a, g.b, { t: 'shove' });
  advance(g, 25);
  g.b.ott.r = true;
  advance(g, 20);
  assert.ok(g.ev.some(e => e.t === 'hit' && e.w === g.b));
});
function wheel({ hand = 'r', age = 1, dir = 1, drive = true, pinned = false } = {}) {
  const g = bout();
  hold(g.a, hand, age);
  g.b.pushing = drive;
  g.b.ott[S.OTH[hand]] = pinned;
  assert.ok(S.dash(g, g.a, 0, dir, g.b));
  return g;
}
test('a settled grip wheels a driver on either side into an accelerated throw', () => {
  for (const g of [wheel(), wheel({ hand: 'l', dir: -1 })]) {
    assert.equal(g.b.kz.src, 'wheel');
    const k = g.a.hl.g ? 'l' : 'r';
    S.cmd(g, g.a, g.b, { t: 'hand', k, dir: 'side' });
    assert.ok(g.a.wind.dur < S.WIND.side);
    advance(g, 40);
    assert.ok(g.ev.some(e => e.rn === 'Wheel and throw'));
  }
});
test('an unsettled, mismatched or pinned grip cannot turn the opponent, nor can a wheel against a patient opponent', () => {
  for (const opts of [{ age: 0.01 }, { dir: -1 }, { pinned: true }, { drive: false }]) {
    assert.equal(wheel(opts).b.kz, undefined);
  }
});
test('squaring up promptly clears the turn and earns a reply', () => {
  const g = wheel();
  advance(g, 8);
  g.b.sx = g.b.nx;
  g.b.sy = g.b.ny;
  advance(g, 1);
  assert.equal(g.b.kz, null);
  assert.ok(g.b.rep);
});
test('missing a heavy move spends it without granting a setup or reply', () => {
  for (const t of ['shove', 'slap', 'nodowa', 'trip', 'swat']) {
    const g = bout(human, 2);
    assert.ok(S.cmd(g, g.a, g.b, { t }));
    advance(g, 50);
    assert.equal(g.b.kz, undefined);
    assert.equal(g.b.rep, undefined);
    assert.equal(g.a.sp, 0);
    assert.ok(g.a.whiffT > 0);
  }
});
function belt(mass = 140) {
  const g = bout({ ...human, mass });
  g.t = 3;
  for (const k of ['l','r']) S.tapHand(g, g.a, k);
  advance(g, 96);
  assert.equal(S.ins(g.a), 2);
  return g;
}
const up = { t: 'hand', dir: 'up', k: 'r' };
test('neither a two-grip swipe nor a direct lift can slam a neutral defender', () => {
  for (const sp of [up, { t: 'lift' }]) for (let mass = 110; mass <= 180; mass += 10) {
    const g = belt(mass), { a, b } = g;
    g.drillId = 'lift';
    assert.ok(S.cmd(g, a, b, sp));
    assert.equal(a.wind.sp.t, 'lift');
    assert.equal(a.wind.su, false);
    advance(g, 55);
    assert.equal(a.last.act, 'liftfail');
    assert.ok(a.lock > 0 && a.open > 0 && a.liftCD > 0);
    assert.ok(!b.lifted && !b.kz && !b.slip && !b.rep && !a.two && !a.chain && !a.sp);
    assert.ok(!g.ev.some(e => e.t === 'drillLanded' || e.t === 'lift'));
    advance(g, 41);
    S.cmd(g, a, b, { t: 'slap' });
    advance(g, 74);
    assert.notEqual(a.last.act, 'slam');
    assert.equal(b.loseT, null);
  }
});
test('belly bump into lift works on either hand, gives a forward tell and can be recovered sideways', () => {
  for (const k of ['l','r']) for (const recover of [false,true]) {
    const g = belt(), { a, b } = g;
    g.drillId = 'lift';
    S.cmd(g, a, b, { t: 'thrust' });
    advance(g, 12);
    assert.ok(S.cmd(g, a, b, { ...up, k }));
    assert.equal(S.CLS(a.wind.sp), 'F');
    assert.equal(S.packW(a, g.t)[18][2], 'lift');
    assert.ok(a.wind.su && a.wind.dur < S.WIND.lift);
    if (recover) b.sy = k === 'l' ? 1 : -1;
    advance(g, 40);
    if (recover) {
      assert.ok(g.ev.some(e => e.t === 'recover' && e.w === b));
      assert.equal(a.last.act, 'liftfail');
      assert.ok(!b.lifted && !a.sp && !a.two && !a.chain);
    } else {
      assert.ok(b.lifted > 0 && g.ev.some(e => e.rn === 'Belly bump and lift'));
      assert.ok(g.ev.some(e => e.t === 'drillLanded'));
      assert.ok(S.cmd(g, a, b, { t: 'slap' }));
      advance(g, 45);
      assert.equal(S.decide(g).kim, 'tsuriotoshi');
    }
  }
});
test('a glancing setup, a broken grip or bad footing stalls without awarding a follow-up', () => {
  for (const reason of ['partial','broken','leg']) {
    const g = belt(), { a, b } = g;
    g.drillId = 'lift';
    if (reason === 'partial') b.kz = { d:'back', t:g.t, src:'thrust', ch:1 };
    else S.cmd(g, a, b, { t: 'thrust' });
    S.cmd(g, a, b, up);
    advance(g, 10);
    if (reason === 'broken') S.release(a, 'l');
    if (reason === 'leg') a.legOut = 0.4;
    advance(g, 45);
    assert.equal(a.last.act, 'liftfail');
    assert.ok(!a.sp && !a.chain && !a.two && !b.rep && !b.lifted);
    assert.ok(!g.ev.some(e => e.t === 'drillLanded' || e.k === 'combo'));
  }
});
test('committed twists stay twists after another grip lands or with charged double inside', () => {
  for (const charged of [false,true]) {
    const g = belt(), { a, b } = g;
    g.drillId='lift';
    if (!charged) S.release(a, 'l');
    S.cmd(g, a, b, { t: 'tug', k: 'r' });
    S.cmd(g, a, b, { ...up, charge: +charged });
    assert.equal(S.MK(a.wind.sp), 'twist');
    if (!charged) hold(a, 'l');
    advance(g, 44);
    assert.equal(a.last.act, 'gasshohineri');
    assert.equal(b.lifted, 0);
    assert.ok(!g.ev.some(e=>e.t==='drillLanded'));
  }
});
test('retrying a buffered lift after losing a grip cannot silently reroute into a twist', () => {
  const g = belt(), { a, b } = g;
  a.lock = 0.12;
  assert.equal(S.cmd(g, a, b, up), false);
  assert.equal(a.buf.sp.t, 'lift');
  S.release(a, 'l');
  advance(g, 8);
  assert.equal(S.cmd(g, a, b, up), false);
  assert.equal(a.buf.sp.t, 'lift');
  advance(g, 12);
  assert.ok(!a.wind && !a.buf && !b.lifted);
});
test('recovering from a throw also clears the instant second swipe', () => {
  for (const recover of [false, true]) {
    const g = belt(), { a, b } = g;
    S.release(a, 'l');
    S.cmd(g, a, b, { t: 'tug', k: 'r' });
    S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'side' });
    advance(g, 34);
    assert.equal(b.kz.src, 'throw');
    assert.ok(a.two);
    if (recover) { b.sx = b.nx; b.sy = b.ny; }
    advance(g, 8);
    assert.equal(S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'down' }), !recover);
    assert.equal(g.ev.some(e => e.rn === 'Two-part throw'), !recover);
  }
});
test('a punish or full spirit earns the lift, while a bad mass matchup can still stall', () => {
  for (const source of ['spirit','open','mass']) {
    const g = belt(), { a, b } = g;
    if (source === 'spirit') { a.sp = 1; a.kiai = true; }
    else b.open = 0.6;
    if (source === 'mass') a.str = 0.5;
    S.cmd(g, a, b, up);
    advance(g, 55);
    assert.equal(b.lifted > 0, source !== 'mass');
    assert.ok(!a.kiai && !a.sp);
  }
});
test('only a clean trip unlocks immediate throws or removes the defending leg', () => {
  for (const kind of ['miss','raw','setup']) {
    const g = kind === 'miss' ? bout(human, 2) : belt(), { a, b } = g;
    g.drillId = 'trip';
    if (kind === 'setup') S.cmd(g, a, b, { t: 'thrust' });
    S.cmd(g, a, b, { t: 'trip', dir: 'fwd' });
    while (a.wind) advance(g, 1);
    const clean = kind === 'setup';
    assert.ok(a.kickT > 0 && a.lock > 0);
    assert.equal(b.legOut > 0, clean);
    assert.equal(g.ev.some(e => e.t === 'drillLanded'), clean);
    assert.equal(S.cmd(g, a, b, { t: 'hand', k: 'r', dir: 'side' }), clean);
    assert.equal(a.last.act === 'kakenage', clean);
  }
});
test('human opening sweep direction follows input and never samples RNG', () => {
  S.setRnd(() => { throw new Error('unexpected combat RNG'); });
  try {
    for (const dir of ['up', 'down']) {
      const g = bout();
      g.startT = g.t;
      S.trip(g, g.a, g.b, dir);
      assert.equal(g.a.last.act, 'ketaguri');
      assert.equal(Math.sign(g.b.lvy), dir === 'up' ? -1 : 1);
    }
  } finally { S.setRnd(Math.random); }
});
test('AI holds its defensive stance between decisions', () => {
  const g = bout({ ...human, arche: 'belt' });
  g.b.ai.next = 1;
  g.b.ai.braceT = 0.25;
  for (let i = 0; i < 24; i++) {
    S.ai(g, g.b, g.a);
    advance(g, 1);
    assert.ok(g.b.brace);
  }
});

test('a hand held on the controls stays free for the whole pin, then completes its grip', () => {
  const g = bout();
  g.b.hr.want = true;
  advance(g, 26); // touch and keyboard enter the pin after a 220 ms hold
  g.b.ott.r = true;
  advance(g, 25);
  assert.ok(!g.b.hr.g);
  assert.ok(g.b.pinUntil > g.t);
  advance(g, 20);
  assert.ok(g.b.hr.g);
});

function straw(side = 1, defender = human) {
  const g = S.newGame(...(side === 1 ? [human, defender] : [defender, human]));
  const driver = side === 1 ? g.a : g.b, heel = side === 1 ? g.b : g.a;
  g.t = 2;
  g.startT = 0;
  heel.x = side * (S.R - 0.25);
  driver.x = heel.x - side * (driver.rad + heel.rad - 0.015);
  driver.launched = heel.launched = true;
  driver.vx = heel.vx = side * 0.9;
  Object.assign(driver, { sx: side, pushing: true, wasPush: true, wt: 0.86, mom: 0.72, modeT: g.t });
  return { g, driver, heel };
}
test('a timed plant turns a sustained drive on either side and rewards a quick shove', () => {
  for (const side of [1, -1]) {
    const { g, driver, heel } = straw(side);
    advance(g, 24);
    assert.equal(heel.plantReady, true);
    assert.equal(S.packW(heel, g.t)[56], 1);
    const before = heel.st;
    heel.sx = -side;
    advance(g, 1);
    assert.equal(heel.plantReady, false);
    assert.ok(heel.st < before - 0.07);
    assert.ok(heel.vx * side < 0 && driver.vx * side < 0);
    assert.equal(driver.mom, 0);
    assert.equal(driver.kz.src, 'reversal');
    assert.equal(S.packW(driver, g.t)[52][2], 'reversal');
    assert.ok(S.cmd(g, heel, driver, { t: 'shove' }));
    assert.ok(heel.wind.dur < S.WIND.shove);
    advance(g, 30);
    assert.ok(g.ev.some(e => e.rn === 'Straw reversal'));
  }
});
test('too early, too late or too tired fails to reverse and repeated stick taps cannot retry', () => {
  for (const ticks of [4, 24, 52]) {
    const { g, heel, driver } = straw();
    if (ticks === 24) heel.st = 0.02;
    advance(g, ticks);
    heel.sx = -1;
    advance(g, 2);
    heel.sx = 0;
    advance(g, 16);
    heel.sx = -1;
    advance(g, 1);
    assert.notEqual(driver.kz?.src, 'reversal');
  }
});
test('the driver can release pressure to bait a step or slip a follow-up', () => {
  for (const bait of [false, true]) {
    const { g, driver, heel } = straw();
    advance(g, 24);
    heel.sx = -1;
    if (bait) driver.pushing = false;
    advance(g, 1);
    assert.equal(heel.plantReady, false);
    if (bait) {
      assert.equal(driver.kz, undefined);
    } else {
      S.cmd(g, heel, driver, { t: 'shove' });
      advance(g, 19);
      assert.ok(S.dash(g, driver, 0, 1, heel));
      advance(g, 12);
      assert.ok(g.ev.some(e => e.t === 'whiff' && e.w === heel));
    }
  }
});
test('an expert can read the visible drive and times the same step as a player', () => {
  S.setRnd(() => 0.1);
  try {
    const { g, heel, driver } = straw(1, { ...human, arche: 'belt', tmp: 'reader' });
    for (let i = 0; i < 30; i++) {
      S.ai(g, heel, driver);
      advance(g, 1);
      if (i < 22) assert.equal(driver.kz, undefined);
    }
    assert.equal(driver.kz.src, 'reversal');
  } finally { S.setRnd(Math.random); }
});

// The browser script lives inside boot(). Exercise its real handlers without a DOM.
const ui = require('node:fs').readFileSync(require.resolve('../ui.js'), 'utf8');
function excerpt(first, next) {
  const a = ui.indexOf(first), b = ui.indexOf(next, a);
  assert.ok(a >= 0 && b > a);
  return ui.slice(a, b);
}
test('online setup direction and timing, stance, momentum and steps round-trip, including legacy fallback', () => {
  const unpack = new Function('hand', 'clamp', 'TUNE', excerpt('function unpackW(', 'function snapshot(') +
    'return unpackW;')(S.hand, S.clamp, S.TUNE);
  const { a, b } = bout();
  Object.assign(a, { kz: { d: 'side', t: 2.5, src: 'wheel' }, stepT: 0.13, mom: 0.77, brace: false, plantReady: true });
  const data = JSON.parse(JSON.stringify(S.packW(a, 3)));
  unpack(b, data, 3);
  assert.deepEqual(b.kz, a.kz);
  assert.equal(b.stepT, a.stepT);
  assert.equal(b.mom, a.mom);
  assert.equal(b.brace, false);
  assert.equal(b.plantReady, true);
  const previous = data.slice(0, 56);
  previous[52] = previous[52].slice(0, 2);
  unpack(b, previous, 3);
  assert.equal(b.kz.d, 'side');
  assert.equal(b.kz.src, null);
  assert.equal(b.plantReady, false);
  unpack(b, data.slice(0, 52), 3);
  assert.equal(b.kz, null);
  assert.equal(b.mom, 0);
  assert.equal(b.stepT, 0);
});
test('the guest receives successful parries and only processes each read once', () => {
  const read = new Function('s', 'net', 'g', 'P', 'E', 'events',
    excerpt('if (Array.isArray(s.ev))', 'if (Array.isArray(s.d))'));
  const g = bout(), net = { seenEv: 0 }, events = [];
  const packet = { ev: [{ i: 1, t: 'read', k: 'perfect', s: 'b', p: 'thrust' }] };
  for (let i = 0; i < 2; i++) read(packet, net, g, g.a, g.b, () => events.push(...g.ev));
  assert.equal(events.length, 1);
  assert.equal(events[0].k, 'perfect');
  assert.equal(events[0].w, g.b);
});
test('a free-hand swipe clears the press flags before the next keyboard or mouse tap', () => {
  const makeUp = new Function('keys', 'tapBtn', 'live', 'time', 'phase',
    excerpt('const BK =', 'const gp =') + excerpt('function keyUp(', 'const kd =') +
    'return keyUp;');
  for (const key of ['e','m2']) {
    const keys = { [key]: true, [key+'n']: 1, [key+'f']: 1 }, taps = [];
    const up = makeUp(keys, b => taps.push(b), () => true, 0.1, 'bout');
    up({ key });
    assert.equal(taps.length, 0);
    keys[key] = true;
    up({ key });
    assert.deepEqual(taps, ['hr']);
  }
});
