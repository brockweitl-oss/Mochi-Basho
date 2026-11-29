/* Finish motion: the pure helpers in ui.js. Run: node dev/tests/finishtest.js */
const fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict');
const read = n => fs.readFileSync(path.join(__dirname, '..', n), 'utf8').replace(/^if \(typeof module.*$/m, '');
const { FINISH, FINKIND, FALLOF, finProfile, finPose, finLimb, finFollow, finOut } = new Function(read('sim.js') + read('career.js') + read('ui.js') + '\nreturn { FINISH, FINKIND, FALLOF, finProfile, finPose, finLimb, finFollow, finOut };')();
const near = (a, b, m) => assert.ok(Math.abs(a - b) < 1e-6, `${m}: ${a} v ${b}`);
const angle = (a, b, m) => { near(Math.cos(a), Math.cos(b), m); near(Math.sin(a), Math.sin(b), m); };

for (const n of Object.keys(FALLOF)) assert.ok(FINISH[n], 'no finish profile for ' + n);
const all = [...new Set([...Object.values(FINISH), ...Object.values(FINKIND)])];
for (const p of all) for (const dur of [0.32, 0.52]) for (const [face, dx, dy, sg] of [[0, 1, 0, 1], [Math.PI, 0.6, -0.8, 1], [2.1, -1, 0, -1], [0, -1, 0, -1]]) {
  const at = t => finPose(p, face, dx, dy, sg, t, dur);
  const start = at(0);
  angle(start.yaw, face, p.id + ' starts where he stood'); near(start.th, 0, p.id); near(start.lift, p.lift0, p.id + ' start height'); near(start.trav, 0, p.id);
  const end = at(dur + 2);
  near(end.th, p.th, p.id); assert.ok(end.lift < 1e-6 && Math.abs(end.wob) < 1e-4, p.id + ' settles');
  // lands the way the profile says: height of his front after the tilt
  if (p.th > 1.5) {
    const front = -(Math.cos(end.yaw) * dx + Math.sin(end.yaw) * dy) * Math.sin(p.th);
    near(front, p.land === 'U' ? 1 : p.land === 'D' ? -1 : 0, p.id + ' lands ' + p.land);
  }
  let prev = start;
  for (let i = 1; i <= 120; i++) {
    const c = at(i * (dur + 0.6) / 120);
    assert.ok(c.lift >= 0 && Object.values(c).every(Number.isFinite), p.id);
    assert.ok(Math.abs(c.yaw - prev.yaw) < 0.6 && Math.abs(c.th - prev.th) < 0.4 && Math.abs(c.lift - prev.lift) < 0.35, p.id + ' jumps');
    prev = c;
  }
  // mirror parity: reflect the whole fall left to right
  for (const u of [0.25, 0.6, 1, 1.5]) {
    const a = at(u * dur), b = finPose(p, Math.PI - face, -dx, dy, -sg, u * dur, dur);
    angle(b.yaw, Math.PI - a.yaw, p.id + ' mirrored yaw'); near(a.lift, b.lift, p.id); near(a.th, b.th, p.id);
  }
  for (const s of [-1, 1]) {
    const a = finLimb(p, s, sg), b = finLimb(p, -s, -sg);
    for (const k of ['hand', 'foot']) { near(a[k][0], b[k][0], p.id); near(a[k][1], -b[k][1], p.id); near(a[k][2], b[k][2], p.id); }
  }
}
// paired actions turn opposite ways
for (const [a, b] of [['uwatenage', 'shitatenage'], ['uwatehineri', 'shitatehineri']]) {
  const turn = n => finPose(FINISH[n], 0, 1, 0, 1, 1, 0.32).yaw;
  assert.ok(turn(a) * turn(b) < 0, a + ' and ' + b + ' share a turn direction');
}
assert.equal(finProfile('over', 'utchari'), FINISH.utchari);
assert.equal(finProfile('back', 'lift'), FINKIND.back);
assert.equal(finProfile('crushb', ''), FINKIND.crushb);
assert.equal(finProfile(undefined, 'constructor'), FINKIND.twist);
// the standing man and the forced-out man are back to neutral before the call
for (const p of all) for (const t of [0, 1.1, 3]) for (const v of Object.values(finFollow(p, t))) assert.ok(v === 0, p.id + ' follow-through lingers');
for (const v of Object.values(finFollow(FINISH.tsukihiza, 0.2))) assert.ok(v === 0, 'untouched fall has a follow-through');
for (const big of [true, false]) { assert.ok(finOut(0, big) === 0); assert.ok(finOut(1.2, big) === 0); }

/* smoke: the real renderer, under a stub DOM and canvas, draws every profile and the step-out */
function stub(own = {}) {
  return new Proxy(function () { }, {
    get(_, k) { if (k in own) return own[k]; if (k === Symbol.toPrimitive) return () => 0; if (k === Symbol.iterator) return function* () { }; if (k === 'then') return undefined; return own[k] = stub(); },
    set(_, k, v) { own[k] = v; return true; }, apply: () => stub(), construct: () => stub()
  });
}
let now = 0, raf = null;
const els = {}, size = { clientWidth: 390, clientHeight: 780, width: 390, height: 780 };
const el = id => els[id] || (els[id] = stub({ ...size, id, innerHTML: '', hidden: false, textContent: '', addEventListener() { }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 780, right: 390, bottom: 780 }) }));
const base = { innerWidth: 390, innerHeight: 780, devicePixelRatio: 1, addEventListener() { }, matchMedia: () => ({ matches: false, addEventListener() { } }) };
const env = { ...base, document: stub({ getElementById: el, querySelector: s => el(s.replace(/^#/, '')), querySelectorAll: () => [], createElement: () => stub(), activeElement: null, hidden: false, addEventListener() { } }),
  window: stub({ ...base, AudioContext: undefined, webkitAudioContext: undefined }), navigator: { userAgent: 'test', maxTouchPoints: 1 }, location: { search: '', pathname: '/', origin: 'http://test', href: 'http://test/' }, history: stub(),
  localStorage: { getItem: () => null, setItem() { }, removeItem() { } }, performance: { now: () => now }, requestAnimationFrame: f => { raf = f; }, setTimeout: () => 0, clearTimeout() { }, setInterval() { }, clearInterval() { },
  Image: function () { return stub(); }, Path2D: function () { return stub(); }, fetch: () => new Promise(() => { }) };
const G = new Function(...Object.keys(env), read('sim.js') + read('career.js') + read('ui.js').replace('return { get phase()', 'return { drawPair, bodyPoint, footPt, handPt, proj, strokes, get phase()') + '\nreturn boot();')(...Object.values(env));
const frame = () => { now += 16; const f = raf; raf = null; assert.ok(f, 'the frame loop stopped'); f(now); };
G.startBout(true);
for (let i = 0; i < 4000 && G.phase !== 'shikiri'; i++) frame(); // let the walk-in finish: it stands both men up every frame
assert.equal(G.phase, 'shikiri', 'no bout to draw');
const passive = new Set(['isamiashi','fumidashi','tsukite','tsukihiza','koshikudake','hansoku']);
for (const key of Object.keys(require('../sim.js').KIM)) assert.equal(!!G.strokes[key], !passive.has(key), key);
for (const dir of [-1,1]) {
  const {a,b}=G.g;
  Object.assign(a,{x:-.38*dir,y:0,face:dir<0?Math.PI:0,lx:.16*dir,ft:null,launched:true});
  Object.assign(b,{x:.38*dir,y:0,face:dir<0?0:Math.PI,lx:-.12*dir,ft:null,launched:true});
  a.hr.g=true; a.hr.pos='in'; G.drawPair(1/60);
  const sole=G.bodyPoint(G.footPt(a,b,'l'),a.pose), foot=a.ft.l, clay=G.proj(foot.x,foot.y,foot.z);
  near(sole.x,clay.x,'planted sole x'); near(sole.y,clay.y,'planted sole y');
  const palm=G.bodyPoint(G.handPt(a,b,'r'),a.pose), knot=G.bodyPoint(b.pose.belt('l','in'),b.pose);
  near(palm.x,knot.x,'belt contact x'); near(palm.y,knot.y,'belt contact y');
  a.hr.g=false;
}
for (const tech of [...Object.keys(FINISH), '']) for (const t of [0.02, 0.2, 0.5, 1.5]) {
  const { a, b } = G.g;
  Object.assign(b, { state: 'fall', fallKind: 'over', fallTech: tech, fallSg: -1, faceSg: 1, fdx: 0.8, fdy: -0.4, fallT: t, loseT: null, _sh: null });
  Object.assign(a, { state: 'stand', loseT: null }); G.g.endAt = null;
  G.drawPair(1/60);
  assert.ok(b._sh && Number.isFinite(b._sh.x) && Number.isFinite(b._sh.y), 'falling body not drawn: ' + tech);
}
Object.assign(G.g.b, { state: 'stand', fallT: 0, outT: now / 1000, outBig: true }); G.g.endAt = null; G.drawPair(1/60); G.drawPair(1/60);
console.log('renderer smoke ok');

const groups = new Map();
for (const [n, p] of Object.entries(FINISH)) groups.set(p, (groups.get(p) || []).concat(n));
console.log('finish motion ok: ' + groups.size + ' named profiles');
for (const g of groups.values()) if (g.length > 1) console.log('  shared: ' + g.join(' '));
