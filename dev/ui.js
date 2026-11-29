/* ================= GAME / UI ================= */
const STYLE = { pusher: 'Oshi-zumo · pusher and thruster', belt: 'Yotsu-zumo · belt wrestler', tech: 'Small technician', giant: 'Giant · crusher', dummy: 'Practice partner' };
const PLAYER = { name: 'Mikanmaru', mass: 135, str: 1, skill: 1, arche: 'human', color: '#f08a24', skin: '#f7d3ad', trait: 'mikan' };
const SCOUT = { pusher: 'He thrusts and shoves. Get his belt and he loses half his power. Do not lean into him: he pulls.', belt: 'He wants your belt. Thrust his hands away, or pin his arm. Once he has both hands inside, clamp down.', tech: 'He sidesteps and pulls. Stay over your feet, take small steps, and get a grip so he cannot slip away.', giant: 'Heavy, and he pins your arms. Do not meet him head on: move him sideways and make him turn. He tires.' };
const TRAITS = ['dango', 'panda', 'tanuki', 'powder', 'bear', 'rabbit', 'leaf', 'cat', 'stem', 'fox', 'band', 'nori', 'yuzu', 'peach', 'boss'];
// body shape and face by style, with some variety per wrestler. r = a number 0..1 that fixes the look
function shapeOf(arche, r) { const b = { pusher: [1.0, 1.13, 1.0, 1.0], belt: [1.1, 1.05, 1.08, 1.0], tech: [0.9, 1.0, 1.08, 0.96], giant: [1.26, 1.08, 1.15, 1.05], dummy: [1.05, 1, 1, 1] }[arche] || [1, 1, 1, 1], v = k => ((r * 9301 * (k + 3) + 0.37 * k) % 1) * 0.16 - 0.08; return { belly: b[0] + v(1), chest: b[1] + v(2), leg: b[2] + v(3), tall: b[3] + v(4) * 0.5, brow: Math.floor(((r * 7919) % 1) * 3), mole: ((r * 104729) % 1) < 0.22, stub: ((r * 15485863) % 1) < 0.25 && arche !== 'tech' }; }
function foe0(i) { const r = ROSTER[i]; return { name: r[0], arche: r[1], mass: r[2], skill: r[3], str: r[4], color: r[5], pref: r[6], skin: ['#f3c9a0', '#eebf94', '#f9dcc0'][i % 3], trait: TRAITS[i] }; }
function foe(i, seed) { const f = foe0(i); if (seed) { const h = k => Math.abs(Math.sin((seed * 15 + i) * 12.9898 + k * 78.233) * 43758.5453) % 1; f.name = NAME_A[Math.floor(h(1) * NAME_A.length)] + NAME_B[Math.floor(h(2) * NAME_B.length)]; f.color = FOE_COL[Math.floor(h(3) * FOE_COL.length)]; f.trait = TRAITS[Math.floor(h(4) * TRAITS.length)]; f.pref = h(5) < 0.7 ? 'r' : 'l'; f.mass = Math.round(f.mass + (h(6) - 0.5) * 16); } f.shp = shapeOf(f.arche, (i * 0.618 + 0.11) % 1); f.sek = true; return f; }
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
// how the loser goes down for each cause, and how the winner follows through
const FALLS = {
  flip: 'uwatenage shitatenage kotenage sukuinage kubinage kakenage nichonage yaguranage harimanage',
  over: 'koshinage ipponzeoi tsukaminage yobimodoshi izori kakezori shumokuzori tasukizori sototasukizori tsutaezori kawazugake',
  face: 'slap sokubiotoshi uwatedashinage shitatedashinage katasukashi tottari amiuchi tsukiotoshi kekaeshi ketaguri tsumatori susotori tug',
  twist: 'uwatehineri shitatehineri makiotoshi kotehineri kubihineri tokkurinage osakate zubuneri kainahineri sakatottari uchimuso sotomuso kirikaeshi nimaigeri gasshohineri',
  legs: 'sotogake uchigake chongake watashikomi mitokorozeme komatasukui sotokomata omata kozumatori susoharai okurigake',
  knee: 'sabaori', sit: 'ashitori', slam: 'slam'
};
const FALLOF = {}; for (const k in FALLS) for (const n of FALLS[k].split(' ')) FALLOF[n] = k;
/* ---- finish motion (artist brief: dev/finish-brief.md). Pure functions of the fall, so replay and both phones draw the same. ---- */
// th: final tilt toward the fall line. land: U back, D front, S side. turns: +-1 long-axis twist. roll: swivel that returns. peak/skew: arc height and apex time.
const finP = o => Object.assign({ th: Math.PI / 2, land: 'U', turns: 0, roll: 0, peak: 0, skew: 1, lift0: 0, trav: 0.6, squash: 0, bounce: 0.2, arms: 'spread', legs: 'loose' }, o);
const FINISH = {};
const finAdd = (names, o) => { const p = finP(o); p.id = names.split(' ')[0]; for (const n of names.split(' ')) FINISH[n] = p; };
// belt and body throws: a rolling arc
finAdd('uwatenage', { turns: 1, peak: 1.15, trav: 1.0, bounce: 0.26, arms: 'trail' });
finAdd('shitatenage', { turns: -1, peak: 0.75, skew: 0.85, trav: 0.8, bounce: 0.22, arms: 'trail' });
finAdd('sukuinage', { land: 'S', roll: 0.9, peak: 0.7, trav: 0.9, arms: 'trail' });
finAdd('kotenage', { land: 'S', turns: 1, peak: 0.85, skew: 1.25, trav: 0.85, arms: 'trap' });
finAdd('kubinage', { roll: -1.1, peak: 1.05, skew: 0.75, trav: 0.9, arms: 'tuck' });
finAdd('kakenage nichonage', { turns: 1, peak: 0.9, trav: 0.85, legs: 'hook' });
finAdd('yaguranage', { roll: 1.2, peak: 1.5, skew: 1.3, trav: 0.7, bounce: 0.3, legs: 'hook' });
finAdd('harimanage', { roll: -0.7, peak: 1.25, skew: 1.15, trav: 1.1, bounce: 0.26 });
// over the hip or shoulder: end over end
finAdd('koshinage', { th: Math.PI * 1.5, peak: 1.5, trav: 1.2, bounce: 0.28, arms: 'tuck' });
finAdd('ipponzeoi', { th: Math.PI * 1.5, peak: 1.9, skew: 1.2, trav: 1.5, bounce: 0.3, arms: 'trap' });
finAdd('yobimodoshi', { th: Math.PI * 1.5, roll: 0.8, peak: 1.7, skew: 0.8, trav: 1.4, bounce: 0.34 });
finAdd('tsukaminage', { land: 'S', turns: 1, peak: 0.45, lift0: 0.55, trav: 1.1, bounce: 0.3 });
// backward body drops: late apex, over the man arching underneath
finAdd('izori tasukizori sototasukizori shumokuzori tsutaezori', { th: Math.PI * 1.5, peak: 2.0, skew: 1.45, trav: 1.5, bounce: 0.3, arms: 'tuck' });
finAdd('kakezori', { th: Math.PI * 1.5, peak: 1.4, skew: 1.35, trav: 1.1, legs: 'hook' });
finAdd('kawazugake', { roll: 0.6, peak: 0.55, trav: 0.7, bounce: 0.28, legs: 'hook' });
finAdd('utchari', { land: 'S', turns: -1, peak: 0.9, skew: 1.35, trav: 1.2, bounce: 0.28, arms: 'trail' });
// pulled or turned down onto the front
finAdd('slap tug', { land: 'D', peak: 0.1, trav: 1.15, bounce: 0.1, arms: 'brace' });
finAdd('sokubiotoshi', { land: 'D', peak: 0.05, trav: 0.6, squash: 0.15, bounce: 0.14, arms: 'brace' });
finAdd('uwatedashinage', { land: 'D', roll: 1.4, peak: 0.35, trav: 1.4, bounce: 0.1, arms: 'trail' });
finAdd('shitatedashinage', { land: 'D', roll: -1.0, peak: 0.2, trav: 1.25, bounce: 0.1, arms: 'trail' });
finAdd('katasukashi tsukiotoshi', { land: 'D', roll: 0.9, peak: 0.15, trav: 0.9, bounce: 0.14, arms: 'brace' });
finAdd('tottari', { land: 'D', roll: -0.8, peak: 0.3, trav: 1.1, arms: 'trap' });
finAdd('amiuchi', { land: 'S', turns: -1, peak: 0.8, trav: 1.2, arms: 'trap' });
finAdd('kekaeshi ketaguri', { land: 'D', peak: 0.35, skew: 0.75, trav: 0.8, arms: 'brace', legs: 'hook' });
finAdd('tsumatori susotori', { land: 'D', peak: 0.2, trav: 0.7, arms: 'brace', legs: 'heels' });
// twist downs: low, the turn is the action
finAdd('uwatehineri', { land: 'S', turns: 1, trav: 0.45, bounce: 0.14, arms: 'trail' });
finAdd('shitatehineri', { land: 'S', turns: -1, trav: 0.4, bounce: 0.14, arms: 'trail' });
finAdd('makiotoshi', { turns: 1, peak: 0.25, trav: 0.7, arms: 'tuck' });
finAdd('kubihineri tokkurinage', { turns: -1, trav: 0.35, squash: 0.1, arms: 'brace' });
finAdd('zubuneri', { land: 'D', turns: 1, trav: 0.3, squash: 0.15, bounce: 0.1, arms: 'tuck' });
finAdd('kotehineri kainahineri sakatottari', { land: 'S', turns: 1, peak: 0.15, trav: 0.5, arms: 'trap' });
finAdd('osakate', { turns: -1, peak: 0.4, trav: 0.65, arms: 'trap' });
finAdd('gasshohineri', { land: 'S', turns: -1, peak: 0.2, trav: 0.4, arms: 'tuck' });
finAdd('uchimuso sotomuso', { land: 'S', roll: 1.2, trav: 0.35, legs: 'hook' });
finAdd('kirikaeshi nimaigeri', { turns: 1, peak: 0.25, trav: 0.45, legs: 'hook' });
// trips and leg picks
finAdd('sotogake uchigake okurigake', { peak: 0.2, skew: 0.8, trav: 0.45, bounce: 0.24, legs: 'hook' });
finAdd('chongake', { roll: -1.2, peak: 0.25, trav: 0.55, legs: 'hook' });
finAdd('komatasukui sotokomata omata', { peak: 0.7, skew: 0.8, trav: 0.55, bounce: 0.26, legs: 'hook' });
finAdd('kozumatori susoharai', { peak: 0.5, skew: 0.65, trav: 0.45, bounce: 0.24, legs: 'up' });
finAdd('watashikomi mitokorozeme', { trav: 0.8, squash: 0.08, bounce: 0.16, legs: 'hook' });
finAdd('ashitori', { th: 0.5, trav: 0.2, squash: 0.2, bounce: 0.08, legs: 'sit' });
// drops, collapses and untouched falls
finAdd('slam', { lift0: 0.55, peak: 0.35, skew: 0.6, trav: 0.2, squash: 0.1, bounce: 0.32 });
finAdd('sabaori', { th: 0.55, land: 'D', trav: 0.15, squash: 0.28, bounce: 0.05, arms: 'tuck', legs: 'folded' });
finAdd('tsukite', { th: 1.15, land: 'D', trav: 0.35, bounce: 0.05, arms: 'brace', legs: 'folded' });
finAdd('tsukihiza', { th: 0.4, land: 'D', trav: 0.15, squash: 0.25, bounce: 0.04, arms: 'tuck', legs: 'folded' });
finAdd('koshikudake', { th: 0.65, trav: 0.15, squash: 0.22, bounce: 0.1, legs: 'sit' });
// when no technique names the fall, the coarse kind does
const FINKIND = { flip: FINISH.uwatenage, over: FINISH.koshinage, face: FINISH.slap, twist: FINISH.uwatehineri, legs: FINISH.sotogake, knee: FINISH.sabaori, sit: FINISH.ashitori, slam: FINISH.slam,
  back: finP({ id: 'back', peak: 0.15, trav: 0.7, bounce: 0.22 }), crushb: finP({ id: 'crushb', trav: 0.4, squash: 0.14, bounce: 0.06 }) };
const finProfile = (kind, tech) => (tech && Object.prototype.hasOwnProperty.call(FINISH, tech) ? FINISH[tech] : FINKIND[kind]) || FINKIND.twist;
// where the loser is at fall time t, with flight length dur. sg is the mirror parity of this fall.
function finPose(p, face, dx, dy, sg, t, dur) {
  const u = Math.max(0, Math.min(1, t / dur)), e = u * u * (3 - 2 * u), air = Math.sin(Math.PI * u), after = Math.max(0, t - dur);
  const side = p.th > Math.PI ? -1 : 1, line = Math.atan2(dy, dx), target = p.land === 'S' ? line + sg * (p.turns || 1) * Math.PI / 2 : line + ((p.land === 'D') === (side > 0) ? 0 : Math.PI);
  let turn = Math.atan2(Math.sin(target - face), Math.cos(target - face));
  if (Math.abs(turn) > Math.PI - 0.00001) turn = Math.PI * sg * (p.turns || 1);
  const lift = p.peak * Math.sin(Math.PI * Math.pow(u, p.skew)) + p.lift0 * (1 - u * u) + Math.abs(Math.sin(after * 16)) * Math.exp(-after * 9) * p.bounce;
  return { u, e, yaw: face + turn * e + p.roll * sg * air, th: p.th * e, lift: Math.max(0, lift), trav: p.trav * e, squash: p.squash * e + (after ? p.bounce * 0.5 * Math.exp(-after * 14) : 0), wob: after ? Math.sin(after * 14) * Math.exp(-after * 6) * p.bounce : 0 };
}
// hand and foot targets for one side s (+1 right). local frame: x front, y side, z up the body.
const FINARM = { spread: [0.1, 1.6, 1.85], brace: [1.15, 0.75, 2.15], tuck: [0.85, 0.5, 1.35], trail: [-0.35, 1.2, 2.35] };
const FINLEG = { loose: [0.2, 0.85, -0.3], up: [0.95, 0.85, 0.05], heels: [-0.85, 0.7, 0.15], folded: [-0.8, 0.8, -0.1], sit: [1.2, 0.95, -0.05] };
function finLimb(p, s, sg) {
  let a = FINARM[p.arms], l = FINLEG[p.legs];
  if (p.arms === 'trail') a = s === sg ? FINARM.trail : FINARM.spread;
  if (p.arms === 'trap') a = s === sg ? [0.95, 0.15, 1.2] : FINARM.spread;
  if (p.legs === 'hook') l = s === sg ? [1.25, 0.55, 0.55] : [-0.1, 0.85, -0.35];
  return { hand: [a[0], s * a[1], a[2]], foot: [l[0], s * l[1], l[2]] };
}
// the man still standing: a follow-through that has fully gone by the time the bout is called. ang leans at the loser; dip and step are in body radii.
function finFollow(p, t) {
  const e = t <= 0 || t >= 1.1 ? 0 : t < 0.2 ? Math.sin(t / 0.2 * Math.PI / 2) : Math.pow(Math.cos((t - 0.2) / 0.9 * Math.PI / 2), 2);
  const solo = /^(tsukite|tsukihiza|koshikudake)$/.test(p.id);
  const m = solo ? [0, 0, 0] : p.th > Math.PI ? [-0.16, 0.14, -0.12] : p.id === 'slam' || p.id === 'sabaori' || p.id === 'crushb' ? [0.12, 0.18, 0.18] : p.legs === 'hook' && !p.turns ? [0.09, 0.04, 0.16] : p.turns || p.peak > 0.6 ? [0.13, 0.08, 0.05] : p.land === 'D' ? [-0.09, 0.03, -0.22] : [0.05, 0.03, 0.14];
  return { ang: m[0] * e, dip: m[1] * e, step: m[2] * e };
}
// forced out on his feet: heel-over rocking that dies away. a thrust sends him rocking harder.
const finOut = (since, big) => since <= 0 || since >= 1.2 ? 0 : (big ? 0.2 : 0.11) * Math.sin(since * (big ? 10 : 8)) * Math.exp(-since * 2.6) * (1 - since / 1.2);
const FOLLOW = { flip: 'throw', over: 'sori', face: 'pull', twist: 'throw', legs: 'kick', knee: 'crush', sit: 'lunge', slam: 'crush', back: 'lunge', crushb: 'crush' };
function shade(hex, f) { const n = parseInt(hex.slice(1), 16), c = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map(v => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)); return `rgb(${c[0]},${c[1]},${c[2]})`; }

function boot() {
  const $ = id => document.getElementById(id);
  const cv = $('c'), ctx = cv.getContext('2d'), panel = $('panel'), skipBtn = $('skip'), pauseBtn = $('pause'); let paused = false;
  const KY = 0.64, KZ = 0.85, OUT = '#3b2a22';
  let W = 0, H = 0, S0 = 60, S = 60, Z = 1, DPR = 1, cx = 0, cy = 0, camx = 0, camy = 0, shake = 0, flash = 0;
  const BT = {}, STK = { x: 0, y: 0, r: 50 }, FIST = { lx: 0, rx: 0, y: 0, r: 48 }, SAFE = { t: 0, b: 0, l: 0, r: 0 };
  const DEV = { x: 0, w: 360, cx: 180 }, SCR = { x: 0, y: 0, w: 360, h: 360 }, STRIP = { x: 0, y: 0, w: 360, h: 84 }, DECK = { y: 0, h: 260 }; // handheld layout: screen on top, controls below
  const motionQuery = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)');
  function reducedEffects() { return save.effects === 'reduced' || (save.effects !== 'full' && motionQuery && motionQuery.matches); }
  let vsLayout = false, lefty = false, wide = false; // lefty: the stick on the right, the buttons on the left (Settings)
  // keyboard play: on a computer with a mouse, or as soon as a key is pressed, prompts name keys instead of thumbs and swipes; a touch on the screen switches back
  let kbd = !!(window.matchMedia && window.matchMedia('(pointer: fine)').matches); // a laptop with a touchscreen still starts with keys; touching the screen switches
  let padOn = false; // a controller was used last: prompts name its buttons
  const mkKT = pad => { const L = pad ? { fist: 'A', launch: 'As you release: left stick right = all-out · up slap · down grab · X thrust', move: 'Left stick moves · LT light step · RT big step', grab: 'Tap X and B to grab. Hold A, Y, X or B to see its moves.', pushAim: 'Press A with the right stick aimed', handAim: 'Press X or B with the right stick aimed', down: 'aim the right stick down and press it', brk: 'Tap A to break it', letgo: 'Let go of the left stick', stick: 'the left stick', lh: 'X', rh: 'B', hh: 'that hand (X or B)', push: 'A', trip: 'Y', thumbs: 'sticks' } : { fist: 'Space', launch: 'As you release: hold D to charge all-out · W slap · S grab · F thrust', move: 'WASD move · Z light · Shift big step', grab: 'Left and right click to grab. Hold Space, F or a click to see its moves.', pushAim: 'Press Space together with W/A/S/D', handAim: 'Click and drag', down: 'drag down with it', brk: 'Tap Space to break it', letgo: 'Let go of WASD', stick: 'WASD', lh: 'left click', rh: 'right click', hh: 'that hand (left or right click)', push: 'Space', trip: 'F', thumbs: 'keys' };
    const lc = t => t.charAt(0).toLowerCase() + t.slice(1);
    return [[/Hold both thumbs down/g, 'Hold ' + L.fist], [/hold both thumbs/g, 'hold ' + L.fist], [/Hold BOTH thumbs on the screen/g, 'Hold ' + L.fist], [/lift them both/g, 'let go of ' + L.fist],
      [/Left thumb: drag toward him all-out, away for a forearm charge, up or down to sidestep/g, L.launch],
      [/Swipe up to throw salt/g, 'Press ' + L.fist + ' to throw salt'], [/Tap both thumbs together to clap/g, 'Press ' + L.fist + ' to clap'], [/Hold to lift your leg/g, 'Hold ' + L.fist + ' to lift your leg'],
      [/hold to move · quick swipe = big step/g, L.move], [/Tap each HAND once to grab\. Hold a button to see its moves\./g, L.grab],
      [/Swipe PUSH/g, L.pushAim], [/swipe PUSH/g, lc(L.pushAim)], [/Swipe (?:a gripping HAND|a gripping hand|a HAND|a hand|that HAND|the SAME hand)/g, L.handAim], [/swipe (?:a gripping HAND|a gripping hand|a HAND|a hand|that HAND|the SAME hand)/g, lc(L.handAim)],
      [/swipe it down/g, L.down], [/Thrust to break it/g, L.brk], [/Let go of the stick/g, L.letgo], [/the stick/g, L.stick], [/\bL HAND\b/g, L.lh], [/\bR HAND\b/g, L.rh], [/\bthat HAND\b/g, L.hh], [/\bBUMP\b/g, L.push], [/\bPUSH\b/g, L.push], [/\bTRIP\b/g, L.trip], [/\bthumbs\b/g, L.thumbs]]; };
  const KT = mkKT(false), KTP = mkKT(true);
  const kt = s => { if (!kbd || !s) return s; for (const [a, b] of (padOn ? KTP : KT)) s = s.replace(a, b); return s; };
  document.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { kbd = false; padOn = false; document.body.classList.remove('pad'); } }, true);
  function resize() {
    DPR = Math.min(2, window.devicePixelRatio || 1); W = cv.clientWidth || 360; H = cv.clientHeight || 640; cv.width = W * DPR; cv.height = H * DPR;
    try { const cs = getComputedStyle($('safe')); SAFE.t = parseFloat(cs.paddingTop) || 0; SAFE.b = parseFloat(cs.paddingBottom) || 0; SAFE.l = parseFloat(cs.paddingLeft) || 0; SAFE.r = parseFloat(cs.paddingRight) || 0; } catch (e) { }
    // Two layouts. Portrait: a tall handheld, screen on top, guide strip, then the control deck with the buttons low under the thumbs.
    // Wide (landscape phones, tablets, computers): the screen fills the middle, the guide strip under it, the stick in a left column and the buttons in a right column.
    wide = !vsLayout && W > H * 1.15 && W >= 560;
    const L = lefty && !vsLayout; let r, bcx, bcy;
    if (wide) {
      DEV.x = 0; DEV.w = W; DEV.cx = W / 2;
      r = clamp(Math.min(H * 0.085, W * 0.042), 24, 46);
      const side = clamp(Math.max(r * 4.6 + 28, W * 0.17), 150, 330), stripH = H < 460 ? 72 : 84;
      SCR.y = SAFE.t + (H < 460 ? 8 : 14); SCR.h = Math.round(H - SAFE.b - SCR.y - 18 - stripH - 6);
      SCR.w = Math.round(Math.min(W - SAFE.l - SAFE.r - 2 * side, SCR.h * 1.7)); SCR.x = Math.round((W - SCR.w) / 2);
      STRIP.x = SCR.x; STRIP.w = SCR.w; STRIP.y = SCR.y + SCR.h + 18; STRIP.h = stripH;
      DECK.y = SCR.y; DECK.h = H - SAFE.b - 8 - DECK.y;
      const lc = (SAFE.l + SCR.x - 10) / 2, rc = (SCR.x + SCR.w + 10 + W - SAFE.r) / 2;
      bcx = L ? lc : rc; bcy = H - SAFE.b - r * 2.45 - 16;
      STK.r = clamp(Math.min(side * 0.3, H * 0.11), 34, 58); STK.x = L ? rc : lc; STK.y = bcy;
      FIST.lx = lc; FIST.rx = rc; FIST.y = bcy; FIST.r = clamp(H * 0.09, 32, 52);
    } else {
      DEV.w = Math.min(W - SAFE.l - SAFE.r, Math.max(H * 0.58, 300)); DEV.x = (W - DEV.w) / 2; DEV.cx = W / 2;
      const phone = DEV.w >= W - SAFE.l - SAFE.r - 1, mx = phone ? 8 : 14; // on a phone the device is the whole width: thin bezels, more screen
      r = Math.min(42, DEV.w * 0.105);
      const deckNeed = Math.max(160, r * 5 + 28);
      SCR.w = DEV.w - 2 * mx; SCR.x = DEV.x + mx; SCR.y = SAFE.t + (phone ? 12 : 18);
      SCR.h = Math.round(clamp(H - SAFE.b - SCR.y - 18 - 84 - 6 - deckNeed, Math.min(SCR.w * 0.85, (H - SAFE.t - SAFE.b) * 0.42), SCR.w * 1.32));
      STRIP.x = SCR.x; STRIP.w = SCR.w; STRIP.y = SCR.y + SCR.h + 18; STRIP.h = 84;
      if (vsLayout) { const sd = clamp((H - 260) / 2, 170, 250); SCR.x = DEV.x + 14; SCR.w = DEV.w - 28; SCR.y = sd; SCR.h = H - 2 * sd; STRIP.x = SCR.x; STRIP.w = SCR.w; STRIP.y = SCR.y + SCR.h + 4; STRIP.h = 30; }
      DECK.y = STRIP.y + STRIP.h + 6; DECK.h = Math.max(150, H - SAFE.b - 8 - DECK.y);
      if (vsLayout) r = Math.min(40, DEV.w * 0.1, DECK.h * 0.2);
      bcx = DEV.x + DEV.w * (L ? 0.27 : 0.73);
      bcy = vsLayout ? DECK.y + DECK.h * 0.55 : Math.max(DECK.y + r * 2.5 + 8, DECK.y + DECK.h - r * 2.45 - 14); // low, where the thumbs rest
      STK.r = Math.min(54, DEV.w * 0.14, DECK.h * 0.26); STK.x = DEV.x + DEV.w * (L ? 0.75 : 0.25); STK.y = bcy;
      FIST.lx = DEV.x + DEV.w * 0.27; FIST.rx = DEV.x + DEV.w * 0.73; FIST.r = Math.min(48, DECK.h * 0.24); FIST.y = vsLayout ? DECK.y + DECK.h * 0.52 : bcy;
    }
    S0 = Math.min(SCR.w / 5.0, SCR.h / 4.9); cx = SCR.w / 2; cy = SCR.h * (SCR.h > SCR.w * 1.1 ? 0.6 : 0.63);
    BT.hl = { x: bcx - r * 1.18, y: bcy - r * 1.2 + r * 0.2, r }; BT.hr = { x: bcx + r * 1.18, y: bcy - r * 1.2 - r * 0.2, r };
    BT.trip = { x: bcx - r * 1.18, y: bcy + r * 1.2 + r * 0.2, r }; BT.push = { x: bcx + r * 1.18, y: bcy + r * 1.2 - r * 0.2, r: r * 1.06 };
    BT.rel = wide ? { x: bcx, y: bcy - r * 3.1, r: r * 0.6 } : { x: DEV.cx, y: Math.min(DECK.y + Math.max(15, r * 0.5), bcy - r * 2.6), r: r * 0.6 };
    try { pauseBtn.style.top = (SCR.y + SCR.h - 34) + 'px'; pauseBtn.style.left = (SCR.x + 8) + 'px'; } catch (e) { }
    try { skipBtn.style.top = (SCR.y + 44) + 'px'; skipBtn.style.right = (W - SCR.x - SCR.w + 8) + 'px'; } catch (e) { }
  }
  window.addEventListener('resize', resize); window.addEventListener('orientationchange', () => setTimeout(resize, 250)); if (window.visualViewport) window.visualViewport.addEventListener('resize', resize); resize(); setTimeout(resize, 300);
  // a long press must never select, magnify, zoom or open a menu
  const stop = e => { e.preventDefault(); };
  for (const ev of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'gesturechange', 'gestureend', 'dblclick']) document.addEventListener(ev, stop, { passive: false });
  for (const ev of ['touchstart', 'touchmove', 'touchend']) cv.addEventListener(ev, stop, { passive: false });
  document.addEventListener('touchmove', e => { if (!(e.target.closest && e.target.closest('#panel'))) e.preventDefault(); }, { passive: false });
  const canFull = !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen);
  function goFull() { try { const el = document.documentElement, f = el.requestFullscreen || el.webkitRequestFullscreen; if (document.fullscreenElement || document.webkitFullscreenElement) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else if (f) { const r = f.call(el); if (r && r.catch) r.catch(() => { }); } } catch (e) { } setTimeout(resize, 300); }
  const proj = (x, y, z) => ({ x: cx + (x - camx) * S, y: cy + (y - camy) * S * KY - (z || 0) * S * KZ });

  /* save */
  let save = { day: 1, w: 0, l: 0, book: {}, ritual: true, pref: 'r' };
  try { const s = JSON.parse(localStorage.getItem('mochi-basho-v2')); if (s && s.day) save = Object.assign(save, s); } catch (e) { }
  const store = () => { try { localStorage.setItem('mochi-basho-v2', JSON.stringify(save)); } catch (e) { } };
  lefty = !!save.lefty; resize();

  /* audio */
  let AC = null, MG = null, AMB = null;
  function audioOn() {
    if (AC) { try { if (AC.state === 'suspended') AC.resume(); } catch (e) { } return; }
    try { AC = new (window.AudioContext || window.webkitAudioContext)(); MG = AC.createGain(); MG.gain.value = save.snd === false ? 0 : 1; MG.connect(AC.destination);
      // the hall: a looping bed of crowd murmur, and a brighter layer that rises with the excitement
      const n = AC.sampleRate * 4, b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); let lp = 0, env = 0.5;
      for (let i = 0; i < n; i++) { if (i % 1800 === 0) env = 0.35 + Math.random() * 0.65; lp += (env - lp) * 0.0008; a[i] = (Math.random() * 2 - 1) * lp; }
      const src = AC.createBufferSource(); src.buffer = b; src.loop = true;
      const f1 = AC.createBiquadFilter(); f1.type = 'lowpass'; f1.frequency.value = 340; f1.Q.value = 0.3; const g1 = AC.createGain(); g1.gain.value = 0;
      const f2 = AC.createBiquadFilter(); f2.type = 'bandpass'; f2.frequency.value = 900; f2.Q.value = 0.5; const g2 = AC.createGain(); g2.gain.value = 0;
      { const fm = [300, 430, 620, 900, 1300, 1900]; fm.forEach((fq, i) => { const bp = AC.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = fq; bp.Q.value = 5; const vg = AC.createGain(); vg.gain.value = 0.55; const l = AC.createOscillator(), lg = AC.createGain(); l.frequency.value = 1.7 + i * 0.83; lg.gain.value = 0.45; l.connect(lg); lg.connect(vg.gain); l.start(); const l2 = AC.createOscillator(), lg2 = AC.createGain(); l2.frequency.value = 0.23 + i * 0.11; lg2.gain.value = 0.3; l2.connect(lg2); lg2.connect(vg.gain); l2.start(); src.connect(bp); bp.connect(vg); vg.connect(g1); }); f1.frequency.value = 180; const rg = AC.createGain(); rg.gain.value = 0.5; src.connect(f1); f1.connect(rg); rg.connect(g1); } g1.connect(MG); src.connect(f2); f2.connect(g2); g2.connect(MG); src.start(); AMB = { g1, g2 }; loadSmp();
    } catch (e) { AC = null; }
  }
  /* music: a small step sequencer on a five-note scale, one track per mood */
  const SC = [73.42, 77.78, 98, 110, 116.54, 146.83, 155.56, 196, 220, 233.08, 293.66, 311.13, 392, 440, 466.16, 587.33, 622.25];
  let MUS = null;
  function mOut() { return MUS ? MUS.g : MG; }
  function pluck(n, t, v, d) { try { const o = AC.createOscillator(), o2 = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), fr = SC[n]; o.type = 'triangle'; o2.type = 'sawtooth'; o.frequency.value = fr; o2.frequency.value = fr * 1.004; f.type = 'lowpass'; f.frequency.setValueAtTime(2600, t); f.frequency.exponentialRampToValueAtTime(500, t + (d || 0.5)); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v || 0.12, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + (d || 0.5)); o.connect(f); o2.connect(f); f.connect(g); g.connect(mOut()); o.start(t); o2.start(t); o.stop(t + (d || 0.5) + 0.02); o2.stop(t + (d || 0.5) + 0.02); } catch (e) { } }
  function flute(n, t, d, v) { try { const o = AC.createOscillator(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(); o.type = 'sine'; o.frequency.value = SC[n]; l.frequency.value = 5; lg.gain.value = SC[n] * 0.008; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(v || 0.09, t + 0.09); g.gain.setValueAtTime(v || 0.09, t + d * 0.7); g.gain.linearRampToValueAtTime(0.0001, t + d); o.connect(g); g.connect(mOut()); o.start(t); l.start(t); o.stop(t + d + 0.02); l.stop(t + d + 0.02); } catch (e) { } }
  function boom(t, v, f) { try { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(f || 120, t); o.frequency.exponentialRampToValueAtTime((f || 120) * 0.42, t + 0.3); g.gain.setValueAtTime(v || 0.4, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.34); o.connect(g); g.connect(mOut()); o.start(t); o.stop(t + 0.36); } catch (e) { } }
  function tok(t, v, f) { try { const o = AC.createOscillator(), g = AC.createGain(); o.type = 'square'; o.frequency.value = f || 1500; g.gain.setValueAtTime(v || 0.05, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.04); o.connect(g); g.connect(mOut()); o.start(t); o.stop(t + 0.05); } catch (e) { } }
  const _ = -1;
  const TRK = {
    calm: { bpm: 76, f: (i, t) => { const m = [5, _, 7, _, 8, _, 7, 5, _, 4, 5, _, 7, _, _, _, 8, _, 10, _, 9, 8, 7, _, 5, _, 4, _, 5, _, _, _][i % 32]; if (m >= 0) pluck(m, t, 0.1, 0.9); if (i % 16 === 0) pluck(0, t, 0.09, 1.6); if (i % 16 === 8) pluck(3, t, 0.07, 1.4); if (i % 64 === 48) flute(12, t, 1.8, 0.035); } },
    stable: { bpm: 96, f: (i, t) => { const m = [5, 7, _, 8, 7, _, 5, _, 4, 5, _, 7, _, 5, _, _, 8, 10, _, 9, 8, _, 7, _, 5, 7, 8, _, 7, _, 5, _][i % 32]; if (m >= 0) pluck(m, t, 0.09, 0.45); if (i % 4 === 0) tok(t, 0.03, 900); if (i % 8 === 4) tok(t, 0.025, 1300); if (i % 16 === 0) boom(t, 0.14, 98); if (i % 16 === 0) pluck([0, 3, 2, 0][(i >> 4) % 4], t, 0.09, 1.1); } },
    drama: { bpm: 62, f: (i, t) => { if (i % 16 === 0) { pluck(0, t, 0.11, 2.6); pluck(5, t + 0.02, 0.05, 2.2); } const m = [_, _, 10, _, 11, _, 10, _, 8, _, _, _, 7, _, _, _, _, _, 8, _, 10, _, 12, _, 11, _, _, _, 10, _, _, _][i % 32]; if (m >= 0) flute(m, t, 0.9, 0.06); if (i % 32 === 24) boom(t, 0.16, 70); } },
    tension: { bpm: 58, f: (i, t) => { if (i % 8 === 0) boom(t, 0.3, 80); if (i % 8 === 3) boom(t, 0.14, 80); if (i % 16 === 0) pluck(0, t, 0.08, 2.4); if (i % 16 === 10) pluck(1, t, 0.06, 1.6); if (i % 32 === 20) flute(11, t, 1.6, 0.03); } },
    battle: { bpm: 138, f: (i, t) => { const k = i % 16; if (k === 0 || k === 6 || k === 8) boom(t, 0.3, 110); if (k === 3 || k === 11 || k === 14) boom(t, 0.16, 150); if (k % 2 === 0) tok(t, 0.022, 2000); const m = [5, _, 5, 7, _, 5, 8, _, 5, _, 5, 7, _, 9, 8, 7][k]; if (m >= 0) pluck(m, t, 0.075, 0.22); if (k === 0) pluck([0, 0, 2, 3][(i >> 4) % 4], t, 0.1, 0.5); if (excite > 0.55 && (k === 4 || k === 12)) flute([12, 14, 13, 15][(i >> 3) % 4], t, 0.35, 0.05); } },
    rival: { bpm: 150, f: (i, t) => { const k = i % 16; if (k % 4 === 0) boom(t, 0.32, 105); if (k === 2 || k === 7 || k === 10 || k === 13 || k === 15) boom(t, 0.15, 160); if (k % 2 === 1) tok(t, 0.025, 2300); const m = [5, 6, 5, _, 8, _, 6, 5, 10, _, 9, 8, _, 6, 5, _][k]; if (m >= 0) pluck(m, t, 0.08, 0.2); if (k === 0) pluck([0, 1, 0, 3][(i >> 4) % 4], t, 0.11, 0.5); if (k === 8) flute([12, 11, 13, 15][(i >> 4) % 4], t, 0.5, 0.05); } }
  };
  function musTick() {
    if (!AC) return; if (!MUS) { try { MUS = { g: AC.createGain(), trk: null, i: 0, nt: 0, vol: 0 }; MUS.g.gain.value = 0; MUS.g.connect(MG); setInterval(() => { try { if (!MUS.trk || save.mus === false || AC.state !== 'running') return; const T = TRK[MUS.trk], st = 30 / T.bpm; if (MUS.nt < AC.currentTime) MUS.nt = AC.currentTime + 0.05; while (MUS.nt < AC.currentTime + 0.25) { T.f(MUS.i, MUS.nt); MUS.i++; MUS.nt += st; } } catch (e) { } }, 70); } catch (e) { MUS = null; return; } }
    const inRing = !!g && panel.hidden; let want = inRing ? (phase === 'bout' ? (E && (E.rival || E.boss) ? 'rival' : 'battle') : phase === 'decision' || phase === 'result' ? null : 'tension') : storyOn ? 'drama' : mode === 'career' && !panel.hidden && phase !== 'title' ? 'stable' : 'calm';
    if (paused) want = MUS.trk; if (want !== MUS.trk) { MUS.trk = want; MUS.i = 0; MUS.nt = 0; }
    try { MUS.g.gain.setTargetAtTime(save.mus === false || !want ? 0 : want === 'battle' || want === 'rival' ? 0.75 : 0.9, AC.currentTime, 0.15); } catch (e) { }
  }
  const jingle = { win: () => { if (!AC) return; const t = AC.currentTime + 0.05; [5, 7, 8, 10, 12].forEach((n, i) => pluck(n, t + i * 0.11, 0.14, 0.7)); boom(t, 0.4, 110); boom(t + 0.55, 0.45, 90); flute(15, t + 0.55, 1.1, 0.07); },
    lose: () => { if (!AC) return; const t = AC.currentTime + 0.05; [10, 9, 7, 6, 5].forEach((n, i) => flute(n, t + i * 0.22, 0.4, 0.07)); boom(t + 1.1, 0.3, 70); },
    fanfare: () => { if (!AC) return; const t = AC.currentTime + 0.03; [5, 8, 10, 12, 15].forEach((n, i) => { pluck(n, t + i * 0.08, 0.13, 0.8); }); [12, 15, 17 - 1].forEach((n, i) => flute(n, t + 0.4 + i * 0.02, 1.0, 0.045)); boom(t + 0.4, 0.35, 100); },
    sting: () => { if (!AC) return; const t = AC.currentTime + 0.02; boom(t, 0.55, 75); pluck(0, t, 0.16, 1.8); pluck(1, t + 0.02, 0.12, 1.8); pluck(6, t + 0.16, 0.1, 1.2); },
    coin: () => { if (!AC) return; const t = AC.currentTime + 0.01; tok(t, 0.06, 1318); tok(t + 0.07, 0.06, 1760); pluck(15, t + 0.07, 0.06, 0.4); },
    page: () => { noise(0.1, 0.05, 5200); noise(0.06, 0.04, 2400); },
    stamp: () => { tone(180, 0.12, 'sine', 0.4, 70); later(() => tone(1200, 0.04, 'square', 0.08, 800), 30); },
    pick: () => { if (!AC) return; const t = AC.currentTime + 0.01; pluck(8, t, 0.1, 0.3); pluck(12, t + 0.06, 0.1, 0.5); },
    heart: () => { tone(62, 0.12, 'sine', 0.5, 40); later(() => tone(56, 0.14, 'sine', 0.35, 38), 160); },
    slam: () => { if (SMP.fall) return playS('fall', 0.9); tone(60, 0.45, 'sine', 0.7, 28); noise(0.25, 0.3, 160); noise(0.5, 0.12, 900); },
    roar: () => { if (SMP.cheer) return playS('cheer', 0.9); noise(1.4, 0.07, 650); noise(1.0, 0.035, 1100); } };
  // each tournament has its own hall: colours, crowd, decorations (this styling is the game's own)
  const VENUES = [
    { name: 'Tokyo · January', wall: ['#141a3a', '#2a2f5c', '#121633'], ban: ['#c0392b', '#e8b93a', '#fbf6ea'], coat: ['#2d3142', '#4b3a5a', '#5a2a2a', '#2a4b5a', '#3a3a44'], acc: 'pine', tint: 'rgba(120,150,255,0.05)' },
    { name: 'Osaka · March', wall: ['#2a1530', '#4a2a4f', '#1a0f22'], ban: ['#f7a8b8', '#fbf6ea', '#c0392b'], coat: ['#d9486e', '#8d99ae', '#f2d0b0', '#6b3fa0', '#4a4a5a'], acc: 'plum', tint: 'rgba(255,150,190,0.05)' },
    { name: 'Tokyo · May', wall: ['#0f2a2a', '#1f4a45', '#0b1e20'], ban: ['#3d8f6b', '#fbf6ea', '#2f6fb0'], coat: ['#3d8f6b', '#4b6cb7', '#f4f1e8', '#c9a227', '#7a9a6a'], acc: 'iris', tint: 'rgba(150,255,190,0.04)' },
    { name: 'Nagoya · July', wall: ['#123048', '#2a5a7a', '#0c2236'], ban: ['#2f6fb0', '#fbf6ea', '#f08a24'], coat: ['#f4f1e8', '#9fd0ff', '#f2d03b', '#f7a8b8', '#bde0c9'], acc: 'fans', tint: 'rgba(255,240,170,0.06)' },
    { name: 'Tokyo · September', wall: ['#2a1408', '#4a2a12', '#1a0c06'], ban: ['#d9482e', '#e8b93a', '#8a5a2b'], coat: ['#d9482e', '#8a5a2b', '#c9a227', '#4b3a2a', '#6a4a3a'], acc: 'maple', tint: 'rgba(255,170,90,0.06)' },
    { name: 'Fukuoka · November', wall: ['#2a0f1a', '#4a1a2a', '#16080e'], ban: ['#6b3fa0', '#c0392b', '#e8b93a'], coat: ['#6b3fa0', '#2d3142', '#7a2d2d', '#c9a227', '#3a2a44'], acc: 'lantern', tint: 'rgba(255,120,120,0.05)' }];
  // after the bout nobody celebrates: both men go back to their sides and bow, the loser leaves, and the winner squats while the referee brings the envelopes on his fan
  const K0 = 2.7, nEnv = () => VEN >= 0 ? Math.max(1, BOUT.kensho || 0) : 0, kenEnd = () => (nEnv() > 0 ? 6.6 : 4.4);
  let VEN = 0, BOUT = { div: 6, n: 1, kensho: 0 }, ken = null, gyRobe = '#3c5a8c';
  const GYR = [['#2e9e5b', '#16161a'], ['#2e9e5b', '#fbf6ea'], ['#d7263d', '#fbf6ea'], ['#e8532b', '#e8532b'], ['#6a3fa5', '#6a3fa5']]; // rosettes and tassels by referee rank
  const gyRank = () => BOUT.boss || BOUT.n <= -3 ? 4 : BOUT.div === 6 && BOUT.n <= 0 ? 3 : BOUT.div === 6 ? 2 : BOUT.div === 5 ? 1 : 0;
  const dens = () => VEN < 0 ? 0 : BOUT.div >= 6 ? 1 : BOUT.div === 5 ? 0.8 : BOUT.div >= 3 ? 0.5 : 0.3;
  let storyOn = false, intro = null, heartT = 0, impact = 0;
  function ambTick() { if (!AC || !AMB) return; try { const hall = !!g && phase !== 'title', t = AC.currentTime, quiet = phase === 'shikiri' ? 0.5 : 1; const real = !!SMP.crowd_loop; if (real && !AMB.loop) { AMB.loop = AC.createGain(); AMB.loop.gain.value = 0; AMB.loop.connect(MG); const s2 = AC.createBufferSource(); s2.buffer = SMP.crowd_loop; s2.loop = true; s2.connect(AMB.loop); s2.start(); } if (AMB.loop) AMB.loop.gain.setTargetAtTime(hall ? (0.22 + 0.35 * excite) * quiet : 0, t, 0.4); AMB.g1.gain.setTargetAtTime(hall && !real ? (0.2 + 0.3 * excite) * quiet * (0.35 + 0.65 * dens()) : 0, t, 0.5); AMB.g2.gain.setTargetAtTime(hall && !real ? 0.035 * excite * excite : 0, t, 0.25); } catch (e) { } }
  function tone(f, d, type, v, f2) { if (!AC) return; try { const o = AC.createOscillator(), g = AC.createGain(), t = AC.currentTime; o.type = type || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(v || 0.2, t); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(g); g.connect(MG); o.start(t); o.stop(t + d); } catch (e) { } }
  // real recordings: any of these files in a snd/ folder next to the page replace the synthesized sound
  const SMP = {}, SMPN = ['crowd_loop', 'cheer', 'gasp', 'clash', 'slap', 'fall', 'stomp', 'salt', 'clappers', 'taiko'];
  let smpTried = false;
  function loadSmp() { if (smpTried || !AC || typeof fetch !== 'function') return;
    const base = window.claude ? 'https://brockweitl-oss.github.io/Mochi-Basho/snd/' : 'snd/';
    smpTried = true; for (const n of SMPN) { fetch(base + n + '.mp3').then(r => r.ok ? r.arrayBuffer() : null).then(b => b ? AC.decodeAudioData(b) : null).then(buf => { if (buf) SMP[n] = buf; }).catch(() => { }); } }
  function playS(n, v) { try { const s2 = AC.createBufferSource(), g2 = AC.createGain(); s2.buffer = SMP[n]; g2.gain.value = v; s2.connect(g2); g2.connect(MG); s2.start(); } catch (e) { } }
  function noise(d, v, fq) { if (!AC) return; try { const n = Math.floor(AC.sampleRate * d), b = AC.createBuffer(1, n, AC.sampleRate), a = b.getChannelData(0); let b0 = 0, b1 = 0, b2 = 0; const at = Math.min(n * 0.08, AC.sampleRate * 0.006); for (let i = 0; i < n; i++) { const w0 = Math.random() * 2 - 1; b0 = 0.99765 * b0 + w0 * 0.099046; b1 = 0.963 * b1 + w0 * 0.2965164; b2 = 0.57 * b2 + w0 * 1.0526913; const e0 = 1 - i / n; a[i] = (b0 + b1 + b2 + w0 * 0.1848) * 0.32 * e0 * e0 * Math.min(1, i / at); } const s = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain(); f.type = 'bandpass'; f.Q.value = 0.9; f.frequency.value = fq || 800; g.gain.value = v || 0.2; s.buffer = b; s.connect(f); f.connect(g); g.connect(MG); s.start(); } catch (e) { } }
  // a sung call: a reedy voice with a slow wobble, for the caller and the referee
  function voice(pts, d, v) { if (!AC) return; try { const o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), l = AC.createOscillator(), lg = AC.createGain(), t = AC.currentTime; o.type = 'sawtooth'; pts.forEach((p, i) => o.frequency.linearRampToValueAtTime(p, t + d * i / Math.max(1, pts.length - 1))); o.frequency.setValueAtTime(pts[0], t); f.type = 'bandpass'; f.frequency.value = 950; f.Q.value = 3; l.frequency.value = 6; lg.gain.value = 7; l.connect(lg); lg.connect(o.frequency); g.gain.setValueAtTime(0.001, t); g.gain.linearRampToValueAtTime(v || 0.25, t + 0.05); g.gain.setValueAtTime(v || 0.25, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.001, t + d); o.connect(f); f.connect(g); g.connect(MG); o.start(t); l.start(t); o.stop(t + d); l.stop(t + d); } catch (e) { } }
  const later = (fn, ms) => setTimeout(() => { try { fn(); } catch (e) { } }, ms);
  const sfx = { thud: v => { if (SMP.clash) return playS('clash', Math.min(1, 0.6 * (v || 1))); tone(78, 0.3, 'sine', 0.55 * (v || 1), 34); tone(150, 0.1, 'triangle', 0.22 * (v || 1), 70); noise(0.1, 0.3 * (v || 1), 240); }, clack: () => tone(1400, 0.07, 'square', 0.12, 900), slap: () => SMP.slap ? playS('slap', 0.6) : (noise(0.06, 0.5, 1700), tone(700, 0.035, 'triangle', 0.12, 260)), swish: () => noise(0.25, 0.12, 3500), cheer: v => SMP.cheer ? playS('cheer', Math.min(1, 0.5 * (v || 1))) : (noise(1.1, 0.12 * (v || 1), 620), noise(0.9, 0.08 * (v || 1), 1150), sfx.applause && sfx.applause(0.9)), drum: () => tone(140, 0.3, 'triangle', 0.4, 70), grip: () => tone(520, 0.08, 'triangle', 0.15), brk: () => tone(260, 0.08, 'triangle', 0.12), whoosh: () => noise(0.18, 0.18, 1400),
    ki: () => { if (SMP.clappers) return playS('clappers', 0.7); tone(1850, 0.09, 'triangle', 0.22, 1700); tone(2750, 0.06, 'sine', 0.14, 2600); tone(1100, 0.04, 'sine', 0.1, 900); noise(0.02, 0.2, 3000); },
    kiRoll: () => { if (SMP.clappers) return playS('clappers', 0.7); let t = 0; for (let i = 0; i < 9; i++) { later(sfx.ki, t); t += Math.max(75, 420 * Math.pow(0.78, i)); } },
    taiko: v => { if (SMP.taiko) return playS('taiko', Math.min(1, 0.7 * (v || 1))); tone(126, 0.55, 'sine', 0.6 * (v || 1), 48); tone(190, 0.18, 'triangle', 0.18 * (v || 1), 90); noise(0.04, 0.35 * (v || 1), 260); },
    taikoRoll: () => { if (SMP.taiko) return playS('taiko', 0.7); [0, 380, 760, 1000, 1120].forEach((t, i) => later(() => sfx.taiko(i > 2 ? 0.7 : 1), t)); },
    call: () => voice([300, 345, 330, 372, 300], 1.5, 0.2), call2: () => voice([280, 320, 300, 352, 330, 280], 1.6, 0.2),
    shout: () => voice([520, 470, 400], 0.3, 0.26), shout2: () => voice([430, 520, 500, 380], 0.55, 0.24),
    gasp: () => { if (SMP.gasp) return playS('gasp', 0.7); noise(0.7, 0.07, 600); },
    scrape: () => noise(0.09, 0.07, 420),
    applause: d => { const n = Math.floor(d * 55); for (let i = 0; i < n; i++) later(() => noise(0.025, 0.05 + Math.random() * 0.05, 1800 + Math.random() * 2200), Math.random() * d * 1000 * (0.3 + 0.7 * Math.random())); } };
  const buzz = ms => { }; /* vibration removed at the owner's request */

  /* state */
  let phase = 'title', mode = 'basho', g = null, P = null, E = null, foeIdx = 0;
  let rit = null, sk = null, dec = null, walkT = 0, banner = null, fx = [], excite = 0, time = 0, slowT = 0, gySay = null, hitStop = 0, trailT = 0;
  const crowd = []; for (let i = 0; i < 132; i++) crowd.push({ x: (Math.floor(i / 3) + Math.random() * 0.5) / 44, y: Math.random(), row: i % 3, c: ['#e9b7a0', '#f2d0b0', '#d9a78c', '#e6c3a2'][i % 4], k: ['#4b6cb7', '#b23a2e', '#3d8f6b', '#c9a227', '#8d99ae', '#6b3fa0', '#d9486e'][i % 7], cu: ['#6a3fa5', '#7a2d2d', '#2d4a7a'][i % 3], p: Math.random() * 6 });
  const specks = []; for (let i = 0; i < 140; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * R * 0.97; specks.push({ x: Math.cos(a) * r, y: Math.sin(a) * r, c: Math.random() < 0.5 ? 'rgba(160,120,60,0.18)' : 'rgba(255,255,255,0.22)' }); }
  function say(t, sub, dur, kanji) { banner = { text: t, sub: sub || '', t: time, dur: dur || 1.4, kanji }; }
  function gyoji_(t) { gySay = { t, until: time + 0.9 }; }

  let cb = null, qseed = 0, lesson = null, rec = [], rp = null;
  const fseed = () => mode === 'basho' ? (save.bv || 0) : mode === 'quick' ? qseed : 0;
  const tipsOn = () => mode === 'practice' || !!(cb && cb.o.spar);
  const know = id => !cb || mode !== 'career' || !cb.o.sk || !!cb.o.sk[id] || cb.o.drill === id;
  const useSk = id => { if (!know(id)) { if (tipsOn()) floatTxt(P, 'Not learned yet', '#ff9d8a'); return false; } return true; };
  function schoolHit(ms) { if (!cb || cb.used) return; cb.used = 1; if (!cb.o.school) return; const me = cb; later(() => { if (cb === me && phase === 'bout') { if (!me.o.term) say('✓ ' + me.o.label, 'Lesson passed', 1.2); jingle.pick(); later(() => { if (cb === me && g && phase !== 'result') { skipBtn.hidden = true; phase = 'result'; ptr.clear(); career.result(false, null, 1); } }, 1300); } }, ms || 500); }
  const GY = { x: 0, y: -1.5, mv: 0 };
  const career = mkCareer({ unl: () => unl(), clean: v => cleanName(v), nameB: (cur, use, back) => nameBuilder(cur, use, back), sfx: n => { try { audioOn(); (jingle[n] || (() => { }))(); } catch (e) { } }, save: () => save, store: () => store(), look: () => lookCfg(), show: h => show(h), title: () => toTitle(), term: () => termList(), bout: (p, e, o) => { cb = { p, e, o: o || {} }; if (cb.o.term) cb.ls = { L: LESSON.find(x => x.n === cb.o.term), f: {}, nx: 0 }; mode = 'career'; startBout(false); } });
  /* your wrestler: look, belt and ceremonial apron */
  const LOOKS = { skin: ['#f9dcc0', '#f7d3ad', '#eebf94', '#d9a06c', '#a8703f', '#7a4a2a'], belt: ['#f08a24', '#b23a2e', '#2f6fb0', '#3d8f6b', '#6b3fa0', '#d9486e', '#c9a227', '#26262b', '#f4f1e8', '#317a86'], trait: ['mikan', 'yuzu', 'peach', 'dango', 'leaf', 'cat', 'rabbit', 'fox'], build: [['Lean', 0.94], ['Solid', 1], ['Round', 1.07]],
    apc: ['#1f3a6b', '#7a1f1f', '#1f5a3a', '#f4f1e8', '#26262b', '#f08a24', '#4a2a6b', '#c9a227'], em: ['mikan', 'wave', 'mountain', 'sun', 'cat', 'bolt', 'flower', 'torii', 'fan', 'star', 'cup', 'gold', 'rope'], eyes: ['Round', 'Sleepy', 'Fierce', 'Sparkle'], brows: ['None', 'Thin', 'Thick', 'Angry'], pat: ['Plain', 'Waves', 'Stripes', 'Sunburst', 'Checks'], fr: [['Gold', '#e8b93a'], ['Red', '#c0392b'], ['White', '#f4f1e8'], ['Silver', '#b9c0c9'], ['Purple', '#6a3fa5']] };
  const EMLOCK = { cup: ['cup', 'Win a championship in career'], gold: ['gold', 'Win a gold star in career'], rope: ['rope', 'Reach yokozuna in career'] };
  const unl = () => (save.unl = save.unl || {});
  const cleanName = v => { v = String(v || '').replace(/[^A-Za-z\- ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); return v ? v.charAt(0).toUpperCase() + v.slice(1) : ''; };
  function look() { save.look = Object.assign({ skin: 1, belt: 0, trait: 0, build: 1, low: 'own', apc: 0, em: 0, fr: 0, eyes: 0, brows: 0, blush: 1, pat: 0, name: 'Mikanmaru' }, save.look || {}); const L = save.look, k = LOOKS.em[L.em]; if (EMLOCK[k] && !unl()[EMLOCK[k][0]]) L.em = 0; return L; }
  function lookCfg() { const L = look(); return { name: L.name || 'Mikanmaru', color: LOOKS.belt[L.belt], skin: LOOKS.skin[L.skin], trait: LOOKS.trait[L.trait], wideK: LOOKS.build[L.build][1], low: L.low, eyes: L.eyes, brows: L.brows, blush: L.blush }; }
  function emblem(c2, k, x, y, r) {
    c2.save(); c2.translate(x, y); c2.lineJoin = 'round'; c2.lineCap = 'round';
    if (k === 'mikan') { c2.fillStyle = '#f08a24'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.12; c2.beginPath(); c2.arc(0, r * 0.1, r * 0.8, 0, TAU); c2.fill(); c2.stroke(); c2.fillStyle = '#3d8f6b'; c2.beginPath(); c2.ellipse(r * 0.25, -r * 0.75, r * 0.4, r * 0.18, -0.5, 0, TAU); c2.fill(); c2.stroke(); }
    else if (k === 'wave') { c2.strokeStyle = '#fff'; c2.lineWidth = r * 0.2; for (let i = 0; i < 3; i++) { c2.beginPath(); c2.arc(0, r * 0.9 - i * r * 0.1, r * (0.95 - i * 0.3), Math.PI * 1.08, Math.PI * 1.92); c2.stroke(); } }
    else if (k === 'mountain') { c2.fillStyle = '#5b6b8c'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.1; c2.beginPath(); c2.moveTo(-r, r * 0.8); c2.lineTo(0, -r * 0.9); c2.lineTo(r, r * 0.8); c2.closePath(); c2.fill(); c2.stroke(); c2.fillStyle = '#fff'; c2.beginPath(); c2.moveTo(-r * 0.33, -r * 0.33); c2.lineTo(0, -r * 0.9); c2.lineTo(r * 0.33, -r * 0.33); c2.lineTo(r * 0.12, -r * 0.5); c2.lineTo(0, -r * 0.3); c2.lineTo(-r * 0.14, -r * 0.5); c2.closePath(); c2.fill(); }
    else if (k === 'sun') { c2.strokeStyle = '#c0392b'; c2.lineWidth = r * 0.16; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; c2.beginPath(); c2.moveTo(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62); c2.lineTo(Math.cos(a) * r, Math.sin(a) * r); c2.stroke(); } c2.fillStyle = '#c0392b'; c2.beginPath(); c2.arc(0, 0, r * 0.5, 0, TAU); c2.fill(); }
    else if (k === 'cat') { c2.fillStyle = '#fff'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.1; c2.beginPath(); c2.moveTo(-r * 0.75, -r * 0.2); c2.lineTo(-r * 0.6, -r * 0.95); c2.lineTo(-r * 0.15, -r * 0.6); c2.lineTo(r * 0.15, -r * 0.6); c2.lineTo(r * 0.6, -r * 0.95); c2.lineTo(r * 0.75, -r * 0.2); c2.arc(0, r * 0.05, r * 0.78, -0.3, Math.PI + 0.3); c2.closePath(); c2.fill(); c2.stroke(); c2.fillStyle = '#1d1a1f'; c2.beginPath(); c2.arc(-r * 0.3, 0, r * 0.09, 0, TAU); c2.arc(r * 0.3, 0, r * 0.09, 0, TAU); c2.fill(); c2.beginPath(); c2.moveTo(-r * 0.12, r * 0.3); c2.lineTo(0, r * 0.4); c2.lineTo(r * 0.12, r * 0.3); c2.stroke(); }
    else if (k === 'bolt') { c2.fillStyle = '#ffd97a'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.1; c2.beginPath(); c2.moveTo(r * 0.25, -r); c2.lineTo(-r * 0.55, r * 0.12); c2.lineTo(-r * 0.05, r * 0.12); c2.lineTo(-r * 0.3, r); c2.lineTo(r * 0.55, -r * 0.2); c2.lineTo(r * 0.05, -r * 0.2); c2.closePath(); c2.fill(); c2.stroke(); }
    else if (k === 'torii') { c2.strokeStyle = '#c0392b'; c2.lineCap = 'butt'; c2.lineWidth = r * 0.22; c2.beginPath(); c2.moveTo(-r * 0.55, -r * 0.45); c2.lineTo(-r * 0.6, r * 0.9); c2.moveTo(r * 0.55, -r * 0.45); c2.lineTo(r * 0.6, r * 0.9); c2.moveTo(-r * 0.75, -r * 0.2); c2.lineTo(r * 0.75, -r * 0.2); c2.stroke(); c2.lineWidth = r * 0.26; c2.beginPath(); c2.moveTo(-r, -r * 0.62); c2.quadraticCurveTo(0, -r * 0.45, r, -r * 0.62); c2.stroke(); }
    else if (k === 'fan') { const cs = ['#c0392b', '#fff']; for (let i = 0; i < 6; i++) { c2.fillStyle = cs[i % 2]; c2.beginPath(); c2.moveTo(0, r * 0.75); c2.arc(0, r * 0.75, r * 1.4, Math.PI * (1.15 + i * 0.7 / 6), Math.PI * (1.15 + (i + 1) * 0.7 / 6)); c2.closePath(); c2.fill(); } c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.08; c2.beginPath(); c2.moveTo(0, r * 0.75); c2.arc(0, r * 0.75, r * 1.4, Math.PI * 1.15, Math.PI * 1.85); c2.closePath(); c2.stroke(); }
    else if (k === 'star' || k === 'gold') { c2.fillStyle = k === 'gold' ? '#e8b93a' : '#fff'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.09; c2.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, rr2 = i % 2 ? r * 0.42 : r; c2.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } c2.closePath(); c2.fill(); c2.stroke(); if (k === 'gold') { c2.fillStyle = '#fff6c8'; c2.beginPath(); c2.arc(-r * 0.2, -r * 0.25, r * 0.14, 0, TAU); c2.fill(); } }
    else if (k === 'cup') { c2.fillStyle = '#e8b93a'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.09; c2.beginPath(); c2.moveTo(-r * 0.6, -r * 0.8); c2.lineTo(r * 0.6, -r * 0.8); c2.quadraticCurveTo(r * 0.6, r * 0.1, 0, r * 0.2); c2.quadraticCurveTo(-r * 0.6, r * 0.1, -r * 0.6, -r * 0.8); c2.fill(); c2.stroke(); c2.fillRect(-r * 0.14, r * 0.2, r * 0.28, r * 0.4); c2.strokeRect(-r * 0.14, r * 0.2, r * 0.28, r * 0.4); c2.fillRect(-r * 0.45, r * 0.6, r * 0.9, r * 0.25); c2.strokeRect(-r * 0.45, r * 0.6, r * 0.9, r * 0.25); }
    else if (k === 'rope') { c2.strokeStyle = '#fff'; c2.lineWidth = r * 0.34; c2.beginPath(); c2.moveTo(-r, -r * 0.35); c2.quadraticCurveTo(0, -r * 0.05, r, -r * 0.35); c2.stroke(); c2.strokeStyle = '#c9c2b0'; c2.lineWidth = r * 0.06; for (let i = -4; i <= 4; i++) { c2.beginPath(); c2.moveTo(i * r * 0.22 - r * 0.08, -r * 0.42 + Math.abs(i) * 0.02 * r); c2.lineTo(i * r * 0.22 + r * 0.08, -r * 0.18 + Math.abs(i) * 0.02 * r); c2.stroke(); } c2.fillStyle = '#fff'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.05; for (const sx of [-0.5, 0, 0.5]) { c2.beginPath(); c2.moveTo(sx * r - r * 0.12, -r * 0.1); c2.lineTo(sx * r + r * 0.12, -r * 0.1); c2.lineTo(sx * r, r * 0.25); c2.lineTo(sx * r + r * 0.12, r * 0.25); c2.lineTo(sx * r - r * 0.04, r * 0.7); c2.lineTo(sx * r - r * 0.12, r * 0.32); c2.closePath(); c2.fill(); c2.stroke(); } }
    else { c2.fillStyle = '#f7b7c8'; c2.strokeStyle = '#1d1a1f'; c2.lineWidth = r * 0.08; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU - Math.PI / 2; c2.beginPath(); c2.ellipse(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, r * 0.42, r * 0.28, a, 0, TAU); c2.fill(); c2.stroke(); } c2.fillStyle = '#e8b93a'; c2.beginPath(); c2.arc(0, 0, r * 0.2, 0, TAU); c2.fill(); }
    c2.restore();
  }
  // a front-on portrait: used for the preview and for the ring-entering shot. up = arms raised 0..1
  function portrait(c2, x, y, u, L, o) {
    const SH = o.shp || { belly: 1, chest: 1, leg: 1 }; u *= (o.sc || 1);
    const bk = o.build != null ? LOOKS.build[o.build][1] : LOOKS.build[L.build][1], skin = o.skin || LOOKS.skin[L.skin], belt = o.black ? '#26262b' : (o.belt || LOOKS.belt[L.belt]), wd = bk * (0.5 + 0.5 * SH.belly), K = '#1d1a1f', up = o.up || 0, tr = o.trait || LOOKS.trait[L.trait], eyes = o.eyes != null ? o.eyes : (L.eyes || 0), brows = o.brows != null ? o.brows : (L.brows || 0), blush = o.blush != null ? o.blush : (L.blush == null ? 1 : L.blush), mood = o.mood || (up > 0.5 ? 'grin' : 'neutral'), hair = o.grey ? '#a4a4ad' : K;
    const E2 = (ex, ey, rx, ry, f, lw) => { c2.beginPath(); c2.ellipse(ex, ey, rx, ry, 0, 0, TAU); if (f) { c2.fillStyle = f; c2.fill(); } if (lw !== 0) { c2.strokeStyle = K; c2.lineWidth = lw || u * 0.06; c2.stroke(); } };
    c2.save(); c2.translate(x, y); c2.lineJoin = 'round'; c2.lineCap = 'round';
    E2(0, u * 2.05, u * 1.5 * wd, u * 0.22, 'rgba(0,0,0,0.25)', 0);
    for (const s2 of [-1, 1]) { c2.strokeStyle = K; c2.lineWidth = u * 0.62 * SH.leg; c2.beginPath(); c2.moveTo(s2 * u * 0.55 * wd, u * 0.9); c2.lineTo(s2 * u * 0.7 * wd, u * 1.85); c2.stroke(); c2.strokeStyle = skin; c2.lineWidth = u * 0.62 * SH.leg - u * 0.12; c2.stroke(); E2(s2 * u * 0.78 * wd, u * 1.95, u * 0.36, u * 0.16, skin); }
    const pose = o.pose || 'down';
    for (const s2 of [-1, 1]) { const up2 = pose === 'wave' ? (s2 === 1 ? 1 : 0) : pose === 'cross' || pose === 'fist' ? 0.25 : up, hx = s2 * u * (1.25 * wd + 0.35 * up2) * (pose === 'cross' ? 0.75 : 1), hy = lerp(u * 0.75, -u * 0.95, up2) + (pose === 'sad' ? u * 0.15 : 0); { const up = up2; c2.strokeStyle = K; c2.lineWidth = u * 0.52; c2.beginPath(); c2.moveTo(s2 * u * 0.95 * wd, -u * 0.35); c2.quadraticCurveTo(s2 * u * (1.5 * wd), lerp(u * 0.2, -u * 0.3, up), hx, hy); c2.stroke(); c2.strokeStyle = skin; c2.lineWidth = u * 0.4; c2.stroke(); if (!(pose === 'cross' || (pose === 'fist' && s2 === 1))) E2(hx, hy, u * 0.24, u * 0.24, skin); } }
    E2(0, u * 0.3, u * 1.2 * wd * (0.6 + 0.4 * SH.belly), u * 1.05, skin); E2(0, -u * 0.35, u * 1.02 * bk * SH.chest, u * 0.75, skin, 0); c2.strokeStyle = 'rgba(120,70,40,0.35)'; c2.lineWidth = u * 0.05; for (const s2 of [-1, 1]) { c2.beginPath(); c2.arc(s2 * u * 0.42, -u * 0.3, u * 0.34, 0.3, Math.PI - 0.3); c2.stroke(); }
    if (pose === 'cross') { c2.save(); c2.translate(0, -u * 0.12); for (const s2 of [1, -1]) { c2.save(); c2.rotate(s2 * 0.18); c2.fillStyle = o.kimono || skin; c2.strokeStyle = K; c2.lineWidth = u * 0.06; c2.beginPath(); c2.roundRect ? c2.roundRect(-u * 0.95 * wd, -u * 0.2, u * 1.9 * wd, u * 0.4, u * 0.2) : c2.rect(-u * 0.95 * wd, -u * 0.2, u * 1.9 * wd, u * 0.4); c2.fill(); c2.stroke(); c2.restore(); } E2(-u * 0.75 * wd, -u * 0.05, u * 0.22, u * 0.2, skin); E2(u * 0.75 * wd, -u * 0.15, u * 0.22, u * 0.2, skin); c2.restore(); }
    if (pose === 'fist') { E2(u * 0.45, -u * 0.05, u * 0.36, u * 0.32, skin); c2.strokeStyle = K; c2.lineWidth = u * 0.04; for (let k = 0; k < 3; k++) { c2.beginPath(); c2.moveTo(u * (0.25 + k * 0.14), -u * 0.22); c2.lineTo(u * (0.25 + k * 0.14), -u * 0.02); c2.stroke(); } }
    c2.fillStyle = belt; c2.strokeStyle = K; c2.lineWidth = u * 0.06; c2.beginPath(); c2.rect(-u * 1.18 * wd, u * 0.62, u * 2.36 * wd, u * 0.36); c2.fill(); c2.stroke();
    if (o.kimono) { const kc = o.kimono; c2.fillStyle = kc; c2.strokeStyle = K; c2.lineWidth = u * 0.06; c2.beginPath(); c2.moveTo(-u * 1.05 * wd, -u * 0.85); c2.lineTo(u * 1.05 * wd, -u * 0.85); c2.lineTo(u * 1.35 * wd, u * 1.95); c2.lineTo(-u * 1.35 * wd, u * 1.95); c2.closePath(); c2.fill(); c2.stroke(); c2.fillStyle = '#f4f1e8'; c2.beginPath(); c2.moveTo(-u * 0.35, -u * 0.85); c2.lineTo(0, u * 0.1); c2.lineTo(u * 0.35, -u * 0.85); c2.closePath(); c2.fill(); c2.stroke(); c2.fillStyle = '#c9a227'; c2.fillRect(-u * 1.15 * wd, u * 0.45, u * 2.3 * wd, u * 0.3); c2.strokeRect(-u * 1.15 * wd, u * 0.45, u * 2.3 * wd, u * 0.3); }
    else if (o.apron) { const ac = LOOKS.apc[L.apc], fc = LOOKS.fr[L.fr][1], aw = u * 0.95, ah = u * 1.25; c2.fillStyle = ac; c2.beginPath(); c2.moveTo(-aw * 0.8, u * 0.62); c2.lineTo(aw * 0.8, u * 0.62); c2.lineTo(aw, u * 0.62 + ah); c2.lineTo(-aw, u * 0.62 + ah); c2.closePath(); c2.fill(); c2.stroke();
      { const pt = L.pat || 0; c2.save(); c2.beginPath(); c2.moveTo(-aw * 0.8, u * 0.62); c2.lineTo(aw * 0.8, u * 0.62); c2.lineTo(aw, u * 0.62 + ah); c2.lineTo(-aw, u * 0.62 + ah); c2.closePath(); c2.clip(); c2.strokeStyle = 'rgba(255,255,255,0.22)'; c2.fillStyle = 'rgba(255,255,255,0.16)'; c2.lineWidth = u * 0.07; if (pt === 1) for (let yy = 0; yy < 5; yy++) for (let xx = -3; xx <= 3; xx++) { c2.beginPath(); c2.arc(xx * u * 0.36 + (yy % 2) * u * 0.18, u * 0.9 + yy * u * 0.27, u * 0.17, Math.PI, TAU); c2.stroke(); } else if (pt === 2) for (let xx = -4; xx <= 4; xx++) c2.fillRect(xx * u * 0.26, u * 0.6, u * 0.11, ah + u * 0.1); else if (pt === 3) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c2.beginPath(); c2.moveTo(0, u * 0.62 + ah * 0.46); c2.arc(0, u * 0.62 + ah * 0.46, u * 2, a, a + TAU / 32); c2.closePath(); c2.fill(); } else if (pt === 4) for (let yy = 0; yy < 6; yy++) for (let xx = -4; xx <= 4; xx++) if ((xx + yy) % 2 === 0) c2.fillRect(xx * u * 0.24, u * 0.62 + yy * u * 0.24, u * 0.24, u * 0.24); c2.restore(); c2.strokeStyle = K; c2.lineWidth = u * 0.06; } c2.strokeStyle = fc; c2.lineWidth = u * 0.05; c2.strokeRect(-aw * 0.72, u * 0.72, aw * 1.44, ah - u * 0.22); emblem(c2, LOOKS.em[L.em], 0, u * 0.62 + ah * 0.46, u * 0.42); for (let i = 0; i < 9; i++) { c2.fillStyle = fc; c2.strokeStyle = K; c2.lineWidth = u * 0.03; c2.beginPath(); c2.rect(-aw + i * aw * 2 / 9 + 1, u * 0.62 + ah, aw * 2 / 9 - 2, u * 0.22); c2.fill(); c2.stroke(); } }
    else { c2.fillStyle = belt; c2.strokeStyle = K; c2.lineWidth = u * 0.05; c2.beginPath(); c2.rect(-u * 0.2, u * 0.62, u * 0.4, u * 0.75); c2.fill(); c2.stroke(); if (o.sek) { c2.strokeStyle = belt; c2.lineWidth = u * 0.07; for (let i = -3; i <= 3; i++) { c2.beginPath(); c2.moveTo(i * u * 0.13, u * 0.98); c2.lineTo(i * u * 0.15, u * 1.55 + (i % 2) * u * 0.04); c2.stroke(); } c2.strokeStyle = K; } }
    const hy = -u * 1.45, hr = u * 0.74;
    if (tr === 'cat' || tr === 'fox') for (const s2 of [-1, 1]) { c2.fillStyle = tr === 'fox' ? '#e0762a' : '#fff'; c2.strokeStyle = K; c2.lineWidth = u * 0.05; c2.beginPath(); c2.moveTo(s2 * hr * 0.3, hy - hr * 0.8); c2.lineTo(s2 * hr * 0.8, hy - hr * 1.35); c2.lineTo(s2 * hr * 0.95, hy - hr * 0.45); c2.closePath(); c2.fill(); c2.stroke(); }
    if (tr === 'rabbit') for (const s2 of [-1, 1]) E2(s2 * hr * 0.45, hy - hr * 1.3, hr * 0.18, hr * 0.55, '#fff', u * 0.05);
    if (pose === 'sad') c2.translate(0, u * 0.12);
    E2(0, hy, hr, hr, skin); c2.save(); c2.beginPath(); c2.arc(0, hy, hr - 1, 0, TAU); c2.clip(); E2(0, hy - hr * 0.95, hr * 1.1, hr * 0.7, hair, 0); c2.restore();
    if (o.kimono) { E2(0, hy - hr * 1.02, hr * 0.32, hr * 0.18, hair, 0); } else { E2(0, hy - hr * 1.0, hr * 0.3, hr * 0.2, K, 0); E2(0, hy - hr * 1.22, hr * (o.sek ? 0.34 : 0.18), hr * (o.sek ? 0.2 : 0.14), '#2c272e', u * 0.04); }
    if (tr === 'mikan' || tr === 'yuzu' || tr === 'peach') { E2(0, hy - hr * 1.5, hr * 0.24, hr * 0.22, tr === 'mikan' ? '#f08a24' : tr === 'yuzu' ? '#f2d03b' : '#f7a8b8', u * 0.04); c2.fillStyle = '#3d8f6b'; c2.beginPath(); c2.ellipse(hr * 0.12, hy - hr * 1.74, hr * 0.14, hr * 0.07, -0.5, 0, TAU); c2.fill(); }
    else if (tr === 'dango') { ['#f7a8b8', '#fff', '#9bd18a'].forEach((cc, i) => E2((i - 1) * hr * 0.3, hy - hr * 1.5, hr * 0.17, hr * 0.17, cc, u * 0.04)); }
    else if (tr === 'leaf') { c2.fillStyle = '#3d8f6b'; c2.strokeStyle = K; c2.lineWidth = u * 0.04; c2.beginPath(); c2.ellipse(hr * 0.1, hy - hr * 1.5, hr * 0.34, hr * 0.15, -0.6, 0, TAU); c2.fill(); c2.stroke(); }
    { const ex = hr * 0.36, ey = hy + hr * 0.12, er = hr * 0.09; c2.fillStyle = K; c2.strokeStyle = K; c2.lineWidth = u * 0.06;
      for (const s2 of [-1, 1]) { const x2 = s2 * ex;
        if (eyes === 1) { c2.beginPath(); c2.arc(x2, ey - er * 0.2, er * 1.1, 0.2, Math.PI - 0.2); c2.stroke(); }
        else { c2.beginPath(); c2.arc(x2, ey, er * (eyes === 3 ? 1.35 : 1), 0, TAU); c2.fill(); if (eyes === 3) { c2.fillStyle = '#fff'; c2.beginPath(); c2.arc(x2 - er * 0.4, ey - er * 0.45, er * 0.42, 0, TAU); c2.fill(); c2.fillStyle = K; } if (eyes === 2) { c2.beginPath(); c2.moveTo(x2 - s2 * er * 1.6, ey - er * 1.7); c2.lineTo(x2 + s2 * er * 1.3, ey - er * 0.7); c2.stroke(); } }
        const ang = mood === 'angry' || brows === 3 ? 1 : mood === 'sad' ? -1 : 0, bw = brows === 2 ? u * 0.11 : u * 0.06; if (brows || mood === 'angry' || mood === 'sad') { c2.lineWidth = bw; c2.beginPath(); c2.moveTo(x2 - s2 * hr * 0.17, ey - hr * 0.3 - ang * hr * 0.06); c2.lineTo(x2 + s2 * hr * 0.15, ey - hr * 0.3 + ang * hr * 0.08); c2.stroke(); c2.lineWidth = u * 0.06; } }
      if (blush) { E2(-hr * 0.55, hy + hr * 0.34, hr * 0.16, hr * 0.1, 'rgba(240,120,120,0.45)', 0); E2(hr * 0.55, hy + hr * 0.34, hr * 0.16, hr * 0.1, 'rgba(240,120,120,0.45)', 0); }
      c2.beginPath(); if (mood === 'grin') c2.arc(0, hy + hr * 0.3, hr * 0.22, 0.1, Math.PI - 0.1); else if (mood === 'angry' || mood === 'sad') c2.arc(0, hy + hr * 0.56, hr * 0.17, Math.PI + 0.35, TAU - 0.35); else { c2.moveTo(-hr * 0.14, hy + hr * 0.42); c2.lineTo(hr * 0.14, hy + hr * 0.42); } c2.stroke(); }
    c2.restore();
  }
  // a scene with characters: career and the title screen describe it, this draws it
  function drawCast(cv2) {
    let sp; try { sp = JSON.parse(decodeURIComponent(cv2.getAttribute('data-spec'))); } catch (e) { return; }
    const c2 = cv2.getContext('2d'), Wc = cv2.width, Hc = cv2.height, bg = sp.bg || 'hall';
    if (bg !== 'poster') {
    const BG = { hall: ['#4a5083', '#151830'], night: ['#2b3466', '#0b0d1f'], dojo: ['#c79a62', '#5a3b22'], clinic: ['#e6f0ee', '#9fb5b0'], shrine: ['#bfe0f2', '#7fb0cf'], dark: ['#3a3a48', '#0c0c12'], duel: ['#d9482e', '#3a0d12'], gold: ['#ffe9a8', '#c98f1f'], home: ['#f7c9a0', '#b46a3c'] }[bg] || ['#4a5083', '#151830'];
    const gr = c2.createRadialGradient(Wc / 2, Hc * 0.45, 10, Wc / 2, Hc * 0.5, Wc * 0.7); gr.addColorStop(0, BG[0]); gr.addColorStop(1, BG[1]); c2.fillStyle = gr; c2.fillRect(0, 0, Wc, Hc);
    if (bg === 'hall' || bg === 'gold') { for (let i = 0; i < 40; i++) { c2.fillStyle = ['rgba(233,183,160,0.5)', 'rgba(242,208,176,0.5)', 'rgba(217,167,140,0.5)'][i % 3]; c2.beginPath(); c2.arc((i * 37) % Wc, 18 + (i % 3) * 16, 9, 0, TAU); c2.fill(); } c2.fillStyle = 'rgba(106,63,165,0.8)'; c2.fillRect(0, 60, Wc, 10); }
    if (bg === 'night') { c2.fillStyle = '#fbf3c2'; c2.beginPath(); c2.arc(Wc * 0.85, 46, 22, 0, TAU); c2.fill(); for (let i = 0; i < 14; i++) { c2.fillStyle = 'rgba(255,255,255,0.8)'; c2.fillRect((i * 97) % Wc, (i * 53) % 90, 2, 2); } }
    if (bg === 'dojo') { c2.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 0; i < 9; i++) c2.fillRect(i * Wc / 9, 0, 4, Hc * 0.7); }
    if (bg === 'shrine') { c2.strokeStyle = '#c0392b'; c2.lineWidth = 12; c2.beginPath(); c2.moveTo(Wc * 0.18, Hc * 0.7); c2.lineTo(Wc * 0.18, 30); c2.moveTo(Wc * 0.82, Hc * 0.7); c2.lineTo(Wc * 0.82, 30); c2.moveTo(Wc * 0.1, 30); c2.lineTo(Wc * 0.9, 30); c2.stroke(); }
    if (bg === 'duel' || bg === 'gold') { c2.save(); c2.translate(Wc / 2, Hc * 0.45); for (let i = 0; i < 24; i++) { c2.rotate(TAU / 24); c2.fillStyle = 'rgba(255,255,255,' + (i % 2 ? 0.1 : 0.04) + ')'; c2.beginPath(); c2.moveTo(0, 0); c2.lineTo(Wc, -40); c2.lineTo(Wc, 40); c2.closePath(); c2.fill(); } c2.restore(); }
    c2.fillStyle = bg === 'clinic' ? '#fff' : bg === 'shrine' ? '#d8c08a' : '#e9cf9a'; c2.beginPath(); c2.ellipse(Wc / 2, Hc * 0.95, Wc * 0.62, Hc * 0.14, 0, 0, TAU); c2.fill();
    if (bg === 'clinic') { c2.fillStyle = '#cfe0dc'; c2.fillRect(0, Hc * 0.2, Wc, 4); c2.fillStyle = '#fff'; c2.strokeStyle = '#9fb5b0'; c2.lineWidth = 3; c2.fillRect(Wc * 0.06, Hc * 0.18, Wc * 0.2, Hc * 0.26); c2.strokeRect(Wc * 0.06, Hc * 0.18, Wc * 0.2, Hc * 0.26); c2.fillStyle = '#e0584f'; c2.fillRect(Wc * 0.145, Hc * 0.24, Wc * 0.03, Hc * 0.14); c2.fillRect(Wc * 0.105, Hc * 0.29, Wc * 0.11, Hc * 0.045); c2.fillStyle = '#b9cdc8'; c2.fillRect(Wc * 0.7, Hc * 0.1, Wc * 0.24, Hc * 0.3); c2.fillStyle = '#dff1ff'; c2.fillRect(Wc * 0.715, Hc * 0.12, Wc * 0.21, Hc * 0.26); }
    if (bg === 'home') { c2.fillStyle = '#7a4a2a'; c2.fillRect(Wc * 0.62, Hc * 0.08, Wc * 0.3, Hc * 0.34); c2.fillStyle = '#ffe2b0'; c2.fillRect(Wc * 0.635, Hc * 0.1, Wc * 0.27, Hc * 0.3); c2.strokeStyle = '#7a4a2a'; c2.lineWidth = 3; c2.beginPath(); c2.moveTo(Wc * 0.77, Hc * 0.1); c2.lineTo(Wc * 0.77, Hc * 0.4); c2.moveTo(Wc * 0.635, Hc * 0.25); c2.lineTo(Wc * 0.905, Hc * 0.25); c2.stroke(); c2.fillStyle = 'rgba(90,50,30,0.25)'; for (let i = 0; i < 6; i++) c2.fillRect(0, Hc * 0.62 + i * Hc * 0.07, Wc, 2); c2.fillStyle = '#d95b43'; c2.beginPath(); c2.arc(Wc * 0.14, Hc * 0.26, Wc * 0.05, 0, TAU); c2.fill(); c2.fillStyle = '#3a2a22'; c2.fillRect(Wc * 0.137, Hc * 0.3, Wc * 0.006, Hc * 0.14); }
    if (bg === 'dark') { const sg = c2.createLinearGradient(Wc / 2, 0, Wc / 2, Hc); sg.addColorStop(0, 'rgba(255,240,200,0.28)'); sg.addColorStop(1, 'rgba(255,240,200,0)'); c2.fillStyle = sg; c2.beginPath(); c2.moveTo(Wc * 0.42, 0); c2.lineTo(Wc * 0.58, 0); c2.lineTo(Wc * 0.86, Hc); c2.lineTo(Wc * 0.14, Hc); c2.closePath(); c2.fill(); }
    if (bg === 'gold') { for (let i = 0; i < 46; i++) { c2.fillStyle = ['#ff6b6b', '#ffd97a', '#7fd1ff', '#9be58f', '#fff'][i % 5]; c2.save(); c2.translate((i * 71) % Wc, (i * 43) % (Hc * 0.8)); c2.rotate(i * 1.3); c2.fillRect(-4, -2, 8, 4); c2.restore(); } }
    }
    const figs = sp.figs || [], n = figs.length, u = Math.min(Hc * 0.165, Wc / (n * 4.2 + 0.5));
    figs.forEach((f, i) => { const x0 = f.x != null ? f.x * Wc : Wc * (i + 1) / (n + 1); c2.save(); c2.globalAlpha = 0.3; c2.fillStyle = '#1a0d08'; c2.beginPath(); c2.ellipse(x0 + u * 0.3, Hc * 0.6 + u * 2.05, u * 1.5, u * 0.34, 0, 0, TAU); c2.fill(); c2.restore(); }); // each figure stands on its own shadow
    figs.forEach((f, i) => { const x = f.x != null ? f.x * Wc : Wc * (i + 1) / (n + 1), y = Hc * 0.6, L = look(), o = Object.assign({}, f); if (f.you) Object.assign(o, { skin: undefined, belt: undefined, trait: undefined }); portrait(c2, x, y, u * (f.sc || 1), L, o); if (f.label) { c2.font = '700 ' + Math.round(u * 0.42) + 'px "Zen Maru Gothic", system-ui, sans-serif'; c2.textAlign = 'center'; const tw = c2.measureText(f.label).width + u * 0.5; c2.fillStyle = 'rgba(20,20,28,0.8)'; c2.fillRect(x - tw / 2, Hc - u * 0.75, tw, u * 0.62); c2.fillStyle = '#fff'; c2.fillText(f.label, x, Hc - u * 0.3); } });
    { const vg = c2.createRadialGradient(Wc * 0.38, Hc * 0.3, Wc * 0.12, Wc / 2, Hc / 2, Wc * 0.78); vg.addColorStop(0, 'rgba(255,244,214,0.16)'); vg.addColorStop(0.5, 'rgba(20,10,30,0)'); vg.addColorStop(1, 'rgba(20,10,30,0.46)'); c2.fillStyle = vg; c2.fillRect(0, 0, Wc, Hc); } // one warm light from the upper left, the corners falling into shadow
  }
  /* ring-name builder: first part + second part, cycle or randomize, or type your own */
  const NB_A = ['Mikan', 'Mochi', 'Kuri', 'Yuzu', 'Goma', 'Momo', 'Kaki', 'Anko', 'Soba', 'Miso', 'Ume', 'Nori', 'Kinako', 'Matcha', 'Tofu', 'Azuki', 'Negi', 'Dango', 'Taiyaki', 'Waka', 'Taka', 'Koto', 'Asa', 'Haru', 'Kiri', 'Hoku', 'Tochi', 'Kita', 'Oni', 'Tama', 'Hana', 'Kumo', 'Tora', 'Shiro', 'Kuro', 'Gin', 'Kin', 'Yuki', 'Hoshi', 'Tetsu'];
  const NB_B = ['maru', 'yama', 'umi', 'fuji', 'nishiki', 'ryu', 'shio', 'zakura', 'kaze', 'nosato', 'hikari', 'arashi', 'kawa', 'shima', 'nami', 'sho', 'ho', 'nohana', 'mine', 'kaido', 'nada', 'iwa', 'take', 'tsuru'];
  let nb = null;
  const nbName = () => nb.own || (NB_A[nb.i] + NB_B[nb.j]);
  function nameBuilder(cur, onUse, onBack) {
    nb = { i: Math.floor(Math.random() * NB_A.length), j: Math.floor(Math.random() * NB_B.length), own: '', onUse, onBack };
    const ci = cur ? NB_A.findIndex(a => cur.indexOf(a) === 0) : -1;
    if (ci >= 0) { const rest = cur.slice(NB_A[ci].length), cj = NB_B.indexOf(rest); if (cj >= 0) { nb.i = ci; nb.j = cj; } else nb.own = cur; } else if (cur) nb.own = cur;
    nbShow();
  }
  function nbShow() {
    const n = nbName(), esc = v => String(v).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
    show(`<p class="eyebrow">Ring name</p><h2 class="nbname">${esc(n)}</h2><p class="small">Build it from two parts, roll a random one, or type your own.</p>
    <div class="nbrow"><button data-a="nb:a-" aria-label="Previous first part">◀</button><span><small>First part</small><b>${nb.own ? '—' : NB_A[nb.i]}</b></span><button data-a="nb:a+" aria-label="Next first part">▶</button></div>
    <div class="nbrow"><button data-a="nb:b-" aria-label="Previous second part">◀</button><span><small>Second part</small><b>${nb.own ? '—' : NB_B[nb.j]}</b></span><button data-a="nb:b+" aria-label="Next second part">▶</button></div>
    <div class="btns"><button data-a="nb:r">🎲 Random name</button></div>
    <p class="lbl">Or type your own</p><div class="nmrow"><input id="nbin" maxlength="14" placeholder="Type a ring name" value="${nb.own ? esc(nb.own) : ''}" autocomplete="off"><button data-a="nb:t" class="tx">Set</button></div>
    <div class="btns"><button data-a="nb:ok" class="primary">Use ${esc(n)}</button><button data-a="nb:x">Back</button></div>`);
  }
  function nbAct(k) {
    if (!nb) return;
    const A = NB_A.length, B = NB_B.length;
    if (k === 'a-' || k === 'a+') { nb.own = ''; nb.i = (nb.i + (k === 'a+' ? 1 : A - 1)) % A; }
    else if (k === 'b-' || k === 'b+') { nb.own = ''; nb.j = (nb.j + (k === 'b+' ? 1 : B - 1)) % B; }
    else if (k === 'r') { nb.own = ''; let i, j; do { i = Math.floor(Math.random() * A); j = Math.floor(Math.random() * B); } while (i === nb.i && j === nb.j); nb.i = i; nb.j = j; }
    else if (k === 't') { const v = cleanName((document.getElementById('nbin') || {}).value); if (v) nb.own = v; }
    else if (k === 'ok') { const v = cleanName((document.getElementById('nbin') || {}).value); const n = v || nbName(); const f = nb.onUse; nb = null; return f(cleanName(n) || 'Mochimaru'); }
    else if (k === 'x') { const f = nb.onBack; nb = null; return f(); }
    nbShow();
  }
  let lookFrom = 't';
  function toLook() {
    const L = look(), st = career.st(), sw = (key, arr, col) => `<div class="sw">${arr.map((v, i) => `<button data-a="lk:${key}:${i}" class="${L[key] === i ? 'on' : ''}" style="background:${col ? col(v) : v}" aria-label="${key} ${i + 1}"></button>`).join('')}</div>`, tx = (key, arr, lab, dis) => `<div class="sw">${arr.map((v, i) => `<button data-a="lk:${key}:${i}" class="tx ${L[key] === i ? 'on' : ''}"${dis && dis(i) ? ' disabled' : ''}>${lab(v, i)}</button>`).join('')}</div>`;
    if (L.fr === 4 && !st.oz) L.fr = 0;
    show(`<h2>Your wrestler</h2><canvas id="pv" width="640" height="360" style="width:100%;height:auto;border:3px solid var(--ink);border-radius:12px;background:#2b2f4d"></canvas>
    <p class="small">Left: in the ring. Right: the ring-entering ceremony.${career.body() ? ' In career your body follows your age, weight and training.' : ''}</p>
    <p class="lbl">Ring name</p><div class="btns"><button data-a="lk:nb">${String(lookFrom === 'c' && save.career ? save.career.name : L.name).replace(/[&<>"']/g, '')}<small>Change, build or randomize</small></button></div>
    <p class="lbl">Skin</p>${sw('skin', LOOKS.skin)}<p class="lbl">Build</p>${tx('build', LOOKS.build, v => v[0])}<p class="lbl">Topknot charm</p>${tx('trait', LOOKS.trait, v => cap(v))}<p class="lbl">Eyes</p>${tx('eyes', LOOKS.eyes, v => v)}<p class="lbl">Eyebrows</p>${tx('brows', LOOKS.brows, v => v)}<div class="sw"><button data-a="lk:blush:x" class="tx on">Rosy cheeks: ${L.blush ? 'on' : 'off'}</button></div>
    <p class="lbl">Belt</p>${sw('belt', LOOKS.belt)}
    <div class="sw"><button data-a="lk:low:x" class="tx on">Lower divisions in career: ${L.low === 'black' ? 'black cotton, as in real sumo' : 'my colour'}</button></div>
    <p class="lbl">Ceremonial apron</p>${sw('apc', LOOKS.apc)}<p class="lbl">Pattern</p>${tx('pat', LOOKS.pat, v => v)}<p class="lbl">Emblem</p>${tx('em', LOOKS.em, v => ({ gold: 'Gold star', rope: 'White rope' }[v] || cap(v)) + (EMLOCK[v] && !unl()[EMLOCK[v][0]] ? ' 🔒' : ''), i => EMLOCK[LOOKS.em[i]] && !unl()[EMLOCK[LOOKS.em[i]][0]])}<p class="small">${Object.values(EMLOCK).map(v => (unl()[v[0]] ? '✓ ' : '🔒 ') + v[1]).join(' · ')}</p><p class="lbl">Fringe</p>${tx('fr', LOOKS.fr, (v, i) => v[0] + (i === 4 && !st.oz ? ' · ozeki and yokozuna' : ''), i => i === 4 && !st.oz)}
    <p class="small">In real sumo only the top two divisions wear the apron, and only for the ring-entering ceremony. In career you earn yours at Juryo.</p>
    <div class="btns"><button data-a="${lookFrom === 'c' ? 'c:hub' : 'title'}" class="primary">Done</button></div>`);
    try { const cvp = document.getElementById('pv'), c2 = cvp.getContext('2d'); const gr = c2.createRadialGradient(320, 150, 20, 320, 180, 380); gr.addColorStop(0, '#4a5083'); gr.addColorStop(1, '#171a30'); c2.fillStyle = gr; c2.fillRect(0, 0, 640, 360); c2.fillStyle = '#e9cf9a'; c2.beginPath(); c2.ellipse(320, 330, 300, 46, 0, 0, TAU); c2.fill(); const bd = career.body(); portrait(c2, 190, 196, 62, L, bd ? { shp: bd.shp, sc: bd.sc, black: L.low === 'black' && !st.sek, sek: st.sek } : {}); portrait(c2, 450, 196, 62, L, { apron: true, up: 1, shp: bd && bd.shp, sc: bd ? bd.sc : 1 }); if (!bd) { c2.fillStyle = '#3b2b20'; c2.font = '700 22px system-ui, sans-serif'; c2.textAlign = 'center'; c2.fillText(L.name, 320, 346); } if (bd) { c2.fillStyle = '#fff'; c2.font = '700 22px system-ui, sans-serif'; c2.textAlign = 'center'; c2.fillStyle = '#3b2b20'; c2.fillText(bd.txt, 320, 346); } } catch (e) { }
  }

  /* online head to head: one phone (the host) runs the physics; the other sends its thumbs and draws what the host sees */
  let roomNs = null; try { if (window.claude && window.claude.use) window.claude.use('room').then(r => { roomNs = r; }, () => { }); } catch (e) { }
  /* off-Claude: same room API over PeerJS (direct phone-to-phone WebRTC) */
  function peerRoomNs() {
    return { join: name => new Promise((res, rej) => {
      const PJ = window.Peer; if (!PJ) return rej({ code: 'no_peer' });
      const host = net.role === 'host', hid = 'mochibasho-' + name;
      let mine = {}, theirs = null, seenT = 0, conn = null, lastS = 0, pend = false, done = false, sn = 0, rn = 0;
      const pr = host ? new PJ(hid) : new PJ();
      const wire = c => { conn = c; c.on('data', d => { if (d && typeof d === 'object' && d.p && typeof d.p === 'object') { if (d.n != null) { if (d.n <= rn) return; rn = d.n; } theirs = d.p; seenT = Date.now(); } }); c.on('open', () => { flush(); if (!host && !done) { done = true; res(api); } }); c.on('close', () => { if (conn === c) { conn = null; theirs = null; } }); };
      const flush = () => { pend = false; lastS = Date.now(); try { if (conn && conn.open) conn.send({ p: mine, n: ++sn }); } catch (e) { } };
      const api = {
        presence: async patch => { for (const k in patch) { if (patch[k] === null) delete mine[k]; else mine[k] = patch[k]; } const w = 14 - (Date.now() - lastS); if (w <= 0) flush(); else if (!pend) { pend = true; setTimeout(flush, w); } },
        peers: () => { const a = [{ isMe: true, presence: mine }]; if (theirs && conn && conn.open && Date.now() - seenT < 4000) a.push({ isMe: false, presence: theirs }); return a; },
        leave: async () => { try { if (conn) conn.close(); } catch (e) { } try { pr.destroy(); } catch (e) { } },
        emit: async () => { }, on: () => () => { }, onPeers: () => () => { }
      };
      setInterval(() => { if (conn && conn.open && Date.now() - lastS > 400) flush(); }, 400);
      pr.on('open', () => { if (host) { done = true; res(api); } else wire(pr.connect(hid, { reliable: false, serialization: 'json' })); });
      pr.on('connection', c => { if (!host) return; if (conn && conn.open) { try { c.close(); } catch (e) { } return; } wire(c); });
      pr.on('error', e => { if (!done) { done = true; try { pr.destroy(); } catch (x) { } rej({ code: e && e.type === 'peer-unavailable' ? 'no_match' : e && e.type === 'unavailable-id' ? 'taken' : 'net' }); } });
      setTimeout(() => { if (!done) { done = true; try { pr.destroy(); } catch (x) { } rej({ code: host ? 'net' : 'no_match' }); } }, 12000);
    }) };
  }
  if (!window.claude) { try { const sc = document.createElement('script'); sc.src = 'https://unpkg.com/peerjs@1.5.3/dist/peerjs.min.js'; sc.onload = () => { if (window.Peer) roomNs = peerRoomNs(); }; document.head.appendChild(sc); } catch (e) { } }
  const net = { role: null, nr: null, code: '', seq: 0, acts: [], lastSeq: 0, bid: 0, gbid: -1, evId: 0, evBuf: [], seenEv: 0, peerT: 0, qR: null, inp: null, gcfg: null, resShown: false, lobby: false };
  const gx = () => net.role === 'guest';
  const hostOn = () => net.role === 'host' && mode === 'online', hd_ = () => hostOn() ? clamp(net.rtt || 0, 0, 250) / 1000 : 0;
  function hq(f) { if (!hostOn() || hd_() < 0.004) return f(); (net.hq = net.hq || []).push({ at: time + hd_(), f }); }
  function hqRun() { const q = net.hq; if (!q) return; while (q.length && q[0].at <= time) { try { q.shift().f(); } catch (e) { } } }
  function hostDelay() { if (!hostOn()) return; const H = net.hh = net.hh || []; H.push({ t: time, sx: P.sx, sy: P.sy, pu: P.pushing, ot: P.ott, dr: P.draw }); const at = time - hd_(); let s = H[0]; while (H.length > 1 && H[1].t <= at) H.shift(); s = H[0]; if (s.t > at && hd_() >= 0.004) { P.sx = P.sy = 0; P.pushing = false; return; } P.sx = s.sx; P.sy = s.sy; P.pushing = s.pu; P.ott = s.ot; P.draw = s.dr; }
  function asGuest(fn) { const a = P, b = E; P = b; E = a; try { return fn(); } finally { P = a; E = b; } }
  const r3 = v => Math.round((v || 0) * 1000) / 1000;
  function chargeHeld() {
    const bits = { push: 1, pad: 1, trip: 2, hl: 4, hr: 8 };
    let mask = (keys[' '] || keys.m4 ? 1 : 0) | (keys.f || keys.m1 || keys.m3 ? 2 : 0) | (keys.q || keys.m0 ? 4 : 0) | (keys.e || keys.m2 ? 8 : 0);
    for (const p of ptr.values()) if ((p.role === 'btn' || p.role === 'pad') && !p.fired) mask |= bits[p.btn] || 0;
    return mask;
  }
  function netAct(a) { net.seq++; net.acts.push(Object.assign({ q: net.seq }, a)); if (net.acts.length > (net.ranked ? 32 : 10)) net.acts.shift(); netPub(); }
  function other() { if (!net.nr) return null; try { for (const p of net.nr.peers()) if (!p.isMe && p.presence && p.presence.role === (net.role === 'host' ? 'guest' : 'host')) return p; } catch (e) { } return null; }
  function netPub(snap) { if (!net.nr) return; try { const L = lookCfg(), o = { role: net.role, nm: String(L.name).slice(0, 14), lk: [L.color, L.skin, L.trait, L.wideK || 1] }; if (net.role === 'guest') { o.readyBout = net.guestReady ? net.gbid : null; o.acts = net.acts; o.inp = net.inp; o.pe = net.hpt || 0; o.ph = net.hpt ? Date.now() - net.hptAt : 0; } else { o.s = snap || null; o.pt = Date.now(); o.rt = Math.round(net.rtt || 0); } net.nr.presence(o).catch(() => { }); } catch (e) { } }
  const cfgOf = pr => { const lk = Array.isArray(pr.lk) ? pr.lk : []; const ok = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v); return { name: cleanName(pr.nm) || 'Opponent', arche: 'human', skill: 1, str: 1, mass: 135, color: ok(lk[0]) ? lk[0] : '#2f6fb0', skin: ok(lk[1]) ? lk[1] : '#f3c9a0', trait: TRAITS.concat(LOOKS.trait).includes(lk[2]) ? lk[2] : 'none', wideK: clamp(+lk[3] || 1, 0.9, 1.1), pref: 'r' }; };
  function unpackW(w, a, gt) { if (!Array.isArray(a) || a.length < 43) return; const n = i => +a[i] || 0; w.x = n(0); w.y = n(1); w.face = n(2); w.lx = n(3); w.ly = n(4); w.h = n(5); w.state = a[6] ? 'fall' : 'stand'; w.fallT = n(7); w.fdx = n(8); w.fdy = n(9);
    for (const [k, i] of [['l', 10], ['r', 11]]) { const d = hand(w, k), q = a[i] || []; d.g = !!q[0]; d.pos = q[1] === 1 ? 'in' : q[1] === 2 ? 'out' : null; d.reach = +q[2] || 0; d.mk = +q[3] || 0; d.want = !!q[4]; d.shoot = +q[5] || 0; }
    w.armT = n(12); w.armSide = a[13] === -1 ? -1 : 1; w.armBoth = !!a[14]; w.armHigh = n(15); w.mode = typeof a[16] === 'string' ? a[16] : null; w.modeT = gt - n(17); w.wind = Array.isArray(a[18]) ? { t: +a[18][0] || 0, dur: +a[18][1] || 1, sp: { t: String(a[18][2]), dir: a[18][3] || null, k: a[18][4] || null } } : null;
    w.kickT = n(19); w.kickK = a[20] === 'l' ? 'l' : 'r'; w.legOut = n(21); w.oneLeg = n(22); w.lifted = n(23); w.open = n(24); w.stagger = n(25); w.st = n(26); w.wt = n(27); w.launched = !!a[28]; w.edgeBrace = !!a[29]; w.nx = n(30); w.ny = n(31); w.d = n(32);
    const od = a[33] || []; w.ott = { l: !!od[0], r: !!od[1] }; w.draw = { l: !!od[2], r: !!od[3] }; w.pushing = !!a[34]; w.loseT = n(35) >= 0 ? n(35) : null; w.last = { act: typeof a[36] === 'string' ? a[36] : null, t: gt - n(37), throwK: a[49] === 'l' || a[49] === 'r' ? a[49] : null }; w.big = Array.isArray(a[38]) ? { act: String(a[38][0]), t: gt - (+a[38][1] || 0) } : null; w.hip = n(39); w.hipBump = n(40); w.vx = n(41); w.vy = n(42); if (a.length >= 49) { w.side = a[43]; w.sp = n(44); w.kiai = !!a[45]; w.fallKind = a[46]; w.bowK = n(47); w.walk = n(48); } w.launchStyle = a[50] || null; w.launchT = gt - (a[51] == null ? 9 : n(51)); }
  function snapshot() { return { b: net.bid, ready: !!net.hostReady, score: net.score, ph: phase, t: r3(g.t), ven: VEN, sk: sk && sk.t != null ? [sk.go != null ? 1 : 0, r3(sk.t), r3(sk.a1), r3(sk.a2)] : 0, d: dec ? [dec.d.W === P ? 'a' : dec.d.W === E ? 'b' : 0, dec.d.kim || 0, dec.shown ? 1 : 0, dec.d.rematch ? 1 : 0, dec.d.mono ? 1 : 0] : 0, a: Sim.packW(P, g.t), z: Sim.packW(E, g.t), ev: net.evBuf, gy: [r3(GY.x), r3(GY.y)] }; }
  function netLeave() { try { if (net.nr) net.nr.leave(); } catch (e) { } Object.assign(net, { hq: [], hh: [], fh: [], rtt: null, lastPe: 0, hpt: 0, grt: 0, role: null, nr: null, ranked: false, requeue: null, rating: null, standing: null, peerT: 0, score: [0, 0], announcedBout: -1, hostReady: false, guestReady: false, acts: [], seq: 0, lastSeq: 0, gbid: -1, seenEv: 0, evBuf: [], qR: null, inp: null, resShown: false, lobby: false }); }
  function netLost() { const was = net.role; netLeave(); g = null; phase = 'title'; skipBtn.hidden = true; show(`<h2>Match over</h2><p class="lede">${was === 'guest' ? 'The host' : 'Your opponent'} left, or the connection dropped.</p><div class="btns"><button data-a="online" class="primary">Back to head to head</button><button data-a="title">Title</button></div>`); }
  function prepW(w) { w.wide = clamp(1 + (w.mass - 135) / 420, 0.9, 1.14) * (w.wideK || 1); w.shp = w.shp || { belly: 1, chest: 1, leg: 1, tall: 1 }; w.sek = true; w.skinD = shade(w.skin, -0.16); w.skinL = shade(w.skin, 0.25); w.colD = shade(w.color, -0.3); w.colL = shade(w.color, 0.22); }
  function guestInit(o, s) { hide(); const hostCfg = cfgOf(o.presence), me = Object.assign(cfgOf({ nm: lookCfg().name, lk: [lookCfg().color, lookCfg().skin, lookCfg().trait, lookCfg().wideK] }), {}); mode = 'online'; g = newGame(hostCfg, net.ranked ? net.selfCfg : me); P = g.a; E = g.b; prepW(P); prepW(E); fx = []; dec = null; banner = null; rec = []; sk = null; VEN = clamp(+s.ven | 0, 0, 5); BOUT = { div: 6, n: 1, kensho: 0 }; net.seenEv = 0; net.resShown = false; phase = 'walk'; skipBtn.textContent = 'Leave match'; skipBtn.hidden = false; sfx.taiko(0.8); say(hostCfg.name + ' vs ' + me.name, 'Head to head', 1.6); }
  function guestTick() {
    const o = other(); if (!o) { if (net.peerT && time - net.peerT > 5) netLost(); return; } net.peerT = time;
    if (o.presence.pt && o.presence.pt !== net.hpt) { net.hpt = o.presence.pt; net.hptAt = Date.now(); } net.grt = +o.presence.rt || 0;
    const s = o.presence.s; if (!s || typeof s !== 'object') return;
    net.score = s.score;
    if (s.b !== net.gbid) { net.lastGt = net.lastPh = null; net.inp = null; if (net.ranked) net.acts = []; net.gbid = s.b; net.guestReady = false; guestInit(o, s); }
    if (!g) return; const gt = +s.t || 0;
    if ((net.ranked && s.tick !== net.lastTick) || gt !== net.lastGt || s.ph !== net.lastPh) { unpackW(P, s.a, gt); unpackW(E, s.z, gt); g.t = gt; net.lastTick = s.tick; net.lastGt = gt; net.lastPh = s.ph; net.snapAt = time; }
    else if (s.ph === 'bout' && time - (net.snapAt || 0) < (net.ranked ? 0.05 : 0.15)) { const dtg = Math.min(0.05, time - (net.lastFr || time)); for (const w of [P, E]) { if (w.state === 'stand') { w.x += w.vx * dtg; w.y += w.vy * dtg; if (w.wind) w.wind.t += dtg; w.armT = Math.max(0, w.armT - dtg); } else w.fallT += dtg; } g.t += dtg; }
    net.lastFr = time; if (Array.isArray(s.gy)) { GY.x = +s.gy[0] || 0; GY.y = +s.gy[1] || 0; }
    sk = Array.isArray(s.sk) ? { go: s.sk[0] ? 0 : null, t: +s.sk[1] || 0, a1: +s.sk[2] || 0, a2: +s.sk[3] || 0 } : null;
    if (Array.isArray(s.ev)) { const L = []; for (const e of s.ev) { if (!e || !(e.i > net.seenEv)) continue; net.seenEv = e.i; if (typeof e.t !== 'string') continue; L.push({ t: e.t, w: e.s === 'a' ? P : E, v: +e.v || 0, name: typeof e.n === 'string' ? e.n : undefined, k: e.k === 'l' ? 'l' : e.k === 'r' ? 'r' : undefined, sp: { charge: +e.c || 0, t: typeof e.p === 'string' ? e.p : '' } }); } if (L.length) { g.ev = L; try { events(); } catch (e) { } g.ev = []; } }
    if (Array.isArray(s.d)) { const W2 = s.d[0] === 'a' ? P : s.d[0] === 'b' ? E : null; if (!dec) { dec = { d: { W: W2, L: W2 === P ? E : W2 ? P : null, kim: KIM[s.d[1]] ? s.d[1] : 'yorikiri', rematch: !!s.d[3], mono: !!s.d[4] }, t: 0, shown: false }; if (s.d[4]) say('Mono-ii!', 'The judges are conferring…', 1.7); } if (s.d[2] && !dec.shown) { dec.shown = true; if (!dec.d.rematch && dec.d.W) announce(); else say('Torinaoshi', 'Rematch!', 1.6); } } else dec = null;
    const ph = String(s.ph);
    if (ph === 'result') { if (!net.resShown && dec && dec.d.W) { net.resShown = true; phase = 'result'; onlineResult(dec.d); } }
    if (ph === 'result') { updateRematchButton(!!s.ready, net.guestReady); if (net.guestReady && time - (net.readyPub || 0) > 0.6) { net.readyPub = time; netPub(); } }
    else if (['walk', 'reset', 'shikiri', 'bout', 'decision'].includes(ph)) phase = ph;
    if (phase === 'bout' || phase === 'shikiri') { asGuest(() => { if (phase === 'bout' && P.launched) playerInput(); }); const f = fists(); net.inp = { ...(net.ranked && sk ? launchChoice(E) : {}), buttons: net.ranked ? chargeHeld() : undefined, sx: r3(E.sx), sy: r3(E.sy), pu: E.pushing ? 1 : 0, ot: [E.ott.l ? 1 : 0, E.ott.r ? 1 : 0], dr: [E.draw.l ? 1 : 0, E.draw.r ? 1 : 0], fl: f.L ? 1 : 0, fr: f.R ? 1 : 0 }; netPub(); }
  }
  const matchFinished = () => net.score.includes(2);
  // The series score always reads you first, on the left, whichever side of the ring you had.
  function onlineScore(mine, theirs, opponent) {
    const name = String(opponent).replace(/[&<>"']/g, ch => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
    const side = (who, n) => `<div><span>${who}</span><b>${n}</b><span class="ob-pips" aria-hidden="true">${[0, 1].map(i => `<i${i < n ? ' class="on"' : ''}></i>`).join('')}</span></div>`;
    return `<div class="ob-score" role="group" aria-label="Series score: you ${mine}, ${name} ${theirs}. First to two.">${side('You', mine)}<em aria-hidden="true">–</em>${side(name, theirs)}</div>`;
  }
  function standingLine(standing) {
    return standing ? `<p class="small">#${standing.place} · ${standing.rank} · ${standing.wins}–${standing.losses} series</p>` : '';
  }
  function onlineResult(d) {
    const mine = gx() ? 1 : 0, win = d.W === (gx() ? E : P), done = matchFinished();
    const bout = net.score[0] + net.score[1];
    show(`<p class="eyebrow">${net.ranked ? 'Ranked' : 'Best of three'} · Bout ${bout}</p><h1 class="${win ? 'win' : 'loss'}">${done ? 'Match' : 'Bout'} ${win ? 'won' : 'lost'}</h1>
      ${onlineScore(net.score[mine], net.score[1 - mine], (gx() ? P : E).name)}
      <p class="kim"><i>${KIM[d.kim][0]}</i><b>${d.kim}</b><span>${KIM[d.kim][1]}</span></p>
      ${net.ranked && done ? `<p class="ob-rating">Rating · ${net.rating}</p>${standingLine(net.standing)}` : ''}<div class="btns"><button data-a="${net.ranked && done ? 'ranked' : 'onagain'}" class="primary">${net.ranked && done ? 'Find next opponent' : done ? 'Rematch' : 'Next bout'}</button>${net.ranked && done ? '<button data-a="standings">Ranked banzuke</button>' : ''}<button data-a="onleave">Leave</button></div>`);
  }
  function updateRematchButton(peerReady, mineReady) {
    const button = panel.querySelector('[data-a="onagain"]');
    if (!button) return;
    const label = mineReady ? 'Waiting for opponent…' : matchFinished() ? (peerReady ? 'Accept rematch' : 'Rematch') : (peerReady ? 'Start next bout' : 'Next bout');
    if (button.textContent !== label) button.textContent = label;
    button.disabled = !!mineReady;
  }
  function tryRematch() {
    if (net.hostReady && net.guestReady) { if (matchFinished()) net.score = [0, 0]; hide(); startBout(true); }
    else updateRematchButton(net.guestReady, net.hostReady);
  }
  function hostTick() {
    const o = other();
    if (!g) { if (net.lobby && o) { net.lobby = false; net.gcfg = cfgOf(o.presence); mode = 'online'; startBout(false); } else if (net.lobby && time - (net.pubT || 0) > 1) { net.pubT = time; netPub(); } return; }
    if (!o) { if (net.peerT && time - net.peerT > 5) netLost(); return; } net.peerT = time; net.rin = o.presence; hqRun(); { const pr = o.presence; if (pr.pe && pr.pe !== net.lastPe) { net.lastPe = pr.pe; const r = Date.now() - pr.pe - (+pr.ph || 0); if (r >= 0 && r < 2000) net.rtt = net.rtt == null ? r : r < net.rtt ? net.rtt * 0.7 + r * 0.3 : net.rtt * 0.9 + r * 0.1; } }
    if (phase === 'result' && o.presence.readyBout === net.bid && !net.guestReady) { net.guestReady = true; tryRematch(); }
    const acts = Array.isArray(o.presence.acts) ? o.presence.acts : [];
    for (const a of acts) { if (!a || !(a.q > net.lastSeq)) continue; net.lastSeq = a.q; const k = a.k === 'l' ? 'l' : 'r';
      if (a.a === 'a') {
        if (phase === 'result' && (a.b == null || a.b === net.bid)) { net.guestReady = true; tryRematch(); }
        continue;
      }
      if (phase !== 'bout' || !E.launched) continue;
      if (a.a === 'w') { const hd = hand(E, k); if (!hd.g && !hd.want && hd.mk <= 0) hd.want = true; }
      else if (a.a === 't') tapHand(g, E, k);
      else if (a.a === 'd') dash(g, E, clamp(+a.dx || 0, -400, 400), clamp(+a.dy || 0, -400, 400), P);
      else if (a.a === 'r') { release(E, 'l'); release(E, 'r'); }
      else if (a.a === 'c' && a.sp && typeof a.sp.t === 'string') { const sp = { t: a.sp.t, k: a.sp.k === 'l' ? 'l' : a.sp.k === 'r' ? 'r' : undefined, dir: typeof a.sp.dir === 'string' ? a.sp.dir : null, charge: clamp(+a.sp.charge || 0, 0, 1), s: a.sp.s === -1 ? -1 : 1 }; if (!cmd(g, E, P, sp)) net.qR = { sp, until: time + 0.28 }; }
    }
    if (net.qR) { if (time > net.qR.until || (phase === 'bout' && cmd(g, E, P, net.qR.sp))) net.qR = null; }
    const inp = net.rin.inp; if (phase === 'bout' && E.launched && inp && typeof inp === 'object') { const m = hyp(+inp.sx || 0, +inp.sy || 0) || 1; E.sx = clamp(+inp.sx || 0, -1, 1) / Math.max(1, m); E.sy = clamp(+inp.sy || 0, -1, 1) / Math.max(1, m); E.pushing = !!inp.pu; const ot = inp.ot || [], dr = inp.dr || []; E.ott = { l: !!ot[0], r: !!ot[1] }; E.draw = { l: !!dr[0], r: !!dr[1] }; }
    netPub(snapshot());
  }
  const remoteFists = () => { const i = net.rin && net.rin.inp; return { L: !!(i && i.fl), R: !!(i && i.fr) }; };
  async function netStart(role, code) {
    netLeave(); if (!roomNs) return show(`<h2>Head to head</h2><p class="lede">Online play is not available in this view. Check your connection and try again in a moment.</p><div class="btns"><button data-a="title" class="primary">Back</button></div>`);
    net.role = role; net.code = code; show(`<h2>${role === 'host' ? 'Creating match…' : 'Joining match…'}</h2><p class="lede">Code <b class="code4">${code}</b></p><div class="btns"><button data-a="onleave">Cancel</button></div>`);
    try { net.nr = await roomNs.join('mb-bo3-' + code.toLowerCase()); } catch (e) { netLeave(); return show(`<h2>Could not connect</h2><p class="lede">${e && e.code === 'not_permitted' ? 'Online matches are not available for this account here.' : e && e.code === 'no_match' ? 'No match found with that code. Check it with the host and try again.' : e && e.code === 'taken' ? 'That code is busy. Create a new match.' : 'The connection did not go through. Try again in a moment.'}</p><div class="btns"><button data-a="online" class="primary">Back</button></div>`); }
    netPub(); net.peerT = time;
    const codeCard = `<p class="code4 big ob-code" role="img" aria-label="Match code ${code.split('').join(' ')}">${code}</p>`;
    if (role === 'host') { net.lobby = true; show(`<p class="eyebrow">Head to head · Best of three</p><h2>Your match code</h2>${codeCard}<p class="ob-wait" role="status">Waiting for your friend to join</p><p class="lede">Ask your friend to open Mochi Basho on their phone, tap <b>Head to head</b>, and enter this code. The bout starts as soon as they join.</p><p class="small">You run the match on this phone, so keep the game open.</p><div class="btns">${window.claude ? '' : '<button data-a="oninvite" class="primary">Send a fight-me link</button>'}<button data-a="onleave">Cancel</button></div>`); }
    else show(`<p class="eyebrow">Head to head · Best of three</p><h2>Waiting for the host</h2>${codeCard}<p class="ob-wait" role="status">Connected</p><p class="lede">You are in. The bout starts when the host's phone is ready.</p><div class="btns"><button data-a="onleave">Cancel</button></div>`);
  }
  const rankedPath = document.querySelector('meta[name="mochi-ranked"]')?.content;
  function startRanked() {
    if (!rankedPath) return;
    if (net.ranked && phase === 'result' && matchFinished() && net.requeue) { net.requeue(); return; }
    netLeave(); g = null; mode = 'online'; phase = 'title';
    const endpoint = new URL(rankedPath, location.href);
    endpoint.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(endpoint);
    let peer = null, latest = 0, lastInput = '', lastSent = 0, lastEdges = '';
    function finishRanked(message) {
      const rating = net.rating, standing = net.standing;
      netLeave(); g = null; phase = 'title'; skipBtn.hidden = true;
      show(`<p class="eyebrow">Ranked · Best of three</p><h2>Ranked match</h2><p class="lede">${message}</p>${rating != null ? `<p class="ob-rating">Rating · ${rating}</p>${standingLine(standing)}` : ''}<div class="btns"><button data-a="ranked" class="primary">Queue again</button><button data-a="standings">Ranked banzuke</button><button data-a="online">Back</button></div>`);
    }
    net.role = 'guest'; net.ranked = true;
    net.nr = {
      peers: () => peer ? [peer] : [],
      leave() { ws.onclose = ws.onmessage = ws.onopen = null; ws.close(); },
      async presence(o) {
        if (ws.readyState !== WebSocket.OPEN || !peer) return;
        const msg = JSON.stringify({ type: 'input', b: net.gbid, inp: o.inp, acts: o.acts, readyBout: o.readyBout });
        const now = performance.now();
        const newest = o.acts[o.acts.length - 1];
        const edges = [net.gbid, newest?.q, o.readyBout, o.inp?.fl, o.inp?.fr, o.inp?.buttons].join('/');
        if (edges === lastEdges && now - lastSent < 1000 / 60) return;
        if (msg !== lastInput || now - lastSent >= 250) {
          if (ws.bufferedAmount > 8192) return;
          ws.send(msg); lastInput = msg; lastSent = now; lastEdges = edges;
        }
      }
    };
    ws.onopen = net.requeue = () => {
      peer = null; latest = 0; lastInput = lastEdges = ''; g = null; phase = 'title'; skipBtn.hidden = true;
      net.gbid = -1; net.acts = []; net.announcedBout = -1; net.peerT = 0; net.score = [0, 0];
      const me = lookCfg();
      ws.send(JSON.stringify({ type: 'queue', name: me.name, color: me.color, skin: me.skin }));
    };
    ws.onclose = () => finishRanked('Connection closed. Rejoin the queue to play.');
    ws.onmessage = event => {
      const m = JSON.parse(event.data);
      if (m.rating != null) net.rating = m.rating;
      if ('standing' in m) net.standing = m.standing;
      if (m.type === 'queued') show(`<p class="eyebrow">Ranked · Best of three</p><h2>Ranked queue</h2><p class="ob-rating">Rating · ${net.rating}</p>${standingLine(net.standing)}<p class="ob-wait" role="status">Waiting for an opponent</p><p class="small">First to two bout wins. Once paired, leaving forfeits the match.</p><div class="btns"><button data-a="onleave">Cancel</button></div>`);
      if (m.type === 'paired') {
        peer = { presence: { role: 'host', nm: m.opponent.name, lk: [m.opponent.color, m.opponent.skin, 'none', 1] } };
        net.selfCfg = m.self;
      }
      if (m.type === 'ended') finishRanked(m.forfeit ? 'Your opponent left. You win by forfeit.' : m.rated ? (m.won ? 'You won by forfeit.' : 'You forfeited the series.') : 'Match closed without a result. Your rating is unchanged.');
      if (m.type === 'state' && peer && m.s.tick >= latest) {
        latest = m.s.tick; peer.presence.s = m.s; peer.presence.rt = m.rtt;
        while (net.acts.length && net.acts[0].q <= m.s.ack) net.acts.shift();
      }
    };
    show('<p class="eyebrow">Ranked · Best of three</p><h2>Connecting to ranked…</h2><div class="btns"><button data-a="onleave">Cancel</button></div>');
  }
  async function rankedBoard() {
    if (!rankedPath) return toOnline();
    if (net.ranked && matchFinished()) { netLeave(); g = null; phase = 'title'; }
    show('<h2>Ranked banzuke</h2><p data-board-status role="status">Loading standings…</p><div class="btns"><button data-a="online">Back to head to head</button></div>');
    const loading = panel.querySelector('[data-board-status]');
    try {
      const url = new URL(rankedPath,location.href); url.pathname = url.pathname.replace(/\/$/,'') + '/standings';
      const response = await fetch(url,{cache:'no-store'});
      if (!response.ok) throw new Error('standings unavailable');
      const data = await response.json();
      if (!loading.isConnected) return;
      const {me, rules} = data;
      const safe = value => String(value).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
      const record = p => p.wins+'–'+p.losses;
      function qualification(p) {
        if (p.rank === 'Yokozuna') return 'Active Yokozuna';
        if (p.eligibleAt !== null) {
          const hours = Math.max(1,Math.ceil((p.eligibleAt-data.asOf)/3600000));
          return 'Yokozuna watch · hold your place for '+(hours>=48 ? Math.ceil(hours/24)+' more days' : hours+' more hours');
        }
        return 'Yokozuna qualification · '+Math.min(rules.series,p.wins+p.losses)+'/'+rules.series+' series · '+
          Math.min(rules.opponents,p.opponents)+'/'+rules.opponents+' opponents · '+(p.place<=rules.places?'top ten':'reach the top ten');
      }
      const rows = data.leaders.map(p=>`<tr class="${p.you?'board-self':''}"><th scope="row">${p.place}</th><td><b>${safe(p.name)}${p.you?' · You':''}</b><small>${safe(p.rank)} · #${p.number}</small></td><td>${p.rating}</td><td>${record(p)}</td></tr>`).join('');
      const profile = me ? `<section class="board-profile"><p class="eyebrow">Your standing · #${me.place}</p><h3>${safe(me.rank)}</h3><p>${me.rating} Elo · ${record(me)} series</p><p>${qualification(me)}</p>${me.titles.length?'<p>Career titles · '+me.titles.map(safe).join(' · ')+'</p>':''}</section>` : '<p class="help">Finish your first ranked series to appear on the board.</p>';
      show(`<p class="eyebrow">Online ranked</p><h2>Ranked banzuke</h2>${profile}${rows ? '<table class="rank-board"><caption>Top 50 rikishi</caption><thead><tr><th>Place</th><th>Rikishi</th><th>Elo</th><th>W–L</th></tr></thead><tbody>'+rows+'</tbody></table>' : '<p>No rated series yet.</p>'}
        <details class="board-rules"><summary>Ranks, titles and promotion</summary><p>After ${rules.series} rated series against ${rules.opponents} opponents, hold a top-ten place for ${rules.days} continuous days. Leaving the top ten resets the clock. The Yokozuna title stays on your record. The active rank requires a current qualifying streak.</p><p>${data.ranks.map(([elo,name])=>safe(name)+' · '+elo+'+').join('<br>')}</p><p>Win 1, 10 and 50 series to earn First Victory, Ten-Win Veteran and Ring General. Ties in Elo are ordered by wins, then fewer losses, then earliest registration.</p></details>
        <div class="btns"><button data-a="ranked" class="primary">Find ranked match</button><button data-a="standings">Refresh standings</button><button data-a="online">Back to head to head</button></div>`);
    } catch (err) { if (loading && loading.isConnected) show('<h2>Ranked banzuke</h2><p>Could not load the standings.</p><div class="btns"><button data-a="standings">Try again</button><button data-a="online">Back</button></div>'); }
  }
  function toOnline() {
    const text = v => String(v).replace(/[<>&]/g, '');
    const records = (table, title) => { const rows = Object.entries(table || {}).slice(-6); return rows.length ? `<div class="ob-records"><p class="lbl">${title}</p><ul>${rows.map(([n, r]) => `<li>${text(n)} <b>${+r[0] || 0}–${+r[1] || 0}</b></li>`).join('')}</ul></div>` : ''; };
    const hh = records(save.h2hSeries, 'Your match records'), old = records(save.h2h, 'Earlier single bouts');
    show(`<p class="eyebrow">Best of three</p><h2>Head to head</h2><p class="lede">First to two bout wins takes the match.</p>${hh}${old}${hh || old ? '<p class="small">Records show wins–losses, yours first.</p>' : ''}<p class="small">${window.claude ? 'In Claude, you both need to be signed in and your friend needs access to this game. ' : ''}One phone creates a match, the other joins with the code.</p><div class="btns">${rankedPath ? '<button data-a="ranked" class="primary">Find ranked match<small>Best of three · leaving a paired match forfeits</small></button><button data-a="standings">Ranked banzuke<small>Leaderboard, ranks and career titles</small></button>' : ''}<button data-a="onhost" class="primary">Create a match</button></div><label class="lbl ob-label" for="oncode">Or join with a code</label><div class="nmrow ob-join"><input id="oncode" maxlength="4" placeholder="ABCD" autocomplete="off" autocapitalize="characters" autocorrect="off" spellcheck="false" enterkeyhint="go" aria-describedby="oncode-hint" style="text-transform:uppercase"><button data-a="onjoin" class="tx">Join</button></div><p id="oncode-hint" class="small" aria-live="polite">4 letters. You can also paste an invite link.</p><div class="btns"><button data-a="title">Back</button></div>`);
    onlineCodeEntry();
  }
  function onlineCodeEntry() {
    const input = panel.querySelector('#oncode'), join = panel.querySelector('[data-a="onjoin"]'), hint = panel.querySelector('#oncode-hint');
    if (!input || !join || !hint) return;
    const help = hint.textContent, letters = v => String(v).toUpperCase().replace(/[^A-Z]/g, '');
    const reset = () => { input.removeAttribute('aria-invalid'); join.textContent = 'Join'; hint.textContent = help; };
    const tidy = e => {
      if (e.isComposing) return;
      const v = letters(input.value).slice(0, 4);
      if (v !== input.value) { const at = letters(input.value.slice(0, input.selectionStart)).length; input.value = v; input.setSelectionRange(at, at); }
      reset();
    };
    input.addEventListener('input', tidy);
    input.addEventListener('compositionend', tidy);
    // maxlength would cut a pasted link or "AB CD" short before it could be cleaned
    input.addEventListener('paste', e => {
      const raw = e.clipboardData ? e.clipboardData.getData('text') : '', link = /[?&]fight=([a-z]{4})(?![a-z])/i.exec(raw), bare = letters(raw);
      if (!link && (!bare || bare.length > 4)) return;
      e.preventDefault();
      input.value = link ? letters(link[1]) : (input.value.slice(0, input.selectionStart) + bare + input.value.slice(input.selectionEnd)).slice(0, 4);
      reset();
    });
    input.addEventListener('keydown', e => { if (e.key === 'Enter' && !e.isComposing && !e.repeat) { e.preventDefault(); join.click(); } });
    // the page blocks long-press menus and selection for play; this box needs them back to paste and edit
    for (const ev of ['contextmenu', 'selectstart', 'dblclick']) input.addEventListener(ev, e => e.stopPropagation());
    join.addEventListener('click', () => { if (letters(input.value).length === 4) return; input.setAttribute('aria-invalid', 'true'); hint.textContent = 'Enter all 4 letters to join.'; input.focus(); });
  }
  /* panels */
  // The coach: a log of who read whom during the bout, turned into plain advice on the result card.
  let coach = { g: null, log: [], pun: 0 }, coachNote = null;
  const coachLog = o => { if (coach.g !== g) coach = { g, log: [], pun: 0 }; if (o === 'pun') coach.pun++; else coach.log.push(o); };
  const MVN = { shove: 'shove', nodowa: 'throat push', lift: 'lift', trip: 'leg trip', throw: 'throw', pull: 'pull-down', pullthrow: 'dragging throw', twist: 'twist', legthrow: 'leg throw', swat: 'swat', tug: 'tug', slap: 'slap-down', bump: 'belly bump', kime: 'arm bar', shoot: 'shoot inside', arm: 'arm throw', henka: 'sidestep' }, mvn = m => MVN[m] || m || 'move';
  function coachBuild(win, kim) {
    if (coach.g !== g || mode === 'practice' || lesson) return null; const L = coach.log, his = L.filter(x => x.by === 'E' && x.k !== 'denied' && x.k !== 'perfect'), hisStopped = L.filter(x => x.by === 'E' && (x.k === 'denied' || x.k === 'perfect')), mineStopped = L.filter(x => x.by === 'P' && (x.k === 'denied' || x.k === 'perfect')), mineGood = L.filter(x => x.by === 'P' && (x.k === 'caught' || x.k === 'combo' || x.k === 'chain' || x.k === 'answer'));
    const top = a => { const n = {}; let b = null; for (const x of a) { n[x.m] = (n[x.m] || 0) + 1; if (!b || n[x.m] > n[b]) b = x.m; } return b ? [b, n[b]] : null; }, tell = c2 => c2 === 'F' ? 'a red ▶ over his head while he loads it' : 'a blue ↺ over his head while he loads it', ans = c2 => c2 === 'F' ? 'as the red mark shows, swipe PUSH away from him to slap him down, or step sideways and let him run past' : 'as the blue mark shows, let go of the stick and sink. He bounces off and is open: hit him then';
    const out = [], kn = KIM[kim] ? KIM[kim][1] : kim, nm = E.name;
    if (!win) { out.push(`<b>You lost by ${kim}</b> (${kn}).`); const f = his[his.length - 1];
      if (f) out.push(`<b>Notice:</b> the finish was his ${mvn(f.m)}${f.rn ? `, set up as “${f.rn}”` : f.k === 'caught' ? ', timed as you loaded your own move' : ''}. The tell is ${tell(f.c)}. <b>Counter:</b> ${ans(f.c)}.`);
      else out.push(`<b>Notice:</b> no big technique beat you. He won with plain pressure: thrusts and a steady drive. <b>Counter:</b> do not back up in a straight line. Circle along the straw, or slap him down when he leans (swipe PUSH away from him).`);
      const hh = top(his); if (hh && hh[1] >= 2 && (!f || hh[0] !== f.m)) out.push(`His ${mvn(hh[0])} landed ${hh[1]} times. It is his main weapon today: watch for it first.`); }
    else { out.push(`<b>You won by ${kim}</b> (${kn}).`); const g2 = top(mineGood); if (g2) out.push(`<b>What worked:</b> your ${mvn(g2[0])} landed clean ${g2[1]} time${g2[1] > 1 ? 's' : ''}${mineGood.some(x => x.rn) ? ', including the combo “' + mineGood.filter(x => x.rn).pop().rn + '”' : ''}.`); if (hisStopped.length) out.push(`You read ${hisStopped.length} of his moves and shut them down.`); }
    const ms = top(mineStopped); if (ms && ms[1] >= (win ? 2 : 1)) { const c2 = mineStopped.find(x => x.m === ms[0]).c; out.push(`<b>He read you:</b> your ${mvn(ms[0])} was stopped ${ms[1]} time${ms[1] > 1 ? 's' : ''}. A raw ${mvn(ms[0])} is slow and he saw it coming. Set it up first (${c2 === 'F' ? 'a one-two, or a tug to pull him onto it' : 'a tug, or a shove to rock him back'}), or switch to a ${c2 === 'F' ? 'throw or pull' : 'drive'}, which he was not guarding.`); }
    if (coach.pun >= 2) out.push(`You swung at air and were punished ${coach.pun} times. Thrust only inside arm's length.`);
    if (!win) out.push('<b>Try next:</b> ' + ({ pusher: 'against a pusher, let him lean on you, slap him down (swipe PUSH away), then throw as he stumbles in.', belt: 'against a belt man, keep him off the belt with the one-two; if he gets a grip, tap that HAND to break it before he sets his feet.', tech: 'against a technician, do not overcommit. Sink when you see blue, then drive him while he recovers.', giant: 'against a giant, do not push him straight back. Take the belt, tug him forward, then throw: tug, throw is two beats.' }[E.arche] || 'one-two, then pull him down, then throw as he stumbles: thrust, thrust, pull, throw.'));
    return `<div class="coach"><p class="small" style="text-align:left"><b>Coach:</b> ${out.join(' ')}</p></div>`; }
  function show(html) { if (coachNote && typeof html === 'string' && html.indexOf('<div class="btns">') >= 0 && phase !== 'title') { html = html.replace('<div class="btns">', kt(coachNote) + '<div class="btns">'); coachNote = null; } try { rpBtn.hidden = true; clipBtn.hidden = true; } catch (e) { } panel.classList.toggle('large-menu', !!save.largeMenu); panel.innerHTML = html; panel.hidden = false; skipBtn.hidden = true; storyOn = html.indexOf('class="manga"') >= 0; panel.scrollTop = 0; try { panel.querySelectorAll('canvas[data-spec]').forEach(drawCast); } catch (e) { } }
  function hide() { panel.hidden = true; }
  panel.addEventListener('click', e => {
    const b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return; audioOn(); { const a0 = b.getAttribute('data-a'); if (a0 === 'c:story') jingle.page(); else if (/^c:ch\d/.test(a0)) jingle.pick(); else sfx.clack(); }
    const a = b.getAttribute('data-a');
    if (a === 'title') { cb = null; if (net.role) netLeave(); }
    if (a === 'basho') { mode = 'basho'; if (save.day > 15) { save.bv = (save.bv || 0) + 1; save.day = 1; save.w = 0; save.l = 0; store(); } toCard(); }
    else if (a === 'new') { save.bv = (save.bv || 0) + 1; save.day = 1; save.w = 0; save.l = 0; store(); mode = 'basho'; toCard(); }
    else if (a === 'quick') { mode = 'quick'; foeIdx = Math.floor(Math.random() * 15); qseed = 1 + Math.floor(Math.random() * 1e5); toCard(); }
    else if (a === 'practice') { mode = 'practice'; startBout(false); }
    else if (a === 'full') goFull();
    else if (a === 'look' || a === 'look:c') { lookFrom = a === 'look:c' ? 'c' : 't'; toLook(); }
    else if (a.slice(0, 3) === 'nb:') nbAct(a.slice(3));
    else if (a === 'lk:nb') { const inC = lookFrom === 'c' && save.career; nameBuilder(inC ? save.career.name : look().name, n => { if (inC) save.career.name = n; else look().name = n; store(); toLook(); }, () => toLook()); }
    else if (a.slice(0, 3) === 'lk:') { const q = a.split(':'), L = look(); if (q[1] === 'low') L.low = L.low === 'black' ? 'own' : 'black'; else if (q[1] === 'blush') L.blush = L.blush ? 0 : 1; else if (q[1] === 'name') { const v = cleanName((document.getElementById('pnm') || {}).value); if (v) L.name = v; } else L[q[1]] = +q[2]; store(); const sc = panel.scrollTop; toLook(); panel.scrollTop = sc; }
    else if (a === 'mus') { save.mus = save.mus === false; store(); toSettings(); }
    else if (a === 'set') toSettings();
    else if (a === 'ranked') startRanked();
    else if (a === 'standings') rankedBoard();
    else if (a === 'online') { netLeave(); toOnline(); }
    else if (a === 'onhost') { const L = 'ABCDEFGHJKMNPQRSTUVWXYZ'; let c2 = ''; for (let i = 0; i < 4; i++) c2 += L[Math.floor(Math.random() * L.length)]; netStart('host', c2); }
    else if (a === 'onjoin') { const v = String((document.getElementById('oncode') || {}).value || '').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4); if (v.length === 4) netStart('guest', v); else b.textContent = 'Enter 4 letters'; }
    else if (a === 'oninvite') { const url = location.origin + location.pathname + '?fight=' + net.code, txt = lookCfg().name + ' challenges you to a best-of-three match in Mochi Basho. Tap to step into the ring:'; const done = m => { b.textContent = m; }; try { if (navigator.share) navigator.share({ title: 'Mochi Basho', text: txt, url }).then(() => done('Invite sent'), () => { }); else navigator.clipboard.writeText(txt + ' ' + url).then(() => done('Link copied'), () => done(url)); } catch (e) { done(url); } }
    else if (a === 'onfight') { const cde = net.inv; net.inv = null; if (cde) netStart('guest', cde); else toOnline(); }
    else if (a === 'autorestore') { try { const o = JSON.parse(localStorage.getItem('mochi-basho-auto') || 'null'); if (o && o.career) { if (save.career) localStorage.setItem('mochi-basho-undo', JSON.stringify(save)); save.career = o.career; store(); b.textContent = 'Career restored from ' + new Date(o.t).toLocaleString(); later(toTitle, 900); } else b.textContent = 'No automatic backup found'; } catch (e) { b.textContent = 'No automatic backup found'; } }
    else if (a === 'backup') { const s = JSON.stringify(save); try { navigator.clipboard.writeText(s).then(() => { b.textContent = 'Save copied. Paste it somewhere safe.'; }, () => { b.textContent = 'Could not copy'; }); } catch (e) { b.textContent = 'Could not copy'; } }
    else if (a === 'restore') { const v = (document.getElementById('rsv') || {}).value || ''; try { const o = JSON.parse(v); if (!o || typeof o !== 'object' || Array.isArray(o)) throw 0; if (save.career) localStorage.setItem('mochi-basho-undo', JSON.stringify(save)); for (const k of Object.keys(save)) delete save[k]; Object.assign(save, o); store(); b.textContent = 'Save restored'; later(toTitle, 700); } catch (e) { b.textContent = 'That is not a Mochi Basho save'; } }
    else if (a === 'onleave') { netLeave(); g = null; mode = 'quick'; toTitle(); }
    else if (a === 'onagain') {
      if (net.role === 'host') { net.hostReady = true; tryRematch(); }
      else if (net.role === 'guest') { net.guestReady = true; netAct({ a: 'a', b: net.gbid }); updateRematchButton(false, true); }
    }
    else if (a === 'versus' || a === 'vsagain') { mode = 'versus'; if (a === 'versus') { foeIdx = Math.floor(Math.random() * 15); qseed = 1 + Math.floor(Math.random() * 1e5); } startBout(false); }
    else if (a === 'effects' || a === 'menutext') {
      if (a === 'effects') save.effects = ({full:'reduced',reduced:'system'})[save.effects] || 'full';
      else save.largeMenu = !save.largeMenu;
      const scroll = panel.scrollTop; store(); toSettings(); panel.scrollTop = scroll;
      const changed = panel.querySelector('[data-a="' + a + '"]'); if (changed) changed.focus({preventScroll:true});
    }
    else if (a === 'lefty') { save.lefty = !save.lefty; lefty = save.lefty; store(); resize(); toSettings(); }
    else if (a === 'diff') { save.diff = ((save.diff == null ? 1 : save.diff) + 1) % 3; store(); toSettings(); }
    else if (a === 'bk') { let code = ''; try { code = btoa(unescape(encodeURIComponent(JSON.stringify(save)))); } catch (e) { } show(`<h2>Back up your save</h2><p class="small">Copy this code and keep it in your notes. Paste it into Restore to bring everything back: careers, your stable, achievements and your wrestler.</p><textarea id="bkt" class="code" readonly>${code}</textarea><div class="btns"><button data-a="bkc" class="primary">Copy code</button><button data-a="set">Back</button></div>`); }
    else if (a === 'bkc') { const t = document.getElementById('bkt'); try { t.select(); (navigator.clipboard ? navigator.clipboard.writeText(t.value) : Promise.reject()).then(() => { b.textContent = 'Copied'; }, () => { document.execCommand('copy'); b.textContent = 'Copied'; }); } catch (e) { b.textContent = 'Select the text and copy it'; } }
    else if (a === 'rs') show(`<h2>Restore from a backup</h2><p class="small">Paste a backup code. This replaces everything saved on this device.</p><textarea id="rst" class="code" placeholder="Paste the code here"></textarea><div class="btns"><button data-a="rsg" class="primary">Restore</button><button data-a="set">Back</button></div>`);
    else if (a === 'rsg') { try { const o = JSON.parse(decodeURIComponent(escape(atob(document.getElementById('rst').value.trim())))); if (!o || typeof o !== 'object' || o.book == null) throw 0; for (const k of Object.keys(save)) delete save[k]; Object.assign(save, o); store(); toTitle(); } catch (e) { b.textContent = 'That code did not work. Check you copied all of it.'; } }
    else if (a === 'lesson' || a.slice(0, 7) === 'lesson:') { lesson = { i: clamp(+a.slice(7) || 0, 0, LESSON.length - 1), t: 0 }; mode = 'practice'; startBout(false); }
    else if (a === 'ach' || a === 'ach:c') { achFrom = a === 'ach:c' ? 'c' : 't'; toAch(); }
    else if (a === 'rit2') { save.ritual = !save.ritual; store(); toSettings(); }
    else if (a === 'pref2') { save.pref = save.pref === 'r' ? 'l' : 'r'; store(); toSettings(); }
    else if (a === 'resume') { paused = false; hide(); restoreSkip(); }
    else if (a === 'snd2') { save.snd = save.snd === false; store(); try { if (MG) MG.gain.value = save.snd === false ? 0 : 1; } catch (e) { } b.textContent = 'Sound: ' + (save.snd === false ? 'off' : 'on'); }
    else if (a === 'quitbout') quitBout();
    else if (a === 'snd') { save.snd = save.snd === false; store(); try { if (MG) MG.gain.value = save.snd === false ? 0 : 1; } catch (e) { } toSettings(); }
    else if (a === 'help') toHelp(); else if (a === 'book') toBook(); else if (a === 'title') toTitle();
    else if (a === 'rit') { save.ritual = !save.ritual; store(); toCard(); }
    else if (a === 'dummy') { const i = DUMMY.findIndex(d => d[0] === (save.dummy || 'stand')); save.dummy = DUMMY[(i + 1) % DUMMY.length][0]; store(); toCard(); }
    else if (a === 'pref') { save.pref = save.pref === 'r' ? 'l' : 'r'; store(); toCard(); }
    else if (a.slice(0, 2) === 'c:') { mode = 'career'; phase = 'title'; g = null; career.act(a.slice(2)); }
    else if (a === 'go') startBout(false); else if (a === 'next') { if (mode === 'basho' && save.day > 15) toSummary(); else if (mode === 'basho') toCard(); else toTitle(); }
  });
  const bookN = () => Object.keys(save.book).length, KN = Object.keys(KIM).length;
  const LESSON = [
    { n: 'The charge', h: 'Hold BOTH thumbs on the screen. When you see GO, lift them both.', ok: () => P.launched },
    { n: 'Grab the belt', h: 'Tap R HAND, then tap L HAND. Push the stick toward him and they take hold.', ok: () => grips(P) >= 2 },
    { n: 'Force him out', h: 'Keep both hands on. Hold the stick toward him and drive him over the straw.', out: 1 },
    { n: 'Pull him down', h: 'He leans hard on you. Swipe PUSH away from him to slap him down.', ok: () => P.last.act === 'slap' && g.t - P.last.t < 0.3, foe: { name: 'Oshi-kun', arche: 'pusher', mass: 128, skill: 0.12, str: 0.75, color: '#c0392b', skin: '#f3c9a0', pref: 'r' } },
    { n: 'Throw him', h: 'Grab the belt, then swipe a gripping HAND down to throw.', ok: () => !!(P.big && NAGE[P.big.act] && g.t - P.big.t < 0.4) },
    { n: 'Set up, then throw', h: 'Hold his belt. Tap that HAND to tug him forward, then swipe it down at once. A set-up throw is fast and strong.', ok: () => lf('comboP') },
    { n: 'Read the throw', h: 'A blue ↺ over his head means a throw is coming. Let go of the stick and sink before it lands.', drill: () => { E.hr.want = true; if (E.hr.g && !E.wind && g.t > (lesson.nx || 0)) { lesson.nx = g.t + 2.6; cmd(g, E, P, { t: 'hand', k: 'r', dir: 'side' }); } }, ok: () => lf('deniedE') || lf('perfectE') },
    { n: 'Use his drive', h: 'A red ▶ means he is loading a shove. Swipe PUSH away from him and pull him down as he comes.', drill: () => { E.hr.want = E.hl.want = false; if (!E.wind && inReach(E, P) && g.t > (lesson.nx || 0)) { lesson.nx = g.t + 2.6; cmd(g, E, P, { t: 'shove' }); } }, ok: () => lf('caughtP') || lf('answerP') },
    { n: 'Chain two', h: 'Land one heavy move, then another inside a second: tug and throw, then shove.', ok: () => (P.chain || 0) >= 2 && g.t - (P.chainT || -9) < 0.5 },
    { n: 'The one-two', h: 'Tap PUSH twice in a steady rhythm, not mashing. The second thrust rocks him back.', ok: () => lf('onetwo') },
    { n: 'Thrust, thrust, pull', h: 'One-two, then at once swipe PUSH away from him to slap him down.', ok: () => lf('rn:One-two, slap down') },
    { n: 'Thrust, thrust, pull, throw', h: 'One-two, slap him down, then swipe a HAND down to throw as he stumbles in. Four beats, one combo.', ok: () => lf('rn:Thrust, thrust, pull, throw') },
    { n: 'Two-part throw', h: 'Grab the belt. Swipe that HAND down to throw, then swipe the SAME hand another way at once. The second swipe follows straight through.', ok: () => lf('rn:Two-part throw') },
    { n: 'Make him miss', h: 'He swings on a beat. Step back out of reach, let him hit air, then step in and thrust while he is open.', drill: () => { E.hr.want = E.hl.want = false; const s = lst(); if (g.t > (s.nx || 0)) { s.nx = g.t + 1.1; thrust(g, E, P); } }, ok: () => lf('punish') }];
  const lf = k => { const s = lst(); return !!(s && s.f && g && g.t - (s.f[k] || -9) < 0.6); };
  /* second term: Fight School's advanced lessons, run as career bouts with the same partner, scripts and detectors */
  const TERM = ['Chain two', 'Thrust, thrust, pull', 'Thrust, thrust, pull, throw', 'Two-part throw', 'Make him miss'];
  const lst = () => lesson || (mode === 'career' && cb && cb.ls) || null;
  const termList = () => TERM.map(n => ({ n, h: kt(LESSON.find(x => x.n === n).h) }));
  function termTick() { const s = mode === 'career' && cb && cb.ls; if (!s || !g || cb.used || phase !== 'bout') return; if (s.L.drill && E.launched && P.launched && E.state === 'stand') { try { s.L.drill(); } catch (e) { } } if (s.L.ok()) schoolHit(); }
  const DUMMY = [['stand', 'Stands still'], ['drive', 'Drives at you'], ['shove', 'Loads shoves'], ['throw', 'Grips and throws'], ['pull', 'Pulls you down'], ['thrust', 'Thrusts in rhythm'], ['mix', 'Mixes everything']];
  let dmT = 0;
  function dummyTick() { const cd = mode === 'career' && cb && cb.o.dummy; if (lesson || !g || (mode !== 'practice' && !cd) || phase !== 'bout' || !E.launched || !P.launched || E.state !== 'stand') return; const k = cd || save.dummy || 'stand'; if (k === 'stand') return;
    const kk = k === 'mix' ? ['drive', 'shove', 'throw', 'pull', 'thrust'][Math.floor(g.t / 3) % 5] : k, due = g.t > dmT && !E.wind && E.lock <= 0 && E.stagger <= 0;
    if (kk === 'drive') { E.sx = E.nx; E.sy = E.ny; E.pushing = true; return; } E.pushing = false;
    if (kk === 'throw') { E.hr.want = true; if (due && E.hr.g) { dmT = g.t + 2.4; cmd(g, E, P, { t: 'hand', k: 'r', dir: Math.floor(g.t) % 2 ? 'side' : 'down' }); } }
    else if (due && inReach(E, P)) { if (kk === 'shove') { dmT = g.t + 2.4; cmd(g, E, P, { t: 'shove' }); } else if (kk === 'pull') { dmT = g.t + 2.4; cmd(g, E, P, { t: 'slap' }); } else if (kk === 'thrust') { dmT = g.t + 0.5; cmd(g, E, P, { t: 'thrust' }); } } }
  function lessonTick() { dummyTick(); termTick(); if (!lesson || !g || mode !== 'practice') return; const L = LESSON[lesson.i]; if (L && L.drill && phase === 'bout' && E.launched && P.launched && E.state === 'stand') { try { L.drill(); } catch (e) { } } if (L && L.ok && L.ok()) lessonNext(); }
  function lessonNext() { const L = LESSON[lesson.i]; jingle.pick(); say('✓ ' + L.n, '', 1.1); lesson.i++; if (lesson.i >= LESSON.length) { lesson = null; save.tut = 1; store(); later(() => { ptr.clear(); g = null; phase = 'title'; show(`<h2>Lesson complete</h2><p class="lede">That is the core of it: win the charge, get the belt, drive him out, and pull or throw when he leans. The practice ring is always there, with hints on.</p><div class="btns"><button data-a="c:open" class="primary">Start your career</button><button data-a="practice">Keep practising</button><button data-a="title">Title</button></div>`); }, 1200); return; } if (LESSON[lesson.i].foe || LESSON[lesson.i - 1].out) later(() => { if (lesson) { sk = null; startBout(true); } }, 1300); }
  const rpBtn = document.createElement('button'); rpBtn.id = 'replay'; rpBtn.type = 'button'; rpBtn.hidden = true; rpBtn.textContent = '▶ Replay'; document.body.appendChild(rpBtn);
  // Save clip: the slow-motion replay is recorded from the match screen into a short video the player can share or download
  const clipBtn = document.createElement('button'); clipBtn.id = 'clip'; clipBtn.type = 'button'; clipBtn.hidden = true; clipBtn.textContent = '⤓ Save clip';
  clipBtn.style.cssText = 'position:fixed;left:50%;transform:translateX(6px);font-size:13px;font-weight:700;padding:7px 14px;border-radius:12px;box-shadow:0 3px 0 var(--ink);z-index:6'; document.body.appendChild(clipBtn);
  const CLIPMIME = (() => { try { if (typeof MediaRecorder === 'undefined' || !HTMLCanvasElement.prototype.captureStream) return null; return ['video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'].find(m => MediaRecorder.isTypeSupported(m)) || null; } catch (e) { return null; } })();
  let clip = null, clipFile = null;
  const siteUrl = () => /github\.io$/.test(location.hostname) ? location.origin + location.pathname : 'https://brockweitl-oss.github.io/Mochi-Basho/';
  function clipReset() { clipFile = null; clipBtn.textContent = '⤓ Save clip'; }
  function clipTick() { // copy the match screen into the recording, with a small credit in the corner
    if (!clip || phase !== 'replay') return; const c2 = clip.cx, w2 = clip.oc.width, h2 = clip.oc.height;
    try { c2.drawImage(cv, SCR.x * DPR, SCR.y * DPR, SCR.w * DPR, SCR.h * DPR, 0, 0, w2, h2); } catch (e) { return; }
    const fs = Math.round(h2 * 0.034); c2.font = `700 ${fs}px "Zen Maru Gothic", system-ui, sans-serif`; c2.textAlign = 'right'; c2.lineJoin = 'round'; c2.lineWidth = fs * 0.25; c2.strokeStyle = 'rgba(16,20,42,0.85)'; c2.fillStyle = '#ffd97a'; c2.strokeText('Mochi Basho', w2 - fs * 0.6, h2 - fs * 1.6); c2.fillText('Mochi Basho', w2 - fs * 0.6, h2 - fs * 1.6);
    c2.font = `500 ${Math.round(fs * 0.7)}px system-ui, sans-serif`; c2.fillStyle = '#fff'; const u = siteUrl().replace(/^https?:\/\//, ''); c2.strokeText(u, w2 - fs * 0.6, h2 - fs * 0.6); c2.fillText(u, w2 - fs * 0.6, h2 - fs * 0.6);
  }
  function clipStop() { if (!clip) return; const r = clip.rec; clip = null; try { if (r.state !== 'inactive') r.stop(); } catch (e) { } }
  function shareClip() {
    const f = clipFile; if (!f) return;
    try { if (!kbd && navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f], title: 'Mochi Basho', text: 'A bout from Mochi Basho · ' + siteUrl() }).catch(() => { }); return; } } catch (e) { }
    const u = URL.createObjectURL(f), a = document.createElement('a'); a.href = u; a.download = f.name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 5000);
  }
  clipBtn.addEventListener('click', () => {
    if (clipFile) { shareClip(); return; }
    if (!CLIPMIME || clip) return; rpBtn.click(); if (phase !== 'replay') return;
    try {
      const oc = document.createElement('canvas'), k = Math.min(2, DPR); oc.width = Math.round(SCR.w * k / 2) * 2; oc.height = Math.round(SCR.h * k / 2) * 2;
      const r = new MediaRecorder(oc.captureStream(30), { mimeType: CLIPMIME, videoBitsPerSecond: 4000000 }), parts = [];
      r.ondataavailable = e => { if (e.data && e.data.size) parts.push(e.data); };
      r.onstop = () => { const type = CLIPMIME.split(';')[0], blob = new Blob(parts, { type }); if (!blob.size) return; clipFile = new File([blob], 'mochi-basho-bout.' + (type === 'video/mp4' ? 'mp4' : 'webm'), { type }); clipBtn.textContent = kbd ? '⤓ Download clip' : '⤴ Share clip'; if (phase === 'result') replayBtn(); };
      clip = { oc, cx: oc.getContext('2d'), rec: r }; clipTick(); r.start(250);
    } catch (e) { clip = null; }
  });
  function replayBtn() { rpBtn.hidden = !(rec.length > 30 && !(cb && cb.o.spar)); try { const r0 = panel.getBoundingClientRect(); rpBtn.style.top = clipBtn.style.top = Math.max(8, r0.top - 42) + 'px'; } catch (e) { } clipBtn.hidden = rpBtn.hidden || !CLIPMIME; rpBtn.style.transform = clipBtn.hidden ? '' : 'translateX(calc(-100% - 6px))'; }
  rpBtn.addEventListener('click', () => { if (!g || rec.length < 30 || phase !== 'result') return; audioOn(); rp = { i: 0, f: rec.slice(), dec, banner }; dec = null; banner = null; fx = []; panel.hidden = true; rpBtn.hidden = true; clipBtn.hidden = true; phase = 'replay'; slowT = 0; impact = 0; sfx.whoosh(); });
  function endReplay() { clipStop(); const last = rp.f[rp.f.length - 1]; Object.assign(P, last.a); Object.assign(E, last.b); dec = rp.dec; rp = null; phase = 'result'; panel.hidden = false; replayBtn(); }
  function snapW(w) { const o = {}; for (const k in w) { const v = w[k]; if (v === null || typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string') o[k] = v; else if (k === 'hl' || k === 'hr' || k === 'ott' || k === 'draw' || k === 'anim' || k === 'wind' || k === 'last' || k === 'big') o[k] = Object.assign({}, v); } return o; }
  function heroSpec() { const L = look(); return encodeURIComponent(JSON.stringify({ bg: 'poster', figs: [{ you: 1, apron: 1, up: 1, x: 0.74, sek: 1, shp: (career.body() || {}).shp }] })); }
  function toTitle() {
    phase = 'title'; g = null; ptr2.clear(); vsLayout = false; resize(); const mid = save.day > 1 && save.day <= 15;
    show(`<div class="title-poster"><canvas width="680" height="280" aria-hidden="true" data-spec="${heroSpec()}"></canvas><div class="title-wordmark"><span class="seal" lang="ja">餅場所</span><h1>Mochi <span>Basho</span></h1></div></div>
    <div class="title-main"><button data-a="c:open"><b>${career.has() ? 'Continue career' : 'Start your career'}</b><small>${career.has() ? career.label() : 'Enter a stable as a young rikishi'}</small><i aria-hidden="true">›</i></button>
    <button data-a="online"><b>Head to head</b><small>${rankedPath ? 'Ranked queue or a private match' : 'Invite a friend · best of three'}</small><i aria-hidden="true">›</i></button></div>
    <div class="grid title-modes">
      <button data-a="basho" class="tile t1"><b>${mid ? 'Continue tournament' : 'Tournament'}</b><small>${mid ? `Day ${save.day} · ${save.w}–${save.l}` : '15 days, 15 opponents'}</small></button>
      <button data-a="quick" class="tile t2"><b>Quick bout</b><small>One fight, random rival</small></button>
      <button data-a="practice" class="tile t3"><b>Practice ring</b><small>Hints on, no pressure</small></button>
      <button data-a="look" class="tile t4"><b>Your wrestler</b><small>Look, belt, apron</small></button>
      <button data-a="book" class="tile t5"><b>Technique book</b><small>${bookN()} of ${KN} stamped</small></button>
      <button data-a="ach" class="tile t7"><b>Achievements</b><small>${Object.keys(save.ach || {}).length} of ${ACH.length}</small></button>
      <button data-a="help" class="tile t6"><b>How to play</b><small>Controls and counters</small></button>
      <button data-a="set" class="tile t8"><b>Settings</b><small>Sound, music, ritual</small></button>
    </div>
    <div class="btns">${save.tut ? '<button data-a="lesson:9">Fight school: combos and reads</button>' : '<button data-a="lesson" class="primary">New here? Play the first lesson</button>'}${mid ? '<button data-a="new">Start a new tournament</button>' : ''}</div>`);
  }
  let achFrom = 't';
  function toAch() { const A = save.ach || {}; show(`<h2>Achievements</h2><p class="small">${Object.keys(A).length} of ${ACH.length} · these carry over between careers</p><div class="book">${ACH.map(a => `<div class="${A[a[0]] ? 'got' : ''}"><b>${A[a[0]] ? '🏅 ' : ''}${a[1]}</b><span>${a[2]}</span></div>`).join('')}</div><div class="btns"><button data-a="${achFrom === 'c' ? 'c:hub' : 'title'}" class="primary">Back</button></div>`); }
  function toSettings() {
    const row = (id,name,value,detail = '') => `<button data-a="${id}">${name}<span class="setting-value">${value}</span>${detail ? '<small>'+detail+'</small>' : ''}</button>`;
    show(`<div class="menu-settings"><h2>Settings</h2><h3 class="menu-section">Presentation</h3><div class="btns">
    ${row('snd','Sound effects',save.snd === false ? 'Off' : 'On')}${row('mus','Music',save.mus === false ? 'Off' : 'On')}
    ${row('effects','Impact effects',({reduced:'Reduced',full:'Full'})[save.effects] || 'Device setting','Camera shake, flashes and impact particles')}
    ${row('menutext','Menu reading size',save.largeMenu ? 'Larger' : 'Standard','Menu descriptions and help text')}
    ${row('rit2','Pre-bout ritual',save.ritual ? 'On' : 'Off','Leg stomps, salt and the clap')}</div>
    <h3 class="menu-section">Wrestling</h3><div class="btns">${row('pref2','Favourite grip',prefTxt(save.pref))}
    ${row('lefty','Controls',save.lefty ? 'Left-handed' : 'Right-handed',save.lefty ? 'Stick on the right' : 'Stick on the left')}
    ${row('diff','Difficulty',['Gentle','Normal','Hard'][save.diff == null ? 1 : save.diff])}<button data-a="lesson">Play the first lesson</button></div>
    <h3 class="menu-section">Device and save</h3><div class="btns"><button data-a="bk">Back up your save</button><button data-a="rs">Restore from a backup</button>
    ${canFull ? '<button data-a="full">Full screen</button>' : ''}<button data-a="title" class="primary">Back</button></div></div>`);
  }
  function toHelp() {
    show(`<h2>How to play</h2><div class="help">
    <p><b>You lose</b> if you step out, or anything but your feet touches the clay.</p>
    <p><b>Read, set up, finish</b><br>Heavy moves load before they land. A <b style="color:#e0453a">red ▶</b> over a wrestler is a drive (shove, lift, trip): answer with a pull, a throw or a sidestep and you use his weight against him. A <b style="color:#5a78f0">blue ↺</b> is a throw or pull: let go of the stick and sink, and it fails and leaves him open. Guess wrong and he overpowers you.<br>Naked throws are slow. Set him up first and they come out fast and strong: tug his belt to bring him forward, then throw or pull. Stand him up with a throat push or a hard thrust, then shove, lift or trip. Turn him with a swat or a belt step, then anything.<br><b>Quick power.</b> The first beat of a drive is explosive: press PUSH into him and you surge for under half a second, harder if you are the lighter man. It commits your weight, so a pull catches it. Let go for a moment and the next surge is ready.<br><b>Winning positions.</b> Three positions are close to winning on their own. Behind him: he cannot push and your drive is half again as strong; he must turn or step out of it. Both hands inside: your belt drive is stronger and he cannot reach your belt; his answer is to clamp your arms with PUSH or switch a grip. A lost charge: you are rocked back at once and must step sideways.<br><b>Easy and hard techniques.</b> Thrusts, shoves, pushes and belt drives work on their own, and have many answers. Belt throws and pull-downs work raw but are better set up. Trips, lifts, twists and leg throws are hard: thrown without a set-up they do half as much and leave you open. Off a set-up they finish the bout unless he makes the one timed answer below.<br><b>Every set-up has an answer.</b> When you are set up, a yellow mark shows under you for under a second. ▼ you were dragged forward: pull the stick back. ◀▶ you were rocked onto your heels: step sideways. ▲ you were turned: push the stick straight at him. Answer in time and the set-up is gone; answer fast and you get the instant reply. Miss it and his finish lands at full power. The same mark under him means he is set up: finish now.<br><b>Chains and momentum.</b> Every heavy move that lands sets up the next: a pull drags him forward for a throw, a throw turns him for anything, a shove rocks him back for a trip or lift. Follow up inside a second and it comes out fast, up to four links. He breaks the chain by answering. Keep him moving backward and your drive builds to OVERPOWER, but a pull then catches you harder. Sink just before his throw lands for a PERFECT READ; sit braced too long and a drive breaks you.<br><b>Frame data</b> (frames at 60 per second for an average-weight wrestler; lighter is up to 22% faster, heavier up to 30% slower; a full charge adds 7f).${(() => { const F = v => Math.round(v * 60), W_ = WIND, rows = [['Thrust', 0, 'Many'], ['Throat push', F(W_.nodowa), 'Get under it'], ['Shove', F(W_.shove), 'Pull, sink early, jab'], ['Pull-down', F(W_.slap), 'Sit back'], ['Belt throw', F(W_.side), 'Sink, ride, counter throw'], ['Pulling throw', F(W_.down), 'Sit back fast, ride'], ['Twist', F(W_.up), 'Sink'], ['Leg throw', F(W_.fwd), 'Step sideways'], ['Lift', F(W_.lift), 'Sink'], ['Trip', F(W_.trip), 'Step sideways']]; return '<table class="fd"><tr><th>Move</th><th>Start-up</th><th>Set up</th><th>Answers</th></tr>' + rows.map(r => `<tr><td>${r[0]}</td><td>${r[1]}f</td><td>${r[1] ? Math.round(r[1] * TUNE.kzFast) + 'f' : '–'}</td><td>${r[2]}</td></tr>`).join('') + '</table>'; })()}A read throw or pull leaves the attacker open for about 48f, a raw hard technique for 30f. A reply to a landed move comes out in about 5f. Inputs buffer for 17f, so you can enter the next move before the last one finishes. A named follow-up cancels the recovery of the move before it.<br><b>Fighting spirit.</b> The gold bar under your stamina fills when you land set-ups, catch him, answer, or read his moves. When it is full your next heavy move cannot be read down, ridden or called NO SET-UP, and it hits 20% harder. He can still avoid it or stop it with a jab, so pick your moment.<br><b>The grip.</b> A belt grip stays on through your own shoves, pulls and throws. It ends only three ways: he overloads it (thrusts in rhythm, an arm pin, an arm bar), you are dragged too far apart, or you throw with that hand and fail (read, denied, no set-up, or he did not even step). A held belt also pulls the two of you back together, so a gripped man cannot simply be shoved away.<br><b>Sitting back.</b> Your weight follows the stick. Letting go eases it back slowly; hauling the stick straight back sits you down about three times as fast. From a full drive, that is the only way to get under a pull or throw in time.<br><b>Named combos.</b> Some two-move routes have names and a little extra bite. From a throw: into a pulling throw, or into a leg pick (the one way to trip without a belly bump). From a swat or wheel step: turn him and send him out. From a throat push or thrust: slap him down as he comes back at you. From a shove: push then pull. From a stripped grip: shove or throw. From a belly bump: lift, trip or leg throw. The name shows when you land one.<br><b>Riding a throw.</b> The blue mark over a man loading a belt throw is an arrow: it points where he will throw you. Step the stick that way as it lands and you ride it out at about half strength. Push against it and it bites harder. Sinking still denies it outright but must be timed; riding is the safer answer and leaves you moving.<br><b>The straw.</b> A man braced on the edge shrugs off single thrusts. Finish him with a two-handed shove, a belt drive, or by turning him.<br><b>Answer and feint.</b> When a heavy move lands on you and you are still up, you have half a second to answer: drive him out after a pull, or pull or throw after a drive. The answer comes out instantly. To feint, start a heavy move and pull the stick straight back: you take it back, and whatever he did in response is yours to punish.<br>Thrusts have a rhythm. Mashing PUSH makes each one weaker and burns stamina; a set thrust every half second hits hardest.</p>
    <p><b>Left thumb: feet, hips, weight</b><br>Hold and tilt to move. Light tilt keeps your hips low and balanced. Full tilt drives harder but raises your hips and throws your weight forward. Let go or pull back to brace.<br>A quick swipe is a big step: sideways to wheel around him, back to hop away, forward to lunge. Locked on the belt, a side step turns him and a back step drags him forward.</p>
    <p><b>Every button works the same way</b><br>Tap is the quick, safe version. Hold is the sustained version, and it also charges the next swipe. Swipe sideways <i>toward him</i> to commit forward, sideways <i>away</i> to pull, <i>up</i> to go high, <i>down</i> to put him down. Hold any button and a guide shows exactly what each will do right now.</p>
    <p><b>PUSH</b> tap thrust · hold steady push · toward: shove · away: pull him down · up: throat push · down: swat aside or catch his arm.</p>
    <p><b>L HAND / R HAND, free</b> tap grab the belt (stays on) · hold pin his arm, then grab · toward: shoot for the inside · away: pull his arm · up: head twist · down: arm throw.</p>
    <p><b>L HAND / R HAND, on the belt</b> tap tug him forward, or switch an outside grip inside · hold draw him in · away: pull him · down: throw · up: lift or twist · toward: leg throw. Hold first, then swipe, for the heavy version: hip throw, inner thigh throw, force down.</p>
    <p><b>TRIP</b> tap hook or sweep · hold to charge · swipe to pick the trip. Trips are slow and only bite when he is already off balance: stood up, mid-step, leaning, or just after a throw he survived. Miss one and you are wide open.</p>
    <p><b>Risk</b> Heavy moves wind up, and a ring closes in at your feet. A thrust lands during the wind-up and you are stuffed. A heavy move that does not even make him step leaves you OPEN for a moment, and everything hits harder on an open man.</p>
    <p><b>Read him</b> His status shows under his name: reaching, pushing, leaning in, braced, THROW coming. A red ! and a closing red ring mean a heavy move is on the way: jab him or brace. Gold arms and an I mark an inside grip, blue and an O an outside grip. ▼ low marks the lower hips. A long red arrow at his feet means pull now.</p>
    <p><b>Everything has a counter</b><br><i>He thrusts.</i> Sidestep and he stumbles past. Pull him down when he leans. Swat the arm or catch it. Best of all, get his belt: a thruster held by the belt is half as strong.<br><i>He reaches for your belt.</i> Thrust and the hand is knocked away. Hold a HAND to pin that arm against you (ottsuke). A steady push under his arms keeps him off too.<br><i>He has one grip.</i> Thrusts and a shove cut it. A quick side or back step wrenches at it. Catch the arm that is inside for the armlock throw.<br><i>He has both hands inside (moro-zashi).</i> You cannot reach his belt over the top. Hold PUSH to clamp his arms and squeeze the grip apart, or tap your outside hand to switch it inside. Switching takes the hand off the belt for a moment, so do it when he is not driving.<br><i>He pulls or sidesteps.</i> Do not over-lean, and a grip on his belt keeps you with him. A pull on a man who is not leaning leaves the puller stood up and OPEN.<br><i>He drives you to the edge.</i> Sink your hips and brace on the bales, then throw or twist as he pushes.<br><i>A throw is coming.</i> Sink and brace, jab him out of the wind-up, or throw at the same instant. Trips only bite on a man already off balance.<br>Big men hit harder but tire and turn slower. Small men recover and turn faster.</p>
    <p><b>Force outs</b> Both hands on and drive. Tap BUMP to surge. One hand on plus hold PUSH is the upper-arm force out. Hold PUSH with both on to crush him at the edge.</p>
    <p><b>Rare finishes</b> All 82 official techniques are in. Stay low under a man leaning over you and swipe a hand away for a backward body drop. Press TRIP the instant he throws for a toe-pick counter. Throw the instant he throws to turn it on him.</p>
    <p><b>The charge</b><br>You start a full stride apart, so the charge has a real run-up and the collision carries weight: win it and you keep the momentum. Before you release, drag the RIGHT thumb to choose your hands: up for a face slap (stuns and turns him, but your arm is high and it misses a low charge), sideways for a two-handed thrust (hits hardest and stands him up, but no belt for a moment and a low or grabbing man gets under it), down to go straight for the belt (weaker hit, hands already reaching). No drag is chest to chest.<br>Hold both thumbs down. When all four fists are down, release. Too early is a false start. Before you release, drag the left thumb: toward him to charge all-out, away for a forearm charge that stands him up, up or down to sidestep. All-out drives through a forearm. A sidestep beats all-out. A plain charge catches a sidestep. Bring more weight and lower hips through the first hit and you win the charge: he is knocked upright and his hands are slow.</p>
    <p><b>Your save</b><br>Your career is stored on this device and backed up to a second slot every minute. To move it to another phone or keep a copy: <button data-a="backup">Copy my save</button></p><p><input id="rsv" placeholder="Paste a save here" style="width:100%"> <button data-a="restore">Restore from pasted save</button></p><p><button data-a="autorestore">Restore the automatic backup</button></p>
    <p><b>Combos</b><br><b>One-two.</b> Two thrusts in a steady rhythm (not mashed) always rock him back and open a follow-up. <b>Thrust, thrust, pull, throw</b> is the full line: one-two, slap him down as he rocks back, then throw as he stumbles in; the finish hits a fifth harder. <b>Two-part throw.</b> After a belt throw lands and he is still up, swipe the same hand a different way within about half a second: the second swipe comes out instantly and a fifth stronger. Throw then drag down, drag down then twist, and so on. If he reads the first throw you lose the grip and there is no second part.</p>
    <p><b>Reach</b><br>Hands only land inside arm's length. Swing at air and you lean out, open, for a moment: a thrust that catches a man who just missed is a <b>whiff punish</b>, hits a third harder and rocks him back. So step back out of his range, let him swing, and step in. A thrust that lands at full extension also hits harder than one smothered against his chest. Weaker opponents swing early; good ones wait.</p>
    <p><b>Last stand at the straw</b><br>With your heels on the bales you have three ways out. <b>Dig in</b>: sink and hold, and while he drives into you your spirit bar fills. <b>Circle</b>: step sideways along the rim and a man driving without a belt grip runs past you, open and falling forward, ready for a pull-down. <b>Pivot</b>: with a belt grip, throw as he drives and his own push goes into it. Miss the pivot and you are out.</p>
    <p><b>Moves by grip</b><br>Hold any button to see what each swipe does right now; the list changes with your hands.
    <br><b>No grip:</b> thrust, shove, throat push, swat, pull-down, arm pull, arm throw, head twist, foot sweeps, shoot inside.
    <br><b>One hand outside:</b> overarm throw, pulling overarm throw, twist, leg sweep throw, switch inside.
    <br><b>One hand inside:</b> underarm throw, pulling underarm throw, twist, leg hook throw, tug.
    <br><b>Both hands:</b> belly bump, crush, lift, force down, leg hooks.
    <br><b>He has both inside:</b> arm bar, neck throw, neck twist.
    <br><b>Back on the straw with a grip:</b> last-stand pivot.</p>
    <p><b>Slip a shove.</b> With both belts free, take a big step sideways just before a two-handed shove lands. His weight carries forward, giving you a brief chance to slap him down. A belt grip or a well-set-up shove beats the sidestep.</p>
    <p><b>He learns</b> Keep doing the same thing and a good opponent starts answering it: catching your thrusting arm, refusing to lean when you pull, sitting down on your throws. Mix it up.</p>
    <p class="small">Computer, like a shooter: left hand on the keyboard, right hand on the mouse. WASD move (Z light step, Shift big step) · Space push · F trip · Q / E or left click / right click for the left and right hand · R let go. Hold W A S D with a button for the heavy move in that direction, or hold a button and drag the mouse to charge and swipe it. Space for fists and ritual (a click works too) · at GO hold D to charge all-out, W slap, S grab, F thrust · Esc pauses.</p><p class="small">Xbox controller: left stick moves (LT light step, RT big step) · A push · X / B hands · Y trip · aim the right stick and press a button for its heavy move · hold a button, then flick the right stick, to charge it · LB or RB let go · A for fists and ritual · Start pauses · D-pad and A choose in menus, B goes back.</p></div>
    <div class="btns"><button data-a="title" class="primary">Back</button></div>`);
  }
  function toBook() {
    show(`<h2>Technique book</h2><p class="small">Win with a technique to stamp it. ${bookN()} of ${KN} in this build.</p><div class="book">${Object.keys(KIM).map(k => `<div class="${save.book[k] ? 'got' : ''}"><b>${save.book[k] ? k : '???'}</b><span>${save.book[k] ? KIM[k][0] + ' · ' + KIM[k][1] : ''}</span></div>`).join('')}</div><div class="btns"><button data-a="title" class="primary">Back</button></div>`);
  }
  const prefTxt = p => p === 'r' ? 'Right hand inside (migi-yotsu)' : 'Left hand inside (hidari-yotsu)';
  function toCard() {
    phase = 'card'; if (mode === 'basho') foeIdx = save.day - 1; const f = foe(foeIdx, fseed());
    show(`<p class="eyebrow">${mode === 'basho' ? `Day ${save.day} of 15 · You ${save.w}–${save.l}` : mode === 'practice' ? 'Practice' : 'Quick bout'}</p>
    ${matchBill({ name: lookCfg().name, mass: PLAYER.mass }, f, { you: 1 })}
    <p class="small">${SCOUT[f.arche] || ''}</p><div class="btns"><button data-a="go" class="primary">Step onto the ring</button></div><details class="bout-detail"><summary>Scouting &amp; bout options</summary>${f.arche === 'dummy' ? '' : `<p class="small"><b>${TEMPER[temperOf(f)][0]}.</b> ${TEMPER[temperOf(f)][1]}</p>`}
    <p class="small">${STYLE[f.arche]}${f.arche === 'pusher' ? '' : ' · favors ' + (f.pref === 'r' ? 'right' : 'left') + ' hand inside'}</p>
    <div class="btns"><button data-a="pref">Your grip: ${prefTxt(save.pref)}</button>${mode === 'practice' ? `<button data-a="dummy">Partner: ${(DUMMY.find(d => d[0] === (save.dummy || 'stand')) || DUMMY[0])[1]}</button>` : ''}<button data-a="rit">Ritual: ${save.ritual ? 'on' : 'off'}</button></div></details><div class="btns"><button data-a="title">Back</button></div>`);
  }
  function toSummary() {
    const kk = save.w >= 8;
    show(`<p class="eyebrow">Tournament over</p><h1>${save.w}–${save.l}</h1><p class="lede">${save.w >= 13 ? 'Champion. The cup is yours.' : kk ? 'A winning record. You move up.' : 'A losing record. Back to the practice ring.'}</p><div class="btns"><button data-a="new" class="primary">New tournament</button><button data-a="title">Title</button></div>`);
  }
  const restoreSkip = () => { skipBtn.hidden = !(phase === 'ritual' || (mode === 'practice' && g) || (cb && cb.o.drill && g && phase !== 'result')); };
  pauseBtn.addEventListener('click', () => { if (!g || paused) return; paused = true; ptr.clear(); if (g && P) { P.sx = P.sy = 0; P.pushing = false; } const real = mode === 'basho' || (mode === 'career' && !(cb && cb.o.spar));
    panel.innerHTML = `<h2>Paused</h2><div class="btns"><button data-a="resume" class="primary">Resume</button><button data-a="snd2">Sound: ${save.snd === false ? 'off' : 'on'}</button><button data-a="quitbout">${real ? 'Forfeit this bout<small>It counts as a loss.</small>' : 'Leave'}</button></div>`; panel.hidden = false; skipBtn.hidden = true; });
  function quitBout() {
    paused = false; ptr.clear(); skipBtn.hidden = true;
    if (mode === 'career') { phase = 'result'; career.result(false, null, cb && cb.used); return; }
    if (mode === 'basho') { save.l++; save.day++; store(); g = null; if (save.day > 15) toSummary(); else toCard(); return; }
    toTitle();
  }
  skipBtn.addEventListener('click', () => { if (net.role) { netLeave(); g = null; skipBtn.hidden = true; mode = 'quick'; toTitle(); return; } if (phase === 'ritual') endRitual(0.5); else if (mode === 'practice') { skipBtn.hidden = true; lesson = null; toTitle(); } else if (cb && cb.o.drill) { skipBtn.hidden = true; phase = 'result'; ptr.clear(); career.result(false, null, cb.used); } });

  /* bout flow */
  function startBout(rematch) {
    clipStop(); clipReset(); clipBtn.hidden = true; hide(); if (mode !== 'career') cb = null; phase = 'walk'; vsLayout = mode === 'versus'; resize(); let f = mode === 'practice' ? (lesson && LESSON[lesson.i].foe ? LESSON[lesson.i].foe : { name: 'Keiko-kun', arche: 'dummy', mass: 130, skill: 0.2, str: 0.8, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' }) : cb ? cb.e : foe(foeIdx, fseed());
    if (mode === 'online' && net.gcfg) f = Object.assign({}, net.gcfg);
    if (mode === 'versus') f = Object.assign({}, f, { name: 'Player 2', arche: 'human', skill: 1, str: 1, mass: 135, color: f.color === lookCfg().color ? '#2f6fb0' : f.color });
    if (mode !== 'practice' && mode !== 'versus' && mode !== 'online' && !(cb && cb.o.spar) && save.diff != null && save.diff !== 1) f = Object.assign({}, f, save.diff === 0 ? { skill: (f.skill || 0.5) * 0.72, str: (f.str || 1) * 0.92 } : { skill: Math.min(0.99, (f.skill || 0.5) + 0.14), str: (f.str || 1) * 1.06 });
    rec = []; rp = null; const comp = rematch && mode !== 'online' && P ? P.comp : 0.5;
    g = newGame(cb && !cb.o.term ? cb.p : Object.assign({}, PLAYER, lookCfg(), { pref: save.pref }), f); P = g.a; E = g.b; prints.length = 0; P.comp = comp; E.comp = 0.5; if (P.stMax) P.st = P.stMax; fx = []; dec = null; ptr.clear(); slowT = 0;
    P.x = -1.5; E.x = 1.5; skipBtn.hidden = true; hitStop = 0;
    for (const w of [P, E]) { w.wide = clamp(1 + (w.mass - 135) / 420, 0.9, 1.14) * (w.wideK || 1); if (!w.shp) w.shp = w === E ? shapeOf(w.arche, ((w.name || 'x').length * 0.173 + (w.mass % 17) / 17) % 1) : { belly: 1, chest: 1, leg: 1, tall: 1 }; if (w.sek == null) w.sek = mode !== 'career'; if (w === P) { const L = look(); w.eyes = L.eyes; w.blush = L.blush; if (L.brows) w.shp = Object.assign({}, w.shp, { brow: L.brows === 3 ? 2 : 1 }); } w.skinD = shade(w.skin, -0.16); w.skinL = shade(w.skin, 0.25); w.colD = shade(w.color, -0.3); w.colL = shade(w.color, 0.22); }
    if (mode === 'practice') { skipBtn.textContent = 'Exit practice'; skipBtn.hidden = false; }
    if (cb) { cb.used = 0; cb.evidence = new Set(); if (!cb.o.term && cb.o.drill !== '_') g.drillId = cb.o.drill; if (cb.o.drill) { skipBtn.textContent = 'End drill'; skipBtn.hidden = false; } }
    GY.x = 0; GY.y = -1.5;
    { const sp2 = mode === 'practice' || (cb && cb.o.spar); VEN = sp2 ? -1 : cb && cb.o.basho != null ? cb.o.basho : mode === 'basho' ? (save.bv || 0) % 6 : Math.floor(Math.random() * 6); BOUT = sp2 ? { div: 0, n: 9, kensho: 0 } : cb ? { div: cb.o.div != null ? cb.o.div : 6, n: cb.o.n != null ? cb.o.n : 1, kensho: cb.o.kensho || 0, boss: !!f.boss } : mode === 'basho' ? { div: 6, n: foeIdx >= 11 ? -2 : 1, kensho: 2 + Math.floor(foeIdx / 2) + (foeIdx >= 12 ? 6 : 0) } : { div: 6, n: 1, kensho: Math.floor(Math.random() * 5) }; gyRobe = ['#3c5a8c', '#6b2a2a', '#2f5a45', '#5a4a7a', '#8a6a2a', '#2a4a6a', '#7a3a5a'][Math.floor(Math.random() * 7)]; }
    const goRit = () => {
    if (save.ritual && !rematch && mode !== 'practice' && mode !== 'versus' && mode !== 'online' && !(cb && cb.o.spar)) { phase = 'ritual'; rit = { i: 0, steps: ['shiko', 'shiko', 'salt', 'clap'], q: [], v: 0, hold: false, wait: 0, downs: [] }; skipBtn.textContent = 'Skip ritual'; skipBtn.hidden = false; say(f.name, 'approaches the ring', 1.6); sfx.clack(); }
    else { phase = 'walk'; walkT = 0; }
    if (!rematch && !tipsOn()) { sfx.kiRoll(); later(sfx.call, 500); } };
    if (mode === 'online') { rpBtn.hidden = true; net.bid++; net.hostReady = false; net.guestReady = false; net.evBuf = []; skipBtn.textContent = 'Leave match'; skipBtn.hidden = false; goRit(); } else if (!rematch && mode !== 'practice' && !(cb && cb.o.drill)) { phase = 'intro'; intro = { t: 0, go: BOUT.kensho > 0 ? () => { phase = 'kensho'; ken = { t: 0, n: BOUT.kensho, go: goRit, col: Array.from({ length: BOUT.kensho }, () => [['#c0392b', '#fbf6ea'], ['#2f6fb0', '#fbf6ea'], ['#1f5a3a', '#e8b93a'], ['#f08a24', '#fbf6ea'], ['#6b3fa0', '#fbf6ea'], ['#fbf6ea', '#c0392b'], ['#26262b', '#e8b93a']][Math.floor(Math.random() * 7)]) }; sfx.clack(); } : goRit, big: !!(f.rival || f.boss), cer: (mode === 'basho' || (cb && cb.p.sek && !cb.o.spar)) ? 2.0 : 0 }; if (intro.cer) { sfx.kiRoll(); later(sfx.call, 300); { const en = f.name, pn = P.name; later(() => { if (phase === 'intro') say('Hiigaashii…', pn + ' · from the East', 1.25); }, 350); later(() => { if (phase === 'intro') { say('Niishii…', en + ' · from the West', 1.25); sfx.call2(); } }, 1800); } } if (intro.big) jingle.sting(); else sfx.taiko(0.8); } else goRit();
  }
  function endRitual(q) { P.comp = q; skipBtn.hidden = true; rit = null; phase = 'walk'; walkT = 0; say('Composure ' + Math.round(q * 100) + '%', '', 1.1); }
  function ritDone(q) { rit.q.push(q); rit.wait = 0.7; rit.i++; rit.v = 0; rit.hold = false; }
  function stomp(w) { w.leg = 0; puff(w.x, w.y + w.legSide * 0.2, 10); shake = 8; if (SMP.stomp) playS('stomp', 0.9); else sfx.thud(1); buzz(40); w.legSide = -w.legSide; ring(w.x, w.y); }
  function salt(w, q) { w.saltT = 0.4; if (SMP.salt) playS('salt', 0.8); else sfx.swish(); const n = 25 + Math.floor(80 * q), s = w.side; for (let i = 0; i < n; i++) fx.push({ k: 'salt', x: w.x + s * 0.3, y: w.y + (Math.random() - 0.5) * 0.2, z: 1.0, vy: (Math.random() - 0.5) * 1.6, vx: s * (0.8 + Math.random() * 1.6 * (0.5 + q)), vz: 1.5 + Math.random() * 2.5 * (0.4 + q), life: 9 }); }
  function ritTick(dt) {
    if (rit.wait > 0) { rit.wait -= dt; if (rit.wait <= 0 && rit.i >= rit.steps.length) endRitual(rit.q.reduce((a, b) => a + b, 0) / rit.q.length); return; }
    const st = rit.steps[rit.i];
    if (st === 'shiko' && rit.hold) { rit.v += dt / 0.9; P.leg = Math.min(1, rit.v); E.leg = P.leg; if (rit.v > 1.4) ritUp(); }
    if (st === 'clap' && rit.downs.length === 1 && time - rit.downs[0].t > 0.25) clapDone(0.6);
  }
  function ritDown(p) {
    if (!rit || rit.wait > 0) return; const st = rit.steps[rit.i];
    if (st === 'shiko') { rit.hold = true; rit.v = 0; }
    else if (st === 'clap') { rit.downs.push({ t: time, id: p.id }); if (rit.downs.length >= 2) clapDone(clamp(1.15 - (rit.downs[1].t - rit.downs[0].t) * 3, 0.6, 1)); }
  }
  function clapDone(q) { rit.downs = []; sfx.clack(); sfx.slap(); for (let i = 0; i < 10; i++) fx.push({ k: 'star', x: P.x, y: P.y - 0.2, z: 1.1, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 2, vz: 1 + Math.random() * 2, life: 0.6 }); P.armT = E.armT = 0.18; P.armBoth = E.armBoth = true; ritDone(q); }
  function ritUp(p) {
    if (!rit || rit.wait > 0) return; const st = rit.steps[rit.i];
    if (st === 'shiko' && rit.hold) { const v = rit.v, q = v < 0.8 ? v : v <= 1.08 ? 1 : 0.55; stomp(P); stomp(E); say(q >= 1 ? 'Yoisho!' : q > 0.6 ? 'Good' : 'Wobbly', '', 0.6); ritDone(q); }
    else if (st === 'salt' && p) { const dy = p.y0 - p.y, d = Math.max(0.03, time - p.t0); if (dy > 30) { const q = clamp(dy / d / 1300, 0.3, 1); salt(P, q); salt(E, 0.6); say(q > 0.85 ? 'A mighty throw!' : 'Salt thrown', '', 0.7); if (q > 0.85) { sfx.cheer(1); excite = 1; } ritDone(q); } }
  }
  function startShikiri() {
    phase = 'shikiri'; const a1 = 0.5 + Math.random() * 0.5;
    gyoji_('Te wo tsuite!'); if (!tipsOn()) voice([360, 400, 380, 330], 0.7, 0.16); sk = { t: 0, a1, a2: a1 + 0.6 + Math.random() * 1.6, go: null, aiAt: null, had: false, matta: Math.random() < 0.06 ? 0.6 + Math.random() : null, n: sk && sk.keep ? sk.n : 0 };
    for (const w of [P, E]) { w.launched = false; w.vx = w.vy = 0; w.x = -w.side * START_X; w.y = 0; w.lx = w.ly = w.lvx = w.lvy = 0; w.hipBump = 0; }
    g.startT = 0;
  }
  function fists() { const f = fists0(); if (!hostOn() || hd_() < 0.004) return f; const H = net.fh = net.fh || []; if (!H.length || H[H.length - 1].t < time) H.push({ t: time, L: f.L, R: f.R }); const at = time - hd_(); while (H.length > 1 && H[1].t <= at) H.shift(); return H[0].t <= at ? { L: H[0].L, R: H[0].R } : { L: false, R: false }; }
  function fists0() { let L = keys[' '], Rr = keys[' ']; for (const p of ptr.values()) { if (p.role === 'dead') continue; if (p.mouse) L = Rr = true; else if (p.side === 'L') L = true; else Rr = true; } return { L: !!L, R: !!Rr }; }
  function matta(who) { sfx.gasp(); say('Matta!', who === 'you' ? 'False start. Wait for all four fists.' : who === 'p1' ? 'Player 1 jumped early.' : who === 'p2' ? 'Player 2 jumped early.' : 'He jumped early.', 1.5); ptr2.clear(); sfx.clack(); const n = sk.n + 1; sk = { keep: true, n }; phase = 'reset'; walkT = 0; if (who === 'you') P.comp = Math.max(0, P.comp - 0.15); }
  function launchChoice(wrestler) {
    let style = 'straight', s = 1; const lp = lastL;
    if (lp) { let dx = lp.x - lp.x0, dy = lp.y - lp.y0; if (flip) { dx = -dx; dy = -dy; } const f = dx * wrestler.nx + dy * wrestler.ny, l = -wrestler.ny * dx + wrestler.nx * dy; if (Math.abs(l) > 28 && Math.abs(l) > Math.abs(f)) { style = 'henka'; s = l >= 0 ? 1 : -1; } else if (f > 28) style = 'low'; else if (f < -28) style = 'kachi'; }
    if (!flip && (keys['d'] || keys['arrowright'])) style = 'low'; if (style === 'henka' && !useSk('henka')) style = 'straight';
    let hand = null; { const rp_ = lastR; if (rp_ && !flip) { const dx = rp_.x - rp_.x0, dy = rp_.y - rp_.y0; if (Math.abs(dy) > 26 && Math.abs(dy) >= Math.abs(dx)) hand = dy < 0 ? 'slap' : 'grab'; else if (Math.abs(dx) > 26) hand = 'thrust'; } if (keys['w']) hand = 'slap'; else if (keys['s']) hand = 'grab'; else if (keys['f']) hand = 'thrust'; }
    return { style, side: s, hand };
  }
  function tryLaunch(both, key) {
    if (both) sk[key] = true;
    if (!(sk[key] && !both && !P.launched)) return;
    if (sk.go == null) { matta(flip ? 'p2' : mode === 'versus' ? 'p1' : 'you'); return; }
    const r = sk.t - sk.go, mult = clamp(1.25 - 2.2 * r, 0.55, 1.25) + 0.1 * (P.comp || 0.5);
    const { style, side: s, hand } = launchChoice(P);
    launch(g, P, style, mult, s, hand); beginBout();
    if (tipsOn() || mode === 'versus') say((mode === 'versus' ? (flip ? 'P2: ' : 'P1: ') : '') + (r < 0.08 ? 'Perfect charge!' : r < 0.2 ? 'Good charge' : 'Slow start'), [style === 'henka' ? 'Sidestep!' : style === 'low' ? 'All-out' : style === 'kachi' ? 'Forearm charge' : '', style === 'henka' ? '' : hand === 'slap' ? 'Face slap' : hand === 'thrust' ? 'Two-hand thrust' : hand === 'grab' ? 'Belt grab' : ''].filter(Boolean).join(' · '), 0.8);
    for (const p of ptr.values()) p.role = 'dead';
  }
  function shikiriTick(dt) {
    sk.t += dt; const f = fists(), both = f.L && f.R, ai2 = sk.t >= sk.a2, vs = mode === 'versus' || mode === 'online', f2 = mode === 'online' ? remoteFists() : vs ? withP2(fists) : null, both2 = vs ? f2.L && f2.R : false;
    if (!vs && sk.go == null && sk.matta != null && sk.t > sk.matta && !both && E.arche !== 'dummy') { matta('him'); return; }
    if (sk.go == null && both && (vs ? both2 && sk.t > 0.4 : ai2)) { sk.go = sk.t; sk.aiAt = sk.go + lerp(0.30, 0.10, E.skill) + Math.random() * 0.08; sfx.clack(); }
    tryLaunch(both, 'had'); if (!sk) return;
    if (vs) { withP2(() => tryLaunch(both2, 'had2')); if (!sk) return; }
    else if (sk.go != null && !E.launched && sk.t >= sk.aiAt) { aiLaunch(g, E); beginBout(); }
    for (const [W2, pm] of vs ? [[P, ptr], [E, ptr2]] : [[P, ptr]]) if (sk.go != null && !W2.launched && sk.t > sk.go + 0.8) { W2.launched = true; W2.hipBump = 0.3; if (!g.startT) g.startT = g.t; beginBout(); for (const p of pm.values()) p.role = 'dead'; }
    if (P.launched && E.launched) sk = null;
  }
  function beginBout() { if (phase !== 'bout') { phase = 'bout'; gyoji_('Nokotta!'); sfx.shout(); sfx.cheer(0.6); excite = 0.7; } }
  function finish() {
    const d = decide(g); dec = { d, t: 0, shown: false }; phase = 'decision'; ptr.clear(); ptr2.clear(); E.pushing = false; P.sx = P.sy = 0; P.pushing = false; release(P, 'l'); release(P, 'r');
    if (d.mono) say('Mono-ii!', 'The judges are conferring…', 1.7); else announce();
  }
  function announce() {
    const d = dec.d; dec.shown = true;
    if (d.rematch) { say('Torinaoshi', 'Too close to call. Rematch!', 1.8); return; }
    if (mode === 'online') {
      const boutId = gx() ? net.gbid : net.bid;
      if (net.announcedBout === boutId) return;
      net.announcedBout = boutId;
    }
    if (!gx()) for (const w of [P, E]) { release(w, 'l'); release(w, 'r'); }
    try { coachNote = gx() ? null : coachBuild(d.W === P, d.kim); } catch (er) { coachNote = null; }
    const win = d.W === (gx() ? E : P);
    if (mode === 'online') {
      if (net.role === 'host') net.score[d.W === P ? 0 : 1]++;
      if (!net.ranked && matchFinished()) {
        const name = (gx() ? P : E).name, records = save.h2hSeries = save.h2hSeries || {};
        const record = Object.hasOwn(records, name) ? records[name] : [0, 0];
        record[win ? 0 : 1]++;
        Object.defineProperty(records, name, { value: record, enumerable: true, configurable: true, writable: true });
        store();
      }
    }
    d.W.happy = 1; d.W.happyT = time; say(cap(d.kim) + '!', KIM[d.kim][1] + ' · ' + d.W.name + ' wins', 2.4, KIM[d.kim][0]);
    gyoji_('Shobu-ari!'); gySay.until = time + 1.6; voice([420, 500, 520, 470, 380], 0.9, 0.22);
    if (win) jingle.win(); else jingle.lose();
    sfx.cheer(win ? 1.4 : 0.8); sfx.taikoRoll(); sfx.applause(win ? 3 : 1.8); sfx.shout2(); excite = 1; buzz(win ? [30, 40, 30] : 60);
    if (VEN >= 0 && ((win && ((mode === 'basho' && foeIdx >= 11) || E.boss || BOUT.kensho >= 8 || (BOUT.div >= 5 && (E.skill || 0) >= 0.9))) || (!win && BOUT.div >= 6 && BOUT.n <= 0 && (E.skill || 1) < 0.85))) for (let i = 0; i < 26; i++) fx.push({ k: 'cush', x: (Math.random() - 0.5) * 7, y: -3 + Math.random() * 1.5, z: 0.5 + Math.random(), vx: (Math.random() - 0.5) * 2, vy: 1.5 + Math.random() * 2.5, vz: 4 + Math.random() * 3, life: 3, c: ['#6a3fa5', '#b23a2e', '#c9a227'][i % 3] });
    if (win) for (let i = 0; i < 40; i++) fx.push({ k: 'conf', x: (Math.random() - 0.5) * 4, y: (Math.random() - 0.5) * 3, z: 2.5 + Math.random() * 1.5, vx: (Math.random() - 0.5), vy: (Math.random() - 0.5), vz: 0, life: 2.4, c: ['#f08a24', '#e8b93a', '#fff', '#d9486e', '#3d8f6b'][i % 5], slowfall: 1 });
  }
  function result() {
    const d = dec.d, win = d.W === P;
    if (mode === 'online' && net.role === 'host') { phase = 'result'; onlineResult(d); later(replayBtn, 30); return; }
    if (mode === 'versus') { phase = 'result'; save.vs = save.vs || [0, 0]; save.vs[win ? 0 : 1]++; store(); show(`<p class="eyebrow">Two players · ${save.vs[0]}–${save.vs[1]}</p><h1 class="${win ? 'win' : 'loss'}">${win ? 'Player 1' : 'Player 2'} wins</h1><p class="kim"><i>${KIM[d.kim][0]}</i><b>${d.kim}</b><span>${KIM[d.kim][1]}</span></p><div class="btns"><button data-a="vsagain" class="primary">Rematch</button><button data-a="title">Done</button></div>`); later(replayBtn, 30); return; }
    if (mode === 'practice') { if (lesson && LESSON[lesson.i] && LESSON[lesson.i].out) { if (win && d.L.loseHow === 'out') { lessonNext(); return; } say('Try again', 'Drive him OUT of the ring', 1.2); } if (lesson && !LESSON[lesson.i]) return; sk = null; startBout(true); return; }
    if (win) save.book[d.kim] = 1;
    if (mode === 'career') { store(); phase = 'result'; skipBtn.hidden = true; career.result(win, d.kim, cb && cb.used, cb && Array.from(cb.evidence || [])); replayBtn(); return; }
    if (mode === 'basho') { if (win) save.w++; else save.l++; save.day++; }
    store(); phase = 'result'; later(replayBtn, 30);
    show(`<p class="eyebrow">${mode === 'basho' ? `Day ${save.day - 1} of 15` : mode === 'practice' ? 'Practice' : 'Quick bout'}</p><h1 class="${win ? 'win' : 'loss'}">${win ? 'Win' : 'Loss'}</h1>
    <p class="kim"><i>${KIM[d.kim][0]}</i><b>${d.kim}</b><span>${KIM[d.kim][1]}</span></p><p class="lede">${d.W.name} defeats ${d.L.name}${mode === 'basho' ? ` · You are ${save.w}–${save.l}` : ''}</p>
    <div class="btns"><button data-a="next" class="primary">${mode === 'basho' ? (save.day > 15 ? 'Final standings' : 'Next day') : 'Done'}</button></div>`);
  }

  /* input: every button reads tap, hold, and a swipe toward him, away from him, up or down */
  let ptr = new Map(), ptr2 = new Map(), flip = false, queued2 = null, fwSign2 = -1, lastL2 = null; const keys = {}; let lastL = null, lastR = null, lastStick = -9, guide = null;
  // player two: swap who is 'P' while handling their touches, so every control works the same for both
  function withP2(fn) { const a = P, b = E, pa = ptr, qa = queued, fa = fwSign, la = lastL; P = b; E = a; ptr = ptr2; queued = queued2; fwSign = fwSign2; lastL = lastL2; flip = true; try { return fn(); } finally { fwSign2 = fwSign; queued2 = queued; lastL2 = lastL; P = a; E = b; ptr = pa; queued = qa; fwSign = fa; lastL = la; flip = false; } }
  const tf = e => ({ pointerId: e.pointerId, clientX: W - e.clientX, clientY: H - e.clientY, pointerType: e.pointerType, preventDefault: () => e.preventDefault() });
  const live = () => phase === 'bout' && g && P.launched && P.state === 'stand';
  const holding = () => P.hl.g || P.hr.g || P.hl.want || P.hr.want;
  function hitBtn(x, y) { let best = null, bd = 1e9; for (const k in BT) { if (k === 'rel' && !holding()) continue; const b = BT[k], d = hyp(x - b.x, y - b.y); if (d < b.r * 1.3 && d < bd) { bd = d; best = k; } } return best; }
  let queued = null; // an action pressed a moment too early still comes out
  function act(fn) { if (!fn()) queued = { fn, until: time + 0.28 }; else queued = null; }
  const send = sp => gx() ? netAct({ a: 'c', sp: { t: sp.t, k: sp.k, dir: sp.dir || null, charge: r3(sp.charge || 0), s: sp.s === -1 ? -1 : 1 } }) : hq(() => act(() => cmd(g, P, E, sp)));
  const doDash = (dx, dy) => gx() ? netAct({ a: 'd', dx: Math.round(dx), dy: Math.round(dy) }) : hq(() => dash(g, P, dx, dy, E));
  let fwSign = 1; // which side of the screen he is on; swipes are read against the screen so they always match the guide
  const fwNow = () => { if (Math.abs(P.nx) > 0.25) fwSign = P.nx > 0 ? 1 : -1; return flip ? -fwSign : fwSign; };
  function sdir(dx, dy) { const fw = fwNow(); return Math.abs(dx) >= Math.abs(dy) ? (dx * fw > 0 ? 'fwd' : 'back') : (dy < 0 ? 'up' : 'down'); }
  const chargeOf = p => clamp((time - p.t0 - 0.25) / 0.55, 0, 1);
  const nearHim = () => P.d < P.rad + E.rad + 0.16;
  // what each gesture on a button does right now; also drawn as the guide while a button is held
  function opts(b) { const o = opts0(b), G = grips(P), k = b === 'hl' ? 'l' : 'r', hd = b === 'hl' || b === 'hr' ? hand(P, k) : null, L = '· locked ·';
    const id = b === 'push' ? { fwd: 'shove', back: 'pull', up: 'nodowa', down: 'swat' } : b === 'trip' ? { tap: 'trip', fwd: 'trip', back: 'trip', up: 'trip', down: 'trip' } : E.lifted > 0 ? {} : hd.g ? { fwd: 'legthrow', back: 'bpull', up: 'lift', down: 'throw' } : { fwd: 'shoot', back: 'arm', up: 'arm', down: 'arm' };
    for (const d in id) if (o[d] && !know(id[d])) o[d] = L; return o; }
  function opts0(b) {
    const G = grips(P);
    if (b === 'push') return { tap: G ? 'Belly bump' : 'Thrust', hold: G ? (ins(E) === 2 && !ins(P) ? 'Arm bar' : G === 1 ? 'Arm shove' : 'Crush') : 'Steady push', fwd: 'Shove', back: E.lifted > 0 ? 'Slam' : 'Pull down', up: 'Throat push', down: 'Swat aside' };
    if (b === 'trip') return G ? { tap: 'Leg hook', hold: 'Charge it', fwd: 'Driving hook', back: 'Pulling trip', up: 'Knee trip', down: 'Knee trip' } : { tap: 'Foot sweep', hold: 'Charge it', fwd: 'Leg grab', back: 'Back sweep', up: 'Leg pick', down: 'Foot sweep' };
    const k = b === 'hl' ? 'l' : 'r', hd = hand(P, k), o2 = hd.pos === 'out';
    if (E.lifted > 0) return { tap: '', hold: '', fwd: 'Lifting throw', back: 'Slam', up: '', down: 'Lifting throw' };
    if (hd.g) return { tap: o2 ? 'Switch inside' : 'Tug', hold: 'Draw in · charge', fwd: o2 ? 'Leg sweep throw' : 'Leg hook throw', back: G === 2 ? 'Pull · force down' : 'Pulling throw', up: G === 2 ? 'Lift' : 'Twist', down: edgeBack(P) && driving(E) ? 'Last-stand pivot' : o2 ? 'Overarm throw' : 'Underarm throw' };
    return { tap: 'Grab belt', hold: 'Pin arm, then grab', fwd: 'Shoot inside', back: nearHim() ? 'Shoulder swing' : 'Arm pull', up: 'Head twist', down: nearHim() ? 'Arm throw' : 'Swat' };
  }
  function swipe(b, dx, dy, c) {
    const d = sdir(dx, dy); if (!know('heavy')) c = 0;
    if (b === 'push' || b === 'pad') { if (!useSk({ fwd: 'shove', back: 'pull', up: 'nodowa', down: 'swat' }[d])) return; if (d === 'fwd') send({ t: 'shove', charge: c }); else if (d === 'back') send({ t: 'slap', charge: c }); else if (d === 'up') send({ t: 'nodowa' }); else send({ t: 'swat', s: (fwNow() * dy) >= 0 ? 1 : -1, charge: c }); return; }
    if (b === 'trip') { if (useSk('trip')) send({ t: 'trip', dir: d, charge: c }); return; }
    const k = b === 'hl' ? 'l' : 'r', hd = hand(P, k);
    if (E.lifted > 0) { send(d === 'back' ? { t: 'slap' } : { t: 'hand', k, dir: 'side' }); return; }
    if (!useSk(hd.g ? { fwd: 'legthrow', back: 'bpull', up: 'lift', down: 'throw' }[d] : d === 'fwd' ? 'shoot' : 'arm')) return;
    if (hd.g) send({ t: 'hand', k, dir: d === 'fwd' ? 'fwd' : d === 'back' ? 'down' : d === 'up' ? 'up' : 'side', charge: c });
    else if (d === 'fwd') send({ t: 'shoot', k });
    else if (d === 'back') { if (nearHim()) send({ t: 'hand', k, dir: 'down', charge: c }); else send({ t: 'swat', s: k === 'r' ? 1 : -1, charge: c }); }
    else send({ t: 'hand', k, dir: d === 'up' ? 'up' : 'side', charge: c });
  }
  function tapBtn(b, c) {
    if (b === 'push' || b === 'pad') { const G = grips(P); if (G === 1) send({ t: 'surge', k: P.hl.g ? 'l' : 'r' }); else send({ t: 'thrust' }); }
    else if (b === 'trip') { if (useSk('trip')) send({ t: 'trip', dir: null, charge: know('heavy') ? c : 0 }); }
    else { const k = b === 'hl' ? 'l' : 'r', hd = hand(P, k); if (hd.g) { if (hd.pos === 'out') { if (gx()) netAct({ a: 't', k }); else hq(() => tapHand(g, P, k)); } else send({ t: 'tug', k }); } }
  }
  function downH(e) {
    audioOn(); try { cv.setPointerCapture(e.pointerId); } catch (err) { }
    const onL = (e.clientX < DEV.cx) !== (lefty && !flip && !vsLayout); // the movement thumb's side: left, or right when left-handed
    const p = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t0: time, side: onL ? 'L' : 'R', mouse: e.pointerType === 'mouse', fired: false, role: 'fist', btn: null };
    ptr.set(p.id, p); if (p.side === 'L' || p.mouse) lastL = p; else lastR = p;
    if (phase === 'replay' && rp) { rp.i = 1e9; p.role = 'dead'; }
    else if (phase === 'kensho' && ken && ken.t > 0.3) { ken.t = 99; p.role = 'dead'; }
    else if (phase === 'intro' && intro && intro.t > 0.4) { intro.t = intro.t < intro.cer ? intro.cer : 99; p.role = 'dead'; }
    else if (phase === 'ritual') ritDown(p);
    else if (live()) {
      const b = hitBtn(p.x, p.y);
      if (b === 'rel') { p.role = 'dead'; if (gx()) netAct({ a: 'r' }); else hq(() => { release(P, 'l'); release(P, 'r'); }); floatTxt(P, 'Let go'); }
      else if (b) { p.role = 'btn'; p.btn = b; guide = b; if (b === 'hl' || b === 'hr') { const hd = hand(P, b === 'hl' ? 'l' : 'r'); if (!hd.g && !hd.want && hd.mk <= 0) { if (gx()) netAct({ a: 'w', k: b === 'hl' ? 'l' : 'r' }); else hq(() => { if (!hd.g && hd.mk <= 0) hd.want = true; }); p.acted = true; } } }
      else if (wide ? (p.x > SCR.x - 8 && p.x < SCR.x + SCR.w + 8) : p.y < STRIP.y) p.role = 'dead'; // the screen and the strip are not controls
      else if (onL) { p.role = 'stick'; p.dbl = time - lastStick < 0.32; lastStick = time; for (const q of ptr.values()) if (q !== p && q.role === 'stick') q.role = 'dead'; }
      else { p.role = 'pad'; p.btn = 'pad'; }
    }
    e.preventDefault();
  }
  function moveH(e) {
    const p = ptr.get(e.pointerId); if (!p) return; p.x = e.clientX; p.y = e.clientY;
    if (!live() || p.fired) return;
    const dx = p.x - p.x0, dy = p.y - p.y0;
    if (p.role === 'stick' && p.dbl && !p.dashed && hyp(dx, dy) > 20) { p.dashed = true; doDash(flip ? -dx : dx, flip ? -dy : dy); }
    if ((p.role === 'btn' || p.role === 'pad') && hyp(dx, dy) > 28) { p.fired = true; swipe(p.btn, dx, dy, chargeOf(p)); }
  }
  function up(e) {
    const p = ptr.get(e.pointerId); if (!p) return; ptr.delete(p.id);
    if (phase === 'ritual') ritUp(p);
    if (!live()) return;
    const dur = time - p.t0, dx = p.x - p.x0, dy = p.y - p.y0;
    if (p.role === 'stick' && !p.dashed && dur < 0.24 && hyp(dx, dy) > 38) { doDash(flip ? -dx : dx, flip ? -dy : dy); return; } // a quick swipe on the left is a big step
    if (p.fired) return;
    if (p.role === 'btn' || p.role === 'pad') {
      if (p.btn === 'push' || p.btn === 'pad') { if (dur < 0.25) tapBtn(p.btn, 0); }
      else if (p.btn === 'trip') tapBtn('trip', chargeOf(p));
      else if (!p.acted && dur < 0.3) tapBtn(p.btn, 0);
    }
  }
  cv.addEventListener('pointerdown', e => { if (gx()) { asGuest(() => downH(e)); return; } if (mode === 'versus' && g && e.clientY < SCR.y) { withP2(() => downH(tf(e))); return; } downH(e); });
  cv.addEventListener('pointermove', e => { if (gx()) { asGuest(() => moveH(e)); return; } if (ptr2.has(e.pointerId)) withP2(() => moveH(tf(e))); else moveH(e); });
  const upR = e => { if (gx()) { asGuest(() => up(e)); return; } if (ptr2.has(e.pointerId)) withP2(() => up(tf(e))); else up(e); };
  cv.addEventListener('pointerup', upR); cv.addEventListener('pointercancel', upR);
  /* Desktop controls, built like a first-person shooter: left hand on the keyboard, right hand on the mouse.
     Left hand: W A S D move, Shift big step, Z light step, Space push, F trip, Q / E left and right hand, R let go.
     Right hand: left click = left hand, right click = right hand, middle click = trip. Hold W A S D with a click (or Space, F, Q, E) for that heavy move at once;
     hold a button and drag the mouse to charge and swipe it. Push fires on press. A direction pressed within a fifth of a second before the button counts. */
  const BK = { ' ': 'push', f: 'trip', q: 'hl', e: 'hr', m0: 'hl', m2: 'hr', m1: 'trip', m3: 'trip', m4: 'push' }, AIM = { w: [0, -40], s: [0, 40], a: [-40, 0], d: [40, 0] };
  let pend = null; // a push pressed a moment ago, held back a few frames in case a direction follows
  const gp = { on: false, sx: 0, sy: 0, ax: 0, ay: 0, lt: false, rt: false, dashed: 0, prev: {}, vk: {}, navT: 0, navD: null };
  function aimNow(e) {
    if (e && e.gp) { const m = hyp(gp.ax, gp.ay); return m > 0.55 ? [gp.ax / m * 40, gp.ay / m * 40] : null; }
    let best = null, bt = -9; for (const k in AIM) if (keys[k] && time - (keys['t_' + k] || -9) <= 0.2 && keys['t_' + k] > bt) { bt = keys['t_' + k]; best = AIM[k]; } return best;
  }
  function chargeSwipe(k, dx, dy) { const b = BK[k]; keys[k + 'f'] = 1; if (pend && pend.k === k) pend = null; swipe(b, dx, dy, clamp((time - keys['t_' + k] - 0.25) / 0.55, 0, 1)); }
  function keyDown(e) {
    const k = e.key.toLowerCase(); if (keys[k]) return; kbd = true; if (!e.gp && !e.mouse) { padOn = false; document.body.classList.remove('pad'); }
    { const tg = e.target && e.target.tagName; if (tg === 'INPUT' || tg === 'TEXTAREA') return; } // typing a ring name or a fight code is not a move
    if (k === 'escape' || (k === 'p' && panel.hidden)) { if (!panel.hidden && paused) { const r = panel.querySelector('[data-a="resume"]'); if (r) { r.click(); e.preventDefault(); return; } } else if (!pauseBtn.hidden) { pauseBtn.click(); e.preventDefault(); return; } }
    if (k === 'enter' && !panel.hidden && !(document.activeElement && document.activeElement.closest && document.activeElement.closest('#panel button'))) { const pr = panel.querySelector('button.primary'); if (pr) { pr.click(); e.preventDefault(); return; } }
    keys[k] = true; keys['t_' + k] = time; audioOn();
    if (phase === 'ritual' && k === ' ') { const st = rit && rit.steps[rit.i]; if (st === 'shiko') ritDown({ id: -1 }); else if (st === 'salt' && rit.wait <= 0) { salt(P, 0.7); salt(E, 0.6); ritDone(0.7); } else if (st === 'clap' && rit.wait <= 0) clapDone(0.8); }
    if (live()) {
      const bt = BK[k];
      if (k === 'x' || k === 'r') { if (gx()) netAct({ a: 'r' }); else hq(() => { release(P, 'l'); release(P, 'r'); }); }
      else if (bt) {
        guide = bt;
        if (bt === 'hl' || bt === 'hr') { const kk = bt === 'hl' ? 'l' : 'r', hd = hand(P, kk); if (!hd.g && !hd.want && hd.mk <= 0) { if (gx()) netAct({ a: 'w', k: kk }); else hq(() => { hd.want = true; }); keys[k + 'n'] = 1; } }
        const aim = aimNow(e);
        if (aim) { keys[k + 'f'] = 1; swipe(bt, aim[0], aim[1], 0); }
        else if (bt === 'push') pend = { b: bt, k, t: time };
      }
      else if (AIM[k]) { if (pend && time - pend.t < 0.07) { const b = pend.b, pk = pend.k; pend = null; keys[pk + 'f'] = 1; swipe(b, AIM[k][0], AIM[k][1], 0); } }
    }
    if (k === ' ' || k.startsWith('arrow')) e.preventDefault();
  }
  function keyUp(e) {
    const k = e.key.toLowerCase(); keys[k] = false; if (phase === 'ritual' && k === ' ') ritUp(null);
    if (!live()) { if (pend && pend.k === k) pend = null; return; } const dur = time - (keys['t_' + k] || 0), b = BK[k]; if (!b) return;
    if (pend && pend.k === k) { pend = null; tapBtn('push', 0); return; }
    if (keys[k + 't']) { keys[k + 't'] = 0; return; }
    if (keys[k + 'f']) { keys[k + 'f'] = 0; return; } if (keys[k + 'n']) { keys[k + 'n'] = 0; return; }
    if (b === 'trip') tapBtn('trip', clamp((dur - 0.25) / 0.55, 0, 1)); else if (dur < 0.25) tapBtn(b, 0);
  }
  const kd = e => gx() && phase === 'bout' ? asGuest(() => keyDown(e)) : keyDown(e), ku = e => gx() && phase === 'bout' ? asGuest(() => keyUp(e)) : keyUp(e);
  /* the mouse, while a bout is live on a computer: each button is a bind, and dragging with one held is the swipe */
  const MB = { 0: 'm0', 1: 'm1', 2: 'm2', 3: 'm3', 4: 'm4' }; let mdrag = null;
  const mouseEv = (key) => ({ key, mouse: true, target: null, preventDefault() { } });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse' || !kbd || !live() || !MB[e.button]) return; if (mdrag) return;
    e.stopImmediatePropagation(); e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (err) { }
    const k = MB[e.button]; mdrag = { k, id: e.pointerId, x0: e.clientX, y0: e.clientY, done: false }; kd(mouseEv(k));
  }, true);
  cv.addEventListener('pointermove', e => {
    if (!mdrag || e.pointerId !== mdrag.id || mdrag.done) return; const dx = e.clientX - mdrag.x0, dy = e.clientY - mdrag.y0;
    if (hyp(dx, dy) >= 38 && live()) { mdrag.done = true; const k = mdrag.k; (gx() && phase === 'bout' ? asGuest : f => f())(() => chargeSwipe(k, dx, dy)); }
  }, true);
  const mUp = e => { if (!mdrag || e.pointerId !== mdrag.id) return; const k = mdrag.k; mdrag = null; e.stopImmediatePropagation(); ku(mouseEv(k)); };
  cv.addEventListener('pointerup', mUp, true); cv.addEventListener('pointercancel', mUp, true);
  window.addEventListener('keydown', kd);
  window.addEventListener('keyup', ku);

  /* Xbox / standard gamepad. Left stick and D-pad move; right stick aims the heavy move of the button you press (or flick it while a button is held to charge).
     A push, X left hand, B right hand, Y trip, LB or RB let go, LT light step, RT big step, Start pause. Buttons become the same key events the keyboard sends. */
  function padKey(type, key) { const ev = new KeyboardEvent(type, { key, bubbles: true, cancelable: true }); ev.gp = 1; window.dispatchEvent(ev); }
  function padSync(want) { for (const k in gp.vk) if (!want[k]) { delete gp.vk[k]; padKey('keyup', k); } for (const k in want) if (!gp.vk[k]) { gp.vk[k] = 1; padKey('keydown', k); } }
  function padReset() { padSync({}); gp.on = false; gp.sx = gp.sy = gp.ax = gp.ay = 0; gp.lt = gp.rt = false; gp.prev = {}; gp.lock = {}; if (padOn) { padOn = false; document.body.classList.remove('pad'); } }
  function padMenu(lx, ly, dpx, dpy, ry, ed) {
    const list = [...panel.querySelectorAll('button, a[href], summary, input, select')].filter(el => !el.disabled && el.offsetParent !== null && el.type !== 'hidden');
    const dir = (dpy < 0 || ly < -0.6 || dpx < 0 || lx < -0.6) ? -1 : (dpy > 0 || ly > 0.6 || dpx > 0 || lx > 0.6) ? 1 : 0; let step = 0;
    if (dir && dir !== gp.navD) { step = dir; gp.navT = time + 0.4; } else if (dir && time > gp.navT) { step = dir; gp.navT = time + 0.12; } gp.navD = dir;
    const cur = list.indexOf(document.activeElement);
    if (step && list.length) { const n = list.length; let i; if (cur < 0) { const pr = list.indexOf(panel.querySelector('button.primary')); i = pr >= 0 ? pr : 0; } else i = (cur + step + n) % n; list[i].focus({ preventScroll: true }); try { list[i].scrollIntoView({ block: 'nearest' }); } catch (err) { } }
    if (ed[0]) { if (cur >= 0) document.activeElement.click(); else { const pr = panel.querySelector('button.primary') || list[0]; if (pr) pr.click(); } }
    else if (ed[1]) { const bk = panel.querySelector('[data-a="back"],[data-a="close"],[data-a="cancel"],[data-a="resume"]'); if (bk) bk.click(); }
    if (Math.abs(ry) > 0.2) panel.scrollTop += ry * 14;
  }
  function pollPad() {
    let pad = null; try { const l = navigator.getGamepads ? navigator.getGamepads() : []; for (let i = 0; i < l.length; i++) if (l[i] && l[i].connected) { pad = l[i]; break; } } catch (err) { }
    if (!pad) { if (gp.on) padReset(); return; }
    const B = i => !!(pad.buttons[i] && pad.buttons[i].pressed), V = i => (pad.buttons[i] ? pad.buttons[i].value : 0);
    const dz = (x, y, t) => { const m = hyp(x, y); if (m < t) return [0, 0]; const q = Math.min(1, (m - t) / (1 - t)) / m; return [x * q, y * q]; };
    const [lx, ly] = dz(pad.axes[0] || 0, pad.axes[1] || 0, 0.2), [rx, ry] = dz(pad.axes[2] || 0, pad.axes[3] || 0, 0.25);
    const dpx = (B(15) ? 1 : 0) - (B(14) ? 1 : 0), dpy = (B(13) ? 1 : 0) - (B(12) ? 1 : 0);
    const act = hyp(lx, ly) > 0.3 || hyp(rx, ry) > 0.3 || !!dpx || !!dpy || pad.buttons.some(b => b && b.pressed);
    if (!act && !gp.on) return; // a pad that has not been touched leaves keyboard and touch alone
    if (act && !padOn) { gp.on = true; padOn = true; kbd = true; document.body.classList.add('pad'); }
    gp.lock = gp.lock || {}; gp.sx = clamp(lx + dpx, -1, 1); gp.sy = clamp(ly + dpy, -1, 1); gp.ax = rx; gp.ay = ry; gp.lt = V(6) > 0.4 || B(6); gp.rt = V(7) > 0.4 || B(7);
    const ed = {}; for (const i of [0, 1, 2, 3, 4, 5, 9]) { const n = B(i); ed[i] = n && !gp.prev[i]; gp.prev[i] = n; }
    if (ed[9]) { padKey('keydown', 'escape'); padKey('keyup', 'escape'); }
    if (!panel.hidden) { padSync({}); padMenu(lx, ly, dpx, dpy, ry, ed); return; }
    if (ed[0] && (phase === 'replay' || phase === 'kensho' || phase === 'intro')) { for (const t of ['pointerdown', 'pointerup']) cv.dispatchEvent(new PointerEvent(t, { pointerId: 77, pointerType: 'mouse', clientX: W / 2, clientY: H * 0.3, bubbles: true })); }
    const lv = live(), want = {}, held = !!(gp.vk[' '] || gp.vk.q || gp.vk.e || gp.vk.f);
    for (const i of [0, 1, 2, 3, 4, 5]) { if (!lv) { if (B(i)) gp.lock[i] = true; } else if (gp.lock[i] && !B(i)) gp.lock[i] = false; }
    if (lv) { if (B(0) && !gp.lock[0]) want[' '] = 1; if (B(2) && !gp.lock[2]) want.q = 1; if (B(1) && !gp.lock[1]) want.e = 1; if (B(3) && !gp.lock[3]) want.f = 1; if ((B(4) && !gp.lock[4]) || (B(5) && !gp.lock[5])) want.r = 1; }
    else { if (B(0)) want[' '] = 1; if (B(2)) want.f = 1; if (lx > 0.5) want.d = 1; if (ly < -0.5) want.w = 1; if (ly > 0.5) want.s = 1; }
    padSync(want);
    const dirNow = hyp(rx, ry) > 0.55 ? (Math.abs(rx) >= Math.abs(ry) ? (rx > 0 ? 'arrowright' : 'arrowleft') : (ry > 0 ? 'arrowdown' : 'arrowup')) : null;
    if (lv && dirNow && dirNow !== gp.dir && held) { const hk = [' ', 'q', 'e', 'f'].find(k => gp.vk[k]); if (hk) { const v = { arrowleft: [-40, 0], arrowright: [40, 0], arrowup: [0, -40], arrowdown: [0, 40] }[dirNow]; (gx() && phase === 'bout' ? asGuest : f => f())(() => chargeSwipe(hk, v[0], v[1])); } }
    gp.dir = dirNow;
  }
  function playerInput() {
    let sx = 0, sy = 0, pushing = false; const ott = { l: false, r: false }, draw = { l: false, r: false }; let any = null;
    for (const p of ptr.values()) {
      if (p.role === 'stick') { sx = (p.x - p.x0) / STK.r; sy = (p.y - p.y0) / STK.r; if (flip) { sx = -sx; sy = -sy; } }
      else if (p.role === 'btn' && !p.fired) {
        any = p.btn; const held = time - p.t0 > 0.22;
        if (p.btn === 'push' && held) pushing = true;
        else if (p.btn === 'hl' || p.btn === 'hr') { const k = p.btn === 'hl' ? 'l' : 'r'; if (held) { if (hand(P, k).g) draw[k] = true; else ott[k] = true; } }
      }
    }
    if (!flip) for (const key in BK) { const bt = BK[key]; if ((bt === 'hl' || bt === 'hr') && keys[key] && time - keys['t_' + key] > 0.22 && !keys[key + 'f']) { const k = bt === 'hl' ? 'l' : 'r'; if (hand(P, k).g) draw[k] = true; else ott[k] = true; } }
    if (!flip) { let kx = 0, ky = 0; if (keys['a']) kx -= 1; if (keys['d']) kx += 1; if (keys['w']) ky -= 1; if (keys['s']) ky += 1; const km = keys['z'] ? 0.5 : 1; sx += kx * km; sy += ky * km; if (keys['shift'] && (kx || ky) && !keys.dashed) { keys.dashed = 1; doDash(kx, ky); } if (!keys['shift']) keys.dashed = 0; }
    if (!flip) for (const key in BK) if (BK[key] === 'push' && keys[key] && time - keys['t_' + key] > 0.22 && !keys[key + 'f']) pushing = true;
    if (!flip && gp.on) { const lm = gp.lt ? 0.5 : 1; sx += gp.sx * lm; sy += gp.sy * lm; if (gp.rt && !gp.dashed && (Math.abs(gp.sx) > 0.38 || Math.abs(gp.sy) > 0.38)) { gp.dashed = 1; doDash(Math.abs(gp.sx) > 0.38 ? Math.sign(gp.sx) : 0, Math.abs(gp.sy) > 0.38 ? Math.sign(gp.sy) : 0); } if (!gp.rt) gp.dashed = 0; }
    const m = hyp(sx, sy); if (m > 1) { sx /= m; sy /= m; }
    P.sx = sx; P.sy = sy; P.pushing = pushing; P.ott = ott; P.draw = draw;
    if (!any && !flip && !Object.keys(BK).some(k => keys[k])) guide = null; if (pend) { if (!live()) pend = null; else if (time - pend.t >= 0.045) { const pk = pend.k; pend = null; keys[pk + 't'] = 1; tapBtn('push', 0); } }
    if (queued) { if (time > queued.until || queued.fn()) queued = null; }
  }

  /* fx */
  function puff(x, y, n) { if (reducedEffects()) n = Math.ceil(n / 3); for (let i = 0; i < n; i++) fx.push({ k: 'dust', x, y, z: 0.05, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5) * 1.2, vz: 0.65 + Math.random() * 0.9, radius: 0.045 + Math.random() * 0.075, life: 0.5 }); }
  const prints = []; function print(w) { prints.push({ x: w.x, y: w.y, a: w.face, until: time + 5 }); if (prints.length > 70) prints.shift(); }
  function ring(x, y) { fx.push({ k: 'ring', x, y, z: 0, vx: 0, vy: 0, vz: 0, life: 0.4, still: 1 }); }
  function floatTxt(w, t, col, force) { if (!tipsOn() && !force) return; fx.push({ k: 'txt', x: w.x, y: w.y, z: 1.9, vx: 0, vy: 0, vz: 0.5, life: 0.9, t, c: col || (w === P ? '#ffd97a' : '#ffffff'), still: 1 }); }
  const LABEL = { tug: 'Tug', nodowa: 'Nodowa!', shoot: 'Shoot!', blocked: 'Blocked!', counter: 'Counter!', gaburi: 'Gaburi!', shove: 'Morotezuki!', slap: 'Hataki!', makikae: 'Makikae!', lift: 'Tsuri!', liftfail: 'Hoist!', slam: 'Slam!' };
  function events() {
    if (net.role === 'host' && mode === 'online') for (const e of g.ev) { net.evBuf.push({ i: ++net.evId, t: e.t, s: e.w === P ? 'a' : 'b', v: e.v != null ? r3(e.v) : undefined, n: e.name, k: e.k, c: e.sp ? r3(e.sp.charge || 0) : undefined, p: e.sp ? e.sp.t : undefined }); if (net.evBuf.length > 14) net.evBuf.shift(); }
    for (const e of g.ev) {
      const w = e.w;
      if (mode === 'career' && cb && cb.evidence) {
        if (w === P) {
          if (e.t === 'drillLanded' || (g.drillId === 'henka' && e.t === 'launch' && P.launchStyle === 'henka') || (g.drillId === 'shoot' && e.t === 'grip' && hand(P,e.k).shoot > 0 && hand(P,e.k).pos === 'in')) schoolHit();
          if (e.t === 'onetwo') cb.evidence.add('rhythm');
          if (e.t === 'tachi') cb.evidence.add('charge');
          if (e.t === 'grip' && hand(P,e.k).pos === 'in') cb.evidence.add('inside');
          if (e.t === 'pos' && e.k === 'moro') cb.evidence.add('double');
          if (e.t === 'read' && (e.k === 'chain' || e.k === 'combo')) cb.evidence.add('setup');
          if (e.t === 'punish') cb.evidence.add('punish');
          if (e.t === 'recover' && e.fast) cb.evidence.add('recover');
        } else if (w === E && e.t === 'read' && ['perfect','denied','rode'].includes(e.k)) cb.evidence.add('defend');
      }
      if (e.t === 'clash') { hitStop = 0.07; shake = Math.min(14, 4 + e.v * 2); sfx.thud(1.2); buzz(50); puff((P.x + E.x) / 2, (P.y + E.y) / 2, 12); ring((P.x + E.x) / 2, (P.y + E.y) / 2); fx.push({ k: 'burst', x: (P.x + E.x) / 2, y: (P.y + E.y) / 2, z: 0.9, vx: 0, vy: 0, vz: 0, life: 0.3, still: 1 }); excite = 1; flash = 0.5; }
      else if (e.t === 'tachi') { const L = w === P ? E : P; hitStop = Math.max(hitStop, 0.09 + 0.05 * e.v); shake = Math.max(shake, 10 + 6 * e.v); flash = 0.7; sfx.taiko(1); sfx.gasp(); excite = 1; L.sqv = (L.sqv || 0) + 5; L.vrx = w.nx * 12; L.vhx = w.nx * 14; L.vhy = -5; for (let i = 0; i < 14; i++) fx.push({ k: 'sweat', x: L.x, y: L.y, z: 1.3, vx: w.nx * 2.5 + (Math.random() - 0.5) * 3, vy: w.ny * 2.5 + (Math.random() - 0.5) * 2, vz: 1 + Math.random() * 2.5, life: 0.6 }); ring(L.x, L.y); floatTxt(w, w === P ? 'You won the charge!' : 'He won the charge', '#ffd97a'); if (w !== P) buzz(60); }
      else if (e.t === 'kachi') { const L = w === P ? E : P; sfx.thud(1.3); shake = Math.max(shake, 9); L.vhy = -9 * e.v; L.vhx = w.nx * 6; for (let i = 0; i < 6; i++) fx.push({ k: 'star', x: L.x, y: L.y, z: 1.5, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 2, vz: 1.5 + Math.random() * 2, life: 0.45 }); floatTxt(w, 'Forearm!', '#ffd97a'); }
      else if (e.t === 'hit') { sfx.slap(); shake = Math.max(shake, 3 + e.v); if (e.v > 2.6) { hitStop = Math.max(hitStop, 0.05); for (let i = 0; i < 5; i++) fx.push({ k: 'star', x: w.x, y: w.y, z: 0.9, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 2, vz: 1 + Math.random() * 2.5, life: 0.4 }); } fx.push({ k: 'star', x: w.x, y: w.y, z: 1.0, vx: (Math.random() - 0.5) * 2, vy: 0, vz: 1.5, life: 0.35 }); const o = w === P ? E : P; w.sqv = (w.sqv || 0) + Math.min(5, 1.5 + e.v); w.vrx = o.nx * 7; w.vry = o.ny * 5; w.vhx = o.nx * 9; w.vhy = o.ny * 6 - 3; if (e.v > 1.6) fx.push({ k: 'rip', x: w.x, y: w.y, z: 0.95, vx: 0, vy: 0, vz: 0, life: 0.28, still: 1, r: w.rad }); for (let i = 0, n9 = 3 + Math.min(9, Math.floor(e.v * 2.2)); i < n9; i++) fx.push({ k: 'sweat', x: w.x, y: w.y, z: 1.4, vx: o.nx * 1.5 + (Math.random() - 0.5) * 1.5, vy: o.ny * 1.5 + (Math.random() - 0.5), vz: 1 + Math.random(), life: 0.5 }); if (w === P) buzz(15); }
      else if (e.t === 'tech') { if (e.name !== 'thrust' && e.name !== 'tug' && e.name !== 'blocked' && e.name !== 'counter') w.sqv = (w.sqv || 0) - 3.4; else if (e.name === 'thrust') w.sqv = (w.sqv || 0) - 1.2;
        const n = e.name, o = w === P ? E : P, sgn = w.nx >= 0 ? 1 : -1;
        if (n !== 'thrust') { floatTxt(w, LABEL[n] || cap(n) + '!'); sfx.whoosh(); }
        if (NAGE[n] || n === 'tsukaminage') w.anim = { k: 'throw', t0: time, s: -sgn }; else if (/zori$/.test(n)) w.anim = { k: 'sori', t0: time, s: sgn };
        else if (PULLS[n] || n === 'slap' || n === 'sokubiotoshi') w.anim = { k: 'pull', t0: time, s: sgn }; else if (n === 'thrust' || n === 'shove' || n === 'gaburi') w.anim = { k: 'lunge', t0: time, s: sgn };
      }
      else if (e.t === 'wind') { if (w === P) { const sp = e.sp, nm = sp.charge > 0.4 ? 'Heavy…' : '…'; floatTxt(w, nm, '#ffd97a'); } else { sfx.clack(); } }
      else if (e.t === 'stuffed') { floatTxt(w, 'Stuffed! 💢', '#ff5a4a'); shake = Math.max(shake, 7); hitStop = 0.06; }
      else if (e.t === 'read') { const o2 = w === P ? E : P; try { coachLog({ by: w === P ? 'P' : 'E', k: e.k, m: e.sp ? MK(e.sp) : '', c: e.sp ? CLS(e.sp) : 'F', rn: e.rn || '' }); } catch (er) { } const ls = lst(); if (ls) { ls.f = ls.f || {}; ls.f[e.k + (w === P ? 'P' : 'E')] = g.t; if (e.rn && w === P) ls.f['rn:' + e.rn] = g.t; }
        if (cb && cb.o.goal) { const gl = cb.o.goal; if ((gl === 'caught' && w === P && (e.k === 'caught' || e.k === 'answer')) || (gl === 'denied' && w === E && (e.k === 'denied' || e.k === 'perfect')) || (gl === 'combo' && w === P && (e.k === 'combo' || e.k === 'chain'))) schoolHit(); }
        if (e.k === 'caught') { floatTxt(o2, 'CAUGHT!', '#ff5a4a', 1); shake = Math.max(shake, 9); hitStop = Math.max(hitStop, 0.09); }
        else if (e.k === 'denied') { floatTxt(o2, 'READ!', '#8fe3a0', 1); sfx.clack(); hitStop = Math.max(hitStop, 0.05); }
        else if (e.k === 'broke') { floatTxt(o2, 'BROKEN!', '#ff9d3a', 1); shake = Math.max(shake, 8); hitStop = Math.max(hitStop, 0.08); }
        else if (e.k === 'rode') { floatTxt(o2, 'RODE IT', '#8fe3a0', 1); }
        else if (e.k === 'raw') { floatTxt(w, 'NO SET-UP', '#ff9d8a', 1); }
        else if (e.k === 'perfect') { floatTxt(o2, 'PERFECT READ!', '#8fe3a0', 1); sfx.ki(); hitStop = Math.max(hitStop, 0.1); shake = Math.max(shake, 6); try { excite = Math.min(1, excite + 0.25); } catch (x) { } }
        else if (e.k === 'chain') { floatTxt(w, (e.rn ? e.rn + '! ' : 'COMBO ') + '×' + Math.max(2, e.n || 2), '#ffd97a', 1); shake = Math.max(shake, 6 + 2 * (e.n || 1)); hitStop = Math.max(hitStop, 0.06 + 0.02 * (e.n || 1)); try { excite = Math.min(1, excite + 0.15); } catch (x) { } }
        else if (e.k === 'answer') { floatTxt(w, 'ANSWER!', '#8fe3a0', 1); hitStop = Math.max(hitStop, 0.07); shake = Math.max(shake, 6); }
        else if (e.k === 'combo') { floatTxt(w, e.rn ? e.rn + '!' : 'SET UP ✓', '#ffd97a', 1); shake = Math.max(shake, 7); hitStop = Math.max(hitStop, 0.1); try { excite = Math.min(1, excite + 0.2); } catch (x) { } } }
      else if (e.t === 'surge') { floatTxt(w, 'OVERPOWER!', '#ff9d3a', 1); shake = Math.max(shake, 7); sfx.cheer(0.8); for (let i = 0; i < 8; i++) puff(w.x - w.nx * 0.3 + (Math.random() - 0.5) * 0.4, w.y - w.ny * 0.3 + (Math.random() - 0.5) * 0.4, 2); }
      else if (e.t === 'kiai') { floatTxt(w, 'SPIRIT FULL', '#fff3b0', 1); sfx.ki(); for (let i = 0; i < 10; i++) fx.push({ k: 'star', x: w.x, y: w.y, z: 1.2, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 3, vz: 2, life: 0.6 }); }
      else if (e.t === 'kiaihit') { floatTxt(w, 'KIAI!', '#fff3b0', 1); shake = Math.max(shake, 14); hitStop = Math.max(hitStop, 0.16); sfx.cheer(1.4); }
      else if (e.t === 'cancel') { floatTxt(w, 'Cancel', '#ffd97a', 1); }
      else if (e.t === 'burst') { for (let i = 0; i < 6; i++) puff(w.x - w.nx * 0.35 + (Math.random() - 0.5) * 0.3, w.y - w.ny * 0.35 + (Math.random() - 0.5) * 0.3, 1); w.sqv = (w.sqv || 0) - 2.2; if (w === P) sfx.whoosh(); }
      else if (e.t === 'crash') { hitStop = Math.max(hitStop, 0.07 + 0.06 * e.v); shake = Math.max(shake, 8 + 8 * e.v); for (const x of [P, E]) { x.sqv = (x.sqv || 0) + 3 + 2.5 * e.v; } for (let i = 0; i < 10 + 8 * e.v; i++) puff((P.x + E.x) / 2 + (Math.random() - 0.5) * 0.5, (P.y + E.y) / 2 + (Math.random() - 0.5) * 0.5, 1); try { excite = 1; } catch (x) { } }
      else if (e.t === 'harite') { sfx.slap(); const L = w === P ? E : P; L.vhx = w.nx * 9 * e.v; L.vhy = -4 * e.v; for (let i = 0; i < 4; i++) fx.push({ k: 'star', x: L.x, y: L.y, z: 1.6, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, vz: 1.5, life: 0.5 }); floatTxt(w, e.v < 1 ? 'Slap missed: he came in under it' : 'Face slap!', '#ffd97a'); }
      else if (e.t === 'morote') { sfx.thud(1.2); floatTxt(w, e.v < 1 ? 'Thrust: he got under it' : 'Two-hand thrust!', '#ffd97a'); }
      else if (e.t === 'pos') { floatTxt(w, e.k === 'behind' ? 'BEHIND HIM!' : 'BOTH INSIDE!', '#ffd97a', 1); sfx.gasp(); try { excite = Math.min(1, excite + 0.3); } catch (x) { } shake = Math.max(shake, 5); }
      else if (e.t === 'recover') { floatTxt(w, e.fast ? 'RECOVERED!' : 'Recovered', '#8fe3a0', 1); if (e.fast) { sfx.clack(); hitStop = Math.max(hitStop, 0.04); } }
      else if (e.t === 'feint') { w.sqv = (w.sqv || 0) + 1.6; floatTxt(w, 'Feint', w === P ? '#ffd97a' : '#ffffff', 1); sfx.swish(); }
      else if (e.t === 'fail') { floatTxt(w, 'Missed · open', '#ff9d8a'); }
      else if (e.t === 'foul') { floatTxt(w, 'Foul!', '#ff5a4a'); gyoji_('Kinjite!'); }
      else if (e.t === 'whiff') { sfx.swish(); for (let i = 0; i < 3; i++) fx.push({ k: 'sweat', x: w.x + w.nx * 0.5, y: w.y + w.ny * 0.5, z: 1.3, vx: w.nx * 2.5 + (Math.random() - 0.5), vy: w.ny * 2.5 + (Math.random() - 0.5), vz: 0.6, life: 0.35 }); }
      else if (e.t === 'onetwo') { if (w === P && cb && cb.o.goal === 'onetwo') schoolHit(); if (w === P) { floatTxt(w, 'One-two!', '#ffd97a'); const ls = lst(); if (ls) { ls.f = ls.f || {}; ls.f.onetwo = g.t; } } }
      else if (e.t === 'punish') { if (w === E) coachLog('pun'); const ls = lst(); if (ls && w === P) { ls.f = ls.f || {}; ls.f.punish = g.t; } hitStop = Math.max(hitStop, 0.07); shake = Math.max(shake, 7); excite = Math.max(excite, 0.8); floatTxt(w, 'Whiff punished!', '#ffd97a'); }
      else if (e.t === 'circle') { floatTxt(w, 'Circling the straw', '#9be58f'); puff(w.x, w.y, 8); excite = Math.max(excite, 0.7); }
      else if (e.t === 'laststand') { floatTxt(w, 'Last stand!', '#ffd97a'); sfx.gasp(); excite = 1; }
      else if (e.t === 'stumble') { floatTxt(w, '!? Stumble', '#ff9d8a'); puff(w.x, w.y, 6); }
      else if (e.t === 'dash') { shake = Math.max(shake, 2); puff(w.x, w.y, 5); print(w); sfx.swish(); for (let i = 1; i <= 3; i++) fx.push({ k: 'ghost', x: w.x - w.vx * 0.03 * i, y: w.y - w.vy * 0.03 * i, z: 0, vx: 0, vy: 0, vz: 0, life: 0.25, still: 1, r: w.rad, c: w.color }); }
      else if (e.t === 'step') { puff(w.x, w.y, 4); print(w); sfx.scrape(); }
      else if (e.t === 'fall') {
        impact = 0.12;
        slowT = 0.95; excite = 1; const o = w === P ? E : P, b = o.big && g.t - o.big.t < 1.2 ? o.big.act : null, fdF = w.fdx * Math.cos(w.face) + w.fdy * Math.sin(w.face);
        let kind = (b && FALLOF[b]) || (fdF > 0.4 ? 'face' : fdF < -0.4 ? 'back' : 'twist');
        if (kind === 'back' && (o.mode === 'crush' && g.t - o.modeT < 0.3)) kind = 'crushb'; // he is driven down with the winner on top
        if (/zori$/.test(b || '') && b !== 'tsutaezori') { kind = 'over'; }
        { const solo = !b && g.contactT < g.t - 0.9 && g.t - o.last.t > 0.9 && !(o.d < o.rad + w.rad + 0.5); w.fallTech = solo ? (fdF > 0.5 ? 'tsukite' : fdF < -0.5 ? 'koshikudake' : 'tsukihiza') : b && o.big.edge && (Sim.NAGE[b] || Sim.PULLS[b]) ? 'utchari' : b || ''; }
        w.fallKind = kind; w.fallSg = Math.abs(w.fdx) > 0.15 ? Math.sign(w.fdx) : -Math.sign(w.nx || 1); w.faceSg = Math.cos(w.face) >= 0 ? 1 : -1; w.wasLifted = g.t - w.liftedT < 0.2;
        if (o.state === 'stand' && !['tsukite','tsukihiza','koshikudake'].includes(w.fallTech)) o.anim = { k: FOLLOW[kind] || 'lunge', t0: time, s: (kind === 'flip' || kind === 'twist') ? -(o.nx >= 0 ? 1 : -1) : (o.nx >= 0 ? 1 : -1), d: 1.1, hold: 1 };
        if (kind === 'legs') { o.kickT = 0.3; }
      }
      else if (e.t === 'thud') { jingle.slam(); later(jingle.roar, 120); impact = 0.16; sfx.thud(1.4); shake = 12; hitStop = 0.08; puff(w.x + (w.faceSg || 0) * 0.3, w.y, 20); ring(w.x, w.y); buzz(80); }
      else if (e.t === 'grip') { sfx.grip(); const hd = hand(w, e.k); floatTxt(w, (e.k === 'l' ? 'Left ' : 'Right ') + (hd.pos === 'in' ? 'inside' : 'outside'), hd.pos === 'in' ? '#ffd97a' : '#9fd0ff'); if (w === P) buzz(20); }
      else if (e.t === 'break') { sfx.brk(); floatTxt(w, 'Grip broken', '#ff9d8a'); }
      else if (e.t === 'out') { puff(w.x, w.y, 8); sfx.thud(0.7); slowT = Math.max(slowT, 0.6); if (w.state === 'stand') { w.outT = time; const o = w === P ? E : P; w.outBig = g.t - o.last.t < 0.7 && (o.last.act === 'thrust' || o.last.act === 'shove' || o.last.act === 'nodowa'); if (o.state === 'stand' && !o.anim) o.anim = { k: 'lunge', t0: time, s: o.nx >= 0 ? 1 : -1, d: 1.0, hold: 1 }; } }
      else if (e.t === 'lift') { tone(300, 0.3, 'sine', 0.2, 600); excite = 1; }
    }
    g.ev.length = 0;
  }

  /* drawing */
  function ell(x, y, rx, ry, fill, stroke, lw) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); } }
  function text(t, x, y, size, col, align, bold, font) { ctx.font = `${bold === false ? 500 : 700} ${size}px ${font || '"Zen Maru Gothic", "Hiragino Maru Gothic ProN", "Arial Rounded MT Bold", system-ui, sans-serif'}`; ctx.textAlign = align || 'center'; ctx.lineJoin = 'round'; ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeStyle = 'rgba(16,20,42,0.85)'; ctx.strokeText(t, x, y); ctx.fillStyle = col || '#fff'; ctx.fillText(t, x, y); }
  function scene() {
    const V = VEN >= 0 ? VENUES[VEN] : null, top = proj(0, -3.35, 0).y, band = Math.max(60, top - 60);
    if (!V) { // the stable's practice ring: plank walls, a shelf shrine, stablemates watching
      const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#5a3b22'); gr.addColorStop(0.5, '#7a5432'); gr.addColorStop(1, '#3a2414'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(0,0,0,0.15)'; for (let i = 0; i < 14; i++) ctx.fillRect(i * W / 14, 0, 3, top); ctx.fillStyle = '#3a2414'; ctx.fillRect(0, top - 8, W, 10);
      ctx.fillStyle = '#e9dcc0'; ctx.fillRect(cx - 40, 26, 80, 22); ctx.strokeStyle = '#3a2414'; ctx.lineWidth = 2; ctx.strokeRect(cx - 40, 26, 80, 22); ctx.fillStyle = '#c0392b'; ctx.fillRect(cx - 4, 18, 8, 10); ctx.fillStyle = '#fbf6ea'; for (const s2 of [-1, 1]) { ctx.beginPath(); ctx.moveTo(cx + s2 * 30, 48); ctx.lineTo(cx + s2 * 34, 62); ctx.lineTo(cx + s2 * 26, 56); ctx.closePath(); ctx.fill(); }
      for (let i = 0; i < 7; i++) { const x = W * (0.08 + i * 0.14), y = top - 6, u = 7; ell(x, y, u * 1.5, u * 1.2, '#f3c9a0', OUT, 1.5); ctx.fillStyle = '#26262b'; ctx.fillRect(x - u * 1.5, y + u * 0.2, u * 3, u * 0.7); ell(x, y - u * 1.9, u, u, '#f3c9a0', OUT, 1.5); ell(x, y - u * 2.6, u * 0.9, u * 0.45, '#2a2130'); }
      return scene2(null, top);
    }
    const gr = ctx.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, V.wall[0]); gr.addColorStop(0.4, V.wall[1]); gr.addColorStop(1, V.wall[2]); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
    // hanging banners along the back wall, and the season's decorations
    for (let i = 0; i < 7; i++) { const x = W * (0.07 + i * 0.145) + Math.sin(time * 0.8 + i) * 1.5, c1 = V.ban[i % V.ban.length], c2 = V.ban[(i + 1) % V.ban.length]; ctx.fillStyle = c1; ctx.fillRect(x - 6, 6, 12, band * 0.42); ctx.fillStyle = c2; ctx.fillRect(x - 6, 6, 12, 4); ctx.fillRect(x - 2, 16, 4, band * 0.3); ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 4, 6, 2, band * 0.42); }
    if (V.acc === 'lantern') for (let i = 0; i < 9; i++) { const x = W * (0.05 + i * 0.112), y = 10 + (i % 2) * 6 + Math.sin(time + i) * 1.2; ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, y - 6); ctx.stroke(); ell(x, y, 6, 8, '#d7263d', '#3a0d12', 1.2); ctx.fillStyle = 'rgba(255,220,150,0.55)'; ctx.fillRect(x - 4, y - 1, 8, 2); }
    if (V.acc === 'pine') for (let i = 0; i < 2; i++) { const x = i ? W - 18 : 18, y = band * 0.5; ctx.fillStyle = '#2e7d4f'; for (let k = 0; k < 3; k++) { ctx.beginPath(); ctx.moveTo(x, y - 22 + k * 9); ctx.lineTo(x - 12 + k, y - 6 + k * 9); ctx.lineTo(x + 12 - k, y - 6 + k * 9); ctx.closePath(); ctx.fill(); } ctx.fillStyle = '#c9a352'; ctx.fillRect(x - 5, y + 18, 10, 8); }
    if (V.acc === 'plum' || V.acc === 'iris') for (let i = 0; i < 18; i++) { const x = (i * 53 + Math.sin(i) * 20) % W, y = 4 + (i * 17) % (band * 0.4); ell(x, y, 3, 3, V.acc === 'plum' ? 'rgba(247,168,184,0.8)' : 'rgba(140,110,220,0.75)'); ell(x, y, 1.2, 1.2, '#fff6c8'); }
    if (V.acc === 'maple') for (let i = 0; i < 10; i++) { const t2 = (time * 0.05 + i * 0.1) % 1, x = (i * 71 + Math.sin(time * 0.7 + i) * 18) % W, y = t2 * band * 0.9; ctx.fillStyle = i % 2 ? '#d9482e' : '#e8932b'; ctx.save(); ctx.translate(x, y); ctx.rotate(time + i); ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k / 10 * TAU, r = k % 2 ? 2 : 5; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); } ctx.fill(); ctx.restore(); }
    // crowd: three rows, emptier in the lower divisions; they lean in at the edge and leap up for a big finish
    const dn = dens(), edge = g && phase === 'bout' && (P.edgeBrace || E.edgeBrace), cheer = (phase === 'decision' && dec && dec.shown) ? Math.min(1, excite) : 0;
    for (let row = 0; row < 3; row++) {
      const sc = 0.7 + row * 0.2, y0 = top - 16 - (2 - row) * band * 0.3;
      for (let ci = 0; ci < crowd.length; ci++) { const c = crowd[ci]; if (c.row !== row) continue; const x = ((c.x * 1.2 - 0.1) * W + (row % 2) * 9), here = ((c.p * 997) % 1) < dn;
        ctx.fillStyle = c.cu; ctx.fillRect(x - 8 * sc, y0 + 6 * sc, 16 * sc, 5 * sc); if (!here) continue;
        const coat = V.coat[ci % V.coat.length], up = (cheer > 0.5 && ((c.p * 37) % 1) < 0.85) || (phase === 'bout' && excite > 0.8 && ((c.p * 37) % 1) < 0.4), bob = Math.sin(time * (3 + excite * 9) + c.p) * (1 + excite * 4) * sc + (edge ? 2 * sc : 0) - (up ? 5 * sc * Math.max(cheer, 0.6) : 0), y = y0 + bob - c.y * 6, lean = edge ? clamp((cx - x) / W, -0.5, 0.5) * 4 * sc : 0;
        ell(x, y + 3 * sc, 8 * sc, 7 * sc, coat); ell(x + lean, y - 6 * sc, 6 * sc, 6.5 * sc, c.c); ell(x + lean, y - 10 * sc, 6 * sc, 3.5 * sc, c.p > 5 ? '#8a8a92' : '#2a2130');
        if (up) { for (const s3 of [-1, 1]) ell(x + s3 * 8 * sc, y - (11 + 3 * Math.sin(time * 12 + c.p + s3)) * sc, 2.4 * sc, 4 * sc, c.c); if (((c.p * 91) % 1) < 0.3) { ctx.fillStyle = V.ban[ci % V.ban.length]; ctx.fillRect(x - 6 * sc + Math.sin(time * 9 + c.p) * 4 * sc, y - 18 * sc, 12 * sc, 3 * sc); } } // arms up for a big finish
        if (excite > 0.55 && ((c.p * 53 + Math.floor(time * 11) * 7.3) % 29) < 0.5 * excite) { ctx.save(); ctx.globalAlpha = 0.9; ell(x + lean, y - 5 * sc, 7 * sc, 7 * sc, 'rgba(255,255,255,0.55)'); ctx.fillStyle = '#fff'; ctx.fillRect(x + lean - 9 * sc, y - 5.6 * sc, 18 * sc, 1.2 * sc); ctx.fillRect(x + lean - 0.6 * sc, y - 14 * sc, 1.2 * sc, 18 * sc); ctx.restore(); } // camera flashes
        if (V.acc === 'fans' && ((c.p * 13) % 1) < 0.45) { const fa = Math.sin(time * 9 + c.p) * 0.5; ctx.save(); ctx.translate(x + 8 * sc, y - 4 * sc); ctx.rotate(fa); ell(0, -7 * sc, 5 * sc, 5 * sc, ['#fbf6ea', '#f7a8b8', '#9fd0ff'][ci % 3], 'rgba(0,0,0,0.3)', 1); ctx.restore(); }
        if ((excite > 0.5 && c.p > 3) || up) { ctx.strokeStyle = c.c; ctx.lineWidth = 3 * sc; ctx.lineCap = 'round'; const hh = up ? 20 : 14; ctx.beginPath(); ctx.moveTo(x - 6 * sc, y); ctx.lineTo(x - 10 * sc, y - (hh + Math.sin(time * 12 + c.p) * 3) * sc); ctx.moveTo(x + 6 * sc, y); ctx.lineTo(x + 10 * sc, y - (hh + Math.cos(time * 12 + c.p) * 3) * sc); ctx.stroke(); } }
      ctx.fillStyle = `rgba(14,18,40,${0.42 - row * 0.14})`; ctx.fillRect(0, y0 - 26, W, band * 0.3 + 8);
    }
    // depth and mood: a band of warm haze where the seats meet the platform, and the hall brightens a little when the crowd is roused
    { const hz = ctx.createLinearGradient(0, top - band * 0.5, 0, top + band * 0.35); hz.addColorStop(0, 'rgba(255,236,200,0)'); hz.addColorStop(0.59, 'rgba(255,236,200,0.12)'); hz.addColorStop(1, 'rgba(255,236,200,0)'); ctx.fillStyle = hz; ctx.fillRect(0, top - band * 0.5, W, band * 0.85); }
    if (excite > 0.3) { ctx.fillStyle = `rgba(255,214,150,${(0.07 * Math.min(1, excite)).toFixed(3)})`; ctx.fillRect(0, 0, W, top); }
    // the hanging roof: shrine gables, crossed finials, purple curtain, and the four season tassels
    const rw = Math.min(W * 0.92, S0 * 4.8), ry = Math.max(52, top - S * 2.3);
    const roof = ctx.createLinearGradient(0,ry-34,0,ry);
    roof.addColorStop(0,'#80523b'); roof.addColorStop(.18,'#4c3840'); roof.addColorStop(.8,'#34252a'); roof.addColorStop(1,'#191722');
    ctx.fillStyle = roof; ctx.beginPath(); ctx.moveTo(cx - rw / 2 - 10, ry); ctx.lineTo(cx - rw * 0.32, ry - 34); ctx.lineTo(cx + rw * 0.32, ry - 34); ctx.lineTo(cx + rw / 2 + 10, ry); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#c9a352'; ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = '#3a2418'; ctx.fillRect(cx - rw * 0.34, ry - 40, rw * 0.68, 7);
    ctx.beginPath();
    for (let i=-9;i<=9;i++) {
      const fraction = i / 9;
      ctx.moveTo(cx + fraction * rw * .31,ry-32);
      ctx.lineTo(cx + fraction * (rw*.5+7),ry-2);
    }
    ctx.lineWidth=1; ctx.strokeStyle='rgba(215,164,115,.32)'; ctx.stroke();
    ctx.fillStyle='#97693d'; ctx.fillRect(cx-rw*.5-7,ry-2,rw+14,2);
    ctx.strokeStyle = '#20140f'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (const s2 of [-1, 1]) { const x = cx + s2 * rw * 0.33; ctx.beginPath(); ctx.moveTo(x - 9, ry - 52); ctx.lineTo(x + 9, ry - 30); ctx.moveTo(x + 9, ry - 52); ctx.lineTo(x - 9, ry - 30); ctx.stroke(); }
    ctx.fillStyle = '#c9a352'; for (let i = -2; i <= 2; i++) ell(cx + i * rw * 0.12, ry - 43, 4, 3, '#c9a352');
    ctx.fillStyle = '#5b2a86'; ctx.fillRect(cx - rw / 2, ry, rw, 12); for (let i = -3; i <= 3; i++) { ell(cx + i * rw / 7, ry + 6, 3.5, 3.5, 'rgba(255,255,255,0.85)'); ctx.fillStyle = '#5b2a86'; ctx.beginPath(); ctx.moveTo(cx + i * rw / 7 - rw / 14, ry + 12); ctx.quadraticCurveTo(cx + i * rw / 7, ry + 18, cx + i * rw / 7 + rw / 14, ry + 12); ctx.fill(); }
    const folds = ctx.createLinearGradient(cx-rw/2,0,cx+rw/2,0);
    for (let i=0;i<7;i++) {
      folds.addColorStop(i/7,'rgba(20,12,36,.48)');
      folds.addColorStop((i+.45)/7,'rgba(232,194,222,.14)');
      folds.addColorStop((i+.9)/7,'rgba(28,12,42,.16)');
    }
    ctx.fillStyle=folds; ctx.fillRect(cx-rw/2,ry,rw,12);
    [['#2e9e5b', -0.5], ['#d7263d', 0.5], ['#f4f1ea', -0.36], ['#16161a', 0.36]].forEach((t, i) => { const x = cx + rw * t[1] + Math.sin(time * 1.4 + i) * 1.5, y0 = ry + (i < 2 ? 11 : 6), len = i < 2 ? 26 : 16; ctx.fillStyle = t[0]; ctx.fillRect(x - 3.5, y0, 7, len); ell(x, y0 + 3, 5, 4, t[0]); ctx.beginPath(); ctx.moveTo(x - 6, y0 + len); ctx.lineTo(x + 6, y0 + len); ctx.lineTo(x + 3, y0 + len + 9); ctx.lineTo(x - 3, y0 + len + 9); ctx.closePath(); ctx.fill(); });
    scene2(V, top, rw, ry);
  }
  function scene2(V, top, rw, ry) {
    // platform, clay and sand
    const a = proj(-3.35, -3.35, 0), b = proj(3.35, 3.35, 0);
    { const fg = ctx.createLinearGradient(0, a.y, 0, H); fg.addColorStop(0, '#8a6242'); fg.addColorStop(1, '#5a3b26'); ctx.fillStyle = fg; ctx.fillRect(0, a.y - 6, W, H - a.y + 6); ctx.fillStyle = 'rgba(0,0,0,0.12)'; for (let i = 1; i < 12; i++) ctx.fillRect(0, a.y + (H - a.y) * i / 12, W, 1.5); } // the hall floor around the platform, seen on a wide screen
    ctx.fillStyle = '#6b442a'; ctx.fillRect(a.x, b.y, b.x - a.x, S * 0.55); ctx.fillStyle = 'rgba(0,0,0,0.18)'; for (let i = 0; i < 9; i++) ctx.fillRect(a.x + (b.x - a.x) * i / 9, b.y, 2, S * 0.55); ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(a.x, b.y + S * 0.55, b.x - a.x, Math.max(3, S * 0.08));
    const pg = ctx.createLinearGradient(0, a.y, 0, b.y); pg.addColorStop(0, '#b38455'); pg.addColorStop(1, '#d1a577'); ctx.fillStyle = pg; ctx.fillRect(a.x, a.y, b.x - a.x, b.y - a.y);
    const c0 = proj(0, 0, 0);
    ell(c0.x, c0.y, (R + 0.34) * S, (R + 0.34) * S * KY, 'rgba(235,214,170,0.55)');   // the brushed ring of sand outside the bales
    ell(c0.x, c0.y, (R + 0.14) * S, (R + 0.14) * S * KY, '#d5ba86');
    const sg = ctx.createRadialGradient(c0.x, c0.y - S * 0.3, S * 0.2, c0.x, c0.y, R * S); sg.addColorStop(0, '#f6e4bc'); sg.addColorStop(0.7, '#e8cf9c'); sg.addColorStop(1, '#d9bd88'); ell(c0.x, c0.y, R * S, R * S * KY, sg);
    for (const rr2 of [0.55, 1.1, 1.65]) ell(c0.x, c0.y, rr2 * S, rr2 * S * KY, null, 'rgba(160,125,70,0.10)', 2);
    for (const s of specks) { const p = proj(s.x, s.y, 0); ctx.fillStyle = s.c; ctx.fillRect(p.x, p.y, 2, 1.5); }
    while (prints.length && prints[0].until <= time) prints.shift();
    for (const q of prints) { const p = proj(q.x, q.y, 0); for (const s2 of [-1, 1]) ell(p.x - Math.sin(q.a) * s2 * S * 0.2, p.y + Math.cos(q.a) * s2 * S * 0.2 * KY, S * 0.11, S * 0.06, `rgba(150,110,60,${Math.max(0, Math.min(0.3, (q.until - time) * 0.1))})`); }
    // straw bales: shadow, body, highlight
    const tw = Math.max(4, S * 0.11); ctx.setLineDash([S * 0.3, S * 0.045]);
    ell(c0.x, c0.y + 3, (R + 0.05) * S, (R + 0.05) * S * KY, null, '#7a5a22', tw); ell(c0.x, c0.y, (R + 0.05) * S, (R + 0.05) * S * KY, null, '#c9a352', tw * 0.8); ell(c0.x, c0.y - tw * 0.22, (R + 0.05) * S, (R + 0.05) * S * KY, null, 'rgba(255,240,190,0.55)', tw * 0.22); ctx.setLineDash([]);
    ctx.beginPath();
    for (let k=0;k<56;k++) {
      const angle=(k+.4)*TAU/56, x=Math.cos(angle), y=Math.sin(angle);
      const inner=(R+.05)*S-tw*.3, outer=inner+tw*.62;
      ctx.moveTo(c0.x+x*inner,c0.y+y*inner*KY);
      ctx.lineTo(c0.x+x*outer-y*1.3,c0.y+y*outer*KY+x*1.3);
    }
    ctx.strokeStyle='rgba(105,70,28,.63)'; ctx.lineWidth=1; ctx.stroke();
    { ctx.strokeStyle = '#c9a352'; ctx.lineWidth = tw * 0.8; for (const [ax, ay] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const a0 = Math.atan2(ay, ax), rr4 = R + 0.13; ctx.beginPath(); for (let k = -3; k <= 3; k++) { const a1 = a0 + k * 0.035, q2 = proj(Math.cos(a1) * rr4, Math.sin(a1) * rr4, 0); k === -3 ? ctx.moveTo(q2.x, q2.y) : ctx.lineTo(q2.x, q2.y); } ctx.stroke(); } }
    for (const s of [-1, 1]) { const q = proj(s * 2.85, -2.75, 0), u2 = S * 0.16; ctx.fillStyle = '#7a4a22'; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.fillRect(q.x - u2, q.y - u2 * 1.6, u2 * 2, u2 * 1.6); ctx.strokeRect(q.x - u2, q.y - u2 * 1.6, u2 * 2, u2 * 1.6); ell(q.x, q.y - u2 * 1.6, u2 * 0.95, u2 * 0.4, s < 0 ? '#fff' : '#9fd0ff', OUT, 1.5); }
    // judges in black at the back (only in a tournament hall)
    if (V) for (const s of [-1, 0, 1]) { const q = proj(s * 1.7, -2.95, 0), u3 = S * 0.17; ell(q.x, q.y + 2, u3 * 1.3, u3 * 0.4, '#5b2a86', OUT, 1.5); ctx.fillStyle = '#17171c'; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x - u3 * 1.1, q.y); ctx.lineTo(q.x + u3 * 1.1, q.y); ctx.lineTo(q.x + u3 * 0.6, q.y - u3 * 1.7); ctx.lineTo(q.x - u3 * 0.6, q.y - u3 * 1.7); ctx.closePath(); ctx.fill(); ctx.stroke(); ell(q.x, q.y - u3 * 2.3, u3 * 0.7, u3 * 0.7, '#eec9a0', OUT, 1.5); ell(q.x, q.y - u3 * 2.75, u3 * 0.65, u3 * 0.35, '#2a2130'); }
    ctx.fillStyle = '#fbf6ea'; for (const s of [-1, 1]) { const p = proj(s * 0.35, 0, 0); ctx.fillRect(p.x - 3, p.y - 0.45 * S * KY, 6, 0.9 * S * KY); }
    // prize banners carried round the ring before the bout
    if (phase === 'kensho' && ken) { const items = []; for (let i = 0; i < ken.n; i++) { const a = ken.t * 1.6 - i * 0.36; if (a < 0 || a > TAU) continue; const ang = -Math.PI / 2 - a, rr3 = R + 0.55; items.push({ x: Math.cos(ang) * rr3, y: Math.sin(ang) * rr3, i }); } items.sort((a2, b2) => a2.y - b2.y);
      for (const it of items) { const q = proj(it.x, it.y, 0), u = S * 0.13, col = ken.col[it.i] || ['#c0392b', '#fff'], st = Math.abs(Math.sin(time * 10 + it.i)) * u * 0.2; ell(q.x, q.y, u * 1.1, u * 0.35, 'rgba(0,0,0,0.25)'); ctx.fillStyle = '#2f4a7a'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(q.x - u * 0.8, q.y - st); ctx.lineTo(q.x + u * 0.8, q.y - st); ctx.lineTo(q.x + u * 0.5, q.y - u * 2 - st); ctx.lineTo(q.x - u * 0.5, q.y - u * 2 - st); ctx.closePath(); ctx.fill(); ctx.stroke(); ell(q.x, q.y - u * 2.5 - st, u * 0.5, u * 0.5, '#f3c9a0', OUT, 1.2);
        ctx.strokeStyle = '#5a3b22'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q.x + u * 0.6, q.y - u - st); ctx.lineTo(q.x + u * 0.6, q.y - u * 7 - st); ctx.stroke(); ctx.fillStyle = col[0]; ctx.fillRect(q.x + u * 0.6, q.y - u * 6.8 - st, u * 1.6, u * 4); ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; ctx.strokeRect(q.x + u * 0.6, q.y - u * 6.8 - st, u * 1.6, u * 4); ctx.fillStyle = col[1]; for (let k = 0; k < 4; k++) ctx.fillRect(q.x + u * 1.1, q.y - u * 6.3 + k * u * 0.85 - st, u * 0.6, u * 0.45); }
      text(ken.n + ' prize banner' + (ken.n > 1 ? 's' : ''), cx, H * 0.88, 13, '#ffd97a'); }
    if (V && V.tint) { ctx.fillStyle = V.tint; ctx.fillRect(0, 0, W, H); }
    if (V) { const td = tod();
      if (td < 0.45) { const k = 1 - td / 0.45; ctx.fillStyle = `rgba(200,225,255,${0.1 * k})`; ctx.fillRect(0, 0, W, H); ctx.fillStyle = `rgba(255,255,240,${0.07 * k})`; for (let i = 0; i < 3; i++) { const x0 = W * (0.05 + i * 0.2); ctx.beginPath(); ctx.moveTo(x0, 0); ctx.lineTo(x0 + W * 0.09, 0); ctx.lineTo(x0 + W * 0.42, top + S * 2); ctx.lineTo(x0 + W * 0.24, top + S * 2); ctx.closePath(); ctx.fill(); } }
      else if (td > 0.6) { const k = (td - 0.6) / 0.4, dg = ctx.createLinearGradient(0, 0, 0, c0.y); dg.addColorStop(0, `rgba(8,8,34,${0.5 * k})`); dg.addColorStop(0.75, `rgba(8,8,34,${0.3 * k})`); dg.addColorStop(1, 'rgba(8,8,34,0)'); ctx.fillStyle = dg; ctx.fillRect(0, 0, W, c0.y);
        ctx.fillStyle = `rgba(20,10,30,${0.22 * k})`; ctx.fillRect(0, c0.y + R * S * KY * 1.25, W, H);
        const lg = ctx.createRadialGradient(c0.x, c0.y, S * 0.3, c0.x, c0.y, R * S * 1.5); lg.addColorStop(0, `rgba(255,226,160,${0.2 * k})`); lg.addColorStop(1, 'rgba(255,226,160,0)'); ctx.fillStyle = lg; ctx.fillRect(c0.x - R * S * 1.6, c0.y - R * S * 1.2, R * S * 3.2, R * S * 2.4);
        for (let i = 0; i < 8; i++) { const x = W * (0.06 + i * 0.126), y = 8 + (i % 2) * 5; ell(x, y, 9, 9, `rgba(255,214,140,${0.16 * k})`); ell(x, y, 3.5, 3.5, `rgba(255,236,190,${0.75 * k})`); } } }
    if (!V) { // the practice hall: morning light through a high window, dust hanging in it
      ctx.fillStyle = 'rgba(255,238,200,0.06)'; ctx.beginPath(); ctx.moveTo(W * 0.02, 0); ctx.lineTo(W * 0.2, 0); ctx.lineTo(c0.x + R * S * 0.7, c0.y + R * S * KY * 0.5); ctx.lineTo(c0.x - R * S * 0.9, c0.y + R * S * KY * 0.5); ctx.closePath(); ctx.fill();
      motes(c0.x - R * S, 0, R * S * 1.6, c0.y, 12); return; }
    // light falling from the roof: a wide cone, a brighter core, a warm pool on the clay, and dust drifting up through it
    ctx.fillStyle = 'rgba(255,244,214,0.045)'; ctx.beginPath(); ctx.moveTo(cx - rw * 0.3, ry + 11); ctx.lineTo(cx + rw * 0.3, ry + 11); ctx.lineTo(c0.x + R * S * 1.05, c0.y); ctx.lineTo(c0.x - R * S * 1.05, c0.y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,244,214,0.04)'; ctx.beginPath(); ctx.moveTo(cx - rw * 0.16, ry + 11); ctx.lineTo(cx + rw * 0.16, ry + 11); ctx.lineTo(c0.x + R * S * 0.6, c0.y); ctx.lineTo(c0.x - R * S * 0.6, c0.y); ctx.closePath(); ctx.fill();
    { const pr = R * S * 0.9, pl = ctx.createRadialGradient(0, 0, 0, 0, 0, pr); pl.addColorStop(0, 'rgba(255,244,214,0.13)'); pl.addColorStop(1, 'rgba(255,244,214,0)'); ctx.save(); ctx.translate(c0.x, c0.y); ctx.scale(1, KY); ell(0, 0, pr, pr, pl); ctx.restore(); }
    motes(c0.x - R * S * 0.8, ry + 16, R * S * 1.6, c0.y - ry - 16, 14);
  }
  // dust in the light: each mote has a fixed column, rises slowly, sways, and fades in and out at the ends of its climb. Pure decoration, driven by the clock only.
  function motes(x0, y0, w, h, n) { if (reducedEffects() || h < 20) return; ctx.fillStyle = '#fff4d6'; for (let i = 0; i < n; i++) { const v = (i * 0.377 + time * (0.012 + (i % 3) * 0.006)) % 1, x = x0 + ((i * 0.618) % 1 + Math.sin(time * 0.6 + i * 2.1) * 0.03) * w, y = y0 + (1 - v) * h; ctx.globalAlpha = (0.12 + 0.2 * (0.5 + 0.5 * Math.sin(time * 1.7 + i * 1.3))) * Math.sin(Math.PI * v); ctx.fillRect(x, y, 1.6, 1.6); } ctx.globalAlpha = 1; }
  const tod = () => VEN < 0 ? 0.5 : BOUT.boss ? 1 : mode === 'basho' ? 0.55 + 0.45 * clamp(foeIdx / 14, 0, 1) : mode === 'career' ? clamp(BOUT.div / 6, 0, 1) * 0.85 + (BOUT.kensho >= 6 ? 0.15 : 0) : 0.8;
  let edgeWas = false, gaspT = -9;
  function gyTick(dt) {
    let tx = 0, ty = -1.5;
    if (g && phase === 'decision') { tx = GY.x; ty = GY.y; }
    else if (g && phase === 'bout' && P.launched && E.launched) {
      const mx = (P.x + E.x) / 2, my = (P.y + E.y) / 2; let ax = E.x - P.x, ay = E.y - P.y; const al = hyp(ax, ay) || 1; ax /= al; ay /= al; let bs = 1e9;
      for (const s of [1, -1]) { let x = mx - ay * s * 1.35, y = my + ax * s * 1.35; const r = hyp(x, y), lim = R - 0.35; if (r > lim) { x *= lim / r; y *= lim / r; }
        const sc = Math.max(0, 1.2 - Math.min(hyp(x - P.x, y - P.y), hyp(x - E.x, y - E.y))) * 5 + hyp(x - GY.x, y - GY.y) * 0.8 + y * 0.6; if (sc < bs) { bs = sc; tx = x; ty = y; } }
      for (const w of [P, E]) { const dx = GY.x - w.x, dy = GY.y - w.y, d = hyp(dx, dy) || 0.01; if (d < 1.05) { tx += dx / d * (1.05 - d) * 3 - dy / d * 0.4; ty += dy / d * (1.05 - d) * 3 + dx / d * 0.4; } }
      for (let it = 0; it < 3; it++) { const r = hyp(tx, ty), lim = R - 0.1; if (r > lim) { tx *= lim / r; ty *= lim / r; } for (const w of [P, E]) { const ex = tx - w.x, ey = ty - w.y, e = hyp(ex, ey) || 0.01; if (e < 1.05) { tx = w.x + ex / e * 1.05 - ey / e * 0.25; ty = w.y + ey / e * 1.05 + ex / e * 0.25; } } }
      const edge = P.edgeBrace || E.edgeBrace; if (edge && !edgeWas && time - gaspT > 1.6) { gaspT = time; sfx.gasp(); excite = Math.max(excite, 0.85); } edgeWas = edge;
    }
    const dx = tx - GY.x, dy = ty - GY.y, d = hyp(dx, dy), sp = Math.min(3.4, d * 5); if (d > 0.01) { GY.x += dx / d * sp * dt; GY.y += dy / d * sp * dt; } if (g && phase === 'bout') { for (let it = 0; it < 2; it++) { for (const w of [P, E]) { const ex = GY.x - w.x, ey = GY.y - w.y, e = hyp(ex, ey) || 0.01; if (e < 0.9) { GY.x = w.x + ex / e * 0.9; GY.y = w.y + ey / e * 0.9; } } const r2 = hyp(GY.x, GY.y), lim = R + 0.25; if (r2 > lim) { GY.x *= lim / r2; GY.y *= lim / r2; } } }
    GY.mv = lerp(GY.mv, clamp(sp / 1.6, 0, 1), 0.2);
  }
  function gyoji() {
    if (VEN < 0) return; // no referee in the practice ring
    const calling = gySay && time < gySay.until, rk = gyRank(), RC = GYR[rk], robe = rk === 4 ? '#5a2a86' : gyRobe;
    const p = proj(GY.x, GY.y, 0), u = S * 0.2, decided = dec && dec.shown && dec.d.W, side = decided ? (dec.d.W.x < (dec.d.L ? dec.d.L.x : 0) ? -1 : 1) : 1;
    const bob = (calling ? Math.abs(Math.sin(time * 16)) * u * 0.25 : Math.sin(time * 2) * u * 0.05) + Math.abs(Math.sin(time * 15)) * u * 0.45 * GY.mv;
    let tilt = Math.sin(time * 2) * 0.1 - 0.2; if (phase === 'shikiri' || (phase === 'bout' && !P.launched)) tilt = -1.0 + Math.sin(time * 1.5) * 0.04; if (decided) tilt = -1.2;
    ell(p.x, p.y, u * 1.2, u * 0.42, 'rgba(0,0,0,0.22)');
    const y = p.y - bob, step = Math.sin(time * 15) * u * 0.25 * GY.mv;
    // feet: white split-toe socks from Juryo up, bare feet and bare shins below
    for (const s2 of [-1, 1]) { const fx2 = p.x + s2 * u * 0.42 + s2 * step; if (rk === 0) { ctx.strokeStyle = '#f3d2ae'; ctx.lineWidth = u * 0.26; ctx.beginPath(); ctx.moveTo(fx2, y - u * 0.75); ctx.lineTo(fx2, y - u * 0.1); ctx.stroke(); ell(fx2, y - u * 0.05, u * 0.28, u * 0.14, '#f3d2ae', OUT, 1.2); } else ell(fx2, y - u * 0.05, u * 0.3, u * 0.15, '#fbf6ea', OUT, 1.2); }
    // robe: wide trousers and broad sleeves, tied up above the knee in the lower divisions
    const hem = rk === 0 ? y - u * 0.7 : y - u * 0.1, rg = ctx.createLinearGradient(0, y - u * 2.7, 0, hem); rg.addColorStop(0, shade(robe, 0.15)); rg.addColorStop(1, shade(robe, -0.2));
    ctx.fillStyle = rg; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(p.x - u * 1.2, hem); ctx.lineTo(p.x + u * 1.2, hem); ctx.lineTo(p.x + u * 0.6, y - u * 2.65); ctx.lineTo(p.x - u * 0.6, y - u * 2.65); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 1.2; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(p.x + k * u * 0.22, y - u * 2.5); ctx.lineTo(p.x + k * u * 0.4, hem - 2); ctx.stroke(); }
    ctx.fillStyle = shade(robe, -0.3); ctx.beginPath(); ctx.moveTo(p.x - u * 0.6, y - u * 2.6); ctx.lineTo(p.x - u * 1.45, y - u * 1.4); ctx.lineTo(p.x - u * 0.95, y - u * 1.1); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fbf6ea'; ctx.beginPath(); ctx.moveTo(p.x - u * 0.3, y - u * 2.65); ctx.lineTo(p.x, y - u * 2.0); ctx.lineTo(p.x + u * 0.3, y - u * 2.65); ctx.closePath(); ctx.fill();
    ctx.fillStyle = RC[1] === RC[0] ? shade(RC[0], -0.25) : RC[1]; ctx.fillRect(p.x - u * 0.85, y - u * 1.45, u * 1.7, u * 0.18);
    for (const [ox, oy] of [[-0.35, -2.15], [0.35, -2.15], [-0.75, -1.7], [0.75, -1.7]]) { ell(p.x + ox * u, y + oy * u, u * 0.13, u * 0.13, RC[0], OUT, 1); ell(p.x + ox * u, y + oy * u, u * 0.05, u * 0.05, RC[1]); }
    if (rk === 4) { ctx.fillStyle = '#20140f'; ctx.fillRect(p.x - u * 0.95, y - u * 1.55, u * 0.14, u * 0.6); ell(p.x - u * 0.88, y - u * 1.6, u * 0.11, u * 0.07, '#c9a352'); }
    // head and the lacquered hat with its cord
    ell(p.x, y - u * 3.2, u * 0.78, u * 0.78, '#f3d2ae', OUT); ell(p.x - u * 0.25, y - u * 3.15, 1.6, 2, OUT); ell(p.x + u * 0.25, y - u * 3.15, 1.6, 2, OUT);
    if (calling) ell(p.x, y - u * 2.85, u * 0.2, u * 0.16, '#7a2d2d');
    ctx.fillStyle = '#17171c'; ctx.beginPath(); ctx.moveTo(p.x - u * 0.62, y - u * 3.7); ctx.quadraticCurveTo(p.x - u * 0.7, y - u * 4.9, p.x + u * 0.05, y - u * 5.3); ctx.quadraticCurveTo(p.x + u * 0.55, y - u * 4.6, p.x + u * 0.62, y - u * 3.7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = RC[0]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x - u * 0.6, y - u * 3.6); ctx.quadraticCurveTo(p.x, y - u * 2.4, p.x + u * 0.6, y - u * 3.6); ctx.stroke();
    // arm and war fan: raised in profile at the line, swept toward the winner at the end
    ctx.save(); ctx.translate(p.x + side * u * 0.7, y - u * 2.0); ctx.scale(side, 1); ctx.rotate(tilt); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 1.5, 0); ctx.stroke(); ctx.strokeStyle = robe; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 1.5, 0); ctx.stroke();
    const fan = rk >= 3 ? '#e8b93a' : rk === 2 ? '#c9a352' : '#8a5a2b'; ell(u * 2.2, 0, u * 0.85, u * 0.62, fan, OUT); ell(u * 2.2, 0, u * 0.5, u * 0.34, rk >= 3 ? '#fff1b8' : shade(fan, 0.25)); ctx.strokeStyle = RC[0]; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(u * 1.4, 0); ctx.quadraticCurveTo(u * 1.3 + Math.sin(time * 4) * 3, u * 0.8, u * 1.5, u * 1.3); ctx.stroke(); ell(u * 1.5, u * 1.35, u * 0.1, u * 0.18, RC[0]);
    if (decided && dec.d.W && nEnv() > 0 && time - (dec.d.W.happyT || 0) > K0 + 0.2 && time - (dec.d.W.happyT || 0) < kenEnd() - 1.0) { ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; for (let i = 0; i < Math.min(6, 1 + BOUT.kensho); i++) { ctx.fillRect(u * 1.8 + i * 3, -u * 0.5 - i * 2, u * 0.9, u * 0.5); ctx.strokeRect(u * 1.8 + i * 3, -u * 0.5 - i * 2, u * 0.9, u * 0.5); } }
    ctx.restore();
    if (calling) { const bx = p.x, by = y - u * 6.4; ctx.font = '700 12px system-ui'; const tw2 = 82; ctx.fillStyle = '#fff'; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(bx, by, tw2 / 2, 13, 0, 0, TAU); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(bx - 5, by + 12); ctx.lineTo(bx, by + 20); ctx.lineTo(bx + 5, by + 12); ctx.fill(); ctx.fillStyle = OUT; ctx.textAlign = 'center'; ctx.fillText(gySay.t, bx, by + 4); }
  }
  /* figure pose: screen-space key points for one wrestler */
  const FLIP_T = 0.32; // ground contact coincides with the simulation thud, including during slow motion
  const flipBack = w => { if (w.state !== 'fall') return false; const k = w.fallKind; if (k !== 'flip' && k !== 'over') return false; const t = Math.min(1, w.fallT / FLIP_T), e = t * t * (3 - 2 * t); return Math.cos(e * Math.PI * (k === 'over' ? 1.5 : 1.22)) < 0; };
  const tumbleView = w => { if (w.state !== 'fall') return null; const k = w.fallKind; if (k !== 'flip' && k !== 'over') return null; const t = Math.min(1, w.fallT / FLIP_T), e = t * t * (3 - 2 * t), pitch = e * Math.PI * (k === 'over' ? 1.5 : 1.22), c = Math.cos(pitch); if (Math.abs(c) > 0.5) return null; return pitch < Math.PI ? 'top' : 'bot'; };
  function drawTB(w) { const p = w.pose, br = p.br, wide = w.wide || 1, SB = w.shp ? w.shp.belly : 1, skin = w.skin, sd = w.skinD || skin, sl = w.skinL || skin, belt = w.color || '#444', top = w.tb === 'top', fl = Math.sin(time * 16) * 0.12;
    xf(w, () => { ctx.save(); ctx.translate(p.cx, p.cy - br * 0.2);
      if (top) { // looking down on the crown of his head: shoulders, arms flung wide, belly beyond, belt as a far rim
        for (const s of [-1, 1]) { ctx.save(); ctx.rotate(s * (0.5 + fl)); ell(s * br * 1.15, -br * 0.1, br * 0.55, br * 0.24, skin, OUT, 3); ell(s * br * 1.62, -br * 0.1, br * 0.2, br * 0.2, skin, OUT, 3); ctx.restore(); }
        ell(0, br * 0.42, br * 0.92 * wide, br * 0.5, belt, OUT, 3); ell(0, br * 0.22, br * 1.0 * wide * SB, br * 0.72, sd, OUT, 4);
        const g1 = ctx.createRadialGradient(-br * 0.2, -br * 0.3, br * 0.1, 0, 0, br * 1.1); g1.addColorStop(0, sl); g1.addColorStop(0.6, skin); g1.addColorStop(1, sd); ell(0, -br * 0.05, br * 0.95 * wide, br * 0.62, g1, OUT, 4);
        ell(0, -br * 0.12, br * 0.5, br * 0.46, '#1c1c1c', OUT, 4); ell(0, -br * 0.12, br * 0.13, br * 0.2, '#2e2e2e', OUT, 2); ell(-br * 0.5, -br * 0.1, br * 0.1, br * 0.14, skin, OUT, 2); ell(br * 0.5, -br * 0.1, br * 0.1, br * 0.14, skin, OUT, 2);
      } else { // from underneath: the soles of both feet come at you, belt between the legs, belly behind
        const g2 = ctx.createRadialGradient(0, br * 0.1, br * 0.2, 0, 0, br * 1.2); g2.addColorStop(0, sd); g2.addColorStop(1, skin); ell(0, 0, br * 1.0 * wide * SB, br * 0.82, g2, OUT, 4);
        for (const s of [-1, 1]) { ell(s * br * 1.3, -br * 0.35 + s * fl * br, br * 0.2, br * 0.2, skin, OUT, 3); }
        ell(0, br * 0.02, br * 0.62 * wide, br * 0.44, belt, OUT, 3); ell(0, br * 0.02, br * 0.18, br * 0.4, w.colD || belt, OUT, 2);
        for (const s of [-1, 1]) { const fx0 = s * br * 0.62, fy0 = br * 0.42 + s * fl * br * 0.6; ell(fx0, fy0, br * 0.3, br * 0.44, sl, OUT, 4); ell(fx0, fy0 + br * 0.08, br * 0.17, br * 0.24, 'rgba(210,140,110,0.5)'); for (let i = -2; i <= 2; i++) ell(fx0 + i * br * 0.1, fy0 - br * 0.44 - (2 - Math.abs(i)) * br * 0.03, br * 0.065, br * 0.075, sl, OUT, 2); }
      }
      ctx.restore(); }); }
  // Resolve only after contact. The command wind-up stays independent of the eventual kimarite.
  const strokes = Object.create(null);
  function motion(names, duration, peak, yaw, pitch, sink, target) {
    const profile = { duration, peak, yaw, pitch, sink, target };
    for (const name of names.split(' ')) strokes[name] = profile;
  }
  // Extending palms: the rear shoulder stays home until the working palm meets the chest.
  motion('thrust tsukidashi tsukitaoshi', .24, .18, .42, .14, -.05, 'chest');
  motion('shove oshidashi oshitaoshi waridashi okuridashi', .34, .28, .14, .22, .10, 'both');
  motion('nodowa', .34, .26, .32, .15, -.12, 'chin');
  motion('gaburi yorikiri yoritaoshi okuritaoshi', .42, .35, .12, .23, .21, 'belt');
  motion('kimedashi kimetaoshi abisetaoshi ushiromotare', .48, .40, .18, .29, .24, 'clamp');
  // A chop folds over the nape. A pull draws the elbow past the ribs.
  motion('slap sokubiotoshi hatakikomi', .32, .28, .36, .22, .09, 'nape');
  motion('tug hikiotoshi hikkake okurihikiotoshi katasukashi', .40, .29, -.58, -.23, .12, 'draw');
  motion('tsukiotoshi makiotoshi', .40, .33, .64, .23, .18, 'nape');
  // A belt pivot turns the pelvis beneath the chest. An underarm throw rises from below.
  motion('uwatenage uwatedashinage harimanage okurinage', .48, .34, .96, .23, .18, 'draw');
  motion('shitatenage shitatedashinage sukuinage', .46, .38, -.86, -.14, -.11, 'scoop');
  motion('koshinage kubinage ipponzeoi', .54, .43, 1.22, .30, .29, 'shoulder');
  motion('kotenage tottari sakatottari kainahineri kotehineri amiuchi', .46, .36, .79, -.09, .12, 'clamp');
  motion('uwatehineri shitatehineri kubihineri tokkurinage gasshohineri osakate zubuneri uchimuso sotomuso', .46, .38, .88, .16, .10, 'twist');
  // Low trips skim the clay. A hook curls back. A thigh lift climbs under the opponent.
  motion('kekaeshi ketaguri susoharai kirikaeshi nimaigeri', .38, .32, -.44, -.10, .08, 'sweep');
  motion('sotogake uchigake chongake kawazugake okurigake nichonage', .47, .40, .62, .14, .09, 'hook');
  motion('kakenage yaguranage', .50, .40, .78, -.16, -.08, 'thigh');
  motion('ashitori watashikomi komatasukui sotokomata omata kozumatori tsumatori susotori mitokorozeme', .50, .39, .40, .29, .37, 'ankle');
  // Lifting extends the knees under a quiet head. A failed lift stays compressed.
  motion('lift tsuridashi tsuriotoshi tsukaminage okuritsuridashi okuritsuriotoshi', .55, .47, .15, -.20, -.28, 'scoop');
  motion('liftfail sabaori slam', .47, .43, .15, .20, .35, 'belt');
  motion('utchari yobimodoshi izori kakezori shumokuzori tasukizori sototasukizori tsutaezori', .55, .46, .69, -.38, .22, 'arch');
  // isamiashi, fumidashi, tsukite, tsukihiza, koshikudake and hansoku have no attacking stroke.
  function strokeAt(w, o) {
    if (!g || (phase !== 'bout' && phase !== 'replay') || !o || !w.launched || w.wind || w.state !== 'stand' || o.state !== 'stand' || w.outT || o.outT) return null;
    const profile = w.last && strokes[w.last.act];
    if (!profile) return null;
    const age = (g.t - w.last.t) / profile.duration;
    if (age < 0 || age >= 1) return null;
    const smooth = x => x*x*(3-2*x);
    const pulse = (v, apex) => v <= apex ? smooth(v/apex) : 1-smooth((v-apex)/(1-apex));
    const side = w.last.throwK || (['hook','sweep','thigh'].includes(profile.target) ? w.kickK : null) || (w.armSide < 0 ? 'l' : 'r');
    return { profile, side, drive: pulse(age, profile.peak), shoulder: pulse(age, profile.peak + .09), age };
  }
  function bodyPoint(pt, p, inverse = false) {
    if (Math.abs(p.rot) < .01) return pt;
    const a = inverse ? -p.rot : p.rot, x = pt.x-p.b.x, y = pt.y-p.b.y;
    return { x:p.b.x+x*Math.cos(a)-y*Math.sin(a), y:p.b.y+x*Math.sin(a)+y*Math.cos(a) };
  }
  function pose(w, o) {
    const b = proj(w.x, w.y, 0), br = w.rad * S * 1.16 * (1 + 0.085 * clamp(w.y / 2.275, -1.2, 1.2)), h = w.h, stroke = strokeAt(w, o);
    const entryAge = g && w.launched ? g.t - w.launchT : -1;
    const entry = entryAge >= 0 && entryAge < .28 && !stroke && (phase === 'bout' || phase === 'replay') ? Math.sin(Math.PI*entryAge/.28) : 0;
    const slip = w.launchStyle === 'henka' ? entry * Math.sign(-Math.sin(w.face)*w.vx + Math.cos(w.face)*w.vy) : 0;
    const twist = stroke ? stroke.profile.yaw * stroke.shoulder * (stroke.side === 'r' ? 1 : -1) : slip*.65;
    const fx_ = Math.cos(w.face+twist), fy = Math.sin(w.face+twist), rx = -fy, ry = fx_, hipX = Math.cos(w.face+twist*.32), hipY = Math.sin(w.face+twist*.32);
    const eo = v => 1 - (1 - v) * (1 - v), wE = w.wind ? eo(clamp(w.wind.t / Math.min(w.wind.dur, 0.22), 0, 1)) * (w.wind.dur > 0.2 ? 1 : 0.5) : 0; // anticipation snaps into the coil, then holds
    const breath = Math.sin(time * 2.2 + w.side * 1.7) * (0.011 + 0.02 * (w.tired || 0));
    const jig = (w.sq || 0) + 0.075 * wE + (w.state === 'stand' ? breath : 0), sqx = (1 + 0.14 * (1 - h)) * (1 + jig), sqy = (1 - 0.12 * (1 - h)) * (1 - jig) * (w.shp ? w.shp.tall : 1), sgF = w.nx >= 0 ? 1 : -1;
    let c_x = b.x + w.lx * S * 1.6 + (w.vrx || 0), c_y = b.y - br * (1.02 + 0.34 * h) + w.ly * S * KY * 1.6 + (w.vry || 0) + Math.sin(time * 3 + w.side) * 1.2;
    if (w.lifted > 0) c_y -= br * 0.55 + Math.sin(time * 14) * br * 0.03;
    if (w.leg > 0) c_x -= w.legSide * br * 0.3 * w.leg;
    if (w.mode && g && g.t - w.modeT < 0.1) { c_x += w.nx * br * 0.12; c_y += w.ny * br * 0.1; }
    let rot = clamp(w.lx * 1.2, -0.32, 0.32), aK = null, aA = 0;
    if (!w.launched && (phase === 'shikiri' || phase === 'bout')) { rot += 0.4 * sgF; c_y += br * 0.14; c_x += sgF * br * 0.12; }   // crouched at the line, fists down
    if (o && o.lifted > 0 && w.state === 'stand') { rot -= 0.22 * sgF; c_y -= br * 0.04; }                                       // leaning back under his weight
    if (entry && w.launchStyle === 'low') { c_y += br*.19*entry; rot += fx_*.16*entry; }
    if (entry && w.launchStyle === 'kachi') { c_y -= br*.10*entry; rot += fx_*.21*entry; }
    const shooting = Math.max(w.hl.shoot || 0, w.hr.shoot || 0);
    if (shooting > 0 && w.state === 'stand') { const dip = Math.sin(Math.PI*clamp(shooting/.6,0,1)); c_y += br*.19*dip; rot += fx_*.12*dip; }
    if (w.leg > 0) rot += 0.16 * w.leg * w.legSide;
    { const tip = g && w.state === 'stand' && w.launched ? hyp(w.lx, w.ly) / supOf(g, w) : 0, tg = phase === 'bout' ? Math.max(clamp((tip - 0.62) / 0.3, 0, 1), w.edgeBrace ? 0.7 : 0) : 0; w.teeter = lerp(w.teeter || 0, tg, 0.2);
      if (w.teeter > 0.05) { rot += Math.sin(time * 23 + w.side) * 0.13 * w.teeter; c_y += Math.sin(time * 31) * br * 0.03 * w.teeter; }
      const tired = phase === 'bout' && w.state === 'stand' ? clamp((0.38 - w.st) / 0.3, 0, 1) : 0; w.tired = tired; if (tired > 0) { c_y += (Math.sin(time * 8.5 + w.side) * 0.045 + 0.05) * br * tired; rot += 0.07 * tired * sgF; } }
    if (w.wind) {
      const sp = w.wind.sp, drive = CLS(sp) === 'F', low = sp.t === 'lift' || sp.t === 'trip';
      rot += Math.cos(w.face) * (drive ? -.32 : .26) * wE;
      c_y += br * (low ? .35 : drive ? .20 : .06) * wE;
      c_x += Math.cos(w.face) * br * (drive ? -.10 : .05) * wE;
    }

    { const f = w.ft, fz = f ? Math.max(f.l.z || 0, f.r.z || 0) : 0; if (fz > 0 && w.state === 'stand') { c_y -= fz * S * 0.3; rot += (f.l.z > f.r.z ? 1 : -1) * fz * 0.5; } } // the body rides an arc over each step
    if (stroke) { rot += Math.cos(w.face) * stroke.profile.pitch * stroke.drive; c_y += br * stroke.profile.sink * stroke.drive; }
    if (!stroke && w.anim) { const e = (time - w.anim.t0) / ((w.anim.d || 0.36) * clamp(0.85 + (w.mass - 120) / 260, 0.85, 1.12)); if (e >= 1) w.anim = null; else { const io = v => v * v * (3 - 2 * v), a = w.anim.hold ? (e < 0.25 ? eo(e / 0.25) : 1 - (e - 0.25) / 0.75 * 0.45) : (e < 0.24 ? eo(e / 0.24) : 1 - io((e - 0.24) / 0.76)) * (1 + 0.12 * Math.sin(e * 9) * (1 - e)), k = w.anim.k; aK = k; aA = a;
        rot += k === 'throw' ? a * 0.5 * w.anim.s : k === 'pull' ? -a * 0.32 * w.anim.s : k === 'sori' ? -a * 0.85 * w.anim.s : k === 'crush' ? a * 0.6 * w.anim.s : k === 'kick' ? -a * 0.18 * w.anim.s : a * 0.16 * w.anim.s;
        if (k === 'sori') c_y += a * br * 0.25; if (k === 'crush') { c_x += w.anim.s * a * br * 0.45; c_y += a * br * 0.25; } } }
    if (w.outT && w.state === 'stand') { const e = Math.min(1, (time - w.outT) / 0.8), sg3 = w.nx >= 0 ? 1 : -1, big = w.outBig ? 2.6 : 1; rot -= 0.35 * Math.sin(Math.PI * Math.min(1, e * 1.4)) * sg3 * (w.outBig ? 1.5 : 1); c_y -= Math.abs(Math.sin(e * Math.PI * (w.outBig ? 1 : 2))) * br * 0.18 * big * (1 - e * 0.5); c_y += e * br * 0.25; if (e >= 1 && time - w.outT > 1.6) rot += 0.35 * sg3; }
    if (phase === 'decision' && dec && dec.shown && dec.t > 1.9 && w === dec.d.L && w.state === 'stand') { const e = clamp((dec.t - 1.9) / 0.4, 0, 1) * clamp((3.3 - dec.t) / 0.3, 0, 1); rot += 0.42 * e * sgF; c_y += br * 0.12 * e; }
    if (w.happy && time - (w.happyT || 0) > K0) { const ht = time - w.happyT; if (ht < kenEnd()) c_y += br * 0.34 * Math.min(1, (ht - K0) * 3.5) * Math.min(1, (kenEnd() - ht) * 3.5); }
    if (w.bowK) { const sgb = Math.cos(w.face) >= 0 ? 1 : -1; rot += 0.5 * w.bowK * sgb; c_y += br * 0.1 * w.bowK; } // jump, then squat for the envelopes, then stand tall
    const p = { b, br, fx: fx_, fy, rx, ry, sqx, sqy, cx: c_x, cy: c_y, hr: br * 0.6, rot, aK, aA, sgF, stroke, hipX, hipY };
    p.hx = c_x + fx_ * br * 0.12 + (w.vhx || 0) + clamp(w.lagx || 0, -br * 0.2, br * 0.2); p.hy = c_y - br * 1.0 * sqy + fy * br * 0.08 + (w.vhy || 0) + clamp(w.lagy || 0, -br * 0.1, br * 0.12);
    p.sh = k => { const s = k === 'r' ? 1 : -1; return { x: c_x + rx * s * br * 0.8 * sqx + fx_ * br * 0.12, y: c_y - br * 0.42 + ry * s * br * 0.8 * KY * 0.55 + fy * br * 0.12 * KY }; };
    p.belt = (k, pos) => { const s = k === 'r' ? 1 : -1, a = pos === 'in' ? 0.52 : 1.0, fw = pos === 'in' ? 0.6 : -0.05; return { x: c_x - hipY * s * br * a + hipX * br * fw, y: c_y + br * 0.45 + (hipX * s * br * a + hipY * br * fw) * KY * 0.55 }; };
    p.chest = { x: c_x + fx_ * br * 0.5, y: c_y - br * 0.25 + fy * br * 0.5 * KY * 0.55 };
    p.hip = k => { const s = k === 'r' ? 1 : -1; return { x: c_x - hipY * s * br * 0.42, y: c_y + br * 0.55 + hipX * s * br * 0.42 * KY * 0.5 }; };
    p.st = w.rad * (0.62 + 0.22 * (1 - h));
    p.footW = k => { const f = w.ft && w.ft[k]; return f ? { x: f.x, y: f.y, z: f.z } : { x: w.x + rx * (k === 'r' ? 1 : -1) * p.st, y: w.y + ry * (k === 'r' ? 1 : -1) * p.st, z: 0 }; };
    return p;
  }
  // planted feet: a foot stays where it was put until the body has moved far enough, then it steps
  function stepFeet(w, dt) {
    const fx_ = Math.cos(w.face), fy = Math.sin(w.face), rx = -fy, ry = fx_, st = w.rad * (0.62 + 0.22 * (1 - w.h)), sp = hyp(w.vx, w.vy);
    if (!w.ft) w.ft = { l: { t: -1 }, r: { t: -1 } };
    const free = w.state !== 'stand' || w.lifted > 0 || w.leg > 0 || phase === 'walk' || phase === 'reset';
    for (const k of ['l', 'r']) {
      const s = k === 'r' ? 1 : -1, f = w.ft[k], ot = w.ft[OTH[k]], ix = w.x + rx * s * st + w.vx * 0.09, iy = w.y + ry * s * st + w.vy * 0.09;
      if (f.x == null || free) { if (phase === 'walk' || phase === 'reset') { const ph = time * 9 + (s > 0 ? 0 : Math.PI); f.x = ix + fx_ * Math.sin(ph) * 0.1; f.y = iy; f.z = Math.max(0, Math.cos(ph)) * 0.06; } else { f.x = ix; f.y = iy; f.z = 0; } f.t = -1; continue; }
      const err = hyp(ix - f.x, iy - f.y);
      if (f.t >= 0) { const dur = clamp(0.16 - sp * 0.03, 0.07, 0.16); f.t += dt / dur; const e = Math.min(1, f.t), q = e * e * (3 - 2 * e); f.x = lerp(f.sx, ix, q); f.y = lerp(f.sy, iy, q); f.z = Math.sin(Math.PI * e) * (0.07 + Math.min(0.08, sp * 0.04)); if (e >= 1) { f.t = -1; f.z = 0; if (sp > 1.3) puff(f.x, f.y, 2); } }
      else if (err > 0.5) { f.x = ix; f.y = iy; }
      else if (err > 0.15 && ot.t < 0) { f.t = 0; f.sx = f.x; f.sy = f.y; }
    }
    { const d2 = Math.min(dt, 0.03), tx = -w.vx * S * 0.03, ty = Math.abs(w.sqv || 0) * 0.6; w.lagvx = (w.lagvx || 0) + (-150 * ((w.lagx || 0) - tx) - 10 * (w.lagvx || 0)) * d2; w.lagx = (w.lagx || 0) + w.lagvx * d2; w.lagvy = (w.lagvy || 0) + (-150 * ((w.lagy || 0) - ty) - 11 * (w.lagvy || 0)) * d2; w.lagy = (w.lagy || 0) + w.lagvy * d2; }
    // belly and body spring after a hit
    w.sqv = (w.sqv || 0) + (-220 * (w.sq || 0) - 13 * (w.sqv || 0)) * Math.min(dt, 0.03); w.sq = clamp((w.sq || 0) + w.sqv * Math.min(dt, 0.03), -0.22, 0.22);
  }
  function footPt(w, o, k) {
    const f = w.pose.footW(k), s = k === 'r' ? 1 : -1;
    if (w.leg > 0 && s === w.legSide) { f.z += 0.8 * w.leg; f.x += w.pose.rx * s * 0.25 * w.leg; f.y += w.pose.ry * s * 0.25 * w.leg; }
    if (w.lifted > 0) f.z += 0.32 + Math.sin(time * 20 + s) * 0.05;
    if (w.state === 'fall') { const t = Math.min(1, w.fallT / 0.32), fk = w.fallKind; if (fk === 'legs') f.z += (k === 'r' ? 0.75 : 0.35) * Math.sin(Math.PI * Math.min(1, t * 0.8)) + 0.15 * t; else if (fk === 'back' || fk === 'crushb' || fk === 'sit') f.z += 0.3 * t; }
    const stroke = w.pose.stroke, target = stroke && stroke.profile.target;
    if (stroke && k === stroke.side && ['thigh','hook','sweep'].includes(target)) {
      const to = o.pose.footW(OTH[k]), a = stroke.drive, arc = Math.sin(Math.PI * stroke.age);
      const curl = target === 'hook' ? .19 * arc : target === 'sweep' ? -.13 * arc : 0;
      f.x = lerp(f.x,to.x,a) + w.pose.rx*s*curl;
      f.y = lerp(f.y,to.y,a) + w.pose.ry*s*curl;
      f.z += (target === 'thigh' ? .42 : target === 'hook' ? .18 : .065)*arc;
    } else if (!stroke && w.kickT > 0 && k === w.kickK && o) { const e = Math.sin(Math.PI * (1 - w.kickT / 0.3)), t = o.pose.footW(OTH[k]); f.x = lerp(f.x, t.x, e); f.y = lerp(f.y, t.y, e); f.z += 0.1 * e; }
    const pt = proj(f.x, f.y, f.z);
    return w.state === 'stand' && !w.outT ? bodyPoint(pt, w.pose, true) : pt;
  }
  const lp = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  // an arm is only so long: whatever a hand is aiming at, it never reaches further than this from its shoulder
  function handPt(w, o, k) { const r = handPt0(w, o, k); if (!r) return r; const sh = w.pose.sh(k), dx = r.x - sh.x, dy = r.y - sh.y, d = Math.hypot(dx, dy), mx = w.pose.br * 2.4; return d > mx ? Object.assign({}, r, { x: sh.x + dx / d * mx, y: sh.y + dy / d * mx }) : r; }
  function handPt0(w, o, k) {
    const p = w.pose, q = o.pose, hd = hand(w, k), s = k === 'r' ? 1 : -1, sh = p.sh(k), ok = OTH[k], br = p.br, fw = p.sgF;
    const idle = { x: sh.x + p.fx * br * 0.5 + p.rx * s * br * 0.12, y: sh.y + br * 0.4 + p.fy * br * 0.5 * KY };
    const flail = (sp2, amp) => ({ x: sh.x + s * br * 0.6 * Math.cos(time * sp2 + s * 2), y: sh.y - br * amp + Math.sin(time * sp2 + s) * br * 0.35 });
    if (w.state === 'fall') { const fk = w.fallKind, t = Math.min(1, w.fallT / 0.32); if (fk === 'face' || fk === 'knee') return { x: sh.x + (w.faceSg || 1) * br * 0.9, y: sh.y + br * 0.3 * t }; if (t >= 1) return { x: sh.x + s * br * 0.7, y: sh.y - br * 0.2 }; return flail(14, 0.4); }
    if (w.outT) return time - w.outT > 1.6 ? { x: sh.x + fw * br * 0.2, y: sh.y + br * 0.85 } : flail(16, 0.7);
    if (w.happy && time - (w.happyT || 0) > K0 && time - w.happyT < kenEnd() && k === 'r') { const ke = kenEnd(), one = nEnv() === 0, ph = Math.min(0.999, (time - w.happyT - K0 - 0.5) / (one ? 0.5 : ke - K0 - 1.5)) * (one ? 0.34 : 1); if (ph < 0) return { x: sh.x + fw * br * 0.5, y: sh.y + br * 0.5 }; if (!one && time - w.happyT > ke - 1.0) return { x: sh.x + fw * br * 0.9, y: sh.y + br * 0.1 }; const stp = Math.min(2, Math.floor(ph * 3)), dxs = [-0.35, 0.35, 0][stp]; return { x: sh.x + fw * br * 0.75 + dxs * br, y: sh.y + br * (0.05 + 0.4 * Math.abs(Math.sin(ph * 3 * Math.PI))) }; } // three chops: left, right, centre
    if (w.happy) { if (time - (w.happyT || 0) > 1.3) return { x: sh.x + s * br * 0.55 * (p.fy > -0.2 ? 1 : 0.4) + fw * br * 0.1, y: sh.y + br * 0.62 }; return { x: sh.x + s * br * 0.5, y: sh.y + br * 0.55 }; }
    if (w.leg > 0) return p.hip(k);                                                                           // hands on knees for the stomp
    if (w.saltT > 0 && k === 'r') { const e = Math.sin(Math.PI * (1 - w.saltT / 0.4)); return { x: idle.x + fw * br * 0.9 * e, y: idle.y - br * 1.5 * e }; }
    if (phase === 'ritual' || phase === 'walk') { if (w.armT > 0) { const e = Math.sin(Math.PI * (1 - w.armT / 0.18)); return lp(idle, { x: p.cx + p.fx * br * 0.6, y: p.cy - br * 0.2 }, e); } return idle; }
    if (!w.launched) return { x: sh.x + fw * br * 0.55, y: p.b.y - br * 0.1 + (s < 0 ? 0 : br * 0.05) };          // fists on the clay
    // follow-through once he is going down: each kind of finish holds its own pose
    if (o.state === 'fall' && p.aK) {
      const a = p.aA, ob = q.b;
      if (p.aK === 'throw') return lp(idle, { x: lerp(sh.x, ob.x, 0.55), y: p.b.y - br * 0.45 + s * br * 0.08 }, a);
      if (p.aK === 'pull') return lp(idle, { x: sh.x + fw * br * 0.55, y: sh.y + br * 0.95 }, a);
      if (p.aK === 'sori') return lp(idle, { x: sh.x - fw * br * 0.7, y: sh.y - br * 0.9 }, a);
      if (p.aK === 'crush') return lp(idle, { x: lerp(sh.x, ob.x, 0.7), y: lerp(sh.y, ob.y, 0.6) }, a);
      if (p.aK === 'kick') return lp(idle, { x: sh.x + fw * br * 0.8, y: sh.y + br * 0.2 }, a);
      return lp(idle, { x: sh.x + fw * br * 1.35, y: sh.y + br * 0.05 + s * br * 0.06 }, a);
    }
    if (o.outT && p.aK) return lp(idle, { x: sh.x + fw * br * 1.3, y: sh.y + br * 0.05 + s * br * 0.06 }, p.aA);
    const contact = pt => bodyPoint(bodyPoint(pt, q), p, true);
    if (hd.g) return contact(q.belt(ok, hd.pos));
    if ((w.teeter || 0) > 0.35 && !(w.armT > 0)) { const a = time * 15 * s + s; return { x: sh.x + Math.cos(a) * br * 0.75, y: sh.y - br * 0.35 + Math.sin(a) * br * 0.65 }; } // windmilling for balance
    if (hd.mk > 0) {
      const e = clamp(1-hd.mk/.45,0,1), arc = Math.sin(Math.PI*e);
      const wrist = lp(contact(q.belt(ok,'out')), contact(q.belt(ok,'in')), e*e*(3-2*e));
      return { x:wrist.x-p.fx*br*.42*arc, y:wrist.y+br*.33*arc };
    }
    if (hd.reach > 0) return lp(idle, contact(q.belt(ok, 'in')), Math.min(1, hd.reach / 0.34));
    if (w.ott && w.ott[k]) return { x: lerp(sh.x, q.sh(ok).x, 0.8), y: q.sh(ok).y + br * 0.35 };                 // clamping his arm
    if (w.mode && g.t - w.modeT < 0.1) { if (w.mode === 'kime') return q.sh(ok); return { x: q.chest.x - q.rx * s * q.br * 0.35, y: q.chest.y - q.br * 0.05 }; }
    if (p.stroke) {
      const {profile, side, shoulder:a, age} = p.stroke, t = profile.target;
      if (k !== side && !['both','clamp','belt','arch','twist'].includes(t))
        return lp(idle, { x:sh.x-p.fx*br*.12, y:sh.y+br*.32 }, a);
      let aim = q.chest;
      if (t === 'chin') aim = { x:q.hx, y:q.hy+q.hr*.74 };
      if (t === 'nape' || t === 'twist') aim = { x:q.hx+q.rx*s*q.hr*.4, y:q.hy+q.hr*(age-.18) };
      if (['belt','scoop','thigh','hook','sweep','arch'].includes(t)) aim = q.belt(ok,'in');
      if (t === 'shoulder' || t === 'clamp') aim = q.sh(ok);
      if (t === 'ankle') aim = { x:q.hip(ok).x, y:lerp(q.hip(ok).y,q.b.y,.7) };
      if (t === 'draw') return lp(idle, lp(contact(q.belt(ok,'out')), p.hip(k), Math.min(1,age*2)), a);
      return lp(idle,contact(aim),a);
    }
    if (w.armT > 0 && (w.armBoth || w.armSide === s)) {
      const e = Math.sin(Math.PI * (1 - w.armT / 0.18)), la = w.last.act, fresh = g.t - w.last.t < 0.3;
      if (fresh && (la === 'slap' || la === 'sokubiotoshi')) return lp({ x: q.hx, y: q.hy - q.hr * 1.4 }, { x: q.hx - fw * q.hr * 0.3, y: q.hy + q.hr * 0.9 }, 1 - w.armT / 0.18); // chop down on his head and shoulders
      if (fresh && la === 'nodowa') return lp(idle, { x: q.hx - fw * q.hr * 0.75, y: q.hy + q.hr * 0.55 }, e);                                                    // hand under his chin
      return lp(idle, { x: q.chest.x - q.rx * s * q.br * 0.25, y: q.chest.y - q.br * 0.3 }, e);
    }
    if (w.wind) {
      const sp = w.wind.sp, e = clamp(w.wind.t / w.wind.dur,0,1);
      if (sp.k && sp.k !== k) return idle;
      const high = sp.t === 'slap' || sp.t === 'swat' || sp.t === 'nodowa';
      const low = sp.t === 'trip' || sp.t === 'lift';
      return { x:idle.x - p.fx*br*(low ? -.16 : .32)*e, y:idle.y + br*(high ? -.79 : low ? .32 : -.13)*e };
    }
    const tip = g ? hyp(w.lx, w.ly) / supOf(g, w) : 0;
    if (w.stagger > 0 || tip > 0.78) return flail(18, 0.3);                                                    // windmilling to stay up
    if (w.open > 0) return { x: sh.x + fw * br * 0.15, y: sh.y + br * 0.85 };                                   // arms hanging
    if (w.h >= 0.62) return { x: sh.x + s * br * 0.45 + fw * br * 0.25, y: sh.y - br * 0.2 };                   // stood up, arms pried wide
    if (w.brace) return { x: idle.x + p.rx * s * br * 0.15, y: idle.y + br * 0.1 };
    return idle;
  }
  function xf(w, fn) { // body transform: balance tilt while standing, and a distinct fall for each kind of finish
    const p = w.pose;
    if (w.state !== 'fall') {
      const o = w === P ? E : P; let rot = p.rot, mx = 0, my = 0;
      if (o && o !== w && o.state === 'fall') { const m = finFollow(finProfile(o.fallKind, o.fallTech), o.fallT), to = o.pose.b.x >= p.b.x ? 1 : -1; rot += m.ang * to; mx = m.step * to * p.br; my = m.dip * p.br; }
      else if (w.outT) rot += finOut(time - w.outT, w.outBig) * (w.x >= 0 ? 1 : -1);
      if (Math.abs(rot) < 0.01 && !mx && !my) { fn(); return; } ctx.save(); ctx.translate(p.b.x + mx, p.b.y + my); ctx.rotate(rot); ctx.translate(-p.b.x, -p.b.y); fn(); ctx.restore(); return;
    }
    const k = w.fallKind || 'twist', TD = k === 'flip' || k === 'over' ? FLIP_T : 0.32, t = Math.min(1, w.fallT / TD), br = p.br, sg = w.fallSg || 1, fs = w.faceSg || 1, hop = Math.sin(Math.PI * t), bx = p.b.x, by = p.b.y, piv = br * 0.9;
    let tx = w.fdx * br * 0.5 * t, ty = w.fdy * br * 0.4 * t * KY, ang = 0, sx = 1, sy = 1, lift = 0;
    let pitch = 0, rim = 0; const depth = clamp((Math.abs(w.fdy) - 0.25) / 0.6, 0, 1), eio = t * t * (3 - 2 * t);
    // thrown: he tumbles in depth, not like a card on a table. The body pitches over (foreshortens, passes edge-on, comes up inverted) while it turns a little in the picture plane and swells toward the camera at the top of the arc.
    if (k === 'flip') { pitch = eio * Math.PI * 1.22; ang = t * 1.5 * sg; lift = hop * br * 1.25; tx = w.fdx * br * 0.9 * t; }
    else if (k === 'over') { pitch = eio * Math.PI * 1.5; ang = -t * 1.7 * fs; lift = hop * br * 2.0; tx = fs * br * 1.5 * t; }
    else if (k === 'face') { ang = t * 1.5 * fs; lift = hop * br * 0.2; tx = fs * br * 1.0 * t; }             // pulled down: face first, sliding forward
    else if (k === 'back' || k === 'legs') { ang = -t * 1.5 * fs; lift = hop * br * (k === 'legs' ? 0.5 : 0.15); tx = -fs * br * 0.6 * t; }  // onto his back, feet in the air
    else if (k === 'crushb') { ang = -t * 1.5 * fs; tx = -fs * br * 0.4 * t; sy = 1 - 0.12 * t; }               // crushed flat under the winner
    else if (k === 'twist') { ang = t * 1.35 * sg; sx = Math.cos(t * Math.PI * 1.5); sx = Math.sign(sx || 1) * Math.max(0.42, Math.abs(sx)); lift = -br * 0.15 * t; }  // corkscrews down
    else if (k === 'knee') { ang = t * 0.3 * fs; lift = -br * 0.5 * t; sy = 1 - 0.22 * t; }                    // forced onto his knees
    else if (k === 'sit') { ang = -t * 0.4 * fs; lift = -br * 0.45 * t + hop * br * 0.2; }                     // hops, then sits
    else if (k === 'slam') { ang = -t * 1.5 * fs; lift = br * 0.9 * (1 - t) * (1 - t); sy = t >= 1 ? 0.85 : 1; } // dropped from the lift
    if (pitch) { const c = Math.cos(pitch), per = 1 + 0.3 * hop; rim = clamp(1 - Math.abs(c) / 0.38, 0, 1); sy = Math.max(0.34, Math.abs(c)) * per; sx = per; if (c < 0) ang += Math.PI; if (w.tb) { sy = per; rim = 0; if (c < 0) ang -= Math.PI; } } // past edge-on you see his back, upside down: the pose itself is redrawn from behind
    else if (depth > 0 && (k === 'face' || k === 'back' || k === 'legs' || k === 'crushb' || k === 'slam')) { ang *= 1 - 0.75 * depth; sy *= 1 - 0.5 * depth * eio; ty += Math.sign(w.fdy) * br * 0.55 * depth * eio; sx *= 1 + 0.08 * depth * eio; } // falling toward or away from the camera: he foreshortens instead of pivoting sideways
    else if (k === 'twist') { const per = 1 + 0.1 * hop; sy *= per; rim = clamp(1 - Math.abs(sx) / 0.45, 0, 1) * 0.8; }
    if (w.fallT > TD) { const e = w.fallT - TD, bnc = Math.abs(Math.sin(e * 16)) * Math.exp(-e * 9); lift += bnc * br * 0.22; sy *= 1 - 0.12 * Math.exp(-e * 14); sx *= 1 + 0.08 * Math.exp(-e * 14) * Math.sign(sx || 1); }
    if (pitch && t < 1 && fn.ghost !== false && !w._gh) { w._gh = 1; for (const [dtk, al] of [[0.16, 0.12], [0.08, 0.2]]) { const t2 = Math.max(0, t - dtk), h2 = Math.sin(Math.PI * t2), tx2 = (k === 'flip' ? w.fdx * br * 0.9 : fs * br * 1.5) * t2, l2 = h2 * br * (k === 'flip' ? 1.25 : 2.0); ctx.save(); ctx.globalAlpha = al; ell(bx + tx2, by - l2 - piv, br * 0.95, br * 0.8, w.skin || '#f0c9a0'); ctx.restore(); } } // two fading after-images along the arc
    if (lift > 2) { const sh = clamp(1 - lift / (br * 2.6), 0.35, 1); ctx.save(); ctx.globalAlpha = 0.22 * sh; ell(bx + tx, by + ty, br * 1.15 * sh, br * 0.4 * sh, '#000'); ctx.restore(); } // his shadow stays on the clay and shrinks as he leaves it
    if (rim > 0.05) { // edge-on: you see the thickness of the body, belt and all
      ctx.save(); ctx.translate(bx + tx, by + ty - lift - piv); ctx.rotate(ang); ctx.globalAlpha = Math.min(1, rim * 1.4); const th = br * 0.5 * rim, vert = k === 'twist';
      ell(0, 0, vert ? th : br * 1.02, vert ? br * 0.95 : th, w.skinD || '#d9a878', OUT, 3); ell(vert ? 0 : 0, vert ? br * 0.28 : 0, vert ? th * 0.95 : br * 0.5, vert ? br * 0.2 : th * 0.9, w.colD || w.color || '#333', OUT, 2); ctx.restore(); }
    ctx.save(); ctx.translate(bx + tx, by + ty - lift - piv); ctx.rotate(ang); ctx.scale(sx, sy); ctx.translate(-bx, -by + piv); fn(); ctx.restore();
  }
  function limb(a, b, bend, wd, col, oc, len, taper) { // two bones with a joint; the upper bone is thicker
    const dx = b.x - a.x, dy = b.y - a.y, d = hyp(dx, dy) || 1e-6, L = Math.max(len || d * 1.08, d * 1.02) / 2, hgt = Math.sqrt(Math.max(0, L * L - d * d / 4));
    let px = -dy / d, py = dx / d; if (px * bend.x + py * bend.y < 0) { px = -px; py = -py; }
    const jx = (a.x + b.x) / 2 + px * hgt, jy = (a.y + b.y) / 2 + py * hgt, tp = taper || 1.25;
    // each bone is a tapered round solid: thick at the root, narrower at the joint, narrowest at the wrist or ankle, and lit from the upper left like the body
    const rA = wd * tp / 2, rJ = wd * (0.5 + (tp - 1) * 0.15), rB = wd * 0.43, ex = oc ? 3.5 : 2.2, lit = wd > 5;
    bone(a.x, a.y, rA, jx, jy, rJ, col, oc || OUT, ex, lit, null, null); bone(jx, jy, rJ, b.x, b.y, rB, col, oc || OUT, ex, lit, a.x - jx, a.y - jy);
  }
  // One bone, drawn in its own frame: origin at the thick end, x along the bone, one unit = the thick radius. The path is built once and then outlined, filled and lit as it stands,
  // and the two light ramps (lit side up, lit side down) are made once and reused, so nothing is allocated per frame.
  // A lower bone is given the vector back to the limb's root (ux, uy). It is left open where it meets the upper bone, and its outline starts late on the inside of the bend, so no line crosses the joint.
  function bone(x1, y1, r1, x2, y2, r2, col, oc, ex, lit, ux, uy) {
    const dx = x2 - x1, dy = y2 - y1, d = hyp(dx, dy) || 1e-6, sc = Math.max(0.1, r1), dd = d / sc, rr = Math.max(0.02, r2 / sc), low = ux != null; let tn = 0, tq = 0;
    if (low) { const ul = hyp(ux, uy) || 1e-6, sn = (uy * dx - ux * dy) / (d * ul), cs = (ux * dx + uy * dy) / (d * ul), ti = Math.min(dd, cs > 0 ? 1.1 : 1.1 * Math.min(1, Math.abs(sn))); if (sn < 0) tn = ti; else tq = ti; }
    ctx.save(); ctx.translate(x1, y1); ctx.rotate(Math.atan2(dy, dx)); ctx.scale(sc, sc); ctx.beginPath();
    if (low) { ctx.moveTo(tn, -(1 + (rr - 1) * tn / dd)); ctx.arc(dd, 0, rr, -Math.PI / 2, Math.PI / 2); ctx.lineTo(tq, 1 + (rr - 1) * tq / dd); }
    else { ctx.arc(0, 0, 1, Math.PI / 2, Math.PI * 1.5); ctx.arc(dd, 0, rr, -Math.PI / 2, Math.PI / 2); ctx.closePath(); }
    ctx.lineCap = 'butt'; ctx.lineJoin = 'round'; ctx.lineWidth = 2 * ex / sc; ctx.strokeStyle = oc; ctx.stroke();
    if (low) { ctx.lineTo(0, 1); ctx.lineTo(0, -1); }
    ctx.fillStyle = col; ctx.fill();
    if (lit) {
      if (!bone.G) { bone.G = []; for (const s of [1, -1]) { const q = ctx.createLinearGradient(0, -s, 0, s); q.addColorStop(0, 'rgba(255,255,255,0.3)'); q.addColorStop(0.42, 'rgba(255,255,255,0)'); q.addColorStop(0.6, 'rgba(40,10,20,0)'); q.addColorStop(1, 'rgba(40,10,20,0.3)'); bone.G.push(q); } }
      ctx.fillStyle = bone.G[0.8 * dx - 0.6 * dy > 0 ? 0 : 1]; ctx.fill();
    }
    ctx.restore();
  }
  // a shaded ball with a coloured rim; the highlight is one unit gradient, made once and scaled into place
  function orb(x, y, r, c, oc, ow) {
    ell(x, y, r + ow, r + ow, oc); ell(x, y, r, r, c);
    if (!orb.G) { orb.G = ctx.createRadialGradient(-0.35, -0.42, 0.1, 0, 0, 1.05); orb.G.addColorStop(0, 'rgba(255,255,255,0.3)'); orb.G.addColorStop(0.45, 'rgba(255,255,255,0)'); orb.G.addColorStop(0.7, 'rgba(40,10,20,0)'); orb.G.addColorStop(1, 'rgba(40,10,20,0.3)'); }
    ctx.save(); ctx.translate(x, y); ctx.scale(Math.max(0.1, r), Math.max(0.1, r)); ctx.beginPath(); ctx.arc(0, 0, 1, 0, TAU); ctx.fillStyle = orb.G; ctx.fill(); ctx.restore();
  }

  // A thrown or falling wrestler is built from solids (spheres and round limbs) and turned in three dimensions,
  // so every angle on the way over is a real view of the body: front, side, back, top of the head, soles of the feet.
  // One head for every state: a solid skull with hair, topknot, ears and trait, and a face that sits on its surface and turns away with it.
  function head3(x, y, hr, F, Rt, U, w, landed) {
    const pt = (f, s, u2) => { const a = F[0] * f + Rt[0] * s + U[0] * u2, b2 = F[1] * f + Rt[1] * s + U[1] * u2, c = F[2] * f + Rt[2] * s + U[2] * u2, l = Math.hypot(f, s, u2) || 1; return { x: x + a * hr, y: y + b2 * hr * KY - c * hr, d: b2 + 0.5 * c, v: (b2 * 0.894 + c * 0.447) / l }; };
    const hair = '#1d1a1f', its = [], add = (f, s, u2, r, c, tag) => { const q = pt(f, s, u2); q.r = r * hr; q.c = c; q.tag = tag; its.push(q); }, tr = w.trait;
    add(0, 0, 0, 1, w.skin, 'S'); add(-0.36, 0, 0.26, 0.95, hair); add(-0.62, 0, 1.16, 0.3, hair); add(-0.18, 0, 1.1, 0.2 * (w.sek ? 1.4 : 1), '#2c272e'); for (const s of [-1, 1]) add(0.02, s * 0.96, -0.05, 0.17, w.skinD || w.skin);
    { const fruit = { mikan: '#f08a24', yuzu: '#f2cf3a', peach: '#f7a8b8', dango: '#f4e6c8' }[tr], ear = { cat: hair, rabbit: '#fbf6ea', fox: '#e8932b', panda: '#2a2130' }[tr];
      if (fruit) { add(-0.3, 0, 1.52, 0.3, fruit); add(-0.22, 0.12, 1.8, 0.11, '#3d8f6b'); } if (tr === 'leaf' || tr === 'stem') add(-0.3, 0, 1.5, 0.16, '#3d8f6b');
      if (ear) for (const s of [-1, 1]) { add(-0.1, s * 0.62, 0.92, 0.28, ear); if (tr === 'rabbit') add(-0.14, s * 0.66, 1.4, 0.22, ear); } }
    its.sort((m, n) => m.d - n.d);
    for (const it of its) { ball(it.x, it.y, it.r, it.c); if (it.tag !== 'S') continue;
      const er = hr * 0.11, effort = w.state === 'stand' && (w.armT > 0 || (w.mode && g && g.t - w.modeT < 0.1) || w.kickT > 0), blink = (time * 0.7 + w.side) % 3.1 < 0.1, dizzy = w.state === 'stand' && (w.stagger > 0 || w.lifted > 0), air = w.state === 'fall' && !landed;
      ctx.lineCap = 'round';
      for (const s of [-1, 1]) {
        const e = pt(0.9, s * 0.42, 0.1), ch = pt(0.74, s * 0.62, -0.26), k = clamp(e.v * 2.2 + 0.55, 0.4, 1);
        if (w.blush !== 0 && ch.v > 0) ell(ch.x, ch.y, hr * 0.17 * clamp(ch.v * 2 + 0.4, 0.4, 1), hr * 0.1, 'rgba(240,110,110,0.5)');
        if (e.v < -0.08) continue;
        if (tr === 'panda') ell(e.x, e.y, er * 2.1 * k, er * 2.4, '#2a2130');
        ctx.strokeStyle = OUT; ctx.lineWidth = 2;
        if (w.state === 'fall' && landed) { ctx.beginPath(); ctx.moveTo(e.x - 3 * k, e.y - 3); ctx.lineTo(e.x + 3 * k, e.y + 3); ctx.moveTo(e.x + 3 * k, e.y - 3); ctx.lineTo(e.x - 3 * k, e.y + 3); ctx.stroke(); }
        else if (dizzy) { ctx.beginPath(); ctx.moveTo(e.x - 3 * s * k, e.y - 3); ctx.lineTo(e.x + 3 * s * k, e.y); ctx.lineTo(e.x - 3 * s * k, e.y + 3); ctx.stroke(); }
        else if (w.happy && w.smile) { ctx.beginPath(); ctx.arc(e.x, e.y + 1, 3.5 * k, Math.PI, TAU); ctx.stroke(); }
        else { const big = air ? 1.45 : w.eyes === 3 ? 1.25 : 1; ell(e.x, e.y, er * big * k, (effort || blink || w.eyes === 1) && !air ? er * 0.45 : er * 1.3 * big, tr === 'panda' ? '#fff' : OUT); if (!effort && !blink || air) ell(e.x - er * 0.3 * k, e.y - er * 0.5, er * 0.36, er * 0.36, tr === 'panda' ? OUT : '#fff'); }
        if (!(w.state === 'fall' && landed)) { const b0 = pt(0.9, s * 0.26, air ? 0.5 : effort || w.eyes === 2 ? 0.3 : 0.4), b1 = pt(0.86, s * 0.6, air ? 0.56 : effort || w.eyes === 2 ? 0.46 : 0.42); ctx.lineWidth = tr === 'boss' ? 4 : w.shp && w.shp.brow === 2 ? 3.2 : 2; ctx.beginPath(); ctx.moveTo(b0.x, b0.y); ctx.lineTo(b1.x, b1.y); ctx.stroke(); }
      }
      const m = pt(0.97, 0, -0.36); if (m.v > -0.3) { const k = clamp(m.v * 2.2 + 0.75, 0.35, 1), mw = hr * 0.14 * k; ctx.strokeStyle = OUT; ctx.lineWidth = 2; ctx.beginPath();
        if (air || w.lifted > 0 || w.open > 0) { ctx.ellipse(m.x, m.y, hr * 0.1 * k, hr * 0.14, 0, 0, TAU); ctx.fillStyle = '#7a2d2d'; ctx.fill(); }
        else if (w.happy && w.smile) { ctx.arc(m.x, m.y - hr * 0.08, hr * 0.16 * k, 0, Math.PI); ctx.fillStyle = '#7a2d2d'; ctx.fill(); }
        else if (effort) { ctx.rect(m.x - mw, m.y - hr * 0.06, mw * 2, hr * 0.14); ctx.fillStyle = '#fff'; ctx.fill(); }
        else if (w.st < 0.35 || landed) { ctx.moveTo(m.x - mw, m.y + hr * 0.05); ctx.quadraticCurveTo(m.x, m.y - hr * 0.06, m.x + mw, m.y + hr * 0.05); }
        else { ctx.moveTo(m.x - mw, m.y); ctx.quadraticCurveTo(m.x, m.y + hr * 0.08, m.x + mw, m.y); }
        ctx.stroke(); }
    }
  }
  function ball(x, y, r, c, flat) { if (flat) { ell(x, y, r, r, c); ell(x - r * 0.2, y - r * 0.3, r * 0.5, r * 0.4, 'rgba(255,255,255,0.14)'); return; } ell(x, y, r + 2.2, r + 2.2, OUT); ell(x, y, r, r, c); const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.1, x, y, r * 1.05); gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(40,10,20,0)'); gr.addColorStop(1, 'rgba(40,10,20,0.3)'); ell(x, y, r, r, gr); }
  function band(x1, y1, x2, y2, r, c) { ctx.lineCap = 'round'; ctx.strokeStyle = c; ctx.lineWidth = 2 * r; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.strokeStyle = 'rgba(255,255,255,0.24)'; ctx.lineWidth = r * 0.45; ctx.beginPath(); ctx.moveTo(x1, y1 - r * 0.5); ctx.lineTo(x2, y2 - r * 0.5); ctx.stroke(); ctx.strokeStyle = 'rgba(30,10,20,0.28)'; ctx.lineWidth = r * 0.4; ctx.beginPath(); ctx.moveTo(x1, y1 + r * 0.7); ctx.lineTo(x2, y2 + r * 0.7); ctx.stroke(); }
  function draw3(w) {
    const p = w.pose, b = p.b, br = p.br, k = w.fallKind || 'twist', TD = k === 'flip' || k === 'over' ? FLIP_T : 0.32, t = Math.min(1, w.fallT / TD), sg = w.fallSg || 1;
    let dx = w.fdx || 0, dy = w.fdy || 0; const dl = hyp(dx, dy); if (dl < 0.05) { dx = Math.cos(w.face); dy = Math.sin(w.face); } else { dx /= dl; dy /= dl; }
    const prof = finProfile(k, w.fallTech), m = finPose(prof, w.face, dx, dy, sg, w.fallT, TD), eio = m.e;
    const cA = Math.cos(m.yaw), sA = Math.sin(m.yaw), cT = Math.cos(m.th), sT = Math.sin(m.th), ax = -dy, ay = dx;
    const rot = (x, y, z) => { const vx = x * cA - y * sA, vy = x * sA + y * cA, vz = z, ad = ax * vx + ay * vy; return [vx * cT + dx * vz * sT + ax * ad * (1 - cT), vy * cT + dy * vz * sT + ay * ad * (1 - cT), vz * cT + (-dy * vy - dx * vx) * sT]; };
    const Cx = dx * m.trav, Cy = dy * m.trav, Cz = 1 + m.lift;
    const P3 = (x, y, z) => { const r = rot(x, y, (z - 1) * (1 - m.squash)); return [Cx + r[0], Cy + r[1], Cz + r[2]]; };
    const SB = (w.shp ? w.shp.belly : 1) * (w.wide || 1), SC = (w.shp ? w.shp.chest : 1) * (w.wide || 1), hair = '#2a2130', belt = w.color || '#f08a24', skin = w.skin, items = [];
    const S3 = (x, y, z, r, c, tag) => { const q = P3(x, y, z); items.push({ q, r, c, tag }); return q; };
    S3(0.06, 0, 1.0, 1.0 * SB, skin, 'T'); S3(0.08, 0, 1.55, 0.8 * SC, skin, 'T'); for (const s of [-1, 1]) S3(0.08, s * 0.72 * SC, 1.72, 0.36, skin, 'T');
    const hd = S3(0.12, 0, 2.2, 0.5, skin, 'H');
    S3(0.06, 0, 0.3, 0.52 * SB, belt); for (let i = 0; i < 40; i++) { const a = i / 40 * TAU; S3(0.06 + Math.cos(a) * 0.88 * SB, Math.sin(a) * 0.88 * SB, 0.62, 0.23, belt, 'B'); } { const b0 = items.length - 40; for (let i = 0; i < 40; i++) items[b0 + i].q2 = items[b0 + (i + 1) % 40].q; } S3(0.06 - 0.94 * SB, 0, 0.7, 0.24, w.colD || belt);
    // the body settles on the clay whichever way up it is; loose limbs flatten against it
    let mn = 1e9; for (const it of items) mn = Math.min(mn, it.q[2] - it.r); const up = mn < 0 ? -mn : 0; for (const it of items) it.q[2] += up;
    const L3 = (x, y, z, r) => { const q = P3(x, y, z); q[2] = Math.max(r, q[2] + up); return q; }, caps = [];
    for (const s of [-1, 1]) { // limbs flail in the air, reach the profile's landing shape, then settle
      const to = finLimb(prof, s, sg), sh = L3(0.1, s * 0.8 * SC, 1.75, 0.26), hx = lerp(0.5 + 0.3 * Math.sin(time * 13 + s), to.hand[0], eio), hy = lerp(s * (1.25 + 0.2 * Math.cos(time * 11 + s)), to.hand[1], eio), hz = lerp(1.95 + 0.4 * Math.sin(time * 12 + s * 2), to.hand[2], eio) + m.wob;
      const el = L3((0.1 + hx) / 2 - 0.1, (s * 0.8 + hy) / 2 + s * 0.15, (1.75 + hz) / 2 - 0.15, 0.24), ha = L3(hx, hy, hz, 0.21);
      caps.push({ a: sh, b: el, r: 0.26, c: skin }, { a: el, b: ha, r: 0.22, c: skin }); items.push({ q: ha, r: 0.22, c: skin });
      const hp = L3(0, s * 0.5, 0.5, 0.34), fx2 = lerp(0.5 + 0.4 * Math.sin(time * 12 + s * 1.5), to.foot[0], eio), fy2 = lerp(s * 0.85, to.foot[1], eio), fz2 = lerp(-0.25 + 0.3 * Math.cos(time * 10 + s), to.foot[2], eio) + m.wob;
      const kn = L3(fx2 / 2 + 0.25, (s * 0.5 + fy2) / 2 + s * 0.05, (0.5 + fz2) / 2 + 0.1, 0.3), ft = L3(fx2, fy2, fz2, 0.27);
      caps.push({ a: hp, b: kn, r: 0.34, c: skin }, { a: kn, b: ft, r: 0.28, c: skin }); items.push({ q: ft, r: 0.27, c: skin });
    }
    for (const c of caps) items.push({ cap: c, q: [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2, (c.a[2] + c.b[2]) / 2], r: c.r, c: c.c });
    w._sh = { x: Cx * br, y: Cy * br * KY }; const near = q => q[1] + q[2] * 0.5, X = q => b.x + q[0] * br, Y = q => b.y + q[1] * br * KY - q[2] * br;
    items.sort((m, n) => near(m.q) - near(n.q));
    const fw = rot(1, 0, 0), rt = rot(0, 1, 0), upv = rot(0, 0, 1), facing = fw[1] + fw[2] * 0.5;
    for (const it of items) {
      if (it.cap) { const a = it.cap.a, c = it.cap.b, r = it.r * br; ctx.lineCap = 'round'; ctx.strokeStyle = OUT; ctx.lineWidth = 2 * r + 4; ctx.beginPath(); ctx.moveTo(X(a), Y(a)); ctx.lineTo(X(c), Y(c)); ctx.stroke(); ctx.strokeStyle = it.c; ctx.lineWidth = 2 * r; ctx.stroke();
        ctx.strokeStyle = 'rgba(255,255,255,0.2)'; ctx.lineWidth = r * 0.7; ctx.beginPath(); ctx.moveTo(X(a) - r * 0.3, Y(a) - r * 0.35); ctx.lineTo(X(c) - r * 0.3, Y(c) - r * 0.35); ctx.stroke(); continue; }
      if (it.tag === 'H') { head3(X(it.q), Y(it.q), 0.5 * br, fw, rt, upv, w, t >= 1); continue; }
      const x = X(it.q), y = Y(it.q), r = it.r * br; if (it.tag === 'B') { band(x, y, X(it.q2), Y(it.q2), r, it.c); continue; } ell(x, y, r + 2, r + 2, OUT); ell(x, y, r, r, it.c);
      const gr = ctx.createRadialGradient(x - r * 0.35, y - r * 0.42, r * 0.1, x, y, r * 1.05); gr.addColorStop(0, 'rgba(255,255,255,0.3)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.7, 'rgba(40,10,20,0)'); gr.addColorStop(1, 'rgba(40,10,20,0.3)'); ell(x, y, r, r, gr);
      if (it.tag === 'H' && facing > 0.12) { // the face rides on the head and is hidden when he turns away
        const F = (f, s, u2) => { const q = [hd[0] + fw[0] * f + rt[0] * s + upv[0] * u2, hd[1] + fw[1] * f + rt[1] * s + upv[1] * u2, hd[2] + fw[2] * f + rt[2] * s + upv[2] * u2]; return [X(q), Y(q)]; }, e = br * 0.07 * Math.min(1, facing * 2 + 0.3);
        for (const s of [-1, 1]) { const c2 = F(0.36, s * 0.33, -0.12); ell(c2[0], c2[1], e * 1.5, e * 1.1, 'rgba(240,120,130,0.55)'); const q = F(0.46, s * 0.2, 0.07); if (t < 1) { ell(q[0], q[1], e, e * 1.25, '#2a2130'); ell(q[0] - e * 0.3, q[1] - e * 0.4, e * 0.35, e * 0.35, '#fff'); } else { ctx.strokeStyle = '#2a2130'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(q[0] - e, q[1] - e * 0.6); ctx.lineTo(q[0] + e * 0.6, q[1]); ctx.lineTo(q[0] - e, q[1] + e * 0.6); ctx.stroke(); } }
        const m = F(0.49, 0, -0.17); ell(m[0], m[1], e * 0.9, e * (t < 1 ? 1.2 : 0.6), '#7a2a2a', '#2a2130', 1); }
    }
  }
  function drawShadow(w) {
    if (w.state !== 'fall') w._sh = null; const p0 = w.pose, p = w._sh ? Object.assign({}, p0, { b: { x: p0.b.x + w._sh.x, y: p0.b.y + w._sh.y } }) : p0, tip = g ? clamp(hyp(w.lx, w.ly) / supOf(g, w), 0, 1) : 0; { const sgr = ctx.createRadialGradient(p.b.x + p.br * 0.16, p.b.y + p.br * 0.1, 1, p.b.x + p.br * 0.16, p.b.y + p.br * 0.1, p.br * 1.3), c1 = tip > 0.6 ? `rgba(200,40,30,${0.3 + 0.35 * tip})` : 'rgba(40,20,10,0.42)'; sgr.addColorStop(0, c1); sgr.addColorStop(1, 'rgba(40,20,10,0)'); ctx.save(); ctx.translate(p.b.x, p.b.y); ctx.scale(1, 0.42); ctx.translate(-p.b.x, -p.b.y); ell(p.b.x + p.br * 0.16, p.b.y + p.br * 0.1, p.br * 1.3, p.br * 1.3, sgr); ctx.restore(); ctx.save(); ctx.globalAlpha = 0.28; ell(p.b.x + p.br * 0.04, p.b.y + p.br * 0.02, p.br * 0.72, p.br * 0.2, '#2a1408'); ctx.restore(); }
    if (w.kz && phase === 'bout' && g && g.t - w.kz.t < TUNE.kzWin && w.state === 'stand') { const k = 1 - (g.t - w.kz.t) / TUNE.kzWin, d = w.kz.d, yy = p.b.y + p.br * 0.75, pul = 1 + 0.15 * Math.sin(time * 22);
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * k; ell(p.b.x, yy, 13 * pul, 13 * pul, '#ffd97a', '#2a1a14', 3); text(d === 'fwd' ? '▼' : d === 'back' ? '◀▶' : '▲', p.b.x, yy + 5, d === 'back' ? 11 : 15, '#2a1a14', 'center'); ctx.restore();
      if (w === P && tipsOn()) text(d === 'fwd' ? 'stick back!' : d === 'back' ? 'step sideways!' : 'face him!', p.b.x, yy + 30, 13, '#ffd97a', 'center'); }
    if (w.wind && phase === 'bout') { const e = w.wind.t / w.wind.dur, kc = CLS(w.wind.sp), col = kc === 'F' ? 'rgba(255,90,74,0.95)' : kc === 'R' ? 'rgba(120,150,255,0.95)' : 'rgba(255,217,122,0.9)';
      ell(p.b.x, p.b.y, p.br * (1.9 - 0.7 * e), p.br * (1.9 - 0.7 * e) * 0.42, null, col, 4 + 3 * e);
      if (kc && w.wind.dur > 0.2) { const yy = p.hy - p.hr - 20 - 4 * Math.sin(e * Math.PI); ell(p.hx, yy - 5, 15, 15, kc === 'F' ? '#ff5a4a' : '#6f8cff', '#2a1a14', 3); { const td = kc === 'R' ? throwDir(w, w.wind.sp) : null, ar = td ? (Math.abs(td.x) > Math.abs(td.y) ? (td.x > 0 ? '→' : '←') : (td.y > 0 ? '↓' : '↑')) : '↺'; text(kc === 'F' ? '▶' : ar, p.hx, yy, 17, '#fff', 'center'); } } }
    if (w.open > 0 && phase === 'bout') ell(p.b.x, p.b.y, p.br * 1.3, p.br * 0.55, 'rgba(255,60,50,0.35)');
    if ((phase === 'bout') && w.launched && w.state === 'stand' && Math.abs(w.wt) > 0.08) { // weight arrow: how far he is leaning in
      const L = w.wt * p.br * 1.5, ex = p.b.x + w.nx * L, ey = p.b.y + w.ny * L * KY, col = w.wt < 0 ? '#7fc4ff' : w.wt < 0.5 ? '#ffffff' : w.wt < 0.75 ? '#ffb347' : '#ff5a4a';
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(16,20,42,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.b.x, p.b.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(p.b.x, p.b.y); ctx.lineTo(ex, ey); ctx.stroke(); ell(ex, ey, 4.5, 4.5, col, 'rgba(16,20,42,0.7)', 1.5);
    }
  }
  function drawTags() {
    if (phase !== 'bout' || !P.launched || !E.launched) return;
    for (const [w, o] of [[P, E], [E, P]]) { if (w.state !== 'stand') continue; const p = w.pose, x = p.cx - w.nx * p.br * 1.25, y = p.cy + p.br * 0.2;
      if (w.open > 0) { if (tipsOn()) text('OPEN', p.hx, p.hy - p.hr - 22, 15, '#ff5a4a'); for (let i = 0; i < 3; i++) { const a2 = time * 6 + i * 2.1; ctx.fillStyle = '#ffd97a'; ctx.beginPath(); for (let k2 = 0; k2 < 10; k2++) { const a3 = k2 * Math.PI / 5, r2 = k2 % 2 ? 2 : 5; ctx.lineTo(p.hx + Math.cos(a2) * p.hr * 0.9 + Math.cos(a3) * r2, p.hy - p.hr * 0.95 + Math.sin(a2) * p.hr * 0.25 + Math.sin(a3) * r2); } ctx.fill(); } } else if (w.wind) { const e = w.wind.t / w.wind.dur; text('!', p.hx, p.hy - p.hr - 14, 20 + e * 8, w === P ? '#ffd97a' : '#ff5a4a'); }
      if (!tipsOn()) continue; if (w.h >= 0.62) text('▲ stood up', x, y, 10.5, '#ff8a7a'); else if (o.h - w.h >= 0.08) text('▼ low', x, y, 10.5, '#9be58f'); }
  }
  function drawLegs(w, o) { if (w.tb || w.state === 'fall') return;
    const p = w.pose; xf(w, () => { for (const k of ['l', 'r']) { const f = footPt(w, o, k), hp = p.hip(k), s = k === 'r' ? 1 : -1; const near = p.ry * s >= 0, col = near ? w.skin : (w.skinD || w.skin); limb(hp, { x: f.x, y: f.y - p.br * 0.1 }, { x: p.fx + p.rx * s * 0.4, y: -0.15 }, p.br * 0.44 * (w.shp ? w.shp.leg : 1), col, null, p.br * 0.98, 1.7); ell(f.x + p.fx * p.br * 0.12, f.y - p.br * 0.06, p.br * 0.31, p.br * 0.16, col, OUT, 2); ell(f.x + p.fx * p.br * 0.12 - p.br * 0.07, f.y - p.br * 0.11, p.br * 0.15, p.br * 0.05, 'rgba(255,255,255,0.24)'); ell(f.x + p.fx * p.br * 0.12 + p.br * 0.05, f.y + p.br * 0.02, p.br * 0.2, p.br * 0.06, 'rgba(40,10,20,0.14)'); for (let t2 = 0; t2 < 3; t2++) ell(f.x + p.fx * p.br * (0.36 - 0.0) + (t2 - 1) * p.rx * p.br * 0.1, f.y - p.br * 0.05 + (t2 - 1) * p.br * 0.05, p.br * 0.06, p.br * 0.05, col, OUT, 1.2); } });
  }
  function drawArms(w, o, layer) { if (w.tb || w.state === 'fall') return;
    const p = w.pose; xf(w, () => { for (const k of ['l', 'r']) { const s = k === 'r' ? 1 : -1; if (((p.ry * s + p.fy * 0.5) > 0 ? 'near' : 'far') !== layer) continue; const sh = p.sh(k), h = handPt(w, o, k); const col = layer === 'far' ? (w.skinD || w.skin) : w.skin; const hd = hand(w, k), gc = hd.g && w.state === 'stand' ? (hd.pos === 'in' ? '#e8b93a' : '#4a9ff0') : null; limb(sh, h, { x: -p.fx * 0.6 + p.rx * s * 0.5, y: 1 }, p.br * 0.31 * (w.shp ? 0.6 + 0.4 * w.shp.chest : 1), col, gc, p.br * 1.5, 1.35); orb(sh.x, sh.y, p.br * 0.26, col, OUT, 1.8); orb(h.x, h.y, p.br * 0.215, col, gc || OUT, gc ? 3 : 1.8); ell(h.x + p.fx * p.br * 0.1, h.y - p.br * 0.17, p.br * 0.09, p.br * 0.08, col, OUT, 1.5); } });
  }
  function drawGripHands(w, o) { if (w.tb || w.state === 'fall') return; // hands that sit on the other man's belt, drawn on top so grips stay readable
    const p = w.pose; for (const k of ['l', 'r']) { const hd = hand(w, k); if (!hd.g || w.state !== 'stand') continue; const h = bodyPoint(handPt(w, o, k), p), c2 = hd.pos === 'in' ? '#e8b93a' : '#4a9ff0'; ell(h.x, h.y, p.br * 0.25, p.br * 0.22, c2, OUT, 2); ctx.fillStyle = '#10142a'; ctx.font = `700 ${Math.round(p.br * 0.3)}px system-ui`; ctx.textAlign = 'center'; ctx.fillText(hd.pos === 'in' ? 'I' : 'O', h.x, h.y + p.br * 0.1); }
  }
  function drawBody(w) { if (w.state === 'fall') return draw3(w); if (w.tb) return drawTB(w);
    const p = w.pose, br = p.br, fy = p.fy, fx_ = p.fx, skin = w.skin;
    xf(w, () => {
      // the standing body is the same set of solids as the thrown one: belly, chest, shoulders and a belt that wraps all the way round, turned to his true facing and sorted by depth
      ctx.save(); ctx.translate(p.cx, p.cy); ctx.scale(p.sqx, p.sqy);
      { const rx = -fy, ry = fx_, SB = (w.shp ? w.shp.belly : 1) * (w.wide || 1), SC = (w.shp ? w.shp.chest : 1) * (w.wide || 1), belt = w.color || '#f08a24', its = [];
        const A3 = (f, s, u2, r, c, tag) => { const fx_ = u2 < 0 ? p.hipX : p.fx, fy = u2 < 0 ? p.hipY : p.fy, rx = -fy, ry = fx_; its.push({ x: (f * fx_ + s * rx) * br, y: -u2 * br + (f * fy + s * ry) * br * KY, d: f * fy + s * ry + u2 * 0.5, r: r * br, c, tag }); };
        A3(0.06, 0, -0.14, 0.98 * SB, skin); A3(0.08, 0, 0.36, 0.8 * SC, skin); for (const s of [-1, 1]) A3(0.08, s * 0.7 * SC, 0.52, 0.36, skin); A3(0.1, 0, 0.82, 0.4, skin);
        A3(0.06, 0, -0.8, 0.5 * SB, belt, 'U'); for (let i = 0; i < 40; i++) { const a2 = i / 40 * TAU; A3(0.06 + Math.cos(a2) * 0.9 * SB, Math.sin(a2) * 0.9 * SB, -0.5, 0.23, belt, 'B'); } { const b0 = its.length - 40; for (let i = 0; i < 40; i++) { const n2 = its[b0 + (i + 1) % 40]; its[b0 + i].x2 = n2.x; its[b0 + i].y2 = n2.y; } } A3(0.06 + 0.92 * SB, 0, -0.52, 0.2, w.colL || belt, 'K'); A3(0.06 - 0.96 * SB, 0, -0.42, 0.24, w.colD || belt);
        its.sort((m, n) => m.d - n.d);
        for (const it of its) { if (it.tag === 'B') band(it.x, it.y, it.x2, it.y2, it.r, it.c); else ball(it.x, it.y, it.r, it.c);
          if (it.tag === 'K' && fy > -0.45) { ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 1.5; for (let i = -2; i <= 2; i++) { const sw = Math.sin(time * 6 + i) * 1.5 - clamp(w.vx * S * 0.04, -6, 6), x0 = it.x + i * br * 0.07 * (0.4 + 0.6 * Math.abs(fy)); ctx.beginPath(); ctx.moveTo(x0, it.y + br * 0.12); ctx.lineTo(x0 + sw, it.y + br * 0.42); ctx.stroke(); } } }
        if (fy > -0.35) { const nx2 = (1.02 * SB * fx_) * br * (1 - Math.max(0, fy) * 0.9), ny2 = -(-0.12) * br + 1.02 * SB * fy * br * KY * 0.6; ell(nx2 * 0.96, ny2, 2, 2.5, 'rgba(120,70,40,0.5)'); }
        ctx.strokeStyle = 'rgba(120,70,40,0.4)'; ctx.lineWidth = 2; ctx.lineCap = 'round'; if (fy > 0.2) { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * br * 0.3 * SC + fx_ * br * 0.2, -br * 0.42, br * 0.27, 0.3, Math.PI - 0.3); ctx.stroke(); } } else if (fy > -0.2) { ctx.beginPath(); ctx.arc(fx_ * br * 0.42 * SC, -br * 0.42, br * 0.3, 0.35, Math.PI - 0.6); ctx.stroke(); } else { ctx.beginPath(); ctx.moveTo(-fx_ * br * 0.15, -br * 0.75); ctx.quadraticCurveTo(-fx_ * br * 0.22, -br * 0.3, -fx_ * br * 0.12, br * 0.1); ctx.stroke(); } }
      ctx.restore();
      // head: the same solid head he has in the air, turned a little toward the crowd
      { const hx = p.hx, hy = p.hy, hr = p.hr, l = hyp(fx_, fy + 0.45) || 1, F = [fx_ / l, (fy + 0.45) / l, 0]; head3(hx, hy, hr, F, [-F[1], F[0], 0], [0, 0, 1], w, false);
      if (w.st < 0.35 && w.state === 'stand') { ctx.fillStyle = '#8fd3ff'; ctx.beginPath(); const sx0 = hx + hr * 0.9, sy0 = hy - hr * 0.3 + (time * 30 % 10); ctx.moveTo(sx0, sy0 - 5); ctx.quadraticCurveTo(sx0 + 4, sy0 + 2, sx0, sy0 + 4); ctx.quadraticCurveTo(sx0 - 4, sy0 + 2, sx0, sy0 - 5); ctx.fill(); } }
    });
  }
  // small costume details that tell the wrestlers apart
  function traitBack(w, hx, hy, hr, fx_) {
    const t = w.trait, ear = (dx, col, rx2, ry2, inner) => { for (const s of [-1, 1]) { const x = hx + s * hr * dx - fx_ * hr * 0.15, y = hy - hr * 0.78; ell(x, y - (ry2 - hr * 0.3), rx2, ry2, col, OUT, 2); if (inner) ell(x, y - (ry2 - hr * 0.3), rx2 * 0.5, ry2 * 0.6, inner); } };
    if (t === 'panda') ear(0.68, '#2a2130', hr * 0.3, hr * 0.3); else if (t === 'bear') ear(0.68, '#7a4a22', hr * 0.3, hr * 0.3, '#c99b6d'); else if (t === 'tanuki') ear(0.66, '#6b4a2b', hr * 0.26, hr * 0.28, '#3b2a22');
    else if (t === 'rabbit') ear(0.38, '#fbf6ea', hr * 0.2, hr * 0.75, '#f4b6c2'); else if (t === 'cat' || t === 'fox') { ctx.fillStyle = t === 'cat' ? '#c9a227' : '#d9762a'; ctx.strokeStyle = OUT; ctx.lineWidth = 2; for (const s of [-1, 1]) { const x = hx + s * hr * 0.6 - fx_ * hr * 0.15, y = hy - hr * 0.7; ctx.beginPath(); ctx.moveTo(x - hr * 0.28, y); ctx.lineTo(x + s * hr * 0.08, y - hr * 0.7); ctx.lineTo(x + hr * 0.28, y); ctx.closePath(); ctx.fill(); ctx.stroke(); } }
  }
  function traitTop(w, kx, ky, hr) {
    const t = w.trait, leaf = col => { ctx.fillStyle = col; ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(kx + hr * 0.22, ky - hr * 0.28, hr * 0.26, hr * 0.12, -0.6, 0, TAU); ctx.fill(); ctx.stroke(); };
    if (t === 'mikan') { ell(kx, ky - hr * 0.2, hr * 0.22, hr * 0.2, '#f08a24', OUT, 1.5); leaf('#3d8f6b'); }
    else if (t === 'leaf') { leaf('#3d8f6b'); ctx.save(); ctx.translate(-hr * 0.4, 0); leaf('#5fb07f'); ctx.restore(); }
    else if (t === 'stem') ell(kx, ky - hr * 0.25, hr * 0.1, hr * 0.2, '#3d6b3a', OUT, 1.5);
    else if (t === 'yuzu') { ell(kx, ky - hr * 0.2, hr * 0.2, hr * 0.18, '#f2cf3a', OUT, 1.5); leaf('#3d8f6b'); }
    else if (t === 'peach') { ell(kx, ky - hr * 0.22, hr * 0.22, hr * 0.2, '#f4a0b4', OUT, 1.5); leaf('#5fb07f'); }
    else if (t === 'dango') [['#f4b6c2', -0.3], ['#fbf6ea', 0], ['#9fce8b', 0.3]].forEach(c => ell(kx + c[1] * hr, ky - hr * 0.2, hr * 0.15, hr * 0.15, c[0], OUT, 1.5));
  }
  function traitFace(w, ex, ey, hr, spread) {
    const t = w.trait;
    if (t === 'tanuki') { ctx.fillStyle = 'rgba(60,40,30,0.55)'; ctx.fillRect(ex - spread - hr * 0.2, ey - hr * 0.16, spread * 2 + hr * 0.4, hr * 0.3); }
    else if (t === 'cat' || t === 'fox') { ctx.strokeStyle = OUT; ctx.lineWidth = 1.2; for (const s of [-1, 1]) for (const d of [-0.08, 0.08]) { ctx.beginPath(); ctx.moveTo(ex + s * (spread + hr * 0.12), ey + hr * 0.3); ctx.lineTo(ex + s * (spread + hr * 0.5), ey + hr * (0.3 + d)); ctx.stroke(); } ctx.lineWidth = 2; }
    else if (t === 'powder' || t === 'boss') for (const s of [-1, 1]) ell(ex + s * (spread + hr * 0.1), ey + hr * 0.3, hr * 0.2, hr * 0.13, 'rgba(255,255,255,0.75)');
    else if (t === 'peach') for (const s of [-1, 1]) ell(ex + s * (spread + hr * 0.1), ey + hr * 0.3, hr * 0.2, hr * 0.14, 'rgba(244,120,150,0.6)');
    else if (t === 'band') { ctx.fillStyle = '#fbf6ea'; ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.fillRect(ex - hr * 0.7, ey - hr * 0.62, hr * 1.4, hr * 0.2); ctx.strokeRect(ex - hr * 0.7, ey - hr * 0.62, hr * 1.4, hr * 0.2); }
    else if (t === 'nori') { ctx.fillStyle = '#1d2a22'; ctx.fillRect(ex - hr * 0.5, ey - hr * 0.66, hr * 1.0, hr * 0.24); }
  }
  function drawPair(dt) {
    stepFeet(P, dt); stepFeet(E, dt); P.pose = pose(P, E); E.pose = pose(E, P); for (const [w, o] of [[P, E], [E, P]]) { w._gh = 0; w.tb = tumbleView(w); if (flipBack(w)) { const f0 = w.face; w.face = f0 + Math.PI; w.pose = pose(w, o); w.face = f0; } }
    const far = P.y <= E.y ? P : E, near = far === P ? E : P;
    drawShadow(far); drawShadow(near);
    drawLegs(far, near); drawLegs(near, far); drawArms(far, near, 'far'); drawArms(near, far, 'far'); drawBody(far); drawBody(near); drawArms(far, near, 'near'); drawArms(near, far, 'near'); drawGripHands(far, near); drawGripHands(near, far); drawTags();
    for (const w of [P, E]) { w.vrx = (w.vrx || 0) * 0.82; w.vry = (w.vry || 0) * 0.82; w.vhx = (w.vhx || 0) * 0.8; w.vhy = (w.vhy || 0) * 0.8; w.walk += hyp(w.vx, w.vy) * dt * 9; }
  }
  function drawFx(dt) {
    for (let i = fx.length - 1; i >= 0; i--) {
      const f = fx[i]; f.life -= dt; f.x += f.vx * dt; f.y += f.vy * dt; f.z += f.vz * dt; if (!f.still) f.vz -= (f.slowfall ? 1.2 : 9) * dt;
      if (f.z < 0) { f.z = 0; f.vx = f.vy = f.vz = 0; if (f.k !== 'salt') f.life = 0; else if (!f.down) { f.down = 1; f.life = 16; } }
      if (f.life <= 0) { fx.splice(i, 1); continue; }
      const p = proj(f.x, f.y, f.z);
      if (f.k === 'salt') { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, f.life)})`; ctx.fillRect(p.x, p.y, 2.2, 2.2); }
      else if (f.k === 'dust') {
        const age = 1 - f.life / .5, r = Math.max(1.2,S * (f.radius || .07)) * (.6 + age);
        ell(p.x,p.y,r,r * .58,`rgba(167,119,72,${.55 * (1-age)})`);
        ell(p.x-r*.15,p.y-r*.19,r*.72,r*.35,`rgba(245,215,161,${.62 * (1-age)})`);
      }
      else if (f.k === 'sweat') ell(p.x, p.y, 2.2, 3, `rgba(160,215,255,${Math.min(1, f.life * 3)})`);
      else if (f.k === 'burst') { if (reducedEffects()) continue; const e = 1 - f.life / 0.3; ctx.strokeStyle = `rgba(255,255,255,${1 - e})`; ctx.lineWidth = 3; ctx.lineCap = 'round'; for (let k2 = 0; k2 < 14; k2++) { const a2 = k2 * TAU / 14 + 0.2, r1 = S * (0.5 + e * 0.9), r2 = S * (0.8 + e * 1.5); ctx.beginPath(); ctx.moveTo(p.x + Math.cos(a2) * r1, p.y + Math.sin(a2) * r1 * 0.7); ctx.lineTo(p.x + Math.cos(a2) * r2, p.y + Math.sin(a2) * r2 * 0.7); ctx.stroke(); } }
      else if (f.k === 'rip') { const e = 1 - f.life / 0.28; ctx.globalAlpha = (1 - e) * 0.8; for (const m of [0.45, 0.8]) ell(p.x, p.y, f.r * S * (m + e * 0.7), f.r * S * (m + e * 0.7) * 0.8, null, 'rgba(255,255,255,0.9)', Math.max(0.6, 2.5 - e * 1.6)); ctx.globalAlpha = 1; }
      else if (f.k === 'sand') ell(p.x, p.y, 2, 2, `rgba(225,200,150,${Math.min(1, f.life * 3)})`);
      else if (f.k === 'ghost') { ctx.globalAlpha = f.life * 1.2; ell(p.x, p.y - f.r * S * 1.1, f.r * S * 1.1, f.r * S * 1.2, f.c); ctx.globalAlpha = 1; }
      else if (f.k === 'cush') { ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(time * 5 + i); ctx.fillStyle = f.c; ctx.strokeStyle = OUT; ctx.lineWidth = 1.5; ctx.fillRect(-8, -6, 16, 12); ctx.strokeRect(-8, -6, 16, 12); ctx.restore(); }
      else if (f.k === 'conf') { ctx.fillStyle = f.c; ctx.fillRect(p.x + Math.sin(time * 6 + i) * 6, p.y, 6, 4); }
      else if (f.k === 'ring') { const e = 1 - f.life / 0.4; ctx.globalAlpha = 1 - e; ell(p.x, p.y, S * (0.2 + e * 0.8), S * (0.2 + e * 0.8) * KY, null, '#fff', 3); ctx.globalAlpha = 1; }
      else if (f.k === 'txt') { ctx.globalAlpha = Math.min(1, f.life * 2.5); text(f.t, clamp(p.x, 60, W - 60), p.y, 13, f.c); ctx.globalAlpha = 1; }
      else { ctx.fillStyle = `rgba(255,220,90,${Math.min(1, f.life * 3)})`; ctx.beginPath(); for (let k = 0; k < 10; k++) { const a = k * Math.PI / 5, r = k % 2 ? 3 : 7; ctx.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r); } ctx.fill(); }
    }
  }
  function bar(x, y, w, v, col, rtl) { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, y, w, 6); ctx.fillStyle = col; const ww = w * clamp(v, 0, 1); ctx.fillRect(rtl ? x + w - ww : x, y, ww, 6); }
  const hcol = hd => hd.g ? (hd.pos === 'in' ? '#e8b93a' : '#6fb7ff') : (hd.reach > 0 || hd.mk > 0) ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.14)';
  function gripDots(w, x, y, align) { const dir = align === 'right' ? -1 : 1; text('L', x, y + 4, 10, '#fff', 'center', false); ell(x + dir * 13, y, 5, 5, hcol(dir > 0 ? w.hl : w.hr), '#fff', 1.2); ell(x + dir * 27, y, 5, 5, hcol(dir > 0 ? w.hr : w.hl), '#fff', 1.2); text('R', x + dir * 40, y + 4, 10, '#fff', 'center', false); if (dir < 0) { /* mirrored labels */ } }
  function button(b, label, sub, fill, cd, glow) {
    ell(b.x, b.y + 4, b.r + 3, b.r + 3, '#1c1e2b'); ell(b.x, b.y, b.r, b.r, '#34384f'); ell(b.x, b.y, b.r, b.r, fill, glow || 'rgba(255,255,255,0.85)', glow ? 4 : 2.5);
    text(label, b.x, b.y + (sub ? -1 : 5), Math.round(b.r * 0.36), '#fff'); if (sub) text(sub, b.x, b.y + b.r * 0.42, Math.round(b.r * 0.27), '#fff', 'center', false);
    if (cd > 0) { ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.arc(b.x, b.y, b.r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(cd, 0, 1)); ctx.fill(); }
  }
  function pill(t, x, y, col, align) { ctx.font = '700 11px "Zen Maru Gothic", system-ui, sans-serif'; const w2 = ctx.measureText(t).width + 12, x0 = align === 'right' ? x - w2 : align === 'center' ? x - w2 / 2 : x; ctx.fillStyle = 'rgba(16,20,42,0.82)'; ctx.strokeStyle = col; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.rect(x0, y - 9, w2, 18); ctx.fill(); ctx.stroke(); ctx.fillStyle = col; ctx.textAlign = 'left'; ctx.fillText(t, x0 + 6, y + 4); return w2; }
  // a small key cap, for keyboard players: which key drives the control it sits on
  const PADCAP = { WASD: 'L-STICK', SPACE: 'A', LMB: 'X', RMB: 'B', F: 'Y', R: 'LB' };
  function keycap(t, x, y) { if (padOn) t = PADCAP[t] || t; ctx.font = '700 10px system-ui, sans-serif'; const w2 = Math.max(16, ctx.measureText(t).width + 10); ctx.fillStyle = '#1c1e2b'; rrect(x - w2 / 2, y - 8 + 2, w2, 16, 4); ctx.fill(); ctx.fillStyle = '#f3efe4'; rrect(x - w2 / 2, y - 8, w2, 16, 4); ctx.fill(); ctx.fillStyle = '#2a2130'; ctx.textAlign = 'center'; ctx.fillText(t, x, y + 4); }
  // on a wide screen the keys are listed beside the handheld, outside the match screen
  const LEGEND = [['Move', 'W A S D'], ['Light step', 'hold Z'], ['Big step', 'Shift + dir'], ['Push · thrust', 'Space'], ['Left hand', 'Left click · Q'], ['Right hand', 'Right click · E'], ['Trip', 'F · middle click'], ['Heavy move', 'W A S D + button'], ['Charge it', 'hold, drag mouse'], ['Let go', 'R'], ['Fists · ritual', 'Space · click'], ['Charge all-out', 'hold D at GO'], ['Launch style', 'W / S / F at GO'], ['Pause', 'Esc'], ['Menu choice', 'Click · Enter']];
  const LEGENDP = [['Move', 'L stick'], ['Light step', 'hold LT'], ['Big step', 'RT + stick'], ['Push · thrust', 'A'], ['Left hand', 'X'], ['Right hand', 'B'], ['Trip', 'Y'], ['Heavy move', 'R stick + button'], ['Charge it', 'hold, flick R'], ['Let go', 'LB or RB'], ['Fists · ritual', 'hold A'], ['Charge all-out', 'stick → at GO'], ['Launch style', 'stick ↑ ↓ · X'], ['Pause', 'Start'], ['Menu', 'D-pad · A · B']];
  function legend() {
    if (!kbd || vsLayout) return; let x0, w2, top, bot;
    if (wide) { x0 = SAFE.l + 12; w2 = SCR.x - 22 - SAFE.l; top = SCR.y; bot = Math.min(STK.y - STK.r - 34, FIST.y - FIST.r - 34); }
    else { const room = DEV.x - 24; if (room < 200) return; w2 = Math.min(300, room); x0 = Math.max(16, DEV.x - 24 - w2); top = 16; bot = H - 16; }
    if (w2 < 190) return; const LG = padOn ? LEGENDP : LEGEND, lh = clamp((bot - top - 52) / LG.length, 0, 25); if (lh < 17) return; const h2 = 52 + LG.length * lh;
    let y0 = wide ? top : Math.max(16, (H - h2) / 2); ctx.fillStyle = 'rgba(255,255,255,0.05)'; rrect(x0, y0, w2, h2, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke();
    if (wide) { ctx.fillStyle = 'rgba(16,20,42,0.78)'; rrect(x0, y0, w2, h2, 14); ctx.fill(); }
    text(padOn ? 'Controller' : 'Keyboard', x0 + 16, y0 + 30, 16, '#ffd97a', 'left'); y0 += 52;
    for (const [what, key] of LG) { ctx.font = '500 12px "Zen Maru Gothic", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(what, x0 + 16, y0 + 4); ctx.font = '700 11px system-ui, sans-serif'; const kw = ctx.measureText(key).width + 12; ctx.fillStyle = '#f3efe4'; rrect(x0 + w2 - 16 - kw, y0 - 9, kw, 18, 4); ctx.fill(); ctx.fillStyle = '#2a2130'; ctx.textAlign = 'center'; ctx.fillText(key, x0 + w2 - 16 - kw / 2, y0 + 4); y0 += lh; }
  }
  function controls() {
    let st = null; for (const p of ptr.values()) if (p.role === 'stick') st = p;
    const bx = st ? st.x0 : STK.x, by = st ? st.y0 : STK.y;
    ell(bx, by + 4, STK.r + 6, STK.r + 6, '#1c1e2b'); ell(bx, by, STK.r + 3, STK.r + 3, '#34384f', '#23263a', 2); ell(bx, by, STK.r * 0.5, STK.r * 0.5, 'rgba(155,229,143,0.16)', 'rgba(155,229,143,0.7)', 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (const [ax, ay] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { ctx.beginPath(); ctx.moveTo(bx + ax * STK.r * 0.86, by + ay * STK.r * 0.86); ctx.lineTo(bx + ax * STK.r * 0.68 - ay * 6, by + ay * STK.r * 0.68 - ax * 6); ctx.lineTo(bx + ax * STK.r * 0.68 + ay * 6, by + ay * STK.r * 0.68 + ax * 6); ctx.closePath(); ctx.fill(); }
    const dx = st ? clamp(st.x - st.x0, -STK.r, STK.r) : 0, dy = st ? clamp(st.y - st.y0, -STK.r, STK.r) : 0;
    ell(bx + dx, by + dy + 2, STK.r * 0.42, STK.r * 0.42, 'rgba(0,0,0,0.35)'); ell(bx + dx, by + dy, STK.r * 0.4, STK.r * 0.4, st ? (hyp(dx, dy) < STK.r * 0.55 ? '#78c86e' : '#f08a24') : '#8a8fa8', '#fff', 2);
    if (tipsOn()) text(st ? (hyp(dx, dy) < STK.r * 0.55 ? 'low hips · balanced' : 'driving · weight forward') : kt('hold to move · quick swipe = big step'), bx, by + STK.r + 22, 9.5, '#fff', 'center', false);    const down = {}; let hp = null; for (const p of ptr.values()) if (p.role === 'btn') { down[p.btn] = 1; if (!p.fired) hp = p; }
    const G = grips(P), chg = hp ? chargeOf(hp) : 0;
    button(BT.push, G ? 'BUMP' : 'PUSH', P.pushing ? 'pushing' : '', down.push ? '#ffa13d' : '#e07d1c', Math.max(P.thrustCD / 0.45, P.shoveCD / 0.75));
    button(BT.trip, 'TRIP', '', down.trip ? '#9a63e0' : '#7a46be', P.tripCD / 1.7);
    for (const k of ['l', 'r']) {
      const hd = hand(P, k), b = BT['h' + k], lab = (k === 'l' ? 'L' : 'R') + ' HAND';
      const sub = hd.g ? (P.draw[k] ? 'drawing in' : hd.pos === 'in' ? 'INSIDE' : 'OUTSIDE') : hd.mk > 0 ? 'switching' : P.ott[k] ? 'pinning' : hd.reach > 0 ? 'reaching' : hd.want ? 'ready' : 'grab';
      const fill = hd.g ? (hd.pos === 'in' ? '#d6a01e' : '#3c82d2') : hd.want ? '#8a8fa8' : '#5a5f7a';
      button(b, lab, sub, fill, P.throwCD > 0 && hd.g ? P.throwCD / 0.9 : 0, k === P.pref ? '#ffd97a' : null);
    }
    if (hp && chg > 0) { const b = BT[hp.btn]; ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * chg); ctx.stroke(); }
    if (holding()) button(BT.rel, 'LET GO', '', '#c8463c', 0);
    if (kbd) { keycap('WASD', bx, by - STK.r - 14); keycap('LMB', BT.hl.x, BT.hl.y - BT.hl.r - 9); keycap('RMB', BT.hr.x, BT.hr.y - BT.hr.r - 9); keycap('F', BT.trip.x, BT.trip.y + BT.trip.r + 12); keycap('SPACE', BT.push.x, BT.push.y + BT.push.r + 12); if (holding()) keycap('R', BT.rel.x + BT.rel.r + 14, BT.rel.y); }
    // guide: what tap, hold and each swipe will do right now for the button under your thumb
    const gy = STRIP.y + 33, gx = DEV.cx, fw = fwNow();
    if (vsLayout) { text((flip ? 'Player 2 · ' : 'Player 1 · ') + P.name, DEV.cx, STRIP.y + 20, 12, flip ? '#9fd0ff' : '#ffd97a', 'center', false); return; }
    if (!tipsOn()) { text(cb && cb.o.label ? cb.o.label : mode === 'basho' ? 'Day ' + Math.min(15, save.day) + ' of 15' : 'Mochi Basho', DEV.cx, STRIP.y + 38, 13, 'rgba(255,255,255,0.75)', 'center', false); text(P.name + '  ·  ' + E.name, DEV.cx, STRIP.y + 58, 11, 'rgba(255,255,255,0.45)', 'center', false); return; }
    if (guide && BT[guide]) {
      const o = opts(guide), name = { push: G ? 'BUMP' : 'PUSH', trip: 'TRIP', hl: 'L HAND', hr: 'R HAND' }[guide], col = guide === 'push' ? '#f4a14a' : guide === 'trip' ? '#b99cf0' : '#ffd97a';
      pill(name, gx, gy + 3, '#fff', 'center');
      if (o.up) pill('↑ ' + o.up, gx, gy - 21, col, 'center'); if (o.down) pill('↓ ' + o.down, gx, gy + 28, col, 'center');
      if (o.fwd) pill(fw > 0 ? o.fwd + ' →' : '← ' + o.fwd, gx + fw * 42, gy + 3, col, fw > 0 ? 'left' : 'right');
      if (o.back) pill(fw > 0 ? '← ' + o.back : o.back + ' →', gx - fw * 42, gy + 3, col, fw > 0 ? 'right' : 'left');
      text('tap: ' + (o.tap || '–') + '  ·  hold: ' + (o.hold || '–') + (chg > 0 ? '  ·  CHARGED' : ''), gx, gy + 46, 10, chg > 0 ? '#ffd97a' : 'rgba(255,255,255,0.9)', 'center', false);
    } else {
      let hint;
      if (lesson && LESSON[lesson.i]) hint = 'Lesson ' + (lesson.i + 1) + ' of ' + LESSON.length + ' · ' + LESSON[lesson.i].h;
      else if (cb && cb.o.drill && !cb.used) hint = cb.o.how;
      else if (P.open > 0) hint = 'You missed and you are open. Brace or step away.';
      else if (E.open > 0) hint = 'He is OPEN. Hit him with something heavy now.';
      else if (E.wind) hint = CLS(E.wind.sp) === 'F' ? 'Red ▶: he is loading a drive. Swipe a hand ↓ or ← → to use it against him.' : 'Blue ↺: he is loading a throw or pull. Let go of the stick and sink.';
      else if (E.lifted > 0) hint = 'Carry him out, or swipe a hand ↓ to throw him';
      else if (E.wt > 0.7) hint = 'He is leaning in. Swipe PUSH ' + (fw > 0 ? '←' : '→') + ' to pull him down.';
      else if (G > 0) hint = 'Swipe a gripping hand: ↓ throw · ' + (fw > 0 ? '←' : '→') + ' pull · ↑ lift · ' + (fw > 0 ? '→' : '←') + ' leg throw';
      else if (grips(E) > 0) hint = 'He has your belt. Thrust to break it, or swipe a hand ↓.';
      else hint = holding() ? 'Hands are set. Close in and they grab.' : 'Tap each HAND once to grab. Hold a button to see its moves.';
      hint = kt(hint); const words = hint.split(' '); let l1 = '', l2 = ''; ctx.font = '500 12px "Zen Maru Gothic", system-ui, sans-serif'; for (const wd of words) { if (!l2 && ctx.measureText(l1 + ' ' + wd).width < STRIP.w - 24) l1 += (l1 ? ' ' : '') + wd; else l2 += (l2 ? ' ' : '') + wd; }
      text(l1, DEV.cx, STRIP.y + (l2 ? 36 : 46), 12, 'rgba(255,255,255,0.92)', 'center', false); if (l2) text(l2, DEV.cx, STRIP.y + 56, 12, 'rgba(255,255,255,0.92)', 'center', false);
    }
  }
  function hud() {
    if (!g) return;
    const BX = SCR.x + SCR.w / 2;
    ctx.save(); ctx.beginPath(); ctx.rect(SCR.x, SCR.y, SCR.w, SCR.h); ctx.clip(); ctx.translate(SCR.x, SCR.y - 4); const Wk = W; W = SCR.w;
    text(P.name, 12, 24, 14, '#fff', 'left'); bar(12, 30, W * 0.36, P.st, P.color);
    text(E.name, W - 12, 24, 14, '#fff', 'right'); bar(W - 12 - W * 0.36, 30, W * 0.36, E.st, E.color, true);
    { const sb = (x, w, rtl) => { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, 38, W * 0.36, 4); const v = w.kiai ? 1 : clamp(w.sp || 0, 0, 1), ww = W * 0.36 * v; ctx.fillStyle = w.kiai ? (Math.sin(time * 14) > 0 ? '#fff3b0' : '#ffd97a') : '#c9a23a'; ctx.fillRect(rtl ? x + W * 0.36 - ww : x, 38, ww, 4); }; sb(12, P); sb(W - 12 - W * 0.36, E, true); }
    if (phase === 'bout') {
      const gp = (hd, k) => (k === 'l' ? 'L ' : 'R ') + (hd.g ? (hd.pos === 'in' ? 'INSIDE' : 'outside') : hd.mk > 0 ? 'switching' : hd.reach > 0 ? 'reaching' : '–'), gc = hd => hd.g ? (hd.pos === 'in' ? '#ffd97a' : '#8cc8ff') : hd.reach > 0 || hd.mk > 0 ? '#ffffff' : 'rgba(255,255,255,0.4)';
      const lb = (w, hd, k, x0, x1) => { if (!hd.g) return; const v = clamp((hd.load || 0) / gripStrength(w, hd, k), 0, 1.1); ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x0, 63, x1 - x0, 3); ctx.fillStyle = v > 0.85 ? '#ff5a4a' : v > 0.5 ? '#ffb347' : '#9be58f'; ctx.fillRect(x0, 63, (x1 - x0) * Math.min(1, v), 3); }; // how close each grip is to breaking
      let x = 12, x0 = x; x += pill(gp(P.hl, 'l'), x, 54, gc(P.hl)); lb(P, P.hl, 'l', x0, x); x += 4; x0 = x; x += pill(gp(P.hr, 'r'), x, 54, gc(P.hr)); lb(P, P.hr, 'r', x0, x);
      x = W - 12; x0 = x; x -= pill(gp(E.hr, 'r'), x, 54, gc(E.hr), 'right'); lb(E, E.hr, 'r', x, x0); x -= 4; x0 = x; x -= pill(gp(E.hl, 'l'), x, 54, gc(E.hl), 'right'); lb(E, E.hl, 'l', x, x0);
      if (tipsOn()) {
      const stat = w => { const o = w === P ? E : P; if (w.state !== 'stand') return ['', '#fff']; if (w.wind) { const sp = w.wind.sp; return [sp.t === 'trip' ? 'TRIP coming' : sp.t === 'shove' ? 'SHOVE coming' : sp.t === 'slap' ? 'PULL-DOWN coming' : sp.t === 'swat' ? 'SWAT coming' : sp.t === 'lift' ? 'LIFT coming' : sp.dir === 'down' ? 'PULL coming' : sp.dir === 'up' ? 'TWIST coming' : 'THROW coming', '#ff5a4a']; }
        if (w.open > 0) return ['OPEN', '#ff5a4a']; if (w.lifted > 0) return ['Lifted', '#ff9d8a']; if (w.stagger > 0) return ['Off balance', '#ff9d8a'];
        if (w.mode && g.t - w.modeT < 0.1) return [{ push: 'Pushing', crush: 'Crushing', kime: 'Arm bar', wari: 'Arm shove' }[w.mode], '#ffb347'];
        if (w.ott.l || w.ott.r) return ['Pinning your arm', '#ffb347']; if (w.draw.l || w.draw.r) return ['Drawing in', '#ffb347'];
        if (ins(w) === 2) return ['Double inside', '#ffd97a']; if (w.hl.reach > 0 || w.hr.reach > 0) return ['Reaching for belt', '#fff'];
        if (w.wt > 0.7) return ['Leaning in', '#ffb347']; if (w.brace && w.h < 0.2) return ['Braced low', '#9be58f']; if (w.wt > 0.3) return ['Driving', '#fff']; return ['Set', 'rgba(255,255,255,0.6)']; };
      const sp_ = stat(P), se = stat(E); if (sp_[0]) pill(sp_[0], 12, 76, sp_[1]); if (se[0]) pill(se[0], W - 12, 76, se[1], 'right');
      }
    }
    if (mode === 'basho') text('Day ' + Math.min(15, save.day), W / 2, 24, 12, '#ffd97a'); else if (mode === 'online') text('You ' + net.score[gx() ? 1 : 0] + '–' + net.score[gx() ? 0 : 1] + ' · ' + (net.role === 'host' ? Math.round(net.rtt || 0) : net.grt || 0) + (net.ranked ? ' ms · ranked' : ' ms · equal delay'), W / 2, 24, 10, '#ffd97a'); else if (mode === 'practice') text('Practice', W / 2, 24, 12, '#ffd97a'); else if (cb && cb.o.spar) text(cb.o.drill ? 'Drill' : 'Practice', W / 2, 24, 12, '#ffd97a');
    W = Wk; ctx.restore();
    const hy = STRIP.y + STRIP.h - 12;
    if (phase === 'ritual' && rit && rit.wait <= 0) {
      const st = rit.steps[rit.i];
      if (st === 'shiko') { text(kt('Hold to lift your leg. Release in the gold zone.'), DEV.cx, hy - 44, 14); const bw = Math.min(260, STRIP.w * 0.8), x = DEV.cx - bw / 2, y = hy - 30; ctx.fillStyle = 'rgba(0,0,0,0.45)'; ctx.fillRect(x, y, bw, 14); ctx.fillStyle = '#e8b93a'; ctx.fillRect(x + bw * 0.8 / 1.4, y, bw * 0.28 / 1.4, 14); ctx.fillStyle = '#fff'; ctx.fillRect(x + bw * clamp(rit.v / 1.4, 0, 1) - 2, y - 3, 4, 20); }
      else if (st === 'salt') text(kt('Swipe up to throw salt'), DEV.cx, hy - 30, 15);
      else text(kt('Tap both thumbs together to clap'), DEV.cx, hy - 30, 15);
    }
    if (gx()) asGuest(fistUI); else fistUI();
    function fistUI() { if (sk && sk.t != null && (phase === 'shikiri' || phase === 'bout') && !P.launched) {
      const f = fists(), a1 = sk.t >= sk.a1, a2 = sk.t >= sk.a2, r = FIST.r, fy2 = FIST.y;
      for (const [on, x] of [[f.L, FIST.lx], [f.R, FIST.rx]]) { ell(x, fy2 + 4, r + 4, r + 4, '#2a2c3a'); ell(x, fy2, r, r, on ? '#f08a24' : '#8a8fa8', '#fff', 2.5); text('FIST', x, fy2 + 5, 14, '#fff'); }
      if (kbd && mode !== 'versus') { if (wide) { keycap('SPACE', FIST.lx, fy2 - r - 14); keycap('SPACE', FIST.rx, fy2 - r - 14); } else keycap('SPACE', DEV.cx, fy2); }
      const ep = proj(E.x, E.y, 0); for (const [on, s] of [[a1, -1], [a2, 1]]) ell(SCR.x + ep.x + s * 26, SCR.y + ep.y + 16, 7, 5, on ? '#fff' : 'rgba(255,255,255,0.2)', OUT, 1.5);
      if (lesson) text('Lesson 1 · The charge', DEV.cx, STRIP.y + 14, 11, '#ffd97a');
      text(sk.go != null ? 'GO! Release!' : (f.L && f.R) ? (mode === 'versus' ? 'Wait for Player 2…' : 'Wait for his fists…') : (mode === 'versus' ? 'Player 1 · hold both thumbs' : kt('Hold both thumbs down')), DEV.cx, STRIP.y + (mode === 'versus' ? 20 : 36), sk.go != null ? 22 : 15, sk.go != null ? '#ffd97a' : '#fff');
      if (sk.go == null && tipsOn()) text(kt('Left thumb: drag toward him all-out, away for a forearm charge, up or down to sidestep').replace(/^Left thumb/, lefty ? 'Right thumb' : 'Left thumb'), DEV.cx, STRIP.y + 64, 10.5, 'rgba(255,255,255,0.75)', 'center', false);
    }
    }
    if (phase === 'bout') { if (gx()) asGuest(() => { if (P.launched) controls(); }); else if (P.launched) { controls(); if (P.edgeBrace && tipsOn()) text('Bracing on the bales!', BX, SCR.y + SCR.h - 14, 12, '#ffd97a'); } }
    if (banner) {
      const a = (time - banner.t) / banner.dur; if (a >= 1) banner = null; else {
        const sc = 1 + Math.max(0, 0.25 - a) * 1.2, y = SCR.y + SCR.h * 0.25; ctx.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1;
        if (banner.kanji) { const bw = Math.min(SCR.w * 0.92, 340), bh = 104; ctx.fillStyle = 'rgba(251,243,226,0.94)'; ctx.strokeStyle = OUT; ctx.lineWidth = 3; ctx.beginPath(); ctx.rect(BX - bw / 2, y - 52, bw, bh); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#c0392b'; ctx.fillRect(BX + bw / 2 - 40, y - 44, 30, 30); ctx.fillStyle = '#fbf3e2'; ctx.font = '700 20px serif'; ctx.textAlign = 'center'; ctx.fillText(dec && dec.d.W === P ? '勝' : '負', BX + bw / 2 - 25, y - 22); }
        if (banner.kanji) text(banner.kanji, BX, y - 6, Math.min(46, SCR.w * 0.12) * sc, '#fff', 'center', true, '"Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif');
        text(banner.text, BX, y + (banner.kanji ? 30 : 0), (banner.kanji ? Math.min(26, SCR.w * 0.07) : Math.min(40, SCR.w * 0.1)) * sc, '#ffd97a'); if (banner.sub) text(banner.sub, BX, y + (banner.kanji ? 52 : 26), 14, '#fff', 'center', false); ctx.globalAlpha = 1;
      }
    }
  }

  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  function shell() { // the handheld's body: shell, screen bezel, guide strip, speaker
    ctx.fillStyle = '#0b0d1c'; ctx.fillRect(0, 0, W, H);
    const sg = ctx.createLinearGradient(0, 0, 0, H); sg.addColorStop(0, '#e4dfd3'); sg.addColorStop(1, '#c6bfae'); ctx.fillStyle = sg; rrect(DEV.x, 0, DEV.w, H, DEV.w < W ? 22 : 0); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillRect(DEV.x, 0, 3, H); ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(DEV.x + DEV.w - 3, 0, 3, H);
    ctx.fillStyle = '#34384f'; rrect(SCR.x - 10, SCR.y - 10, SCR.w + 20, SCR.h + 30, 14); ctx.fill(); ctx.fillStyle = '#23263a'; rrect(SCR.x - 10, SCR.y + SCR.h + 12, SCR.w + 20, 8, 4); ctx.fill();
    ctx.font = '700 9px system-ui'; ctx.textAlign = 'left'; ctx.fillStyle = '#9aa0bd'; ctx.fillText('MOCHI BASHO', SCR.x + 2, SCR.y + SCR.h + 12); ell(SCR.x + SCR.w - 6, SCR.y + SCR.h + 9, 3, 3, '#e2553f');
    ctx.fillStyle = '#1b2036'; rrect(STRIP.x - 4, STRIP.y, STRIP.w + 8, STRIP.h, 10); ctx.fill(); ctx.strokeStyle = '#34384f'; ctx.lineWidth = 2; ctx.stroke();
    if (DECK.h > 230 && !wide) { ctx.strokeStyle = 'rgba(60,55,45,0.35)'; ctx.lineWidth = 4; ctx.lineCap = 'round'; for (let i = 0; i < 5; i++) { const x = DEV.x + DEV.w - 78 + i * 13, y = DECK.y + DECK.h - 14; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y - 26); ctx.stroke(); } }
    ctx.fillStyle = '#0e1228'; rrect(SCR.x, SCR.y, SCR.w, SCR.h, 8); ctx.fill();
  }

  /* loop */
  let lastTs = 0, acc = 0, stall = 0;
  // the lower divisions fight slower: a new recruit has time to see what is coming, and the pace rises with rank
  const pace = () => mode === 'career' && phase === 'bout' && cb ? lerp(0.72, 1, clamp((BOUT.div || 0) / 5, 0, 1)) : 1;
  function frame(ts) {
    const rdt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016); lastTs = ts; time += rdt; excite = Math.max(0, excite - rdt * 0.5); shake = Math.max(0, shake - rdt * 40); flash = Math.max(0, flash - rdt * 3);
    slowT = Math.max(0, slowT - rdt); const dt = rdt * (slowT > 0 ? 0.3 : 1);
    try { pollPad(); } catch (err) { }
    pauseBtn.hidden = !(g && !net.role && !paused && panel.hidden && (phase === 'intro' || phase === 'kensho' || phase === 'ritual' || phase === 'walk' || phase === 'shikiri' || phase === 'bout' || phase === 'reset'));
    if (net.role === 'host') hostTick(); else if (net.role === 'guest') guestTick();
    if (g && !paused && !gx()) {
      if (phase === 'kensho' && ken) { ken.t += rdt; if (ken.t > 1.4 + ken.n * 0.16) { const go = ken.go; ken = null; go(); } }
      if (phase === 'intro') { intro.t += rdt; if (intro.t > (intro.big ? 2.6 : 1.9) + intro.cer) { const go = intro.go; intro = null; go(); } }
      else if (phase === 'ritual') ritTick(rdt);
      else if (phase === 'walk' || phase === 'reset') { walkT += rdt; const k = Math.min(1, walkT / (phase === 'reset' ? 1.4 : 0.9)); for (const w of [P, E]) { const e = k * 0.2 + (k >= 1 ? 1 : 0); w.x = lerp(w.x, -w.side * START_X, e); w.y = lerp(w.y, 0, e); w.vx = w.vy = 0; w.launched = false; w.h = 0.3; w.face = w.side > 0 ? 0 : Math.PI; w.state = 'stand'; w.lx = w.ly = 0; w.walk += rdt * 6; } if (k >= 1) startShikiri(); }
      else if (phase === 'shikiri') { shikiriTick(rdt); if (phase === 'shikiri' || phase === 'bout') step(g, 0); }
      if (phase === 'bout' || phase === 'decision') {
        if (phase === 'bout') { if (sk) shikiriTick(rdt); if (phase === 'bout' && P.launched) { playerInput(); hostDelay(); } if (mode === 'versus' && phase === 'bout' && E.launched) withP2(playerInput); }
        if (phase === 'bout' || phase === 'decision') {
          hitStop = Math.max(0, hitStop - rdt); if (hitStop <= 0) acc += dt * pace(); let n = 0;
          trailT -= rdt; if (trailT <= 0 && phase === 'bout') { trailT = 0.07;
            for (const w of [P, E]) if (w.state === 'stand' && hyp(w.vx, w.vy) > 1.8 && Math.random() < 0.6) fx.push({ k: 'dust', x: w.x - w.vx * 0.05, y: w.y - w.vy * 0.05, z: 0.05, vx: -w.vx * 0.2 + (Math.random() - 0.5) * 0.6, vy: -w.vy * 0.2, vz: 0.3 + Math.random() * 0.5, life: 0.45 });
            for (const w of [P, E]) if (w.state === 'stand' && Math.random() < 0.5 * Math.max(w.tired || 0, (w.teeter || 0) * 0.8)) fx.push({ k: 'sweat', x: w.x, y: w.y, z: 1.5, vx: (Math.random() - 0.5) * 1.6, vy: (Math.random() - 0.5), vz: 0.8 + Math.random(), life: 0.5 });
            for (const w of [P, E]) if (w.edgeBrace) for (let i = 0; i < 3; i++) { const r2 = hyp(w.x, w.y) || 1; fx.push({ k: 'sand', x: w.x + w.x / r2 * 0.2, y: w.y + w.y / r2 * 0.2 + (Math.random() - 0.5) * 0.3, z: 0.05, vx: w.x / r2 * (1 + Math.random() * 1.5), vy: w.y / r2 * (1 + Math.random()), vz: 1 + Math.random() * 1.5, life: 0.45 }); } for (const w of [P, E]) if (w.state === 'stand' && w.launched && (w.vx * w.nx + w.vy * w.ny) < -0.6) fx.push({ k: 'dust', x: w.x + w.nx * 0.2, y: w.y + (Math.random() - 0.5) * 0.3, z: 0.03, vx: w.nx * 0.6, vy: 0, vz: 0.4, life: 0.4 }); }
          while (acc >= 1 / 120 && n++ < 8) { acc -= 1 / 120; if (phase === 'bout' && (mode === 'versus' || mode === 'online')) { } else if (phase === 'bout') ai(g, E, P); else { E.sx = E.sy = 0; E.pushing = false; } step(g, 1 / 120); }
          events(); lessonTick();
          if (P && E) { rec.push({ t: time, gt: g.t, a: snapW(P), b: snapW(E), gx: GY.x, gy: GY.y }); if (rec.length > 260) rec.shift(); }
        }
        if (phase === 'bout') {
          if ((P.loseT != null || E.loseT != null) && g.endAt == null) g.endAt = g.t + 0.22;
          if (g.endAt != null && g.t >= g.endAt) finish();
          else if (P.launched && E.launched && g.t - (g.startT || 0) > 90) { dec = { d: { rematch: true }, t: 0, shown: true }; phase = 'decision'; say('Mizu-iri', 'A long one. Rematch!', 1.8); }
          if (P.launched && E.launched && time - (GY.callT || 0) > 2.6 && g.t - g.lastAct < 0.6) { GY.callT = time + Math.random(); gyoji_('Nokotta!'); voice([500, 440, 390], 0.22, 0.1); }
          const slow = hyp(P.vx, P.vy) < 0.15 && hyp(E.vx, E.vy) < 0.15 && g.t - g.lastAct > 1; stall = slow ? stall + dt : 0; if (stall > 3.5) { stall = 0; gyoji_('Hakkeyoi!'); sfx.shout2(); }
        } else if (phase === 'decision' && dec) {
          dec.t += rdt; if (!dec.shown && dec.t > 1.8) { announce(); dec.t = 0; }
          if (dec.shown && dec.d.W && !dec.d.rematch) { const Wn = dec.d.W, Ls = Wn === P ? E : P, ht = time - (Wn.happyT || time), ke = kenEnd(), mark = w => -w.side * START_X;
            if (!gx()) { for (const w of [Wn, Ls]) { w.vx = w.vy = 0; w.lx *= 0.8; w.ly *= 0.8; w.wind = null; release(w, 'l'); release(w, 'r'); w.armT = 0; w.pushing = false; w.ott = { l: false, r: false }; w.draw = { l: false, r: false }; w.hl.g = w.hr.g = false; w.hl.want = w.hr.want = false; w.pushing = false; w.sx = w.sy = 0; }
              if (ht > 0.55 && Ls.state === 'fall') { Ls.state = 'stand'; Ls.fallT = 0; Ls.lx = Ls.ly = 0; Ls.stagger = 0; Ls.lifted = 0; }
              const turn = (w, a) => { w.face += clamp(Math.atan2(Math.sin(a - w.face), Math.cos(a - w.face)), -rdt * 5, rdt * 5); };
              if (ht < K0) { for (const w of [Wn, Ls]) { if (w.state !== 'stand') continue; const tx = mark(w), dx = tx - w.x, dy = -w.y, dd = hyp(dx, dy); if (dd > 0.04) { const stp2 = Math.min(dd, rdt * 2.6); w.x += dx / dd * stp2; w.y += dy / dd * stp2; turn(w, dd > 0.3 ? Math.atan2(dy, dx) : (w.side > 0 ? 0 : Math.PI)); } else turn(w, w.side > 0 ? 0 : Math.PI); w.bowK = clamp((ht - 1.75) / 0.25, 0, 1) * clamp((K0 - 0.1 - ht) / 0.25, 0, 1); if (dd > 0.25) w.bowK = 0; } if (ht > 1.75 && !dec.bowS) { dec.bowS = 1; sfx.clack(); } }
              else { Ls.bowK = 0; Wn.bowK = 0; if (Ls.state === 'stand' && Math.abs(Ls.x) < 3.4) { Ls.x += -Ls.side * rdt * 1.5; turn(Ls, Ls.side > 0 ? Math.PI : 0); } } }
            const stp = ht < K0 + 0.5 ? -1 : ht > ke - 1.0 ? 3 : Math.min(2, Math.floor((ht - K0 - 0.5) / (ke - K0 - 1.5) * 3));
            if (ht > K0 - 0.5) { const sx = Wn.side > 0 ? 1 : -1, tx = Wn.x + sx * 0.95, ty = Wn.y - 0.05; GY.x = lerp(GY.x, tx, Math.min(1, rdt * 3.5)); GY.y = lerp(GY.y, ty, Math.min(1, rdt * 3.5)); GY.mv = Math.min(1, hyp(tx - GY.x, ty - GY.y)); }
            if (stp !== dec.kst) { dec.kst = stp; if (nEnv() > 0 && stp >= 0 && stp <= 2) sfx.clack(); if (nEnv() === 0 && stp === 0) sfx.swish(); if (stp === 3 && nEnv() > 0) { jingle.coin(); fx.push({ k: 'txt', x: Wn.x, y: Wn.y, z: 2.2, vx: 0, vy: 0, vz: 0.5, life: 1.3, t: '+' + nEnv() + ' envelope' + (nEnv() > 1 ? 's' : ''), c: '#ffd97a', still: 1 }); } } }
          if (!dec.shown) { }
          else if (dec.shown && dec.t > (dec.d.rematch ? 2.2 : Math.max(3.4, kenEnd() + 0.6))) { if (dec.d.rematch) { sk = null; startBout(true); } else result(); }
        }
      }
    }
    // render
    const realT = time; if (phase === 'replay' && rp && g) { rp.i += rdt * 60 * 0.42; if (rp.i >= rp.f.length - 1) endReplay(); else { const sn = rp.f[Math.floor(rp.i)]; Object.assign(P, sn.a); Object.assign(E, sn.b); GY.x = sn.gx; GY.y = sn.gy; g.t = sn.gt; time = sn.t; } }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (g) { const d = hyp(P.x - E.x, P.y - E.y), fight = phase === 'bout' || phase === 'decision'; Z = lerp(Z, fight ? clamp(1.4 - 0.22 * d, 1.0, 1.2) + (slowT > 0 ? 0.16 : 0) + (phase === 'bout' && (P.edgeBrace || E.edgeBrace) ? 0.1 : 0) : 1, 0.07); camx = lerp(camx, (P.x + E.x) * (fight ? 0.5 : 0.25), 0.08);
      if (fight) {
        const halfView = SCR.w / (2 * S0 * Z);
        const margin = Math.min(0.88, halfView - Math.abs(P.x - E.x) / 2);
        camx = clamp(camx, Math.max(P.x, E.x) + margin - halfView, Math.min(P.x, E.x) - margin + halfView);
      } camy = lerp(camy, (P.y + E.y) * (fight ? 0.36 : 0.25), 0.08); } else { camx = camy = 0; Z = 1; }
    S = S0 * Z;
    shell(); legend();
    if (mode === 'versus' && g) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, SCR.y); ctx.clip(); ctx.translate(W, H); ctx.rotate(Math.PI); shell(); ctx.restore(); }
    ctx.save(); rrect(SCR.x, SCR.y, SCR.w, SCR.h, 8); ctx.clip(); ctx.translate(SCR.x, SCR.y); const W0 = W, H0 = H; W = SCR.w; H = SCR.h; // everything in here draws in screen space
    ctx.save(); if (shake > 0 && !reducedEffects()) ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    gyTick(rdt); ambTick(); musTick(); scene(); const gyF = g && GY.y > (P.y + E.y) / 2 + 0.05; if (!gyF) gyoji();
    if (g) { drawPair(dt); if (gyF) gyoji(); drawFx(rdt); }
    ctx.restore();
    { const vg = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.4, cx, cy, Math.max(W, H) * 0.85); vg.addColorStop(0, 'rgba(8,10,26,0)'); vg.addColorStop(1, 'rgba(8,10,26,0.5)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    { // cinematic bars and the impact frame
      const lb = (slowT > 0 || (phase === 'decision' && dec && !dec.shown) || phase === 'intro' || phase === 'replay') ? 1 : 0; frame.lb = lerp(frame.lb || 0, lb, 0.18); if (frame.lb > 0.01) { const bh = H * 0.085 * frame.lb; ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
      if (impact > 0) impact = Math.max(0,impact-rdt);
      if (impact > 0 && !reducedEffects() && g) { const L = P.state !== 'stand' ? P : E, q = proj(L.x, L.y, 0.6); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#14141c'; ctx.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (i % 3) * 0.07, r1 = Math.max(W, H) * (0.22 + (i % 4) * 0.035), r2 = Math.max(W, H); ctx.lineWidth = 2 + (i % 3) * 2.5; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); ctx.lineTo(q.x + Math.cos(a) * r2, q.y + Math.sin(a) * r2); ctx.stroke(); } }
      if (phase === 'replay') { text('REPLAY', 14, H * 0.085 * (frame.lb || 1) + 18, 14, '#ff5a4a', 'left'); text('0.4×', W - 14, H * 0.085 * (frame.lb || 1) + 18, 12, 'rgba(255,255,255,0.8)', 'right', false); }
      if (slowT > 0 && g) { heartT -= rdt; if (heartT <= 0) { heartT = 0.42; jingle.heart(); } }
      if (phase === 'intro' && intro && g && intro.t < intro.cer) { const t = intro.t, a = clamp(t / 0.3, 0, 1) * clamp((intro.cer - t) / 0.25, 0, 1), up = clamp((t - 0.7) / 0.35, 0, 1) * (t > 1.5 ? clamp((1.75 - t) / 0.2, 0, 1) : 1); ctx.globalAlpha = a; const gr = ctx.createRadialGradient(W / 2, H * 0.45, 10, W / 2, H * 0.5, H * 0.8); gr.addColorStop(0, '#4a5083'); gr.addColorStop(1, '#0b0d1c'); ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H); ctx.fillStyle = '#e9cf9a'; ctx.beginPath(); ctx.ellipse(W / 2, H * 0.86, W * 0.55, H * 0.1, 0, 0, TAU); ctx.fill(); portrait(ctx, W / 2, H * 0.52 + Math.abs(Math.sin(Math.min(t, 0.6) / 0.6 * Math.PI)) * -6, Math.min(W, H) * 0.14, look(), { apron: true, up, shp: P.shp }); text('Ring-entering', W / 2, H * 0.13, 12, 'rgba(255,255,255,0.8)', 'center', false); text(P.name, W / 2, H * 0.2, Math.min(24, W * 0.065), '#ffd97a'); ctx.globalAlpha = 1; if (up > 0.9 && !intro.clap) { intro.clap = 1; sfx.clack(); sfx.cheer(0.8); } }
      else if (phase === 'intro' && intro && g) { const t = intro.t - intro.cer, e = clamp(t / 0.35, 0, 1), o = 1 - Math.pow(1 - e, 3), out = clamp((t - (intro.big ? 2.25 : 1.55)) / 0.35, 0, 1), sl = (1 - o) * W + out * W;
        ctx.fillStyle = 'rgba(5,6,12,0.55)'; ctx.fillRect(0, 0, W, H);
        ctx.save(); ctx.transform(1, 0, -0.22, 1, 0, 0); ctx.fillStyle = P.color; ctx.fillRect(-W * 0.2 - sl, H * 0.3, W * 0.95, H * 0.17); ctx.fillStyle = E.color; ctx.fillRect(W * 0.42 + sl, H * 0.53, W * 0.95, H * 0.17); ctx.restore();
        text(P.name, W * 0.07 - sl, H * 0.3 + H * 0.105, Math.min(26, W * 0.07), '#fff', 'left'); text(E.name, W * 0.93 + sl, H * 0.53 + H * 0.105, Math.min(26, W * 0.07), '#fff', 'right');
        text(Math.round(P.mass) + ' kg', W * 0.07 - sl, H * 0.3 + H * 0.15, 11, 'rgba(255,255,255,0.85)', 'left', false); text(Math.round(E.mass) + ' kg', W * 0.93 + sl, H * 0.53 + H * 0.15, 11, 'rgba(255,255,255,0.85)', 'right', false);
        if (t > 0.3 && out < 0.5) { const k = 1 + Math.max(0, 0.5 - t) * 3; text('VS', W / 2, H * 0.5 + 8, 30 * k, '#ffd97a'); }
        if (intro.big && t > 0.5 && out < 0.5) { ctx.fillStyle = '#b23a2e'; ctx.fillRect(0, H * 0.14, W, 26); text(E.boss ? 'THE PRODIGY' : 'RIVAL BOUT', W / 2, H * 0.14 + 18, 14, '#fff'); }
        if (out < 0.5) text((cb && cb.o.label ? cb.o.label + ' · ' : '') + (VEN >= 0 ? VENUES[VEN].name : 'Stable practice ring'), W / 2, H * 0.86, 12, 'rgba(255,255,255,0.85)', 'center', false); }
    }
    if (flash > 0 && !reducedEffects()) { ctx.fillStyle = `rgba(255,255,255,${flash * 0.5})`; ctx.fillRect(0, 0, W, H); }
    W = W0; H = H0; ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.08)'; ctx.lineWidth = 2; rrect(SCR.x + 1, SCR.y + 1, SCR.w - 2, SCR.h - 2, 8); ctx.stroke();
    if (phase !== 'title') { ctx.save(); ctx.beginPath(); ctx.rect(SCR.x, SCR.y, SCR.w, SCR.h); ctx.clip(); const cx0 = SCR.x + SCR.w / 2, cy0 = SCR.y + SCR.h * 0.58, vg = ctx.createRadialGradient(cx0, cy0, SCR.w * 0.28, cx0, cy0, SCR.w * 0.95); vg.addColorStop(0, 'rgba(255,240,200,0.07)'); vg.addColorStop(0.45, 'rgba(30,14,30,0)'); vg.addColorStop(1, 'rgba(24,10,30,0.42)'); ctx.fillStyle = vg; ctx.fillRect(SCR.x, SCR.y, SCR.w, SCR.h); ctx.restore(); }
    hud();
    if (mode === 'versus' && g) { ctx.save(); ctx.translate(W, H); ctx.rotate(Math.PI); withP2(() => { if (phase === 'bout' && P.launched) controls(); else if (sk && sk.t != null && !P.launched) { const f = fists(), r = FIST.r, fy2 = FIST.y; for (const [on, x] of [[f.L, FIST.lx], [f.R, FIST.rx]]) { ell(x, fy2 + 4, r + 4, r + 4, '#2a2c3a'); ell(x, fy2, r, r, on ? '#2f6fb0' : '#8a8fa8', '#fff', 2.5); text('FIST', x, fy2 + 5, 14, '#fff'); } text(sk.go != null ? 'GO! Release!' : 'Player 2 · hold both thumbs', DEV.cx, STRIP.y + 20, sk.go != null ? 18 : 13, sk.go != null ? '#9fd0ff' : '#fff'); } }); ctx.restore(); }
    clipTick(); time = realT;
    requestAnimationFrame(frame);
  }
  toTitle(); requestAnimationFrame(frame);
  try { const fm = /[?&]fight=([A-Za-z]{4})(?:&|$)/.exec(location.search || ''); if (fm) { net.inv = fm[1].toUpperCase(); history.replaceState(null, '', location.pathname); show(`<p class="eyebrow">Head to head</p><h2>You have been challenged</h2><p class="code4 big">${net.inv}</p><p class="lede">A friend is waiting in the ring. Step in and the bout starts on both phones.</p><div class="btns"><button data-a="onfight" class="primary">Accept the challenge</button><button data-a="title">Not now</button></div>`); } } catch (e) { }
  setInterval(() => { try { if (save.career) localStorage.setItem('mochi-basho-auto', JSON.stringify({ t: Date.now(), career: save.career })); } catch (e) { } }, 60000);
  return { get phase() { return phase; }, get g() { return g; }, startBout, save, setFoe: i => { foeIdx = i; }, sk: () => sk, BT, STK, ptr, DEV, SCR, STRIP, DECK, GY, net, audio: () => AC ? AC.state + (AMB ? ' amb' : '') : 'none' };
}
if (typeof document !== 'undefined') window.addEventListener('DOMContentLoaded', () => { window.__game = boot(); });
if (typeof module !== 'undefined') module.exports.boot = boot;
