/* Second term: boots the real game under a stub DOM, no build or browser needed. Run: node dev/tests/termtest.js
   It checks routing, the bout setup, each success detector, one-time XP, replay and interruptions.
   Moves are not played: the detectors are fed sim events. ttest.js covers the combos themselves. */
const fs = require('fs'), path = require('path'), assert = require('assert');
const dev = path.join(__dirname, '..');
const src = ['sim.js', 'career.js', 'ui.js'].map(f => fs.readFileSync(path.join(dev, f), 'utf8').replace(/^if \(typeof module.*$/m, '')).join('\n');

/* anything the renderer or audio touches is a stub that accepts every call */
function stub(own = {}) {
  return new Proxy(function () { }, {
    get(_, k) {
      if (k in own) return own[k];
      if (k === Symbol.toPrimitive) return () => 0;
      if (k === Symbol.iterator) return function* () { };
      if (k === 'then') return undefined;
      return own[k] = stub();
    },
    set(_, k, v) { own[k] = v; return true; },
    apply: () => stub(), construct: () => stub()
  });
}
let now = 0, timers = [], raf = null;
const handlers = {}, els = {}, store = {};
const el = id => els[id] || (els[id] = stub({ id, innerHTML: '', hidden: false, textContent: '', clientWidth: 390, clientHeight: 780, width: 390, height: 780,
  addEventListener: (t, f) => { if (t === 'click') handlers[id] = f; }, getBoundingClientRect: () => ({ left: 0, top: 0, width: 390, height: 780, right: 390, bottom: 780 }) }));
const doc = stub({ getElementById: el, querySelector: s => el(s.replace(/^#/, '')), querySelectorAll: () => [], createElement: () => stub(), activeElement: null, hidden: false, addEventListener() { } });
const env = {
  document: doc, window: stub({ innerWidth: 390, innerHeight: 780, devicePixelRatio: 1, addEventListener() { }, matchMedia: () => ({ matches: false, addEventListener() { } }), AudioContext: undefined, webkitAudioContext: undefined }),
  navigator: { userAgent: 'test', maxTouchPoints: 1 }, location: { search: '', pathname: '/', origin: 'http://test', href: 'http://test/' }, history: stub(),
  localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } },
  matchMedia: () => ({ matches: false, addEventListener() { } }), addEventListener() { }, innerWidth: 390, innerHeight: 780, devicePixelRatio: 1,
  performance: { now: () => now }, requestAnimationFrame: f => { raf = f; }, setTimeout: (f, ms) => { timers.push({ at: now + (ms || 0), f }); return timers.length; }, clearTimeout() { }, setInterval() { }, clearInterval() { },
  Image: function () { return stub(); }, Path2D: function () { return stub(); }, fetch: () => new Promise(() => { })
};
const game = new Function(...Object.keys(env), src + '\nreturn { boot };')(...Object.values(env));
const G = game.boot();

const panel = el('panel');
const html = () => panel.innerHTML;
function click(a) { handlers.panel({ target: { closest: s => s === '[data-a]' ? { getAttribute: () => a, dataset: { a } } : null }, preventDefault() { }, stopPropagation() { } }); }
function run(ms) {
  for (let t = 0; t < ms; t += 16) {
    now += 16;
    const due = timers.filter(x => x.at <= now); timers = timers.filter(x => x.at > now); due.forEach(x => x.f());
    const f = raf; raf = null; if (f) f(now);
  }
}
const career = () => G.save.career;

/* a career just past the opening: click through story until the school card, then skip the school */
click('c:open');
for (let n = 0; n < 80 && !/c:schoolskip/.test(html()); n++) {
  const acts = [...html().matchAll(/data-a="(c:[^"]+)"/g)].map(m => m[1]);
  assert(acts.length, 'stuck before the school card');
  click(['c:prolskip', 'c:pick', 'c:sb1', 'c:nm0'].find(a => acts.includes(a)) || acts[0]);
}
click('c:term'); assert(!/second term/i.test(html()), 'term must be closed during foundation school');
click('c:schoolskip');
career().q = [];

const NAMES = ['Chain two', 'Thrust, thrust, pull', 'Thrust, thrust, pull, throw', 'Two-part throw', 'Make him miss'];
click('c:term');
NAMES.forEach(n => assert(html().includes(n), 'missing lesson ' + n));

/* both thumbs down, then lift on GO */
function charge() { const s = G.sk(); if (!s) return; if (s.go != null) G.ptr.clear(); else if (!G.g.a.launched) { G.ptr.set(1, { side: 'L' }); G.ptr.set(2, { side: 'R' }); } }
function begin(i) {
  click('c:term:' + i); assert(html().includes('c:termgo:' + i));
  click('c:termgo:' + i);
  assert.strictEqual(career().pend.type, 'term');
  for (let n = 0; n < 600 && G.phase !== 'bout'; n++) { charge(); run(16); }
  assert.strictEqual(G.phase, 'bout', 'bout did not start, phase ' + G.phase);
  for (let n = 0; n < 200 && !(G.g.a.launched && G.g.b.launched); n++) { charge(); run(16); }
  G.ptr.clear(); assert(G.g.a.launched && G.g.b.launched, 'charge did not happen');
  assert.strictEqual(G.g.b.name, 'Keiko-kun');
}
/* what each detector listens for */
function succeed(i) {
  const g = G.g, P = g.a;
  if (i === 0) { P.chain = 2; P.chainT = g.t; }
  else if (i === 4) g.ev.push({ t: 'punish', w: P });
  else g.ev.push({ t: 'read', w: P, k: 'combo', n: 0, rn: ['', 'One-two, slap down', NAMES[2], NAMES[3]][i] });
}
const total = () => { const c = career(); return JSON.stringify([c.lvl, c.xp]); };

NAMES.forEach((n, i) => {
  begin(i); run(300);
  assert.strictEqual(career().pend.type, 'term', n + ': passed without doing anything');
  const before = total(); succeed(i); run(2600);
  assert(html().includes('Passed: ' + n), n + ': detector did not pass the lesson');
  assert.strictEqual(career().pend, null);
  assert(career().term2[n]); assert.notStrictEqual(total(), before, n + ': no XP');
  console.log('ok  ' + n);
});

/* replay passes again but pays nothing */
let before = total(); begin(0); succeed(0); run(2600);
assert(html().includes('Passed: Chain two')); assert(!html().includes('XP +')); assert.strictEqual(total(), before);
console.log('ok  replay gives no XP');

/* ending the drill early, and leaving by another route, both clear the pending bout */
delete career().term2['Make him miss']; before = total();
begin(4); click('c:term');
assert.strictEqual(career().pend, null); assert(!career().term2['Make him miss']); assert.strictEqual(total(), before);
console.log('ok  interruption clears pending state');

/* the scripted partner really swings */
begin(4); let swings = 0;
for (let n = 0; n < 400 && G.phase === 'bout'; n++) { run(16); if (G.g.b.last && G.g.b.last.act) swings++; }
assert(swings > 0, 'partner never swung');
console.log('ok  scripted partner acts');

/* an older save has no school field at all */
click('c:term'); delete career().school; click('c:term');
assert(/second term/i.test(html()));
console.log('ok  older saves can enter');
console.log('termtest passed');
process.exit(0);
