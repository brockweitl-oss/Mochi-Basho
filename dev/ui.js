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
  const cv = $('c'), panel = $('panel'), skipBtn = $('skip'), pauseBtn = $('pause'); let paused = false;
  let ctx = cv.getContext('2d');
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
      [/Hold L HAND (?:for )?0\.6 s, tap R HAND to tug, then (?:swipe )?L HAND ↓/g, pad?'Hold X for 0.6 s, tap B to tug, then flick the right stick down':'Hold left click for 0.6 s, tap E to tug, then drag down'],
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
      if (vsLayout) {
        const sd = Math.min(Math.floor(H*.31),clamp((H - 260) / 2, 170, 250));
        SCR.x = DEV.x + 14; SCR.w = DEV.w - 28; SCR.y = sd; SCR.h = H - 2 * sd;
        STRIP.x = SCR.x; STRIP.w = SCR.w; STRIP.y = SCR.y + SCR.h + 4; STRIP.h = H<500?18:30;
      }
      DECK.y = STRIP.y + STRIP.h + 6; DECK.h = Math.max(150, H - SAFE.b - 8 - DECK.y);
      if (vsLayout) {
        DECK.h=Math.max(1,H-SAFE.b-4-DECK.y);
        r = Math.min(40, DEV.w * 0.1, DECK.h * 0.18);
      }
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
    skipBtn.style.top = (SCR.y + SCR.h - 41) + 'px';
    skipBtn.style.right = (W - SCR.x - SCR.w + 8) + 'px';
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
    battle: { bpm: 138, f: (i, t) => { const k = i % 16; if (k === 0 || k === 6 || k === 8) boom(t, 0.3, 110); if (k === 3 || k === 11 || k === 14) boom(t, 0.16, 150); if (k % 2 === 0) tok(t, 0.022, 2000); const m = [5, _, 5, 7, _, 5, 8, _, 5, _, 5, 7, _, 9, 8, 7][k]; if (m >= 0) pluck(m, t, 0.075, 0.22); if (k === 0) pluck([0, 0, 2, 3][(i >> 4) % 4], t, 0.1, 0.5); if (!reducedEffects() && excite > 0.55 && (k === 4 || k === 12)) flute([12, 14, 13, 15][(i >> 3) % 4], t, 0.35, 0.05); } },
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
  const K0 = 2.7, nEnv = () => VEN >= 0 ? Math.max(0, BOUT.kensho || 0) : 0, kenEnd = () => (nEnv() > 0 ? 6.6 : 4.4);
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
  function playS(n, v, rate=1) { try { const s2 = AC.createBufferSource(), g2 = AC.createGain(); s2.buffer = SMP[n]; s2.playbackRate.value=rate; g2.gain.value = v; s2.connect(g2); g2.connect(MG); s2.start(); } catch (e) { } }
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
  // One small sprite sheet per active venue. Rows cycle through watching,
  // clapping, cheering and holding a fan, with staggered timing per seat.
  let spectators;
  function gallerySheet(V) {
    if (spectators?.venue === V) return spectators.sheet;
    const sheet=document.createElement('canvas'), saved=ctx;
    sheet.width=24*80; sheet.height=5*96;
    try {
      ctx=sheet.getContext('2d');
      for (let id=0;id<24;id++) for (let pose=0;pose<5;pose++) {
        const hair=['#332531','#211c29','#704136','#a49291','#252840','#412631'][id%6];
        const skin=['#f6c295','#db956f','#e8ac84','#f8cfaa','#bc774e'][id%5];
        const coat=id%4?V.coat[(id*3)%V.coat.length]:['#445876','#5d3d4e','#ada08b'][id/4%3];
        const up=pose===3, fan=pose===4;
        ctx.save();ctx.translate(id*80+40,pose*96+89);
        ctx.lineJoin=ctx.lineCap='round';
        ell(0,-8,27,8,'#39243f');
        ell(0,-19,24,18,shade(coat,-.28),'#281f31',2);
        ell(0,-23,19,13,coat);
        hallLine(-11,-33,4,-12,'#fff2d8',4);hallLine(11,-33,-3,-13,shade(coat,-.42),6);
        ctx.save();ctx.translate((id%3-1)*2,-46-(id%4)*1.5);
        if(id%4===0)ell(0,-18,11,9,hair);
        if(id%4===1)ell(0,5,21,22,hair);
        ell(0,0,20,20,hair,'#231e2c',2);
        for(const s of [-1,1])ell(s*17,6,4,5,skin);
        ell(0,5,17,16,skin);
        ell(0,-8,18,8,hair);
        ell(-7,-10,6,2,'#ffdbc13d');
        if(id%3===0)ell(11,-2,6,7,hair);
        for(const s of [-1,1]){
          ell(s*7,7,1.9,2.7,'#312236');
          ell(s*11,11,4,2,'#e4645488');
          if(id%5===3)ell(s*7,7,6,5,null,'#3c2c41',1.7);
        }
        if(up||pose===2)ell(0,14,3,3.7,'#71293c');
        else hallLine(-2,14,2,14,'#8a463f',1.4);
        ctx.restore();
        for(const s of [-1,1]){
          const x=s*[10,4,12,32,22][pose],y=[-11,-21,-19,-55,-27][pose];
          hallLine(s*19,-23,s*24,up?-37:-12,shade(coat,-.17),14);
          hallLine(s*24,up?-37:-12,x,y,coat,12);
          ell(x,y,5,6,skin,'#432531',1);
        }
        if(fan){
          hallLine(22,-23,26,-47,'#e8b970',3);
          ell(26,-48,12,13,'#fff7d8','#512639',2);ell(26,-48,6,6,V.ban[id%3]);
        }
        ctx.restore();
      }
    } finally { ctx=saved; }
    spectators={venue:V,sheet};
    return sheet;
  }
  function hallLine(x,y,x2,y2,col,w) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);
    ctx.lineWidth=w;ctx.strokeStyle=col;ctx.stroke();
  }
  function gallery(V,top) {
    if(top<5) return;
    const sheet=gallerySheet(V), base=clamp(Math.min(W*.071,H*.065),18,39);
    const still=reducedEffects(), t=still?0:time, dn=dens();
    const edge=g && phase==='bout' && (P.edgeBrace||E.edgeBrace);
    const finish=phase==='decision' && dec?.shown;
    const focus=g?proj((P.x+E.x)*.5,0,0).x:cx;
    const energy=still?0:finish?1:Math.min(1,excite+(edge?.22:0));
    const rail=(y,k,c,l)=>{
      ctx.beginPath();ctx.moveTo(-1,y+k);ctx.quadraticCurveTo(cx,y-k,W+1,y+k);
      ctx.lineWidth=l;ctx.strokeStyle=c;ctx.stroke();
    };
    ctx.save();ctx.lineCap='round';
    ctx.beginPath();ctx.rect(0,0,W,top);ctx.clip();
    const rows=Math.min(10,Math.ceil(top/(base*.61)));
    for(let row=rows-1;row>=0;row--){
      const u=base*Math.max(.66,1-row*.085), y=top-10-row*base*.64;
      if(y<2)continue;
      const arc=Math.min(10,u*.34), gap=u*.81, count=Math.ceil(cx/gap)+4;
      rail(y-3,arc,'#221929',u*.82);rail(y+1,arc,'#67324b',u*.43);
      // Alternating boxes are offset by half a seat. Aisles break up the tiers.
      for(let i=-count;i<=count;i++){
        const n=(i+256)*113+row*53, id=(n*31+Math.floor(n/7))%24;
        const x=cx+(i+(row%2)*.5)*gap-camx*S*.19;
        if(x < -u || x>W+u || (i+243)%9===0) continue;
        const fy=y+arc*Math.pow((x-cx)/cx,2),rand=(n*593%997)/997;
        if(rand>dn) {ell(x,fy-4,gap*.45,3,'#a6434f');continue;}
        const wave=Math.sin(t*8-n*.83), active=(n*139%911)/911<energy;
        const pose=active?(finish&&id%2 || energy>.82&&id%4===1?3:wave>0?1:2):id%(V.acc==='fans'?4:13)===0?4:0;
        const lean=clamp((focus-x)/W,-.5,.5)*u*(edge?.21:.08);
        const sz=u*(1+((n*227%13)-6)*.01);
        const bob=still?0:(active?wave*.046+energy*.055:.012*Math.sin(t*2+n))*u;
        ctx.drawImage(sheet,id*80,pose*96,80,96,x-sz*.5+lean,fy-sz*1.09-bob,sz,sz*1.2);
      }
      rail(y+1,arc,'#271721',u*.26);rail(y,arc,'#85432e',u*.15);rail(y-1,arc,'#ce9054',1);
      for(let i=-count;i<=count;i+=1){
        if((i+243)%9!==0)continue;
        const x=cx+(i+(row%2)*.5)*gap-camx*S*.19, fy=y+arc*((x-cx)/cx)**2;
        ctx.fillStyle='#552f29';ctx.fillRect(x-3,fy-u*.56,6,u*.67);
        ctx.fillStyle='#e0af66';ctx.fillRect(x-4,fy-u*.56,8,3);
      }
      ctx.fillStyle=row?'#16152d37':'#25183411';ctx.fillRect(0,0,W,y+arc+3);
    }
    ctx.fillStyle='#28161b';ctx.fillRect(0,top-9,W,9);
    ctx.fillStyle='#b9733d';ctx.fillRect(0,top-9,W,2);
    ctx.restore();
  }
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
  const LOOKS = { skin: ['#f9dcc0', '#f7d3ad', '#eebf94', '#d9a06c', '#a8703f', '#7a4a2a'], belt: ['#f08a24', '#b23a2e', '#2f6fb0', '#3d8f6b', '#6b3fa0', '#d9486e', '#c9a227', '#26262b', '#f4f1e8', '#317a86','#1f395f','#8e1d51','#12a193','#ffbb92','#647185','#833f2b'], trait: ['mikan', 'yuzu', 'peach', 'dango', 'leaf', 'cat', 'rabbit', 'fox','panda','bear','tanuki','band','nori','powder','none'], pattern: ['Classic','Waves','Diamonds','Stripes'], build: [['Lean', 0.94], ['Solid', 1], ['Round', 1.07]],
    apc: ['#1f3a6b', '#7a1f1f', '#1f5a3a', '#f4f1e8', '#26262b', '#f08a24', '#4a2a6b', '#c9a227','#167a85','#bd3b60','#474e77','#b75020'], em: ['mikan', 'wave', 'mountain', 'sun', 'cat', 'bolt', 'flower', 'torii', 'fan', 'star', 'cup', 'gold', 'rope'], eyes: ['Round', 'Sleepy', 'Fierce', 'Sparkle'], brows: ['None', 'Thin', 'Thick', 'Angry'], pat: ['Plain', 'Waves', 'Stripes', 'Sunburst', 'Checks'], fr: [['Gold', '#e8b93a'], ['Red', '#c0392b'], ['White', '#f4f1e8'], ['Silver', '#b9c0c9'], ['Purple', '#6a3fa5']] };
  const EMLOCK = { cup: ['cup', 'Win a championship in career'], gold: ['gold', 'Win a gold star in career'], rope: ['rope', 'Reach yokozuna in career'] };
  const unl = () => (save.unl = save.unl || {});
  const cleanName = v => { v = String(v || '').replace(/[^A-Za-z\- ]/g, '').replace(/\s+/g, ' ').trim().slice(0, 14); return v ? v.charAt(0).toUpperCase() + v.slice(1) : ''; };
  // Shape the drawing only. A cosmetic choice must never alter the simulated
  // weight, collision radius or reach, including on peers with older saves.
  const frames = [
    ['Balanced',1,1,1],['Broad shoulders',.94,1.168,1.01],
    ['Full waist',1.213,.957,1.07],['Thick thighs',.962,1.016,1.197]
  ];
  const faceCuts = [
    ['Round',1,1,.97,.426],['Oval',.908,1.052,.915,.355],
    ['Square',1.038,.971,1.04,.685],['Plump',1.101,.967,1.015,.465]
  ];
  const hairTones = [
    ['Ink','#645e8b','#353853','#191625','#282033','#493143'],
    ['Walnut','#ad7956','#74402d','#3c2021','#472124','#7b4432'],
    ['Copper','#fbb16d','#c86939','#7d3426','#963c28','#c65e31'],
    ['Silver','#f6ebe0','#bab5c6','#76748e','#696477','#524e60']
  ];
  const variant = n => Number.isInteger(n) && n>=0 && n<=3 ? n : 0;
  function frameArt(base,index){
    if(base && (!base.belly || !base.chest || !base.leg || !base.tall)){
      base={...base,belly:base.belly||1,chest:base.chest||1,leg:base.leg||1,tall:base.tall||1};
    }
    if(!index||base?.frameApplied)return base;
    const [,belly,chest,leg]=frames[variant(index)];
    return {...base,frameApplied:true,belly:(base?.belly||1)*belly,
      chest:(base?.chest||1)*chest,leg:(base?.leg||1)*leg,tall:base?.tall||1};
  }
  function look() {
    const L=save.look=Object.assign({ skin: 1, belt: 0, trait: 0, hair: 0, mark: 0, wraps: 1, build: 1, low: 'own', apc: 0, em: 0, fr: 0, eyes: 0, brows: 0, blush: 1, pattern: 0, pat: 0, name: 'Mikanmaru' },save.look||{});
    for(const key of ['frameShape','faceCut','hairTone'])L[key]=variant(L[key]);
    // Old saves and restored slots may point outside the current palettes.
    for(const key of ['belt','skin','build']){
      const n=L[key];
      if(!Number.isInteger(n)||n<0||n>=LOOKS[key].length)L[key]=key==='belt'?0:1;
    }
    const k=LOOKS.em[L.em];
    if(EMLOCK[k]&&!unl()[EMLOCK[k][0]])L.em=0;
    return L;
  }
  function lookCfg() { const L = look(); return { name: L.name || 'Mikanmaru', color: LOOKS.belt[L.belt], skin: LOOKS.skin[L.skin], trait: LOOKS.trait[L.trait], wideK: LOOKS.build[L.build][1], low: L.low, hair: L.hair, mark: L.mark, wraps: L.wraps, pattern: L.pattern, eyes: L.eyes, brows: L.brows, blush: L.blush, frameShape:L.frameShape,faceCut:L.faceCut,hairTone:L.hairTone }; }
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
  // Draw the same embroidered motif along either an illustrated belt or a 3D arc.
  function beltMotif(c,pattern,at,scale,color) {
    if (![1,2,3].includes(pattern)) return;
    c.save();c.lineJoin='round';c.lineCap='round';
    c.strokeStyle=c.fillStyle=color==='#f4f1e8'?'#42234ecc':'#fff1bce5';
    c.lineWidth=scale*.037;
    for(let i=0;i<8;i++){
      const a=at((i+.04)/8), b=at((i+.96)/8), x=b.x-a.x,y=b.y-a.y,d=hyp(x,y);
      if(d<scale*.065) continue;
      c.save();c.translate(a.x,a.y);c.rotate(Math.atan2(y,x));c.beginPath();
      if(pattern===1){
        for(const r of [.49,.24]){c.moveTo(d*(.5-r),scale*.065);c.arc(d*.5,scale*.065,d*r,Math.PI,TAU);}
        c.stroke();
      }else if(pattern===2){
        c.moveTo(0,0);c.lineTo(.5*d,-.103*scale);c.lineTo(d,0);c.lineTo(.5*d,.103*scale);c.closePath();c.fill();
      }else{
        c.moveTo(.1*d,scale*.119);c.lineTo(.55*d,-scale*.119);c.moveTo(.46*d,scale*.119);c.lineTo(.91*d,-scale*.119);c.stroke();
      }
      c.restore();
    }
    c.restore();
  }
  // Head radius in units of the unscaled torso. The ring, tumbling rig
  // and illustrated portraits all use this proportion.
  const RIKISHI_HEAD=.56;
  function waistScale(w){
    // Body radius already grows with mass. Ease the extra width from the
    // archetype so the heaviest wrestlers have room to bend over the belt.
    const width=(w.shp?.belly??1)*(w.wide||1);
    return width<=1.1?width:1.1+(width-1.1)*.42;
  }
  function portrait(c2, x, y, unit, L, o) {
    // Keep the feet on the same platform as a wrestler grows. Apply the
    // career height once, whether or not the cast specifies a horizontal slot.
    const player = o.you || !o.skin, SH = frameArt(o.shp,player?L.frameShape:o.frameShape)||{}, pose = o.pose || 'down';
    const floor = y + 2.01 * unit;
    const size = Math.min(unit * (o.sc || 1), floor / 4.87, (c2.canvas.height - floor) / .18);
    if (!(size>0)) return;
    y = floor - 2.01 * size;
    const u = 100, K = '#291d25', crease = '#6926229c', light = '#ffefbcad';
    const bk = LOOKS.build[o.build ?? (player ? L.build : 1)][1], skin = o.skin || LOOKS.skin[L.skin];
    const belt = o.black ? '#26262b' : (o.belt || LOOKS.belt[L.belt]);
    const breath = o.breath || 0, nod = o.nod || 0;
    const mid = 118 * bk * (.34 + .66 * (SH.belly || 1)), broad = 121 * bk * (.35 + .65 * (SH.chest || 1)) + 2*breath;
    const up = o.up || 0, mood = o.mood || (up > .5 ? 'grin' : 'neutral');
    const tr = o.trait || (player ? LOOKS.trait[L.trait] : 'none');
    const eyes = o.eyes ?? (player ? L.eyes : 0), brows = o.brows ?? (player ? L.brows : SH.brow || 0);
    const blush = o.blush ?? (player ? L.blush ?? 1 : 1);
    const style = player ? L.hair || 0 : o.sek ? 1 : 0, mark = player ? L.mark || 0 : 0;
    c2.save(); c2.translate(x,y); c2.scale(size/u,size/u); c2.lineJoin='round'; c2.lineCap='round';
    const stroke = (color,width) => { c2.strokeStyle=color; c2.lineWidth=width; c2.stroke(); };
    function paint(fill, width=5, edge=K) {
      if (fill) { c2.fillStyle=fill; c2.fill(); }
      if (width) stroke(edge,width);
    }
    function oval(a,b,rx,ry,fill,width=0,angle=0) {
      c2.beginPath(); c2.ellipse(a,b,rx,ry,angle,0,TAU); paint(fill,width);
    }
    function draw(first,...segments) {
      c2.beginPath(); c2.moveTo(...first);
      for (const p of segments) {
        if (p.length===2) c2.lineTo(...p);
        else if (p.length===4) c2.quadraticCurveTo(...p);
        else c2.bezierCurveTo(...p);
      }
    }
    function shape(fill,width,...points) { draw(...points); c2.closePath(); paint(fill,width); }
    function line(color,width,...points) { draw(...points); stroke(color,width); }
    function both(fn) {
      for (const sign of [-1,1]) { c2.save(); c2.scale(sign,1); fn(sign); c2.restore(); }
    }
    function gradient(g,stops) { for(const [t,col] of stops) g.addColorStop(t,col); return g; }
    function volume(a,b,r) {
      const g=gradient(c2.createRadialGradient(a-r*.27,b-r*.28,0,a,b,r),[
        [0,'#ffefc866'],[.45,'#ffc2820d'],[.77,'#96332919'],[.94,'#81243360'],[1,'#ba583a32']]);
      c2.fillStyle=g; c2.fill();
    }
    const silk = w => paint(gradient(c2.createLinearGradient(-w,0,w,0),[
      [0,'#150b218a'],[.18,'#fff6be61'],[.48,'#fff1a609'],[.88,'#15052373'],[1,'#ffd47787']]),0);
    oval(9,201,151*bk,16,'#26172942');
    both(()=>oval(84*bk,204,48*bk,8,'#3217205c'));

    // A wide planted stance, thighs turned outward with the knees over the toes.
    both(() => {
      c2.translate(77*bk,0); c2.scale((SH.leg || 1)*bk,1);
      shape(skin,5,[-64,82],[28,67],[55,115,52,136,34,155],[31,170,25,184],[13,197,-30,194,-32,179],[-37,152,-65,130,-64,82]);
      volume(0,125,71);
      shape('#8a35283d',0,[-57,97],[38,96],[24,126,-30,149,-27,174],[-55,133]);
      line(crease,3,[13,126],[29,135,38,121]);
      line(light,4,[15,116],[20,113,25,114]);
      shape(skin,5,[-30,178],[-37,188,-40,206,-15,207],[22,210,60,208,55,195],[51,183,39,186,24,174],[10,181,-8,183,-30,178]);
      volume(5,187,50);
      for (let i=0;i<4;i++) line(crease,3,[-2+i*13,206-i*.5],[-6+i*14,200,1+i*13,194-i]);
      oval(-17,194,9,3,light);
    });

    // Upper arms flex away from the chest. Forearms and hands overlap the body.
    function arm(sign) {
      const raised=pose==='wave' ? +(sign===1) : up+(sign===1 ? (o.greeting||0)*.15 : 0);
      const elbow=Math.max(mid*.87,broad)+15+raised*22;
      const wrist=Math.max(mid,broad)+27+44*raised, h=60-169*raised+(pose==='sad'?13:0);
      const ey=11-raised*64;
      shape(o.kimono||skin,5,[broad*.5,-78],[broad+6,-100,elbow+6,-69,elbow+22,ey-38],
        [elbow+44,ey+1,elbow+37,ey+31,elbow+9,ey+34],
        [elbow-23,ey+39,elbow-35,ey+24,elbow-44,ey+15],[broad*.46,-31]);
      volume(broad,-23,84);
      line(light,5,[broad-16,-76],[broad+4,-72,broad+13,-58]);
      if (pose==='cross'||(pose==='fist'&&sign===1)) return;
      // Forearm coordinates follow the elbow-to-wrist axis.
      c2.save(); c2.translate(elbow,ey);
      c2.rotate(Math.atan2(elbow-wrist,h-ey));
      const d=hyp(wrist-elbow,h-ey);
      draw([-34,-3],[-40,d*.28,-28,d*.8,-23,d],[20,d],[32,d*.67,41,d*.25,33,-9]);
      paint(skin,4); volume(0,d*.45,d*.95);
      line(crease,3,[-21,d-9],[-5,d-3,21,d-10]);
      line(light,4,[22,9],[23,14,20,23]);
      const wraps=player ? L.wraps ?? 1 : 0;
      if (wraps) {
        shape(['','#fff7dc','#273957',belt][wraps],3,[-29,d-21],[0,d-13,28,d-21],[24,d],[0,d+8,-25,d]);
        line('#7954437d',2,[-26,d-12],[0,d-5,25,d-12]);
      }
      c2.translate(0,d+11);
      if (raised>.55) {
        if (sign===1 && o.greeting) c2.rotate(o.greeting*.47);
        shape(skin,4,[-20,-17],[-44,-7,-40,11,-26,6],[-24,25,-20,38,-11,30],[-6,46,3,40,5,33],[13,41,20,30,18,24],[28,30,32,14,23,-16],[4,-9,-20,-17]);
        volume(0,5,34);
        line(crease,3,[-21,6],[-5,-2,-3,10]);
        for (const [a,b] of [[-11,30],[5,33],[18,24]]) line(crease,2.5,[a,b],[a-2,16]);
      } else fist();
      c2.restore();
    }
    function fist() {
      shape(skin,4,[-22,-15],[-35,-8,-34,22,-17,22],[-5,28,10,26,22,17],[33,10,32,-7,21,-16],[2,-10,-22,-15]);
      volume(0,3,31);
      shape(skin,3,[-20,-10],[-42,-2,-27,19,-19,9],[-15,3,-10,2,-7,-5]);
      for (let i=0;i<3;i++) line(crease,2.6,[-8+i*11,22-i*1.5],[-10+i*11,11-i]);
    }
    c2.save(); c2.translate(0,-3*breath);
    both(arm);

    // The neck sinks between the traps. The rib cage tapers in, then
    // the weight of the belly rounds out just above the silk.
    shape(skin,5,[0,-115],[38,-115,42,-94,broad*.66,-87],
      [broad*.93,-81,broad+1,-51,broad*.91,-19],
      [mid+15,20,mid+15,68,mid*.92,87],[mid*.6,123,-mid*.6,123,-mid*.92,87],
      [-mid-15,68,-mid-15,20,-broad*.91,-19],
      [-broad-1,-51,-broad*.93,-81,-broad*.66,-87],[-42,-94,-38,-115,0,-115]);
    volume(0,11,mid*1.05);
    oval(2,-77,54,15,'#77232b58');
    line('#9c493955',3,[-27,-67],[0,-55,27,-67]);
    both(() => {
      c2.scale(broad/121,1);
      // Let the shoulder flow into the upper arm, with the deepest
      // crease below it instead of a hard seam around the joint.
      if(!o.kimono) {
        const blend=gradient(c2.createLinearGradient(85,-37,124,-51),[
          [0,'#ffffff00'],[.43,skin],[.8,skin],[1,'#ffffff00']]);
        shape(blend,0,[73,-80],[93,-80,120,-73,127,-52],
          [126,-33,109,-33,104,-25],[97,-52,88,-65,73,-80]);
        line('#8a392e74',3,[111,-40],[111,-26,105,-20]);
      }
      line('#fff1be98',4,[47,-82],[62,-76,74,-77]);
      line('#963f3459',3,[15,-54],[32,-65,61,-64]);
      shape('#a1352724',0,[8,-19],[46,9,95,-15,102,-36],[103,-9,50,25,8,-19]);
      line('#85352584',3.2,[10,-18],[36,-2,84,-5,101,-32]);
      line('#ffefd080',4,[26,-47],[57,-55,75,-49]);
      line('#963f343d',3,[89,-15],[99,-14,102,-8]);
    });
    c2.restore();
    shape(skin,0,[-mid*.86,39],[-mid*.8,-26,mid*.8,-26,mid*.86,39],[mid*.92,99,-mid*.92,99,-mid*.86,39]);
    volume(0,17,mid*.9);
    oval(-mid*.38,18,mid*.14,5,'#ffefd54d',0,-.26);
    line('#8d332b9c',4,[-5,39],[0,45,5,39]);
    line('#fff3c28f',2.5,[-4,45],[0,47,4,45]);

    shape(belt,5,[-mid,50],[0,91,mid,50],[.96*mid,94],[0,132,-.96*mid,94]);
    silk(mid); stroke(K,5);
    for (const v of [58,84]) line('#ffefaf8a',2.5,[-.95*mid,v],[0,v+40,.95*mid,v]);
    beltMotif(c2,o.black?0:player?L.pattern:o.pattern,t=>({x:(2*t-1)*.94*mid,y:73+79*t*(1-t)}),u,belt);
    c2.strokeStyle=K; c2.lineWidth=5;
    if (o.kimono) {
      const hip=Math.max(130,mid+11);
      shape(o.kimono,5,[-broad,-67],[-34,-93],[34,-93],[broad,-67],[hip,95],[136,185],[0,219,-136,185],[-hip,95]);
      silk(136);
      shape('#fff6db',4,[-47,-83],[0,9],[47,-83]);
      line('#7390aa',6,[54,-68],[-84,171]);
      shape('#d9a442',4,[-122,37],[0,55,122,37],[124,71],[0,87,-124,71]);
    }
    else if (o.apron) { const ac = LOOKS.apc[L.apc], fc = LOOKS.fr[L.fr][1], aw = u * 0.95, ah = u * 1.25; c2.fillStyle = ac; c2.beginPath(); c2.moveTo(-aw * 0.8, u * 0.62); c2.lineTo(aw * 0.8, u * 0.62); c2.lineTo(aw, u * 0.62 + ah); c2.lineTo(-aw, u * 0.62 + ah); c2.closePath(); c2.fill();silk(aw); c2.stroke();
      { const pt = L.pat || 0; c2.save(); c2.beginPath(); c2.moveTo(-aw * 0.8, u * 0.62); c2.lineTo(aw * 0.8, u * 0.62); c2.lineTo(aw, u * 0.62 + ah); c2.lineTo(-aw, u * 0.62 + ah); c2.closePath(); c2.clip(); c2.strokeStyle = 'rgba(255,255,255,0.22)'; c2.fillStyle = 'rgba(255,255,255,0.16)'; c2.lineWidth = u * 0.07; if (pt === 1) for (let yy = 0; yy < 5; yy++) for (let xx = -3; xx <= 3; xx++) { c2.beginPath(); c2.arc(xx * u * 0.36 + (yy % 2) * u * 0.18, u * 0.9 + yy * u * 0.27, u * 0.17, Math.PI, TAU); c2.stroke(); } else if (pt === 2) for (let xx = -4; xx <= 4; xx++) c2.fillRect(xx * u * 0.26, u * 0.6, u * 0.11, ah + u * 0.1); else if (pt === 3) for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c2.beginPath(); c2.moveTo(0, u * 0.62 + ah * 0.46); c2.arc(0, u * 0.62 + ah * 0.46, u * 2, a, a + TAU / 32); c2.closePath(); c2.fill(); } else if (pt === 4) for (let yy = 0; yy < 6; yy++) for (let xx = -4; xx <= 4; xx++) if ((xx + yy) % 2 === 0) c2.fillRect(xx * u * 0.24, u * 0.62 + yy * u * 0.24, u * 0.24, u * 0.24); c2.restore(); c2.strokeStyle = K; c2.lineWidth = u * 0.06; }
      // Embroidered border and braided silk tassels.
      c2.strokeStyle=fc; c2.lineWidth=4;
      c2.strokeRect(-aw*.72,72,aw*1.44,ah-22);
      c2.save(); c2.setLineDash([4,4]); c2.lineWidth=1.5;
      c2.strokeRect(-aw*.78,67,aw*1.56,ah-12); c2.restore();
      emblem(c2,LOOKS.em[L.em],0,62+ah*.46,42);
      if (['mikan','sun'].includes(LOOKS.em[L.em])) oval(-13,109,7,4,'#fff3c8aa',0,-.45);
      line(K,10,[-aw,185],[aw,185]); line(fc,5,[-aw,185],[aw,185]);
      for(let i=-7;i<=7;i++) {
        const h=12.5*i, end=206-Math.abs(i)*.55;
        shape(fc,1.8,[h-4,188],[h+4,188],[h+6,end],[h,end+4,h-6,end]);
        line('#fff0afc9',2.3,[h-1,190],[h-2,end-2]);
        line('#74352188',1.7,[h+2,193],[h+3,end]);
      }
    }
    else {
      shape(belt,5,[-23,70],[0,74,23,70],[20,130],[0,141,-20,130]);
      silk(23);
      oval(0,90,10,10,'#ffc253',3);
      oval(-2,87,4,3,'#fff6bd');
      if (o.sek) for (let i=-3;i<=3;i++) {
        line(K,8,[i*13,109],[i*16,149+Math.abs(i)*3]);
        line(belt,5,[i*13,109],[i*16,149+Math.abs(i)*3]);
      }
    }
    if (pose==='cross') both(() => {
      shape(o.kimono||skin,5,[148,9],[148,32,112,44,77,35],[-77,-1],[-76,-39],[57,-23,112,-34,134,-12]);
      if (o.kimono) silk(150);
      else paint(gradient(c2.createLinearGradient(-77,0,140,0),[
        [0,'#a952382a'],[.47,'#ffefc851'],[.88,'#98363235'],[1,'#f3b56863']]),0);
      c2.translate(-78,-22); c2.rotate(1.76); fist();
    });
    if (pose==='fist') {
      shape(skin,5,[163,3],[171,31,115,52,71,20],[38,-10],[66,-38],[110,-10]);
      volume(116,-3,65);
      c2.save(); c2.translate(55,-28); c2.scale(1.46,1.46); c2.rotate(-2.9); fist(); c2.restore();
    }

    c2.translate(0,-132+(pose==='sad'?9:0)-3*breath+6*nod);
    if (nod) c2.rotate(nod*.079);
    // Use exactly the same facial proportions, lighting and accessories as the
    // wrestler on the clay. The cast and wardrobe render to their own canvas.
    const pen=ctx;
    try {
      ctx=c2;
      head3(0,0,RIKISHI_HEAD * 112,null,null,null,{
        state:'portrait',side:1,st:1,skin,trait:tr,hair:style,grey:o.grey,mark,
        eyes,brows,blush,mood,blink:o.blink||0,tilt:nod*.14,turn:(o.greeting||0)*.14,
        faceCut:player?L.faceCut:o.faceCut,hairTone:player?L.hairTone:o.hairTone
      },false);
    } finally {
      ctx=pen;
      c2.restore();
    }
  }
  // The cast is laid out in screen space. Behind it, paint a 640 x 300
  // landscape and crop at the sides for single-character career cards.
  function castSetting(c,sp) {
    const bg=sp.bg||'hall', accent=sp.accent||'#315575';
    const {width,height}=c.canvas, sx=Math.max(width/640,height/300),sy=height/300;
    const aspect=sy/sx,solo=sp.figs?.length===1;
    c.save();c.translate(width*.5-320*sx,0);c.scale(sx,sy);
    c.lineJoin=c.lineCap='round';
    // Keep the scenery fixed across redraws without advancing game randomness.
    let seed=5519;
    const rand=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
    const box=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(x,y,w,h);};
    const oval=(x,y,w,h,col,angle=0)=>{
      c.beginPath();c.ellipse(x,y,w,h,angle,0,TAU);c.fillStyle=col;c.fill();
    };
    const path=(col,lw,...pts)=>{
      c.beginPath();c.moveTo(pts[0],pts[1]);
      for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
      if(lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke();}
      else{c.closePath();c.fillStyle=col;c.fill();}
    };
    const grad=(a,b,...colors)=>{
      const g=c.createLinearGradient(0,a,0,b);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));return g;
    };
    const glow=(x,y,r,col)=>{
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,'#ffcf8500');
      box(x-r,y-r,r*2,r*2,g);
    };
    const sides=fn=>{
      for(let k=0;k<2;k++){
        c.save();if(k){c.translate(640,0);c.scale(-1,1);}
        fn(k);c.restore();
      }
    };
    function lantern(x,y,s){
      c.save();c.translate(x,y);c.scale(s*aspect,s);
      box(-1.5,-140,3,117,'#241627');glow(0,0,66,'#ffa34c92');
      oval(0,0,18,26,'#491d2a');
      oval(0,-1,16,24,grad(-25,23,'#da4730','#ffb44b','#ffdd87','#c12b29'));
      for(let j=-16;j<=16;j+=5)box(-14,j,28,1.4,'#a541285f');
      for(const j of [-26,21]){
        box(-10,j,20,5,'#321e29');box(-8,j,16,1.2,'#ffd082');
      }
      oval(-7,-6,3,9,'#fffbd666');box(-1,26,2,6,'#672332');
      path('#ec5841',0,0,30,-4,41,4,41);c.restore();
    }
    function crest(x,y,r,col){
      c.save();c.translate(x,y);c.scale(aspect,1);c.translate(-x,-y);
      for(let j=0;j<5;j++){
        const t=TAU*j/5-Math.PI/2;
        oval(x+r*.62*Math.cos(t),y+r*.62*Math.sin(t),r*.37,r*.214,col,t);
      }
      oval(x,y,r*.17,r*.17,col);
      c.restore();
    }
    function roof(x,y,w,shade,light){
      path(shade,0,x-w,y-9,x-w*.58,y-12,x-w*.21,y-23,x,y-33,x+w*.21,y-23,x+w*.58,y-12,x+w,y-9,x+w*.87,y,x,y+3,x-w*.87,y);
      path(light,2.3,x-w,y-9,x-w*.65,y-5,x+w*.65,y-5,x+w,y-9);
      for(let k=-6;k<=6;k++)path(light,1.2,x+k*w/8,y-6,x+k*w/8+1,y-2);
    }
    const twilight=bg==='lamplight', midnight=bg==='night', clinic=bg==='clinic', dojo=bg==='dojo';
    const leaves=({spring:['#764058','#d47883','#ffc6b8'],summer:['#21494c','#498061','#9cb864'],
      autumn:['#813435','#ce5b32','#ffb538'],winter:['#3b5269','#7d96a4','#fff3db']})[sp.season]||
      (bg==='shrine'?['#76344a','#dc7381','#ffcebb']:['#315454','#608653','#bfd578']);
    function bough(x,y,s){
      c.save();c.translate(x,y);c.scale(s,s);
      path('#422c38',12,-10,117,9,73,53,53,89,21);
      path('#422c38',6,24,67,69,65,107,43,149,44);
      path('#422c38',4,81,58,123,62);
      const colors=midnight||twilight?['#1a273e','#273452','#424061']:leaves;
      for(const [bx,by,r] of [[25,56,48],[63,30,39],[95,45,23],[133,32,20],[14,89,21]]){
        oval(bx,by,r,r*.62,colors[0]);
        for(let i=0;i<33;i++){
          const v=rand(),a=rand()*TAU;
          oval(bx+Math.sin(a)*r*v,by+Math.cos(a)*r*.52*v-6,r*(.13+rand()*.23),r*.18,colors[i<19?1:2],a*.67);
        }
      }
      c.restore();
    }
    function vista(){
      const deep=midnight||twilight;
      const sky=midnight?['#121c3e','#395897','#ff9376']:twilight?['#35315d','#a45078','#ffba6c']:['#62aaca','#bbdeda','#ffeead'];
      box(0,0,640,192,grad(0,178,...sky));
      if(deep)for(let i=0;i<46;i++)oval(rand()*640,rand()*95,rand()+.5,.86,'#fff3cfb5');
      const sunX=midnight?(solo?447:395):twilight?339:dojo?288:351, sunY=midnight?51:twilight?109:76;
      const radius=midnight?28:32;
      glow(sunX,sunY,104,'#ffebac94');oval(sunX,sunY,radius*aspect,radius,deep?'#fff3cc':'#ffecac');
      for(let i=0;i<11;i++){
        const x=rand()*635,y=22+rand()*82;
        oval(x,y,32+rand()*37,2.4,deep?'#ffdbd43b':'#fff8d786');
        oval(x+17,y+4,31,1.6,'#fdf4db6d');
      }
      const far=deep?'#5b5281':'#6f9ca2',near=deep?'#273254':'#4c7c78';
      path(far,0,0,138,100,116,175,133,240,120,290,94,319,70,334,70,364,94,432,127,524,111,640,108,640,196,0,196);
      path(deep?'#ffe0bba1':'#fff4d2',0,281,99,319,70,334,70,370,97,343,85,347,93,331,84,325,91,320,81,306,96,307,87);
      for(let i=0;i<19;i++){
        const x=rand()*665;
        oval(x,157-rand()*16,29+rand()*73,16+rand()*19,near);
      }
      if(midnight){
        for(let i=0;i<9;i++){
          const x=i*85-13,y=122+rand()*27;
          box(x-42,y,86,58,'#1c243e');roof(x,y,53,'#152039','#605878');
          for(let j=0;j<7;j++)box(x-32+j*10,y+10,6,13,rand()<.42?'#e39b64':'#353450');
        }
        c.save();if(solo)c.translate(-87,0);
        for(let j=0;j<3;j++){
          box(263,129-23*j,30,33,'#18213d');
          roof(278,126-23*j,62-j*9,'#151e39','#706285');
        }
        box(276,27,3,38,'#151e39');c.restore();
      }
    }
    function planks(y,night){
      box(0,y,640,300-y,grad(y,300,...(night?['#422738','#884b43','#392436']:['#ad6339','#e49f59','#8c482b'])));
      for(let j=0;j<11;j++){
        const x=40+j*56;
        path('#33172470',2.4,x,y,320+(x-320)*1.5,301);
        path('#ffd58754',1.4,x+3,y,323+(x-320)*1.5,301);
      }
      for(let j=0;j<90;j++){
        const x=rand()*640,b=y+rand()*(300-y);
        path('#3e162528',1.2,x,b,x+(x-320)*.038,b+8);
      }
    }
    function clay(y,w,gold){
      oval(320,y+14,w,76,'#36193193');
      oval(320,y+8,w,75,'#9c592e');
      oval(320,y,w,75,grad(y-75,y+75,gold?'#ca753c':'#b67742',gold?'#ffe6a1':'#f3c689','#d59b5f'));
      for(let i=0;i<185;i++)oval(320+(rand()-.5)*w*1.65,y-49+rand()*87,rand()*2+.42,.8,i%2?'#87472538':'#fff1b953');
      for(let i=0;i<2;i++){
        c.beginPath();c.ellipse(320,y,w*.9,58,0,0,TAU);c.strokeStyle=i?'#ffe2a1':'#a86a36';c.lineWidth=i?3:7;c.stroke();
      }
      for(let i=0;i<48;i++){
        const t=TAU*i/48;
        path('#88502a',1.45,320+(w*.9-5)*Math.cos(t),y+54*Math.sin(t),320+(w*.9+5)*Math.cos(t),y+62*Math.sin(t));
      }
    }
    function room(){
      vista();
      sides(()=>bough(145,37,.85));
      const wood=twilight?'#452539':'#723c29',grain=twilight?'#925242':'#ce8042';
      const wall=twilight?'#6b3740':dojo?'#ad6130':'#bb7540';
      const pane=twilight?['#90534e','#ffb562','#c87946']:['#e5b268','#fff1b0','#ffd286'];
      const inset=dojo?228:191;
      sides(()=>{
        box(0,0,inset,196,wall);
        box(46,22,inset-54,148,wood);
        box(52,27,inset-65,137,grad(24,168,...pane));
        for(let x=70;x<inset-15;x+=20)box(x,26,2.8,140,wood+'a1');
        for(let y=36;y<160;y+=23)box(52,y,inset-63,2.8,wood+'ab');
        for(const x of [17,inset-7]){
          box(x-3,0,21,198,'#361a2496');box(x,0,13,198,wood);
          box(x+1,0,3,194,grain);box(x+8,0,1.8,198,'#31152273');
        }
      });
      box(inset+6,143,640-inset*2-12,48,wood);
      for(let x=inset+8;x<629-inset;x+=12)box(x,144,2,51,grain);
      box(inset+4,140,632-2*inset,6,grain);
      box(0,174,640,27,wood);box(0,176,640,3,grain);
      planks(193,twilight);
      box(0,0,640,25,grad(0,25,'#311d26',wood,'#4b2222'));
      box(0,21,640,3,grain);
      if(dojo){
        path('#fff0b141',0,234,136,390,135,309,300,0,300);
        clay(242,336,false);
        // A rope-bound practice post, neatly stacked towels and a water pail.
        oval(60,220,51,10,'#41212380');
        box(39,0,37,218,'#532424');box(42,0,30,218,'#985333');box(44,0,6,214,'#cc8050');
        for(let i=0;i<11;i++){
          const y=75+i*5;
          path('#6e3d28',7,38,y,55,y+5,77,y+3);
          path('#d59c59',5,38,y-1,55,y+4,77,y+2);
          path('#ffe6a4',1,38,y-2,55,y+3,77,y+1);
        }
        for(let i=0;i<3;i++){
          const y=190-i*10;
          box(548+i*3,y,61,12,'#4d2728');box(550+i*3,y,57,9,i===1?accent:'#fff0c3');
          box(555+i*3,y+1,46,2,'#fff5c978');
        }
        box(538,201,89,9,wood);box(545,210,9,14,wood);box(608,210,9,14,wood);
        oval(102,219,22,5,'#5129235d');box(86,194,32,24,'#905132');
        oval(102,194,17,5,'#eabc79');oval(102,194,14,3.5,'#614447');
        path('#ffe7ba',4,86,202,105,205,118,203);path('#562f29',3,111,193,124,166);
        // Wooden rank tablets flanking the open doors.
        sides(()=>{
          for(let i=0;i<7;i++){
            const x=86+i*17;
            box(x-1,24,15,39,'#47242483');box(x,22,13,37,'#f2c378');
            box(x,22,13,5,accent);box(x+5,32,2,20,'#8a4f2b');
          }
        });
      }else{
        // Home has a woven floor, a low tea table and a paper lantern.
        box(0,211,640,90,grad(208,300,twilight?'#b67a4a':'#e8bc6f',twilight?'#704237':'#b88947'));
        for(let y=213;y<=300;y+=3)box(0,y,640,1.2,'#4d2e2c38');
        box(0,210,640,5,'#303e3a');
        sides(()=>path('#304040',6,123,212,51,301));
        box(14,197,108,10,wood);box(13,196,110,3,grain);
        box(24,205,9,23,wood);box(104,205,9,23,wood);
        oval(62,184,21,14,'#263c49');oval(62,175,14,3,'#56757a');oval(62,172,4,3,'#284451');
        path('#263c49',6,46,184,36,178,30,177);
        c.strokeStyle='#263c49';c.lineWidth=4;c.beginPath();c.arc(63,177,15,Math.PI,TAU);c.stroke();
        for(const x of [94,110]){
          box(x-6,186,12,10,'#f8e5b6');oval(x,186,6,2.5,'#976133');box(x-6,191,12,2,accent);
        }
        box(550,202,62,9,'#4a2426');
        for(let i=0;i<3;i++){
          const y=199-12*i;
          oval(579,y,33,9,i%2?'#d48750':accent);oval(579,y-4,28,5,'#ffdda83d');
        }
        lantern(566,62,1.35);
        if(twilight){glow(563,87,162,'#ff9e38bc');glow(73,144,116,'#ffb45c70');}
        else path('#fff8af47',0,242,141,390,141,545,300,205,300);
      }
    }
    function outdoor(){
      vista();
      sides(()=>{
        bough(0,-11,1.09);
        bough(-31,33,.79);
      });
      if(midnight){
        box(0,174,640,126,grad(174,300,'#293151','#534661','#1e2841'));
        for(let j=0;j<65;j++){
          const x=rand()*640;
          box(x,180+rand()*120,rand()*53+5,rand()*2+1,x>233&&x<391?'#ffa69a8a':'#b5d5fd33');
        }
        for(let x=0;x<=640;x+=66)box(x,157,9,51,'#321e32');
        box(0,168,640,7,'#753745');box(0,167,640,2,'#c36651');
        planks(208,true);
        sides(()=>{
          box(49,0,15,222,'#281d31');box(61,0,4,221,'#9e5347');
          box(57,18,52,8,'#271e30');
          lantern(98,71,1.24);
          glow(97,100,82,'#ff753a61');
        });
      }else{
        box(0,152,640,148,grad(152,300,'#9e7a69','#b2987a','#eec683'));
        for(let y=164;y<211;y+=11){box(163,y,314,6,'#775348');box(164,y,310,1.6,'#ffdf9a');}
        sides(()=>{
          box(0,128,167,79,'#435b55');box(13,157,151,8,'#cc6640');box(17,168,148,4,'#973f2c');
          for(let x=17;x<165;x+=18)box(x,151,7,48,'#ae482e');
          // A stone lantern at each end of the shrine path.
          box(51,145,20,67,'#565451');box(59,151,11,61,'#83786c');
          box(34,199,55,13,'#4c4242');box(39,192,45,10,'#948775');
          box(40,114,43,41,'#565451');box(47,121,28,26,'#f9cc75');
          box(59,116,4,36,'#805742');box(45,132,33,4,'#805742');
          roof(61,117,41,'#4d5354','#bab198');oval(61,87,7,10,'#51565b');
          box(34,150,54,7,'#aaa28e');
          box(134,36,25,167,'#8a2426');box(136,33,15,168,'#dd4625');
          box(138,33,4,168,'#fd8b43');box(131,170,30,36,'#402c34');
          box(130,46,34,11,'#6d2226');
        });
        path('#a0322a',0,79,18,162,32,478,32,561,18,541,39,469,50,171,50,99,39);
        path('#282532',10,75,16,158,30,482,30,565,16);
        path('#e15d2a',7,103,37,174,45,466,45,537,37);
        box(109,63,422,11,'#8b2227');box(109,62,422,7,'#d2472c');
        box(304,33,32,36,'#ffd079');box(307,36,26,30,'#152e40');crest(320,51,10,'#eac37d');
        c.beginPath();c.moveTo(149,77);c.quadraticCurveTo(320,125,491,77);c.strokeStyle='#eabc76';c.lineWidth=5;c.stroke();
        for(let j=-3;j<=3;j++){
          const x=320+j*39,y=101-j*j*1.27;
          path('#fff2cf',4,x,y,x-4,y+8,x+4,y+9,x,y+17);
        }
        clay(264,361,false);
        for(let j=0;j<48;j++)oval(640*rand(),300*rand(),4,2,leaves[2],rand()*TAU);
      }
    }
    function medical(){
      vista();
      sides(()=>{
        box(0,0,145,215,'#aac6c1');box(145,0,7,206,'#e4eaeb');
        box(226,0,8,143,'#ecf3e9');box(144,61,176,7,'#f4edde');
        box(0,152,320,78,'#c0d6cd');box(0,149,320,8,'#5c8b8a');
        for(let x=139;x<218;x+=16)box(x,0,17,177,grad(0,174,'#a3ccd3','#e1f8ee','#98b8be'));
        for(let x=139;x<220;x+=16)box(x,0,6,179,'#40748252');
      });
      box(0,207,640,93,grad(207,300,'#92b0ad','#e9eddd'));
      box(0,203,640,6,'#637473');box(19,43,99,86,'#598689');box(24,48,89,76,'#e9f3e7');
      box(61,62,16,49,'#c64747');box(44,79,50,16,'#c64747');
      box(522,112,100,96,'#799c99');
      for(let j=0;j<3;j++){box(525,115+j*30,94,27,'#e6eee3');box(554,121+j*30,35,5,'#669ba0');}
      for(let j=0;j<4;j++){
        const x=533+j*20;
        box(x,90-j*3,14,20+j*3,j%2?'#7d4d3c':'#e9f1d7');box(x-1,83-j*3,16,8,accent);
      }
    }
    function arena(){
      const gold=bg==='gold',dark=bg==='dark',duel=bg==='duel';
      const banner=gold?'#af4029':dark?'#332844':accent;
      box(0,0,640,300,grad(0,300,'#100f29',gold?'#913e29':'#423652','#2b2035'));
      // Tiered boxes give the public hall an audience even on the small card.
      for(let row=0;row<3;row++){
        const top=61+row*44;
        box(0,top-8,640,40,'#27192f');box(0,top+31,640,8,'#66303d');
        for(let i=0;i<24;i++){
          const x=28*i-6+rand()*7,y=top+rand()*8;
          oval(x,y+18,15,12,['#534058','#354669','#804b51','#484766'][i%4]);
          oval(x,y,10*aspect,10,'#19192f');oval(x,y+3,9*aspect,8,rand()<.42?'#ae7363':'#c88a6b');
          oval(x,y-3,9*aspect,4,'#1a1b2c');
          for(const s of [-1,1])oval(x+3.8*s*aspect,y+3,1.3*aspect,1.4,'#21182a');
        }
      }
      box(0,0,640,194,dark?'#13132ac4':'#15143348');
      for(let i=0;i<8;i++){
        const x=80*i+40;
        path('#291b36',0,x-42,0,x+42,0,x+41,41,x,54,x-41,41);
        path(banner,0,x-39,0,x+39,0,x+38,38,x,49,x-38,38);
        path('#fac67f',2,x-38,34,x,45,x+38,34);
        crest(x,21,13,'#ffdf90');
      }
      box(0,0,640,8,'#25182b');box(0,7,640,2,'#b0713d');
      for(const x of [78,236,404,562])lantern(x,65,.81);
      if(duel||gold){
        if(duel){
          path('#942729bf',0,0,0,391,0,249,300,0,300);
          path('#15386fb8',0,391,0,640,0,640,300,249,300);
        }else box(0,0,640,300,'#e685283e');
        for(let i=0;i<32;i++){
          const a=i*TAU/32;
          path(gold?'#ffc75c61':'#ffecca25',0,320,138,320+480*Math.cos(a),138+480*Math.sin(a),320+480*Math.cos(a+.067),138+480*Math.sin(a+.067));
        }
        glow(320,140,176,gold?'#fff4a8':'#ffbf71c2');
        if(duel){
          path('#ffc565',0,366,0,307,115,341,103,252,256,311,123,282,137);
          path('#fff4ac',0,352,23,301,118,331,109,275,212,314,118,290,127);
        }else{
          // Move the trophy beside a solo champion and between two speakers.
          c.save();c.translate(solo?480:320,0);c.scale(aspect,1);c.translate(-320,0);
          glow(320,100,80,'#fff08bb8');
          oval(320,161,40,6,'#682321');
          box(300,143,40,17,'#53212a');box(309,147,22,8,'#ffe085');
          for(const side of [-1,1]){
            c.strokeStyle='#ffdb6f';c.lineWidth=5;c.beginPath();c.arc(320+side*26,99,16,0,TAU);c.stroke();
          }
          path(grad(83,143,'#fff3bb','#e99921','#ffe989'),0,287,83,353,83,344,112,324,125,324,136,341,141,299,141,316,136,316,125,296,112);
          box(286,82,68,5,'#ffedb5');crest(320,101,11,'#ffefa7');c.restore();
        }
      }
      box(0,181,640,119,dark?'#17122a':'#713636');
      clay(249,365,gold);
      if(dark)box(0,0,640,300,'#110f29a3');
      for(const x of (dark?[320]:[116,524])){
        path(grad(0,270,dark?'#ffedbf69':'#ffdfae3a','#fff7df03'),0,x-27,0,x+27,0,x+172,276,x-172,276);
      }
      if(gold)for(let i=0;i<68;i++){
        c.save();c.translate(rand()*640,rand()*226);c.rotate(rand()*TAU);
        box(-5,-2,10,4,['#ffdc76','#fff4b6','#d53734','#8dd6d0'][i%4]);c.restore();
      }
    }
    if(dojo||twilight||bg==='home')room();
    else if(midnight||bg==='shrine')outdoor();
    else if(clinic)medical();
    else arena();
    // Minute paper flecks and ink in the corners sit beneath the actors.
    for(let j=0;j<470;j++)box(rand()*640,rand()*300,rand()*3+.42,1.25,j%2?'#ffedb31e':'#130e2311');
    const edge=c.createRadialGradient(320,155,90,320,155,357);
    edge.addColorStop(0,'#33102a00');edge.addColorStop(.73,'#230d231b');edge.addColorStop(1,'#100d296b');
    box(0,0,640,300,edge);c.restore();
  }

  function drawCast(cv2) {
    let sp; try { sp=JSON.parse(decodeURIComponent(cv2.getAttribute('data-spec'))); } catch(e) { return; }
    const c=cv2.getContext('2d'),Wc=cv2.width,Hc=cv2.height;
    if(sp.bg!=='poster')castSetting(c,sp);
    const figs=sp.figs||[],n=figs.length;
    if(!n)return;
    const u=Math.min(Hc*.17,Wc/(n*4.2+.5)), labels=figs.some(f=>f.label);
    const font=Math.max(13,Math.min(Wc*.041,Hc*.132)), ribbon=font*1.42;
    const floor=Hc-(labels?ribbon+Hc*.055:.392*u);
    const people=figs.map((f,i)=>({f,x:(f.x??(i+1)/(n+1))*Wc})).sort((a,b)=>a.x-b.x);
    for(const {x,f} of people){
      const size=u*(f.sc||1);
      c.save();c.translate(x,floor-.025*size);c.scale(1,.166);
      const shade=c.createRadialGradient(0,0,0,0,0,1.97*size);
      shade.addColorStop(0,'#1b112595');shade.addColorStop(.58,'#26132564');shade.addColorStop(1,'#240e1f00');
      c.fillStyle=shade;c.fillRect(-2*size,-2*size,4*size,4*size);c.restore();
    }
    for(const {x,f} of people){
      const o=f.you?{...f,skin:undefined,belt:undefined,trait:undefined}:f;
      portrait(c,x,floor-2.01*u,u,look(),o);
    }
    if(!labels)return;
    if(!cv2.hasAttribute('aria-label')&&!cv2.hasAttribute('aria-hidden')){
      cv2.setAttribute('role','img');
      cv2.setAttribute('aria-label',people.map(({f})=>f.label).filter(Boolean).join(', '));
    }
    c.save();c.font='700 '+font+'px "Zen Maru Gothic", system-ui, sans-serif';
    c.textAlign='center';c.textBaseline='middle';
    for(let i=0;i<n;i++){
      const {x,f}=people[i];if(!f.label)continue;
      const l=i?(people[i-1].x+x)*.5:0,r=i<n-1?(people[i+1].x+x)*.5:Wc;
      const pad=font*.76,w=Math.min(r-l-font*.46,c.measureText(f.label).width+pad*2);
      if(w<=0)continue;
      const cx=clamp(x,l+w/2+font*.1,r-w/2-font*.1),cy=Hc-ribbon*.5-Hc*.025;
      c.save();c.translate(cx,cy);c.beginPath();
      c.moveTo(-w/2,0);c.lineTo(-w/2+font*.26,-ribbon/2);c.lineTo(w/2-font*.26,-ribbon/2);
      c.lineTo(w/2,0);c.lineTo(w/2-font*.26,ribbon/2);c.lineTo(-w/2+font*.26,ribbon/2);c.closePath();
      c.fillStyle='#101a2bf5';c.fill();c.strokeStyle='#edc27b';c.lineWidth=font*.055;c.stroke();
      c.fillStyle='#fff5dc';
      c.fillText(f.label,0,font*.02,Math.max(w*.48,w-2*pad));c.restore();
    }
    c.restore();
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
  let fitting = 0, viewAngle = Math.PI/4;
  // Render the fight rig at wardrobe scale. The preview has its own wrestler
  // and never participates in the bout, input loop, or save.
  function previewFighter(pen,w,yaw) {
    const restore=[ctx,S,cx,cy,camx,camy];
    pen.save();
    try {
      ctx=pen; S=68/(w.rad*1.16); cx=188; cy=306; camx=camy=0;
      w.face=yaw; w.nx=Math.cos(yaw); w.ny=Math.sin(yaw);
      const other={state:'stand',pose:{}};
      w.pose=pose(w,other);
      ell(cx,cy,86,24,'#45271e5e');
      drawLegs(w,other); drawArms(w,other,'far'); drawBody(w); drawArms(w,other,'near');
    } finally {
      [ctx,S,cx,cy,camx,camy]=restore;
      pen.restore();
    }
  }
  const outfits = [
    ['Citrus',0,0,0,0,0,0,0], ['Sea spray',10,4,1,8,1,1,3],
    ['Sunset',1,7,2,1,3,3,0], ['Snow bear',8,8,3,4,4,2,2],
    ['Plum bloom',11,2,2,9,6,4,2], ['Thunder',7,11,3,10,5,3,0],
    ['Harvest',13,1,1,2,7,3,0], ['Night tide',12,9,3,0,1,4,3], ['Cranberry',15,3,2,11,9,1,1]
  ];
  const outfitKeys = ['belt','trait','pattern','apc','em','pat','fr'];
  const fullLookKeys=[...outfitKeys,'wraps','skin','build','frameShape','faceCut','hairTone','hair','mark','eyes','brows','blush'];
  function dress(action) {
    const [,op,num]=action.split(':'), i=+num, L=look();
    const offset=op==='tab'?0:panel.scrollTop;
    if(op==='tab') fitting=i;
    else {
      // Keep outfit-only saves interchangeable with earlier versions.
      // Full looks include the body and wraps but never the career or name.
      const full=op==='capture'||op==='restore', fields=full?fullLookKeys:outfitKeys;
      const slots=full?(save.fullLooks ||= []):(save.outfits ||= []);
      if(op==='save'||op==='capture') slots[i]=fields.map(key=>L[key]);
      else {
        const values=op==='style'?outfits[i].slice(1):slots[i];
        if(Array.isArray(values))fields.forEach((key,n)=>{if(values[n]!=null)L[key]=values[n];});
      }
      store();
    }
    toLook(); panel.scrollTop=offset;
  }
  function lookSlots(full){
    const slots=(full?save.fullLooks:save.outfits)||[];
    return '<div class="wardrobe">'+[0,1,2].map(i=>{
      const item=slots[i], number=i+1;
      const load=full?'restore':'wear', write=full?'capture':'save';
      const chip=item?'<i style="--a:'+LOOKS.belt[item[0]]+';--b:'+LOOKS.apc[item[3]]+'"></i>':'';
      const apply=item?'<button data-a="dress:'+load+':'+i+'">'+chip+(full?'Use look ':'Wear ')+number+'</button>':'';
      return '<div>'+apply+'<button data-a="dress:'+write+':'+i+'">'+(item?'Replace ':'Save to ')+number+'</button></div>';
    }).join('')+'</div>';
  }
  // The right display becomes a close-up when editing facial features. The
  // full figure on the left still turns so the player can inspect the knot.
  function faceStudy(pen,w,blink,nod){
    const previous=ctx;pen.save();
    try{
      ctx=pen;
      const x=533,y=207+nod*4;
      ctx.beginPath();ctx.arc(x,181,167,0,TAU);ctx.clip();
      const wash=ctx.createLinearGradient(0,20,0,349);
      wash.addColorStop(0,'#264355');wash.addColorStop(.7,'#d3965f');wash.addColorStop(1,'#533548');
      ell(x,181,167,167,wash,'#facd85',5);
      ell(x,y+160,151,100,w.skin,OUT,4);
      ell(x,y+75,65,43,'#7731244f');
      head3(x,y,87,null,null,null,{...w,state:'portrait',blink,tilt:.047,turn:0},false);
    }finally{ctx=previous;pen.restore();}
  }
  function toLook() {
    const L = look(), st = career.st(), sw = (key, arr, col) => `<div class="sw">${arr.map((v, i) => `<button data-a="lk:${key}:${i}" class="${L[key] === i ? 'on' : ''}" style="background:${col ? col(v) : v}" aria-label="${key} ${i + 1}"></button>`).join('')}</div>`, tx = (key, arr, lab, dis) => `<div class="sw">${arr.map((v, i) => `<button data-a="lk:${key}:${i}" class="tx ${L[key] === i ? 'on' : ''}"${dis && dis(i) ? ' disabled' : ''}>${lab(v, i)}</button>`).join('')}</div>`;
    if (L.fr === 4 && !st.oz) L.fr = 0;
    // The standalone preview accepts only palette values and a rough silhouette.
    const studioPath = window.claude || document.querySelector('meta[name="mochi-ranked"]')
      ? 'https://brockweitl-oss.github.io/Mochi-Basho/dev/portrait-studio.html'
      : 'dev/portrait-studio.html';
    const studioShape = L.frameShape===2 || L.build===2 ? 2 : L.build===0 ? 3 : 0;
    const previewUrl = `${studioPath}#belt=${LOOKS.belt[L.belt].slice(1)}&skin=${LOOKS.skin[L.skin].slice(1)}&build=${studioShape}`;
    const pages = [
      `<p class="lbl">Coordinated outfits</p><div class="wardrobe">${outfits.map(([label,belt,trait,weave,apron],i)=>`<button data-a="dress:style:${i}"><i style="--a:${LOOKS.belt[belt]};--b:${LOOKS.apc[apron]}"></i>${label}</button>`).join('')}</div>
        <p class="lbl">Saved outfits</p>${lookSlots(false)}
        <p class="small">Save just the charm, belt and ceremonial apron.</p>
        <p class="lbl">Full looks</p>${lookSlots(true)}
        <p class="small">Includes your outfit, wraps, face, hair and build. Your ring name and career stay the same.</p>`,
    `<a class="studio-link" href="${previewUrl}" target="_blank" rel="noopener noreferrer">
        <strong>3D portrait studio ↗</strong>
        <small>Try your colors in a new tab. Preview only.</small>
      </a>
      <p class="lbl">Ring name</p><div class="btns"><button data-a="lk:nb">${String(lookFrom === 'c' && save.career ? save.career.name : L.name).replace(/[&<>"']/g, '')}<small>Change, build or randomize</small></button></div>
    <p class="lbl">Skin</p>${sw('skin', LOOKS.skin)}<p class="lbl">Build</p>${tx('build', LOOKS.build, v => v[0])}
      <p class="lbl">Proportions</p>${tx('frameShape',frames,v=>v[0])}
      <p class="small">Appearance only. Weight, reach and strength stay the same.</p>
      <p class="lbl">Face shape</p>${tx('faceCut',faceCuts,v=>v[0])}
      <p class="lbl">Hair</p>${tx('hair',['Chonmage','Ginkgo fan','High knot'],v=>v)}
      <p class="lbl">Hair color</p>${tx('hairTone',hairTones,v=>v[0])}
      <p class="lbl">Topknot charm</p>${tx('trait', LOOKS.trait, v => cap(v))}<p class="lbl">Face details</p>${tx('mark',['None','Freckles','Cheek stripes','Beauty spot'],v=>v)}
      <p class="lbl">Eyes</p>${tx('eyes', LOOKS.eyes, v => v)}<p class="lbl">Eyebrows</p>${tx('brows', LOOKS.brows, v => v)}<div class="sw"><button data-a="lk:blush:x" class="tx on">Rosy cheeks: ${L.blush ? 'on' : 'off'}</button></div>
`,
    `    <p class="lbl">Belt</p>${sw('belt', LOOKS.belt)}
    <div class="sw"><button data-a="lk:low:x" class="tx on">Lower divisions in career: ${L.low === 'black' ? 'black cotton, as in real sumo' : 'my colour'}</button></div>
<p class="lbl">Belt weave</p>${tx('pattern',LOOKS.pattern,v=>v)}
      <p class="lbl">Wrist wraps</p>${tx('wraps',['Bare','Cotton','Indigo','Belt color'],v=>v)}`,
    `    <p class="lbl">Ceremonial apron</p>${sw('apc', LOOKS.apc)}<p class="lbl">Pattern</p>${tx('pat', LOOKS.pat, v => v)}<p class="lbl">Emblem</p>${tx('em', LOOKS.em, v => ({ gold: 'Gold star', rope: 'White rope' }[v] || cap(v)) + (EMLOCK[v] && !unl()[EMLOCK[v][0]] ? ' 🔒' : ''), i => EMLOCK[LOOKS.em[i]] && !unl()[EMLOCK[LOOKS.em[i]][0]])}<p class="small">${Object.values(EMLOCK).map(v => (unl()[v[0]] ? '✓ ' : '🔒 ') + v[1]).join(' · ')}</p><p class="lbl">Fringe</p>${tx('fr', LOOKS.fr, (v, i) => v[0] + (i === 4 && !st.oz ? ' · ozeki and yokozuna' : ''), i => i === 4 && !st.oz)}
    <p class="small">In real sumo only the top two divisions wear the apron, and only for the ring-entering ceremony. In career you earn yours at Juryo.</p>
`
    ];
    show(`<div class="fitting"><div class="fitting-preview"><p class="eyebrow">Your wrestler</p>
      <h2>${cleanName(lookFrom==='c' && save.career ? save.career.name : L.name)}</h2>
      <div class="fitting-stage"><canvas id="pv" width="720" height="396" aria-label="${fitting===1?'Ring and face close-up':'Ring and ceremonial outfits'}"></canvas>
        <button type="button" class="turn-left" aria-label="Turn wrestler left">‹</button>
        <button type="button" class="turn-right" aria-label="Turn wrestler right">›</button>
      </div>
      <div class="tabs">${['Outfits','Wrestler','Belt','Apron'].map((name,i)=>`<button data-a="dress:tab:${i}" class="${i===fitting?'on':''}" aria-pressed="${i===fitting}">${name}</button>`).join('')}</div>
    </div><div class="fitting-edit">${pages[fitting]}</div>
    <div class="btns"><button data-a="${lookFrom === 'c' ? 'c:hub' : 'title'}" class="primary">Done</button></div></div>`);
    const pv=$('pv'), pen=pv.getContext('2d'), bd=career.body(), body=bd?{shp:bd.shp,sc:bd.sc,sek:st.sek}:{};
    // Paint the two display rings once, leaving only the wrestlers to animate.
    const stage=document.createElement('canvas'); stage.width=720; stage.height=396;
    const studio=stage.getContext('2d'), light=studio.createLinearGradient(0,0,0,396);
    light.addColorStop(0,'#102338'); light.addColorStop(.72,'#254052'); light.addColorStop(1,'#0b1a2c');
    studio.fillStyle=light; studio.fillRect(0,0,720,396);
    for (const x of [188,532]) {
      const ring=x===188, y=ring?305:330, ry=ring?49:26;
      const backlight=studio.createRadialGradient(x,170,36,x,170,180);
      backlight.addColorStop(0,ring?'#72b5ae':'#e0a269'); backlight.addColorStop(1,'#44637f00');
      studio.fillStyle=backlight; studio.fillRect(x-180,0,360,365);
      studio.lineWidth=1.5; studio.strokeStyle='#edd09a29';
      for (const radius of [135,141]) {
        studio.beginPath(); studio.arc(x,166,radius,0,TAU); studio.stroke();
      }
      if(!ring&&fitting===1)continue;
      const pad=(v,r,h,col,width=0)=>{
        studio.beginPath(); studio.ellipse(x,v,r,h,0,0,TAU);
        if (width) { studio.lineWidth=width; studio.strokeStyle=col; studio.stroke(); }
        else { studio.fillStyle=col; studio.fill(); }
      };
      pad(y+7,156,ry+2,'#0a18237a');
      pad(y+4,153,ry+1,'#814628');
      const clay=studio.createLinearGradient(x-148,y-ry,x+122,y+ry);
      clay.addColorStop(0,'#bb7537'); clay.addColorStop(.49,'#fcd992'); clay.addColorStop(1,'#bf7e48');
      pad(y,153,ry,clay);
      pad(y,153,ry,'#ffdd9f',2.4);
      pad(y,134,ry*.78,'#8f4b24ad',6);
      studio.setLineDash([16,2]); pad(y-1,134,ry*.78,'#ffefc0',4); studio.setLineDash([]);
    }
    const black=!!bd && L.low==='black' && !st.sek;
    const fighter=Sim.mkW({...PLAYER,...lookCfg(),...body},1);
    if(black){fighter.color='#26262b';fighter.pattern=0;}
    prepW(fighter);
    fighter.sek=bd?!!st.sek:true;fighter.launched=true;fighter.h=.48;fighter.x=0;fighter.brace=false;
    let last=-100, yaw=viewAngle;
    for (const [key,dir] of [['.turn-left',-1],['.turn-right',1]]) {
      panel.querySelector(key).onclick=()=>{
        viewAngle+=dir*Math.PI/4;
        if(reducedEffects()){last=-100;model(performance.now());}
      };
    }
    function model(ts) {
      if (!pv.isConnected || panel.hidden) return;
      const still=reducedEffects();
      if (!still) requestAnimationFrame(model);
      if (ts-last<50) return;
      last=ts;
      const breathe=still?0:Math.sin(ts*.0026);
      const cycle=still?0:ts%7800;
      const blink=Math.max(0,1-Math.abs(cycle%3900-2300)/119);
      const wave=clamp((cycle-710)/1450,0,1);
      const nod=Math.sin(Math.PI*wave)**2;
      pen.drawImage(stage,0,0);
      yaw=still?viewAngle:lerp(yaw,viewAngle,.42);
      previewFighter(pen,fighter,yaw);
      if(fitting===1)faceStudy(pen,fighter,blink,nod);
      else portrait(pen,532,207,60,L,{...body,apron:true,up:.81+.06*breathe,breath:breathe,
        blink,nod,greeting:nod*Math.sin(wave*TAU*2.5)});
      pen.font='bold 22px system-ui'; pen.textAlign='center'; pen.fillStyle='#ffe3b2';
      pen.fillText(bd?bd.txt:'Ring',188,382,320); pen.fillText(fitting===1?'Face':'Ceremony',532,382);
    }
    model(performance.now());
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
  // New appearance fields are appended, preserving the earlier room packet.
  function peerLook(l){
    return [l.color,l.skin,l.trait,l.wideK||1,l.pattern,l.eyes,l.blush,l.hair,l.mark,l.wraps,l.brows,
      l.frameShape,l.faceCut,l.hairTone];
  }
  function netPub(snap) { if (!net.nr) return; try { const L = lookCfg(), o = { role: net.role, nm: String(L.name).slice(0, 14), lk: peerLook(L), pref:save.pref==='l'?'l':'r' }; if (net.role === 'guest') { o.readyBout = net.guestReady ? net.gbid : null; o.acts = net.acts; o.inp = net.inp; o.pe = net.hpt || 0; o.ph = net.hpt ? Date.now() - net.hptAt : 0; } else { o.s = snap || null; o.pt = Date.now(); o.rt = Math.round(net.rtt || 0); } net.nr.presence(o).catch(() => { }); } catch (e) { } }
  const cfgOf = pr => { const lk = Array.isArray(pr.lk) ? pr.lk : []; const ok = v => typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v); return { name: cleanName(pr.nm) || 'Opponent', arche: 'human', skill: 1, str: 1, mass: 135, color: ok(lk[0]) ? lk[0] : '#2f6fb0', skin: ok(lk[1]) ? lk[1] : '#f3c9a0', trait: TRAITS.concat(LOOKS.trait).includes(lk[2]) ? lk[2] : 'none', wideK: clamp(+lk[3] || 1, 0.9, 1.1), pattern: clamp(lk[4]|0,0,3), eyes: clamp(lk[5]|0,0,3), blush: lk[6] === 0 ? 0 : 1, hair:clamp(lk[7]|0,0,2), mark:clamp(lk[8]|0,0,3), brows:clamp(lk[10]|0,0,3), wraps:lk[9]==null?1:clamp(lk[9]|0,0,3), frameShape:variant(lk[11]), faceCut:variant(lk[12]), hairTone:variant(lk[13]), pref: pr.pref==='l'?'l':'r' }; };
  function unpackW(w, a, gt) { if (!Array.isArray(a) || a.length < 43) return; const n = i => +a[i] || 0; w.x = n(0); w.y = n(1); w.face = n(2); w.lx = n(3); w.ly = n(4); w.h = n(5); w.state = a[6] ? 'fall' : 'stand'; w.fallT = n(7); w.fdx = n(8); w.fdy = n(9);
    for (const [k, i] of [['l', 10], ['r', 11]]) { const d = hand(w, k), q = a[i] || []; d.g = !!q[0]; d.pos = q[1] === 1 ? 'in' : q[1] === 2 ? 'out' : null; d.reach = +q[2] || 0; d.mk = +q[3] || 0; d.want = !!q[4]; d.shoot = +q[5] || 0;
      d.age=d.g?clamp(q[6]==null ? .25:+q[6]||0,0,120):0;
      d.load=d.g?clamp(+q[7]||0,0,100000):0; d.spike=0;
    }
    w.armT = n(12); w.armSide = a[13] === -1 ? -1 : 1; w.armBoth = !!a[14]; w.armHigh = n(15); w.mode = typeof a[16] === 'string' ? a[16] : null; w.modeT = gt - n(17); w.wind = Array.isArray(a[18]) ? { t: +a[18][0] || 0, dur: +a[18][1] || 1, sp: { t: String(a[18][2]), dir: a[18][3] || null, k: a[18][4] || null } } : null;
    w.kickT = n(19); w.kickK = a[20] === 'l' ? 'l' : 'r'; w.legOut = n(21); w.oneLeg = n(22); w.lifted = n(23); w.open = n(24); w.stagger = n(25); w.st = n(26); w.wt = n(27); w.launched = !!a[28]; w.edgeBrace = !!a[29]; w.nx = n(30); w.ny = n(31); w.d = n(32);
    const od = a[33] || []; w.ott = { l: !!od[0], r: !!od[1] }; w.draw = { l: !!od[2], r: !!od[3] }; w.pushing = !!a[34]; w.loseT = n(35) >= 0 ? n(35) : null; w.last = { act: typeof a[36] === 'string' ? a[36] : null, t: gt - n(37), throwK: a[49] === 'l' || a[49] === 'r' ? a[49] : null }; w.big = Array.isArray(a[38]) ? { act: String(a[38][0]), t: gt - (+a[38][1] || 0) } : null; w.hip = n(39); w.hipBump = n(40); w.vx = n(41); w.vy = n(42); if (a.length >= 49) { w.side = a[43]; w.sp = n(44); w.kiai = !!a[45]; w.fallKind = a[46]; w.bowK = n(47); w.walk = n(48); } w.launchStyle = a[50] || null; w.launchT = gt - (a[51] == null ? 9 : n(51));
    // Appended tactical cues are optional when joining an older host.
    const setup = a[52];
    w.kz = Array.isArray(setup) && ['fwd','back','side'].includes(setup[0]) ?
      { d: setup[0], t: gt - clamp(+setup[1] || 0, 0, TUNE.kzWin),
        src: ['pin','wheel','reversal','bump','tug','step','break','charge','swat','thrust','thrust2','shove','throw','pullthrow','nodowa','pull','read','circle','punish','slip'].includes(setup[2]) ? setup[2] : null } : null;
    if(w.kz && setup[3]) w.kz.ch=1;
    w.brace = a[53] == null ? w.h < 0.2 && w.wt < 0.3 : !!a[53];
    w.mom = clamp(n(54), 0, 1);
    w.stepT = clamp(n(55), 0, 0.2);
    w.plantReady = a[56] === 1;
    w.lock=clamp(n(58),0,5);
    w.thrustCD=clamp(n(59),0,5);
    const finish=a[57];
    w.finish=Array.isArray(finish) ? {
      act:typeof finish[0]==='string' && /^[a-z]{2,24}$/.test(finish[0]) ? finish[0] : null,
      age:clamp(+finish[1]||0,0,99), edge:finish[2]===1,
      throwK:['l','r'].includes(finish[3])?finish[3]:null
    } : null;
  }
  function snapshot() { return { b: net.bid, ready: !!net.hostReady, score: net.score, ph: phase, t: r3(g.t), ven: VEN, sk: sk && sk.t != null ? [sk.go != null ? 1 : 0, r3(sk.t), r3(sk.a1), r3(sk.a2)] : 0, d: dec ? [dec.d.W === P ? 'a' : dec.d.W === E ? 'b' : 0, dec.d.kim || 0, dec.shown ? 1 : 0, dec.d.rematch ? 1 : 0, dec.d.mono ? 1 : 0] : 0, a: Sim.packW(P, g.t), z: Sim.packW(E, g.t), ev: net.evBuf, gy: [r3(GY.x), r3(GY.y)] }; }
  function netLeave() { try { if (net.nr) net.nr.leave(); } catch (e) { } Object.assign(net, { hq: [], hh: [], fh: [], rtt: null, lastPe: 0, hpt: 0, grt: 0, role: null, nr: null, ranked: false, requeue: null, rating: null, standing: null, peerT: 0, score: [0, 0], announcedBout: -1, hostReady: false, guestReady: false, acts: [], seq: 0, lastSeq: 0, gbid: -1, seenEv: 0, evBuf: [], qR: null, inp: null, resShown: false, lobby: false }); }
  function netLost() { const was = net.role; netLeave(); g = null; phase = 'title'; skipBtn.hidden = true; show(`<h2>Match over</h2><p class="lede">${was === 'guest' ? 'The host' : 'Your opponent'} left, or the connection dropped.</p><div class="btns"><button data-a="online" class="primary">Back to head to head</button><button data-a="title">Title</button></div>`); }
  function prepW(w) { w.wide = clamp(1 + (w.mass - 135) / 420, 0.9, 1.14) * (w.wideK || 1); w.shp = w.shp || { belly: 1, chest: 1, leg: 1, tall: 1 }; w.shp = frameArt(w.shp,w.frameShape); w.sek = true; w.skinD = shade(w.skin, -0.16); w.skinL = shade(w.skin, 0.25); w.colD = shade(w.color, -0.3); w.colL = shade(w.color, 0.22); }
  function guestInit(o, s) { hide(); const hostCfg = cfgOf(o.presence), mine=lookCfg(), me=cfgOf({nm:mine.name,lk:peerLook(mine),pref:save.pref}); mode = 'online'; g = newGame(hostCfg, net.ranked ? net.selfCfg : me); P = g.a; E = g.b; prepW(P); prepW(E); fx = []; dec = null; banner = null; rec = []; sk = null; VEN = clamp(+s.ven | 0, 0, 5); BOUT = { div: 6, n: 1, kensho: 1 }; net.seenEv = 0; net.resShown = false; phase = 'walk'; skipBtn.textContent = 'Leave match'; skipBtn.hidden = false; sfx.taiko(0.8); say(hostCfg.name + ' vs ' + me.name, 'Head to head', 1.6); }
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
    if (Array.isArray(s.ev)) { const L = []; for (const e of s.ev) { if (!e || !(e.i > net.seenEv)) continue; net.seenEv = e.i; if (typeof e.t !== 'string') continue; L.push({ t: e.t, w: e.s === 'a' ? P : E, v: +e.v || 0, name: typeof e.n === 'string' ? e.n : undefined, k: e.t === 'read' && ['perfect','denied','caught','broke','rode','raw','chain','combo','answer','kiai'].includes(e.k) ? e.k : e.k === 'l' || e.k === 'r' ? e.k : undefined, sp: { charge: +e.c || 0, t: typeof e.p === 'string' ? e.p : '' } }); } if (L.length) { g.ev = L; try { events(); } catch (e) { } g.ev = []; } }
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
      else if (a.a === 'c' && a.sp && typeof a.sp.t === 'string') { const sp = { t: a.sp.t, k: a.sp.k === 'l' ? 'l' : a.sp.k === 'r' ? 'r' : undefined, dir: typeof a.sp.dir === 'string' ? a.sp.dir : null, charge: clamp(+a.sp.charge || 0, 0, 1), s: a.sp.s === -1 ? -1 : 1 }; net.qR = cmd(g, E, P, sp) ? null : { sp, until: time + 0.28 }; }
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
      ws.send(JSON.stringify({ type: 'queue', name: me.name, color: me.color, skin: me.skin, trait: me.trait, pattern: me.pattern, eyes: me.eyes, blush: me.blush, hair: me.hair, mark: me.mark, wraps: me.wraps, brows: me.brows, frameShape:me.frameShape,faceCut:me.faceCut,hairTone:me.hairTone,wideK:me.wideK }));
    };
    ws.onclose = () => finishRanked('Connection closed. Rejoin the queue to play.');
    ws.onmessage = event => {
      const m = JSON.parse(event.data);
      if (m.rating != null) net.rating = m.rating;
      if ('standing' in m) net.standing = m.standing;
      if (m.type === 'queued') show(`<p class="eyebrow">Ranked · Best of three</p><h2>Ranked queue</h2><p class="ob-rating">Rating · ${net.rating}</p>${standingLine(net.standing)}<p class="ob-wait" role="status">Waiting for an opponent</p><p class="small">First to two bout wins. Once paired, leaving forfeits the match.</p><div class="btns"><button data-a="onleave">Cancel</button></div>`);
      if (m.type === 'paired') {
        peer = { presence: { role: 'host', nm: m.opponent.name, lk: peerLook(m.opponent) } };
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
  // A small, local-only record of the last exchange. Keep simulation
  // objects, replay snapshots and saved careers free of display data.
  let exchange=null;
  function recordExchange(){
    if(phase!=='bout'||!['quick','basho','career'].includes(mode)||lesson||g.trial||cb?.o?.spar||cb?.o?.drill)return;
    if(!exchange||exchange.game!==g)exchange={game:g,rows:[],last:[null,null]};
    const {rows,last}=exchange;
    function log(w,label,note){
      const t=Math.max(0,g.t-(g.startT||0)),prev=rows[rows.length-1];
      if(prev&&prev.label===label&&prev.me===(w===P)&&t-prev.t<.22)return;
      rows.push({t,me:w===P,label,note});
      if(rows.length>6)rows.shift();
    }
    for(const e of g.ev){
      const w=e.w;
      if(w!==P&&w!==E)continue;
      if(e.t==='tachi')log(w,'Won the charge');
      if(e.t==='grip')log(w,(e.k==='l'?'Left':'Right')+' hand on belt');
      if(e.t==='pos')log(w,e.k==='behind'?'Got behind':'Both hands inside');
      if(e.t==='recover')log(w,e.fast?'Quick recovery':'Regained balance');
      if(e.t==='punish')log(w,'Countered a miss',w===P?'You struck during his recovery. Keep that timing.':'Try Slip &amp; Strike in Practice to learn the counter window.');
      if(e.t==='tech'&&e.name==='gaburi'&&w.last?.transfer<1)
        log(w,'Weak surge',w===P?'Close the gap and wait for SET on SURGE before you drive.':null);
    }
    for(const [i,target] of [P,E].entries()){
      const kz=target.kz;
      if(!kz||last[i]===kz)continue;
      last[i]=kz;
      const label={wheel:'Turned the drive',circle:'Escaped at the straw',slip:'Slipped the shove',
        reversal:'Reversed at the edge',step:'Surged and turned',bump:'Rocked him back',tug:'Drew him forward'}[kz.src];
      if(label)log(i?P:E,label,i?null:{
        wheel:'Release the drive as he pivots, then step toward him.',
        step:'Step toward him after the surge to square up.',
        bump:'Step across the ring to regain your balance after a bump.',
        tug:'Ease off your drive when he tugs on the belt.'
      }[kz.src]);
    }
  }
  function exchangeCard(win,kim){
    if(!exchange||exchange.game!==g||!exchange.rows.length)return '';
    const rows=exchange.rows,tip=rows.slice().reverse().find(r=>r.note);
    const finish={t:Math.max(rows[rows.length-1].t,(dec?.finishTime??g.t)-(g.startT||0)),me:win,label:kim};
    const lines=[...rows,finish].map(r=>`<li><time>${r.t.toFixed(2)}s</time><b>${r.me?'You':'Rival'}</b><span>${r.label}</span></li>`).join('');
    return `<details class="exchange"><summary>Last exchange · ${finish.t.toFixed(2)}s</summary><ol>${lines}</ol>${tip?'<p>'+tip.note+'</p>':''}</details>`;
  }
  // The coach: a log of who read whom during the bout, turned into plain advice on the result card.
  let coach = { g: null, log: [], pun: 0 }, coachNote = null;
  const coachLog = o => { if (coach.g !== g) coach = { g, log: [], pun: 0 }; if (o === 'pun') coach.pun++; else coach.log.push(o); };
  const MVN = { shove: 'shove', nodowa: 'throat push', lift: 'lift', trip: 'leg trip', throw: 'throw', pull: 'pull-down', pullthrow: 'dragging throw', twist: 'twist', legthrow: 'leg throw', swat: 'swat', tug: 'tug', slap: 'slap-down', bump: 'belly bump', kime: 'arm bar', shoot: 'shoot inside', arm: 'arm throw', henka: 'sidestep' }, mvn = m => MVN[m] || m || 'move';
  function coachBuild(win, kim) {
    if (coach.g !== g || mode === 'practice' || lesson) return null;
    const L=coach.log, landed=x=>['caught','combo','chain','answer','broke','kiai'].includes(x.k);
    const stopped=x=>x.k==='denied'||x.k==='perfect';
    const his=L.filter(x=>x.by==='E'&&landed(x)), hisStopped=L.filter(x=>x.by==='E'&&stopped(x));
    const mineStopped=L.filter(x=>x.by==='P'&&stopped(x)), mineGood=L.filter(x=>x.by==='P'&&landed(x));
    const top = a => { const n = {}; let b = null; for (const x of a) { n[x.m] = (n[x.m] || 0) + 1; if (!b || n[x.m] > n[b]) b = x.m; } return b ? [b, n[b]] : null; }, tell = c2 => c2 === 'F' ? 'a red ▶ over his head while he loads it' : 'a blue ↺ over his head while he loads it', ans = c2 => c2 === 'F' ? 'as the red mark shows, swipe PUSH away from him to slap him down, or step sideways and let him run past' : 'as the blue mark shows, let go of the stick and sink. He bounces off and is open: hit him then';
    const out = [], kn = KIM[kim] ? KIM[kim][1] : kim, nm = E.name;
    if (!win) { out.push(`<b>You lost by ${kim}</b> (${kn}).`); const f = his[his.length - 1];
      if (f) out.push(`<b>Notice:</b> the finish was his ${mvn(f.m)}${f.rn ? `, set up as “${f.rn}”` : f.k === 'caught' ? ', timed as you loaded your own move' : ''}. The tell is ${tell(f.c)}. <b>Counter:</b> ${ans(f.c)}.`);
      else out.push(`<b>Notice:</b> no big technique beat you. He won with plain pressure: thrusts and a steady drive. <b>Counter:</b> do not back up in a straight line. Circle along the straw, or slap him down when he leans (swipe PUSH away from him).`);
      const hh = top(his); if (hh && hh[1] >= 2 && (!f || hh[0] !== f.m)) out.push(`His ${mvn(hh[0])} landed ${hh[1]} times. It is his main weapon today: watch for it first.`); }
    else { out.push(`<b>You won by ${kim}</b> (${kn}).`); const g2 = top(mineGood); if (g2) out.push(`<b>What worked:</b> your ${mvn(g2[0])} landed clean ${g2[1]} time${g2[1] > 1 ? 's' : ''}${mineGood.some(x => x.rn) ? ', including the combo “' + mineGood.filter(x => x.rn).pop().rn + '”' : ''}.`); if (hisStopped.length) out.push(`You read ${hisStopped.length} of his moves and shut them down.`); }
    const ms = top(mineStopped); if (ms && ms[1] >= (win ? 2 : 1)) { const c2 = mineStopped.find(x => x.m === ms[0]).c; out.push(`<b>He read you:</b> your ${mvn(ms[0])} was stopped ${ms[1]} time${ms[1] > 1 ? 's' : ''}. A raw ${mvn(ms[0])} is slow and he saw it coming. Set it up first (${c2 === 'F' ? 'a one-two, or a tug to pull him onto it' : 'a tug, or a shove to rock him back'}), or switch to a ${c2 === 'F' ? 'throw or pull' : 'drive'}, which he was not guarding.`); }
    if (coach.pun >= 2) out.push(`You swung at air and were punished ${coach.pun} times. Thrust only inside arm's length.`);
    const missed=top(L.filter(x=>x.by==='P'&&x.k==='raw'));
    if(missed) {
      const advice={
        lift:'Settle both grips. Tap BUMP and swipe up while his heels are still moving.',
        legthrow:'Let the grip settle and turn him first. Hook the leg while he shifts his feet.',
        trip:'Rock him back with BUMP, then trip before he plants his feet.',
        throw:'Charge one grip and tug with the other before you turn. A short throw is safer against steady feet.',
        twist:'Tug him forward before you twist. Watch for the gold mark at his feet.'
      }[missed[0]];
      if(advice) out.push(`<b>Your ${mvn(missed[0])} needed a setup.</b> ${advice}`);
    }
    if (!win) out.push('<b>Try next:</b> ' + ({ pusher: 'against a pusher, let him lean on you, slap him down (swipe PUSH away), then throw as he stumbles in.', belt: 'against a belt man, keep him off the belt with the one-two; if he gets a grip, tap that HAND to break it before he sets his feet.', tech: 'against a technician, do not overcommit. Sink when you see blue, then drive him while he recovers.', giant: 'against a giant, do not push him straight back. Take the belt, tug him forward, then throw: tug, throw is two beats.' }[E.arche] || 'one-two, then pull him down, then throw as he stumbles: thrust, thrust, pull, throw.'));
    return `<div class="coach"><p class="small" style="text-align:left"><b>Coach:</b> ${out.join(' ')}</p></div>`; }
  function show(html) { if (coachNote && typeof html === 'string' && html.indexOf('<div class="btns">') >= 0 && phase !== 'title') { html = html.replace('<div class="btns">', kt(coachNote) + '<div class="btns">'); coachNote = null; } try { rpBtn.hidden = true; clipBtn.hidden = true; } catch (e) { } panel.classList.toggle('large-menu', !!save.largeMenu); panel.classList.toggle('cover',html.startsWith('<div class="title-poster">')); panel.innerHTML = html; panel.hidden = false; skipBtn.hidden = true; storyOn = html.indexOf('class="manga"') >= 0; panel.scrollTop = 0; try { panel.querySelectorAll('canvas[data-spec]').forEach(drawCast); } catch (e) { } }
  function hide() { panel.hidden = true; }
  panel.addEventListener('click', e => {
    const b = e.target.closest ? e.target.closest('[data-a]') : null; if (!b) return; audioOn(); { const a0 = b.getAttribute('data-a'); if (a0 === 'c:story') jingle.page(); else if (/^c:ch\d/.test(a0)) jingle.pick(); else sfx.clack(); }
    const a = b.getAttribute('data-a');
    if (a === 'title') { cb = null; if (net.role) netLeave(); }
    if (a === 'basho') { mode = 'basho'; if (save.day > 15) { save.bv = (save.bv || 0) + 1; save.day = 1; save.w = 0; save.l = 0; store(); } toCard(); }
    else if (a === 'new') { save.bv = (save.bv || 0) + 1; save.day = 1; save.w = 0; save.l = 0; store(); mode = 'basho'; toCard(); }
    else if (a === 'quick') { mode = 'quick'; foeIdx = Math.floor(Math.random() * 15); qseed = 1 + Math.floor(Math.random() * 1e5); toCard(); }
    else if (a === 'practice') practiceMenu();
    else if (a === 'freePractice') { mode = 'practice'; startBout(false); }
    else if (a === 'practicePartner') {
      const i=DUMMY.findIndex(d=>d[0]===(save.dummy||'stand'));
      save.dummy=DUMMY[(i+1)%DUMMY.length][0]; store(); practiceMenu();
    }
    else if (a === 'rimTrial') startRimTrial([]);
    else if (a === 'slipTrial') startSlipTrial([]);
    else if (a === 'full') goFull();
    else if (a === 'look' || a === 'look:c') { lookFrom = a === 'look:c' ? 'c' : 't'; fitting=0; toLook(); }
    else if (a.slice(0, 3) === 'nb:') nbAct(a.slice(3));
    else if (a.startsWith('dress:')) dress(a);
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
    else if (a === 'effects' || a === 'menutext' || a === 'models') {
      if (a === 'effects') save.effects = ({full:'reduced',reduced:'system'})[save.effects] || 'full';
      else if (a === 'models') save.models=save.models==='classic'?'auto':'classic';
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
    { n: 'Set up, then throw', h: 'Wait for a green inside grip. Tap that HAND to tug, then swipe it down. A set-up throw is fast and strong.', ok: () => lf('comboP') },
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
  function practiceMenu() {
    phase='title'; g=null; mode='practice'; lesson=null;
    const partner=DUMMY.find(d=>d[0]===save.dummy)||DUMMY[0];
    show(`<p class="eyebrow">Stable training</p><h2>Practice ring</h2>
      <div class="btns"><button data-a="freePractice" class="primary">Free practice</button>
      <button data-a="practicePartner">Partner · ${partner[1]} ↻</button></div>
      <hr><p class="lbl">Slip &amp; Strike · Five attempts</p>
      <p class="lede">Keep both hands free. As the red shove winds up, ${padOn?'press RT with the left stick up or down':kbd?'press Shift with W or S':'flick the movement stick up or down and release'}. Tap ${kt('PUSH')} as he misses.</p>
      <div class="btns"><button data-a="slipTrial">Slip &amp; Strike<small>Best · ${save.slipBest||0} / 5</small></button></div>
      <hr><p class="lbl">Straw reversal · Five attempts</p>
      <p class="lede">Keiko will drive you to the edge. Let go of both movement and the push button. When the straw glows gold, ${padOn?'move the left stick right':kbd?'press D':'slide the stick right'} to turn him back.</p>
      <div class="btns"><button data-a="rimTrial">Train the reversal<small>Best · ${save.rimBest||0} / 5</small></button>
      <button data-a="title">Back</button></div>`);
  }
  function startRimTrial(scores) {
    mode='practice'; lesson=null; startBout(true); sk=null; phase='bout'; banner=null;
    // Start each exchange already squared up. The same simulation and input
    // thresholds as a normal match decide whether the step turns the drive.
    g.tachi=1; g.trial={scores,delay:[1.1,.67,1.35,.86,.52][scores.length]};
    P.x=-1.82; E.x=P.x+P.rad+E.rad; P.launched=E.launched=true;
    P.launchT=E.launchT=-2; E.str=1;
    acc=0; stall=0;
  }
  function startSlipTrial(scores) {
    mode='practice'; lesson=null; startBout(true);
    sk=null; phase='bout'; banner=null; guide=pend=null; acc=stall=0;
    g.tachi=1; g.trial={slip:true,scores,delay:[1.65,1.12,1.86,.92,1.42][scores.length]};
    P.x=-.45; E.x=P.x+P.rad+E.rad;
    P.launched=E.launched=true; P.launchT=E.launchT=-2;
    step(g,0);
  }
  function slipTick(t,dt) {
    if (!t.outcome) {
      if (!t.sent && g.t>=t.delay) t.sent=cmd(g,E,P,{t:'shove',charge:1});
      return;
    }
    t.wait-=dt;
    if (t.wait>0) return;
    if (t.scores.length<5) return startSlipTrial(t.scores);
    const score=t.scores.filter(s=>s==='Clean counter').length;
    save.slipBest=Math.max(score,save.slipBest||0); store();
    phase='title'; g=null; skipBtn.hidden=pauseBtn.hidden=true; ptr.clear();
    show(`<p class="eyebrow">Slip &amp; Strike · Best ${save.slipBest} / 5</p>
      <h2>${score} of 5 countered</h2>
      <p class="lede">${t.scores.map((s,i)=>`${i+1} · ${s}`).join('<br>')}</p>
      <p>${score===5?'Five clean counters! Try it in a bout.':'Step across his path just before impact. Tap '+kt('PUSH')+' as he pitches forward.'}</p>
      <div class="btns"><button data-a="slipTrial" class="primary">Try again</button>
      <button data-a="practice">Practice ring</button><button data-a="title">Title</button></div>`);
  }
  function scoreSlip(t) {
    if (t.outcome) return;
    // A thrust can overwrite the slip setup. Remember it before the next input
    // and let the simulation decide whether the counter landed in time.
    if (E.kz?.src==='slip') t.slipped=E.kz.t;
    if (t.slipped!=null) {
      if (g.ev.some(e=>e.t==='punish' && e.w===P)) t.outcome='Clean counter';
      else if (g.t-t.slipped>=TUNE.whiffWin) t.outcome='Slipped · tap '+kt('PUSH')+' sooner';
    } else if (grips(P)+grips(E)) t.outcome='Keep both hands free';
    else if (P.dashCD>0 && P.sideT<0) t.outcome='Step up or down';
    else if (P.sideT>=0 && (!t.sent || E.wind && E.wind.dur-E.wind.t>=TUNE.slipWin)) t.outcome='Stepped too early';
    else if (t.sent && !E.wind) t.outcome=P.thrustCD>0?'Strike after the slip':'Missed · step sooner';
    if (!t.outcome && (P.loseT!=null || E.loseT!=null || g.t>t.delay+2)) t.outcome='Stay close';
    if (!t.outcome) return;
    t.scores.push(t.outcome); t.wait=1.25;
    if (t.outcome==='Clean counter') sfx.ki();
  }
  // Stable mornings use live controls and the same 120 Hz physics as a bout.
  // Keep the score on the drill, never on the wrestler or the network state.
  function morningStart(kind, scores, tier=0) {
    sk=null; phase='bout'; banner=null; acc=stall=0; guide=pend=null;
    skipBtn.textContent='Finish set';
    const i=scores.length;
    const delay=[[1.6,.95,2.1],[1.1,1.9,1.56],[1.7,1.23,2.38],[1.46,2.16,1.84]][tier][i];
    g.trial={kind,i,scores,tier,limit:kind==='feet'?4:6-tier*(kind==='push' ? .32:.65),delay,distance:0};
    g.tachi=1; P.x=kind==='feet'?-1.82:-.45; E.x=P.x+P.rad+E.rad;
    P.launched=E.launched=true; P.launchT=E.launchT=-2;
    step(g,0);
  }
  function morningEnd() {
    const scores=g.trial.scores;
    phase='result'; g=null; ptr.clear(); skipBtn.hidden=pauseBtn.hidden=true;
    career.result(false,null,scores);
  }
  function morningTick(t,dt) {
    if (t.outcome) {
      t.wait-=dt;
      if (t.wait>0) return;
      if (t.scores.length===3) return morningEnd();
      cb.o.scores=t.scores;
      startBout(true);
      return;
    }
    if (t.kind==='feet') {
      // The last partner steps in without driving before the actual burst.
      E.pushing=g.t>=t.delay;
      const fake=(t.i===2 && g.t>.82 && g.t<1.09)||(t.tier>=2 && t.i>0 && g.t>.45 && g.t<.64);
      E.sx=E.pushing?E.nx:fake?-.6:0; E.sy=E.pushing?E.ny:0;
    } else if (t.kind==='teppo') {
      if (t.i===1) E.sx=-.26;
      if (t.i===2 && !t.sent && g.t>=[1.65,1.35,2.18,1.02][t.tier]) {
        // Commit high enough for a tired recruit to interrupt the shove.
        E.sx=-.79;
        t.sent=cmd(g,E,P,{t:'shove',charge:1});
      }
    } else if (t.kind==='push' && P.pushing) E.sx=-.05*Math.max(1,t.i);
  }
  function scoreMorning(t) {
    if (t.outcome) return;
    const i=t.i, push=kt('PUSH'), left=padOn?'X':kbd?'Q':'L HAND', right=padOn?'B':kbd?'E':'R HAND';
    const has=(key,w)=>g.ev.some(e=>e.t===key&&e.w===w);
    let pass=false, miss=false, tip, win, coach;
    if (t.kind==='teppo') {
      const window=TUNE.jabWin-.125*t.tier;
      const ready=P.jab && g.t-P.jabT<window;
      if (!i) {
        pass=has('hit',E)&&P.last.act==='thrust';
        tip='Tap '+push+' once at close range'; win='Clean strike'; coach='Get closer, then tap '+push;
      } else if (i===1) {
        pass=has('onetwo',P)&&(!t.tier||P.jabT-t.prevJab<window);
        t.prevJab=P.jabT;
        tip=ready?(P.thrustCD>0?'Wait a beat…':'Tap '+push+' again now'):'Tap '+push+' twice, a beat apart';
        win='One-two'; coach='Pause briefly between taps';
      } else {
        pass=has('stuffed',E)&&P.last.act==='thrust';
        miss=!!t.sent&&!E.wind;
        tip=E.wind?'Tap '+push+' now!':'Wait for the red wind-up';
        win='Shove stopped'; coach='Tap '+push+' as he loads up';
      }
      t.gold=!!E.wind || (i===1 && ready && !P.thrustCD);
    } else if (t.kind==='belt') {
      // Pull-downs and throws also set pullT. Only credit a real belt tug.
      if(g.ev.some(e=>e.t==='tech' && e.w===P && e.name==='tug')) t.tugAt=P.pullT;
      const n=ins(P), tugged=t.tugAt!=null && t.tugAt===P.pullT && g.t-t.tugAt<1.25-.22*t.tier;
      pass=i===0?n>0:i===1?n===2:tugged&&E.kz?.src==='bump'&&E.kz.t>=P.pullT;
      tip=!i?'Tap '+left+' for an inside grip':n<2?'Take both grips · '+left+' + '+right:
        !tugged&&(!gripReady(P,'l')||!gripReady(P,'r'))?'Wait for two green bars':
        tugged?'Tap '+kt('BUMP')+' now!':'Tap '+right+' again to tug';
      win=['Inside grip','Double inside','Tug into bump'][i];
      coach=i===2?'Tug, then bump with both grips':'Let him come close before reaching';
      t.gold=i===2&&tugged;
    } else if (t.kind==='feet') {
      if (P.plantReady) t.gold=true;
      pass=E.kz?.src==='reversal';
      const moved=hyp(P.sx,P.sy)>=.2||P.pushing;
      miss=P.plantT===-1||(!t.gold&&moved)||(P.plantReady&&g.t-P.plantT>TUNE.plantMax-.037*t.tier);
      tip=P.plantReady?(padOn?'Left stick right now':kbd?'Press D now':'Slide right now'):
        i===2?'Ignore the fake · wait for gold':'Release all controls until gold';
      win='Drive reversed'; coach=!t.gold&&moved?'Too early · wait for gold':moved?'Step straight into him':'Step on the gold signal';
    } else {
      const goal=[.32,.55,.36*P.stMax][i]*(1+(i ? .04 : .09)*t.tier), low=P.sx>=.25&&P.sx<=.66&&P.h<.3;
      const valid=P.wasPush && (i===0 || (i===1 ? P.sx>.25 : low));
      if (valid) t.distance+=i ? Math.max(0,E.x-(t.lastX??E.x)) : g.t-(t.lastT??g.t);
      t.lastX=E.x; t.lastT=g.t;
      pass=t.distance>=goal;
      miss=i===2 && P.st<P.stMax-(.22-.005*t.tier);
      const move=padOn?'stick →':kbd?'D':'slide →', light=padOn?'LT + stick →':kbd?'Z + D':'half stick →';
      tip='Hold '+push+(i?' then '+(i===1?move:light):'')+' · '+Math.min(100,Math.floor(100*t.distance/goal))+'%';
      win=['First drive','Steady advance','Low and efficient'][i];
      coach=i===2?'Keep hips low to save stamina':'Hold the push before stepping';
      t.gold=!!valid;
    }
    t.tip=tip;
    if (!pass && !miss && P.loseT==null && E.loseT==null && g.t<t.limit) return;
    t.scores.push(!!pass);
    t.outcome=pass?win:coach; t.wait=1.6;
    if(pass) sfx.ki();
  }
  function trialTick(dt) {
    const run=g.trial;
    if (run.slip) return slipTick(run,dt);
    if (run.kind) return morningTick(run,dt);
    if(run.outcome) {
      run.wait-=dt;
      if(run.wait>0) return;
      if(run.scores.length<5) { startRimTrial(run.scores); return; }
      const score=run.scores.filter(t=>t==='Reversed').length;
      const best=Math.max(score,save.rimBest||0); save.rimBest=best; store();
      phase='title'; g=null; skipBtn.hidden=pauseBtn.hidden=true; ptr.clear();
      show(`<p class="eyebrow">Straw reversal · Best ${best} / 5</p>
        <h2>${score} of 5 reversed</h2><p class="lede">${run.scores.map((s,i)=>`${i+1} · ${s}`).join('<br>')}</p>
        <p>${score===5?'Next, try a shove as he rocks back.':'Keep your hands free. Wait for gold and step straight into the drive.'}</p>
        <div class="btns"><button data-a="rimTrial" class="primary">Try again</button>
        <button data-a="practice">Practice ring</button><button data-a="title">Title</button></div>`);
      return;
    }
    E.pushing=g.t>=run.delay;
    E.sx=E.pushing?E.nx:0; E.sy=E.pushing?E.ny:0;
  }
  function scoreTrial() {
    const t=g.trial;
    if (t.slip) return scoreSlip(t);
    if (t.kind) return scoreMorning(t);
    if(t.outcome) return;
    if(P.plantReady) t.sawGold=true;
    const won=E.kz?.src==='reversal';
    const failed=P.plantT===-1||P.loseT!=null||E.loseT!=null||g.t>t.delay+2;
    const moved=hyp(P.sx,P.sy)>=.2||P.pushing;
    if(!won&&!failed&&(!moved||t.sawGold)) return;
    t.outcome=won?'Reversed':!t.sawGold&&moved?'Too early':moved?'Off line':'Too late';
    t.scores.push(t.outcome); t.wait=.96;
    if(won) sfx.ki();
  }
  function dummyTick() { const cd = mode === 'career' && cb && cb.o.dummy; if (lesson || !g || (mode !== 'practice' && !cd) || phase !== 'bout' || !E.launched || !P.launched || E.state !== 'stand') return; const k = cd || save.dummy || 'stand'; if (k === 'stand') return;
    const kk = k === 'mix' ? ['drive', 'shove', 'throw', 'pull', 'thrust'][Math.floor(g.t / 3) % 5] : k, due = g.t > dmT && !E.wind && E.lock <= 0 && E.stagger <= 0;
    if (kk === 'drive') { E.sx = E.nx; E.sy = E.ny; E.pushing = true; return; } E.pushing = false;
    if (kk === 'throw') { E.hr.want = true; if (due && E.hr.g) { dmT = g.t + 2.4; cmd(g, E, P, { t: 'hand', k: 'r', dir: Math.floor(g.t) % 2 ? 'side' : 'down' }); } }
    else if (due && inReach(E, P)) { if (kk === 'shove') { dmT = g.t + 2.4; cmd(g, E, P, { t: 'shove' }); } else if (kk === 'pull') { dmT = g.t + 2.4; cmd(g, E, P, { t: 'slap' }); } else if (kk === 'thrust') { dmT = g.t + 0.5; cmd(g, E, P, { t: 'thrust' }); } } }
  function lessonTick() { if(g?.trial) return; dummyTick(); termTick(); if (!lesson || !g || mode !== 'practice') return; const L = LESSON[lesson.i]; if (L && L.drill && phase === 'bout' && E.launched && P.launched && E.state === 'stand') { try { L.drill(); } catch (e) { } } if (L && L.ok && L.ok()) lessonNext(); }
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
  function snapW(w) {
    const o={kz:null, finish:null, fallTech:null, fallKind:null, anim:null};
    for(const k in w) {
      const v=w[k];
      if(v===null||typeof v==='number'||typeof v==='boolean'||typeof v==='string') o[k]=v;
      else if(v && ['hl','hr','ott','draw','anim','wind','last','big','kz','finish'].includes(k)) o[k]={...v};
    }
    return o;
  }
  function modeIcon(path) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  }
  function toTitle() {
    phase = 'title'; g = null; ptr2.clear(); vsLayout = false; resize(); const mid = save.day > 1 && save.day <= 15;
    show(`<div class="title-poster"><div class="title-wordmark"><span class="seal" lang="ja">餅場所</span><h1>Mochi <span>Basho</span></h1></div></div>
    <div class="title-body"><div class="title-options">
    <div class="title-rule">Choose your path</div>
    <div class="title-main"><button data-a="c:open">${modeIcon('M2 7q10 2 20 0M4 11h16M7 8l-1 13m11-13 1 13M12 8v3M2 4q10 2 20 0M4 21h4m8 0h4')}<b>${career.has() ? 'Continue career' : 'Start your career'}</b><small>${career.has() ? career.label() : 'Enter a stable as a young rikishi'}</small><i aria-hidden="true">›</i></button>
    <button data-a="online">${modeIcon('M2 20v-2q0-4 5-4t5 4v2m0 0v-2q0-4 5-4t5 4v2M7 6a3 3 0 1 0 .1 0M17 6a3 3 0 1 0 .1 0M6 4h2m8 0h2')}<b>Head to head</b><small>${rankedPath ? 'Ranked queue or a private match' : 'Invite a friend · best of three'}</small><i aria-hidden="true">›</i></button></div>
    <div class="grid title-modes">
      <button data-a="basho" class="tile t1">${modeIcon('M6 4h12q0 11-6 11T6 4M6 6H2q0 6 6 6m10-6h4q0 6-6 6m-4 3v5m-5 1h10')}<b>${mid ? 'Continue tournament' : 'Tournament'}</b><small>${mid ? `Day ${save.day} · ${save.w}–${save.l}` : '15 days, 15 opponents'}</small></button>
      <button data-a="quick" class="tile t2">${modeIcon('M14 2 4 14h7l-1 8 10-13h-7z')}<b>Quick bout</b><small>One fight, random rival</small></button>
      <button data-a="practice" class="tile t3">${modeIcon('M2 12a10 7 0 1 0 20 0 10 7 0 1 0-20 0M9 10v4m6-4v4M3 9Q12 1 21 9')}<b>Practice ring</b><small>Hints on, no pressure</small></button>
      <button data-a="look" class="tile t4">${modeIcon('M3 22v-2q0-5 9-5t9 5v2M12 5a4 4 0 1 0 .1 0M10 3q2-3 4 0')}<b>Your wrestler</b><small>Look, belt, apron</small></button>
      <button data-a="book" class="tile t5">${modeIcon('M12 7Q7 3 2 5v14q5-2 10 2 5-4 10-2V5Q17 3 12 7v14')}<b>Technique book</b><small>${bookN()} of ${KN} stamped</small></button>
      <button data-a="ach" class="tile t7">${modeIcon('M10 10 5 2h5l4 8m0-4 2-4h4l-5 9M12 10a6 6 0 1 0 .1 0M12 14v4m-2-2h4')}<b>Achievements</b><small>${Object.keys(save.ach || {}).length} of ${ACH.length}</small></button>
      <button data-a="help" class="tile t6">${modeIcon('M12 2a10 10 0 1 0 .1 0M9 9c0-4 6-4 6 0 0 3-3 2-3 5m0 3v.2')}<b>How to play</b><small>Controls and counters</small></button>
      <button data-a="set" class="tile t8">${modeIcon('M2 6h12m4 0h4M2 12h4m4 0h12M2 18h12m4 0h4M16 4a2 2 0 1 0 .1 0M8 10a2 2 0 1 0 .1 0M16 16a2 2 0 1 0 .1 0')}<b>Settings</b><small>Sound, music, ritual</small></button>
    </div>
    <div class="btns school">${save.tut ? '<button data-a="lesson:9">Fight school · Combos and reads</button>' : '<button data-a="lesson" class="primary">Fight school · Learn the basics</button>'}${mid ? '<button data-a="new">Start a new tournament</button>' : ''}</div></div></div>`);
  }
  let achFrom = 't';
  function toAch() { const A = save.ach || {}; show(`<h2>Achievements</h2><p class="small">${Object.keys(A).length} of ${ACH.length} · these carry over between careers</p><div class="book">${ACH.map(a => `<div class="${A[a[0]] ? 'got' : ''}"><b>${A[a[0]] ? '🏅 ' : ''}${a[1]}</b><span>${a[2]}</span></div>`).join('')}</div><div class="btns"><button data-a="${achFrom === 'c' ? 'c:hub' : 'title'}" class="primary">Back</button></div>`); }
  function toSettings() {
    const row = (id,name,value,detail = '') => `<button data-a="${id}">${name}<span class="setting-value">${value}</span>${detail ? '<small>'+detail+'</small>' : ''}</button>`;
    show(`<div class="menu-settings"><h2>Settings</h2><h3 class="menu-section">Presentation</h3><div class="btns">
    ${row('snd','Sound effects',save.snd === false ? 'Off' : 'On')}${row('mus','Music',save.mus === false ? 'Off' : 'On')}
    ${row('effects','Impact effects',({reduced:'Reduced',full:'Full'})[save.effects] || 'Device setting','Camera shake, flashes and impact particles')}
    ${row('models','Bout wrestlers',save.models==='classic'?'Illustrated':'3D · Auto','Uses illustrated wrestlers when 3D is unavailable')}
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
    <p><b>Catch a thrust</b><br>Hold one free hand (Q left, E right) just before a single thrust. Meet his left with your right or his right with your left. The first quarter-second of your pin turns him for a shove or throw. A delayed thrust or two-handed shove beats the pin.</p>
    <p><b>Wheel a driver</b><br>Let your grip settle for a quarter-second. As he drives, flick sideways toward your gripping hand (Shift + direction), then throw or trip. To stop his turn, pin that arm or ease back.</p>
    <p><b>Left thumb: feet, hips, weight</b><br>Hold and tilt to move. Light tilt keeps your hips low and balanced. Full tilt drives harder but raises your hips and throws your weight forward. Let go or pull back to brace.<br>A quick swipe is a big step: sideways to wheel around him, back to hop away, forward to lunge. Locked on the belt, a side step turns him and a back step drags him forward.</p>
    <p><b>Every button works the same way</b><br>Tap is the quick, safe version. Hold is the sustained version, and it also charges the next swipe. Swipe sideways <i>toward him</i> to commit forward, sideways <i>away</i> to pull, <i>up</i> to go high, <i>down</i> to put him down. Hold any button and a guide shows exactly what each will do right now.</p>
    <p><b>PUSH</b> tap thrust · hold steady push · toward: shove · away: pull him down · up: throat push · down: swat aside or catch his arm.</p>
    <p><b>L HAND / R HAND, free</b> tap grab the belt (stays on) · hold pin his arm, then grab · toward: shoot for the inside · away: pull his arm · up: head twist · down: arm throw.</p>
    <p><b>Hands on the belt</b><br>Tap to tug or switch inside. Hold to draw him in. Swipe away to pull, down to throw, or toward him to hook a leg. With one grip, swipe up to twist.</p>
    <p><b>Earn the lift</b><br>Settle both grips and stay low. Tap BUMP to rock him back, then swipe a gripping hand up before he finds his feet. Charging first with both hands inside gives you a twist instead. If he steps sideways or breaks a grip, a stalled lift costs stamina and leaves you open.</p>
    <p><b>Hip throws</b><br>Stay close and plant your feet. Hold one gripping hand to charge. As it fills, tap the other inside grip to tug, then swipe the charged hand down. You can also catch him driving in. He can sink his hips to stop the turn.</p>
    <p><b>TRIP</b> tap hook or sweep · hold to charge · swipe to pick the trip. Trips are slow and only bite when he is already off balance: stood up, mid-step, leaning, or just after a throw he survived. Miss one and you are wide open.</p>
    <p><b>Risk</b> Heavy moves wind up, and a ring closes in at your feet. A thrust lands during the wind-up and you are stuffed. A heavy move that does not even make him step leaves you OPEN for a moment, and everything hits harder on an open man.</p>
    <p><b>Read him</b> His status shows under his name: reaching, pushing, leaning in, braced, THROW coming. A red ! and a closing red ring mean a heavy move is on the way: jab him or brace. Gold arms and an I mark an inside grip, blue and an O an outside grip. ▼ low marks the lower hips. A long red arrow at his feet means pull now.</p>
    <p><b>Everything has a counter</b><br><i>He thrusts.</i> Sidestep and he stumbles past. Pull him down when he leans. Swat the arm or catch it. Best of all, get his belt: a thruster held by the belt is half as strong.<br><i>He reaches for your belt.</i> Thrust and the hand is knocked away. Hold a HAND to pin that arm against you (ottsuke). A steady push under his arms keeps him off too.<br><i>He has one grip.</i> Thrusts and a shove cut it. A quick side or back step wrenches at it. Catch the arm that is inside for the armlock throw.<br><i>He has both hands inside (moro-zashi).</i> You cannot reach his belt over the top. Hold PUSH to clamp his arms and squeeze the grip apart, or tap your outside hand to switch it inside. Switching takes the hand off the belt for a moment, so do it when he is not driving.<br><i>He pulls or sidesteps.</i> Do not over-lean, and a grip on his belt keeps you with him. A pull on a man who is not leaning leaves the puller stood up and OPEN.<br><i>He drives you to the edge.</i> Sink your hips and brace on the bales, then throw or twist as he pushes.<br><i>A throw is coming.</i> Sink and brace, jab him out of the wind-up, or throw at the same instant. Trips only bite on a man already off balance.<br>Big men hit harder but tire and turn slower. Small men recover and turn faster.</p>
    <p><b>Force outs</b> With one hand on the belt, get close, plant both feet and wait for the grip bar to turn green. Tap SURGE to interrupt a drive and turn him. Tap early and you commit your weight with little force. With both hands on, tap BUMP to rock him back or hold it to crush him at the edge.</p>
    <p><b>Rare finishes</b> All 82 official techniques are in. Stay low under a man leaning over you and swipe a hand away for a backward body drop. Press TRIP the instant he throws for a toe-pick counter. Throw the instant he throws to turn it on him.</p>
    <p><b>The charge</b><br>You start a full stride apart, so the charge has a real run-up and the collision carries weight: win it and you keep the momentum. Before you release, drag the RIGHT thumb to choose your hands: up for a face slap (stuns and turns him, but your arm is high and it misses a low charge), sideways for a two-handed thrust (hits hardest and stands him up, but no belt for a moment and a low or grabbing man gets under it), down to go straight for the belt (weaker hit, hands already reaching). No drag is chest to chest.<br>Hold both thumbs down. When all four fists are down, release. Too early is a false start. Before you release, drag the left thumb: toward him to charge all-out, away for a forearm charge that stands him up, up or down to sidestep. All-out drives through a forearm. A sidestep beats all-out. A plain charge catches a sidestep. Bring more weight and lower hips through the first hit and you win the charge: he is knocked upright and his hands are slow.</p>
    <p><b>Your save</b><br>Your career is stored on this device and backed up to a second slot every minute. To move it to another phone or keep a copy: <button data-a="backup">Copy my save</button></p><p><input id="rsv" placeholder="Paste a save here" style="width:100%"> <button data-a="restore">Restore from pasted save</button></p><p><button data-a="autorestore">Restore the automatic backup</button></p>
    <p><b>Combos</b><br><b>One-two.</b> Two thrusts in a steady rhythm (not mashed) always rock him back and open a follow-up. <b>Thrust, thrust, pull, throw</b> is the full line: one-two, slap him down as he rocks back, then throw as he stumbles in; the finish hits a fifth harder. <b>Two-part throw.</b> After a belt throw lands and he is still up, swipe the same hand a different way within about half a second: the second swipe comes out instantly and a fifth stronger. Throw then drag down, drag down then twist, and so on. If he reads the first throw you lose the grip and there is no second part.</p>
    <p><b>Reach</b><br>Hands only land inside arm's length. Swing at air and you lean out, open, for a moment: a thrust that catches a man who just missed is a <b>whiff punish</b>, hits a third harder and rocks him back. So step back out of his range, let him swing, and step in. A thrust that lands at full extension also hits harder than one smothered against his chest. Weaker opponents swing early; good ones wait.</p>
    <p><b>Last stand at the straw</b><br>Let go of both movement and the push button as he drives you onto the bales. When the straw lights up gold, step straight into him. Follow with a shove before he recovers. The reversal costs stamina and you get one chance per trip to the edge. He can bait you by easing off.</p>
    <p><b>Other escapes</b><br>Stay low and hold to build spirit. Step sideways along the rim to let a driver without a belt grip run past. If you have his belt, pivot into a throw while he pushes.</p>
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
    if (g?.trial?.kind) return morningEnd();
    if (mode === 'career') { phase = 'result'; career.result(false, null, cb && cb.used); return; }
    if (mode === 'basho') { save.l++; save.day++; store(); g = null; if (save.day > 15) toSummary(); else toCard(); return; }
    toTitle();
  }
  skipBtn.addEventListener('click', () => { if (g?.trial?.kind) return morningEnd(); if (net.role) { netLeave(); g = null; skipBtn.hidden = true; mode = 'quick'; toTitle(); return; } if (phase === 'ritual') endRitual(0.5); else if (mode === 'practice') { skipBtn.hidden = true; lesson = null; toTitle(); } else if (cb && cb.o.drill) { skipBtn.hidden = true; phase = 'result'; ptr.clear(); career.result(false, null, cb.used); } });

  /* bout flow */
  function startBout(rematch) {
    dmT=0; queued=queued2=net.qR=null;
    clipStop(); clipReset(); clipBtn.hidden = true; hide(); if (mode !== 'career') cb = null; phase = 'walk'; vsLayout = mode === 'versus'; resize(); let f = mode === 'practice' ? (lesson && LESSON[lesson.i].foe ? LESSON[lesson.i].foe : { name: 'Keiko-kun', arche: 'dummy', mass: 130, skill: 0.2, str: 0.8, color: '#8d99ae', skin: '#f3c9a0', pref: 'r' }) : cb ? cb.e : foe(foeIdx, fseed());
    if (mode === 'online' && net.gcfg) f = Object.assign({}, net.gcfg);
    if (mode === 'versus') f = Object.assign({}, f, { name: 'Player 2', arche: 'human', skill: 1, str: 1, mass: 135, color: f.color === lookCfg().color ? '#2f6fb0' : f.color });
    if (mode !== 'practice' && mode !== 'versus' && mode !== 'online' && (!cb?.o.spar || cb.o.rehearsal) && save.diff != null && save.diff !== 1) f = Object.assign({}, f, save.diff === 0 ? { skill: (f.skill || 0.5) * 0.72, str: (f.str || 1) * 0.92 } : { skill: Math.min(0.99, (f.skill || 0.5) + 0.14), str: (f.str || 1) * 1.06 });
    rec = []; rp = null; const comp = rematch && mode !== 'online' && P ? P.comp : 0.5;
    g = newGame(cb && !cb.o.term ? cb.p : Object.assign({}, PLAYER, lookCfg(), { pref: save.pref }), f); P = g.a; E = g.b; prints.length = 0; P.comp = comp; E.comp = 0.5; if (P.stMax) P.st = P.stMax; fx = []; dec = null; ptr.clear(); slowT = 0;
    P.x = -1.5; E.x = 1.5; skipBtn.hidden = true; hitStop = 0;
    if (cb?.o.sk) {
      P.manualMoves={...cb.o.sk};
      if(cb.o.drill) P.manualMoves[cb.o.drill]=1;
    }
    for (const w of [P, E]) { w.wide = clamp(1 + (w.mass - 135) / 420, 0.9, 1.14) * (w.wideK || 1); if (!w.shp) w.shp = w === E && mode!=='online' ? shapeOf(w.arche, ((w.name || 'x').length * 0.173 + (w.mass % 17) / 17) % 1) : { belly: 1, chest: 1, leg: 1, tall: 1 }; if (w.sek == null) w.sek = mode !== 'career'; if (w === P) { const L = look(); w.frameShape=L.frameShape; w.faceCut=L.faceCut; w.hairTone=L.hairTone; w.hair=L.hair; w.brows=L.brows; w.mark=L.mark; w.wraps=L.wraps; w.pattern = cb && !w.sek && L.low === 'black' ? 0 : L.pattern; w.eyes = L.eyes; w.blush = L.blush; if (L.brows) w.shp = Object.assign({}, w.shp, { brow: L.brows === 3 ? 2 : 1 }); } w.shp=frameArt(w.shp,w.frameShape); w.skinD = shade(w.skin, -0.16); w.skinL = shade(w.skin, 0.25); w.colD = shade(w.color, -0.3); w.colL = shade(w.color, 0.22); }
    if (mode === 'practice') { skipBtn.textContent = 'Exit practice'; skipBtn.hidden = false; }
    if (cb) { cb.used = 0; cb.evidence = new Set(); if (!cb.o.term && cb.o.drill !== '_') g.drillId = cb.o.drill; if (cb.o.drill) { skipBtn.textContent = 'End drill'; skipBtn.hidden = false; } }
    GY.x = 0; GY.y = -1.5;
    { const sp2 = mode === 'practice' || (cb && cb.o.spar); VEN = sp2 ? -1 : cb && cb.o.basho != null ? cb.o.basho : mode === 'basho' ? (save.bv || 0) % 6 : Math.floor(Math.random() * 6); BOUT = sp2 ? { div: 0, n: 9, kensho: 0 } : cb ? { div: cb.o.div != null ? cb.o.div : 6, n: cb.o.n != null ? cb.o.n : 1, kensho: cb.o.kensho || 0, boss: !!f.boss } : mode === 'basho' ? { div: 6, n: foeIdx >= 11 ? -2 : 1, kensho: 2 + Math.floor(foeIdx / 2) + (foeIdx >= 12 ? 6 : 0) } : { div: 6, n: 1, kensho: mode === 'online' ? 1 : Math.floor(Math.random() * 5) }; gyRobe = ['#3c5a8c', '#6b2a2a', '#2f5a45', '#5a4a7a', '#8a6a2a', '#2a4a6a', '#7a3a5a'][Math.floor(Math.random() * 7)]; }
    if (cb?.o.morning) return morningStart(cb.o.morning,cb.o.scores||[],cb.o.tier||0);
    const goRit = () => {
    if (save.ritual && !rematch && mode !== 'practice' && mode !== 'versus' && mode !== 'online' && !(cb && cb.o.spar)) { phase = 'ritual'; rit = { i: 0, steps: ['shiko', 'shiko', 'salt', 'clap'], q: [], v: 0, hold: false, wait: 0, downs: [] }; skipBtn.textContent = 'Skip ritual'; skipBtn.hidden = false; say(f.name, 'approaches the ring', 1.6); sfx.clack(); }
    else { phase = 'walk'; walkT = 0; }
    if (!rematch && !tipsOn()) { sfx.kiRoll(); later(sfx.call, 500); } };
    if (mode === 'online') { rpBtn.hidden = true; net.bid++; net.hostReady = false; net.guestReady = false; net.evBuf = []; skipBtn.textContent = 'Leave match'; skipBtn.hidden = false; goRit(); } else if (!rematch && mode !== 'practice' && !(cb && cb.o.drill)) { phase = 'intro'; intro = { t: 0, go: BOUT.kensho > 0 ? () => { phase = 'kensho'; ken = { t: 0, n: BOUT.kensho, go: goRit, col: Array.from({ length: BOUT.kensho }, () => [['#c0392b', '#fbf6ea'], ['#2f6fb0', '#fbf6ea'], ['#1f5a3a', '#e8b93a'], ['#f08a24', '#fbf6ea'], ['#6b3fa0', '#fbf6ea'], ['#fbf6ea', '#c0392b'], ['#26262b', '#e8b93a']][Math.floor(Math.random() * 7)]) }; sfx.clack(); } : goRit, big: !!(f.rival || f.boss), cer: (mode === 'basho' || (cb && cb.p.sek && !cb.o.spar)) ? 2.0 : 0 }; if (intro.cer) { sfx.kiRoll(); later(sfx.call, 300); { const en = f.name, pn = P.name; later(() => { if (phase === 'intro') say('Hiigaashii…', pn + ' · from the East', 1.25); }, 350); later(() => { if (phase === 'intro') { say('Niishii…', en + ' · from the West', 1.25); sfx.call2(); } }, 1800); } } if (intro.big) jingle.sting(); else sfx.taiko(0.8); } else goRit();
  }
  function endRitual(q) { P.comp = q; skipBtn.hidden = true; rit = null; phase = 'walk'; walkT = 0; say('Composure ' + Math.round(q * 100) + '%', '', .86); }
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
    const d = decide(g); dec = { d, t: 0, shown: false, finishTime:g.t }; phase = 'decision'; ptr.clear(); ptr2.clear(); E.pushing = false; P.sx = P.sy = 0; P.pushing = false; release(P, 'l'); release(P, 'r');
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
    try { coachNote = gx() ? null : exchangeCard(d.W === P,d.kim)+(coachBuild(d.W === P, d.kim)||''); } catch (er) { coachNote = null; }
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
    if (win && !cb?.o?.rehearsal) save.book[d.kim] = 1;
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
    if (b === 'push') return { tap: G===2 ? 'Belly bump' : G===1 ? 'Surge' : 'Thrust', hold: G ? (ins(E) === 2 && !ins(P) ? 'Arm bar' : G === 1 ? 'Arm shove' : 'Crush') : 'Steady push', fwd: 'Shove', back: E.lifted > 0 ? 'Slam' : 'Pull down', up: 'Throat push', down: 'Swat aside' };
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
    const b=BK[k]; if(!b)return;
    const dur=time-(keys['t_'+k]||0), acted=keys[k+'t']||keys[k+'f']||keys[k+'n'];
    keys[k+'t']=keys[k+'f']=keys[k+'n']=0;
    if(pend && pend.k===k){ pend=null; if(live())tapBtn('push',0); return; }
    if(!live()||acted)return;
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
  const prints = [];
  function footmark(w,k,f){
    if(phase!=='bout'||reducedEffects()||w.lifted>0||w.leg>0||w.kickT>0||hyp(f.x,f.y)>R-.06)return;
    const x=f.x,y=f.y,dx=clamp(w.vx*.058,-.31,.31),dy=clamp(w.vy*.058,-.31,.31);
    prints.push({x,y,dx,dy,r:w.rad,a:w.face+(k==='r'?.23:-.23),until:time+5});
    if(prints.length>32)prints.shift();
  }
  function scuffs(){
    while(prints.length&&prints[0].until<=time)prints.shift();
    if(!prints.length||reducedEffects()||phase==='replay')return;
    ctx.save();
    for(const q of prints){
      const pt=proj(q.x,q.y,0);
      ctx.save();ctx.translate(pt.x,pt.y);ctx.scale(S,S*KY);
      ctx.globalAlpha=.36*clamp((q.until-time)*.44,0,1);
      ctx.lineCap='round';ctx.strokeStyle='#76321786';ctx.lineWidth=.046;
      ctx.beginPath();ctx.moveTo(-q.dx,-q.dy);ctx.lineTo(0,0);ctx.stroke();
      ctx.rotate(q.a);ctx.scale(q.r,q.r);
      for(const h of [.034,0]){
        const col=h?'#ffedb1':'#763217ad';
        ell(-.05,h,.19,.147,col);ell(.225,h,.15,.2,col);
        for(let j=0;j<4;j++)ell(.43-j*j*.01,h-.118+.082*j,.045,.042,col);
      }
      ctx.restore();
    }
    ctx.restore();
  }
  function ring(x, y) { fx.push({ k: 'ring', x, y, z: 0, vx: 0, vy: 0, vz: 0, life: 0.4, still: 1 }); }
  function floatTxt(w, t, col, force) { if (!tipsOn() && !force) return; fx.push({ k: 'txt', x: w.x, y: w.y, z: 1.9, vx: 0, vy: 0, vz: 0.5, life: 0.9, t, c: col || (w === P ? '#ffd97a' : '#ffffff'), still: 1 }); }
  const LABEL = { tug: 'Tug', nodowa: 'Nodowa!', shoot: 'Shoot!', blocked: 'Blocked!', counter: 'Counter!', gaburi: 'Gaburi!', shove: 'Morotezuki!', slap: 'Hataki!', makikae: 'Makikae!', lift: 'Tsuri!', liftfail: 'Lift stalled', slam: 'Slam!' };
  // Mass lowers the body resonance. Speed controls the sharp transient.
  // Use the same mix for loaded samples and the offline synth.
  function collisionSound(a,b,speed,force,body){
    const mass=clamp((a.mass+b.mass-210)/180,0,1);
    const energy=clamp(speed/(body?6:3.2),0,1);
    const pitch=1.07-.24*mass+.09*energy;
    const gain=clamp(force,.08,1)*(.48+.52*energy);
    if(body){
      if(SMP.clash)playS('clash',.85*gain,pitch);
      else noise(.105,.39*gain,320*pitch);
    }else if(SMP.slap)playS('slap',.66*gain,pitch);
    else noise(.058,.54*gain,1800*pitch);
    tone((body?106:158)*pitch,.13+.09*mass,'sine',gain*(body?.38:.2),49*pitch);
    if(energy>.6)tone(260*pitch,.054,'triangle',.093*gain,93);
  }
  function events() {
    recordExchange();
    if(cb?.o.focus && P.state==='stand' && ['l','r'].some(k=>hand(P,k).pos==='in'&&gripReady(P,k)))
      cb.evidence.add('anchor');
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
      if (e.t === 'clash') { hitStop = 0.07; shake = Math.min(14, 4 + e.v * 2); collisionSound(P,E,e.v,1,true); buzz(50); puff((P.x + E.x) / 2, (P.y + E.y) / 2, 12); ring((P.x + E.x) / 2, (P.y + E.y) / 2); fx.push({ k: 'burst', x: (P.x + E.x) / 2, y: (P.y + E.y) / 2, z: 0.9, vx: 0, vy: 0, vz: 0, life: 0.3, still: 1 }); excite = 1; flash = 0.5; }
      else if (e.t === 'tachi') { const L = w === P ? E : P; hitStop = Math.max(hitStop, 0.09 + 0.05 * e.v); shake = Math.max(shake, 10 + 6 * e.v); flash = 0.7; sfx.taiko(1); sfx.gasp(); excite = 1; L.sqv = (L.sqv || 0) + 5; L.vrx = w.nx * 12; L.vhx = w.nx * 14; L.vhy = -5; for (let i = 0; i < 14; i++) fx.push({ k: 'sweat', x: L.x, y: L.y, z: 1.3, vx: w.nx * 2.5 + (Math.random() - 0.5) * 3, vy: w.ny * 2.5 + (Math.random() - 0.5) * 2, vz: 1 + Math.random() * 2.5, life: 0.6 }); ring(L.x, L.y); floatTxt(w, w === P ? 'You won the charge!' : 'He won the charge', '#ffd97a'); if (w !== P) buzz(60); }
      else if (e.t === 'kachi') { const L = w === P ? E : P; sfx.thud(1.3); shake = Math.max(shake, 9); L.vhy = -9 * e.v; L.vhx = w.nx * 6; for (let i = 0; i < 6; i++) fx.push({ k: 'star', x: L.x, y: L.y, z: 1.5, vx: (Math.random() - 0.5) * 3, vy: (Math.random() - 0.5) * 2, vz: 1.5 + Math.random() * 2, life: 0.45 }); floatTxt(w, 'Forearm!', '#ffd97a'); }
      else if (e.t === 'hit') { const power=e.transfer??1; collisionSound(P,E,e.v,power,false); shake = Math.max(shake, 3*power + e.v); if (e.v > 2.6) { hitStop = Math.max(hitStop, 0.05); for (let i = 0; i < 5; i++) fx.push({ k: 'star', x: w.x, y: w.y, z: 0.9, vx: (Math.random() - 0.5) * 4, vy: (Math.random() - 0.5) * 2, vz: 1 + Math.random() * 2.5, life: 0.4 }); } fx.push({ k: 'star', x: w.x, y: w.y, z: 1.0, vx: (Math.random() - 0.5) * 2, vy: 0, vz: 1.5, life: 0.35 }); const o = w === P ? E : P; w.sqv = (w.sqv || 0) + Math.min(5, 1.5*power + e.v); w.vrx = o.nx * 7*power; w.vry = o.ny * 5*power; w.vhx = o.nx * 9*power; w.vhy = (o.ny * 6 - 3)*power; if (e.v > 1.6) fx.push({ k: 'rip', x: w.x, y: w.y, z: 0.95, vx: 0, vy: 0, vz: 0, life: 0.28, still: 1, r: w.rad }); for (let i = 0, n9 = 3 + Math.min(9, Math.floor(e.v * 2.2)); i < n9; i++) fx.push({ k: 'sweat', x: w.x, y: w.y, z: 1.4, vx: o.nx * 1.5 + (Math.random() - 0.5) * 1.5, vy: o.ny * 1.5 + (Math.random() - 0.5), vz: 1 + Math.random(), life: 0.5 }); if (w === P) buzz(15); }
      else if (e.t === 'tech') { if (e.name !== 'thrust' && e.name !== 'tug' && e.name !== 'blocked' && e.name !== 'counter') w.sqv = (w.sqv || 0) - 3.4; else if (e.name === 'thrust') w.sqv = (w.sqv || 0) - 1.2;
        const n = e.name, o = w === P ? E : P, sgn = w.nx >= 0 ? 1 : -1;
        if(n==='gaburi'&&w.last?.transfer<1)floatTxt(w,'Weak surge','#ffe190');
        else if (n !== 'thrust') { floatTxt(w, LABEL[n] || cap(n) + '!'); sfx.whoosh(); }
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
      else if (e.t === 'dash') { shake = Math.max(shake, 2); puff(w.x, w.y, 5); sfx.swish(); for (let i = 1; i <= 3; i++) fx.push({ k: 'ghost', x: w.x - w.vx * 0.03 * i, y: w.y - w.vy * 0.03 * i, z: 0, vx: 0, vy: 0, vz: 0, life: 0.25, still: 1, r: w.rad, c: w.color }); }
      else if (e.t === 'step') { puff(w.x, w.y, 4); sfx.scrape(); }
      else if (e.t === 'fall') {
        impact = 0.12;
        slowT = 0.95; excite = 1;
        const o=w===P?E:P, contact=w.finish || (o.big && o.last.act===o.big.act && {...o.big,age:g.t-o.big.t});
        const b=contact && contact.age<.82 && Object.hasOwn(FALLOF,contact.act) ? contact.act : null;
        const fdF = w.fdx * Math.cos(w.face) + w.fdy * Math.sin(w.face);
        let kind = (b && FALLOF[b]) || (fdF > 0.4 ? 'face' : fdF < -0.4 ? 'back' : 'twist');
        if (kind === 'back' && (o.mode === 'crush' && g.t - o.modeT < 0.3)) kind = 'crushb'; // he is driven down with the winner on top
        if (/zori$/.test(b || '') && b !== 'tsutaezori') { kind = 'over'; }
        { const solo = !b && g.contactT < g.t - 0.9 && g.t - o.last.t > 0.9 && !(o.d < o.rad + w.rad + 0.5); w.fallTech = solo ? (fdF > 0.5 ? 'tsukite' : fdF < -0.5 ? 'koshikudake' : 'tsukihiza') : b && contact.edge && (Sim.NAGE[b] || Sim.PULLS[b]) ? 'utchari' : b || ''; }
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
  function ell(x, y, rx, ry, fill, stroke, lw) { ctx.beginPath(); ctx.ellipse(x, y, Math.max(.001, rx), Math.max(.001, ry), 0, 0, TAU); if (fill) { ctx.fillStyle = fill; ctx.fill(); } if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); } }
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
    gallery(V,top);
    // A swept copper eave over indigo cloth. Keep the eave high on short
    // screens so the front row survives the camera zoom.
    const rw=Math.min(W*.93,S0*5.8), ry=clamp(top*.27,8,62);
    if(top>42){
      ctx.save();ctx.translate(cx,ry);ctx.lineJoin='round';ctx.lineCap='round';
      const roof=ctx.createLinearGradient(0,-40,0,8);
      roof.addColorStop(0,'#1e2d3b');roof.addColorStop(.65,'#435363');roof.addColorStop(1,'#191728');
      ctx.fillStyle=roof;
      ctx.beginPath();ctx.moveTo(-rw*.54,-8);ctx.quadraticCurveTo(-rw*.37,-14,-rw*.28,-43);
      ctx.lineTo(rw*.28,-43);ctx.quadraticCurveTo(rw*.37,-14,rw*.54,-8);
      ctx.quadraticCurveTo(0,8,-rw*.54,-8);ctx.fill();ctx.strokeStyle='#dc9a53';ctx.lineWidth=3;ctx.stroke();
      for(let i=-16;i<=16;i++){
        const f=i/16;
        hallLine(f*rw*.278,-42,f*rw*.5,-3-7*f*f,'#10162588',3);
        hallLine(f*rw*.278+1,-42,f*rw*.5+1,-3-7*f*f,'#c4b79d7a',1);
      }
      for(let i=-3;i<=3;i++){
        const x=i*rw/7, w=rw/14, y=-6*(i/3)**2;
        const drape=ctx.createLinearGradient(x-w,0,x+w,0);
        for(const [a,c] of [[0,'#261534'],[.22,'#653965'],[.56,'#4c285e'],[.85,'#36194b'],[1,'#20122f']])drape.addColorStop(a,c);
        ctx.fillStyle=drape;ctx.beginPath();ctx.moveTo(x-w,y);
        ctx.lineTo(x+w,y);ctx.lineTo(x+w,y+12);ctx.quadraticCurveTo(x,y+23,x-w,y+12);
        ctx.closePath();ctx.fill();ctx.strokeStyle='#cb8f51';ctx.lineWidth=1;ctx.stroke();
        for(let k=0;k<8;k++)ell(x+Math.cos(k*TAU/8)*3,y+8+Math.sin(k*TAU/8)*3,1.4,1.4,'#ffe7ba');
        ell(x,y+8,1.6,1.6,'#e9a849');
      }
      ctx.beginPath();ctx.moveTo(-rw*.54,-8);ctx.quadraticCurveTo(0,8,rw*.54,-8);
      ctx.lineWidth=5;ctx.strokeStyle='#692d24';ctx.stroke();ctx.lineWidth=1.4;ctx.strokeStyle='#ffc482';ctx.stroke();
      ['#28916b','#ce3e3c','#ffedce','#262035'].forEach((color,i)=>{
        ctx.save();ctx.translate(rw*[.49,-.49,-.35,.35][i],i<2?1:6);
        ctx.rotate(reducedEffects()?0:.063*Math.sin(time*1.7+i));
        const h=Math.min(i<2?33:20,top*.21);
        hallLine(0,0,0,h*.44,'#daaa63',2);
        ell(0,h*.44,5,5,color,'#361c2b',1);
        for(let n=-4;n<=4;n++)hallLine(n*.62,h*.58,n*1.53,h+Math.cos(n*.6)*2,shade(color,n%2?-.2:.09),1.9);
        hallLine(-4,h*.58,4,h*.58,'#f0be6f',2);
        ctx.restore();
      });
      ctx.restore();
    }
    if(excite>.35 && !reducedEffects()) {
      ctx.fillStyle='rgba(255,209,141,.06)';ctx.fillRect(0,0,W,top);
    }
    scene2(V, top, rw, ry);
  }
  // Bake the clay grain, concentric broom marks, and wrapped straw in ring coordinates
  // once. Rendering the single texture keeps the detail locked to the camera on zoom.
  let dohyoSurface;
  function buildDohyo() {
    const tile=document.createElement('canvas'), size=1536, unit=size/6.7;
    tile.width=tile.height=size;
    const p=tile.getContext('2d'), half=size/2;
    let seed=310;
    const random=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
    p.translate(half,half);
    // Packed clay, a swept fighting surface and a lighter apron of loose sand.
    const radius=R*unit, floor=p.createRadialGradient(0,0,0,0,0,radius);
    for(const [t,col] of [[0,'#f6d79b'],[.5,'#edc687'],[.81,'#e9b876'],[.955,'#d89957'],[1,'#ac693e']])
      floor.addColorStop(t,col);
    const apron=p.createRadialGradient(0,0,radius,0,0,half*1.34);
    for(const [t,col] of [[0,'#aa663b'],[.09,'#efbd80'],[.18,'#e1a567'],[.27,'#ba7141'],[.68,'#995030'],[1,'#713325']])
      apron.addColorStop(t,col);
    p.fillStyle=apron;p.fillRect(-half,-half,size,size);
    p.fillStyle=floor;p.beginPath();p.arc(0,0,radius,0,TAU);p.fill();
    // Parallel broom marks break the polish on the clay along the outer square.
    for(let side=0;side<4;side++){
      p.rotate(TAU/4);
      for(let i=0;i<510;i++){
        const x=random()*size-half,y=half-random()*unit*.82;
        p.beginPath();p.moveTo(x,y);p.quadraticCurveTo(x+20,y+4,x+random()*120+40,y+random()*10);
        p.strokeStyle=i%3?'#62231c25':'#ffcc8170';p.lineWidth=random()*2;p.stroke();
      }
    }
    for(let i=0;i<15000;i++){
      p.fillStyle=i%2?'#6926050c':'#ffedb70e';
      p.beginPath();p.ellipse((random()-.5)*size,(random()-.5)*size,6+random()*36,2+random()*13,random()*3,0,TAU);p.fill();
    }
    for(let i=0;i<5200;i++){
      const r=Math.sqrt(random())*unit*(R+.37), a=random()*TAU;
      p.beginPath();p.arc(0,0,r,a,a+.025+random()*.36);
      p.strokeStyle=i%2?'#67331514':'#ffefc025';p.lineWidth=.5+random()*2;p.stroke();
    }
    for(let i=0;i<80000;i++){
      const x=(random()-.5)*size, y=(random()-.5)*size, v=1+random()**6*5;
      p.fillStyle=i%2?'#60210830':'#fff4ba42'; p.fillRect(x,y,v,v*.7);
    }
    // Rough white paint, broken edges and little grains along the two starting marks.
    for(const sign of [-1,1]){
      const x=sign*.35*unit;
      p.fillStyle='#fff8e8';p.fillRect(x-5,-.45*unit,10,.9*unit);
      for(let i=0;i<490;i++){
        p.fillStyle=i%4?'#fff6e1a6':'#c9854654';
        p.fillRect(x+random()*14-7,(random()-.5)*.91*unit,1+random(),2);
      }
    }
    // A lashed tawara has a dark recess, a sun-facing ridge and a twisted cord.
    // Work in local tangent coordinates so even the four recesses have visible end caps.
    for(let i=0;i<24;i++){
      const angle=i*TAU/24,r=unit*(R+(i%6===0?.12:.056)), halfArc=TAU/48-.0025;
      p.save();p.rotate(angle);
      const stroke=(a,b,d,width,color,dy=0)=>{
        p.beginPath();p.arc(dy*Math.sin(angle),dy*Math.cos(angle),r+d,a,b);
        p.strokeStyle=color;p.lineWidth=width;p.stroke();
      };
      const band=(d,w,c,off)=>stroke(-halfArc,halfArc,d,w,c,off);
      band(0,52,'#5a1b0d28',9);band(0,44,'#591e0d54',8);band(0,36,'#471707a3',6);
      band(0,34,'#613016');band(0,30,'#8c481d');
      const light=-Math.sin(angle)*4;
      band(light*.4,25,'#be792e');band(light*.7,20,'#e8a742');
      band(light,13,'#ffcf69');band(light,5,'#ffe598');
      for(let j=0;j<186;j++){
        const t=(random()*2-1)*halfArc, d=random()*28-14;
        stroke(t,Math.min(halfArc,t+.009+random()*.045),d,random()*1.4+.45,j%2?'#6e360ba3':'#ffffc1a3');
      }
      // Each turn wraps around the underside, with lit twists across the crown.
      for(const f of [.029,.064,.285,.5,.715,.936,.971]){
        p.save();p.rotate((f*2-1)*halfArc);p.translate(r,0);
        const cord=(w,c,dy)=>{
          p.beginPath();p.moveTo(-16,dy);p.bezierCurveTo(-12,dy-6,6,dy-5,16,dy+1);
          p.strokeStyle=c;p.lineWidth=w;p.stroke();
        };
        cord(7,'#582407ac',2);cord(5,'#ad6020',0);cord(2.6,'#ffdf83',-1);
        for(let k=-12;k<14;k+=4){
          p.beginPath();p.moveTo(k-1,k*k*.015-6);p.lineTo(k+2,k*k*.015-2);
          p.strokeStyle='#703911';p.lineWidth=1;p.stroke();
        }
        p.restore();
      }
      p.restore();
    }
    return tile;
  }
  // Side judges follow the wrestlers with their eyes. One raises his hand
  // during a disputed call, then lowers it as the decision is announced.
  function ringside(x,y,u,index) {
    const side=Math.sign(index), elder=Math.abs(index)===1;
    const dispute=phase==='decision' && dec?.d?.mono && !dec.shown;
    const lean=g?clamp((proj((P.x+E.x)/2,0,0).x-x)/S,-1,1):0;
    ctx.save();ctx.translate(x,y);ctx.scale(u,u);ctx.lineCap='round';
    ell(-.18,.02,1.62,.38,'#24192788');
    ell(0,-.13,1.3,.41,'#8a2940','#421b36',.08);
    ell(0,-.24,1.26,.35,'#b74846','#e5795d',.045);
    ell(0,-.54,1.18,.43,'#151525','#100d19',.08);
    const robe=ctx.createLinearGradient(-1,0,1,0);
    robe.addColorStop(0,'#161520');robe.addColorStop(.54,'#414052');robe.addColorStop(1,'#131422');
    ell(0,-1.17,.97,.85,robe,'#141220',.07);
    for(const s of [-1,1]){
      const raise=dispute && index===1 && s===-1;
      hallLine(s*.71,-1.4,s*(raise?1.14:.77),raise?-2.1:-.74,'#191825',.7);
      hallLine(s*.71,-1.4,s*(raise?1.14:.77),raise?-2.1:-.74,'#303040',.51);
      hallLine(s*.4,-1.93,0,-1.24,'#faf5e6',.1);
      ell(s*.66,-1.36,.11,.11,'#f8e5be');
      ell(s*.66,-1.36,.052,.052,'#282733');
      ell(s*(raise?1.2:.56),raise?-2.42:-.64,.21,raise?.3:.135,'#ecac83','#512b29',.04);
      hallLine(s*.72,-.7,s*.46,-.67,'#ffc699',.05);
    }
    ctx.translate(lean*.11,-2.27+(dispute?.1:0));
    ell(0,0,.76,.73,'#c57650','#30202e',.08);ell(0,-.05,.73,.66,'#f3b889');
    ell(0,-.45,.73,.36,elder?'#63525a':'#241d2b');
    if(!elder)ell(-.21,-.67,.48,.17,'#231d2b');
    for(const s of [-1,1]){
      ell(s*.7,.13,.13,.18,'#d68964');
      ell(s*.29+lean*.12,.1,.069,.096,'#241422');
      hallLine(s*.44+lean*.1,-.12,s*.16+lean*.1,-.06,'#46262a',.073);
      ell(s*.46,.29,.14,.07,'#eb766086');
      if(index===-1)ell(s*.29+lean*.12,.1,.21,.18,null,'#432432',.047);
    }
    hallLine(lean*.1-.13,.42,lean*.1+.13,.42,'#6b352e',.062);
    ctx.restore();
  }
  function prizeBearer(it) {
    const q=proj(it.x,it.y,0), u=S*.14, col=ken.col[it.i]||['#c0392b','#fff'];
    const stride=reducedEffects()?0:Math.sin(time*12+it.i);
    ctx.save();ctx.translate(q.x,q.y);ctx.scale(u,u);ctx.lineCap='round';
    ell(0,0,1.26,.29,'#34202a63');
    for(const s of [-1,1])ell(s*(.34+stride*.2),-.1,.33,.14,'#fff7dd','#422833',.06);
    ctx.translate(0,-.12*Math.abs(stride));
    ell(0,-1.19,.85,1.1,'#244363','#1b1d34',.1);
    for(const s of [-1,1])hallLine(s*.45,-2,0,-1.2,'#fceacc',.09);
    hallLine(-.72,-.89,.72,-.89,'#5789ac',.19);
    ell(0,-2.5,.61,.62,'#f5bd95','#492535',.065);
    ell(0,-2.9,.64,.31,'#272334');
    for(const s of [-1,1])ell(.23*s,-2.4,.06,.095,'#362033');
    ctx.translate(.76,0);ctx.rotate(stride*.043);
    hallLine(0,-.5,0,-7.16,'#61361c',.13);ell(0,-7.18,.14,.14,'#ffcf71');
    for(const h of [-1.3,-1.88])ell(0,h,.19,.15,'#f4b38a','#542830',.05);
    const width=1.94;
    hallLine(-.1,-6.96,width+.1,-6.96,'#f1bd69',.1);
    ctx.fillStyle=col[0];ctx.fillRect(.08,-6.91,width,4.11);
    ctx.strokeStyle=col[1];ctx.lineWidth=.07;ctx.strokeRect(.2,-6.8,width-.24,3.87);
    ell(1.04,-5.9,.55,.55,null,col[1],.1);
    for(let j=0;j<6;j++)ell(1.04+.23*Math.sin(j*TAU/6),-5.9+.23*Math.cos(j*TAU/6),.12,.12,col[1]);
    for(let j=0;j<3;j++)hallLine(.5,-4.82+j*.47,1.56,-4.82+j*.47,col[1],.16);
    ctx.fillStyle='#fff0be33';ctx.fillRect(.33,-6.91,.25,4.11);ctx.fillStyle='#261d3944';ctx.fillRect(1.57,-6.91,.24,4.11);
    ctx.restore();
  }
  function scene2(V, top, rw, ry) {
    // platform, clay and sand
    const a = proj(-3.35, -3.35, 0), b = proj(3.35, 3.35, 0);
    // Cedar boards slide with the arena camera when a drive reaches the edge.
    ctx.save();
    const plank=S*.285, fg=ctx.createLinearGradient(0,a.y,0,b.y);
    fg.addColorStop(0,'#583127');fg.addColorStop(.46,'#996044');fg.addColorStop(1,'#613323');
    ctx.fillStyle=fg;ctx.fillRect(0,a.y-6,W,H-a.y+6);
    for(let i=0;i<36;i++){
      const y=a.y+i*plank;
      if(y>H) break;
      if(y+plank<0) continue;
      ctx.fillStyle=i%3?'#36151f29':'#feb96518';ctx.fillRect(0,y,W,plank);
      ctx.fillStyle='#2d141b9c';ctx.fillRect(0,y,W,2);
      ctx.fillStyle='#ffd39654';ctx.fillRect(0,y+2,W,1);
      for(const sign of [-1,1]){
        const edge=sign<0?a.x:b.x;
        if(sign<0?edge<0:edge>W) continue;
        for(let j=0;j<9;j++){
          ctx.fillStyle=j%2?'#ecbf7c20':'#28111733';
          ctx.fillRect(edge+sign*S*((i*37+j*17)%21)*.08,y+plank*(.12+.09*j),-sign*S*(.1+.06*(j%6)),.8);
        }
        const join=edge+sign*S*(.42+i%3*.45);
        ctx.fillStyle='#1d0b1557';ctx.fillRect(join,y,2,plank);
        ell(join+7,y+plank*.5,1.6,1.1,'#30181b');
        ell(join-7,y+plank*.5,1.6,1.1,'#30181b');
      }
    }
    for(const sign of [-1,1]){
      const x=sign<0?a.x:b.x, shadow=ctx.createLinearGradient(x,0,x+sign*S*.37,0);
      shadow.addColorStop(0,'#1b0b18cf');shadow.addColorStop(1,'#23101b00');
      ctx.fillStyle=shadow;ctx.fillRect(x,a.y,sign*S*.37,b.y-a.y+S*.55);
    }
    ctx.restore();
    if(b.y<H){
      const drop=.55*S, span=b.x-a.x;
      const lip=ctx.createLinearGradient(0,b.y,0,b.y+drop);
      for(const [t,c] of [[0,'#dfa265'],[.06,'#a4613c'],[.19,'#703526'],[.77,'#48232a'],[1,'#251423']])lip.addColorStop(t,c);
      ctx.fillStyle=lip;ctx.fillRect(a.x,b.y,span,drop);
      ctx.fillStyle='#1e0f1b99';ctx.fillRect(a.x,b.y+drop,span,S*.09);
      for(let i=0;i<17;i++){
        const x=a.x+span*i/17,l=span/17;
        if(x>W||x+l<0)continue;
        ctx.fillStyle='#4c2219';ctx.fillRect(x,b.y,l,.072*S);
        ctx.fillStyle='#bf8139';ctx.fillRect(x+.01*S,b.y,l-.02*S,.051*S);
        ctx.fillStyle='#eeb867';ctx.fillRect(x+.01*S,b.y,l-.02*S,.015*S);
        for(let k=0;k<5;k++){
          ctx.fillStyle='#5b3320';ctx.fillRect(x+l*(.1+k*.2),b.y,.014*S,.065*S);
          ctx.fillStyle='#fcd383';ctx.fillRect(x+l*(.1+k*.2),b.y,.006*S,.05*S);
        }
      }
    }
    const c0=proj(0,0,0);
    if (!dohyoSurface) dohyoSurface=buildDohyo();
    ctx.drawImage(dohyoSurface,a.x,a.y,b.x-a.x,b.y-a.y);
    const pool=ctx.createLinearGradient(0,a.y,0,b.y);
    pool.addColorStop(0,'#26162e99');pool.addColorStop(.28,'#3c13230f');
    pool.addColorStop(.58,'#ffeaad16');pool.addColorStop(1,'#491d2738');
    ctx.fillStyle=pool;ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);
    for(const x of [a.x,b.x]){
      if(x<0||x>W)continue;
      const dir=x===a.x?1:-1;
      ctx.fillStyle='#45221c';ctx.fillRect(x,a.y,dir*S*.052,b.y-a.y);
      ctx.fillStyle='#e7a764';ctx.fillRect(x+dir*S*.04,a.y,dir*S*.015,b.y-a.y);
      for(let i=0;i<18;i++){
        const y=a.y+(i+.5)*(b.y-a.y)/18;
        ctx.fillStyle='#b17643';ctx.fillRect(x,y,dir*S*.05,S*.021);
      }
    }
    scuffs();
    for (const side of [-1,1]) {
      const q=proj(side*2.85,-2.75,0), u=.17*S;
      ctx.save(); ctx.translate(q.x,q.y);ctx.scale(u,u);
      ell(-.3,.05,1.42,.45,'#29112260');
      const cedar=ctx.createLinearGradient(-1,0,1,0);
      cedar.addColorStop(0,'#522410');cedar.addColorStop(.6,'#be7737');cedar.addColorStop(1,'#89401c');
      ctx.fillStyle=cedar;ctx.fillRect(-1,-1.56,2,1.56);ell(0,0,1,.32,cedar);
      ctx.fillStyle='#281f27';for(const h of [-.31,-1.28])ctx.fillRect(-1,h,2,.095);
      ell(0,-1.56,1,.39,side<0?'#fff4da':'#8ec5d2','#40231c',.11);
      ell(-.1,-1.64,.63,.19,side<0?'#fff':'#d1eee8');
      ctx.restore();
    }
    if (V) for (const i of [-2,-1,1,2]) {
      const q=proj(Math.sign(i)*(Math.abs(i)===1?1.04:1.86),-2.91,0);
      ringside(q.x,q.y,.16*S,i);
    }

    // prize banners carried round the ring before the bout
    if (phase === 'kensho' && ken) { const items = []; for (let i = 0; i < ken.n; i++) { const a = ken.t * 1.6 - i * 0.36; if (a < 0 || a > TAU) continue; const ang = -Math.PI / 2 - a, rr3 = R + 0.55; items.push({ x: Math.cos(ang) * rr3, y: Math.sin(ang) * rr3, i }); } items.sort((a2, b2) => a2.y - b2.y);
      for (const it of items) prizeBearer(it);
      text(ken.n + ' prize banner' + (ken.n > 1 ? 's' : ''), cx, H * 0.88, 13, '#ffd97a'); }
    stageLight(V,c0,top);
  }
  // Keep the arena in seasonal half-light. The brighter region tracks the ring
  // while a fixed light source high in the gallery sends soft shafts across it.
  function stageLight(V,c0,top){
    const morning=!V?1:clamp(1-tod()/.5,0,1),late=V?clamp((tod()-.55)*2.22,0,1):0;
    const color=V?['#8896ef','#e7759b','#58b6be','#62bdec','#ff7b38','#df5a60'][VEN]:'#efaa58';
    const halo=R*S,base=c0.y+halo*KY*1.1;
    ctx.save();
    const spill=ctx.createLinearGradient(0,0,0,Math.max(1,c0.y));
    spill.addColorStop(0,color+'20');spill.addColorStop(.65,color+'12');spill.addColorStop(1,color+'00');
    ctx.fillStyle=spill;ctx.fillRect(0,0,W,H);
    const edge=ctx.createRadialGradient(c0.x,c0.y,halo*.65,c0.x,c0.y,halo*1.64);
    edge.addColorStop(0,'#160c2300');edge.addColorStop(.67,'#190a2566');edge.addColorStop(1,'#0a0a25bc');
    ctx.save();ctx.translate(0,c0.y);ctx.scale(1,KY);ctx.translate(0,-c0.y);
    ctx.fillStyle=edge;ctx.globalAlpha=.52+late*.43;ctx.fillRect(0,c0.y-2*H,W,4*H);ctx.restore();
    const rays=(x,slope,width,power)=>{
      ctx.save();ctx.transform(1,0,slope,1,x,0);
      const beam=ctx.createLinearGradient(-width,0,width,0);
      for(const [t,c] of [[0,'00'],[.16,'21'],[.38,'7a'],[.45,'b0'],[.62,'65'],[.78,'49'],[1,'00']])
        beam.addColorStop(t,'#fff2bf'+c);
      ctx.globalAlpha=power;ctx.fillStyle=beam;
      ctx.fillRect(-width,0,width*2,H);ctx.restore();
    };
    rays(.06*W,.57,S*.96,.136+.16*morning);
    rays(.06*W-S*.4,.57,S*.18,.108+.1*morning);
    rays(.91*W,-.41,S*.82,.086+.052*late);
    const pool=ctx.createRadialGradient(0,0,0,0,0,halo*1.24);
    pool.addColorStop(0,'#fff9ce38');pool.addColorStop(.65,'#ffdb810f');pool.addColorStop(1,'#ffdf8100');
    ctx.save();ctx.translate(c0.x-.12*halo,c0.y-.16*halo);ctx.scale(1,KY);
    ell(0,0,halo*1.24,halo*1.24,pool);ctx.restore();
    if(V){
      for(const sign of [-1,1]){
        const x=sign<0?W*.07:W*.93,y=Math.max(22,top*.72),r=S*.94;
        const bloom=ctx.createRadialGradient(x,y,0,x,y,r);
        bloom.addColorStop(0,'#ffcf7245');bloom.addColorStop(.46,color+'21');bloom.addColorStop(1,color+'00');
        ell(x,y,r,r,bloom);
      }
    }
    motes(.025*W,0,.95*W,Math.min(H,base),V?32:22);
    ctx.restore();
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
  // Drive the whole presentation from the existing three clacks and coin cue.
  // Only the render pose carries these targets, never a fighter or a snapshot.
  function prizeMotion(){
    if(phase!=='decision'||!dec?.shown||dec.d.rematch||!nEnv())return null;
    const w=dec.d.W;
    if(!w?.happy||w.state!=='stand')return null;
    const t=time-w.happyT, take=kenEnd()-1, start=K0+.5;
    if(t<K0)return null;
    const ramp=(a,b,v=t)=>{const x=clamp((v-a)/(b-a),0,1);return x*x*(3-2*x);};
    const beat=(t-start)*3/(take-start);
    // Lift slowly between cuts, then settle the open hand on each downbeat.
    const pulse=b=>ramp(b-.26,b,beat)*(1-ramp(b+.06,b+.52,beat));
    const cut=pulse(0)+pulse(1)+pulse(2);
    const across=-1+2*ramp(.1,.78,beat)-ramp(1.1,1.78,beat);
    const sink=ramp(K0,start)*(1-ramp(take+.55,kenEnd()));
    const bow=ramp(take+.16,take+.42)*(1-ramp(take+.5,take+.85));
    const receive=ramp(take-.44,take-.04), tuck=ramp(take+.04,take+.41);
    return {cut,across,sink,bow,receive,tuck,held:t>=take,
      offer:ramp(K0,start)*(1-ramp(take+.12,take+.68)),
      visible:ramp(K0+.14,K0+.34), lift:ramp(K0,K0+.31),
      open:ramp(K0,start-.12)*(1-.76*ramp(take-.08,take+.09)),
      nod:(.12*sink+.09*cut+.36*bow)*(reducedEffects()?.55:1)};
  }
  function drawPrize(q,rendered){
    if(!q.visible)return;
    const w=dec.d.W,p=w.pose,u=.2*S;
    const pt=!q.held?q.fan:rendered?p.palms.r:bodyPoint(handPt(w,w===P?E:P,'r'),p);
    ctx.save();ctx.globalAlpha*=q.visible;ctx.translate(pt.x,pt.y);
    ctx.rotate(lerp(q.angle,-w.side*.11,q.tuck));
    ctx.scale(u,u);
    // A single stack stays on the gunbai until the wrist closes on it.
    ctx.lineWidth=.065;ctx.strokeStyle='#53283a';
    for(let i=Math.min(5,nEnv())-1;i>=0;i--){
      ctx.fillStyle=i?'#efcb8a':'#fff9e6';
      ctx.fillRect(-.66,.09*i-.37,1.32,.74);
      ctx.strokeRect(-.66,.09*i-.37,1.32,.74);
    }
    ctx.fillStyle='#b22632';ctx.fillRect(-.66,-.06,1.32,.12);
    ctx.fillRect(-.065,-.37,.13,.74);
    ell(0,0,.145,.145,'#ffca53','#9b4121',.044);
    ctx.restore();
  }
  function gyoji(prize) {
    if (VEN < 0) return; // no referee in the practice ring
    const calling = gySay && time < gySay.until, rk = gyRank(), RC = GYR[rk], robe = rk === 4 ? '#5a2a86' : gyRobe;
    const p = proj(GY.x, GY.y, 0), u = S * 0.2, decided = dec && dec.shown && dec.d.W, side = decided ? (dec.d.W.x < (dec.d.L ? dec.d.L.x : 0) ? -1 : 1) : 1;
    const bob = (calling ? Math.abs(Math.sin(time * 16)) * u * 0.25 : Math.sin(time * 2) * u * 0.05) + Math.abs(Math.sin(time * 15)) * u * 0.45 * GY.mv;
    let tilt = Math.sin(time * 2) * 0.1 - 0.2; if (phase === 'shikiri' || (phase === 'bout' && !P.launched)) tilt = -1.0 + Math.sin(time * 1.5) * 0.04; if (decided) tilt = -1.2;
    if(prize){
      tilt=lerp(tilt,-.15,prize.offer);
      // Leave room between the referee and a heavyweight's knees.
      p.x-=side*S*(prize.lift*(dec.d.W.rad*1.8-.38)+.12*prize.tuck);
      const c=Math.cos(tilt),s=Math.sin(tilt);
      prize.angle=side*tilt;
      prize.fan={x:p.x+side*u*(.7+2.25*c+.35*s),y:p.y-bob+u*(-2+2.25*s-.35*c)};
    }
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
    // Crossed lapels, woven hem and fitted sleeves.
    ctx.save();ctx.translate(p.x,y);ctx.scale(u,u);ctx.lineCap='round';
    for(const s of [-1,1]){
      hallLine(s*.48,-2.53,-s*.13,-1.72,shade(robe,-.3),.21);
      hallLine(s*.42,-2.53,-s*.12,-1.76,'#ffe1a6',.045);
    }
    const hy=(hem-y)/u-.16;
    hallLine(-1.06,hy,1.06,hy,'#f5c276',.064);
    for(let j=-3;j<=3;j++){
      const x=j*.26;
      hallLine(x-.08,hy-.15,x,hy-.25,'#ffe6c288',.04);
      hallLine(x+.08,hy-.15,x,hy-.25,'#ffe6c288',.04);
    }
    for(const s of [-1,1]){
      ell(s*.15,-1.42,.19,.12,RC[0],'#482434',.045);
      hallLine(0,-1.44,s*.14,-1,'#f7cb7e',.044);
    }
    ell(0,-1.43,.09,.09,'#fcda81');
    ctx.restore();
    // head and the lacquered hat with its cord
    ell(p.x, y - u * 3.2, u * 0.78, u * 0.78, '#f3d2ae', OUT); ell(p.x - u * 0.25, y - u * 3.15, 1.6, 2, OUT); ell(p.x + u * 0.25, y - u * 3.15, 1.6, 2, OUT);
    if (calling) ell(p.x, y - u * 2.85, u * 0.2, u * 0.16, '#7a2d2d');
    ctx.fillStyle = '#17171c'; ctx.beginPath(); ctx.moveTo(p.x - u * 0.62, y - u * 3.7); ctx.quadraticCurveTo(p.x - u * 0.7, y - u * 4.9, p.x + u * 0.05, y - u * 5.3); ctx.quadraticCurveTo(p.x + u * 0.55, y - u * 4.6, p.x + u * 0.62, y - u * 3.7); ctx.closePath(); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 1; ctx.stroke();
    ctx.strokeStyle = RC[0]; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.moveTo(p.x - u * 0.66, y - u * 3.65); ctx.bezierCurveTo(p.x-u*.68,y-u*1.98,p.x+u*.68,y-u*1.98,p.x+u*.66,y-u*3.65); ctx.stroke();
    for(const sign of [-1,1]){
      ctx.lineWidth=u*.067; ctx.strokeStyle=OUT;ctx.beginPath();ctx.moveTo(p.x+sign*.41*u,y-3.4*u);ctx.lineTo(p.x+sign*.16*u,y-3.34*u);ctx.stroke();
      ell(p.x+sign*.42*u, y-u*3.02,.125*u,.08*u,'#d67053a0');
      ell(p.x+sign*.67*u, y-u*3.03,.1*u,.17*u,'#e6a879');
    }
    ell(p.x,y-u*3.73,u*.68,u*.11,'#221c28');ell(p.x,y-u*3.9,.085*u,.085*u,'#f9cb78');
    ctx.save();ctx.translate(p.x,y);ctx.scale(u,u);ctx.lineCap='round';
    hallLine(-.37,-4.01,-.14,-4.81,'#ffffff24',.085);
    hallLine(-.45,-4.13,.45,-4.13,'#bca18666',.045);
    for(const s of [-1,1]){
      ell(s*.25,-3.14,.1,.119,'#451f28');
      ell(s*.25-.029,-3.19,.038,.04,'#fffcdb');
    }
    if(calling)ell(0,-2.8,.13,.044,'#ed896c');
    ctx.restore();
    if(!calling) {ctx.fillStyle='#713829';ctx.fillRect(p.x-u*.12,y-u*2.91,u*.24,u*.06);}
    // arm and war fan: raised in profile at the line, swept toward the winner at the end
    ctx.save(); ctx.translate(p.x + side * u * 0.7, y - u * 2.0); ctx.scale(side, 1); ctx.rotate(tilt); ctx.strokeStyle = OUT; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 1.5, 0); ctx.stroke(); ctx.strokeStyle = robe; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(u * 1.5, 0); ctx.stroke();
    ell(.35*u,0,.52*u,.36*u,shade(robe,-.12),OUT,1.4);
    ell(.92*u,0,.225*u,.185*u,'#f5c191',OUT,1.3);
    // Lacquered gunbai, tied silk cord and inlaid sun and moon.
    ctx.save();ctx.scale(u,u);
    hallLine(.96,0,2.28,0,'#341727',.18);
    hallLine(1.05,-.02,2.28,-.02,'#a56837',.064);
    ctx.beginPath();ctx.moveTo(1.37,.02);
    ctx.bezierCurveTo(1.39,-.4,1.89,-.8,2.25,-.59);
    ctx.bezierCurveTo(2.82,-.94,3.3,-.53,3.07,.03);
    ctx.bezierCurveTo(3.3,.53,2.82,.94,2.25,.59);
    ctx.bezierCurveTo(1.89,.8,1.39,.4,1.37,.02);
    ctx.closePath();ctx.fillStyle=rk>=3?'#821e30':'#352230';ctx.fill();
    ctx.lineWidth=.13;ctx.strokeStyle='#361b24';ctx.stroke();
    ctx.lineWidth=.073;ctx.strokeStyle='#f5c568';ctx.stroke();
    ell(2.63,0,.29,.29,'#ffc660');
    ell(1.97,0,.22,.22,'#fff2cd');ell(2.06,-.05,.187,.187,rk>=3?'#821e30':'#352230');
    for(const s of [-1,1])hallLine(1.87,s*.36,2.62,s*.43,'#bf8752',.032);
    const cord=1.16+(reducedEffects()?0:Math.sin(time*5)*.1);
    ctx.beginPath();ctx.moveTo(1.15,0);ctx.quadraticCurveTo(.96,.69,cord,1.03);
    ctx.strokeStyle=RC[0];ctx.lineWidth=.08;ctx.stroke();
    ell(cord,1.04,.1,.1,'#edb966');
    for(let i=-1;i<=1;i++)hallLine(cord,1.08,cord+i*.1,1.42,RC[0],.074);
    ctx.restore();
    ctx.restore();
    if(calling) {
      ctx.save();
      const small=H<360, textSize=small?10:12;
      ctx.font='800 '+textSize+'px system-ui';ctx.textAlign='center';
      const half=ctx.measureText(gySay.t).width*.5+10;
      const bx=clamp(p.x,half+5,W-half-5), by=Math.max(small?56:69,y-u*5.47-20);
      const bubbleH=small?17:21;
      ctx.fillStyle='#fff4de';ctx.strokeStyle='#442939';ctx.lineWidth=1.5;
      rrect(bx-half,by-bubbleH*.5,half*2,bubbleH,bubbleH*.5);ctx.fill();ctx.stroke();
      ctx.beginPath();ctx.moveTo(bx-4,by+bubbleH*.5-1);
      ctx.lineTo(bx,by+bubbleH*.5+4);ctx.lineTo(bx+4,by+bubbleH*.5-1);ctx.fill();
      ctx.fillStyle='#321e2a';ctx.fillText(gySay.t,bx,by+textSize*.33);ctx.restore();
    }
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
  // Link the two poses only while a throw is being completed. Ground contact
  // and release use the same simulation clock as replay, including slow motion.
  function throwCarry(w,o) {
    if(w.state!=='stand'||o?.state!=='fall'||o.fallT>=1.1)return null;
    const name=o.fallTech, hip=name==='koshinage', shoulder=name==='ipponzeoi';
    if(!hip&&!shoulder&&name!=='tsukaminage'&&name!=='yobimodoshi'&&FALLOF[name]!=='flip')return null;
    const turn=hip||shoulder, side=o.finish?.throwK || w.last?.throwK || (o.fallSg<0?'l':'r');
    const u=o.fallT/FLIP_T;
    const smooth=v=>{const x=clamp(v,0,1);return x*x*(3-2*x);};
    const end=shoulder ? .46 : hip ? .40 : .35;
    const hold=1-smooth((u-end)/.25), pull=smooth(u/.29)*(1-smooth((u-end)/(.97-end)));
    const follow=smooth((u-.21)/.53)*(1-smooth((o.fallT-.25)/.85));
    return {side,turn,shoulder,hold,pull,follow};
  }
  function pose(w, o, prize=null) {
    const b = proj(w.x, w.y, 0), br = w.rad * S * 1.16 * (1 + 0.085 * clamp(w.y / 2.275, -1.2, 1.2)), h = w.h, stroke = strokeAt(w, o);
    const carry=throwCarry(w,o);
    const entryAge = g && w.launched ? g.t - w.launchT : -1;
    const entry = entryAge >= 0 && entryAge < .28 && !stroke && (phase === 'bout' || phase === 'replay') ? Math.sin(Math.PI*entryAge/.28) : 0;
    const slip = w.launchStyle === 'henka' ? entry * Math.sign(-Math.sin(w.face)*w.vx + Math.cos(w.face)*w.vy) : 0;
    // The shoulders turn before the belt when parried. The incoming visual
    // load decays independently, so an early recovery cannot snap to neutral.
    const twist = (carry ? (carry.side==='r'?-1:1)*((carry.turn ? .68:.33)*carry.pull+.29*carry.follow) : 0) + (w.rollLoad||0)*.53 + (stroke ? stroke.profile.yaw * stroke.shoulder * (stroke.side === 'r' ? 1 : -1) : slip*.65);
    const fx_ = Math.cos(w.face+twist), fy = Math.sin(w.face+twist), rx = -fy, ry = fx_, hipX = Math.cos(w.face+twist*.32), hipY = Math.sin(w.face+twist*.32);
    const eo = v => 1 - (1 - v) * (1 - v), wE = w.wind ? eo(clamp(w.wind.t / Math.min(w.wind.dur, 0.22), 0, 1)) * (w.wind.dur > 0.2 ? 1 : 0.5) : 0; // anticipation snaps into the coil, then holds
    const breath = Math.sin(time * 2.2 + w.side * 1.7) * (0.011 + 0.02 * (w.tired || 0));
    const jig = (w.sq || 0) + 0.075 * wE + (w.state === 'stand' ? breath : 0), sqx = (1 + 0.14 * (1 - h)) * (1 + jig), sqy = (1 - 0.12 * (1 - h)) * (1 - jig) * (w.shp?.tall || 1), sgF = w.nx >= 0 ? 1 : -1;
    let c_x = b.x + w.lx * S * 1.6 + (w.vrx || 0), c_y = b.y - br * (1.48 + 0.34 * h) + w.ly * S * KY * 1.6 + (w.vry || 0) + Math.sin(time * 3 + w.side) * 1.2;
    if (w.lifted > 0) c_y -= br * 0.55 + Math.sin(time * 14) * br * 0.03;
    const coil=w.strawLoad||0, spring=(w.returnLoad||0)-(o?.returnLoad||0)*.86;
    c_x+=br*hipX*(.28*spring-.13*coil);
    c_y+=br*(.19*coil-.1*spring+hipY*KY*(.28*spring-.13*coil));
    if (w.leg > 0) c_x -= w.legSide * br * 0.3 * w.leg;
    if (w.mode && g && g.t - w.modeT < 0.1) { c_x += w.nx * br * 0.12; c_y += w.ny * br * 0.1; }
    let rot = clamp(w.lx * 1.2, -0.32, 0.32)+hipX*(.13*spring+.055*coil), aK = null, aA = 0;
    const atLine=!w.launched&&(phase==='shikiri'||phase==='bout');
    const settle=atLine?((w.setLeft||0)+(w.setRight||0))*.5:0;
    if(atLine){
      rot+=sgF*(.229+.112*settle);
      c_y+=br*(.09+.206*settle);
      c_x-=sgF*br*(.108-.056*settle);
    }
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
    // Move the pelvis toward the bearing leg while the other foot is
    // in flight. Leave the sole in clay coordinates throughout the step.
    if(w.ft && w.state==='stand' && w.launched && !w.lifted && !w.outT && !w.leg){
      const load=clamp(((w.ft.l.z||0)-(w.ft.r.z||0))/.14,-1,1);
      c_x-=hipY*br*.13*load;
      c_y+=hipX*br*KY*.13*load;
      rot+=.064*hipY*load;
    }
    const transfer=(w.rollLoad||0), plant=(w.plantLoad||0), miss=(w.reachLoad||0);
    c_x += br*(rx*transfer*.18+fx_*miss*.15);
    c_y += br*(Math.abs(transfer)*.14+plant*.055+miss*.14);
    rot += rx*transfer*.17+fx_*miss*.19;
    if (stroke) { rot += Math.cos(w.face) * stroke.profile.pitch * stroke.drive; c_y += br * stroke.profile.sink * stroke.drive; }
    if(carry) {
      const {turn,shoulder,pull,follow}=carry;
      const lean=follow*(turn ? .41:.29)+.064*pull;
      c_y+=br*((shoulder ? .27:turn ? .17:.08)*pull+.19*follow);
      c_x+=br*Math.cos(w.face)*.17*pull;
      rot+=Math.cos(w.face)*lean;
    }
    if (!carry && !stroke && w.anim) { const e = (time - w.anim.t0) / ((w.anim.d || 0.36) * clamp(0.85 + (w.mass - 120) / 260, 0.85, 1.12)); if (e >= 1) w.anim = null; else { const io = v => v * v * (3 - 2 * v), a = w.anim.hold ? (e < 0.25 ? eo(e / 0.25) : 1 - (e - 0.25) / 0.75 * 0.45) : (e < 0.24 ? eo(e / 0.24) : 1 - io((e - 0.24) / 0.76)) * (1 + 0.12 * Math.sin(e * 9) * (1 - e)), k = w.anim.k; aK = k; aA = a;
        rot += k === 'throw' ? a * 0.5 * w.anim.s : k === 'pull' ? -a * 0.32 * w.anim.s : k === 'sori' ? -a * 0.85 * w.anim.s : k === 'crush' ? a * 0.6 * w.anim.s : k === 'kick' ? -a * 0.18 * w.anim.s : a * 0.16 * w.anim.s;
        if (k === 'sori') c_y += a * br * 0.25; if (k === 'crush') { c_x += w.anim.s * a * br * 0.45; c_y += a * br * 0.25; } } }
    if (w.outT && w.state === 'stand') { const e = Math.min(1, (time - w.outT) / 0.8), sg3 = w.nx >= 0 ? 1 : -1, big = w.outBig ? 2.6 : 1; rot -= 0.35 * Math.sin(Math.PI * Math.min(1, e * 1.4)) * sg3 * (w.outBig ? 1.5 : 1); c_y -= Math.abs(Math.sin(e * Math.PI * (w.outBig ? 1 : 2))) * br * 0.18 * big * (1 - e * 0.5); c_y += e * br * 0.25; if (e >= 1 && time - w.outT > 1.6) rot += 0.35 * sg3; }
    if (phase === 'decision' && dec && dec.shown && dec.t > 1.9 && w === dec.d.L && w.state === 'stand') { const e = clamp((dec.t - 1.9) / 0.4, 0, 1) * clamp((3.3 - dec.t) / 0.3, 0, 1); rot += 0.42 * e * sgF; c_y += br * 0.12 * e; }
    if(prize){
      // Lower the hips over planted feet and hinge the trunk above the belt.
      c_y+=br*(.52*prize.sink+.04*prize.cut+.09*prize.bow);
      rot+=fx_*prize.nod;
      c_x-=fx_*br*(.11*prize.sink+.65*prize.nod);
    }else if (w.happy && time - (w.happyT || 0) > K0) { const ht = time - w.happyT; if (ht < kenEnd()) c_y += br * 0.34 * Math.min(1, (ht - K0) * 3.5) * Math.min(1, (kenEnd() - ht) * 3.5); }
    if (w.bowK) { const sgb = Math.cos(w.face) >= 0 ? 1 : -1; rot += 0.5 * w.bowK * sgb; c_y += br * 0.1 * w.bowK; }
    const p = { b, br, fx: fx_, fy, rx, ry, sqx, sqy, cx: c_x, cy: c_y, hr: br * RIKISHI_HEAD, settle, rot, aK, aA, sgF, stroke, hipX, hipY, carry, prize };
    // Set the chin into the shoulders as the knees flex. A small forward
    // reach leads the charge without moving either wrestler's contact hull.
    const tuck=clamp((.57-h)*1.6,0,1);
    p.hx=c_x+fx_*br*(.14+.075*tuck)+(w.vhx||0)+clamp(w.lagx||0,-br*.16,br*.16);
    p.hy=c_y-br*(1.09-.052*tuck)*sqy+fy*br*.08+(w.vhy||0)+clamp(w.lagy||0,-br*.09,br*.11);
    p.sh = k => { const s = k === 'r' ? 1 : -1; return { x: c_x + rx * s * br * 0.8 * sqx + fx_ * br * -.08, y: c_y - br * 0.51 + ry * s * br * 0.8 * KY * 0.55 + fy * br * 0.12 * KY }; };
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
    const live=g&&w.state==='stand'&&w.launched&&(phase==='bout'||phase==='replay');
    const turned=live&&w.kz&&(w.kz.src==='pin'||w.kz.src==='wheel');
    const lateral=rx*w.vx+ry*w.vy;
    const pulse=turned?Math.sin(Math.PI*clamp((g.t-w.kz.t)/.37,0,1)):0;
    const decay=1-Math.exp(-dt*22);
    w.rollLoad=lerp(w.rollLoad||0,pulse*(Math.sign(lateral)||w.armSide||1),decay);
    w.reachLoad=lerp(w.reachLoad||0,live&&g.t-w.whiffT<.15&&g.t>=w.whiffT?1:0,decay);
    w.plantLoad=(w.plantLoad||0)*Math.exp(-dt*18);
    w.strawLoad=lerp(w.strawLoad||0,live&&w.plantReady?1:0,decay);
    w.returnLoad=lerp(w.returnLoad||0,live&&w.kz?.src==='reversal'?
      -Math.sin(Math.PI*clamp((g.t-w.kz.t)/.34,0,1)):0,decay);
    const free = w.state !== 'stand' || w.lifted > 0 || w.leg > 0 || phase === 'walk' || phase === 'reset';
    for (const k of ['l', 'r']) {
      const s = k === 'r' ? 1 : -1, f = w.ft[k], ot = w.ft[OTH[k]], spread = s * w.rad * (.46 + .12 * (1 - w.h)), ix = w.x + fx_ * spread + rx * s * st + w.vx * 0.09, iy = w.y + fy * spread + ry * s * st + w.vy * 0.09;
      if (f.x == null || free) { if (phase === 'walk' || phase === 'reset') { const ph = time * 9 + (s > 0 ? 0 : Math.PI); f.x = ix + fx_ * Math.sin(ph) * 0.1; f.y = iy + fy * Math.sin(ph) * 0.1; f.z = Math.max(0, Math.cos(ph)) * 0.06; } else { f.x = ix; f.y = iy; f.z = 0; } f.t = -1; continue; }
      const err = hyp(ix - f.x, iy - f.y);
      if (f.t >= 0) { const dur = clamp(0.16 - sp * 0.03, 0.07, 0.16); f.t += dt / dur; const e = Math.min(1, f.t), q = e * e * (3 - 2 * e); f.x = lerp(f.sx, ix, q); f.y = lerp(f.sy, iy, q); f.z = Math.sin(Math.PI * e) * (0.07 + Math.min(0.08, sp * 0.04)); if (e >= 1) { f.t = -1; f.z = 0; if(live)footmark(w,k,f); if (sp > 1.3) { puff(f.x, f.y, 2); w.plantLoad=clamp(sp*.33,0,1); } } }
      else if (err > .15 && (ot.t < 0 || err > .5)) {
        // A recovering foot can leave the clay before the other lands.
        // Preserve its takeoff point even during a long emergency step.
        f.t = 0; f.sx = f.x; f.sy = f.y;
      }
    }
    { const d2 = Math.min(dt, 0.03), tx = -w.vx * S * 0.03, ty = Math.abs(w.sqv || 0) * 0.6; w.lagvx = (w.lagvx || 0) + (-150 * ((w.lagx || 0) - tx) - 10 * (w.lagvx || 0)) * d2; w.lagx = (w.lagx || 0) + w.lagvx * d2; w.lagvy = (w.lagvy || 0) + (-150 * ((w.lagy || 0) - ty) - 11 * (w.lagvy || 0)) * d2; w.lagy = (w.lagy || 0) + w.lagvy * d2; }
    // belly and body spring after a hit
    w.sqv = (w.sqv || 0) + (-220 * (w.sq || 0) - 13 * (w.sqv || 0)) * Math.min(dt, 0.03); w.sq = clamp((w.sq || 0) + w.sqv * Math.min(dt, 0.03), -0.22, 0.22);
  }
  function footPt(w, o, k, world=false) {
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
    if(world)return f;
    const pt = proj(f.x, f.y, f.z);
    return w.state === 'stand' && !w.outT ? bodyPoint(pt, w.pose, true) : pt;
  }
  const lp = (a, b, t) => ({ x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t) });
  // an arm is only so long: whatever a hand is aiming at, it never reaches further than this from its shoulder
  function handPt(w, o, k) { const r = handPt0(w, o, k); if (!r) return r; const sh = w.pose.sh(k), dx = r.x - sh.x, dy = r.y - sh.y, d = Math.hypot(dx, dy), mx = w.pose.br * 2.4; return d > mx ? Object.assign({}, r, { x: sh.x + dx / d * mx, y: sh.y + dy / d * mx }) : r; }
  function handGuard(p,k,sh=p.sh(k)) {
    const s=k==='r'?1:-1, br=p.br;
    return { x: sh.x + p.fx * br * (.78+.09*s) + p.rx * s * br * .22,
      y: sh.y + br * (.50+.07*s+.05*Math.sin(time*3+s)) + p.fy * br * .5 * KY };
  }
  function handPress(w,k) {
    const stroke=w.pose.stroke, target=stroke?.profile.target;
    if(target!=='both' && !(target==='chest' && stroke.side===k))return false;
    const hd=hand(w,k);
    return !hd.g && !hd.reach && !hd.mk && !w.ott?.[k] && w.pin!==k;
  }
  function handPt0(w, o, k) {
    const p = w.pose, q = o.pose, hd = hand(w, k), s = k === 'r' ? 1 : -1, sh = p.sh(k), ok = OTH[k], br = p.br, fw = p.sgF;
    const idle = handGuard(p,k,sh);
    const flail = (sp2, amp) => ({ x: sh.x + s * br * 0.6 * Math.cos(time * sp2 + s * 2), y: sh.y - br * amp + Math.sin(time * sp2 + s) * br * 0.35 });
    if (w.state === 'fall') { const fk = w.fallKind, t = Math.min(1, w.fallT / 0.32); if (fk === 'face' || fk === 'knee') return { x: sh.x + (w.faceSg || 1) * br * 0.9, y: sh.y + br * 0.3 * t }; if (t >= 1) return { x: sh.x + s * br * 0.7, y: sh.y - br * 0.2 }; return flail(14, 0.4); }
    if (w.outT) return time - w.outT > 1.6 ? { x: sh.x + fw * br * 0.2, y: sh.y + br * 0.85 } : flail(16, 0.7);
    if(p.prize){
      const a=p.prize, dir=w.side;
      const rest={x:sh.x+s*br*.55*(p.fy>-.2?1:.4)+fw*br*.1,y:sh.y+br*.62};
      if(k==='l')return lp(rest,{x:p.cx+dir*.5*br,y:p.cy+br*(.65-.31*p.ry)},a.sink);
      const cut={x:p.cx+dir*br*(1.12+.16*a.cut+.15*a.across),
        y:sh.y+br*(-.34+.8*a.cut+.18*a.across*p.ry)};
      const carry={x:p.cx+dir*br*1.12,y:sh.y+br*.52};
      const reach=lp(lp(rest,cut,a.lift),bodyPoint(a.fan,p,true),a.receive);
      return lp(reach,carry,a.tuck);
    }
    if(w.happy&&!nEnv()&&k==='r'){
      const t=time-w.happyT-K0;
      if(t>0&&t<kenEnd()-K0){
        if(t<.5)return {x:sh.x+fw*br*.5,y:sh.y+br*.5};
        const beat=Math.min(.999,(t-.5)/.5)*1.02;
        return {x:sh.x+br*(fw*.75+(beat<1?-.35:.35)),y:sh.y+br*(.05+.4*Math.abs(Math.sin(beat*Math.PI)))};
      }
    }
    if (w.happy) { if (time - (w.happyT || 0) > 1.3) return { x: sh.x + s * br * 0.55 * (p.fy > -0.2 ? 1 : 0.4) + fw * br * 0.1, y: sh.y + br * 0.62 }; return { x: sh.x + s * br * 0.5, y: sh.y + br * 0.55 }; }
    if (w.leg > 0) return p.hip(k);                                                                           // hands on knees for the stomp
    if (w.saltT > 0 && k === 'r') { const e = Math.sin(Math.PI * (1 - w.saltT / 0.4)); return { x: idle.x + fw * br * 0.9 * e, y: idle.y - br * 1.5 * e }; }
    if (phase === 'ritual' || phase === 'walk') { if (w.armT > 0) { const e = Math.sin(Math.PI * (1 - w.armT / 0.18)); return lp(idle, { x: p.cx + p.fx * br * 0.6, y: p.cy - br * 0.2 }, e); } return idle; }
    if (!w.launched) {
      const plant=w[k==='l'?'setLeft':'setRight']||0;
      // Set each fist just behind its own painted line. The far hand leads,
      // so that the two contacts remain legible from the broadcast angle.
      const front=s*p.ry;
      const reach=clamp((START_X-.35)*S/br-.24,1,1.48);
      const dist=lerp(.86,reach,plant)-front*(.09+.06*plant);
      return bodyPoint({x:p.b.x+fw*br*dist,y:p.b.y+br*(front*.268-.71+.527*plant)},p,true);
    }
    // follow-through once he is going down: each kind of finish holds its own pose
    if (p.carry && q.fall) {
      const {side,hold,follow}=p.carry, working=k===side;
      const sweep={x:sh.x+fw*br*(working?1.1:.56),y:sh.y+br*(working ? .99:.66)};
      const release=lp(idle,sweep,follow);
      if(hold<=0)return release;
      const target=working?q.fall.grip:q.fall.guide;
      return lp(release,bodyPoint(target,p,true),hold);
    }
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
    if (w.pin===k&&g.t<w.pinUntil&&w.ott[k]) {
      const e=clamp(1-(w.pinUntil-g.t)/TUNE.pinWin,0,1);
      const cue=lp(idle,contact(q.sh(ok)),.76*(1-(1-e)**4));
      return {x:cue.x+s*p.rx*br*.38*e, y:cue.y+br*(e*.44-.28*Math.sin(Math.PI*e))};
    }
    if(w.reachLoad>.01&&!w.wind&&!p.stroke){
      return lp(idle,{x:sh.x+p.fx*br*1.32,y:sh.y+br*(.12+p.fy*.73)},w.reachLoad);
    }
    if (!w.wind && !p.stroke && !hd.reach && (w.edgeBrace || w.plantReady || o.returnLoad>.05)) {
      const spring=o.returnLoad||0;
      const brace=contact({x:q.chest.x-q.rx*s*q.br*.47,y:q.chest.y+q.br*(.16+.1*s)});
      return lp(idle,brace,(.67+.27*spring)*clamp((1.6-hyp(w.x-o.x,w.y-o.y))/.42,0,1));
    }
    if ((w.teeter || 0) > 0.35 && !(w.armT > 0)) { const a = time * 15 * s + s; return { x: sh.x + Math.cos(a) * br * 0.75, y: sh.y - br * 0.35 + Math.sin(a) * br * 0.65 }; } // windmilling for balance
    if (hd.mk > 0) {
      const e = clamp(1-hd.mk/.45,0,1), arc = Math.sin(Math.PI*e);
      const wrist = lp(contact(q.belt(ok,'out')), contact(q.belt(ok,'in')), e*e*(3-2*e));
      return { x:wrist.x-p.fx*br*.42*arc, y:wrist.y+br*.33*arc };
    }
    if (hd.reach > 0) return lp(idle, contact(q.belt(ok, 'in')), Math.min(1, hd.reach / 0.34));
    if (w.ott && w.ott[k]) return lp(idle,contact({x:q.sh(ok).x,y:q.sh(ok).y+br*.35}),.82);                 // clamping his arm
    if(handPress(w,k)){
      // Project the two sides of the opponent's chest before undoing our lean.
      const span=-s*.46*q.br*q.sqx;
      const aim=contact({x:q.chest.x+q.rx*span,y:q.chest.y+q.ry*span*KY});
      // Match the driven shoulder and depth used by drawArms / joint3.
      const {drive,shoulder}=p.stroke;
      const origin={x:sh.x+br*p.fx*.18*drive,y:sh.y+br*(.1*p.fy-.02)*drive};
      const reach=br*Math.sqrt((1.39+.085*drive)**2-(p.fy*.65-.22)**2);
      const d=hyp(aim.x-origin.x,aim.y-origin.y);
      return lp(idle,d>reach?lp(origin,aim,reach/d):aim,shoulder);
    }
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
      if (!p.carry && o && o !== w && o.state === 'fall') { const m = finFollow(finProfile(o.fallKind, o.fallTech), o.fallT), to = o.pose.b.x >= p.b.x ? 1 : -1; rot += m.ang * to; mx = m.step * to * p.br; my = m.dip * p.br; }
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
  // Solve a two-link chain in a camera basis (screen x, screen y, distance toward the viewer).
  // Keep the planted ankle / grip point exact. A pole steers each knee forward and elbow out.
  function joint3(a, b, z, px, py, pz, length) {
    const dx=b.x-a.x, dy=b.y-a.y, d2=dx*dx+dy*dy+z*z, dot=(dx*px+dy*py+z*pz)/Math.max(.001,d2);
    px-=dot*dx; py-=dot*dy; pz-=dot*z;
    const bend=Math.sqrt(Math.max(0,length*length-d2))*.5 / Math.max(.23,Math.hypot(px,py,pz));
    return {x:(a.x+b.x)*.5+px*bend,y:(a.y+b.y)*.5+py*bend,z:z*.5+pz*bend};
  }
  // Tangent silhouette of two different radii. End-on views resolve to the nearer round joint.
  function segment(a,b,r,t,col,edge) {
    const x=b.x-a.x,y=b.y-a.y,d=hyp(x,y);
    if (d<=Math.abs(r-t)+.01) { const q=r>t?a:b; orb(q.x,q.y,Math.max(r,t),col,edge||col,edge?1.8:0); return; }
    const angle=Math.atan2(y,x), start=Math.acos(clamp((r-t)/d,-1,1));
    ctx.beginPath(); ctx.arc(a.x,a.y,r,angle+start,angle+TAU-start); ctx.arc(b.x,b.y,t,angle-start,angle+start);ctx.closePath();
    if(edge){ctx.lineWidth=3.8;ctx.strokeStyle=edge;ctx.stroke();return;}
    ctx.fillStyle=col;ctx.fill();
    const s=(x*.8-y*.6>0?1:-1)*r/d, ramp=ctx.createLinearGradient(a.x+s*y,a.y-s*x,a.x-s*y,a.y+s*x);
    ramp.addColorStop(0,'#fff3cdaf');ramp.addColorStop(.27,'#fff4d841');ramp.addColorStop(.51,'#ffc58900');ramp.addColorStop(.9,'#762c235c');ramp.addColorStop(1,'#fab67866');
    ctx.fillStyle=ramp;ctx.fill();
  }
  // Draw each muscle group in its own joint frame. Two outlines first, then
  // the nearer volume covers the crease at the elbow or knee as it flexes.
  function muscle(a,b,r,t,skin,edge,lower,leg) {
    const dx=b.x-a.x,dy=b.y-a.y,d=hyp(dx,dy),len=d/r,tip=t/r;
    ctx.save();ctx.translate(a.x,a.y);ctx.rotate(Math.atan2(dy,dx));ctx.scale(r,r);
    const bulge=clamp(len*.6,0,1),peak=lower?(leg?1.37:1.23):1.14;
    // The long side sweeps past the joint. The shorter side pinches in at
    // the tendon. Reduce the bulge on a limb viewed almost end-on.
    ctx.beginPath();ctx.moveTo(0,-1);
    ctx.bezierCurveTo(len*.36,-1-.16*bulge,len*.58,-tip-.08*bulge,len,-tip);
    ctx.arc(len,0,tip,-Math.PI/2,Math.PI/2);
    ctx.bezierCurveTo(len*.74,tip-.08*bulge,len*.49,1+(peak-1)*bulge,0,1);
    ctx.bezierCurveTo(-1.33,1,-1.33,-1,0,-1);
    ctx.closePath();
    if(edge){
      ctx.lineWidth=clamp(3.65/r,.155,.39);ctx.strokeStyle=edge;ctx.stroke();ctx.restore();return;
    }
    ctx.fillStyle=skin;ctx.fill();ctx.clip();
    // Keep the light on the same side of the ring as the bone turns.
    const c=dx/(d||1),s=dy/(d||1),lit=clamp(.83*c-.56*s,-1,1);
    const light=ctx.createLinearGradient(0,-1,0,1);
    for(const [i,p] of [[0,0],[.1,.18],[.36,.4],[.58,.65],[.85,.94],[1,1]]) {
      const h=(p-.5)*lit+.5;
      light.addColorStop(i,h<.4?'rgba(255,245,210,'+(.4-h)*1.38+')':'rgba(104,33,36,'+(h-.4)*.83+')');
    }
    ctx.fillStyle=light;ctx.fillRect(-1.1,-1.35,len+2.2,2.7);
    const cap=ctx.createRadialGradient(-.31*(c+s),-.38*lit,.02,.04,0,1.03);
    cap.addColorStop(0,'#fff1d161');cap.addColorStop(.54,'#ffdfad1e');cap.addColorStop(.86,'#9a38290c');cap.addColorStop(1,'#77263300');
    ctx.fillStyle=cap;ctx.fillRect(-1.1,-1.25,2.3,2.5);
    // Shape the deltoid, kneecap or calf with two broad tonal planes.
    ctx.lineCap='round';
    if(len>.7){
      const k=Math.min(len,lower?1.6:1.21);
      ctx.beginPath();ctx.moveTo(-.66,.72);
      ctx.bezierCurveTo(.06,.84,k*.56,.61,k*.79,.08);
      ctx.quadraticCurveTo(k*.76,.5,k*.39,.68);
      ctx.lineTo(len,tip*.78);ctx.lineTo(len+tip,tip*1.2);ctx.lineTo(-1,1.26);
      ctx.closePath();ctx.fillStyle=lower?'#65203d14':'#88342922';ctx.fill();
      faceCurve(-.37,.74,k*.21,.92,k*.62,.4,'#823d3638',.051);
      if(!lower||leg)faceCurve(-.68,-.38,-.4,-.83,.11,-.77,'#fffbd645',.081);
      if(leg&&lower)faceCurve(.16,-.56,len*.57,-.54,len*.79,-tip*.54,'#ffeed744',.085);
    }
    ctx.restore();
  }
  function limb(a,j,b,depth,r,col,grip,leg,w) {
    // The inside of a loaded elbow or knee thickens as the two bones close.
    const ux=j.x-a.x,uy=j.y-a.y,vx=b.x-j.x,vy=b.y-j.y;
    const bend=clamp(.5-.5*(ux*vx+uy*vy)/Math.max(.01,hyp(ux,uy)*hyp(vx,vy)),0,1);
    // A deep squat compresses the upper thigh. Keep the ankle and wrist
    // sizes independent of that compression and of the wrestler's build.
    const fullness=clamp(((w.wide||1)-.9)/.24,0,1);
    const rj=r*((leg ? .815+.038*fullness:.76)+.081*bend),rb=r*(leg ? .45:.555);
    r*=leg ? 1.109+.091*fullness+.094*bend : 1.056+.036*fullness+.06*bend;
    const upper=edge=>muscle(a,j,r,rj,col,edge,false,leg);
    const lower=edge=>muscle(j,b,rj,rb,col,edge,true,leg);
    upper(grip||OUT);lower(grip||OUT);
    if(depth<0){lower();upper();}else{upper();lower();}
    const dx=b.x-j.x,dy=b.y-j.y,d=hyp(dx,dy);
    if(leg&&d>r*.38){
      ctx.save();ctx.translate(j.x,j.y);ctx.scale(rj,rj);
      ell(0,.13,.66,.45,'#be59401b');
      faceCurve(-.46,.37,-.16,.68,.36,.45,'#74213444',.073);
      faceCurve(-.32,-.35,.035,-.46,.3,-.32,'#ffeedb51',.079);
      ctx.restore();
    }
    if(d>r*.9&&bend>.23){
      ctx.save();ctx.translate(j.x,j.y);ctx.rotate(Math.atan2(dy,dx));
      const sign=ux*vy-uy*vx>0?1:-1;
      ctx.scale(rj,sign*rj);
      faceCurve(.04,.86,.24,.74,.31,.43,'#732a2554',.088*bend);
      faceCurve(-.08,-.66,.2,-.84,.48,-.69,'#fff0ce80',.115*bend);
      ctx.restore();
    }
    if(leg||d<r*.6||w.wraps===0)return;
    ctx.save();ctx.translate(j.x,j.y);ctx.rotate(Math.atan2(dy,dx));
    const cloth=w.wraps===3?w.color:w.wraps===2?'#25344a':'#fff5d9';
    ctx.lineCap='butt';const tape=ctx.createLinearGradient(0,-rj,0,rj);
    tape.addColorStop(0,'#3b233344');tape.addColorStop(.29,'#fffde982');tape.addColorStop(.64,'#fff0dd07');tape.addColorStop(1,'#3b1e39a3');
    const tapeArc=x=>{
      const t=lerp(rj,rb,x/d)*1.043;
      ctx.beginPath();ctx.moveTo(x-.075*t,-t);
      ctx.quadraticCurveTo(x-clamp(depth*.15,-t*.36,t*.36),0,x+.095*t,t);
    };
    const wide=Math.min(.115*d,.32*rj);
    for(let n=-1;n<=1;n++){
      const x=d*.646+n*wide;
      tapeArc(x);ctx.lineWidth=wide+1.5;ctx.strokeStyle='#452337c0';ctx.stroke();
      ctx.lineWidth=wide+.22;ctx.strokeStyle=cloth;ctx.stroke();
      ctx.strokeStyle=tape;ctx.stroke();
      tapeArc(x-wide*.32);ctx.lineWidth=.7;ctx.strokeStyle='#fff5d599';ctx.stroke();
    }
    ctx.restore();
  }
  function palm(h,r,dir,col,edge,extend,roll=0) {
    // Unfurl the fingers during the reach, then close them on recovery.
    const open=clamp(+extend||0,0,1);
    ctx.save();ctx.translate(h.x,h.y);ctx.scale(dir<0?-r:r,r*1.02);
    ctx.rotate(-.16+.36*open+roll);ctx.lineJoin=ctx.lineCap='round';
    const digit=(x,y,u,v,rot,ink)=>{
      ctx.save();ctx.translate(x,y);ctx.rotate(rot);
      ell(0,0,u,v,col,ink||OUT,.103);
      const warm=ctx.createLinearGradient(0,-v,0,v);
      warm.addColorStop(0,'#fff3c37b');warm.addColorStop(.36,'#fff0cd08');warm.addColorStop(1,'#82342c7b');
      ctx.fillStyle=warm;ctx.fill();
      ell(-u*.18,-v*.32,u*.56,v*.32,'#fff2d764');ctx.restore();
    };
    if(open>.04) {
      for(let i=0;i<4;i++){
        const spread=(i-1.5)*(.28+.127*open), reach=[.76,.91,.83,.61][i];
        digit(spread,-.42-reach*open*.68,.243,.26+reach*open*.66,(i-1.5)*.123*open);
      }
    }
    ctx.beginPath();ctx.moveTo(-.78,.49);ctx.bezierCurveTo(-.99,.13,-.84,-.62,-.64,-.76);
    ctx.bezierCurveTo(-.26,-.99,.64,-.94,.87,-.61);
    ctx.bezierCurveTo(1.16,-.29,.99,.63,.65,.83);
    ctx.bezierCurveTo(.26,1.08,-.56,1,-.78,.49);
    ctx.fillStyle=col;ctx.fill();ctx.lineWidth=edge?.21:.14;ctx.strokeStyle=edge||OUT;ctx.stroke();
    const soft=ctx.createLinearGradient(0,-.76,0,1);soft.addColorStop(0,'#fff4c978');soft.addColorStop(.52,'#ffce8200');soft.addColorStop(1,'#7c241866');
    ctx.fillStyle=soft;ctx.fill();
    if(open<.73){
      ctx.save();ctx.globalAlpha*=1-clamp(open/.73,0,1);
      for(let i=0;i<4;i++)digit(.51+.102*Math.sin(i)-i*.104*open,.64-i*.357-open,.374+.046*Math.sin(i),.214,-.19-.89*open,'#6b2b258f');
      faceCurve(-.56,.04,-.34,.68,.16,.55,'#73261869',.076);
      faceCurve(-.68,.04,-.52,-.38,-.3,-.4,'#fff4d590',.104);
      ctx.restore();
    }
    ctx.save();ctx.globalAlpha*=open;
    faceCurve(-.45,-.31,.05,-.25,.21,.48,'#67221a72',.09);
    faceCurve(-.37,.31,-.23,.53,.03,.61,'#fff2c279',.072);
    ctx.restore();
    digit(.21-open*1.04,-.59+open*.51,.62-.28*open,.31+.38*open,.2-.84*open,'#693120ac');
    ctx.restore();
  }
  function sole(x,y,br,fx,fy,col,lift,air=false) {
    ctx.save();ctx.translate(x,y);
    const front=Math.abs(fy)/Math.max(.01,hyp(fx,fy));
    // A planted heel flows directly from the calf. For an airborne foot show
    // the arch and separate ball and heel instead of a flat contact shadow.
    const turn=Math.atan2(fy*KY,Math.abs(fx));
    ctx.scale(fx<0?-br:br,br);
    if(!lift)ell(.123,.129,.421,.128,'#35172e4f');
    ctx.rotate(air?turn:turn*.52);
    ctx.scale(air?1:1-.135*front,air?1.04:.92+front*.11);
    ctx.beginPath();ctx.moveTo(-.205,-.078);
    ctx.bezierCurveTo(-.24,-.006,-.25,.132,-.145,.164);
    ctx.bezierCurveTo(-.035,.207,.079,.13,.19,.183);
    ctx.bezierCurveTo(.31,.215,.48,.208,.53,.079);
    ctx.quadraticCurveTo(.587,-.129,.349,-.128);
    ctx.quadraticCurveTo(.235,-.136,.174,-.153);
    if(air)ctx.quadraticCurveTo(-.17,-.285,-.205,-.078);
    ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=.044;ctx.strokeStyle=OUT;ctx.stroke();
    ctx.closePath();ctx.fillStyle=col;ctx.fill();
    const light=ctx.createLinearGradient(0,-.22,0,.2);
    light.addColorStop(0,'#ffeabe00');light.addColorStop(.36,'#fff3c179');light.addColorStop(.76,'#aa54272a');light.addColorStop(.93,'#611c266a');light.addColorStop(1,'#ffdf9489');
    ctx.fillStyle=light;ctx.fill();
    if(air){
      ell(-.078,.023,.119,.124,'#bb552c44');
      ell(.303,-.01,.12,.142,'#c55d3d56');
      faceCurve(.104,-.11,.22,.01,.125,.133,'#6d29185a',.022);
    }else{
      faceCurve(-.127,-.038,-.083,.042,.004,.006,'#73312580',.023);
      faceCurve(.068,-.107,.169,-.042,.299,-.047,'#ffefbcab',.027);
    }
    for(let i=4;i>=0;i--){
      const q=.475-.0072*i*i,v=-.09+i*.065,t=.077-.007*i;
      ell(q,v,1.28*t,t,col,'#642026a3',.018);
      ell(q+.014,v-.014,t*.68,t*.45,'#fff0ce99');
      faceCurve(q-t*.92,v+.013,q,v+t*1.37,q+t*.98,v+t*.41,'#78272357',.014);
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
  // Facial features are placed on a curved head in its own camera frame.
  // The local scale is one head radius. All strokes and details rotate on falls.
  function faceOval(x,y,a,b,col,edge,width=.035,tilt=0) {
    ctx.beginPath();ctx.ellipse(x,y,a,b,tilt,0,TAU);
    if(col){ctx.fillStyle=col;ctx.fill();}
    if(edge){ctx.strokeStyle=edge;ctx.lineWidth=width;ctx.stroke();}
  }
  function faceCurve(x,y,m,n,a,b,col,width) {
    ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(m,n,a,b);
    ctx.lineWidth=width;ctx.strokeStyle=col;ctx.stroke();
  }
  function lacquer(x,y,r,tone) {
    const g=ctx.createRadialGradient(x-.28*r,y-.43*r,.05*r,x,y,r);
    const [,shine,crown,base,rim,bounce]=hairTones[tone||0];
    g.addColorStop(0,shine);g.addColorStop(.31,crown);
    g.addColorStop(.72,base);g.addColorStop(.94,rim);g.addColorStop(1,bounce);
    return g;
  }
  function headKnot(hair,tr,tx,ty,side,front,behind,tone) {
    const ink='#201625', gold='#f4bb57', E=faceOval,Q=faceCurve;
    ctx.save();ctx.translate(tx,ty);ctx.rotate(-side*.083);
    const fan=hair===1, high=hair===2;
    if(!behind)E(0,.09,.39,.12,'#140c2280');
    E(0,0,.2,.22,lacquer(0,0,.23,tone),ink,.043);
    Q(-.16,-.075,-.02,-.018,.17,-.075,gold,.073);
    Q(-.15,-.094,-.035,-.055,.06,-.082,'#fff8be',.025);
    if (fan) {
      ctx.save();ctx.translate(.09*side,-.06);ctx.scale(.62+.38*Math.abs(front),1);
      ctx.beginPath();ctx.moveTo(-.13,.02);
      ctx.bezierCurveTo(-.38,-.06,-.59,-.16,-.51,-.32);
      ctx.bezierCurveTo(-.36,-.54,.32,-.54,.51,-.32);
      ctx.bezierCurveTo(.61,-.16,.41,-.06,.13,.02);ctx.closePath();
      ctx.fillStyle=lacquer(0,-.19,.47,tone);ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.052;ctx.stroke();
      for(let i=-3;i<=3;i++)Q(i*.038,-.03,i*.153,-.28,i*.123,-.436+i*i*.012,tone?'#ffedbc65':'#9c9bca77',.029);
      Q(-.41,-.275,-.28,-.39,.09,-.35,'#e2dbff87',.044);
      ctx.restore();
    }else if (high) {
      ctx.save();ctx.rotate(.25*side);ctx.translate(.11*side,-.31);
      E(0,0,.325,.286,lacquer(0,0,.31,tone),ink,.048);
      Q(-.29,.02,-.1,-.23,.23,-.13,tone?'#fff5c985':'#9387bb9e',.036);
      Q(-.27,.11,-.03,-.12,.3,-.04,'#100f1bc9',.037);
      Q(-.23,.19,.14,.03,.29,.08,tone?'#ffa57080':'#70669193',.027);
      E(-.12,-.15,.1,.031,'#fffbfd88',null,0,-.4);ctx.restore();
    }else{
      // A curved loop folded toward the forehead, secured by a pale cord.
      ctx.save();ctx.scale(side<0?-1:1,1);
      const reach=Math.abs(side);
      ctx.translate(.18*reach,-.16);ctx.rotate(-.12*reach);
      ctx.scale(.92+.27*reach,1);
      ctx.beginPath();ctx.moveTo(-.26,.114);
      ctx.bezierCurveTo(-.47,.064,-.369,-.184,-.14,-.176);
      ctx.bezierCurveTo(.075,-.169,.365,-.209,.403,.03);
      ctx.quadraticCurveTo(.393,.142,.266,.12);
      ctx.quadraticCurveTo(.033,.045,-.26,.114);
      ctx.fillStyle=lacquer(-.026,-.02,.35,tone);ctx.fill();
      ctx.strokeStyle=ink;ctx.lineWidth=.048;ctx.stroke();
      Q(-.294,-.039,-.202,-.167,.209,-.101,'#bbb6da9e',.038);
      Q(.114,-.151,.246,-.11,.225,.068,'#17112099',.028);
      Q(-.285,.035,-.121,-.048,.185,.012,'#9082bd70',.029);
      ctx.restore();
    }
    // The binding sits over the base of the fan, visible even under a charm.
    Q(-.148,-.025,.015,.024,.147,-.025,ink,.109);
    Q(-.148,-.025,.015,.024,.147,-.025,gold,.073);
    Q(-.109,-.036,-.05,-.016,.019,-.018,'#fff8cd',.028);
    const base=fan?-.44:high?-.55:-.32;
    ctx.translate(side*(fan?.16:high?.12:.28),base);
    if(['mikan','yuzu','peach'].includes(tr)){
      const fruit=ctx.createRadialGradient(-.08,-.23,.015,0,-.13,.29);
      fruit.addColorStop(0,'#fff6ac');fruit.addColorStop(.32,tr==='peach'?'#fda3c0':tr==='yuzu'?'#ffef34':'#ffac20');
      fruit.addColorStop(1,tr==='peach'?'#ca416f':tr==='yuzu'?'#c88415':'#d1430f');
      E(0,-.13,.254,.221,fruit,ink,.047);
      E(-.108,-.21,.051,.027,'#fff5d6',null,0,-.49);
      E(.095,-.33,.156,.077,'#5cbd70',ink,.033,-.45);
      Q(.018,-.3,.084,-.36,.145,-.345,'#d3f99b',.018);
    }else if(tr==='dango'){
      Q(-.421,-.085,0,-.085,.421,-.085,'#c38647',.042);
      for(const i of [-1,0,1]){E(i*.236,-.083,.144,.15,['#ffa8c3','#fff8d5','#a1d880'][i+1],ink,.035);E(i*.236-.037,-.13,.045,.029,'#fff9e9bd');}
    }else if(tr==='leaf'||tr==='stem'){
      for(const i of [-1,1])E(i*.116,-.103,.206,.107,i===1?'#5cb86d':'#3e9359',ink,.035,-i*.68);
    }
    ctx.restore();
  }
  function headCharm(tr,x,y,sign,front) {
    const E=faceOval,ink='#1e1927', tall=tr==='rabbit',sharp=tr==='cat'||tr==='fox';
    ctx.save();ctx.translate(x,y);ctx.rotate(sign*.16*front);
    if(sharp){
      const red=tr==='fox';
      ctx.beginPath();ctx.moveTo(-.24,.075);ctx.quadraticCurveTo(-.21,-.18,.01,-.49);
      ctx.quadraticCurveTo(.21,-.32,.26,.12);ctx.quadraticCurveTo(.1,.18,-.24,.075);
      ctx.fillStyle=red?'#e98531':'#ffebcc';ctx.fill();ctx.lineWidth=.048;ctx.strokeStyle=ink;ctx.stroke();
      E(.01,-.113,.088,.16,red?'#823c29':'#f8949c',null,0,.13*sign);
    } else if(tall){
      E(0,-.19,.147,.504,'#fff0de',ink,.049);E(0,-.17,.082,.376,'#ff9eaa');
    } else {
      E(0,0,.28,.283,tr==='panda'?lacquer(0,0,.27):'#78402a',ink,.046);
      E(0,.015,.172,.164,tr==='panda'?'#775d71':'#e79964');
      E(-.041,-.023,.112,.113,tr==='panda'?'#4c3954':'#b76844');
    }
    ctx.restore();
  }
  const downcast=w=>w.mood==='sad'||(phase==='decision'&&dec?.shown&&dec.d.W&&
    !dec.d.rematch&&(w===P||w===E)&&w!==dec.d.W);
  function headEye(w,x,y,sign,scale,side,effort,blink,air,hurt,landed,focus) {
    const E=faceOval,Q=faceCurve,ink='#301d24',brow=w.brows??w.shp?.brow;
    const sad=downcast(w),joy=w.happy||w.mood==='grin';
    const mask=w.trait==='tanuki'||w.trait==='panda';
    const fierce=w.eyes===2&&!sad&&!joy, angry=w.mood==='angry';
    ctx.save();ctx.translate(x,y);ctx.scale(scale,1);
    if(mask){
      // Soft patches sweep out toward the ear, leaving the nose bridge clear.
      const panda=w.trait==='panda';
      E(sign*.042,.027,panda?.205:.264,panda?.269:.191,
        panda?'#795f68c9':'#a06036ab',null,0,sign*(panda?-.59:.31));
    }
    // The eyelids only narrow on effort. A hit closes them for a beat,
    // while a fall keeps the same dark eyes as the standing pose.
    if(landed||hurt||blink>.76||w.eyes===1||(w.happy&&time-w.happyT<.82)){
      const curve=joy?-.174:hurt?-.116:landed?.105:.128;
      Q(-.138,.015,0,curve,.138,.015,ink,.072);
    }else{
      const sparkle=w.eyes===3;
      const wide=sparkle?1.13:1;
      const height=air?1:effort?.69:fierce?.8:joy?.84:focus?.93:1;
      // A warm bean shape with a single light source. Keep a solid dark
      // silhouette at handheld scale, with no ring of white on a reaction.
      ctx.save();ctx.translate(side*(focus?.036:.014)-sign*.012,sad?.03:0);
      ctx.rotate(fierce?-.24*sign:.058*sign);
      ctx.scale(wide,wide*height*(1-blink));
      const iris=ctx.createLinearGradient(0,-.12,0,.153);
      iris.addColorStop(0,'#2a1927');iris.addColorStop(.54,'#351d25');
      iris.addColorStop(1,'#904c2b');
      E(0,0,.122,.151,iris,'#2a1721',.031);
      if(sparkle){
        E(-.043,-.055,.051,.051,'#fff9e6');
        E(.057,.048,.028,.028,'#ffdf96');
      }else E(-.036,-.056,.044,.044,'#fff9e6');
      ctx.restore();
    }
    // Leave the unadorned face free of brows in combat. Rounded strokes
    // distinguish the selected styles without sharpening on every push.
    if(!landed&&(brow||sad||angry||fierce)){
      const lift=air||hurt||sad||joy?-.047:angry||brow===3||fierce?.055:effort?.024:.006;
      const h=mask?-.318:air?-.336:sad?-.238:-.266;
      const thickness=brow===2?.093:brow===3?.077:.055;
      Q(-sign*.125,h+lift,0,h-.084,sign*.131,h-lift,ink,thickness);
    }
    ctx.restore();
  }
  function head3(x,y,hr,F,Rt,U,w,landed) {
    if(!(hr>0))return;
    // View direction in the skull's basis. Roll and elevation also work when inverted.
    const portrait=w.state==='portrait';
    const depth=v=>v[1]*.94+v[2]*.341, tilt=portrait?w.tilt:clamp(depth(U),-.999,.999);
    const yaw=portrait?w.turn:Math.atan2(depth(Rt),depth(F)), side=Math.sin(yaw),front=Math.cos(yaw);
    const rise=Math.sqrt(1-tilt*tilt), oval=faceOval,Q=faceCurve, ink='#271823',tr=w.trait;
    const hair=w.hair||0, style=hair===2, skin=w.skin||'#f9d0af';
    ctx.save();ctx.translate(x,y);ctx.rotate(portrait?0:Math.atan2(U[0],U[2]*.94-U[1]*.341));
    const radius=portrait?hr:hr*1.055;
    const [,breadth,height,cheek,jaw]=faceCuts[variant(w.faceCut)];
    const tone=w.grey?3:variant(w.hairTone);
    ctx.scale(radius*breadth,radius*height);ctx.lineJoin=ctx.lineCap='round';
    // The tie follows the skull. Its bound tip keeps moving through the first rebound.
    const flight=w.state==='fall', rebound=flight?Math.sin(w.fallT*17)*Math.exp(-w.fallT*3):0;
    const snap=flight ? .12*rebound:clamp(((w.lagx||0)-(w.vhx||0))*.51/hr,-.145,.145);
    const bob=flight ? .11*rebound:clamp((w.sqv||0)*.033-(w.plantLoad||0)*.071,-.125,.125);
    // The tied section sits behind the crown, then the folded end comes
    // back over it. Keep the hair anchored as the neck turns into a grip.
    const swept=hair===0?.49:hair===1?.377:.255;
    const tx=-side*swept+.42*snap,ty=-(1.008-.14*side*side)*rise-.27*front*tilt+.4*bob;
    const knot=behind=>{
      ctx.save();ctx.translate(tx,ty);ctx.rotate(snap);ctx.scale(1-.45*bob,1+bob);
      headKnot(hair,tr,0,0,side,front,behind,tone);ctx.restore();
    };
    const knotFar=tilt-.24*front*rise<0;
    if(knotFar)knot(true);
    const ears=['panda','rabbit','tanuki','bear','cat','fox'].includes(tr);
    const charm=(s)=>headCharm(tr,s*front*.745-side*.06,-.8*rise-tilt*(side*s*.74+.06*front),s,front);
    const ear=(s)=>{
      const ex=front*s*1.023+side*.014, ey=.116*rise-tilt*s*side*.9;
      oval(ex,ey,.208,.239,skin,ink,.046,-s*.15);
      oval(ex,ey+.013,.136,.155,'#bb484169');
      Q(ex-.104,ey-.024,ex,ey-.189,ex+.096,ey-.045,'#9b40369a',.032);
      Q(ex+.026*s,ey-.087,ex+.126*s,ey+.045,ex-.018*s,ey+.073,'#ffedba9c',.045);
      oval(ex-.061,ey+.003,.038,.056,'#ac493a5c');
    };
    for(const s of [-1,1]){
      if(ears&&-s*side*rise+.8*tilt<.22)charm(s);
      if(-s*side<.16)ear(s);
    }
    // Broad cheek pads, a short taper to the chin, and a higher swept crown.
    const chin=.142*side;
    ctx.beginPath();ctx.moveTo(chin,.968);
    ctx.bezierCurveTo(chin+jaw,.968,cheek-.164,.875,cheek,.63);
    ctx.bezierCurveTo(cheek+.155,.398,1.018,.209,1.005,-.023);
    ctx.bezierCurveTo(.983,-.69,.604,-1.008,0,-1.008);
    ctx.bezierCurveTo(-.604,-1.008,-.983,-.69,-1.005,-.023);
    ctx.bezierCurveTo(-1.018,.209,-cheek-.155,.398,-cheek,.63);
    ctx.bezierCurveTo(-cheek+.164,.875,chin-jaw,.968,chin,.968);ctx.closePath();
    ctx.fillStyle=skin;ctx.fill();
    const light=ctx.createRadialGradient(-.365,-.228,.035,0,0,1.085);
    light.addColorStop(0,'#fff5da99');light.addColorStop(.58,'#ffd2ad08');
    light.addColorStop(.86,'#9a351c48');light.addColorStop(.975,'#ffe19b74');
    ctx.fillStyle=light;ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.062;ctx.stroke();
    ctx.save();ctx.clip();
    // A soft bounce from the clay and a narrow warm reflected edge.
    Q(-.99,.268,-1.031,.716,-.385,.867,'#fff4b975',.05);
    Q(.994,.301,1.041,.59,.755,.758,'#fda45d8a',.049);
    // Sweep a profile-dependent hairline around the projected head. Curved
    // streaks converge on the tie and shorten as the crown rolls out of view.
    const hairline=(a)=>{
      const turn=Math.cos(a-yaw);
      const h=clamp((turn+.14)*1.53,0,1);
      const temple=h*h*(3-2*h), phi=a-yaw;
      const ridge=hair===1?.058*Math.cos(phi*6):style?.092*Math.sin(phi*5+.7):-.067*Math.cos(phi*5);
      const nape=.39+.21*Math.max(0,-turn);
      return tilt*Math.cos(a)*.84+rise*lerp(nape,-.589-ridge,temple);
    };
    function cap(offset) {
      ctx.beginPath();ctx.moveTo(-1.24,-1.27);ctx.lineTo(1.24,-1.27);
      for(let i=0;i<=40;i++){
        const a=Math.PI*(.5-i*.025);
        ctx.lineTo(1.11*Math.sin(a),hairline(a)+offset);
      }
      ctx.closePath();
    }
    cap(.087);ctx.fillStyle='#7c292446';ctx.fill();
    cap(.02);ctx.fillStyle=lacquer(-.06,-.42,1.14,tone);ctx.fill();ctx.strokeStyle='#17111e';ctx.lineWidth=.044;ctx.stroke();
    ctx.save();ctx.clip();
    // Batch the comb lines by tone so both wrestlers can animate at full detail.
    for(const glint of [false,true]){
      ctx.beginPath();
      for(let i=-5;i<=5;i++){
      const a=i*.248,x0=Math.sin(a)*1.09,y0=hairline(a);
      const mx=x0*.99+tx*.15-side*(1-Math.abs(x0))*.35,my=y0*.36-.61;
        ctx.moveTo(x0+(glint ? .018:0),y0-(glint ? .043:0));
        ctx.quadraticCurveTo(mx+(glint ? .055:0),my+(glint ? .018:0),tx*.88+i*.028,ty);
      }
      ctx.strokeStyle=glint?(tone?'#ffe6bc5a':'#d2ceff38'):'#100e1d77';ctx.lineWidth=glint ? .027:.037;ctx.stroke();
    }
    // Highlights break where the hair is combed into the tie.
    for (let i=-2;i<2;i++){
      const x0=i*.149+.054*side,y0=-.695-.075*Math.cos(i*.61);
      Q(x0,y0,x0+.046,y0-.033,x0+.101,y0-.011,'#d4c6e769',.04);
    }
    Q(-.887,-.305,-.84,-.721,-.39,-.828,'#cfdbff64',.061);
    Q(-.761,-.387,-.721,-.613,-.545,-.68,'#f8e4fd61',.041);
    Q(.82,-.62,1.03,-.05,.869,.5,'#de968759',.045);
    ctx.restore();
    // Curl the hair toward the ear. It disappears under the cap when seen
    // from the rear, leaving a clean silhouette on the far side.
    for(const s of [-1,1]){
      const a=yaw+s*1.076, at=Math.cos(a);
      if(at<.19||rise<.55)continue;
      ctx.save();ctx.translate(Math.sin(a)*1.11,hairline(a));ctx.scale(s*at,rise);
      ctx.beginPath();ctx.moveTo(-.109,-.18);
      ctx.bezierCurveTo(-.139,.051,.109,.138,-.089,.256);
      ctx.quadraticCurveTo(.204,.256,.18,-.114);
      ctx.fillStyle=hairTones[tone][4];ctx.fill();
      Q(-.052,-.076,.094,.121,.019,.165,'#e5d6ff6e',.029);ctx.restore();
    }
    if(tr==='band'||tr==='nori'){
      ctx.beginPath();
      for(let i=-16;i<=16;i++){const a=i*.1;ctx.lineTo(Math.sin(a)*1.08,-.605*rise+.93*tilt*Math.cos(a));}
      ctx.lineWidth=.19;ctx.strokeStyle=tr==='band'?'#fff7e9':'#14332e';ctx.stroke();
      ctx.strokeStyle='#733e2d42';ctx.lineWidth=.032;ctx.stroke();
    }
    const other=w===P?E:P;
    const focus=!!other&&w.state==='stand'&&['bout','shikiri','replay'].includes(phase);
    const attack=other?.pose?.stroke;
    const tired=clamp(w.tired||0,0,1), breathing=Math.sin(time*8.5+w.side);
    const contact=focus&&other.state==='stand'&&attack&&['both','nape','chin','chest'].includes(attack.profile.target)&&attack.shoulder>.72&&hyp(w.x-other.x,w.y-other.y)<1.42;
    const air=(w.state==='fall'&&!landed)||(focus&&w.outT&&time-w.outT<.58);
    const hurt=w.state==='stand'&&(w.stagger>0||w.lifted>0||w.open>0||contact);
    const effort=w.state==='stand'&&(w.armT>0||w.kickT>0||w.pose?.stroke?.drive>.18||w.wind||w.pushing||(focus&&other?.state==='fall'&&other.fallT<.48)||(w.mode&&g&&g.t-w.modeT<.12));
    const blink=portrait?w.blink:air||effort||reducedEffects()?0:
      Math.max(0,1-Math.abs((time+.71*w.side+3.83)%3.83-2.33)/.104);
    const sad=downcast(w),angry=w.mood==='angry',joy=w.happy||w.mood==='grin';
    if(rise>.34)for(const s of [-1,1]){
      const a=yaw+s*.489, near=Math.cos(a);
      const ac=yaw+s*.715, cx=.96*Math.sin(ac), cy=.222*rise+tilt*.916*Math.cos(ac);
      if(Math.cos(ac)>.03){
        const k=Math.min(1,Math.cos(ac)*1.69);
        if(w.blush!==0) {
          const puff=effort?.279:.244;
          const rouge=ctx.createRadialGradient(cx,cy,0,cx,cy,puff);
          rouge.addColorStop(0,effort?'#ec58539e':'#f26d64a6');
          rouge.addColorStop(.58,'#ff807555');rouge.addColorStop(1,'#fc615400');
          oval(cx,cy,k*puff,puff*.67,rouge);
          oval(cx-.07*k,cy-.054,.068*k,.029,'#fff2bb96',null,0,-s*.31);
        }
        if(tr==='powder'||tr==='boss')oval(cx,cy,.17*k,.085,'#fff5e6de');
        if(w.mark===1)for(const [dx,dy] of [[.044,.065],[-.08,.014],[.104,-.045]])oval(cx+dx*k*s,cy+dy,.029,.029,'#713521ca');
        if(w.mark===2)for(const dy of [-.046,.045])Q(cx-.104*k,cy+dy+side*.04,cx,cy+dy,cx+.104*k,cy+dy-side*.04,'#bd3736',.046);
        if(w.mark===3&&s===1)oval(cx-.092,cy+.082,.041,.043,ink);
        if(tr==='cat'||tr==='fox')for(const dy of [-1,1])Q(cx+.06*s,cy+.05,cx+.15*s,cy+.04+dy*.03,cx+.246*s,cy+.025+dy*.067,'#4b272baf',.026);
      }
      if(near>.14)headEye(w,.895*Math.sin(a),-.079*rise+.813*tilt*near,s,clamp(near*1.42,.42,1),side,effort,blink,air,hurt,landed,focus);
    }
    if(front>-.1&&rise>.38){
      const px=.792*side,py=.456*rise+tilt*front*.767,mw=.182*clamp(front+.4,.66,1);
      // A small smile sits between the cheek pads. At the edge of the ring
      // lip pressure, breath and the gaze convey effort without bared teeth.
      Q(px-1.33*mw,py+.211,px,py+.303,px+1.33*mw,py+.211,'#91352732',.029);
      if(joy){
        ctx.beginPath();ctx.moveTo(px-mw,py-.045);
        ctx.quadraticCurveTo(px,py+.007,px+mw,py-.045);
        ctx.bezierCurveTo(px+mw*.79,py+.174,px-mw*.79,py+.174,px-mw,py-.045);
        ctx.fillStyle='#743143';ctx.fill();ctx.strokeStyle=ink;ctx.lineWidth=.034;ctx.stroke();
        Q(px-.45*mw,py+.065,px,py+.028,px+.45*mw,py+.065,'#ff9693',.053);
      }else if(air||hurt){
        oval(px,py,mw*.425,hurt?.054:.084,'#743444',ink,.031);
      }else if(sad||angry||landed){
        Q(px-mw*.7,py+.036,px,py-(sad?.071:.03),px+mw*.7,py+.036,ink,.055);
      }else if(effort){
        Q(px-mw*.71,py,px,py+.029,px+mw*.71,py,ink,.066);
      }else if(focus&&tired>.16){
        const breath=reducedEffects()?0:breathing;
        oval(px,py,mw*.49,.025+(.048+.035*breath)*tired,'#793747',ink,.034);
      }else{
        Q(px-mw,py-.016,px,py+(focus?.091:.141),px+mw,py-.016,ink,.058);
      }
    }
    ctx.restore();
    if(front>-.135&&rise>.45){
      const nx=.941*side,ny=.157*rise+tilt*front*.907;
      ctx.save();ctx.translate(nx,ny);
      oval(0,.031,.105,.058,'#a93a362b');
      oval(0,0,.097,.065,skin,Math.abs(side)>.966?'#68392b':null,.032);
      Q(-.079,.018,-.008,.072,.075,.024,'#a746379c',.029);
      oval(-.022,-.025,.044,.023,'#fff4d4ab');
      ctx.restore();
    }
    for(const s of [-1,1]){
      if(-s*side>=.16&&rise>.27)ear(s);
      if(ears&&-s*side*rise+.8*tilt>=.22)charm(s);
    }
    if(!knotFar)knot(false);
    // A bead tracks down the temple as the fighter tires.
    if(focus&&tired>.12&&front>-.35){
      const u=(time*1.36+w.side*.69+2)%1, d=side>0?-1:1;
      const x=d*(.83-.18*Math.abs(side)+.042*Math.sin(u*Math.PI)), y=-.37+u*u*.74;
      ctx.save();ctx.translate(x,y);ctx.globalAlpha*=Math.min(1,tired*2.5)*Math.sin(u*Math.PI);
      ctx.beginPath();ctx.moveTo(0,-.18);ctx.bezierCurveTo(-.09,-.038,-.126,.107,0,.118);
      ctx.bezierCurveTo(.12,.107,.097,.005,0,-.18);ctx.fillStyle='#8fd3ff';ctx.fill();
      ctx.lineWidth=.027;ctx.strokeStyle='#253c67';ctx.stroke();oval(-.022,.026,.024,.043,'#efffff');
      ctx.restore();
    }
    ctx.restore();
  }
  function fallFrame(w) {
    const k = w.fallKind || 'twist', TD = k === 'flip' || k === 'over' ? FLIP_T : 0.32, t = Math.min(1, w.fallT / TD), sg = w.fallSg || 1;
    let dx = w.fdx || 0, dy = w.fdy || 0; const dl = hyp(dx, dy); if (dl < 0.05) { dx = Math.cos(w.face); dy = Math.sin(w.face); } else { dx /= dl; dy /= dl; }
    const prof = finProfile(k, w.fallTech), m = finPose(prof, w.face, dx, dy, sg, w.fallT, TD), eio = m.e;
    const p=w.pose,b=p.b,br=p.br,owner=w===P?E:P,carry=owner?.pose?.carry;
    let Cx=dx*m.trav, Cy=dy*m.trav;
    if(carry && carry.pull>0){
      // Draw the loaded hip inward before it travels out along the fall line.
      // The centre of mass, the cast shadow and both hand targets move together.
      const rx=(b.x-owner.pose.b.x)/br,ry=(b.y-owner.pose.b.y)/(KY*br);
      const dist=hyp(rx,ry)||1, reach=carry.turn?1.38:1.68;
      const draw=clamp(reach-dist,-1.2,0);
      Cx=lerp(Cx,rx*draw/dist,carry.pull);
      Cy=lerp(Cy,ry*draw/dist,carry.pull);
    }
    const cA = Math.cos(m.yaw), sA = Math.sin(m.yaw), cT = Math.cos(m.th), sT = Math.sin(m.th), ax = -dy, ay = dx;
    const rot = (x, y, z) => { const vx = x * cA - y * sA, vy = x * sA + y * cA, vz = z, ad = ax * vx + ay * vy; return [vx * cT + dx * vz * sT + ax * ad * (1 - cT), vy * cT + dy * vz * sT + ay * ad * (1 - cT), vz * cT + (-dy * vy - dx * vx) * sT]; };
    const Cz=1+m.lift+.17*(1-eio);
    const P3 = (x, y, z) => { const r = rot(x, y, (z - 1) * (1 - m.squash)); return [Cx + r[0], Cy + r[1], Cz + r[2]]; };
    const SB = waistScale(w), SC = (w.shp ? w.shp.chest : 1) * (w.wide || 1), belt = w.color || '#f08a24', skin = w.skin, items = [];
    const S3 = (x, y, z, r, c, tag) => { const q = P3(x, y, z); items.push({ q, r, c, tag }); return q; };
    const belly=S3(.06,0,1,.98*SB,skin,'T'), chest=S3(.1,0,1.57,.84*SC,skin,'chest');
    S3(.16,0,2.27,RIKISHI_HEAD,skin,'H');
    S3(.06,0,.3,.52*SB,belt);
    const hoops=[];
    for(let i=0;i<32;i++){
      const a=i*TAU/32;
      hoops.push(S3(.06+Math.cos(a)*.906*SB,Math.sin(a)*.906*SB,.66,.18,belt,'sample'));
    }
    S3(.06-.94*SB,0,.7,.2,w.colD||belt);
    // the body settles on the clay whichever way up it is; loose limbs flatten against it
    let mn = 1e9; for (const it of items) mn = Math.min(mn, it.q[2] - it.r); const up = mn < 0 ? -mn : 0; for (const it of items) it.q[2] += up;
    const L3 = (x, y, z, r) => { const q = P3(x, y, z); q[2] = Math.max(r, q[2] + up); return q; }, caps = [];
    // Animate in the fall's local frame. 's' selects a physical limb. The
    // leading limb swaps on a mirrored throw, including its phase in flight.
    for (const s of [-1,1]) {
      const phase=s*sg, elapsed=w.fallT, to=finLimb(prof,s,sg);
      const trapped=phase===1 && (prof.arms==='trap'||prof.arms==='trail');
      const brace=prof.land==='D'&&!trapped && prof.arms!=='tuck';
      const catchUp=clamp((t-(phase===1 ? .22 : .31))/.53,0,1);
      const catchPose=catchUp*catchUp*(3-2*catchUp);
      const open=trapped||prof.arms==='tuck'?0:brace?catchPose:
        (.48+.16*phase)*Math.sin(Math.PI*t)+.24*eio;
      const reach=brace ? lerp(eio,catchPose,.45):eio;
      const sh=L3(.1,s*.8*SC,1.75,.26);
      const hx=lerp(.5+.3*Math.sin(elapsed*13+phase),to.hand[0],reach);
      const hy=lerp(s*(1.25+.2*Math.cos(elapsed*11+phase)),to.hand[1],reach);
      const hz=lerp(1.95+.4*Math.sin(elapsed*12+phase*2),to.hand[2],reach)+m.wob;
      // A bracing arm bends outward to absorb contact. A trapped arm folds
      // close to the ribs. Its elbow remains the handle for shoulder throws.
      const flex=brace ? .16*catchPose+.6*m.wob:trapped?-.12*eio:0;
      const el=L3((.1+hx)/2-.1-flex*.58,(s*.8+hy)/2+s*(.15+flex),(1.75+hz)/2-.15,.24);
      const ha=L3(hx,hy,hz,.21);
      caps.push({a:sh,j:el,b:ha,r:.32,s,open,brace});
      const hp=L3(0,s*.5,.5,.34);
      const fx2=lerp(.5+.4*Math.sin(elapsed*12+phase*1.5),to.foot[0],eio);
      const fy2=lerp(s*.85,to.foot[1],eio);
      const fz2=lerp(-.25+.3*Math.cos(elapsed*10+phase),to.foot[2],eio)+m.wob;
      const kn=L3(fx2/2+.25,(s*.5+fy2)/2+s*.05,(.5+fz2)/2+.1,.3);
      const ft=L3(fx2,fy2,fz2,.27);
      const flexion=.34*Math.sin(elapsed*14+phase)*(1-eio)+(.1*phase-.17)*eio+.66*m.wob;
      const toe=rot(1,s*(.23+.18*eio),flexion);
      caps.push({a:hp,j:kn,b:ft,r:.425*(w.shp?w.shp.leg:1),leg:true,s,toe});
    }
    for (const c of caps) items.push({ cap: c, q: [(c.a[0] + c.b[0]) / 2, (c.a[1] + c.b[1]) / 2, (c.a[2] + c.b[2]) / 2], r: c.r, c: c.c });
    const near = q => q[1] + q[2] * 0.5, X = q => b.x + q[0] * br, Y = q => b.y + q[1] * br * KY - q[2] * br;
    const point=q=>({x:X(q),y:Y(q)}), fw=rot(1,0,0), rt=rot(0,1,0), upv=rot(0,0,1);
    const model={Cx,Cy,m,t,br,items,point,fw,rt,upv,hoops,near,X,Y,belly,chest,SB,SC,skin,belt};
    if(carry&&carry.hold>0){
      // Points on the actual rotated belt and arm, including clay clearance.
      const right=carry.side==='r', rim=hoops[right?29:3];
      const trappedArm=caps[right?0:2];
      model.grip=point(carry.shoulder?trappedArm.j:rim);
      model.guide=point(carry.shoulder?rim:trappedArm.a);
    }
    return model;
  }
  // A folded rear tie seen in profile and from above during a tumble.
  function rearTie(w,angle,scale,side){
    const cloth=w.color||'#f08a24';
    ctx.save();ctx.rotate(angle);ctx.scale(scale*(.57+.43*side),scale);
    ctx.lineJoin=ctx.lineCap='round';
    for(const s of [-1,1]){
      ctx.save();ctx.scale(s,1);
      ctx.beginPath();ctx.moveTo(.04,-.09);
      ctx.bezierCurveTo(.16,-.182,.26,-.204,.294,-.09);
      ctx.quadraticCurveTo(.35,.038,.245,.136);
      ctx.quadraticCurveTo(.18,.18,.041,.079);ctx.closePath();
      ctx.fillStyle=cloth;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=.04;ctx.stroke();
      const shadow=ctx.createLinearGradient(.06,0,.29,0);
      shadow.addColorStop(0,'#180b29b0');shadow.addColorStop(.8,'#ffe79446');shadow.addColorStop(1,'#fdd99516');
      ctx.fillStyle=shadow;ctx.fill();
      faceCurve(.084,.044,.165,-.083,.256,-.046,'#180c2869',.047);
      faceCurve(.157,-.065,.23,-.118,.249,-.084,'#fff3bf8c',.023);
      ctx.restore();
    }
    ctx.beginPath();ctx.moveTo(-.11,-.132);ctx.quadraticCurveTo(-.017,-.209,.102,-.145);
    ctx.quadraticCurveTo(.08,.01,.123,.142);ctx.quadraticCurveTo(.003,.209,-.094,.143);
    ctx.closePath();ctx.fillStyle=cloth;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=.042;ctx.stroke();
    faceCurve(-.065,-.12,-.048,-.04,-.055,.117,'#fff3a37c',.032);
    faceCurve(.05,-.122,.014,.04,.075,.13,'#31152e6b',.04);
    ctx.restore();
  }
  function wrapBase(w,wide){
    // The woven panel curves between the legs and under the waist.
    ctx.save();ctx.scale(wide,1);
    ctx.beginPath();ctx.moveTo(-.575,-.236);
    ctx.bezierCurveTo(-.444,.112,-.32,.38,0,.399);
    ctx.bezierCurveTo(.32,.38,.444,.112,.575,-.236);ctx.closePath();
    ctx.fillStyle=w.color||'#f08a24';ctx.fill();ctx.lineWidth=.04;ctx.strokeStyle=OUT;ctx.stroke();
    ctx.clip();
    const cloth=ctx.createLinearGradient(-.51,0,.51,0);
    cloth.addColorStop(0,'#21102b9c');cloth.addColorStop(.5,'#fff2c139');cloth.addColorStop(.94,'#210c268e');
    ctx.fillStyle=cloth;ctx.fillRect(-.58,-.25,1.16,.7);
    for(const s of [-1,1]){
      faceCurve(.359*s,-.157,.23*s,.17,.19*s,.334,'#37132e8c',.046);
      faceCurve(.32*s,-.164,.193*s,.135,.16*s,.334,'#ffeaaa73',.021);
    }
    faceCurve(-.53,-.056,0,.306,.53,-.056,'#210e2e62',.15);
    ctx.restore();
  }
  function draw3(w) {
    const {t,br,items,point,fw,rt,upv,hoops,near,X,Y,belly,chest,SB,SC,skin,belt}=w.pose.fall;
    const up={x:upv[0],y:upv[1]*KY-upv[2]}, tilt=Math.atan2(up.x,-up.y);
    // Two depth-sorted halves of a single curved belt. The turn follows the pelvis.
    let start=0;for(let i=1;i<32;i++)if(near(hoops[i])>near(hoops[start]))start=i;
    for (const mid of [start,(start+16)%32]) items.push({q:hoops[mid],mid,tag:'wrap'});
    items.sort((m,n)=>near(m.q)-near(n.q));
    for(const it of items){
      if(it.tag==='sample'||it.tag==='chest')continue;
      if(it.tag==='T'){
        const a=point(belly),c=point(chest);
        segment(a,c,.98*SB*br,.84*SC*br,skin,OUT);segment(a,c,.98*SB*br,.84*SC*br,skin);
        // Continue the turned rib cage into the same rounded abdomen seen
        // standing. Use the projected spine to compress the fold end-on.
        ctx.save();ctx.translate(a.x,a.y);ctx.rotate(tilt);ctx.scale(br,br);
        const d=hyp(a.x-c.x,a.y-c.y)/br;
        const wash=ctx.createRadialGradient(-.17,-.052,0,0,.059,.885*SB);
        wash.addColorStop(0,'#fff2cd77');wash.addColorStop(.62,'#ffc49419');wash.addColorStop(.85,'#79263122');wash.addColorStop(1,'#70243200');
        ell(0,.048,SB*.897,SB*.89,wash);
        if(d>.12){
          const rib=.681*Math.min(SC,SB);
          const collar=ctx.createRadialGradient(0,-1.67*d,.056,0,-1.67*d,.58*SC);
          collar.addColorStop(0,'#7629285e');collar.addColorStop(.6,'#842e2926');collar.addColorStop(1,'#79272800');
          ell(0,-1.67*d,.56*SC,.374*SC,collar);
          faceCurve(-rib,-.735*d,0,.183*d,rib,-.735*d,'#70213139',.027);
          faceCurve(-rib*.82,-.715*d,0,-.055*d,rib*.82,-.715*d,'#ffefd45a',.024);
        }
        ctx.restore();
      } else if(it.tag==='wrap'){
        const band=(u,y=0)=>{
          const i=it.mid+24+u*16, k=Math.floor(i), v=i-k;
          const a=hoops[k%32],b=hoops[(k+1)%32];
          return {x:lerp(X(a),X(b),v)+up.x*y*br,y:lerp(Y(a),Y(b),v)+up.y*y*br};
        };
        const a=band(.5);
        ctx.save();ctx.lineJoin=ctx.lineCap='round';
        const silk=ctx.createRadialGradient(a.x-.2*br,a.y-.21*br,0,a.x,a.y,1.1*br);
        silk.addColorStop(0,'#fff4a880');silk.addColorStop(.27,'#ffcd760d');silk.addColorStop(.91,'#1d09277e');silk.addColorStop(1,'#46143d2e');
        for(const [width,c,y] of [[.45,OUT,0],[.39,belt,0],[.39,silk,0],[.054,'#14093085',-.13],[.025,'#ffdfaaaf',.139],[.02,'#ffe69d85',-.101]]){
          ctx.beginPath();
          for(let i=0;i<=16;i++){const q=band(i/16,y);ctx.lineTo(q.x,q.y);}
          ctx.strokeStyle=c;ctx.lineWidth=width*br;ctx.stroke();
        }
        beltMotif(ctx,w.pattern,band,br,belt);
        ctx.restore();
      } else if(it.cap){
        const c=it.cap,b=point(c.b);
        limb(point(c.a),point(c.j),b,(near(c.b)-near(c.a))*br,it.r*br,skin,null,!!c.leg,w);
        if(c.leg){
          const [tx,ty,tz]=c.toe;
          sole(b.x,b.y,br,tx,ty-tz/KY,skin,true,true);
        }else{
          const outward=b.x-X(c.j), fingers=c.brace?up.x:outward/br;
          if(c.brace&&c.b[2]<.36){
            ctx.save();ctx.globalAlpha*=clamp((.36-c.b[2])/.15,0,1);
            ell(b.x,b.y+c.b[2]*br,.38*br,.092*br,'#431f2d65');ctx.restore();
          }
          // The open palm points toward the clay, then flattens on landing.
          const roll=c.brace?c.open*(1.39+.16*(1-t)):.63*c.open;
          palm(b,br*.239,fingers||outward||fw[0],skin,null,c.open,roll);
        }
      } else if(it.tag==='H')head3(X(it.q),Y(it.q),it.r*br,fw,rt,upv,w,t>=1);
      else {
        ctx.save();ctx.translate(X(it.q),Y(it.q));
        // Of the two remaining cloth pieces the smaller is the rear tie.
        if(it.r<.3)rearTie(w,tilt,br,Math.abs(fw[1]));
        else {
          ctx.rotate(tilt);ctx.scale(br,br);
          ell(0,0,it.r,.45,belt,OUT,.041);
          wrapBase(w,SB);
          faceCurve(-.41*SB,-.16,0,-.388,.41*SB,-.16,'#fff1c15f',.053);
        }
        ctx.restore();
      }
    }
  }
  function drawPlant(w) {
    const center=proj(0,0,0), angle=Math.atan2(w.y,w.x);
    ctx.save();ctx.translate(center.x,center.y);ctx.scale(S,S*KY);ctx.rotate(angle);
    const band=(r,width,col,a=.29)=>{
      ctx.beginPath();ctx.arc(0,0,r,-a,a);ctx.strokeStyle=col;ctx.lineWidth=width;ctx.stroke();
    };
    ctx.lineCap='round';
    band(R,.29,'#ffad1945');
    band(R,.19,'#fff4ac8c');
    for(const r of [R-.076,R+.076]) {
      band(r,.051,'#602d11'); band(r,.03,'#ffdf55'); band(r,.011,'#fffbea',.22);
    }
    for(const sign of [-1,1]){
      ctx.save();ctx.rotate(.29*sign);ctx.translate(R,0);ctx.rotate(Math.PI/4);
      ctx.fillStyle='#fff8cd';ctx.strokeStyle='#7a4018';ctx.lineWidth=.018;
      ctx.fillRect(-.056,-.056,.112,.112);ctx.strokeRect(-.056,-.056,.112,.112);ctx.restore();
    }
    ctx.restore();
  }
  function drawShadow(w) {
    if(w.plantReady && phase==='bout' && w.state==='stand') drawPlant(w);
    // Project this frame's arc onto the clay before either wrestler is drawn.
    const body=w.pose;let p=body;
    ctx.save();
    if(w.state==='fall'){
      const f=body.fall=fallFrame(w), size=clamp(1-f.m.lift*.21,.58,1);
      p={...body,b:{x:body.b.x+f.Cx*body.br,y:body.b.y+f.Cy*body.br*KY},br:body.br*size};
      ctx.globalAlpha*=size;
    }
    const tip=g?clamp(hyp(w.lx,w.ly)/supOf(g,w),0,1):0;
    // Soft key from high on the left. The shadow diffuses as the wrestler rises.
    const shade=(x,y,rx,ry,color)=>{
      ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
      const gr=ctx.createRadialGradient(0,0,.08,0,0,1);
      gr.addColorStop(0,color);gr.addColorStop(1,'#38131d00');ell(0,0,1,1,gr);ctx.restore();
    };
    const lifted=w.lifted>0;
    if(lifted)ctx.globalAlpha*=.56;
    shade(p.b.x+.46*p.br,p.b.y+.14*p.br,p.br*1.85,p.br*.63,'#49182670');
    shade(p.b.x,p.b.y,p.br*1.32,p.br*.41,tip>.6?'rgba(200,40,30,'+(.3+.35*tip)+')':'#2c122385');
    if(p.settle>0){
      for(const k of ['l','r']){
        const held=k==='l'?w.setLeft:w.setRight;
        if(held<.45)continue;
        const pt=bodyPoint(handPt(w,w===P?E:P,k),p);
        ctx.save();ctx.globalAlpha*=held*held;
        shade(pt.x,pt.y+p.br*(.71-.527*held),p.br*.375,p.br*.118,'#431424c0');
        ctx.restore();
      }
    }
    if(w.state==='stand'&&!w.tb&&!lifted){
      for(const k of ['l','r']){
        const f=p.footW(k),s=k==='r'?1:-1,pt=proj(f.x,f.y,0);
        const raised=f.z+(w.leg>0&&s===w.legSide?.8*w.leg:0)+(w.kickT>0&&w.kickK===k?.15:0);
        ctx.save();ctx.globalAlpha*=clamp(1-raised*3,0,1);
        shade(pt.x+p.hipX*p.br*.15,pt.y+p.br*.09,p.br*.64,p.br*.235,'#32111cad');
        ctx.restore();
      }
    }
    ctx.restore();
    if (w.kz && phase === 'bout' && g && g.t - w.kz.t < TUNE.kzWin && w.state === 'stand') { const k = clamp(1 - (g.t - w.kz.t) / TUNE.kzWin,0,1), d = w.kz.d, yy = p.b.y + p.br * 0.75;
      ctx.save(); ctx.globalAlpha = 0.65 + 0.35 * k; ctx.translate(p.b.x,yy);
      const radius=clamp(p.br*.235,10,15);
      ctx.scale(radius/14,radius/14);
      ell(0,0,14,14,'#15263a','#3e2418',1.5);
      ctx.beginPath(); ctx.arc(0,0,12,-Math.PI/2,TAU*k-Math.PI/2); ctx.lineWidth=3;ctx.strokeStyle='#ffd054'; ctx.stroke();
      ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#fff3cd';ctx.lineWidth=2.5;
      ctx.beginPath();
      if(d==='back') {
        for(const s of [-1,1]) {ctx.moveTo(3*s,-4);ctx.lineTo(7*s,0);ctx.lineTo(3*s,4);}
      } else {
        if(d==='fwd')ctx.rotate(Math.PI);
        ctx.moveTo(-5,2);ctx.lineTo(0,-4);ctx.lineTo(5,2);
      }
      ctx.stroke();ctx.restore();
      if (w === P && tipsOn()) text(d === 'fwd' ? 'stick back!' : d === 'back' ? 'step sideways!' : 'face him!', p.b.x, yy + 30, 13, '#ffd97a', 'center'); }
    if (w.wind && phase === 'bout') { const e = w.wind.t / w.wind.dur, kc = CLS(w.wind.sp), col = kc === 'F' ? 'rgba(255,90,74,0.95)' : kc === 'R' ? 'rgba(120,150,255,0.95)' : 'rgba(255,217,122,0.9)';
      ell(p.b.x, p.b.y, p.br * (1.9 - 0.7 * e), p.br * (1.9 - 0.7 * e) * 0.42, null, col, 4 + 3 * e);
    }
    if (w.open > 0 && phase === 'bout') ell(p.b.x, p.b.y, p.br * 1.3, p.br * 0.55, 'rgba(255,60,50,0.35)');
    if ((phase === 'bout') && w.launched && w.state === 'stand' && Math.abs(w.wt) > 0.08) { // weight arrow: how far he is leaning in
      const L = w.wt * p.br * 1.5, ex = p.b.x + w.nx * L, ey = p.b.y + w.ny * L * KY, col = w.wt < 0 ? '#7fc4ff' : w.wt < 0.5 ? '#ffffff' : w.wt < 0.75 ? '#ffb347' : '#ff5a4a';
      ctx.lineCap = 'round'; ctx.strokeStyle = 'rgba(16,20,42,0.7)'; ctx.lineWidth = 8; ctx.beginPath(); ctx.moveTo(p.b.x, p.b.y); ctx.lineTo(ex, ey); ctx.stroke(); ctx.strokeStyle = col; ctx.lineWidth = 4.5; ctx.beginPath(); ctx.moveTo(p.b.x, p.b.y); ctx.lineTo(ex, ey); ctx.stroke(); ell(ex, ey, 4.5, 4.5, col, 'rgba(16,20,42,0.7)', 1.5);
    }
  }
  // Project the warning after both bodies. At the far straw there may be
  // no space above a head between the hair and the two rows of HUD bars.
  function windCue(w,o){
    if(phase!=='bout'||!w.wind)return;
    const kc=CLS(w.wind.sp), strong=kc&&w.wind.dur>.2;
    if(!strong&&(!P.launched||!E.launched||w.open>0||w.state!=='stand'))return;
    const p=w.pose, head=p.rot?bodyPoint({x:p.hx,y:p.hy},p):{x:p.hx,y:p.hy};
    const e=w.wind.t/w.wind.dur, y=head.y-p.hr*1.32-23-4*Math.sin(Math.PI*e);
    let x=head.x;
    if(y<82){
      const away=Math.sign(x-o.pose.hx)||-w.side, offset=p.hr*1.26+26;
      x+=away*offset;
      if(x<18||x>W-18)x=head.x-away*offset;
    }
    x=clamp(x,18,W-18);
    const cy=clamp(y,82,H-18);
    if(!strong){
      text('!',x,cy+6,20+e*8,w===P?'#ffd97a':'#ff5a4a');
      return;
    }
    const td=kc==='R'?throwDir(w,w.wind.sp):null;
    const arrow=td?(Math.abs(td.x)>Math.abs(td.y)?(td.x>0?'→':'←'):(td.y>0?'↓':'↑')):'↺';
    ell(x,cy,15,15,kc==='F'?'#ff5a4a':'#6f8cff','#2a1a14',3);
    text(kc==='F'?'▶':arrow,x,cy+5,17,'#fff','center');
  }
  function drawTags() {
    if (phase !== 'bout' || !P.launched || !E.launched) return;
    for (const [w, o] of [[P, E], [E, P]]) { if (w.state !== 'stand') continue; const p = w.pose, x = p.cx - w.nx * p.br * 1.25, y = p.cy + p.br * 0.2;
      if (w.open > 0) { if (tipsOn()) text('OPEN', p.hx, p.hy - p.hr - 22, 15, '#ff5a4a'); for (let i = 0; i < 3; i++) { const a2 = time * 6 + i * 2.1; ctx.fillStyle = '#ffd97a'; ctx.beginPath(); for (let k2 = 0; k2 < 10; k2++) { const a3 = k2 * Math.PI / 5, r2 = k2 % 2 ? 2 : 5; ctx.lineTo(p.hx + Math.cos(a2) * p.hr * 0.9 + Math.cos(a3) * r2, p.hy - p.hr * 0.95 + Math.sin(a2) * p.hr * 0.25 + Math.sin(a3) * r2); } ctx.fill(); } }
      if (!tipsOn()) continue; if (w.h >= 0.62) text('▲ stood up', x, y, 10.5, '#ff8a7a'); else if (o.h - w.h >= 0.08) text('▼ low', x, y, 10.5, '#9be58f'); }
  }
  function drawLegs(w, o) {
    if (w.tb || w.state==='fall') return;
    const p=w.pose, br=p.br;
    xf(w,()=>{ for (const k of p.hipX>=0?['l','r']:['r','l']) {
      const s=k==='r'?1:-1, near=p.hipX*s>=0, col=near?w.skin:w.skinD||w.skin;
      const f=footPt(w,o,k), a=p.hip(k), b={x:f.x,y:f.y-.08*br}, foot=p.footW(k);
      const depth=(foot.y-w.y)*S-br*(.45*p.hipX*s+.27);
      const j=joint3(a,b,depth,p.hipX-.7*s*p.hipY,-.05+.5*p.hipY,p.hipY+.7*s*p.hipX,br*1.47);
      limb(a,j,b,depth,br*.425*(w.shp?w.shp.leg:1),col,null,true,w);
      sole(b.x,b.y,br,p.hipX-.23*s*p.hipY,p.hipY+.23*s*p.hipX,col,foot.z>0||w.leg>0||w.lifted>0||w.kickT>0);
    }});
  }
  function drawArms(w,o,layer) {
    if(w.tb||w.state==='fall')return;
    const p=w.pose,br=p.br;
    xf(w,()=>{for(const k of ['l','r']){
      const s=k==='r'?1:-1;
      const carrying=p.carry?.hold>0 && p.carry.side===k;
      if((carrying||p.ry*s+p.fy*.5>0?'near':'far')!==layer)continue;
      const a=p.sh(k),b=handPt(w,o,k),hd=hand(w,k),col=layer==='far'?w.skinD||w.skin:w.skin;
      const gc=hd.g?(hd.pos==='in'?'#e8b93a':'#4a9ff0'):null;
      // Let the shoulder lead a drive, then let the elbow trail the opening hand.
      const stroke=p.stroke, active=stroke&&(stroke.side===k||stroke.profile.target==='both');
      const drive=active&&!hd.g?stroke.drive:0;
      if(drive){
        const high=stroke.profile.target==='chin'||stroke.profile.target==='nape';
        a.x+=br*p.fx*.18*drive;
        a.y+=br*(.1*p.fy-(high ? .09 : .02))*drive;
      }
      const depth=hd.g ? clamp((o.y-w.y)*S-br*.35,-br,br) : br*(p.fy*.65-.22);
      const j=joint3(a,b,depth,-p.fx*.4+p.rx*s*(.9+.33*drive),1,p.ry*s*.8-p.fy*.35-.2,br*(1.39+.085*drive));
      limb(a,j,b,depth,br*.32*(w.shp ? .55+.45*w.shp.chest : 1),col,gc,false,w);
      const pin=k===w.pin&&g&&g.t<w.pinUntil;
      const push=active&&['both','nape','chin','chest'].includes(stroke.profile.target);
      const open=p.prize&&k==='r'?p.prize.open:gc||!w.launched?0:carrying?Math.sin(Math.PI*p.carry.hold):pin?1:push?clamp(.86*drive+.51*stroke.shoulder,0,1):clamp((hd.reach||0)/.15,0,1);
      const roll=push?drive*(stroke.profile.target==='nape'?1.14:stroke.profile.target==='chin'?-.35:.12):0;
      const press=!gc&&!active&&w.d<1.35&&(w.edgeBrace||w.plantReady||w.pushing||o.returnLoad>.05);
      palm(b,.239*br,p.fx,col,gc,press ? .84 : open,press ? -.18 : roll);
    }});
  }
  function drawGripHands(w, o, rendered=false) {
    // Draw the hands over both belts. Match each palm's angle, size and lighting to drawArms.
    if (!rendered && !w.tb && w.state==='stand' && (w.hl.g || w.hr.g)) {
      const p=w.pose;
      xf(w,()=>{
        for(const k of ['l','r']){
          const hd=hand(w,k);
          if(!hd.g)continue;
          const near=p.ry*(k==='r'?1:-1)+p.fy*.5>0;
          palm(handPt(w,o,k),.239*p.br,p.fx,near?w.skin:w.skinD||w.skin,hd.pos==='in'?'#e8b93a':'#4a9ff0',false);
        }
      });
    }
    // On the near pass both sets of hands are complete. Place badges clear of the fingers,
    // sharing a row when two grips occupy the same patch of belt.
    if (w!==(P.y<=E.y?E:P) || !(w.hl.g||w.hr.g||o.hl.g||o.hr.g)) return;
    const badges=[], r=Math.max(8,.16*Math.min(w.pose.br,o.pose.br)), gap=2*r+2;
    for(const owner of [o,w]){
      if(owner.tb||owner.state!=='stand')continue;
      for(const k of ['l','r']){
        const hd=hand(owner,k);
        if(!hd.g)continue;
        const p=owner.pose, h=rendered?p.palms[k]:bodyPoint(handPt(owner,owner===w?o:w,k),p);
        badges.push({x:h.x,h,stemY:h.y+.213*p.br,y:h.y+.27*p.br+r+2,inside:hd.pos==='in',br:p.br});
      }
    }
    badges.sort((a,b)=>a.x-b.x);
    // Keep neighboring badges apart without changing which grip is on the left.
    for(let i=0;i<badges.length;){
      let end=i+1;
      while(end<badges.length && badges[end].x-badges[end-1].x<gap)end++;
      const group=badges.slice(i,end), middle=(group[0].x+group[group.length-1].x)*.5;
      const first=clamp(middle-gap*(group.length-1)*.5,r+2,W-r-2-gap*(group.length-1));
      const y=Math.min(H-r-2,Math.max(...group.map(b=>b.y)));
      if(rendered)for(const b of group)b.stemY=Math.max(b.stemY,y-r-b.br*.29);
      group.forEach((b,j)=>{b.x=first+j*gap;b.y=y;});
      i=end;
    }
    ctx.save();ctx.lineCap='round';ctx.lineWidth=2;ctx.strokeStyle=OUT;
    for(const b of badges){
      ctx.beginPath();ctx.moveTo(b.h.x,b.stemY);ctx.lineTo(b.x,b.y);ctx.stroke();
    }
    ctx.font=`800 ${Math.round(r*1.48)}px system-ui`;ctx.textAlign='center';ctx.textBaseline='middle';
    for(const b of badges){
      ell(b.x,b.y,r,r,b.inside?'#ffcf59':'#70bdff',OUT,1.7);
      ctx.fillStyle='#10142a';ctx.fillText(b.inside?'I':'O',b.x,b.y);
    }
    ctx.restore();
  }
  function drawBody(w) { if (w.state === 'fall') return draw3(w); if (w.tb) return drawTB(w);
    const p = w.pose, br = p.br, fy = p.fy, fx_ = p.fx, skin = w.skin;
    const force=p.stroke?.drive||0, shoulder=p.stroke?.shoulder||0;
    const weight=clamp((w.wt||0)+force*.53,-1,1);
    const load=(w.plantLoad||0)*.065+(w.sq||0)*.46;
    const lag=clamp((w.lagx||0)/br,-.19,.19);
    xf(w, () => {
      // The hips stay over the planted feet. Rib cage, belly and shoulder line
      // each follow a different fraction of the rotation into the contact.
      ctx.save();ctx.translate(p.cx,p.cy);ctx.scale(p.sqx*br,p.sqy*br);
      const sb=waistScale(w), sc=(w.shp?w.shp.chest:1)*(w.wide||1),
            belt=w.color||'#f08a24', chest=sc*(.864+.255*Math.abs(fy)+.043*force),hip=sb*(1.026+.025*weight),
            lead=fx_*(.07+.083*weight)-.34*lag,shift=p.hipX*.023;
      const inhale=.02*Math.sin(time*(w.tired?6:2.55)+w.side), sag=clamp((w.sqv||0)*.025,-.075,.075);
      // The nape follows part of the head's offset. From there the shoulder
      // slopes down into a continuous outer contour, even at full extension.
      const neck=lead+clamp(((p.hx-p.cx)/(br*p.sqx)-lead)*.55,-.135,.135);
      const tuck=clamp((p.hy-p.cy)/(br*p.sqy)+1.08,-.105,.105);
      const crest=-1.031+tuck*.38;
      const fullness=clamp((sb-.9)*3.4,0,1);
      // Give the largest builds a continuous rib-to-waist curve in profile.
      // Leave the belt width and hand targets unchanged.
      const barrel=clamp((sb-1.1)*6,0,1)*Math.abs(fx_);
      const bellyX=shift+fx_*(.143+.065*weight)+lag*.36;
      const bellyY=.123+sag-inhale+load*.76+.042*fullness;
      ctx.lineJoin='round';ctx.lineCap='round';
      ctx.save();ctx.translate(shift,.767);wrapBase(w,sb);ctx.restore();
      ctx.beginPath();ctx.moveTo(neck,crest);
      for(const side of [1,-1]){
        const front=Math.max(0,fx_*side), shoulder=lead+side*(chest+.071*barrel);
        const gut=shift+side*hip*(1+(.102-.069*barrel)*front+.024*fullness), hem=shift+side*hip*.91;
        const slope=lead+side*chest*.602;
        const slopeY=-.794+.032*front-.072*force+tuck*.19;
        if(side===1) {
          ctx.bezierCurveTo(neck+.288,crest,neck+.295,slopeY-.107,slope,slopeY);
          ctx.bezierCurveTo(lead+chest*.82,slopeY+.083,shoulder-.071,-.556,shoulder,-.389);
          ctx.bezierCurveTo(shoulder+.068,-.226,gut,-.13,gut,bellyY);
          ctx.bezierCurveTo(gut,.45,hem,.778,shift+.51,.92);
          ctx.quadraticCurveTo(shift,1.16,shift-.51,.92);
        } else {
          ctx.bezierCurveTo(hem,.778,gut,.45,gut,bellyY);
          ctx.bezierCurveTo(gut,-.13,shoulder-.068,-.226,shoulder,-.389);
          ctx.bezierCurveTo(shoulder+.071,-.556,lead-chest*.82,slopeY+.083,slope,slopeY);
          ctx.bezierCurveTo(neck-.295,slopeY-.107,neck-.288,crest,neck,crest);
        }
      }
      ctx.closePath();ctx.fillStyle=skin;ctx.fill();
      const light=ctx.createRadialGradient(-.3,-.52,.1,0,0,Math.max(hip,1)*1.13);
      light.addColorStop(0,'#fff8d79e');light.addColorStop(.46,'#ffc98b22');light.addColorStop(.86,'#92352360');light.addColorStop(1,'#ffdf929e');
      ctx.fillStyle=light;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=.049;ctx.stroke();
      ctx.save();ctx.clip();
      const fold=(x,y,a,b,m,n,t=.025,c='#7638274c')=>{
        ctx.beginPath();ctx.moveTo(x,y);ctx.quadraticCurveTo(a,b,m,n);ctx.strokeStyle=c;ctx.lineWidth=t;ctx.stroke();
      };
      const volume=(x,y,rx,ry,hi,shade)=>{
        ctx.save();ctx.translate(x,y);ctx.scale(rx,ry);
        const surface=ctx.createRadialGradient(-.29,-.38,.04,0,0,1);
        surface.addColorStop(0,hi);surface.addColorStop(.56,'#ffd5a311');surface.addColorStop(.91,shade);surface.addColorStop(1,'#66251e00');
        ell(0,0,1,1,surface);ctx.restore();
      };
      // Shape the upper back and shoulders under a single high arena light.
      const edgeLight=ctx.createLinearGradient(-hip,0,hip,0);
      edgeLight.addColorStop(0,'#ffedbfbd');edgeLight.addColorStop(.096,'#fff8dd00');
      edgeLight.addColorStop(.64,'#b9341d00');edgeLight.addColorStop(.93,'#8d1d2133');edgeLight.addColorStop(1,'#ffda8375');
      ctx.fillStyle=edgeLight;ctx.fillRect(-hip-.4,-1.2,hip*2+.8,2.35);
      for(const side of [-1,1]){
        const bone=lead+side*chest*.645;
        volume(bone,-.494,.41*sc,.383,'#fff2c470','#79301c21');
        fold(bone+side*.16,-.58,bone+side*.142,-.406,bone-side*.163,-.323,.027,'#9235233e');
        fold(neck+side*.321,-.77,bone,-.72,bone+side*.137,-.524,.034,'#fff6d563');
      }
      if(fy>-.32) {
        // The fullest part of the abdomen is low, just over the mawashi.
        // Let the near flank fold into it as the wrestler turns.
        volume(bellyX,bellyY,hip*1.02,.586,'#fff4ce96','#8d352353');
        const front=clamp(fy+.33,0,1);
        const flank=bellyX-fx_*hip*.84;
        if(Math.abs(fx_)>.22){
          fold(flank,bellyY-.117,flank+.154*fx_,bellyY+.039,bellyX-.295*fx_,bellyY+.116,.031,'#81292144');
          fold(flank+.079*fx_,bellyY+.006,flank+.175*fx_,bellyY+.113,bellyX-.32*fx_,bellyY+.154,.023,'#ffecc65b');
        }
        for(const side of [-1,1]){
          const turn=side*fx_, amount=clamp(turn+.96,0,1);
          if(amount<.05)continue;
          // Fade and flatten the far side as its projected width narrows.
          ctx.save();ctx.globalAlpha*=amount;
          const x=lead+fx_*.46-side*fy*.45*sc,y=-.351+.087*turn-inhale+.035*(w.rollLoad||0)*side;
          const span=(.39+.103*front)*sc*amount;
          volume(x,y,span*1.211,.375*amount,'#ffefd465','#8b341c33');
          fold(x-span,y+.04,x-.049*amount,y+.476*amount,x+span,y+.052,.029,'#75301d65');
          fold(x-span*.68,y+.01,x,y+.37*amount,x+span*.68,y+.08,.025,'#ffedc64b');
          ell(x+(fx_*.19-side*fy*.106)*amount,y+.14,.051*amount,.034,'#98442d70');
          ctx.restore();
        }
        const n=bellyX+fx_*.774*sb,h=bellyY+.126+.101*fy;
        ell(n,h+.031,.061,.04,'#ffefc981');ell(n,h,.055,.04,'#783422a9');
      } else {
        for(const side of [-1,1]){
          const x=side*.54*sc;
          volume(x,-.347,.518,.578,'#fff1c96b','#6b30212f');
          fold(x-side*.44,-.72,x-side*.33,.055,x+.32*side,-.16);
          fold(x-side*.29,.14,x,.28,x+.32*side,.12,.022,'#8b311e39');
        }
        fold(-fx_*.15,-.82,-fx_*.32,-.24,-fx_*.1,.24);
      }
      const jaw=-.576+.71*tuck;
      const chin=ctx.createRadialGradient(neck,jaw-.125,.094,neck,jaw-.09,.574);
      chin.addColorStop(0,'#72312271');chin.addColorStop(.582,'#7424293e');chin.addColorStop(1,'#79272800');
      ell(neck,jaw-.069,.589,.415,chin);
      fold(neck-.305,jaw-.035,neck,jaw+.13,neck+.305,jaw-.035,.035,'#7e342043');
      fold(neck-.197,jaw+.049,neck,jaw+.117,neck+.189,jaw+.045,.018,'#ffdfb451');
      // A soft lower fold just above the woven belt.
      fold(-hip,.13+sag,-fx_*.097,.933+sag,hip,.134,.118,'#5f17252e');
      fold(-hip,.126,0,1.003,hip,.126,.046,'#69241450');
      ctx.restore();
      // A layered silk wrap with a continuous selvage and a glint on its lit side.
      ctx.translate(shift,0);
      const width=hip+.052, wrap=(y,drop)=>{ctx.beginPath();ctx.moveTo(-width,y);ctx.bezierCurveTo(-width*.96,y+drop*1.33,width*.96,y+drop*1.33,width,y);};
      wrap(.125,.455);ctx.bezierCurveTo(width*1.034,.257,width*.979,.33,width,.415);ctx.quadraticCurveTo(width,.505,width*.955,.597);
      ctx.bezierCurveTo(width*.85,1.18,-width*.85,1.18,-width*.96,.6);
      ctx.quadraticCurveTo(-width,.512,-width*.994,.414);ctx.bezierCurveTo(-width*.979,.33,-width*1.034,.257,-width,.125);
      ctx.closePath();ctx.fillStyle=belt;ctx.fill();
      const sheen=clamp(p.hipX*.08+lag*.62-.13*(w.rollLoad||0),-.16,.16);
      const silk=ctx.createLinearGradient(-width+sheen,0,width+sheen,0);
      silk.addColorStop(0,'#190c2a8a');silk.addColorStop(.21,'#fff6be54');silk.addColorStop(.49,'#fff1af05');silk.addColorStop(.87,'#19052158');silk.addColorStop(1,'#fff19d44');
      ctx.fillStyle=silk;ctx.fill();ctx.strokeStyle=OUT;ctx.lineWidth=.045;ctx.stroke();
      ctx.save();ctx.clip();
      // Overlapping windings with a dark welt, a narrow contrasting selvage
      // and tapered pressure folds pulled toward each side of the knot.
      for (const [y,line,col] of [[.165,.078,'#26102b7c'],[.216,.034,'#fff2abc9'],[.268,.018,'#29102a76'],[.491,.047,'#1a092393'],[.528,.022,'#fce4aeb1'],[.572,.042,'#250c2274']]){
        wrap(y,.461);ctx.strokeStyle=col;ctx.lineWidth=line;ctx.stroke();
      }
      for(const sign of [-1,1]){
        ctx.save();ctx.scale(sign,1);
        ctx.beginPath();ctx.moveTo(width,.258);
        ctx.quadraticCurveTo(.817*width,.582,.352*width,.72);
        ctx.quadraticCurveTo(.823*width,.554,.974*width,.169);
        ctx.closePath();ctx.fillStyle='#250c2d63';ctx.fill();
        fold(.86*width,.441,.707*width,.627,.485*width,.683,.025,'#fff2c376');
        ctx.restore();
      }
      beltMotif(ctx,w.pattern,t=>{
        // Invert the belt's cubic at equal screen-space intervals. Its sides
        // turn away more sharply than an ellipse and would clip the motif.
        const x=(2*t-1)*.939;
        let v=x*.81;
        for(let n=0;n<3;n++)v-=(v*(1.47-.47*v*v)-x)/(1.47-1.41*v*v);
        return {x:width*x,y:.384+.452*(1-v*v)};
      },.933,belt);
      ctx.restore();
      const front=p.hipY>=0, kx=p.hipX*(front?1:-1)*hip*.91, ky=.48+Math.abs(p.hipY)*.353;
      ctx.translate(kx,ky);ctx.rotate(-p.hipX*(front?1:-1)*.385);
      if(front)ctx.scale(.39+.61*Math.abs(p.hipY),1);
      if(front&&w.sek) {
        const sway=clamp(lag*1.7-(w.vx||0)*.06+p.rot*.32,-.46,.46);
        for(let i=-2;i<=2;i++){
          const x=i*.085,dx=sway+Math.sin(time*5+i*.5)*(.024+Math.abs(load)*.4);
          const hang=.53-Math.abs(i)*.026-.31*sway*sway-load*.53;
          ctx.beginPath();ctx.moveTo(x,.08);ctx.quadraticCurveTo(x+dx*.28,.27,x*1.32+dx,hang);
          ctx.strokeStyle=OUT;ctx.lineWidth=.062;ctx.stroke();ctx.strokeStyle=w.colL||belt;ctx.lineWidth=.03;ctx.stroke();
        }
      }
      if(front) {
        ctx.fillStyle=w.colD||belt;ctx.fillRect(-.14,-.155,.28,.32);
        ctx.strokeStyle='#ffe2a392';ctx.lineWidth=.025;ctx.strokeRect(-.14,-.155,.28,.32);
        ell(0,0,.1,.1,'#ffd986',OUT,.024);
        ell(0,0,.066,.066,w.colD||belt);
        for(let i=0;i<4;i++){
          ctx.rotate(Math.PI/2);
          ell(.035,0,.029,.022,'#ffe8a8');
        }
      }else rearTie(w,0,1,Math.abs(p.hipY));
      ctx.restore();
      // A moving shoulder turns under a steadier gaze. The chin tucks into a charge,
      // then lifts with the release. Use the same three-axis skull frame as the fall.
      const gaze=.65*shoulder, neckX=lerp(fx_,Math.cos(w.face),gaze),neckY=lerp(fy,Math.sin(w.face),gaze)+.84;
      const l=hyp(neckX,neckY)||1, nx=neckX/l,ny=neckY/l;
      const pitch=clamp(.082*weight+.065*force-.1*p.settle+.09*(w.bowK||0)-.062*(w.lifted>0)+.5*load,-.12,.21);
      const sin=Math.sin(pitch),cos=Math.cos(pitch);
      head3(p.hx,p.hy+br*(-.04*force+.019*weight),p.hr,[nx*cos,ny*cos,-sin],[-ny,nx,0],[nx*sin,ny*sin,cos],w,false);
    });
  }
  // Pose both wrestlers before solving hand contacts against the other's belt.
  // The studio's turned surfaces, rigged in ring coordinates. One transparent
  // layer inside the broadcast canvas keeps clips, camera and FX in sync.
  let fightLayer;
  function makeFightLayer() {
    if (typeof WebGLRenderingContext === 'undefined') return null;
    const layer=document.createElement('canvas');
    const gl=layer.getContext('webgl',{alpha:true,depth:true,antialias:true});
    const inst=gl?.getExtension('ANGLE_instanced_arrays');
    if(!inst)return null;
    layer.addEventListener('webglcontextlost',e=>e.preventDefault());
    layer.addEventListener('webglcontextrestored',()=>{fightLayer=undefined;});
    const program=gl.createProgram();
    function compile(kind,src){
      const sh=gl.createShader(kind);
      gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);gl.deleteShader(sh);
    }
    compile(gl.VERTEX_SHADER,`
      attribute vec3 pos,normal,center,X,Y,Z,rgb;
      attribute float motif;
      uniform vec2 size;
      uniform float outline;
      uniform vec4 contacts[6];
      varying vec3 n,col,local;
      varying float pattern;
      // Skin each limb as a single ring mesh over the two bones. The rings
      // swing through the joint on a common bend axis, with a softer crease
      // on the inside of the elbow and a round cap on the outside.
      vec3 skinLimb(){
        vec3 a=X-center,b=Y-X;
        float la=max(.001,length(a)),lb=max(.001,length(b));
        vec3 u=a/la,v=b/lb;
        vec3 hinge=cross(u,v);
        if(dot(hinge,hinge)<.00001)
          hinge=cross(u,abs(u.z)<.8?vec3(0.,0.,1.):vec3(1.,0.,0.));
        hinge=normalize(hinge);
        float t=pos.y,r=Z.x;
        float turn=smoothstep(.57,1.43,t);
        vec3 tangent=normalize(mix(u,v,turn)+.0001*hinge);
        // Round the centre line through flexed elbows and knees. Both end
        // points stay locked to the solved hand and planted foot.
        float k=max(0.,.34-abs(t-1.));
        vec3 base=center+a*min(t,1.)+b*max(t-1.,0.)+(b-a)*(k*k/1.36);
        if(t<0.)base=center+u*(r*t);
        if(t>2.)base=Y+v*(r*(t-2.));
        float bend=1.-max(0.,dot(u,v));
        float inside=bend*4.*turn*(1.-turn)*max(0.,normal.x);
        vec3 radial=cross(hinge,tangent);
        vec3 side=radial*normal.x+hinge*normal.z;
        float slope=normal.y*r/(t<0.||t>2.?r:(t<1.?la:lb));
        n=normalize(side-tangent*slope);
        return base+r*(hinge*pos.z+radial*pos.x*(1.-.36*inside));
      }
      void main(){
        vec3 p;
        if(motif< -1.5){
          p=skinLimb();
        }else{
          p=center+mat3(X,Y,Z)*pos;
          // Inverse transpose, including mirrored and sheared joints.
          vec3 a=cross(Y,Z);
          n=normalize(mat3(a,cross(Z,X),cross(X,Y))*normal*sign(dot(X,a)));
        }
        p.xy+=n.xy*outline;
        p.z-=outline*32.;
        gl_Position=vec4(p.x*2./size.x-1.,1.-p.y*2./size.y,-p.z/4096.,1.);
        col=rgb; local=pos; pattern=motif;
        if(motif== -1.){
          // Short-range shadows from the chins and palms. Coordinates are
          // in camera space so a hand behind a back cannot shade the chest.
          float shade=0.;
          for(int i=0;i<6;i++){
            vec4 c=contacts[i];
            vec3 delta=c.xyz-p;
            float falloff=1.-smoothstep(.52,1.,length(delta)*c.w);
            shade+=falloff*smoothstep(-.28,.37,dot(delta,n)*c.w);
          }
          col*=1.-vec3(.19,.25,.23)*min(1.,shade);
        }
      }`);
    compile(gl.FRAGMENT_SHADER,`
      precision mediump float;
      uniform highp float outline;
      varying vec3 n,col,local;
      varying float pattern;
      void main(){
        if(outline>0.){gl_FragColor=vec4(.18,.107,.139,1.);return;}
        vec3 N=normalize(n),L=normalize(vec3(-.48,-.78,.68));
        float key=dot(N,L);
        vec3 base=col;
        if(pattern< -1.5){
          // The inside of a flexed joint and the shoulder catch less sky.
          base*=.89+.11*smoothstep(-.32,.32,local.y);
          base*=1.-.105*max(0.,local.x)*(1.-smoothstep(.0,.18,abs(local.y-1.)));
        }else if(pattern<-.5){
          float h=local.y, x=abs(local.x);
          float chest=smoothstep(.04,.55,local.z);
          float fold=(1.-smoothstep(.0,.068,abs(h-.659-.25*(x-.29)*(x-.29))))
            *smoothstep(.035,.34,x)*(1.-smoothstep(.62,.91,x));
          float neck=smoothstep(.89,1.21,h)*(1.-smoothstep(.24,.79,x));
          float side=smoothstep(.66,.95,x)*smoothstep(.23,.77,h);
          float waist=1.-smoothstep(.15,.32,h);
          float navel=1.-smoothstep(.012,.048,length(vec2(x,1.46*(h-.409))));
          float back=(1.-smoothstep(.0,.138,x))*smoothstep(.32,.84,h)*smoothstep(.11,.75,-local.z);
          base*=1.-.28*neck-.16*side-.18*waist-.085*back-chest*(.086*fold+.29*navel);
          base+=vec3(.036,.021,.009)*chest*(1.-smoothstep(.07,.35,abs(h-.46)));
        }
        if(pattern>3.5){
          float part=atan(local.x,local.z+.22*local.y);
          float arc=local.y-.17*local.z;
          float streak=.5+.5*cos(26.*part);
          float gloss=1.-smoothstep(.0,.119,abs(arc-.702-.013*streak));
          base+=vec3(.102,.088,.14)*gloss*(.4+.6*streak);
          base*=.96+.095*streak;
        }else if(pattern>0.){
          float u=atan(local.x,local.z)*3.1831;
          float v=local.y;
          float d=abs(v)-.23;
          if(pattern<1.5){
            float wave=length(vec2(fract(u)-.5,(v+.36)*.48));
            d=min(abs(wave-.44),abs(wave-.25))-.051;
          }else if(pattern<2.5){
            d=abs(abs(fract(u)-.5)+abs(v)*.49-.39)-.07;
          }
          d=min(d,abs(abs(v)-.758)-.022);
          base=mix(base,vec3(1.,.86,.54),1.-smoothstep(-.02,.045,d));
        }
        float rim=pow(1.-clamp(N.z,0.,1.),3.);
        base*=mix(vec3(.58,.43,.48),vec3(1.06,1.02,.98),.6*smoothstep(-.54,.36,key)+.4*max(0.,key));
        base+=.19*rim*vec3(1.,.74,.44)*max(0.,N.x+.24);
        base+=vec3(.11,.09,.067)*pow(max(0.,dot(N,normalize(L+vec3(0.,0.,1.)))),22.);
        gl_FragColor=vec4(mix(vec3(.18,.09,.105),base,.66+.34*smoothstep(.01,.26,N.z)),1.);
      }`);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);gl.enable(gl.DEPTH_TEST);
    const size=gl.getUniformLocation(program,'size'),outline=gl.getUniformLocation(program,'outline');
    const shadows=gl.getUniformLocation(program,'contacts[0]'),contactData=new Float32Array(24);
    function contactAt(i,c,r){
      contactData.set(c,i*4);contactData[i*4+3]=1/Math.max(1,r);
    }
    const vertices=[],indices=[],groups=[];
    // Profile entries are height, width and thickness. Share one index buffer
    // for skin, cloth and the two levels of detail used by smaller features.
    function lathe(profile,slices,capacity){
      const start=indices.length;
      profile.forEach(([h,w,d],j)=>{
        const [lo,x0,z0]=profile[Math.max(0,j-1)], [hi,x1,z1]=profile[Math.min(profile.length-1,j+1)];
        for(let i=0;i<slices;i++){
          const a=TAU*i/slices,x=Math.sin(a),z=Math.cos(a);
          const k=vertices.length/6, next=i===slices-1?k-i:k+1;
          vertices.push(w*x,h,d*z,x*d*(hi-lo),-x*x*d*(x1-x0)-z*z*w*(z1-z0),z*w*(hi-lo));
          if(j)indices.push(k-slices,next-slices,k,k,next-slices,next);
        }
      });
      const group={start,count:indices.length-start,data:new Float32Array(capacity*16),used:0};
      groups.push(group);return group;
    }
    function sphere(n,capacity){
      return lathe(Array.from({length:n+1},(_,i)=>{
        const a=(i/n-.5)*(Math.PI-.001);
        return [Math.sin(a),Math.cos(a),Math.cos(a)];
      }),2*n,capacity);
    }
    // Sculpt the non-circular surfaces once. The seam shares its normals,
    // including when a ring changes height around the skull or rib cage.
    function sculpt(rows,slices,surface) {
      const start=vertices.length;
      const group=lathe(Array.from({length:rows},(_,i)=>[i,1,1]),slices,2);
      const index=(j,i)=>start+6*(j*slices+(i+slices)%slices);
      for(let j=0;j<rows;j++)for(let i=0;i<slices;i++){
        const a=TAU*i/slices, k=index(j,i);
        const p=surface(j/(rows-1),Math.sin(a),Math.cos(a));
        for(let c=0;c<3;c++)vertices[k+c]=p[c];
      }
      for(let j=0;j<rows;j++)for(let i=0;i<slices;i++){
        const dx=index(j,i+1),sx=index(j,i-1),dy=index(Math.min(rows-1,j+1),i),sy=index(Math.max(0,j-1),i);
        const a=[0,1,2].map(c=>vertices[dx+c]-vertices[sx+c]);
        const b=[0,1,2].map(c=>vertices[dy+c]-vertices[sy+c]);
        const k=index(j,i)+3;
        for(let c=0;c<3;c++){
          const u=(c+1)%3,v=(c+2)%3;
          vertices[k+c]=a[u]*b[v]-a[v]*b[u];
        }
      }
      return group;
    }
    const fine=sphere(14,384),small=sphere(7,384);
    const soft=x=>Math.exp(-x*x);
    const trunk=sculpt(31,44,(t,x,z)=>{
      const h=1.71*t-.34,l=Math.abs(x),front=Math.max(0,z);
      const waist=soft((h-.36)/.56),shoulders=soft((h-.93)/.26);
      const low=soft((h+.42)/.20),high=soft((h-1.45)/.27);
      const pec=soft((l-.41)/.34)*soft((h-.84-.095*l)/.18);
      const hollow=soft(x/.16)*soft((h-.99)/.24);
      const span=.778+.223*waist+.185*shoulders-.384*low-.465*high;
      const depth=.761+.24*waist+.055*shoulders-.33*low-.38*high;
      const belly=.058*soft((h-.374)/.27)*front;
      const ribs=front*(.112*pec-.048*hollow);
      const back=Math.min(0,z)*(.089*soft((l-.41)/.37)*shoulders-.05*hollow);
      return [span*x,h,depth*z+belly+ribs+back];
    });
    const hairCap=sculpt(14,44,(t,x,z)=>{
      const hairline=.64*z-.044+.09*soft((Math.abs(x)-.52)/.26)-.109*soft((z-.29)/.16);
      const a=lerp(hairline,1.569,t),w=Math.cos(a)*(1.039+.029*Math.sin(t*Math.PI));
      return [w*x,1.083*Math.sin(a),w*z-.056*(1-z)];
    });
    // Two longitudinal coordinates per bone and rounded end caps. Negative
    // and >2 positions measure cap length in radii, independent of stride.
    function limbProfile(profile){
      const group=lathe(profile.map(([t,r])=>[t,r,r]),20,4);
      const start=vertices.length-profile.length*20*6;
      profile.forEach(([t,r],i)=>{
        const [a,ra]=profile[Math.max(0,i-1)],[b,rb]=profile[Math.min(profile.length-1,i+1)];
        for(let k=0;k<20;k++){
          const index=start+(i*20+k)*6;
          vertices[index+3]=vertices[index]/r;
          vertices[index+4]=(rb-ra)/(b-a);
          vertices[index+5]=vertices[index+2]/r;
        }
      });
      return group;
    }
    const armSkin=limbProfile([[-1.06,.01],[-.91,.56],[-.61,.92],[-.24,1.073],[0,1.11],
      [.24,1.105],[.48,1.029],[.71,.932],[.9,.891],[1,.875],[1.12,.874],[1.28,.885],
      [1.46,.835],[1.76,.708],[2,.59],[2.41,.414],[2.56,.01]]);
    const legSkin=limbProfile([[-.8,.01],[-.56,.764],[0,1.055],[.27,1.11],[.46,1.067],
      [.68,.976],[.88,.858],[1,.823],[1.11,.79],[1.35,.783],[1.52,.738],[1.75,.593],
      [1.93,.51],[2,.51],[2.21,.458],[2.39,.33],[2.46,.01]]);
    const band=lathe([[-1,.86,.86],[-.95,.982,.982],[-.8,1,1],[.8,1,1],[.96,.99,.99],[1,.88,.88]],40,32);
    const buffer=gl.createBuffer();
    function field(name,n,stride,offset,divisor){
      const loc=gl.getAttribLocation(program,name);
      gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,n,gl.FLOAT,false,stride*4,offset*4);
      inst.vertexAttribDivisorANGLE(loc,divisor);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(vertices),gl.STATIC_DRAW);
    field('pos',3,6,0,0);field('normal',3,6,3,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    ['center','X','Y','Z','rgb','motif'].forEach((name,i)=>field(name,i===5?1:3,16,3*i,1));
    const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul=(a,s)=>[a[0]*s,a[1]*s,a[2]*s];
    const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],mix=(a,b,t)=>add(a,mul(sub(b,a),t));
    const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len=a=>Math.sqrt(dot(a,a)),unit=a=>mul(a,1/(len(a)||1));
    const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
    const colors=new Map();
    function mesh(group,c,x,y,z,color,motif=0){
      let rgb=colors.get(color);
      if(!rgb){
        const hex=typeof color==='number'?color:parseInt(color.slice(1),16);
        rgb=String(color).startsWith('rgb')?color.match(/\d+/g).map(n=>n/255):[16,8,0].map(k=>((hex>>k)&255)/255);
        colors.set(color,rgb);
      }
      const t=group.data,i=group.used;
      t.set(c,i);t.set(x,i+3);t.set(y,i+6);t.set(z,i+9);t.set(rgb,i+12);t[i+15]=motif;group.used+=16;
    }
    function orb(c,x,y,z,color){
      mesh(Math.max(dot(x,x),dot(y,y),dot(z,z))>225?fine:small,c,x,y,z,color);
    }
    function ball(c,r,color){orb(c,[r,0,0],[0,r,0],[0,0,r],color);}
    function basis(axis){
      const x=unit(cross(axis,Math.abs(axis[0])<.8?[1,0,0]:[0,1,0]));
      return [x,cross(axis,x)];
    }
    function segment(a,b,r,color){
      const d=sub(b,a),v=unit(d),[x,z]=basis(v);
      if(len(d)<.01)return ball(a,r,color);
      orb(mix(a,b,.5),mul(x,r),mul(v,len(d)*.5+.64*r),mul(z,r),color);
    }

    function modelHead(w,at,r,front,right,up) {
      if (!(r>0)) return;
      const [,width,height,cheek,jaw]=faceCuts[variant(w.faceCut)];
      const [,shine,crown,hair,rim]=hairTones[w.grey?3:variant(w.hairTone)];
      const skin=w.skin||'#f9d0af', ink=0x2b1825, tr=w.trait;
      const X=mul(right,r*width), Y=mul(up,r*height), Z=mul(front,r*.96);
      const vec=(x,y,z)=>add(add(mul(X,x),mul(Y,y)),mul(Z,z));
      // All offsets and radii are in skull space, including during a throw.
      function oval(x,y,z,a,b,c,color,angle=0) {
        const cs=Math.cos(angle),sn=Math.sin(angle);
        orb(add(at,vec(x,y,z)),vec(a*cs,a*sn,0),vec(-b*sn,b*cs,0),mul(Z,c),color);
      }
      // Tangent frame at a point on the face. Keep the outer eye and cheek
      // wrapped around the silhouette when the wrestler turns into profile.
      function patch(x,y,lift,a,b,c,color,angle=0) {
        const h=Math.sqrt(1-y*y), z=Math.sqrt(h*h-x*x);
        const u=vec(z/h,0,-x/h), v=vec(-x*y/h,h,-y*z/h), n=vec(x,y,z);
        const cs=Math.cos(angle),sn=Math.sin(angle);
        orb(add(at,mul(n,1+lift)),add(mul(u,a*cs),mul(v,a*sn)),
          add(mul(v,b*cs),mul(u,-b*sn)),mul(n,c),color);
      }
      const other=w===P?E:P, standing=w.state==='stand', falling=w.state==='fall';
      const landed=falling&&w.fallT>=((w.fallKind==='flip'||w.fallKind==='over')?FLIP_T:.32);
      const focus=standing&&other&&['bout','shikiri','replay'].includes(phase);
      const hit=focus&&other.state==='stand'&&other.pose?.stroke;
      const contact=hit&&hit.shoulder>.72&&['both','nape','chin','chest'].includes(hit.profile.target)
        &&hyp(w.x-other.x,w.y-other.y)<1.42;
      const hurt=standing&&(contact||w.stagger>0||w.lifted>0||w.open>0);
      const air=(falling&&!landed)||(focus&&w.outT&&time-w.outT<.58);
      const effort=standing&&(w.armT>0||w.kickT>0||w.pose?.stroke?.drive>.18||w.wind||w.pushing||
        (focus&&w.pose?.pressure>.68)||
        (focus&&other.state==='fall'&&other.fallT<.48)||(w.mode&&g&&g.t-w.modeT<.12));
      const joy=w.happy||w.mood==='grin', sad=downcast(w), fierce=!joy&&!sad&&(w.eyes===2||w.mood==='angry');
      const still=reducedEffects(), tired=focus?clamp(w.tired||0,0,1):0;
      const blink=still||air||effort?0:Math.max(0,1-Math.abs((time+.71*(w.side||0)+3.83)%3.83-2.33)/.104);
      const shut=landed||hurt||blink>.76||w.eyes===1||(w.happy&&time-w.happyT<.82);
      const brow=w.brows??w.shp?.brow, sparkle=w.eyes===3;
      const panda=tr==='panda', mask=panda||tr==='tanuki';

      oval(0,0,0,1,1,1,skin);
      oval(0,-.30,-.12,.93*cheek,.69+.05*jaw,.81,skin);
      mesh(hairCap,at,X,Y,Z,hair,4);
      oval(0,-.114,-.55,.875,.756,.534,rim);
      if(tr==='band'||tr==='nori') oval(0,.54,0,.957,.128,.94,tr==='band'?0xfff5df:0x173c33);
      for(const s of [-1,1]) {
        oval(s*.99,-.104,-.038,.204,.244,.152,skin,-s*.18);
        oval(s*1.04,-.104,.077,.118,.145,.056,0xc97459,-s*.18);
        oval(s*1.014,-.16,.116,.081,.07,.043,skin);
        oval(s*.925,.193,.252,.104,.314,.166,hair,s*.24);
        if(tr==='rabbit') {
          oval(s*.762,1.002,-.068,.161,.52,.14,0xffebd7,-s*.21);
          oval(s*.762,1.012,.033,.089,.386,.067,0xff94a3,-s*.21);
        } else if(tr==='cat'||tr==='fox') {
          oval(s*.77,.872,-.02,.219,.362,.157,tr==='fox'?0xe7782b:0xffe9c7,-s*.32);
          oval(s*.774,.892,.098,.109,.203,.067,tr==='fox'?0x8d4127:0xf9989c,-s*.32);
        } else if(mask||tr==='bear') {
          oval(s*.774,.78,-.124,.283,.285,.18,panda?0x281d30:0x804329);
          oval(s*.774,.795,.013,.167,.17,.071,panda?0x795f74:0xed9966);
        }
        if(mask) patch(s*.467,.052,.002,panda?.248:.297,panda?.276:.206,.04,
          panda?0x70566a:0xa25f39,s*(panda?.61:-.28));
        const x=s*.431, y=sad?.022:.064, lift=mask?.048:.012;
        if(shut) {
          const bend=joy||hurt?-.35:.26;
          for(const i of [-1,1]) patch(x+.069*i,y,lift,.093,.038,.029,ink,i*bend);
        } else {
          const wide=sparkle?1.13:1;
          const open=(air?1.13:effort?.75:fierce?.78:joy?.85:1-.18*tired)*(1-blink);
          patch(x,y,lift,.148*wide,.178*wide*open,.073,ink,fierce?s*.22:0);
          const glint=(sparkle?.056:.045)*Math.min(1,open*1.55);
          patch(x-.037,y+.053*open,lift+.065,glint,glint,.023,0xfffbed);
          if(sparkle) patch(x+.054,y-.048*open,lift+.062,.03,.03,.021,0xffdc89);
        }
        if(!landed&&(brow||sad||fierce||effort||focus)) {
          const tilt=sad?-.37:joy||air?-.13:fierce||brow===3?.36:effort?.23:.09;
          patch(s*.443,air||hurt||mask?.39:effort?.292:.336,.019,.148,
            brow===2?.06:brow===3?.048:.035,.032,ink,s*tilt);
        }
        if(w.blush!==0) {
          patch(s*.615,-.204,.002,effort?.233:.207,.096,.031,effort?0xf06e63:0xf88d82);
          patch(s*.592,-.176,.03,.052,.019,.012,0xffc2aa);
        }
        if(tr==='powder'||tr==='boss') patch(s*.62,-.218,.035,.188,.076,.021,0xfff2db);
        if(w.mark===1) {
          for(const [dx,dy] of [[-.066,.022],[.021,-.045],[.068,.038]])
            patch(s*(.618+dx),-.22+dy,.052,.025,.025,.017,0x713726);
        } else if(w.mark===2) {
          for(const i of [-1,1]) patch(s*.637,-.217+i*.049,.052,.12,.023,.018,0xb03938,s*.21);
        } else if(w.mark===3&&s===1) patch(.55,-.3,.034,.043,.043,.029,ink);
        if(tr==='cat'||tr==='fox')
          for(const i of [-1,1]) patch(s*.713,-.253+i*.054,.044,.135,.018,.016,ink,s*i*.21);
      }
      patch(0,-.138,.004,.121,.078,.092,skin);
      patch(-.03,-.11,.091,.038,.019,.012,0xffe3be);
      if(joy) {
        patch(0,-.424,.013,.189,.122,.04,0x672538);
        patch(0,-.475,.045,.116,.05,.019,0xff8b92);
      } else if(air||hurt||(!effort&&!sad&&!landed&&tired>.16)) {
        const breath=still?0:Math.sin(time*8.5+(w.side||0));
        patch(0,-.421,.014,.094,hurt?.063:air?.119:.042+tired*(.058+.034*breath),.034,0x682a38);
      } else {
        const bend=landed||sad||w.mood==='angry'?-.32:effort?.035:focus?.245:.35;
        for(const i of [-1,1]) patch(i*.078,-.417,.012,.109,effort?.042:.034,.025,ink,i*bend);
      }

      // Anchor the tie to the crown. Only the folded end and its charm trail a hit.
      const fan=w.hair===1, high=w.hair===2, back=high?-.14:fan?-.24:-.31;
      const rebound=falling?Math.sin(w.fallT*17)*Math.exp(-w.fallT*3):0;
      const snap=still?0:falling?.12*rebound:clamp(((w.lagx||0)-(w.vhx||0))*.51/r,-.145,.145);
      const bob=still?0:falling?.11*rebound:clamp((w.sqv||0)*.033-(w.plantLoad||0)*.071,-.11,.11);
      const dx=snap*right[0], dz=snap*front[0], top=1.234+bob*.63;
      oval(0,1.044,back,.238,.235,.233,hair);
      oval(0,1.138,back,.256,.068,.256,0xf8b74e);
      const z=back+dz+(high?0:fan?.108:.262);
      if(fan) {
        for(let i=-3;i<=3;i++)
          oval(dx+.131*i,top+.094-.012*i*i,z,.132,.239,.184,i%2?rim:hair,-i*.235);
      } else if(high) {
        oval(dx,top+.167,z,.342,.304,.325,hair);
        oval(dx-.096,top+.34,z+.244,.138,.04,.051,shine,.29);
      } else {
        oval(dx,top,z-.087,.335,.167,.411,hair);
        for(let i=-2;i<=2;i++) oval(dx+i*.134,top,z+.167,.102,.143,.225,i%2?rim:hair);
      }
      const tip=top+(high?.464:fan?.326:.155);
      if(tr==='mikan'||tr==='yuzu'||tr==='peach') {
        oval(dx,tip+.148,z,.253,.218,.235,tr==='peach'?0xff94ad:tr==='yuzu'?0xffdd31:0xff9416);
        oval(dx-.084,tip+.237,z+.194,.058,.029,.022,0xfff5c6,.42);
        oval(dx+.107,tip+.377,z,.161,.069,.091,0x53b769,.49);
      } else if(tr==='dango') {
        oval(dx,tip+.09,z,.452,.021,.021,0xc38647);
        for(let i=-1;i<=1;i++) oval(dx+i*.255,tip+.09,z,.144,.15,.146,[0xff99b7,0xfff6cd,0x98d476][i+1]);
      } else if(tr==='leaf'||tr==='stem') {
        for(const i of [-1,1]) oval(dx+.119*i,tip+.092,z,.206,.104,.104,i>0?0x60be68:0x378751,i*.65);
      }
    }

    // Camera coordinates are screen pixels, with positive Z toward the seats.
    const up=[0,-.866,.5],ground=[0,.5,.866];
    const axis=(x,y,z=0)=>[x,.5*y-.866*z,.866*y+.5*z];
    const off=(c,x,a,y,b,z,d)=>add(add(c,mul(x,a)),add(mul(y,b),mul(z,d)));
    function rig(w,o){
      const p=w.pose,r=p.br,f=p.fall,z0=(w.y-camy)*S*.866;
      const width=waistScale(w), chest=(w.shp?.chest||1)*(w.wide||1);
      const breadth=(width*.63+chest*.37);
      if(f){
        const at=v=>[f.X(v),f.Y(v),z0+r*(v[1]*.866+v[2]*.5)];
        const front=axis(...f.fw),side=axis(...f.rt),top=axis(...f.upv);
        return {w,p,r,at,width,breadth,front,side,top,bf:front,bs:side,
          belt:mix(at(f.hoops[0]),at(f.hoops[16]),.5),shoulder:at(f.chest),
          head:at(f.items.find(it=>it.tag==='H').q),depth:.78*r*width};
      }
      const front=axis(p.fx,p.fy),side=axis(p.rx,p.ry),bf=axis(p.hipX,p.hipY),bs=axis(-p.hipY,p.hipX);
      const anchor=(x,y,dy)=>{
        const pt=bodyPoint({x,y},p);
        return [pt.x,pt.y,z0+dy*.866+(p.b.y-pt.y+.5*dy)*.577];
      };
      const lean=(w.ly||0)*S*1.6;
      let belt=anchor(p.cx,p.cy+.46*r,lean*.72);
      let shoulder=anchor(p.cx,p.cy-.48*r*p.sqy,lean);
      let head=anchor(p.hx,p.hy,lean+p.fy*.18*r);
      // Press through the collar while a belt grip settles. The feet stay on
      // the clay and the contact solver keeps the two heads apart. Derive the
      // pose from the current state so a replay can seek into the clinch.
      if(w.launched && o.launched && w.state==='stand' && o.state==='stand' &&
         !w.outT && !o.outT && !w.lifted && !p.prize && !w.happy && !o.happy){
        const age=h=>h?.g?clamp((h.age||0)/.28,0,1):0;
        const set=Math.max(age(w.hr),age(w.hl),age(o.hr),age(o.hl));
        const near=clamp((1.19-hyp(w.x-o.x,w.y-o.y))/.38,0,1);
        const pressure=p.pressure=near*(.31+.69*set)*(1-.62*(p.stroke?.drive||0));
        const low=pressure*(1-.45*w.h);
        shoulder=off(shoulder,front,.129*r*low,up,-.064*r*low,side,0);
        head=off(head,front,.192*r*low,up,-.145*r*low,side,.073*r*low);
      }
      if(o.state==='fall'&&!p.carry){
        const follow=finFollow(finProfile(o.fallKind,o.fallTech),o.fallT),dir=o.pose.b.x>=p.b.x?1:-1;
        const tip=(q,k)=>add(q,[dir*r*(follow.step+k*follow.ang),r*follow.dip,0]);
        belt=tip(belt,.15); shoulder=tip(shoulder,.85);head=tip(head,1.24);
      }
      return {w,p,r,width,breadth:breadth*p.sqx,front,side,bf,bs,belt,shoulder,head,depth:.755*r*width*p.sqx};
    }
    function settlePair(a,b){
      if(a.at||b.at)return;
      const v=unit(axis(a.w.x-b.w.x,a.w.y-b.w.y));
      // Squash against a shared contact plane, then let the planted lower
      // body take up the remaining displacement. The sim never reads this.
      const gap=dot(sub(a.belt,b.belt),v),total=a.depth+b.depth;
      const compression=clamp((total-gap)/total,0,.13);
      a.depth*=1-compression;b.depth*=1-compression;
      function separate(key,d){
        const push=Math.max(0,d-dot(sub(a[key],b[key]),v));
        const share=b.w.mass/(a.w.mass+b.w.mass);
        a[key]=add(a[key],mul(v,push*share));
        b[key]=add(b[key],mul(v,-push*(1-share)));
      }
      separate('belt',a.depth+b.depth);
      separate('shoulder',.87*(a.depth+b.depth));
      separate('head',(a.r+b.r)*.535);
    }
    function body(m){
      const {w,p,r,width,breadth,front,side,top,belt,bf,bs,depth,head,shoulder}=m;
      const skin=w.skin,cloth=w.color,spine=sub(shoulder,belt),u=top||unit(spine);
      const normal=top||unit(mix(up,u,.42)), across=unit(mix(side,bs,.45));
      const face=top?front:unit(cross(across,u));
      mesh(trunk,belt,mul(across,breadth*r*.96),spine,mul(face,depth),skin,-1);
      const neck=mix(head,shoulder,.49);
      segment(shoulder,neck,.438*r,skin);
      ball(neck,.388*r,skin);
      // Wrapped mawashi, back knot, front panel and individual sagari.
      const place=(x,y,z)=>off(belt,bs,r*x,normal,r*y,bf,depth*z);
      // The belt follows the torso even on broad-chested, narrow builds.
      const clothW=Math.max(.98*width,.949*breadth)*r;
      mesh(band,belt,mul(bs,clothW),mul(normal,.188*r),mul(bf,1.055*depth),cloth,w.pattern||0);
      for(const s of [-1,1]){
        mesh(band,place(0,s*.16,0),mul(bs,clothW*1.008),mul(normal,.026*r),mul(bf,1.06*depth),s<0?w.colD:w.colL);
        orb(place(.125*s,0,-1.035),mul(bs,.186*r),mul(normal,.114*r),mul(bf,.13*r),cloth);
      }
      orb(place(0,-.215,.46),mul(bs,.31*r),mul(normal,.33*r),mul(bf,.52*r),cloth);
      if(w.sek)for(let i=-3;i<=3;i++){
        const swing=Math.sin(time*6+i*.3+w.side)*clamp(hyp(w.vx,w.vy)*.029,0,.12);
        segment(place(i*.069,-.06,1.06),place(i*.105+swing,-.51+Math.abs(i)*.026,1.11+swing),.023*r,i%2?cloth:0xf5bf62);
      }
      // Lift the gaze into the opponent, even when the shoulders dip.
      const look=top?front:unit(add(front,mul(ground,.57*Math.abs(p.fx))));
      const headUp=top||unit(add(mix(up,u,.28),mul(look,-.20+(p.prize?.nod||0)+.186*(p.pressure||0))));
      const eyeAxis=top?mul(side,-1):unit(cross(look,headUp));
      modelHead(w,head,r*RIKISHI_HEAD,unit(cross(headUp,eyeAxis)),eyeAxis,headUp);
    }
    function leg(m,a,j,b,toe,s){
      const {w,r,top}=m,t=r*.393*(w.shp?.leg||1);
      mesh(legSkin,a,j,b,[t,0,0],w.skin,-2);
      const across=unit(cross(toe,top||up)),vertical=unit(cross(across,toe));
      const heel=add(b,mul(vertical,-.065*r));
      orb(add(heel,mul(toe,.117*r)),mul(across,.276*r),mul(vertical,.162*r),mul(toe,.397*r),w.skin);
      orb(add(heel,mul(toe,.256*r)),mul(across,.294*r),mul(vertical,.147*r),mul(toe,.267*r),w.skin);
      for(let i=-2;i<=2;i++){
        const tip=off(heel,across,i*s*.103*r,vertical,-.062*r,toe,(.447-.021*i-.008*i*i)*r);
        orb(tip,mul(across,r*(i===-2?.085:.063)),mul(vertical,(.089-i*.006)*r),mul(toe,(.134-i*.009)*r),w.skin);
      }
    }
    function arm(m,a,j,b,open,s,grip){
      const {w,r,side,front}=m,t=r*.289*(.74+.26*(w.shp?.chest||1));
      contactAt((w===P?2:4)+(s===1?1:0),b,.53*r);
      const v=unit(sub(b,j)),[x,z]=basis(v);
      mesh(armSkin,a,j,b,[t,0,0],w.skin,-2);
      if(w.wraps!==0&&len(sub(b,j))>.26*r){
        const cloth=grip?(grip==='in'?0xffcc54:0x56a4fc):w.wraps===3?w.color:w.wraps===2?0x25344a:0xfff0d7;
        mesh(band,add(b,mul(v,-.237*r)),mul(x,.239*r),mul(v,.103*r),mul(z,.239*r),cloth);
      }
      const lateral=unit(cross(v,Math.abs(dot(v,side))>.91?front:side)),palm=unit(cross(lateral,v));
      orb(b,mul(lateral,.213*r),mul(v,.22*r),mul(palm,.165*r),w.skin);
      for(let i=0;i<4;i++){
        const curl=grip?1:1-open;
        const span=(i-1.5)*(.079+.028*open);
        const reach=.158+.108*open-.012*Math.abs(i-1);
        const finger=off(b,lateral,span*r,v,reach*r,palm,-(.037+.039*curl)*r*s);
        const flex=(.11+.081*open-.009*Math.abs(i-1))*r;
        orb(finger,mul(lateral,.058*r),mul(v,flex),mul(palm,.083*r),w.skin);
        if(grip){
          const hook=off(finger,lateral,0,v,.028*r,palm,-.093*r*s);
          orb(hook,mul(lateral,.052*r),mul(v,.075*r),mul(palm,.088*r),w.skin);
        }
      }
      ball(off(b,lateral,-s*.164*r,v,.006*r,palm,-s*.072*r),.104*r,w.skin);
    }
    // A two-link solve keeps wrists on a moving belt while elbows swing
    // around the ribs. Project the bend direction perpendicular to the limb.
    function joint(a,b,pole,length){
      const d=sub(b,a),n=unit(d),bend=unit(sub(pole,mul(n,dot(pole,n))));
      return add(mix(a,b,.5),mul(bend,Math.sqrt(Math.max(0,length*length-dot(d,d)*.25))));
    }
    function limbs(m,o){
      const {w,p,r,front,side,belt,bs,shoulder,at}=m;
      if(at){
        for(const {cap:c} of p.fall.items){
          if(!c)continue;
          if(c.leg)leg(m,at(c.a),at(c.j),at(c.b),unit(axis(...c.toe)),c.s);
          else arm(m,at(c.a),at(c.j),at(c.b),c.open,c.s);
        }
        return;
      }
      p.palms={};
      for(const k of ['l','r']){
        const s=k==='r'?1:-1,hd=hand(w,k),f=footPt(w,o.w,k,true);
        const foot=proj(f.x,f.y,f.z);
        const hip=add(belt,mul(bs,s*.481*r));
        const ankle=add([foot.x,foot.y,(f.y-camy)*S*.866+(f.z||0)*S*.5],mul(up,.202*r));
        const step=w.ft[k],stride=clamp(step.t,0,1);
        const roll=step.t<0?0:-.36*Math.sin(stride*TAU)*Math.min(1,(f.z||0)*22);
        const toe=unit(add(add(m.bf,mul(bs,s*.34)),mul(up,roll)));
        const knee=joint(hip,ankle,add(toe,mul(bs,s*.56)),.748*r);
        leg(m,hip,knee,ankle,toe,s);
        const thrust=p.stroke&&p.stroke.side===k?p.stroke.drive:0;
        const sh=off(shoulder,side,s*.806*r*m.breadth,front,.115*r*thrust,up,-.047*r*thrust);
        // Start a push from guard. The 3D target is solved below, after compression.
        const press=handPress(w,k), armLength=.745*r;
        const guard=p.stroke?.profile.target==='chest' && p.stroke.side!==k &&
          !hd.g && !hd.reach && !hd.mk && !w.ott?.[k] && w.pin!==k;
        const hand2=bodyPoint(press||guard?handGuard(p,k):handPt(w,o.w,k),p);
        let wrist=[hand2.x,hand2.y,sh[2]+r*(.64*front[2]+.15*side[2]*s-.25)];
        let open=w.launched?.51:0;
        if(p.prize&&k==='r'){
          // Sweep across the body in depth as well as in screen space.
          const a=p.prize;
          open=a.open;
          sh[0]+=front[0]*r*.14*a.cut;
          sh[1]+=r*.1*a.cut;
          wrist[2]=lerp(wrist[2],shoulder[2]+side[2]*r*(.36+.49*a.across)-.13*r*a.cut,a.lift*(1-a.tuck));
        }else if(p.carry&&o.at){
          const working=k===p.carry.side,sign=p.carry.side==='r'?1:-1;
          const cap=o.p.fall.items.find(it=>it.cap&&!it.cap.leg&&it.cap.s===-sign).cap;
          const rim=o.p.fall.hoops[sign===1?29:3];
          wrist[2]=lerp(wrist[2],o.at(working===p.carry.shoulder?(working?cap.j:cap.a):rim)[2],p.carry.hold);
        }else if(!o.at&&w.launched&&!w.outT&&!w.happy){
          const target=p.stroke?.profile.target,inside=hd.pos==='in'||!hd.g;
          const grip=off(o.belt,o.bs,-s*o.r*o.width*(inside?.79:1.07),o.bf,o.depth*(inside?.782:.14),up,.012*o.r);
          if(hd.g||hd.reach>0||hd.mk>0){
            if(hd.mk>0&&!hd.g){
              // Keep the hand on the same side of the belt during makikae.
              const turn=clamp(1-hd.mk/.45,0,1), arc=Math.sin(Math.PI*turn);
              wrist=off(mix(add(o.belt,mul(o.bs,-s*o.r*o.width)),grip,turn),
                o.bs,-s*.21*arc*r,o.front,.24*arc*r,up,-.25*arc*r);
            }else wrist=mix(wrist,grip,hd.g?1:clamp((hd.reach||0)/.34,0,1));
            open=hd.g?0:.7;
          }else if(!press && !guard && (p.stroke||w.armT>0||w.ott?.[k]||w.pin===k)){
            // Resolve the final palm against the corrected 3D rig after
            // compression. Only the working arm extends on a single hit.
            const both=['both','clamp','belt','arch','twist'].includes(target);
            const active=p.stroke?both||p.stroke.side===k:w.armBoth||w.armSide===s;
            const pin=w.ott?.[k]||w.pin===k;
            const amount=pin?.84:!active?0:p.stroke?p.stroke.shoulder:
              Math.sin(Math.PI*clamp(w.armT/.18,0,1));
            let aim=off(o.shoulder,o.side,-s*o.r*.448,o.front,o.depth*.79,up,-o.r*.126);
            if(target==='chin')aim=off(o.head,o.front,o.r*.39,up,-o.r*.37,o.side,-s*.13*o.r);
            if(target==='nape'||target==='twist')aim=off(o.head,o.side,-s*.38*o.r,up,.23*o.r,o.front,-.16*o.r);
            if(['belt','scoop','thigh','hook','sweep','arch'].includes(target))aim=grip;
            if(target==='shoulder'||target==='clamp'||pin)
              aim=off(o.shoulder,o.side,-s*o.r*.795*o.breadth,o.front,.27*o.r,up,pin?-.24*o.r:0);
            if(target==='ankle'){
              const f=o.p.footW(OTH[k]),pt=proj(f.x,f.y,f.z);
              aim=add([pt.x,pt.y,(f.y-camy)*S*.866+(f.z||0)*S*.5],mul(up,.31*o.r));
            }
            if(target!=='draw')wrist=mix(wrist,aim,amount);
            open=.42+.51*amount;
          }else{
            // Use the same close guard at both ends of the stroke.
            if(!w.wind&&!w.stagger&&!w.open&&w.h<.62&&w.teeter<.35&&w.reachLoad<.01){
              const engage=clamp((1.47-len(sub(shoulder,o.shoulder))/(r+o.r))/.62,0,1);
              const palm=off(o.shoulder,o.side,-s*.57*o.r,o.front,.67*o.depth,up,(-.22+s*.09)*o.r);
              wrist=mix(wrist,palm,engage);open=.89;
            }
            if(press){
              const aim=off(o.shoulder,o.side,-s*.46*o.r*o.breadth,o.front,.94*o.depth,up,-.16*o.r);
              const d=sub(aim,sh),reach=len(d);
              const goal=reach>2*armLength?add(sh,mul(d,2*armLength/reach)):aim;
              wrist=mix(wrist,goal,p.stroke.shoulder);
              open=lerp(open,.96,p.stroke.shoulder);
            }
          }
        }
        const delta=sub(wrist,sh),reach=len(delta);
        const limit=press?2*armLength:2.4*r;
        if(reach>limit)wrist=add(sh,mul(delta,limit/reach));
        // When two arms share one flank, route the outside elbow over
        // the inside forearm while each hand stays at its own belt point.
        const opposite=hand(o.w,OTH[k]);
        const crossed=hd.g && opposite.g && hd.pos!==opposite.pos;
        const over=crossed && hd.pos==='out';
        const route=crossed?clamp(Math.min(hd.age||0,opposite.age||0)/GRIP.rampT,0,1):0;
        const settle=route*route*(3-2*route);
        const pole=add(add(mul(side,s*lerp(.94,over?1.27:.46,settle)),
          mul(up,over?lerp(-1,.46,settle):-1)),mul(front,-.34));
        const reachHalf=len(sub(wrist,sh))*.5;
        const bend=over?Math.max(armLength,Math.hypot(reachHalf,.325*r*settle)):armLength;
        const elbow=joint(sh,wrist,pole,bend);
        arm(m,sh,elbow,wrist,open,s,hd.g&&hd.pos);
        p.palms[k]={x:wrist[0],y:wrist[1]};
      }
    }
    return (a,b)=>{
      if(gl.isContextLost()||W<1||H<1)return false;
      const scale=Math.min(2,Math.max(1.25,DPR),1440/Math.max(W,H));
      const width=Math.max(1,Math.round(W*scale)),height=Math.max(1,Math.round(H*scale));
      if(layer.width!==width||layer.height!==height){
        layer.width=width;layer.height=height;gl.viewport(0,0,width,height);
      }
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform2f(size,W,H);
      for(const group of groups)group.used=0;
      const ma=rig(a,b),mb=rig(b,a);
      settlePair(ma,mb);body(ma);body(mb);limbs(ma,mb);limbs(mb,ma);
      contactAt(0,ma.head,.845*ma.r);contactAt(1,mb.head,.845*mb.r);
      gl.uniform4fv(shadows,contactData);
      for(const {data,used,count,start} of groups){
        if(!used)continue;
        gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,used),gl.DYNAMIC_DRAW);
        gl.uniform1f(outline,clamp((ma.r+mb.r)*.014,1,2.4));
        inst.drawElementsInstancedANGLE(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,start*2,used/16);
        gl.uniform1f(outline,0);
        inst.drawElementsInstancedANGLE(gl.TRIANGLES,count,gl.UNSIGNED_SHORT,start*2,used/16);
      }
      if(gl.isContextLost())return false;
      ctx.drawImage(layer,0,0,W,H);
      return true;
    };
  }
  function drawFight3D(a,b){
    if(save.models==='classic')return false;
    try{
      if(fightLayer===undefined)fightLayer=makeFightLayer();
      return !!fightLayer&&fightLayer(a,b);
    }catch(err){
      fightLayer=null;
      console.warn('Switching to illustrated wrestlers',err);
      return false;
    }
  }
  function drawPair(dt,prize=null) {
    // Fists settle independently, matching the start inputs and the opponent's cadence.
    if(sk && (phase==='shikiri'||phase==='bout')){
      const local=fists0(), remote=mode==='versus'?withP2(fists0):mode==='online'?
          (gx()?{L:sk.go!=null,R:sk.go!=null}:remoteFists()):{L:sk.t>=sk.a1,R:sk.t>=sk.a2};
      for(const w of [P,E]){
        const hands=(gx()?w===E:w===P)?local:remote, k=1-Math.exp(-dt*30);
        w.setLeft=lerp(w.setLeft||0,hands.L?1:0,k);
        w.setRight=lerp(w.setRight||0,hands.R?1:0,k);
      }
    }
    stepFeet(P, dt); stepFeet(E, dt);
    P.pose=pose(P,E,prize&&dec.d.W===P?prize:null);
    E.pose=pose(E,P,prize&&dec.d.W===E?prize:null);
    for (const [w, o] of [[P, E], [E, P]]) { w._gh = 0; w.tb = tumbleView(w); if (flipBack(w)) { const f0 = w.face; w.face = f0 + Math.PI; w.pose = pose(w, o); w.face = f0; } }
    const far = P.y <= E.y ? P : E, near = far === P ? E : P;
    drawShadow(far); drawShadow(near);
    const rendered=drawFight3D(far,near),models=rendered?'3d':'classic';
    if(cv.dataset&&cv.dataset.models!==models)cv.dataset.models=models;
    if(!rendered){
      drawLegs(far, near); drawLegs(near, far); drawArms(far, near, 'far'); drawArms(near, far, 'far');
      drawBody(far); drawBody(near); drawArms(far, near, 'near'); drawArms(near, far, 'near');
    }
    drawGripHands(far,near,rendered);drawGripHands(near,far,rendered);drawTags();
    if(prize)drawPrize(prize,rendered);
    windCue(far,near);windCue(near,far);
    const recoil=.82**(dt*60), headRecoil=.8**(dt*60);
    for (const w of [P, E]) { w.vrx = (w.vrx || 0) * recoil; w.vry = (w.vry || 0) * recoil; w.vhx = (w.vhx || 0) * headRecoil; w.vhy = (w.vhy || 0) * headRecoil; w.walk += hyp(w.vx, w.vy) * dt * 9; }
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
      else if(f.k==='sweat'){
        ctx.save();ctx.globalAlpha=Math.min(1,f.life*3);
        ctx.translate(p.x,p.y);ctx.rotate(Math.atan2(f.vy*KY-f.vz*KZ,f.vx));
        const r=clamp(S*.016,1.15,2.4);
        ell(0,0,r*1.55,r,'#8eccdf','#1f49698a',.75);
        ell(.2*r,-.39*r,r*.78,r*.35,'#fff');ctx.restore();
      }
      else if(f.k==='burst'&&!reducedEffects()){
        const age=clamp(1-f.life/.3,0,1),ease=1-(1-age)**3;
        ctx.save();ctx.translate(p.x,p.y);ctx.scale(S,S*.76);
        ctx.globalAlpha=(1-age)**1.5;
        for(let n=0;n<18;n++){
          const radius=.37+ease*(.34+.11*(n%5)), length=(1-age)*(.19+.16*(n%4));
          ctx.rotate(TAU/18);ctx.beginPath();ctx.moveTo(radius,-.042);ctx.lineTo(radius+.16,.036);
          ctx.lineTo(radius+length,.013);ctx.lineTo(radius,.065);ctx.closePath();
          ctx.fillStyle=n%3?'#fff4cc':'#ffb331';ctx.fill();
        }
        ctx.restore();
      }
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
  function bar(x,y,w,v,col,rtl) {
    ctx.fillStyle='#070f1a';ctx.fillRect(x-1,y-1,w+2,8);
    ctx.fillStyle='#404254';ctx.fillRect(x,y,w,6);
    const width=w*clamp(v,0,1), start=rtl?x+w-width:x;
    ctx.fillStyle=col;ctx.fillRect(start,y,width,6);
    ctx.fillStyle='#fff8dc66';ctx.fillRect(start,y,width,1.5);
    ctx.fillStyle='#0c162b88';for(let i=1;i<5;i++)ctx.fillRect(x+w*i/5,y,1.5,6);
  }
  function deckButton(x,y,r,fill,glow) {
    ell(x,y+4,r+4,r+4,'#030c18');ell(x,y,r+3,r+3,'#08101e','#a5c3c575',1);
    ell(x,y,r,r,fill,glow||'#fbe6be',glow?3:1.5);
    const gloss=ctx.createRadialGradient(x-r*.21,y-r*.59,.05*r,x,y,r);
    gloss.addColorStop(0,'#fffcdb5a');gloss.addColorStop(.55,'#ffe1ad05');gloss.addColorStop(.93,'#30102368');gloss.addColorStop(1,'#2e152253');
    ell(x,y,r-1,r-1,gloss);
    ell(x,y,r*.88,r*.88,null,'#fff8ce45',1);
    ctx.beginPath();ctx.arc(x,y,.88*r,3.95,5.4);ctx.strokeStyle='#fff5d993';ctx.lineWidth=1.7;ctx.stroke();
  }
  const hcol = hd => hd.g ? (hd.pos === 'in' ? '#e8b93a' : '#6fb7ff') : (hd.reach > 0 || hd.mk > 0) ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.14)';
  function gripDots(w, x, y, align) { const dir = align === 'right' ? -1 : 1; text('L', x, y + 4, 10, '#fff', 'center', false); ell(x + dir * 13, y, 5, 5, hcol(dir > 0 ? w.hl : w.hr), '#fff', 1.2); ell(x + dir * 27, y, 5, 5, hcol(dir > 0 ? w.hr : w.hl), '#fff', 1.2); text('R', x + dir * 40, y + 4, 10, '#fff', 'center', false); if (dir < 0) { /* mirrored labels */ } }
  function button(b, label, sub, fill, cd, glow) {
    deckButton(b.x,b.y,b.r,fill,glow);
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
    if (!kbd || vsLayout || !g) return; let x0, w2, top, bot;
    if (wide) { x0 = SAFE.l + 12; w2 = SCR.x - 22 - SAFE.l; top = SCR.y; bot = Math.min(STK.y - STK.r - 34, FIST.y - FIST.r - 34, lefty ? BT.rel.y-BT.rel.r-26 : H); }
    else { const room = DEV.x - 24; if (room < 200) return; w2 = Math.min(300, room); x0 = Math.max(16, DEV.x - 24 - w2); top = 16; bot = H - 16; }
    if (w2 < 190) return; const LG = padOn ? LEGENDP : LEGEND, lh = clamp((bot - top - 52) / LG.length, 0, 25); if (lh < 17) return; const h2 = 52 + LG.length * lh;
    let y0 = wide ? top : Math.max(16, (H - h2) / 2); ctx.fillStyle = 'rgba(255,255,255,0.05)'; rrect(x0, y0, w2, h2, 14); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.12)'; ctx.lineWidth = 1.5; ctx.stroke();
    if (wide) { ctx.fillStyle = '#081828de'; rrect(x0, y0, w2, h2, 14); ctx.fill(); }
    text(padOn ? 'Controller' : 'Keyboard', x0 + 16, y0 + 30, 17, '#ffdb98', 'left', true, 'Georgia,serif'); y0 += 52;
    for (const [what, key] of LG) { ctx.font = '500 12px "Zen Maru Gothic", system-ui, sans-serif'; ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(255,255,255,0.85)'; ctx.fillText(what, x0 + 16, y0 + 4, w2-44-ctx.measureText(key).width); ctx.font = '700 11px system-ui, sans-serif'; const kw = ctx.measureText(key).width + 12; ctx.fillStyle = '#f3efe4'; rrect(x0 + w2 - 16 - kw, y0 - 9, kw, 18, 4); ctx.fill(); ctx.fillStyle = '#2a2130'; ctx.textAlign = 'center'; ctx.fillText(key, x0 + w2 - 16 - kw / 2, y0 + 4); y0 += lh; }
  }
  function gripWarning(k) {
    if (!hand(P,k).g || gripReady(P,k)) return '';
    return gripStress(P,k)>=.85 ? 'slip' : 'wait';
  }
  function beltDriveCue(count, left, right) {
    if (!count) return '';
    // A strained hand takes priority over one that is still settling.
    if (left || right) {
      if (left===right) return left;
      return left==='slip' || !right ? 'L '+left : 'R '+right;
    }
    if (!clinch(P,E)) return 'closer';
    if (P.oneLeg || P.legOut || P.stepT) return 'plant';
    if (!can(P) || P.wind || P.thrustCD>0 || E.state!=='stand' || (count===2 && E.lifted>0)) return '';
    return 'set';
  }
  function controls() {
    let st = null; for (const p of ptr.values()) if (p.role === 'stick') st = p;
    const bx = st ? st.x0 : STK.x, by = st ? st.y0 : STK.y;
    ell(bx, by + 4, STK.r + 6, STK.r + 6, '#1c1e2b'); ell(bx, by, STK.r + 3, STK.r + 3, '#34384f', '#23263a', 2); ell(bx, by, STK.r * 0.5, STK.r * 0.5, 'rgba(155,229,143,0.16)', 'rgba(155,229,143,0.7)', 1.5);
    ctx.fillStyle = 'rgba(255,255,255,0.18)'; for (const [ax, ay] of [[0, -1], [0, 1], [-1, 0], [1, 0]]) { ctx.beginPath(); ctx.moveTo(bx + ax * STK.r * 0.86, by + ay * STK.r * 0.86); ctx.lineTo(bx + ax * STK.r * 0.68 - ay * 6, by + ay * STK.r * 0.68 - ax * 6); ctx.lineTo(bx + ax * STK.r * 0.68 + ay * 6, by + ay * STK.r * 0.68 + ax * 6); ctx.closePath(); ctx.fill(); }
    const dx = st ? clamp(st.x - st.x0, -STK.r, STK.r) : 0, dy = st ? clamp(st.y - st.y0, -STK.r, STK.r) : 0;
    ell(bx + dx, by + dy + 2, STK.r * 0.42, STK.r * 0.42, 'rgba(0,0,0,0.35)'); ell(bx + dx, by + dy, STK.r * 0.4, STK.r * 0.4, st ? (hyp(dx, dy) < STK.r * 0.55 ? '#78c86e' : '#f08a24') : '#8a8fa8', '#fff', 2);
    if (tipsOn() && !g?.trial) {
      const compact=DEV.w<460||wide&&STK.r<48;
      const hint=st?(hyp(dx,dy)<STK.r*.55?'Low hips':'Driving'):
        compact?(padOn?'Left stick · move':kbd?'WASD · move':'Drag to move'):kt('hold to move · quick swipe = big step');
      text(hint,STK.x,Math.min(H-10,STK.y+STK.r+22),10,'#fff','center',false);
    }
    const down = {}; let hp = null; for (const p of ptr.values()) if (p.role === 'btn') { down[p.btn] = 1; if (!p.fired) hp = p; }
    const G = grips(P), pushLabel=G===2?'BUMP':G===1?'SURGE':'PUSH';
    const key=guide&&Object.keys(BK).find(k=>BK[k]===guide&&keys[k]);
    const chg=hp ? chargeOf(hp) : !flip && key && keys[key] ? chargeOf({t0:keys['t_'+key]}) : 0;
    const left=gripWarning('l'), right=gripWarning('r');
    const driveCue=P.pushing ? 'pushing' : beltDriveCue(G,left,right);
    button(BT.push, pushLabel, driveCue, down.push ? '#ffa13d' : '#e07d1c',
      Math.max(P.thrustCD / 0.45, G?0:P.shoveCD / 0.75),driveCue==='set'?'#a0ff94':null);
    button(BT.trip, 'TRIP', '', down.trip ? '#9a63e0' : '#7a46be', P.tripCD / 1.7);
    for (const k of ['l', 'r']) {
      const hd = hand(P, k), b = BT['h' + k], lab = (k === 'l' ? 'L' : 'R') + ' HAND';
      const warning = k==='l' ? left : right;
      const sub = !hd.g ? (hd.mk > 0 ? 'switching' : P.ott[k] ? 'pinning' : hd.reach > 0 ? 'reaching' : hd.want ? 'ready' : 'grab')
        : P.draw[k] ? 'drawing in' : warning ? (hd.pos==='in' ? 'IN' : 'OUT')+' · '+warning
        : hd.pos==='in' ? 'INSIDE' : 'OUTSIDE';
      const fill = hd.g ? (hd.pos === 'in' ? '#d6a01e' : '#3c82d2') : hd.want ? '#8a8fa8' : '#5a5f7a';
      button(b, lab, sub, fill, P.throwCD > 0 && hd.g ? P.throwCD / 0.9 : 0, k === P.pref ? '#ffd97a' : null);
    }
    if (hp && chg > 0) { const b = BT[hp.btn]; ctx.strokeStyle = '#ffd97a'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(b.x, b.y, b.r + 5, -Math.PI / 2, -Math.PI / 2 + TAU * chg); ctx.stroke(); }
    if (holding()) button(BT.rel, 'LET GO', '', '#c8463c', 0);
    if (kbd) { keycap('WASD', bx, by - STK.r - 14); keycap('LMB', BT.hl.x, BT.hl.y - BT.hl.r - 9); keycap('RMB', BT.hr.x, BT.hr.y - BT.hr.r - 9); keycap('F', BT.trip.x, BT.trip.y + BT.trip.r + 12); keycap('SPACE', BT.push.x, BT.push.y + BT.push.r + 12); if (holding()) keycap('R', BT.rel.x + BT.rel.r + 14, BT.rel.y); }
    // guide: what tap, hold and each swipe will do right now for the button under your thumb
    const gy = STRIP.y + 33, gx = DEV.cx, fw = fwNow();
    if (vsLayout) { text((flip ? 'Player 2 · ' : 'Player 1 · ') + P.name, DEV.cx, STRIP.y + 20, 12, flip ? '#9fd0ff' : '#ffd97a', 'center', false); return; }
    if(cb?.o.focus && !hp && !guide){
      const focus=cb.o.focus,done=focus.keys.some(k=>cb.evidence.has(k));
      const label=(cb.o.rehearsal?'Practice · ':'')+focus.name;
      const cue=done?'✓ Goal met · Finish the bout':focus.cue;
      const fit=(s,size)=>Math.min(size,(STRIP.w-20)/(.62*s.length));
      text(label,gx,STRIP.y+STRIP.h*.40,fit(label,15),'#ffda8c');
      text(cue,gx,STRIP.y+STRIP.h*.72,fit(cue,14),done?'#9fe5a4':'#fff');
      return;
    }
    if (!tipsOn()) {
      if(!wide&&STRIP.w>=315&&STRIP.h>=70&&!cb?.o?.label){
        landscape(STRIP.x+37,STRIP.y+STRIP.h*.5,25);
        text(mode==='basho'?'Day '+Math.min(15,save.day)+' of 15':VEN<0?'Practice hall':VENUES[VEN].name,gx,STRIP.y+STRIP.h*.46,15,'#ffdda2','center',true,'Georgia,serif');
        text(P.name+'   ·   '+E.name,gx,STRIP.y+STRIP.h*.71,11,'#d3e4ea','center',false);
        return;
      }
      text(cb && cb.o.label ? cb.o.label : mode === 'basho' ? 'Day ' + Math.min(15, save.day) + ' of 15' : 'Mochi Basho', DEV.cx, STRIP.y + 38, 13, 'rgba(255,255,255,0.75)', 'center', false); text(P.name + '  ·  ' + E.name, DEV.cx, STRIP.y + 58, 11, 'rgba(255,255,255,0.45)', 'center', false); return; }
    if (g?.trial) {
      const t=g.trial, i=t.scores.length+(t.outcome?0:1);
      if (t.slip) {
        const stepCue=padOn?'RT + stick ↑ or ↓':kbd?'Shift + W or S':'Flick ↑ or ↓';
        const canSlip=E.wind && E.wind.dur-E.wind.t<TUNE.slipWin;
        const tip=t.outcome||(t.slipped!=null?'Tap '+kt('PUSH')+' now!':canSlip?stepCue:E.wind?'Wait for the step cue':'Watch his shoulders');
        const col=t.outcome?(t.outcome==='Clean counter'?'#9be58f':'#ffad92'):t.slipped!=null?'#ffd97a':canSlip?'#ff9484':'#fff';
        text('SLIP & STRIKE   '+i+' / 5',gx,gy-11,11,'#ffd97a');
        text(tip,gx,gy+10,Math.min(15,(STRIP.w-20)/(.62*tip.length)),col);
        const width=Math.min(44,(STRIP.w-36)/5);
        for (let k=0;k<5;k++) {
          const x=gx+(k-2)*(width+4)-width/2;
          ctx.fillStyle=t.scores[k]?(t.scores[k]==='Clean counter'?'#9be58f':'#ffad92'):'#405467';
          ctx.fillRect(x,gy+22,width,4);
          if (!t.outcome && k===i-1) {
            const left=t.slipped!=null?1-(g.t-t.slipped)/TUNE.whiffWin:E.wind?1-E.wind.t/E.wind.dur:1;
            ctx.fillStyle=col; ctx.fillRect(x,gy+22,width*clamp(left,0,1),4);
          }
        }
        return;
      }
      if (t.kind) {
        const ok=t.scores[t.i], col=t.outcome?(ok?'#9be58f':'#ffad92'):t.gold?'#ffd97a':'#fff';
        const label={teppo:'PALMS',belt:'BELT',feet:'FOOTWORK',push:'DRIVE'}[t.kind];
        const detail=t.outcome?(ok?'Clean':'Missed'):Math.max(0,Math.ceil((t.limit-g.t)/pace()))+'s';
        text(label+(t.tier?' '+['I','II','III','IV'][t.tier]:'')+'   '+(t.i+1)+'/3   ·   '+detail,gx,gy-11,11,'#ffd97a');
        const tip=t.outcome||t.tip||'Ready';
        text(tip,gx,gy+10,Math.min(15,(STRIP.w-20)/(.62*tip.length)),col);
        for(let k=0;k<3;k++) {
          const width=Math.min(58,STRIP.w/4), x=gx+(k-1)*(width+5)-width/2;
          ctx.fillStyle=t.scores[k]===true?'#9be58f':t.scores[k]===false?'#ffad92':'#405467';
          ctx.fillRect(x,gy+22,width,4);
          if (!t.outcome&&t.i===k) { ctx.fillStyle='#ffd97a'; ctx.fillRect(x,gy+22,width*(1-g.t/t.limit),4); }
        }
        return;
      }
      text('STRAW REVERSAL   '+i+' / 5',gx,gy-4,11,'#ffd97a');
      text(t.outcome||(P.plantReady?(padOn?'Left stick right now':kbd?'Press D now':'Slide right now'):'Let go of all controls'),gx,gy+18,14,
        t.outcome==='Reversed'?'#9be58f':P.plantReady?'#ffd97a':'#fff');
      return;
    }
    if (guide && BT[guide]) {
      const o = opts(guide), name = { push: pushLabel, trip: 'TRIP', hl: 'L HAND', hr: 'R HAND' }[guide], col = guide === 'push' ? '#f4a14a' : guide === 'trip' ? '#b99cf0' : '#ffd97a';
      if(o.up==='Lift' && ins(P)===2 && know('heavy') && 1+.35*chg>1.17) o.up='Twist';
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
      else if (G && ['l','r'].some(k=>hand(P,k).g && gripStress(P,k)>=.85)) hint = 'Grip slipping. Ease your drive or change hands.';
      else if (G && [P.hl,P.hr].some(h=>h.g && h.age+1e-7<GRIP.rampT)) hint = 'Wait for a green bar before a tug, surge or bump.';
      else if (P.kz?.src==='step') hint = 'He turned you. Step toward him to square up.';
      else if (P.kz?.src==='tug') hint = 'He tugged. Release your drive or take a short step back.';
      else if (P.kz?.src==='bump') hint = 'Step sideways now to recover from the bump.';
      else if (G===2 && E.kz?.d==='back' && setUp(g,E,{t:'lift'})) hint = 'He is on his heels. Swipe a gripping hand up to lift.';
      else if (G===2) hint = 'Stay low. Tap BUMP, then swipe a gripping hand up to lift.';
      else if (E.wt > 0.7) hint = 'He is leaning in. Swipe PUSH ' + (fw > 0 ? '←' : '→') + ' to pull him down.';
      else if (G > 0) hint = 'Grip · ↓ throw · ' + (fw > 0 ? '←' : '→') + ' pull · ↑ twist · ' + (fw > 0 ? '→' : '←') + ' leg throw';
      else if (grips(E) > 0) hint = 'He has your belt. Thrust to break it, or swipe a hand ↓.';
      else hint = holding() ? 'Hands are set. Close in and they grab.' : 'Tap each HAND once to grab. Hold a button to see its moves.';
      hint = kt(hint); const words = hint.split(' '); let l1 = '', l2 = ''; ctx.font = '500 12px "Zen Maru Gothic", system-ui, sans-serif'; for (const wd of words) { if (!l2 && ctx.measureText(l1 + ' ' + wd).width < STRIP.w - 24) l1 += (l1 ? ' ' : '') + wd; else l2 += (l2 ? ' ' : '') + wd; }
      text(l1, DEV.cx, STRIP.y + (l2 ? 36 : 46), 12, 'rgba(255,255,255,0.92)', 'center', false); if (l2) text(l2, DEV.cx, STRIP.y + 56, 12, 'rgba(255,255,255,0.92)', 'center', false);
    }
  }
  function hud() {
    if (!g) return;
    const BX = SCR.x + SCR.w / 2;
    // The announcer has a dedicated caption strip during ring entry.
    // Keep the second call there while the versus card slides in.
    if(phase==='intro'&&intro?.cer){
      if(banner&&time-banner.t>=banner.dur)banner=null;
      const y=STRIP.y+STRIP.h*.5;
      if(banner){
        text(banner.text,BX,y-3,Math.min(24,STRIP.h*.32),'#ffd97a');
        if(banner.sub)text(banner.sub,BX,y+STRIP.h*.26,Math.min(14,STRIP.h*.21),'#fff');
      }else{
        const label=mode==='basho'?'Day '+Math.min(15,save.day):cb?.o?.label||'Ring-entering';
        text(label,BX,y+5,14,'#ffdf9f');
      }
      return;
    }
    ctx.save(); ctx.beginPath(); ctx.rect(SCR.x, SCR.y, SCR.w, SCR.h); ctx.clip(); ctx.translate(SCR.x, SCR.y - 4); const Wk = W; W = SCR.w;
    const fade=ctx.createLinearGradient(0,0,0,73);
    fade.addColorStop(0,'#061629fa');fade.addColorStop(.54,'#081425c9');fade.addColorStop(1,'#09162c00');
    ctx.fillStyle=fade;ctx.fillRect(0,0,W,73);
    text(P.name, 12, 24, 14, '#fff', 'left'); bar(12, 30, W * 0.36, P.st, P.color);
    text(E.name, W - 12, 24, 14, '#fff', 'right'); bar(W - 12 - W * 0.36, 30, W * 0.36, E.st, E.color, true);
    { const sb = (x, w, rtl) => { ctx.fillStyle = 'rgba(0,0,0,0.4)'; ctx.fillRect(x, 38, W * 0.36, 4); const v = w.kiai ? 1 : clamp(w.sp || 0, 0, 1), ww = W * 0.36 * v; ctx.fillStyle = w.kiai ? ((!reducedEffects() && Math.sin(time * 14) > 0) ? '#fff3b0' : '#ffd97a') : '#c9a23a'; ctx.fillRect(rtl ? x + W * 0.36 - ww : x, 38, ww, 4); }; sb(12, P); sb(W - 12 - W * 0.36, E, true); }
    if (phase === 'bout') {
      // The same settling and load cues are shown from both sides of the ring.
      function beltPanel(w, right){
        let x=right?W-12:12;
        for(const k of right?['r','l']:['l','r']){
          const hd=hand(w,k), age=clamp(((hd.age||0)+1e-7)/GRIP.rampT,0,1);
          const load=hd.g?clamp(gripStress(w,k),0,1):0;
          const fresh=hd.g&&age<1, slip=load>=.85, inside=hd.pos==='in';
          const short=W<430;
          const state=!hd.g?(hd.mk?'switch':hd.reach?'reach':'–'):
            slip?'SLIP':fresh?'set…':inside?(short?'IN':'INSIDE'):(short?'OUT':'outside');
          const color=slip?'#ff8b78':fresh?'#ffefd3':hd.g?(inside?'#ffd97a':'#8cc8ff'):hd.reach||hd.mk?'#ffffff':'#ffffff88';
          const width=pill(k.toUpperCase()+' '+state,x,54,color,right?'right':'left');
          if(hd.g) {
            const left=right?x-width:x;
            ctx.fillStyle='#09162c';ctx.fillRect(left,63,width,3);
            const fraction=fresh?age:1-load;
            ctx.fillStyle=fresh?'#ffefd3':slip?'#ff5a4a':load>.5?'#ffb347':'#9be58f';
            const pixels=Math.max(2,width*fraction);
            ctx.fillRect(left+(right?width-pixels:0),63,pixels,3);
          }
          x+=(right?-1:1)*(width+4);
        }
      }
      beltPanel(P,false);beltPanel(E,true);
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
    if (mode === 'basho') text('Day ' + Math.min(15, save.day), W / 2, 24, 12, '#ffd97a'); else if (mode === 'online') text('You ' + net.score[gx() ? 1 : 0] + '–' + net.score[gx() ? 0 : 1] + ' · ' + (net.role === 'host' ? Math.round(net.rtt || 0) : net.grt || 0) + (net.ranked ? ' ms · ranked' : ' ms · equal delay'), W / 2, 24, 10, '#ffd97a'); else if (mode === 'practice') text('Practice', W / 2, 24, 12, '#ffd97a'); else if (cb && cb.o.spar) text(cb.o.rehearsal ? 'Rehearsal' : cb.o.drill ? 'Drill' : 'Practice', W / 2, 24, 12, '#ffd97a');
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
      const f = fists(), r = FIST.r, fy2 = FIST.y;
      for (const [on, x] of [[f.L, FIST.lx], [f.R, FIST.rx]]) { deckButton(x,fy2,r,on?'#d34d1a':'#266770',on?'#ffda84':null); text('FIST', x, fy2 + 5, 14, '#fff'); }
      if (kbd && mode !== 'versus') { if (wide) { keycap('SPACE', FIST.lx, fy2 - r - 14); keycap('SPACE', FIST.rx, fy2 - r - 14); } else keycap('SPACE', DEV.cx, fy2); }
      if (lesson) text('Lesson 1 · The charge', DEV.cx, STRIP.y + 14, 11, '#ffd97a');
      text(sk.go != null ? 'GO! Release!' : (f.L && f.R) ? (mode === 'versus' ? 'Wait for Player 2…' : 'Wait for his fists…') : (mode === 'versus' ? 'Player 1 · hold both thumbs' : kt('Hold both thumbs down')), DEV.cx, STRIP.y + (mode === 'versus' ? 20 : 36), sk.go != null ? 22 : 15, sk.go != null ? '#ffd97a' : '#fff');
      if (sk.go == null && tipsOn()) text(kt('Left thumb: drag toward him all-out, away for a forearm charge, up or down to sidestep').replace(/^Left thumb/, lefty ? 'Right thumb' : 'Left thumb'), DEV.cx, STRIP.y + 64, 10.5, 'rgba(255,255,255,0.75)', 'center', false);
    }
    }
    if (phase === 'bout') { if (gx()) asGuest(() => { if (P.launched) controls(); }); else if (P.launched) { controls(); if (P.edgeBrace && tipsOn() && !g.trial && SCR.w>430) text('Bracing on the bales!', BX, SCR.y + SCR.h - 14, 12, '#ffd97a'); } }
    if (banner) {
      const a = (time - banner.t) / banner.dur; if (a >= 1) banner = null; else {
        const sc = 1 + Math.max(0, 0.25 - a) * 1.2, y = SCR.y + SCR.h * 0.25; ctx.globalAlpha = a > 0.8 ? (1 - a) * 5 : 1;
        if(banner.kanji&&phase==='decision'&&SCR.h<530&&STRIP.h>=54&&!vsLayout){
          // Short screens already have a free caption strip during the bows.
          const x=STRIP.x,y=STRIP.y,h=STRIP.h,w=STRIP.w;
          ctx.save();ctx.translate(x,y);
          ctx.fillStyle='#fff1ce';rrect(1,1,w-2,h-2,9);ctx.fill();
          ctx.fillStyle='#b33326';ctx.fillRect(11,h/2-12,24,24);
          ctx.fillStyle='#fff8dc';ctx.textAlign='center';ctx.font='bold 16px serif';
          ctx.fillText(dec?.d.W===P?'勝':'負',23,h/2+6);
          ctx.fillStyle='#262036';ctx.font='bold 23px serif';
          ctx.fillText(banner.kanji,w*.28,h/2+8,w*.37-43);
          ctx.fillStyle='#a43222';ctx.font='bold 19px Georgia,serif';
          ctx.fillText(banner.text,w*.71,h/2-2,w*.51);
          ctx.fillStyle='#3a2631';ctx.font='bold 12px system-ui';
          if(banner.sub)ctx.fillText(banner.sub,w*.71,h/2+17,w*.52);
          ctx.restore();
        }else if(banner.kanji){
          // The result is a paper slip with a vermilion seal. Reserve a separate
          // line for the translation, and keep the lower edge off the faces.
          const bw=Math.min(SCR.w*.92,346), bh=124;
          const scale=Math.min(1,SCR.h/435,bw/286);
          ctx.save();ctx.translate(BX,SCR.y+48+bh*scale/2);ctx.scale(scale,scale);
          const paper=ctx.createLinearGradient(0,-62,0,62);
          paper.addColorStop(0,'#fff8e6');paper.addColorStop(1,'#f4ddb5');
          ctx.fillStyle='#2d122852';ctx.fillRect(-bw/2+3,-57,bw,bh);
          ctx.fillStyle=paper;ctx.fillRect(-bw/2,-62,bw,bh);
          ctx.lineWidth=2;ctx.strokeStyle='#422132';ctx.strokeRect(-bw/2,-62,bw,bh);
          ctx.lineWidth=1;ctx.strokeStyle='#c08e4a';ctx.strokeRect(5-bw/2,-57,bw-10,bh-10);
          ctx.fillStyle='#b73225';ctx.fillRect(bw/2-41,-49,28,29);
          ctx.fillStyle='#fff2d4';ctx.font='700 19px serif';ctx.textAlign='center';
          ctx.fillText(dec&&dec.d.W===P?'勝':'負',bw/2-27,-28);
          ctx.font='900 '+Math.round(Math.min(42,bw*.18)*Math.min(1.06,sc))+'px "Hiragino Mincho ProN","Yu Mincho","Noto Serif JP",serif';
          ctx.fillStyle='#222032';ctx.fillText(banner.kanji,0,-7,bw-98);
          ctx.fillStyle='#a43222';ctx.font='bold 24px Georgia,serif';
          ctx.fillText(banner.text,0,21,bw-24);
          ctx.fillStyle='#3f2932';ctx.font='bold 13px system-ui';
          if(banner.sub)ctx.fillText(banner.sub,0,46,bw-26);
          ctx.restore();
        }else{
          text(banner.text,BX,y,Math.min(40,SCR.w*.1)*sc,'#ffd97a');
          if(banner.sub)text(banner.sub,BX,y+26,14,'#fff','center',false);
        }
        ctx.globalAlpha=1;
      }
    }
  }

  function rrect(x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y); ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r); ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h); ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath(); }
  let wavePrint;
  function indigo() {
    if(wavePrint)return wavePrint;
    const cloth=document.createElement('canvas');
    cloth.width=96;cloth.height=48;
    const ink=cloth.getContext('2d');
    ink.scale(2,2);ink.strokeStyle='#8dd8e41c';ink.lineWidth=.78;
    for(let row=0;row<4;row++)for(let x=-1;x<=1;x++){
      for(let r=5;r<=24;r+=4.6){
        ink.beginPath();ink.arc(x*48+(row%2)*24,12*row,r,Math.PI*1.21,Math.PI*1.79);ink.stroke();
      }
    }
    wavePrint=ctx.createPattern(cloth,'repeat');
    wavePrint.setTransform({a:.5,d:.5});
    return wavePrint;
  }
  // One small seasonal woodblock print, cached at double resolution. Shared
  // between the desktop venue card and the quiet (guides off) mobile strip.
  let venuePrint, printVenue;
  function landscape(x,y,r){
    if(!venuePrint||printVenue!==VEN){
      printVenue=VEN;
      const tile=venuePrint=document.createElement('canvas');
      tile.width=tile.height=360;
      const c=tile.getContext('2d');
      c.translate(180,180);c.scale(1.76,1.76);
      const disc=(x,y,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(x,y,r,0,TAU);c.fill();};
      const path=(col,...pts)=>{
        c.fillStyle=col;c.beginPath();c.moveTo(pts[0],pts[1]);
        for(let j=2;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);
        c.closePath();c.fill();
      };
      const [sky,haze,far,water,near,leaf]=[
        ['#3e6893','#ffeac4','#718ab0','#366283','#19304d','#badfd5'],
        ['#b4567a','#ffdcaa','#a76680','#613a63','#341d40','#ffabbf'],
        ['#4ab1ad','#fff5be','#6faca4','#32697d','#153847','#a6cf64'],
        ['#116191','#f3c085','#41869c','#144575','#0b2a4b','#85cad1'],
        ['#a44349','#ffdb80','#ba5844','#753449','#321d3e','#ff8230'],
        ['#352651','#ffac78','#854366','#512f57','#210f32','#f46b42'],
        ['#629aac','#ffeeba','#55847b','#416261','#182a34','#96b760']
      ][VEN<0?6:VEN];
      disc(0,0,99,'#fff3be');c.clip();
      const g=c.createLinearGradient(0,-100,0,45);
      g.addColorStop(0,sky);g.addColorStop(.94,haze);
      c.fillStyle=g;c.fillRect(-100,-100,200,200);
      disc(35,-37,25,VEN===0||VEN===2?'#ef6849':'#fff3b2');
      c.lineCap='round';
      for(let i=0;i<12;i++){
        const X=i*97%190-101,Y=-58+(i*29)%68;
        c.lineWidth=i%3===0?3:1;c.strokeStyle='#fff0c69f';
        c.beginPath();c.moveTo(X,Y);c.lineTo(X+30+i%4*7,Y);c.stroke();
      }
      path(far,-102,12,-66,-4,-58,-2,-46,-7,-8,15,55,-8,63,-7,79,-16,102,-2,102,50,-101,50);
      path(water,-105,42,-39,2,-21,-22,-11,-23,19,11,72,34,103,46,-107,54);
      path('#fff0cf',-38,2,-21,-22,-11,-23,9,0,-6,-9,-3,-2,-16,-12,-23,-5,-22,-12);
      path(near+'70',-15,-17,-6,1,-10,-3,7,25,-37,25);
      path(near,-100,4,-78,8,-66,18,-57,18,-28,35,3,42,48,22,78,16,105,10,105,49,-100,48);
      c.fillStyle=water;c.fillRect(-101,44,202,57);
      for(let i=0;i<58;i++){
        const X=i*67%197-101,Y=45+i*23%52;
        c.fillStyle=Math.abs(X-30)<20?'#ffd386b9':'#fff8d442';c.fillRect(X,Y,5+i%6*3,1.1);
      }
      // Layered pagoda on a wooded headland, or the practice hall's gate.
      if(VEN<0||VEN===5){
        c.fillStyle=near;c.fillRect(13,5,6,44);c.fillRect(51,5,6,44);c.fillRect(7,11,56,4);
        path(near,0,-1,37,2,70,-1,65,6,5,6);
        c.fillStyle=leaf;c.fillRect(14,6,2,40);c.fillRect(52,6,2,39);
      }else{
        c.fillStyle=near;c.fillRect(46,-38,2,71);
        for(let i=0;i<3;i++){
          const u=13+i*4,Y=-12+i*16;
          c.fillStyle=near;c.fillRect(47-u,Y,2*u,19);
          path(near,47,Y-13,47-u,Y-4,38-u,Y-5,44-u,Y+1,50+u,Y+1,56+u,Y-5,47+u,Y-4);
          c.fillStyle='#ffd886';for(let j=-1;j<=1;j++)c.fillRect(45+6*j,Y+3,3,4);
        }
        path(near,1,44,19,35,61,32,89,20,103,46);
      }
      // Cropped branch and blossom clusters give each month its own foreground.
      path(near,-104,-2,-62,-31,-29,-43,-48,-31,-73,-11,-100,21);
      path(near,-73,-17,-54,-49,-52,-74,-48,-51,-55,-27);
      for(let i=0;i<18;i++){
        const a=i*2.41,X=-56+Math.sin(a)*31,Y=-44+Math.cos(a*2)*14+X*.17;
        disc(X,Y,9+i%4,near);
        for(let j=0;j<6;j++){
          const t=j*TAU/6;
          disc(X+6*Math.cos(t),Y-3+5*Math.sin(t),3+i%2,j%3===0?haze:leaf);
        }
        disc(X,Y-3,2,'#ffefae');
      }
      for(let i=0;i<14;i++)disc(i*17-112,100-22*Math.cos(i*.55),15+i%4,near);
      c.lineWidth=1.4;c.strokeStyle=near;
      for(let i=0;i<3;i++){
        const X=3+i*14,Y=-55+i*6+(i%2)*6;
        c.beginPath();c.moveTo(X-5,Y-2);c.quadraticCurveTo(X-1,Y-2,X,Y+1);
        c.quadraticCurveTo(X+2,Y-3,X+5,Y-3);c.stroke();
      }
    }
    ctx.save();ctx.imageSmoothingQuality='high';
    ctx.drawImage(venuePrint,x-r,y-r,r*2,r*2);ctx.restore();
    ell(x,y,r*.992,r*.992,null,'#f0bc6a',r*.023);
    ell(x,y,r*.944,r*.944,null,'#ffe6af9f',r*.011);
  }
  function shell() {
    const ink=ctx.createLinearGradient(0,0,0,H);
    ink.addColorStop(0,'#183649');ink.addColorStop(.62,'#102333');ink.addColorStop(1,'#0d1928');
    ctx.fillStyle=ink;ctx.fillRect(0,0,W,H);
    ctx.fillStyle=indigo();ctx.fillRect(0,0,W,H);
    const bezel=ctx.createLinearGradient(0,0,0,SCR.h);
    bezel.addColorStop(0,'#dcac62');bezel.addColorStop(.6,'#7e5934');bezel.addColorStop(1,'#d39850');
    ctx.fillStyle='#071521';rrect(SCR.x-8,SCR.y-8,SCR.w+16,SCR.h+16,14);ctx.fill();
    ctx.strokeStyle=bezel;ctx.lineWidth=1.5;ctx.stroke();
    ctx.fillStyle='#0b192a';rrect(STRIP.x,STRIP.y,STRIP.w,STRIP.h,10);ctx.fill();
    ctx.strokeStyle='#487381';ctx.lineWidth=1;ctx.stroke();
    ctx.fillStyle='#efbe72';ctx.fillRect(STRIP.x+STRIP.w*.44,STRIP.y,STRIP.w*.12,2);
    if(!wide||!g||H<560||SCR.x-SAFE.r<176)return;
    const x=SCR.x+SCR.w+20, room=W-x-SAFE.r-15;
    const center=x+room*.5,zone=Math.min(BT.rel.y-BT.rel.r-26,FIST.y-FIST.r-32);
    const height=Math.min(385,zone-SCR.y);
    if(height<236||room<150)return;
    ctx.save();ctx.translate(center,SCR.y);
    ctx.fillStyle='#081828c2';ctx.strokeStyle='#76959c61';rrect(-room/2,0,room,height,12);ctx.fill();ctx.stroke();
    const top=height*.32, r=height*.175;
    landscape(0,top,Math.min(room*.42,r*1.08));
    ctx.textAlign='center';ctx.fillStyle='#ffe6b3';ctx.font='bold 18px Georgia,serif';
    ctx.fillText(VEN<0?'Practice hall':VENUES[VEN].name,0,height*.60,room-16);
    ctx.fillStyle='#a6bfca';ctx.font='bold 11px system-ui';
    const label=mode==='basho'?'DAY '+save.day+'   /   15':mode==='career'?'CAREER':mode==='online'?(net.ranked?'RANKED':'HEAD TO HEAD'):mode==='practice'?'PRACTICE':'QUICK BOUT';
    ctx.fillText(label,0,height*.09);
    ctx.fillStyle='#f2c57577';ctx.fillRect(-room*.35,height*.67,room*.7,1);
    for(const [i,w] of [P,E].entries()){
      const y=height*(.79+i*.125);
      ell(-room*.39,y-4,5,5,w.color,'#fff3d788',1);
      ctx.fillStyle='#fff5dc';ctx.font='bold 13px system-ui';ctx.textAlign='left';
      ctx.fillText(w.name,-room*.32,y,room*.47);
      ctx.fillStyle='#b2c9cb';ctx.font='12px system-ui';ctx.textAlign='right';
      ctx.fillText(Math.round(w.mass)+' kg',room*.42,y,room*.24);
    }
    ctx.restore();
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
    if (g?.trial && !paused) trialTick(rdt);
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
          while (acc >= 1 / 120 && n++ < 8) {
            acc -= 1 / 120;
            if (phase !== 'bout') { E.sx = E.sy = 0; E.pushing = false; }
            else if (!g.trial && mode !== 'versus' && mode !== 'online' &&
              !(mode==='practice'&&!lesson&&E.arche==='dummy'&&save.dummy==='drive')) ai(g,E,P);
            step(g, 1 / 120);
          }
          if(g.trial) scoreTrial();
          events(); lessonTick();
          if (P && E) { rec.push({ t: time, gt: g.t, a: snapW(P), b: snapW(E), gx: GY.x, gy: GY.y }); if (rec.length > 260) rec.shift(); }
        }
        if (phase === 'bout') {
          if ((P.loseT != null || E.loseT != null) && g.endAt == null) g.endAt = g.t + 0.22;
          if (!g.trial && g.endAt != null && g.t >= g.endAt) finish();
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
    // Keep the menu backdrop still and avoid rendering the arena behind a full screen menu.
    const lobby = !g && !panel.hidden;
    if (cv.classList.contains('lobby') !== lobby) {
      cv.classList.toggle('lobby',lobby);
      if (lobby) ctx.clearRect(0,0,cv.width,cv.height);
    }
    if (lobby) { ambTick(); musTick(); requestAnimationFrame(frame); return; }
    // render
    const realT = time; if (phase === 'replay' && rp && g) { rp.i += rdt * 60 * 0.42; if (rp.i >= rp.f.length - 1) endReplay(); else { const sn = rp.f[Math.floor(rp.i)]; Object.assign(P, sn.a); Object.assign(E, sn.b); GY.x = sn.gx; GY.y = sn.gy; g.t = sn.gt; time = sn.t; } }
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    if (g) { const d = hyp(P.x - E.x, P.y - E.y), fight = phase === 'bout' || phase === 'decision'; Z = lerp(Z, fight ? clamp(1.4 - 0.22 * d, 1.0, 1.2) + (slowT > 0 ? 0.16 : 0) + (phase === 'bout' && (P.edgeBrace || E.edgeBrace) ? 0.1 : 0)
        : phase==='kensho'?Math.min(1,SCR.w/(7*S0)):1, phase==='kensho'?.16:.07); camx = lerp(camx, (P.x + E.x) * (fight ? 0.5 : 0.25), 0.08);
      if (fight) {
        const halfView = SCR.w / (2 * S0 * Z);
        const margin = Math.min(0.88, halfView - Math.abs(P.x - E.x) / 2);
        camx = clamp(camx, Math.max(P.x, E.x) + margin - halfView, Math.min(P.x, E.x) - margin + halfView);
      } camy = lerp(camy, (P.y + E.y) * (fight ? 0.36 : 0.25), 0.08); } else { camx = camy = 0; Z = 1; }
    S = S0 * Z;
    shell(); legend();
    if (mode === 'versus' && g) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, SCR.y); ctx.clip(); ctx.translate(W, H); ctx.rotate(Math.PI); shell(); ctx.restore(); }
    ctx.save(); rrect(SCR.x, SCR.y, SCR.w, SCR.h, 8); ctx.clip(); ctx.translate(SCR.x, SCR.y); const W0 = W, H0 = H; W = SCR.w; H = SCR.h; // everything in here draws in screen space
    ctx.save(); if (shake > 0 && !reducedEffects()) {
      const impactPx=Math.min(1,W/650)*Math.min(14,shake)*Math.min(1,shake/12);
      ctx.translate((Math.sin(time*96)+.25*Math.sin(time*43))*impactPx*.39, Math.sin(time*73)*impactPx*.28);
    }
    gyTick(rdt); ambTick(); musTick(); scene();
    const prize=g&&prizeMotion(), gyF=g&&!prize&&GY.y>(P.y+E.y)/2+.05;
    if(!gyF)gyoji(prize);
    if (g) { drawPair(dt,prize); if (gyF) gyoji(); drawFx(rdt); }
    ctx.restore();
    { const vg = ctx.createRadialGradient(cx, cy, Math.min(W, H) * 0.4, cx, cy, Math.max(W, H) * 0.85); vg.addColorStop(0, 'rgba(8,10,26,0)'); vg.addColorStop(1, 'rgba(8,10,26,0.5)'); ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H); }
    { // cinematic bars and the impact frame
      const lb = (slowT > 0 || (phase === 'decision' && dec && !dec.shown) || phase === 'intro' || phase === 'replay') ? 1 : 0; frame.lb = lerp(frame.lb || 0, lb, 0.18); if (frame.lb > 0.01) { const bh = H * 0.085 * frame.lb; ctx.fillStyle = '#05060c'; ctx.fillRect(0, 0, W, bh); ctx.fillRect(0, H - bh, W, bh); }
      if (impact > 0) impact = Math.max(0,impact-rdt);
      if (impact > 0 && !reducedEffects() && g) { const L = P.state !== 'stand' ? P : E, q = proj(L.x, L.y, 0.6); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fillRect(0, 0, W, H); ctx.strokeStyle = '#14141c'; ctx.lineCap = 'butt'; for (let i = 0; i < 26; i++) { const a = i / 26 * TAU + (i % 3) * 0.07, r1 = Math.max(W, H) * (0.22 + (i % 4) * 0.035), r2 = Math.max(W, H); ctx.lineWidth = 2 + (i % 3) * 2.5; ctx.beginPath(); ctx.moveTo(q.x + Math.cos(a) * r1, q.y + Math.sin(a) * r1); ctx.lineTo(q.x + Math.cos(a) * r2, q.y + Math.sin(a) * r2); ctx.stroke(); } }
      if (phase === 'replay') { text('REPLAY', 14, H * 0.085 * (frame.lb || 1) + 18, 14, '#ff5a4a', 'left'); text('0.4×', W - 14, H * 0.085 * (frame.lb || 1) + 18, 12, 'rgba(255,255,255,0.8)', 'right', false); }
      if (slowT > 0 && g) { heartT -= rdt; if (heartT <= 0) { heartT = 0.42; jingle.heart(); } }
      if (phase === 'intro' && intro && g && intro.t < intro.cer) {
        const t=intro.t, up=clamp((t-.7)/.35,0,1)*clamp((1.75-t)/.2,0,1);
        ctx.save();
        ctx.globalAlpha=clamp(t/.3,0,1)*clamp((intro.cer-t)/.25,0,1);
        const center=W/2, floor=H*.875;
        const unit=Math.min(W*.18,H*.145);
        const gr=ctx.createRadialGradient(center,H*.45,4,center,H*.47,Math.max(H*.68,W*.67));
        gr.addColorStop(0,'#965e52');gr.addColorStop(.38,'#503248');
        gr.addColorStop(.76,'#181e36');gr.addColorStop(1,'#0b1121');
        ctx.fillStyle=gr;ctx.fillRect(0,0,W,H);
        // Indigo and saffron hangings flank the wrestler. Keep the spotlight
        // centred on his face as the available aspect ratio changes.
        for(const s of [-1,1]){
          ctx.save();ctx.translate(center,0);ctx.scale(s,1);
          const inner=W*.36;
          ctx.beginPath();ctx.moveTo(inner,0);ctx.lineTo(W*.5,0);
          ctx.lineTo(W*.5,H*.81);ctx.quadraticCurveTo(inner,H*.72,inner,0);
          ctx.fillStyle='#1b2945';ctx.fill();ctx.strokeStyle='#c59255';ctx.lineWidth=3;ctx.stroke();
          ctx.translate(W*.438,H*.24);
          const r=Math.min(.039*W,.054*H);
          ell(0,0,r,r,null,'#e7ba7a',1.4);
          for(let j=0;j<6;j++){
            ctx.rotate(TAU/6);
            ell(0,r*.48,r*.15,r*.31,'#e7ba7a');
          }
          ctx.restore();
        }
        const radius=unit*2.68;
        ell(center,floor+unit*.18,radius,unit*.54,'#824428','#3d272c',3);
        ell(center,floor,radius,unit*.54,'#ce9155','#f6d49b',3);
        ell(center,floor,radius*.88,unit*.428,'#efc58b','#b67445',1.6);
        const still=reducedEffects();
        const nod=still?0:Math.sin(Math.PI*clamp((t-.29)/.48,0,1))**2;
        portrait(ctx,center,floor-2.01*unit,unit,look(),{apron:true,up,shp:P.shp,
          breath:still?0:Math.sin(t*4),blink:nod,nod});
        text('Ring-entering',center,Math.max(13,H*.054),Math.min(15,Math.max(11,H*.028)),'#f8deb2');
        text(P.name,center,Math.max(31,H*.108),Math.min(27,W*.065,Math.max(15,H*.048)),'#ffd97a');
        ctx.restore();
        if(up>.9&&!intro.clap){intro.clap=1;sfx.clack();sfx.cheer(.8);}
      }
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
