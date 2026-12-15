'use strict';
/* ================= SIMULATION (no DOM) ================= */
const R = 2.275, TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, lerp = (a, b, t) => a + (b - a) * t;
let rnd = Math.random;
const TUNE = { cutCd: 0.3, under: 0.06, pullBase: 0.5, pullK: 6, pullAt: 0.6, pullOpen: 0.5, rSlow: 0.36, rFast: 0.165, rNoise: 0.16, pullHeld: 0.6, massReg: 1.0, massTurn: 0.8, whiffOpen: 0.3, aiHardAt: 0.3, aiGap: 1.6, aiGapTo: 0.45, twoWin: 0.6, twoPow: 1.2, seqPow: 1.2, jabWin: 0.9, whiffWin: 0.5, whiffPun: 1.3, tipAt: 0.24, tipK: 1.12, aiWhiff: 0.24, utchK: 1.22, circV: 2.6, circOpen: 0.3, strawSp: 0.22, aiCirc: 0.4, aiPull: 0.95, techMag: 0.525, techThr: 0.5, wrenchOut: 0.8, wrenchIn: 0.5, techR: 0.08, moroCut: 0.6, mkSup: 0.85, kimeCut: 0.28, kimeAcc: 1.1, aiKime: 0.18, heavyRoot: 1.2, read: 1, tachi: 1, readThr: 0.2, catchB: 1.0, catchK: 2.6, aiRead: 1, tallH: 0.2, shoveStag: 0.24, pushThr: 1.1, aiBeat: 0, bufT: 0.28, sigFast: 0.85, sigPow: 1.12, kiaiPow: 1.2, spHit: 0.2, spRead: 0.24, sitBack: 4.5, sitDown: 2.6, pullDenySt: 0.32, massCd: 1, rideDot: 0.55, rideK: 0.4, fightK: 1.3, aiRide: 0.08, edgeThrust: 0.7, edgeShove: 1.18, tripWin: 0.42, tripSet: 1.35, chargeV: 4.3, tKnock: 2.0, tThrust: 1.22, tSlap: 0.82, tGrab: 0.86, massHit: 0.5, burstK: 1.2, burstT: 0.4, burstCd: 0.6, burstV: 1.2, momT: 1.0, behindPf: 0.45, behindK: 1.5, moroK: 1.25, pullLeg: 0.6, liftStall: 0.16, massWind: 1, windFwd: 0.5, shoveK: 1.1, hardRaw: 0.5, hardSet: 1.5, rawOpen: 0.5, recFast: 0.22, aiRec: 1.5, aiSet: 1, momK: 0.28, momPull: 0.22, momCatch: 0.2, freshT: 0.35, staleT: 0.9, chainPow: 0.06, chainWin: 1.3, chainMax: 4, study: 0.22, aiFeint: 1, repWin: 0.55, repPow: 1.15, aiRep: 0.6, mashGap: 0.36, mashPen: 0.12, setThr: 1.24, /* bal.js row 'giant v pusher' sat at 66-69%; a stronger set thrust and a lighter mash penalty bring it to about 63% */ kzWin: 0.75, kzFast: 0.7, kzPow: 1.12, rdCatch: 1.12, rdDeny: 0.3, rdRaw: 0.88, rdBreak: 1.22, denyOpen: 0.8, slipWin: 0.2, slipLat: 0.8, slipOpen: 0.45 };
Object.assign(TUNE, {
  pinWin: 0.24, pinReset: 0.65, pinCost: 0.025, pinTurn: 1.15,
  wheelLean: 0.9, wheelCost: 0.03, aiWheel: 0.38, aiPin: 0.8, aiReadCap: 0.9,
  plantMin: 0.09, plantMax: 0.4, plantCost: 0.075, plantSpeed: 1.8, aiPlant: 0.64
});
// Sweep-tuned (node sweep.js):
//  kzFast 0.35 -> 0.7 and kzPow 1.25 -> 1.12: rows "tug_throw vs *" were all MOVE at every timing (UNBEATABLE). A set-up finish must still be answerable by a counter throw at f6.
//  rdDeny 0.45 -> 0.3 and denyOpen 0.6 -> 0.8: rows "belt_twist vs *" never lost (UNBEATABLE) and brace beat only pull_down. A read throw now costs the thrower enough that "belt_twist vs brace" at f6 goes to the counter.
const _tuned = 1;
const OTH = { l: 'r', r: 'l' };
const mkHand = () => ({ g: false, pos: null, want: false, reach: 0, mk: 0, cd: 0, spike: 0, over: 0, age: 0, pinT: 0, moT: 0, kiT: 0, kimeAt: -9, load: 0 });
// A grip is a tether with a strength in newtons. Nothing decides that it breaks: the load through it does, when it stays above the strength for GRIP.breakSteps steps in a row.
const GRIP = { inN: 1300, outN: 900, breakSteps: 8, spikeTau: 0.4, hitK: 3000, pinN: 1150, pinRamp: 1100, moroN: 1050, moroRamp: 550, kimeN: 1500, kimeRamp: 420, wrenchK: 1900, armN: 1500, rampT: 0.25, rampFrom: 0.2, tetherN: 3200, tetherA: 9 };
// Tuned on bal.js rows: with hitK 2500 / spikeTau 0.3 a jab never loaded a belt grip past its strength, and 'belt v pusher' went 49% -> 75%. At 3000 / 0.4 two set thrusts in rhythm overload an outside grip and three an inside grip; that row is back to 57%.
const gripStrength = (w, hd, k) => (hd.pos === 'in' ? GRIP.inN : GRIP.outN) * (0.7 + 0.3 * w.st) * (k === w.pref ? 1.08 : 1) * clamp(w.str, 0.8, 1.15);
const gripHold = hd => hd.g ? GRIP.rampFrom + (1 - GRIP.rampFrom) * Math.min(1, hd.age / GRIP.rampT) : 1; // a fresh grip cannot carry a full throw yet
const hand = (w, k) => k === 'l' ? w.hl : w.hr;
// Tension matters before a grip tears. Count the latest jolt even if this
// wrestler's grip update has not yet run on the current simulation tick.
function gripStress(w,k) {
  const h=hand(w,k);
  return Math.max(h.load,h.spike)/gripStrength(w,h,k);
}
function gripReady(w,k) {
  const h=hand(w,k);
  return h.g && h.age+1e-7>=GRIP.rampT && gripStress(w,k)<.85;
}
function leverage(w,k) {
  const h=hand(w,k);
  if (!h.g) return 1; // a free-arm technique has no belt tether
  return gripHold(h)*clamp(1-2.2*Math.max(0,gripStress(w,k)-.85),.42,1);
}
const grips = w => (w.hl.g ? 1 : 0) + (w.hr.g ? 1 : 0);
const beltHands = w => (w.hl.g ? 1 : 0) | (w.hr.g ? 2 : 0);
const ins = w => (w.hl.g && w.hl.pos === 'in' ? 1 : 0) + (w.hr.g && w.hr.pos === 'in' ? 1 : 0);
// how good a belt position is: preferred hand inside and the other hand outside is the ideal
function ctrl(w) { let c = 0; for (const k of ['l', 'r']) { const h = hand(w, k); if (h.g) c += h.pos === 'in' ? (k === w.pref ? 1.2 : 1) : (k !== w.pref ? 1.0 : 0.85); } return c; }
const sideVec = (w, k) => k === 'l' ? { x: w.ny, y: -w.nx } : { x: -w.ny, y: w.nx };

const TEMPERS = ['steady', 'reader', 'bull', 'trickster'];
const temperOf = c => c.tmp || TEMPERS[Math.abs(String(c.name || '').split('').reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) | 0, 7)) % 4];
const SIGS = ['throw', 'pullthrow', 'pull', 'shove', 'twist', 'lift', 'trip'];
const sigOf = c => { if (c.sig) return { sig: c.sig, weak: c.weak || null }; if (c.arche === 'human' || c.arche === 'dummy') return { sig: null, weak: null }; const h = Math.abs(String(c.name || '').split('').reduce((a, ch) => (a * 17 + ch.charCodeAt(0)) | 0, 3)); const pool = c.arche === 'pusher' ? ['shove', 'pull', 'shove', 'pull', 'throw'] : c.arche === 'giant' ? ['shove', 'lift', 'throw', 'pull'] : SIGS, sig = pool[h % pool.length], wk = ['throw', 'pull', 'shove', 'pullthrow'].filter(x => x !== sig); return { sig, weak: wk[(h >> 3) % wk.length] }; };
const TMP = { steady: { rd: 1, fe: 0.08 }, reader: { rd: 1.35, fe: 0.1 }, bull: { rd: 0.5, fe: 0 }, trickster: { rd: 1, fe: 0.3 } };
const START_X = 1.0; // each man crouches behind his own line, well clear of the other
const MH = (w, o) => Math.pow(w.mass / o.mass, TUNE.massHit); // how much a weight advantage adds to a strike, push or throw
function mkW(c, side) {
  return Object.assign({
    x: -side * START_X, y: 0, vx: 0, vy: 0, face: side > 0 ? 0 : Math.PI,
    lx: 0, ly: 0, lvx: 0, lvy: 0, hip: 0.1, hipBump: 0, h: 0.1, st: 1, pref: 'r',
    sx: 0, sy: 0, stagger: 0, stepCD: 0, lock: 0, thrustCD: 0, slapCD: 0, throwCD: 0, liftCD: 0, tripCD: 0, shoveCD: 0,
    oneLeg: 0, legOut: 0, hop: 0, slip: 0, kickT: 0, kickK: 'r', tripT: -9, pullT: -9, open: 0, armHigh: 0, tugCD: 0, steps: 0, chg: 1, wind: null, chk: null, ott: { l: false, r: false }, draw: { l: false, r: false }, drawnT: -9, sideT: -9, wt: 0, fd: 1, stepT: 0, dashCD: 0, lostT: -9, wasC: false, stumbled: true,
    hl: mkHand(), hr: mkHand(), hadGripT: -9, pushing: false, mode: null, modeT: -9, kimedT: -9,
    lifted: 0, liftedT: -9, state: 'stand', fallT: 0, fdx: 0, fdy: 0, loseT: null, loseHow: null,
    last: { act: null, t: -9 }, armT: 0, armSide: 1, armBoth: false, launched: false, comp: 0.5, side, contactT: -9,
    behind: false, brace: true, edgeBrace: false, nx: side, ny: 0, d: 1, leg: 0, legSide: 1, saltT: 0, happy: 0, walk: 0,
    hab: { thrust: 0, pull: 0, throw: 0, trip: 0, grab: 0 },
    ai: { next: 0, side: c.arche === 'human' ? 1 : rnd() < 0.5 ? 1 : -1, mood: c.arche !== 'human' && rnd() < 0.5, moodT: 0, plan: null }
  }, c, { rad: 0.34 + (c.mass - 120) * 0.0012, tmp: temperOf(c), sig: sigOf(c).sig, weak: sigOf(c).weak, sp: 0, kiai: false });
}
function newGame(pc, ec) { return { t: 0, startT: 0, a: mkW(pc, 1), b: mkW(ec, -1), ev: [], contactT: -9, endAt: null, lastAct: 0 }; }
function supOf(g, w) {
  const sp = hyp(w.vx, w.vy); // feet set and squared up is stable; mid-step or side-on is not
  return (0.40 - 0.16 * w.h) * (0.62 + 0.38 * w.st) * (w.behind ? 0.6 : 0.8 + 0.2 * clamp(w.fd, 0, 1)) * (1 - 0.16 * clamp(sp / 1.6, 0, 1) * (w.h > 0.25 ? 1 : 0.4)) * (w.stepT > 0 ? 0.82 : 1) * (w.edgeBrace ? 1.12 : 1) * (w.legOut > 0 ? 0.6 : 1) * (w.oneLeg > 0 ? 0.74 : 1) * (g.t - g.startT < 1.5 ? 1 + 0.1 * (w.comp + (w.compB || 0)) : 1) * (w.bal || 1) * (w.hl.mk > 0 || w.hr.mk > 0 ? TUNE.mkSup : 1);
}
function letGo(w) { for (const k of ['l', 'r']) { const h = hand(w, k); h.g = false; h.want = false; h.reach = 0; h.mk = 0; } }
function fall(g, w, fx, fy) {
  if (w.state !== 'stand') return; w.state = 'fall'; w.fallT = 0; w.fdx = fx; w.fdy = fy; w.lifted = 0; w.pushing = false; letGo(w);
  g.ev.push({ t: 'fall', w });
}
function can(w) { return w.state === 'stand' && w.launched && w.stagger <= 0 && w.lock <= 0 && w.lifted <= 0; }
function push2(o, vx, vy) { o.lvx += vx; o.lvy += vy; if (!o.launched) o.launched = true; }

// Keep a neutral stance distinct from a deliberate step back. Either
// releasing a drive or stepping back from rest can answer a forward tug.
function recoveryInput(w,d) {
  const f=w.sx*w.nx+w.sy*w.ny, cross=Math.abs(w.sy*w.nx-w.sx*w.ny);
  if (d==='fwd') return w.pushing ? 0 : f<-.3 && cross<.55 ? 2 : hyp(w.sx,w.sy)<.2 ? 1 : 0;
  return +(d==='back' ? cross>.55 : f>.6 && cross<.5);
}

function pre(g, w, o, dt) {
  for (const k of ['stagger', 'stepCD', 'lock', 'thrustCD', 'slapCD', 'throwCD', 'liftCD', 'tripCD', 'shoveCD', 'armT', 'saltT', 'oneLeg', 'legOut', 'hop', 'slip', 'kickT', 'stepT', 'dashCD', 'open', 'armHigh', 'tugCD']) w[k] = Math.max(0, w[k] - dt);
  const dx = o.x - w.x, dy = o.y - w.y, d = hyp(dx, dy) || 1e-6, nx = dx / d, ny = dy / d;
  w.d = d; w.nx = nx; w.ny = ny;
  if (w.state !== 'stand') {
    if (w.state === 'fall') { w.fallT += dt; if (w.fallT >= 0.32 && w.loseT == null) { w.loseT = g.t; w.loseHow = 'down'; g.ev.push({ t: 'thud', w }); } }
    const k = Math.exp(-6 * dt); w.vx *= k; w.vy *= k; return;
  }
  const ta = Math.atan2(ny, nx); let da = ta - w.face; while (da > Math.PI) da -= TAU; while (da < -Math.PI) da += TAU;
  const tr8 = (w.stagger > 0 ? 2.2 : 5.0 * (1 - 0.35 * Math.max(0, w.wt))) * clamp(Math.pow(140 / w.mass, TUNE.massTurn), 0.75, 1.3) * dt; w.face += clamp(da, -tr8, tr8);
  w.fd = Math.cos(w.face) * nx + Math.sin(w.face) * ny; w.behind = w.fd < -0.25;
  if (!w.launched) { w.h = w.hip = 0.1; w.wt = 0; return; }
  // a heavy move in its wind-up: it lands when the timer runs out, unless he is knocked out of it
  if (w.wind) { const wd = w.wind, fb = (w.sx * nx + w.sy * ny) < -0.45;
    if (wd.anchor) wd.anchor &= beltHands(w);
    if (w.stagger > 0 || w.lifted > 0) w.wind = null;
    else if (wd.dur > 0.2 && wd.t > 0.06 && wd.t < wd.dur * 0.7 && ((w.arche === 'human' && fb && !wd.b0) || (wd.fe && wd.t >= wd.dur * 0.5))) { // a feint: show it, then take it back
      w.wind = null; w.lock = Math.max(w.lock, 0.06); w.st = Math.max(0, w.st - 0.015); g.ev.push({ t: 'feint', w }); if (wd.fe) { w.ai.plan = CLS(wd.sp) === 'R' ? 'shove' : (grips(w) > 0 ? 'throw' : 'slap'); w.ai.next = g.t + 0.1; } }
    else { w.wind.t += dt; if (w.wind.t >= w.wind.dur) { w.wind = null; exec(g, w, o, wd.sp, wd.anchor); } } }
  if (w.buf) { if (g.t - w.buf.t > TUNE.bufT) w.buf = null; else if (!w.wind && w.lock <= 0 && w.stagger <= 0) { const b = w.buf; w.buf = null; cmd0(g, w, o, b.sp); } }
  // a set-up on you is a threat with one answer: dragged forward -> sit back; rocked onto your heels -> step sideways; turned -> square up to him
  if (w.kz) { const kz = w.kz, age = g.t - kz.t;
    if (age > TUNE.kzWin) w.kz = null;
    else if (w.arche === 'human' && w.stagger <= 0) {
      const input=recoveryInput(w,kz.d);
      if (kz.n0===undefined || input<kz.n0) kz.n0=input;
      if (input>kz.n0 && age>.05) {
        w.kz=null;
        const fast=age<TUNE.recFast;
        g.ev.push({t:'recover',w,fast});
        if (fast) w.rep={t:g.t,c:kz.d==='fwd'?'P':'F'};
      }
    }
    else if (w.arche !== 'human' && w.arche !== 'dummy') { const A = w.ai; if (A.kzSeen !== kz) { A.kzSeen = kz; A.kzClr = aiReads(TUNE.aiRec * TMP[w.tmp].rd * (0.08 + 0.5 * (w.skill || 0.5))) ? g.t + 0.14 + 0.2 * rnd() : null; } if (A.kzClr && g.t >= A.kzClr && w.stagger <= 0) { w.kz = null; A.kzClr = null; g.ev.push({ t: 'recover', w }); } }
  }
  // a heavy move that did not even make him step leaves you open
  if (w.chk && g.t >= w.chk.t) { if (o.state === 'stand' && w.state === 'stand' && o.steps === w.chk.steps && o.lifted <= 0 && o.stagger <= 0) { w.open = Math.max(w.open, w.chk.pen); g.ev.push({ t: 'fail', w }); if (w.chk.hk && w['h' + w.chk.hk].g) { const h0 = w['h' + w.chk.hk]; h0.g = false; h0.want = false; h0.reach = 0; h0.cd = 0.6; g.ev.push({ t: 'break', w, k: w.chk.hk, self: 1 }); } } w.chk = null; }
  const sm = Math.min(1, hyp(w.sx, w.sy)), fwd = w.sx * nx + w.sy * ny, rr = w.rad + o.rad;
  const mc = ctrl(w), oc = ctrl(o), stf = 0.55 + 0.45 * w.st;
  const pushOn = w.pushing && w.stagger <= 0 && w.lifted <= 0 && o.lifted <= 0 && o.state === 'stand' && d < rr + 0.14;
  // weight: how far forward he has committed. More weight pushes harder and is easier to pull down.
  { let tgt = fwd > 0 ? fwd * 0.8 : fwd * 0.6; if (pushOn) tgt = Math.min(1, Math.max(tgt, 0.55) + 0.25); const rate = tgt > w.wt ? 2.4 : fwd < -0.3 ? TUNE.sitBack : sm < 0.2 ? TUNE.sitDown : 1.5; /* letting go eases your weight back; hauling the stick back sits you down fast */ w.wt = clamp(w.wt + clamp(tgt - w.wt, -rate * dt, rate * dt), -0.6, 1); }
  const wp = Math.max(0, w.wt);
  { const b0 = w.brace; w.brace = sm < 0.2 || fwd < -0.3; if (w.brace && !b0) w.braceT0 = g.t; }
  if (!pushOn || w.stagger > 0 || w.open > 0) w.mom = Math.max(0, (w.mom || 0) - (w.stagger > 0 || w.open > 0 ? 6 : 2) * dt);
  // hips: a light stick keeps them low (sliding feet); a full push raises them
  const hipT = w.lifted > 0 ? 0.9 : (w.brace ? 0.12 : lerp(0.16, 0.44, clamp((sm - 0.45) / 0.55, 0, 1)));
  w.hip += clamp(hipT - w.hip, -2.2 * dt, 2.2 * dt); w.hipBump = Math.max(0, w.hipBump - 0.55 * dt);
  w.h = clamp(w.hip + w.hipBump + 0.08 * ins(o), 0, 1); // each inside grip he holds stands you up
  { const bh = o.behind && o.state === 'stand' && d < rr + 0.35, mz = ins(w) === 2 && ins(o) === 0; if (bh && !w.posB) g.ev.push({ t: 'pos', w, k: 'behind' }); if (mz && !w.posM) g.ev.push({ t: 'pos', w, k: 'moro' }); w.posB = bh; w.posM = mz; }
  let pf = w.str * stf * (w.behind ? TUNE.behindPf : 1) * (w.stagger > 0 ? 0.3 : 1) * (w.lock > 0 ? 0.5 : 1) * (w.oneLeg > 0 ? 0.6 : 1) * (w.wind ? 0.7 : 1) * (w.open > 0 ? 0.6 : 1) * (g.t - w.drawnT < 0.1 ? 0.85 : 1);
  if (o.lifted > 0) pf *= 0.8;
  if (w.lifted > 0) pf = 0;
  let tr = (1.3 - 0.8 * w.h) * Math.max(0.6, 1 - 0.09 * oc); if (w.hop > 0) tr *= 0.45; if (w.slip > 0) tr *= 0.7;
  let acc = 9 * pf * tr * (1 + 0.07 * mc) * Math.sqrt(135 / w.mass) * (0.85 + 0.45 * wp);
  // sustained pushing: push (free hands), crush (on the belt), arm bar (against a double inside grip)
  if (pushOn) {
    if (!w.wasPush && g.t - (w.pushEnd || -9) > TUNE.burstCd) { w.burst = 1; w.wt = Math.min(1, w.wt + 0.15); w.st = Math.max(0, w.st - 0.025); w.vx += nx * TUNE.burstV; w.vy += ny * TUNE.burstV; g.ev.push({ t: 'burst', w }); }
    { const ob = o.vx * nx + o.vy * ny; if (ob > 0.12 && w.open <= 0) { const m0 = w.mom || 0; w.mom = Math.min(1, m0 + dt / TUNE.momT); if (m0 < 1 && w.mom >= 1) g.ev.push({ t: 'surge', w }); } else w.mom = Math.max(0, (w.mom || 0) - 1.2 * dt); }
    const km = w.str * stf * MH(w, o) * (1 + 0.4 * wp) * (1 + TUNE.momK * (w.mom || 0)) * (1 + TUNE.burstK * (w.burst || 0) * clamp(Math.pow(140 / w.mass, 0.8), 0.8, 1.25)) * (o.behind ? TUNE.behindK : 1) * (ins(w) === 2 && ins(o) === 0 ? TUNE.moroK : 1);
    if (ins(o) === 2 && ins(w) === 0) { w.mode = 'kime'; o.hl.kimeAt = o.hr.kimeAt = g.t; o.kimeK = km; o.kimedT = g.t; acc *= TUNE.kimeAcc; o.hipBump = Math.max(o.hipBump, 0.25); }
    else if (grips(w) === 1) { // one hand on the belt, the other shoving: upper-arm force out
      const k = 4.4 * clamp(0.6 + (o.h - w.h), 0.2, 1.5) * km;
      w.mode = 'wari'; push2(o, nx * k * dt, ny * k * dt); o.hipBump = Math.min(0.42, o.hipBump + 0.4 * dt); acc *= 1.12;
    } else if (grips(w) > 0) {
      const back = (o.lx * nx + o.ly * ny) / supOf(g, o), k = 3.9 * clamp(0.45 + (o.h - w.h) + back, 0.15, 1.6) * km;
      w.mode = 'crush'; push2(o, nx * k * dt, ny * k * dt);
    } else {
      const k = 4.2 * clamp(0.6 + (o.h - w.h), 0.2, 1.5) * km;
      w.mode = 'push'; push2(o, nx * k * dt, ny * k * dt); o.hipBump = Math.min(0.42, o.hipBump + 0.55 * dt);
      for (const k2 of ['l', 'r']) { const h = hand(o, k2); if (h.reach > 0 && !h.g) h.reach = Math.max(0, h.reach - 1.5 * dt); }
    }
    w.modeT = g.t; w.st = Math.max(0, w.st - 0.05 * dt); g.lastAct = g.t;
  }
  if (w.wasPush && !pushOn) w.pushEnd = g.t; w.wasPush = pushOn; w.burst = Math.max(0, (w.burst || 0) - dt / TUNE.burstT);
  const r = hyp(w.x, w.y); w.edgeBrace = false;
  if (r > R - 0.3) {
    const ex = w.x / r, ey = w.y / r, vo = w.vx * ex + w.vy * ey, sin_ = w.sx * ex + w.sy * ey;
    if (vo > 0 && (w.brace || sin_ < -0.2) && w.stagger <= 0) { const k = Math.min(1, (grips(o) > 0 ? 5 : 8) * dt); w.vx -= ex * vo * k; w.vy -= ey * vo * k; w.edgeBrace = true; if (driving(o) && !w.kiai) { w.sp = Math.min(1, (w.sp || 0) + TUNE.strawSp * dt); if (w.sp >= 1) { w.kiai = true; g.ev.push({ t: 'kiai', w }); } } }
  }
  // rooted: low hips resist being driven back, unless he has got inside on the belt
  if (w.stagger <= 0 && w.hop <= 0 && w.slip <= 0 && w.lifted <= 0 && o.state === 'stand') {
    const vb = -(w.vx * nx + w.vy * ny);
    if (vb > 0) { const kk = 9 * clamp(Math.pow(w.mass / 150, TUNE.heavyRoot), 0.85, 1.25) * clamp(0.45 - w.h, 0, 0.35) / 0.35 * Math.max(0.35, 1 - 0.3 * ins(o) - 0.1 * (grips(o) - ins(o))), q = Math.min(1, kk * dt); w.vx += nx * vb * q; w.vy += ny * vb * q; }
  }
  w.vx += w.sx * acc * dt; w.vy += w.sy * acc * dt;
  const k = Math.exp(-5.5 * dt); w.vx *= k; w.vy *= k;
  // leaning on a man who steps away: stumble forward
  const inC = g.t - w.contactT < 0.06; if (w.wasC && !inC) { w.lostT = g.t; w.stumbled = false; } w.wasC = inC;
  if (!w.stumbled && !inC && g.t - w.lostT < 0.3 && d > rr + 0.12) { w.stumbled = true; if (w.wt > 0.45 && g.t - w.last.t > 0.4 && grips(w) + grips(o) === 0) { push2(w, nx * 1.8 * w.wt, ny * 1.8 * w.wt); w.vx += nx * 0.8; w.vy += ny * 0.8; g.ev.push({ t: 'stumble', w }); } }
  const kl = w.stagger > 0 ? 28 : 42, cl = 9, rx = nx * 0.10 * w.wt + (w.sx - fwd * nx) * 0.06, ry = ny * 0.10 * w.wt + (w.sy - fwd * ny) * 0.06;
  w.lvx += (-kl * (w.lx - rx) - cl * w.lvx) * dt; w.lvy += (-kl * (w.ly - ry) - cl * w.lvy) * dt;
  w.lx += w.lvx * dt; w.ly += w.lvy * dt;
  w.st = clamp(w.st + (0.035 * (w.reg || 1) * clamp(Math.pow(140 / w.mass, TUNE.massReg), 0.7, 1.3) - (g.t - w.contactT < 0.1 ? 0.055 * sm : 0)) * dt, 0, w.stMax || 1);
  // hands
  // Only the start of a single arm pin can divert a palm. Both hands share
  // recovery, so alternating keys or holding both cannot cover every beat.
  const pin = w.ott.l === w.ott.r ? null : w.ott.l ? 'l' : 'r';
  if (pin !== w.pin) {
    w.pin = pin;
    w.pinUntil = 0;
    if (pin && can(w) && !w.wind && !hand(w, pin).g && g.t >= (w.pinReady || 0)) {
      w.pinUntil = g.t + TUNE.pinWin;
      w.pinReady = g.t + TUNE.pinReset;
    }
  }
  const moro = ins(o) === 2; // he has both hands inside: no way to the belt over the top
  const okReach = w.lock <= 0 && w.stagger <= 0 && d < rr + 0.22 && w.lifted <= 0 && o.state === 'stand' && !moro;
  for (const kk of ['l', 'r']) {
    const hd = hand(w, kk), od = hand(o, OTH[kk]); hd.cd = Math.max(0, hd.cd - dt); hd.shoot = Math.max(0, (hd.shoot || 0) - dt);
    const pinned = o.ott[OTH[kk]] && o.state === 'stand' && d < rr + 0.3; // he is pinning this arm against his body
    if (pinned && !hd.g) hd.reach = Math.max(0, hd.reach - 3 * dt);
    { // the load through this grip, in newtons
      const ok = Math.sqrt(o.mass / w.mass) * o.str, kimed = g.t - hd.kimeAt < 0.05;
      hd.pinT = pinned && hd.g ? hd.pinT + dt : Math.max(0, hd.pinT - 2 * dt); hd.moT = moro && hd.g && hd.pos === 'out' ? hd.moT + dt : Math.max(0, hd.moT - 2 * dt); hd.kiT = kimed && hd.g ? hd.kiT + dt : Math.max(0, hd.kiT - 2 * dt);
      hd.spike *= Math.exp(-dt / GRIP.spikeTau);
      const ex = hd.g ? Math.max(0, d - (rr + 0.3)) : 0; if (ex > 0) { const f2 = Math.min(1, ex / 0.5) * GRIP.tetherA * dt, mt = w.mass + o.mass; w.vx += nx * f2 * o.mass / mt; w.vy += ny * f2 * o.mass / mt; o.vx -= nx * f2 * w.mass / mt; o.vy -= ny * f2 * w.mass / mt; }
      hd.load = hd.g ? GRIP.tetherN * ex + hd.spike + ok * (Math.min(GRIP.pinN, GRIP.pinRamp * hd.pinT) + Math.min(GRIP.moroN, GRIP.moroRamp * hd.moT)) + (w.kimeK || 1) * Math.min(GRIP.kimeN, GRIP.kimeRamp * hd.kiT) : 0;
      if (hd.g) { hd.age += dt; hd.over = hd.load > gripStrength(w, hd, kk) ? hd.over + 1 : 0; } else { hd.over = 0; hd.age = 0; }
    }
    if (w.ott[kk]) w.st = Math.max(0, w.st - 0.03 * dt);
    if (hd.g && w.draw[kk]) { o.hipBump = Math.min(0.32, o.hipBump + 0.5 * dt); o.drawnT = g.t; w.st = Math.max(0, w.st - 0.03 * dt); }
    if (hd.mk > 0) {
      hd.mk -= dt;
      if (hd.mk <= 0) { hd.mk = 0; if ((okReach || (moro && w.lock <= 0 && w.stagger <= 0 && d < rr + 0.22)) && w.h <= o.h + 0.06) { hd.g = true; hd.pos = 'in'; hd.spike = 0; hd.over = 0; hd.age = 0; if (od.g) od.pos = 'out'; g.ev.push({ t: 'grip', w, k: kk }); } else { hd.cd = 0.5; w.lock = Math.max(w.lock, 0.25); g.ev.push({ t: 'tech', w, name: 'blocked' }); } }
    } else if (hd.want && !hd.g) {
      if (w.pin === kk && g.t < w.pinUntil) continue; // finish the pin before taking the belt
      if (okReach && hd.cd <= 0 && !pinned) { hd.reach += dt * (kk === w.pref ? 1.15 : 1) * (w.ott[kk] ? 0.6 : 1) * (o.armHigh > 0 ? 1.5 : 1); if (hd.reach >= 0.34) { habit(w, 'grab'); hd.g = true; hd.pos = od.g ? (od.pos === 'in' ? 'out' : 'in') : (((od.want || od.reach > 0) && OTH[kk] === o.pref && kk !== w.pref) || (od.reach > 0 && o.h < w.h - 0.1 && !(hd.shoot > 0))) ? 'out' : 'in'; hd.spike = 0; hd.over = 0; hd.age = 0; hd.reach = 0; g.ev.push({ t: 'grip', w, k: kk }); } }
      else hd.reach = Math.max(0, hd.reach - 2 * dt);
    }
    if (!hd.want && hd.mk <= 0) { hd.g = false; hd.reach = 0; }
    if (hd.g) { w.hadGripT = g.t; if (d > 1.9 || hd.over >= GRIP.breakSteps || w.lifted > 0) { hd.g = false; hd.cd = 0.9; w.lock = Math.max(w.lock, 0.2); w.kz = { d: 'side', t: g.t, ch: 1, src: 'break' }; g.ev.push({ t: 'break', w, k: kk }); } }
  }
}
function post(g, w, o, dt) {
  if (w.lifted > 0) {
    if (o.state !== 'stand') { w.lifted = 0; }
    else {
      w.lifted -= dt; w.x = o.x + o.nx * (w.rad + o.rad - 0.06); w.y = o.y + o.ny * (w.rad + o.rad - 0.06);
      w.vx = o.vx; w.vy = o.vy; w.lx = w.ly = w.lvx = w.lvy = 0; w.liftedT = g.t;
      if (hyp(w.x, w.y) > R + 0.08 && w.loseT == null) { w.loseT = g.t; w.loseHow = 'out'; w.lifted = 0; g.ev.push({ t: 'out', w }); }
      else if (w.lifted <= 0) { w.lifted = 0; w.hipBump = 0.4; w.stagger = 0.25; }
      return;
    }
  }
  w.x += w.vx * dt; w.y += w.vy * dt;
  if (w.state === 'fall') { w.x += w.fdx * 0.5 * dt; w.y += w.fdy * 0.5 * dt; }
  if (w.state === 'stand' && w.launched) {
    const sup = supOf(g, w), L = hyp(w.lx, w.ly);
    if (L > sup) fall(g, w, w.lx / L, w.ly / L);
    else if (L > 0.72 * sup && w.stepCD <= 0 && w.legOut <= 0 && (w.lvx * w.lx + w.lvy * w.ly) / L < 1.5 * Math.sqrt(135 / w.mass) * (0.6 + 0.4 * w.st) * (w.stagger > 0 ? 0.7 : 1)) {
      w.x += w.lx; w.y += w.ly; w.lx *= 0.3; w.ly *= 0.3; w.lvx *= 0.3; w.lvy *= 0.3;
      w.steps++; w.stagger = Math.max(w.stagger, 0.26); w.stepCD = 0.42; w.st = Math.max(0, w.st - 0.02); g.ev.push({ t: 'step', w });
    }
  }
  if (w.loseT == null && hyp(w.x, w.y) > R + 0.03) { w.loseT = g.t; w.loseHow = 'out'; g.ev.push({ t: 'out', w }); }
}
function leanPush(w, o, nx, ny, F, dt) {
  if (o.state !== 'stand') return;
  const hf = clamp(0.6 + 1.2 * (o.h - w.h), 0.2, 1.6), k = 0.35 * hf * (o.behind ? 1.5 : 1) * (1 + 0.06 * ctrl(w));
  o.lvx += nx * F / o.mass * k * dt; o.lvy += ny * F / o.mass * k * dt;
}
function contact(g, A, B, dt) {
  if (A.lifted > 0 || B.lifted > 0) return;
  const dx = B.x - A.x, dy = B.y - A.y, d = hyp(dx, dy) || 1e-6, nx = dx / d, ny = dy / d, rr = A.rad + B.rad;
  const both = A.state === 'stand' && B.state === 'stand';
  if (d < rr) {
    const pen = rr - d, cs = (A.vx - B.vx) * nx + (A.vy - B.vy) * ny;
    let F = 26000 * pen + (cs > 0 ? 1300 * cs : 0); F = Math.min(F, 16000); if (!both) F *= 0.4;
    A.vx -= nx * F / A.mass * dt; A.vy -= ny * F / A.mass * dt; B.vx += nx * F / B.mass * dt; B.vy += ny * F / B.mass * dt;
    if (both) {
      for (const X of [A, B]) if (!X.launched) { X.launched = true; X.hipBump = 0.4; }
      if (cs > 2.2 && g.t - g.contactT > 0.3) g.ev.push({ t: 'clash', w: A, v: cs });
      if (!g.tachi && g.t - (g.startT || 0) < 0.8) {
        const HK = { thrust: TUNE.tThrust, slap: TUNE.tSlap, grab: TUNE.tGrab }, pa = Math.max(0, A.vx * nx + A.vy * ny) * A.mass * (1.15 - A.h) * (HK[A.tHand] || 1), pb = Math.max(0, -(B.vx * nx + B.vy * ny)) * B.mass * (1.15 - B.h) * (HK[B.tHand] || 1), tot = pa + pb; g.tachi = 1;
        g.ev.push({ t: 'crash', w: A, v: clamp(tot / 900, 0.3, 1.6) });
        for (const [X, Y] of [[A, B], [B, A]]) { // hands at the charge
          if (X.tHand === 'slap' && Y.launchStyle !== 'henka') { const under = Y.launchStyle === 'low'; if (!under) { Y.stagger = Math.max(Y.stagger, 0.16); Y.kz = { d: 'side', t: g.t, ch: 1 }; } X.armHigh = 0.5; g.ev.push({ t: 'harite', w: X, v: under ? 0.3 : 1 }); }
          if (X.tHand === 'thrust' && Y.launchStyle !== 'henka') { const under = Y.launchStyle === 'low' || Y.tHand === 'grab'; Y.hipBump = Math.min(0.5, Y.hipBump + (under ? 0.05 : 0.2)); X.hip = Math.max(X.hip, 0.26); X.armT = 0.2; X.armBoth = true; g.ev.push({ t: 'morote', w: X, v: under ? 0.4 : 1 }); }
          if (X.tHand === 'grab') { X.hl.reach = Math.max(X.hl.reach, 0.2); X.hr.reach = Math.max(X.hr.reach, 0.2); }
        }
        for (const [X, Y] of [[A, B], [B, A]]) if (X.launchStyle === 'kachi' && Y.launchStyle !== 'henka') { const lowIn = Y.launchStyle === 'low'; Y.hipBump = Math.min(0.5, Y.hipBump + (lowIn ? 0.1 : 0.26)); if (!lowIn) { Y.thrustCD = Math.max(Y.thrustCD, 0.35); Y.stagger = Math.max(Y.stagger, 0.1); } X.hipBump = Math.min(0.5, X.hipBump + 0.12); g.ev.push({ t: 'kachi', w: X, v: lowIn ? 0.4 : 1 }); }
        if (tot > 200) { const ra = pa / tot, W = ra > 0.56 ? A : ra < 0.44 ? B : null; if (W) { const L = W === A ? B : A, k = clamp(Math.abs(ra - 0.5) * 4, 0.25, 1) * TUNE.tachi, sg = W === A ? 1 : -1; L.hipBump = Math.min(0.5, L.hipBump + 0.2 * k); L.vx += nx * sg * TUNE.tKnock * k; L.vy += ny * sg * TUNE.tKnock * k; push2(L, nx * sg * 0.9 * k, ny * sg * 0.9 * k); W.mom = Math.max(W.mom || 0, 0.6 * k); L.thrustCD = Math.max(L.thrustCD, 0.3 * k); if (k > 0.5) L.kz = { d: 'back', t: g.t, ch: 1, src: 'charge' }; for (const kk of ['l', 'r']) { const h = hand(L, kk); if (!h.g) { h.reach = 0; h.cd = Math.max(h.cd, 0.3 * k); } } g.tachi = W; g.ev.push({ t: 'tachi', w: W, v: k }); } }
      }
      A.contactT = B.contactT = g.contactT = g.t;
      leanPush(A, B, nx, ny, F, dt); leanPush(B, A, -nx, -ny, F, dt);
    }
  }
  if (both && grips(A) + grips(B) > 0 && d > rr - 0.02) {
    const F = 14000 * (d - (rr - 0.02));
    A.vx += nx * F / A.mass * dt; A.vy += ny * F / A.mass * dt; B.vx -= nx * F / B.mass * dt; B.vy -= ny * F / B.mass * dt;
  }
}
// Once per visit to the straw, take the pressure on planted feet and spring
// forward. Both inputs have been sampled and contact resolved for this tick.
function strawPlant(g, w, o) {
  w.plantReady = false;
  const r = hyp(w.x, w.y);
  if (r < R - 0.5) { w.plantT = null; return; }
  if (r < R - 0.3 || w.plantT === -1) return;
  const planted = w.plantT != null;
  const pressure = o.wasPush && !o.wind && can(o) && o.loseT == null && !o.behind;
  const sound = can(w) && w.loseT == null && !w.wind && !w.open && !w.oneLeg && !w.stepT &&
    !w.legOut && w.st >= TUNE.plantCost && w.fd > 0.6 && w.x * w.nx + w.y * w.ny < -0.45 * r;
  if (!pressure || !sound) {
    if (planted) w.plantT = -1;
    return;
  }
  const neutral = hyp(w.sx, w.sy) < 0.2 && !w.pushing;
  if (!planted) {
    if (neutral && w.edgeBrace) w.plantT = g.t;
    return;
  }
  const age = g.t - w.plantT;
  const forward = w.sx * w.nx + w.sy * w.ny;
  if (age > TUNE.plantMax || (age < TUNE.plantMin && !neutral) || forward < -0.3) {
    w.plantT = -1;
    return;
  }
  if (age < TUNE.plantMin) return;
  w.plantReady = true;
  if (forward < 0.7 || Math.abs(w.sx * w.ny - w.sy * w.nx) > 0.5) return;

  // Exchange momentum against the bales. The attacker can still sidestep
  // the follow-up or release pressure before contact to bait the defender.
  const speed = TUNE.plantSpeed * MH(w, o) * (1 + 0.35 * (o.mom || 0)) * (1 - 0.15 * ins(o));
  for (const body of [w, o]) {
    const impulse = speed - Math.min(0, body.vx * w.nx + body.vy * w.ny);
    body.vx += impulse * w.nx;
    body.vy += impulse * w.ny;
  }
  push2(o, w.nx * speed * 0.6, w.ny * speed * 0.6);
  w.plantT = -1;
  w.plantReady = false;
  w.st -= TUNE.plantCost;
  w.wt = Math.max(0.6, w.wt);
  o.mom = o.burst = 0;
  o.kz = { d: 'back', ch: 1, src: 'reversal', t: g.t };
  g.ev.push({ t: 'burst', w });
}
function step(g, dt) {
  g.t += dt; const A = g.a, B = g.b;
  g.n = (g.n | 0) + 1; // alternate who is updated first, so neither side of the ring has an edge
  if (g.n & 1) { pre(g, A, B, dt); pre(g, B, A, dt); } else { pre(g, B, A, dt); pre(g, A, B, dt); }
  contact(g, A, B, dt);
  if (dt > 0) { strawPlant(g, A, B); strawPlant(g, B, A); }
  if (g.n & 1) { post(g, A, B, dt); post(g, B, A, dt); } else { post(g, B, A, dt); post(g, A, B, dt); }
  // At the first irreversible loss of footing, remember the actual last
  // contact. A later input during the fall can't change the winning move.
  if (!A.finish && (A.state==='fall'||A.loseT!=null)) A.finish = finishContact(g,B);
  if (!B.finish && (B.state==='fall'||B.loseT!=null)) B.finish = finishContact(g,A);
}
function finishContact(g,w) {
  const last=w.last;
  return {act:last.act, age:g.t-last.t, edge:last.edge, grip:last.grip, throwK:last.throwK};
}
/* ---- actions ---- */
// what he keeps doing: a good opponent reads it and answers
function habit(w, c) { const h = w.hab; for (const k in h) h[k] *= 0.82; h[c] += 1; }
const HABT = { thrust: 'thrust', shove: 'thrust', nodowa: 'thrust', gaburi: 'thrust', slap: 'pull', sokubiotoshi: 'pull', tsukiotoshi: 'pull', slam: 'pull' };
function mark(g, w, act, extra) {
  { const c = HABT[act] || (TRIPS[act] ? 'trip' : (act === 'tug' || act === 'lift' || act === 'liftfail' || act === 'counter') ? null : 'throw'); if (c) habit(w, c); }
  const r = hyp(w.x, w.y) || 1;
  w.last = Object.assign({ act, t: g.t, grip: grips(w) > 0, edge: r > R - 0.55 && (w.x * w.nx + w.y * w.ny) / r < -0.3 }, extra); g.lastAct = g.t;
  if (act !== 'thrust' && act !== 'gaburi' && act !== 'shove' && act !== 'liftfail' && act !== 'nodowa' && act !== 'tug') w.big = w.last;
  g.ev.push({ t: 'tech', w, name: act });
}
function inReach(w, o, x) { return w.d < w.rad + o.rad + (x || 0.42); }
const clinch = (w, o) => w.d < w.rad + o.rad + 0.16;
function fwdOf(g, o, w) { return (o.lx * -w.nx + o.ly * -w.ny) / supOf(g, o) + 0.15 * (o.vx * -w.nx + o.vy * -w.ny) + 0.75 * Math.max(0, o.wt) + TUNE.momPull * (o.mom || 0) + (o.wind && CLS(o.wind.sp) === 'F' ? TUNE.windFwd * Math.min(1, o.wind.t / o.wind.dur + 0.3) : 0); } // a man loading a drive is already committed forward
function tpow(g, w, o, base, pushK) {
  const hf = clamp(1 + 0.9 * (o.h - w.h), 0.5, 1.7), push = 1.1 * Math.max(0, o.wt);
  return base * w.str * (w.tek || 1) * (0.55 + 0.45 * w.st) * hf * (1 + pushK * push) * MH(w, o) * (o.stagger > 0 ? 1.2 : 1) * (o.legOut > 0 ? 1.25 : 1) * (o.stepT > 0 ? 1.15 : 1) * (1 + 0.2 * (1 - clamp(o.fd, 0, 1))) * (g.t - w.kimedT < 0.3 ? 0.6 : 1) * (o.open > 0 ? 1.2 : 1);
}
function stuff(g, o) { if (o.wind) { o.wind = null; o.stagger = Math.max(o.stagger, 0.25); o.open = Math.max(o.open, 0.5); g.ev.push({ t: 'stuffed', w: o }); } }
function cutGrips(o, amt, under) { for (const k of ['l', 'r']) { const h = hand(o, k); if (h.g) h.spike += amt * GRIP.hitK; else if (h.reach > 0 && (h.reach < 0.2 || !under)) { h.reach = 0; h.cd = TUNE.cutCd; } } } // a clean hit knocks a reaching hand away, unless he came in underneath it
function turnPalm(g, w, o) {
  const k = w.armSide < 0 ? 'r' : 'l', h = hand(o, k);
  if (o.pin !== k || !o.ott[k] || o.ott[OTH[k]] || g.t >= o.pinUntil || h.g || h.mk > 0 ||
      !can(o) || o.wind || o.pushing || o.armT > 0 || o.open > 0 || o.behind || o.st < TUNE.pinCost) return false;
  const across = sideVec(o, k), speed = TUNE.pinTurn * MH(o, w) * (1 + Math.max(0, w.wt));
  push2(w, across.x * speed, across.y * speed);
  o.pinUntil = 0;
  o.st -= TUNE.pinCost;
  w.jab = 0;
  w.kz = { d: 'side', t: g.t, src: 'pin' };
  habit(w, 'thrust');
  g.lastAct = g.t;
  g.ev.push({ t: 'read', k: 'perfect', w, sp: { t: 'thrust' } });
  if (!o.kiai) {
    o.sp = Math.min(1, o.sp + TUNE.spRead);
    if (o.sp >= 1) { o.kiai = true; g.ev.push({ t: 'kiai', w: o }); }
  }
  return true;
}
// A square wrestler with a free recovery step gives ground. When both
// feet are busy or the hips have already turned, the same hit tips him.
function straightImpact(w,o,J,kb,shift) {
  const footing=o.fd>.7 && !o.open && !o.oneLeg && !o.legOut && !o.stepT &&
    !o.stagger && !o.stepCD && !o.wind && !o.kz;
  const give=footing ? shift*clamp(o.st*1.5,0,1)*clamp((.44-o.h)/.2,0,1) : 0;
  push2(o,w.nx*J*(1-give),w.ny*J*(1-give));
  o.vx+=w.nx*J*(kb+give);
  o.vy+=w.ny*J*(kb+give);
}
function thrust(g, w, o) {
  if (!can(w) || w.wind || w.thrustCD > 0 || o.lifted > 0) return false;
  const myG = grips(w);
  if (myG === 2) { // belly bump
    const set=gripReady(w,'l') && gripReady(w,'r') && clinch(w,o) && !w.oneLeg && !w.legOut && !w.stepT;
    const transfer=set ? 1 : .65*Math.min(leverage(w,'l'),leverage(w,'r'));
    w.thrustCD = 0.45; w.wt = Math.min(1, w.wt + 0.12); w.st = Math.max(0, w.st - 0.025); w.vx += w.nx * 2.0; w.vy += w.ny * 2.0;
    const hf = clamp(1 + 0.8 * (o.h - w.h), 0.5, 1.6), J = 1.15 * w.str * (0.55 + 0.45 * w.st) * hf * MH(w, o)*transfer;
    push2(o, w.nx * J, w.ny * J); o.vx += w.nx * 0.8*transfer; o.vy += w.ny * 0.8*transfer; o.hipBump = Math.min(0.5, o.hipBump + 0.07*transfer);
    if (set) {
      stuff(g,o); o.slip=.35;
      o.kz={d:'back', t:g.t, src:'bump', n0:recoveryInput(o,'back')};
    }
    mark(g,w,'gaburi'); g.ev.push({t:'hit',w:o,v:J}); return true;
  }
  { const gap = g.t - (w.thrT || -9); w.mash = gap < TUNE.mashGap ? Math.min(4, (w.mash || 0) + 1) : gap > 0.55 ? 0 : Math.max(0, (w.mash || 0) - 1); w.setT = gap >= 0.42 && gap < 1.3; w.thrT = g.t; }
  const mashK = w.mash >= 2 ? 1 / (1 + TUNE.mashPen * (w.mash - 1)) : w.setT ? TUNE.setThr : 1;
  w.thrustCD = 0.24 * clamp(Math.pow(w.mass / 140, TUNE.massCd), 0.85, 1.5); w.armT = 0.18; w.armBoth = false; w.armSide = -w.armSide; w.st = Math.max(0, w.st - 0.022 * (1 + 0.45 * (w.mash || 0))); w.wt = Math.min(1, w.wt + 0.08);
  if (myG === 1) w.armSide = w.hl.g ? 1 : -1; // only the free hand can strike
  if (inReach(w, o) && o.state === 'stand') {
    if (turnPalm(g, w, o)) return true;
    const timing = 1 + 0.35 * clamp((w.vx * w.nx + w.vy * w.ny) / 1.5, 0, 1), hf = clamp(1 + 0.7 * (o.h - w.h), 0.5, 1.6), pun = g.t - (o.whiffT || -9) < TUNE.whiffWin && grips(o) === 0;
    if (pun) { o.whiffT = -9; o.stagger = Math.max(o.stagger, 0.16); o.kz = { d: 'back', t: g.t, src: 'punish' }; g.ev.push({ t: 'punish', w }); }
    const J = 1.9 * w.str * (0.55 + 0.45 * w.st) * MH(w, o) * timing * hf * (grips(o) > 0 ? 0.55 : (o.hl.reach > 0 || o.hr.reach > 0) ? 1.25 : 1) * (o.behind ? 1.5 : 1) * (myG === 1 ? 0.7 : 1) * (o.open > 0 ? 1.2 : 1) * (o.brace && o.h < 0.2 ? 0.75 : 1) * mashK * (o.edgeBrace ? TUNE.edgeThrust : 1) * (w.arche === 'pusher' ? TUNE.pushThr : 1) * (w.d - w.rad - o.rad > TUNE.tipAt ? TUNE.tipK : 1) * (pun ? TUNE.whiffPun : 1); // a thrusting specialist's hands are heavier
    straightImpact(w,o,J,grips(o)>0 ? .26 : .5,.28);
    o.hipBump = Math.min(0.5, o.hipBump + 0.14); o.st = Math.max(0, o.st - (grips(o) > 0 ? 0.004 : 0.018));
    cutGrips(o, 0.3, o.h < w.h - TUNE.under); if (J > 1.2 && o.wind && CLS(o.wind.sp) === 'F') stuff(g, o); if (J > 1.7) o.kz = { d: 'back', t: g.t, ch: 1, src: 'thrust' };
    w.jab = g.t - (w.jabT || -9) < TUNE.jabWin && (w.mash || 0) < 2 ? (w.jab || 0) + 1 : 1; w.jabT = g.t; if (w.jab >= 2) { o.kz = { d: 'back', t: g.t, src: 'thrust2' }; g.ev.push({ t: 'onetwo', w }); }
    w.lx += w.nx * 0.04; w.ly += w.ny * 0.04; mark(g, w, 'thrust'); g.ev.push({ t: 'hit', w: o, v: J });
  } else { w.lx += w.nx * 0.07; w.ly += w.ny * 0.07; w.wt = Math.min(1, w.wt + 0.2); w.open = Math.max(w.open, TUNE.whiffOpen); w.thrustCD = 0.34; w.whiffT = g.t; g.ev.push({ t: 'whiff', w }); }
  return true;
}
function shove(g, w, o) { // two-handed thrust
  if (!can(w) || w.shoveCD > 0 || o.lifted > 0) return false;
  w.shoveCD = 0.75; w.thrustCD = 0.35; w.armT = 0.18; w.armBoth = true; w.st = Math.max(0, w.st - 0.04); w.wt = Math.min(1, w.wt + 0.25);
  if (inReach(w, o) && o.state === 'stand') {
    const hf = clamp(1 + 0.7 * (o.h - w.h), 0.5, 1.6), J = 3.1 * TUNE.shoveK * (o.edgeBrace ? TUNE.edgeShove : 1) * w.str * (0.55 + 0.45 * w.st) * MH(w, o) * hf * (grips(o) > 0 ? 0.5 : 1) * (w.chg || 1) * (w.rdm || 1) * (o.open > 0 ? 1.3 : 1); stuff(g, o);
    straightImpact(w,o,J,.3,.4);
    o.hipBump = Math.min(0.5, o.hipBump + 0.2); cutGrips(o, 0.6, false); if (o.h > TUNE.tallH && !o.brace) o.stagger = Math.max(o.stagger, TUNE.shoveStag); /* a man standing tall in front of a clean shove is knocked off his feet for a moment */
    w.lx += w.nx * 0.09; w.ly += w.ny * 0.09; mark(g, w, 'shove'); g.ev.push({ t: 'hit', w: o, v: J });
  } else { w.lx += w.nx * 0.13; w.ly += w.ny * 0.13; w.lock = 0.3; w.whiffT = g.t; g.ev.push({ t: 'whiff', w }); }
  return true;
}
const edgeBack = w => { const r = hyp(w.x, w.y) || 1; return r > R - 0.55 && (w.x * w.nx + w.y * w.ny) / r < -0.3; };
function slapDown(g, w, o) {
  if (w.state !== 'stand' || !w.launched || w.slapCD > 0 || w.stagger > 0) return false;
  if (o.lifted > 0) { o.lifted = 0; fall(g, o, -w.nx, -w.ny); mark(g, w, 'slam'); w.slapCD = 0.7; return true; }
  if (w.lock > 0) return false;
  w.slapCD = 0.7; w.armT = 0.18; w.armBoth = true; w.pullT = g.t;
  if (inReach(w, o, 0.5) && o.state === 'stand') {
    const f = fwdOf(g, o, w), low = o.h < 0.2, J = (TUNE.pullBase + TUNE.pullK * Math.max(0, f - TUNE.pullAt)) * w.str * MH(w, o) * (low ? 1.15 : 1) * (w.chg || 1) * (w.rdm || 1) * (o.open > 0 ? 1.3 : 1) * (grips(o) > 0 ? TUNE.pullHeld : 1), had = grips(w) + grips(o) > 0; // a man with a hold on your belt is hard to pull past
    push2(o, -w.nx * J, -w.ny * J); w.vx -= w.nx * 1.4; w.vy -= w.ny * 1.4; w.hipBump += 0.2;
    mark(g, w, low ? 'sokubiotoshi' : 'slap', { grip: had }); if (f < TUNE.pullAt) { w.lock = 0.35; w.open = Math.max(w.open, TUNE.pullOpen); w.hipBump = Math.min(0.5, w.hipBump + 0.15); letGo(w); } g.ev.push({ t: 'hit', w: o, v: J });
  } else { w.lock = 0.3; g.ev.push({ t: 'whiff', w }); }
  return true;
}
function sideDeflect(g, w, o, s) {
  if (!can(w) || w.slapCD > 0) return false;
  w.slapCD = 0.7; w.armT = 0.18; w.armBoth = true;
  if (inReach(w, o, 0.5) && o.state === 'stand') {
    const px = -w.ny * s, py = w.nx * s, f = fwdOf(g, o, w), m = w.str * MH(w, o);
    let ix, iy, J, name;
    if (o.big && g.t - o.big.t < 0.35 && o.big.imp && (o.big.act === 'tottari' || o.big.act === 'kotenage')) { // he went for your arm: turn it back on him
      w.lvx -= o.big.imp.x * 0.55; w.lvy -= o.big.imp.y * 0.55; J = 2.6 * m; ix = (-w.nx * 0.6 + px * 0.8) * J; iy = (-w.ny * 0.6 + py * 0.8) * J; name = 'sakatottari';
    } else if (o.armHigh > 0 || (g.t - o.last.t < 0.28 && (o.last.act === 'thrust' || o.last.act === 'shove'))) { // catch the thrusting arm
      const low = w.brace && w.h < 0.25, cross = w.sx * -w.ny + w.sy * w.nx, back = w.wt < -0.1;
      name = low ? 'ipponzeoi' : back ? 'amiuchi' : Math.abs(cross) > 0.5 ? 'kainahineri' : 'tottari';
      const a = low ? 0.9 : back ? 0.95 : name === 'kainahineri' ? 0.5 : 0.7, b2 = low ? 0.4 : back ? 0.2 : name === 'kainahineri' ? 0.85 : 0.7;
      J = (TUNE.catchB + TUNE.catchK * Math.max(0, f - 0.3)) * m * (low ? 1.15 : 1); ix = (-w.nx * a + px * b2) * J; iy = (-w.ny * a + py * b2) * J; w.vx -= px * 0.8; w.vy -= py * 0.8;
    } else {
      J = (1.1 + 3.0 * Math.max(0, f - 0.2)) * m; ix = px * J; iy = py * J; w.vx -= px * 1.0; w.vy -= py * 1.0; w.hipBump += 0.12; name = 'tsukiotoshi'; if (f < 0.2) w.lock = 0.3;
    }
    { const cg = (w.chg || 1) * (w.rdm || 1); ix *= cg; iy *= cg; J *= cg; }
    push2(o, ix, iy); o.kz = { d: 'side', t: g.t, src: 'swat' }; mark(g, w, name, { imp: { x: ix, y: iy } }); g.ev.push({ t: 'hit', w: o, v: J }); 
  } else w.lock = 0.25;
  return true;
}
// A carry is a finish. Check leverage at impact so a recovered opponent
// or a broken grip can stop even a well-prepared attempt.
function lift(g, w, o, spirit = false) {
  if (w.state !== 'stand' || !w.launched || w.stagger > 0 || w.lifted > 0 || w.liftCD > 0 || o.state !== 'stand' || o.lifted > 0) return false;
  const ready = spirit || o.stagger > 0 || o.open > 0 || setUp(g, o, { t: 'lift' });
  const planted = gripReady(w,'l') && gripReady(w,'r') &&
    clinch(w, o) && w.fd > 0.68 && !w.stepT && !w.legOut && !w.oneLeg;
  const adv = (o.h - w.h) + 0.08 * ins(w) - 0.25 * Math.max(0, -o.wt) - (o.brace ? 0.06 : 0);
  if (ready && planted && w.lock <= 0 && w.st >= 0.25 && adv > 0.02 && o.mass < w.mass * w.str * 1.18 * (0.6 + 0.4 * w.st) * (1 + adv)) {
    w.liftCD = 2; o.lifted = Math.min(1.1, 0.6 + adv * 1.2); letGo(o); w.st -= 0.2; mark(g, w, 'lift'); g.ev.push({ t: 'lift', w: o });
  } else {
    w.liftCD = 1.3; w.st = Math.max(0, w.st - TUNE.liftStall);
    w.lock = Math.max(w.lock, 0.35); w.open = Math.max(w.open, TUNE.rawOpen);
    w.hipBump = Math.min(0.5, w.hipBump + 0.22); mark(g, w, 'liftfail');
  }
  return true;
}
// footwork: a quick shuffle step. Repositions fast, but you are light on your feet for a moment.
const pivotPlanted = w => w.fd > 0.68 && !w.stepT && !w.oneLeg && !w.legOut && !w.hop && !w.slip;
function dash(g, w, dx, dy, o) {
  if (!can(w) || w.dashCD > 0 || w.st < 0.08) return false; const m = hyp(dx, dy); if (m < 0.01) return false;
  const ux = dx / m, uy = dy / m, f = ux * w.nx + uy * w.ny, lx = ux - f * w.nx, ly = uy - f * w.ny, linked = o && o.state === 'stand' && grips(w) + grips(o) > 0;
  // Sample the supporting foot before the shuffle itself lifts it.
  const planted = pivotPlanted(w);
  w.dashCD = 0.6; w.stepT = 0.2; w.st = Math.max(0, w.st - 0.035);
  w.sideT = hyp(lx, ly) >= TUNE.slipLat ? g.t : -9; // only a step across his line can slip a shove, not a hop back or a lunge
  w.vx += ux * 4.0; w.vy += uy * 4.0; w.wt = clamp(w.wt + 0.3 * f, -0.6, 1);
  if (o && o.state === 'stand' && grips(o) > 0 && grips(w) === 0 && f < 0.3) { for (const k of ['l', 'r']) { const h = hand(o, k); if (h.g) h.spike += GRIP.wrenchK * clamp(Math.sqrt(140 / w.mass), 0.85, 1.2); } g.ev.push({ t: 'wrench', w }); } // step off the line to tear his hand from your belt
  let wheeled = false;
  if (linked) { // locked up: a side step wheels him around, a back step drags him forward
    const k = MH(w, o); o.vx -= lx * 1.6 * k; o.vy -= ly * 1.6 * k; if (hyp(lx, ly) > 0.5) o.stepT = Math.max(o.stepT, 0.18);
    // Wheel a driver onto one leg by stepping towards a planted belt hand.
    // Pinning that arm or taking the weight back stops the turn.
    const side = uy * w.nx - ux * w.ny, key = side > 0 ? 'r' : 'l';
    if (planted && Math.abs(side) >= TUNE.slipLat && gripReady(w,key) && !o.ott[OTH[key]] &&
        w.st >= TUNE.wheelCost && w.open <= 0 && !w.wind && !w.behind && driving(o) && clinch(w, o) && o.lifted <= 0) {
      const load = TUNE.wheelLean * k * (1 + Math.max(0, o.wt));
      push2(o, lx * load, ly * load);
      // Catch the first half of a live drive across the belt. He can keep
      // pushing and square up, but loses the rest of that initial burst.
      if (o.pushing && o.wasPush && o.burst > 0.5) o.burst = 0;
      w.st -= TUNE.wheelCost;
      o.kz = { d: 'side', t: g.t, src: 'wheel', ch: 1 };
      wheeled = true;
    }
    if (f < -0.5 && grips(w) > 0) {
      // A free hand has full arm leverage, but cannot pull on the belt.
      const pull = Math.max(w.hl.g ? leverage(w, 'l') : 0, w.hr.g ? leverage(w, 'r') : 0);
      o.wt = Math.min(1, o.wt + 0.3 * pull);
      o.vx -= w.nx * 1.2 * pull; o.vy -= w.ny * 1.2 * pull;
    }
  }
  if (o && o.state === 'stand' && edgeBack(w) && Math.abs(f) < 0.6) { const r = hyp(w.x, w.y) || 1, tx = -w.y / r, ty = w.x / r, sg = ux * tx + uy * ty > 0 ? 1 : -1; w.vx += tx * sg * TUNE.circV - (w.x / r) * 1.2; w.vy += ty * sg * TUNE.circV - (w.y / r) * 1.2; /* run the rim, and come off it */
    if (!wheeled && clinch(w, o) && driving(o) && grips(o) === 0) { o.open = Math.max(o.open, TUNE.circOpen); o.wt = Math.min(1, o.wt + 0.25); o.kz = { d: 'fwd', t: g.t, src: 'circle' }; } g.ev.push({ t: 'circle', w }); }
  g.ev.push({ t: 'dash', w }); return true;
}
const tripFollow = (g, w) => w.last.t === w.tripT && !!TRIPS[w.last.act] && g.t - w.tripT < 0.45 && w.open <= 0 && w.stagger <= 0 && w.lifted <= 0;
// one hand does something: dir is 'side' (throw), 'down' (pull), 'up' (lift or twist)
function handTech(g, w, o, k, dir, committed = false) {
  if (w.state !== 'stand' || !w.launched) return false;
  const hd = hand(w, k), od = hand(o, OTH[k]), sv = sideVec(w, k), combo = tripFollow(g, w);
  if (o.lifted > 0) { // he is in the air
    if (dir === 'down') return slapDown(g, w, o);
    if (dir === 'side') { o.lifted = 0; fall(g, o, sv.x, sv.y); o.vx += sv.x * 2; o.vy += sv.y * 2; mark(g, w, 'tsukaminage', { throwK: k }); w.throwCD = 0.9; return true; }
    return false;
  }
  const heavy = (w.chg || 1) > 1.17; // held, then flicked
  if (dir === 'fwd' && !hd.g) return false;
  if (!committed && dir === 'up' && grips(w) === 2 && !(heavy && ins(w) === 2)) return lift(g, w, o);
  if (!hd.g && !clinch(w, o) && dir === 'up') { // both hands on a low head, twist
    if (!can(w) || w.slapCD > 0 || !inReach(w, o, 0.45) || o.h > 0.22 || o.state !== 'stand') return false;
    w.slapCD = 0.7; w.armT = 0.18; w.armBoth = true; const f = fwdOf(g, o, w), J = (1.2 + 3.0 * Math.max(0, f - 0.3)) * w.str * MH(w, o) * (w.rdm || 1), ix = (-sv.x * 0.7 - w.nx * 0.5) * J, iy = (-sv.y * 0.7 - w.ny * 0.5) * J;
    push2(o, ix, iy); mark(g, w, 'tokkurinage', { imp: { x: ix, y: iy } }); g.ev.push({ t: 'hit', w: o, v: J }); return true;
  }
  if (!hd.g && !clinch(w, o)) return dir === 'side' ? sideDeflect(g, w, o, k === 'r' ? 1 : -1) : dir === 'down' ? slapDown(g, w, o) : false;
  if (w.stagger > 0 || w.lifted > 0 || (w.lock > 0 && !combo) || w.throwCD > 0 || o.state !== 'stand') return false;
  w.throwCD = 0.9; w.lock = 0.25; w.hipBump += 0.08; w.st = Math.max(0, w.st - 0.04);
  const hold=leverage(w,k);
  const pb = k === w.pref ? 1.06 : 1, drive = w.sx * w.nx + w.sy * w.ny; let J, name, ix, iy, ctr = (w.chg || 1) * (w.rdm || 1) * hold;
  // Carry the opponent only while the hips are close and the support foot
  // is set. A held input alone cannot put a square defender on the hip.
  const base = clinch(w,o) && w.fd>.68 && !w.stepT && !w.legOut && !w.oneLeg && w.st>.15 && (!hd.g || gripReady(w,k));
  const exposed = o.stagger>0 || o.open>0 || o.oneLeg>0 || o.legOut>0;
  const turned = o.kz && g.t-o.kz.t<TUNE.kzWin && (o.kz.d==='side'||o.kz.d==='fwd');
  // Walking toward a grip isn't the same as committing to a drive.
  const driveIn = (o.wt>.7 && o.wasPush) || (o.vx*-w.nx+o.vy*-w.ny)>.7;
  const carry = base && (w.rdm||1)>=.75 && (exposed || turned || driveIn || (drive>.5 && o.h>w.h+.16));
  const transfer = clamp((w.rdm || 1)*hold, .12, 1);
  const sori = carry && w.h < 0.16 && o.wt > 0.85 && o.h > w.h + 0.22;
  let stalled=false;
  if (o.big && g.t - o.big.t < 0.35 && o.big.imp && NAGE[o.big.act]) { w.lvx -= o.big.imp.x * 0.55; w.lvy -= o.big.imp.y * 0.55; ctr *= 1.25; g.ev.push({ t: 'tech', w, name: 'counter' }); }
  if (dir === 'side') {
    // Without leverage a long wind-up spends the attacker's balance
    // pulling against a planted opponent. A short throw stays available.
    if (heavy && !combo && !carry) {
      ctr*=.62;
      stalled=true;
      w.open=Math.max(w.open,.32);
      w.st=Math.max(0,w.st-.035);
    }
    if (hd.g) {
      J = tpow(g, w, o, 2.45, 0.5) * (hd.pos === 'out' ? 1.12 : 1) * pb; name = hd.pos === 'out' ? 'uwatenage' : 'shitatenage';
      if (carry && hd.pos === 'in' && g.t - w.pullT < 0.7) { J *= 1.2; name = 'yobimodoshi'; }
      else if (carry && heavy && !combo) { J *= 1.12; name = grips(w) === 2 && o.h > 0.45 ? 'yaguranage' : (hd.pos === 'out' && o.h < 0.25) ? 'harimanage' : 'koshinage'; if (name === 'yaguranage') w.kickT = 0.25; }
      else if (combo) { J *= 1.18; name = hd.pos === 'in' ? 'kakenage' : 'nichonage'; o.legOut = Math.max(o.legOut, 0.35); w.oneLeg = Math.max(w.oneLeg, 0.3); w.kickT = Math.max(w.kickT, 0.25); }
      else if (carry && ins(w) === 2 && o.h > 0.74) { J *= 1.12; name = 'gasshohineri'; }
      else if (carry && grips(w) === 2 && o.h > 0.7) { J *= 1.15; name = 'yaguranage'; w.kickT = 0.25; }
      else if (carry && hd.pos === 'out' && o.h < 0.2 && w.h > o.h + 0.1) { J *= 1.1; name = 'harimanage'; }
      else if (carry && drive > 0.5 && w.h < o.h - 0.16) { J *= 1.12; name = 'koshinage'; }
      if (edgeBack(w) && driving(o)) { J *= TUNE.utchK * (1 + 0.15 * Math.min(1, o.mom || 0)); g.ev.push({ t: 'laststand', w }); }
    }
    else if (sori) { J = tpow(g, w, o, 2.5, 0.9); name = 'tsutaezori'; }
    else if (ins(o) === 2) { J = tpow(g, w, o, 2.4, 0.6); name = 'kubinage'; }
    else if (od.g && od.pos === 'in') { J = tpow(g, w, o, 2.5, 0.7); name = 'kotenage'; od.spike += GRIP.armN; }
    else { J = tpow(g, w, o, 2.2, 0.5); name = 'sukuinage'; }
    J *= ctr; if (name === 'tsutaezori') { ix = (-w.nx * 0.8 + sv.x * 0.5) * J; iy = (-w.ny * 0.8 + sv.y * 0.5) * J; } else { ix = sv.x * J; iy = sv.y * J; }
    o.vx += sv.x * 1.6 * transfer; o.vy += sv.y * 1.6 * transfer;
    w.vx -= sv.x * 0.5; w.vy -= sv.y * 0.5;
  } else if (dir === 'fwd') { // leg throws: hook or sweep his legs while throwing off the belt
    const back = Math.max(0, (o.lx * w.nx + o.ly * w.ny) / supOf(g, o) + 0.6 * Math.max(0, -o.wt));
    J = tpow(g, w, o, 2.5, 0.3) * (1 + 0.5 * back) * pb * ctr; name = hd.pos === 'in' ? 'kakenage' : 'nichonage';
    // A brushed ankle doesn't remove the defender's support. The attacker
    // still has to get their own foot back down before they can recover.
    const hooked = base && transfer>=.75 && (exposed || setUp(g,o,{t:'hand',dir:'fwd'}) || back>.5);
    if (!hooked) { J*=.65; stalled=true; }
    ix = (sv.x * 0.75 + w.nx * 0.5) * J; iy = (sv.y * 0.75 + w.ny * 0.5) * J;
    if (hooked) {
      o.legOut = Math.max(o.legOut, 0.35);
      o.vx += sv.x * 1.2; o.vy += sv.y * 1.2;
    }
    w.oneLeg = Math.max(w.oneLeg, 0.4); w.kickT = 0.28; w.kickK = k;
  } else if (dir === 'down') {
    w.pullT = g.t;
    if (sori) { // backward body drops: he goes over the top
      name = hd.g ? 'shumokuzori' : (g.t - o.last.t < 0.35 && o.last.act === 'thrust') ? 'tasukizori' : (od.g && od.pos === 'in') ? 'sototasukizori' : 'izori';
      J = tpow(g, w, o, 2.6, 0.9) * ctr; ix = -w.nx * J; iy = -w.ny * J; w.lock = 0.4;
    }
    else if (hd.g && grips(w) === 2 && base && (w.h > o.h + 0.05 || heavy && carry)) { J = tpow(g, w, o, 2.5, 0.2) * MH(w, o) * ctr; name = 'sabaori'; ix = -w.nx * J; iy = -w.ny * J; }
    else {
      if (hd.g) { J = tpow(g, w, o, 2.3, 0.8) * pb; name = hd.pos === 'out' ? 'uwatedashinage' : 'shitatedashinage'; }
      else if (!(od.g && od.pos === 'in')) { J = tpow(g, w, o, 2.1, 0.9) + 1.5 * Math.max(0, fwdOf(g, o, w) - 0.2); name = 'katasukashi'; }
      else { w.throwCD = 0; w.lock = 0; return slapDown(g, w, o); }
      J *= ctr; ix = (-w.nx * 0.85 + sv.x * 0.45) * J; iy = (-w.ny * 0.85 + sv.y * 0.45) * J; w.vx += -w.nx * 0.5 - sv.x * 1.0; w.vy += -w.ny * 0.5 - sv.y * 1.0;
      o.vx += (-w.nx * 2.2 + sv.x * 1.2)*transfer; o.vy += (-w.ny * 2.2 + sv.y * 1.2)*transfer; o.wt = Math.min(1, o.wt + 0.35*transfer);
    }
  } else { // twist down: on one belt grip, or with no belt at all
    if (hd.g) { J = tpow(g, w, o, 2.4, 0.3) * pb; name = (grips(w) === 2) ? 'gasshohineri' : hd.pos === 'out' ? ((edgeBack(w) || heavy) ? 'osakate' : 'uwatehineri') : 'shitatehineri'; if (name === 'osakate' || name === 'gasshohineri') J *= 1.12; }
    else { J = tpow(g, w, o, 2.1, 0.6); name = ins(o) === 2 ? 'kubihineri' : (od.g && od.pos === 'in') ? 'kotehineri' : w.h < 0.2 ? 'zubuneri' : 'makiotoshi'; }
    J *= ctr; ix = (-sv.x * 0.75 - w.nx * 0.45) * J; iy = (-sv.y * 0.75 - w.ny * 0.45) * J;
  }
  push2(o, ix, iy); mark(g, w, name, { throwK: k, stalled, imp: { x: ix, y: iy } }); g.ev.push({ t: 'hit', w: o, v: J });
  return true;
}
function nodowa(g, w, o) { // throat push: stands him up and rocks him onto his heels, but your arm is high
  if (!can(w) || w.thrustCD > 0 || o.lifted > 0) return false;
  w.thrustCD = 0.5; w.armT = 0.18; w.armBoth = false; w.armHigh = 0.45; w.wt = Math.min(1, w.wt + 0.15); w.st = Math.max(0, w.st - 0.03);
  if (inReach(w, o) && o.state === 'stand') {
    const J = 1.4 * w.str * (0.55 + 0.45 * w.st) * MH(w, o) * (grips(o) > 0 ? 0.6 : 1);
    push2(o, w.nx * J, w.ny * J); o.hipBump = Math.min(0.55, o.hipBump + 0.3); o.wt = Math.max(-0.6, o.wt - 0.35); cutGrips(o, 0.2); stuff(g, o); o.kz = { d: 'back', t: g.t, src: 'nodowa' }; mark(g, w, 'nodowa'); g.ev.push({ t: 'hit', w: o, v: J });
  } else { w.lock = 0.25; g.ev.push({ t: 'whiff', w }); }
  return true;
}
function tug(g, w, o, k) { // a short jerk on the belt: brings his weight forward
  const hd = hand(w, k); if (!can(w) || !hd.g || w.tugCD > 0 || o.state !== 'stand') return false;
  const set=gripReady(w,k) && !w.oneLeg && !w.legOut && !w.stepT;
  const transfer=set ? 1 : .65*leverage(w,k);
  const sv=sideVec(w,k), J=.9*w.str*MH(w,o)*transfer;
  w.tugCD=.5; w.pullT=set?g.t:-9; w.st=Math.max(0,w.st-.015);
  push2(o,-w.nx*J,-w.ny*J);
  o.vx+=(-w.nx+sv.x*.4)*transfer; o.vy+=(-w.ny+sv.y*.4)*transfer;
  o.wt=Math.min(1,o.wt+.3*transfer);
  if(set) o.kz={d:'fwd', t:g.t, src:'tug', n0:recoveryInput(o,'fwd')};
  mark(g,w,'tug'); return true;
}
function surge(g, w, o, k) { // a driving step on the belt that turns him toward that hand
  const hd = hand(w, k); if (!can(w) || !hd.g || w.thrustCD > 0 || o.state !== 'stand') return false;
  if (grips(w) === 2) return thrust(g, w, o);
  // As with a belly bump, commit the full step even if the grip can't carry it.
  const set = gripReady(w, k) && clinch(w, o) && !w.oneLeg && !w.legOut && !w.stepT;
  const transfer = set ? 1 : 0.65 * leverage(w, k);
  const sv = sideVec(w, k), hf = clamp(1 + 0.8 * (o.h - w.h), 0.5, 1.6), J = w.str * (0.55 + 0.45 * w.st) * hf * MH(w, o) * transfer;
  w.thrustCD = 0.45; w.wt = Math.min(1, w.wt + 0.12); w.st = Math.max(0, w.st - 0.025); w.vx += w.nx * 2.0 + sv.x * 0.5; w.vy += w.ny * 2.0 + sv.y * 0.5;
  push2(o, w.nx * J, w.ny * J);
  o.vx += (w.nx * 0.8 - sv.x * 0.5) * transfer;
  o.vy += (w.ny * 0.8 - sv.y * 0.5) * transfer;
  if (set) {
    o.slip = 0.35; stuff(g, o);
    o.kz = { d: 'side', t: g.t, src: 'step', n0: recoveryInput(o,'side') };
  }
  mark(g, w, 'gaburi', { transfer }); g.ev.push({ t: 'hit', w: o, v: J, transfer }); return true;
}
function shoot(g, w, o, k) { // dive for the inside grip: fast and low, but your weight goes with it
  const hd = hand(w, k); if (!can(w) || hd.g || hd.cd > 0 || w.d > w.rad + o.rad + 0.7 || o.state !== 'stand') return false;
  w.vx += w.nx * 1.8; w.vy += w.ny * 1.8; w.hip = Math.max(0.08, w.hip - 0.12); w.wt = Math.min(1, w.wt + 0.4); w.st = Math.max(0, w.st - 0.02);
  if ((o.mode && g.t - o.modeT < 0.1) || o.ott[OTH[k]]) { hd.reach = 0; hd.cd = 0.5; w.open = Math.max(w.open, 0.4); g.ev.push({ t: 'stuffed', w }); return true; }
  hd.want = true; hd.reach = Math.max(hd.reach, 0.2); hd.shoot = 0.6; g.ev.push({ t: 'tech', w, name: 'shoot' }); return true;
}
/* ---- intent: heavy moves wind up, can be charged, and cost you when they fail ---- */
const WIND = { shove: 0.34, slap: 0.32, swat: 0.08, nodowa: 0.16, lift: 0.4, trip: 0.4, side: 0.38, down: 0.34, up: 0.34, fwd: 0.4 };
// every heavy move is either a forward attack (F) or a redirect that uses his weight (R)
const CLS = sp => sp.t === 'shove' || sp.t === 'nodowa' || sp.t === 'lift' || sp.t === 'trip' || (sp.t === 'hand' && sp.dir === 'fwd') ? 'F' : sp.t === 'swat' ? null : 'R';
function throwDir(w, sp) { if (sp.t !== 'hand' || !sp.k) return null; const sv = sideVec(w, sp.k); let x, y; if (sp.dir === 'side') { x = sv.x; y = sv.y; } else if (sp.dir === 'up') { x = -sv.x * 0.75 - w.nx * 0.45; y = -sv.y * 0.75 - w.ny * 0.45; } else if (sp.dir === 'down') { x = -w.nx * 0.85 + sv.x * 0.45; y = -w.ny * 0.85 + sv.y * 0.45; } else return null; const m = hyp(x, y) || 1; return { x: x / m, y: y / m }; }
const HARD = sp => sp.t === 'trip' || sp.t === 'lift' || (sp.t === 'hand' && (sp.dir === 'fwd' || sp.dir === 'up'));
const MK = sp => sp.t === 'hand' ? (sp.dir === 'down' ? 'pullthrow' : sp.dir === 'fwd' ? 'legthrow' : sp.dir === 'up' ? 'twist' : 'throw') : sp.t === 'slap' ? 'pull' : sp.t;
const ROUTES = {
  'reversal>shove': { n: 'Straw reversal' },
  'pin>throw': { n: 'Pin and throw' }, 'pin>shove': { n: 'Pin and drive' },
  'wheel>throw': { n: 'Wheel and throw' }, 'wheel>trip': { n: 'Wheel and sweep' },
  'tug>throw': { n: 'Tug and throw' }, 'tug>twist': { n: 'Tug and twist' }, 'tug>pullthrow': { n: 'Tug and drag down' }, 'tug>pull': { n: 'Tug and slap down' },
  'throw>pullthrow': { n: 'Throw into pulling throw', p: 1.15 }, 'pullthrow>throw': { n: 'Drag and throw', p: 1.1 }, 'throw>trip': { n: 'Throw into leg pick', hard: 1 }, 'pullthrow>trip': { n: 'Drag into leg pick', hard: 1, any: 1 }, 'throw>legthrow': { n: 'Throw into leg throw', hard: 1 },
  'swat>shove': { n: 'Turn him and send him out', p: 1.15 }, 'step>shove': { n: 'Wheel and send him out', p: 1.12 }, 'swat>throw': { n: 'Swat and throw' }, 'break>shove': { n: 'Strip the grip and shove', p: 1.1 }, 'break>throw': { n: 'Strip the grip and throw', p: 1.1 },
  'nodowa>shove': { n: 'Stand him up and shove' }, 'nodowa>trip': { n: 'Stand him up and hook the leg', hard: 1 }, 'nodowa>pull': { n: 'Stand him up, slap him down', any: 1 }, 'thrust>pull': { n: 'Thrust and slap down', any: 1 }, 'shove>pull': { n: 'Push then pull', any: 1 }, 'thrust>shove': { n: 'Thrust and shove' }, 'thrust2>pull': { n: 'One-two, slap down', any: 1, p: 1.12 }, 'thrust2>shove': { n: 'One-two and shove', p: 1.08 }, 'thrust2>pullthrow': { n: 'One-two and drag down', any: 1 },
  'bump>lift': { n: 'Belly bump and lift', hard: 1 }, 'bump>trip': { n: 'Belly bump and trip', hard: 1 }, 'bump>legthrow': { n: 'Belly bump and leg throw', hard: 1 }, 'bump>shove': { n: 'Belly bump and drive' },
  'pull>throw': { n: 'Pull into throw' }, 'pull>pullthrow': { n: 'Pull and drag down' }, 'shove>trip': { n: 'Shove and hook the leg' }, 'shove>lift': { n: 'Shove and lift' }, 'charge>shove': { n: 'Win the charge and drive' }, 'read>shove': { n: 'Read and punish' }, 'read>throw': { n: 'Read and throw' }
};
const routeOf = (o, sp) => o.kz && o.kz.src ? ROUTES[o.kz.src + '>' + MK(sp)] || null : null;
const KZM = { fwd: 'R', back: 'F' };
function setUp(g, o, sp) {
  if ((sp.t === 'trip' || (sp.t === 'hand' && sp.dir === 'fwd')) && g.t - o.pullT < TUNE.pullLeg) return true;
  if (!o.kz || g.t - o.kz.t >= TUNE.kzWin) return false;
  const route = routeOf(o, sp);
  // A glancing hit can speed a follow-up, but only a named continuation
  // (e.g. shove into lift) turns it into leverage for a hard finish.
  if (HARD(sp) && o.kz.ch && !route) return false;
  return o.kz.d === 'side' ? sp.t !== 'swat' : KZM[o.kz.d] === CLS(sp) || !!route?.any;
}
// the reply: he has just landed something and you are still standing. A pull is answered by driving him out as he gives ground; a drive or a throw is answered by using it.
const answers = (g, w, sp) => { const r = w.rep, c = CLS(sp); return !!(r && c && g.t - r.t < TUNE.repWin && w.stagger <= 0 && (r.c === 'P' ? c === 'F' : c === 'R')); };
const driving = o => o.wt > 0.5 || o.pushing || (o.wind && CLS(o.wind.sp) === 'F');
const braced = o => !driving(o) && o.brace && o.wt < 0.3 && o.stagger <= 0 && o.open <= 0 && o.lifted <= 0;
const twoOK = (g, w, o, sp) => sp.t === 'hand' && !!w.two && o.kz?.t === w.two.t && w.two.k === sp.k && w.two.dir !== sp.dir && g.t - w.two.t < TUNE.twoWin && gripReady(w,sp.k) && hand(w,sp.k).age+1e-7>=g.t-w.two.t && o.state === 'stand' && w.stagger <= 0;
function validMove(sp) {
  if (!sp) return false;
  if (sp.t === 'trip') return sp.dir == null || ['fwd', 'back', 'up', 'down'].includes(sp.dir);
  if (['thrust', 'shove', 'slap', 'swat', 'nodowa', 'lift'].includes(sp.t)) return true;
  if (sp.k !== 'l' && sp.k !== 'r') return false;
  return sp.t === 'hand' ? ['side', 'down', 'up', 'fwd'].includes(sp.dir) : ['tug', 'shoot', 'surge'].includes(sp.t);
}
function cmd(g, w, o, sp) { // inputs are buffered for a moment, and a named follow-up cancels the recovery of the move before it
  if (!validMove(sp)) return false;
  // Commit to the move shown at input, even if a grip changes during the
  // buffer or wind-up. The charged double-inside twist stays a redirect.
  const input = sp, pending = w.buf, retry = pending?.input === input || pending?.sp === input;
  if (retry) sp = pending.sp;
  else if (sp.t === 'hand' && sp.dir === 'up' && grips(w) === 2 &&
      !(ins(w) === 2 && (!w.knownMoves || w.knownMoves.heavy) && 1 + 0.35 * (sp.charge || 0) > 1.17)) sp = { t: 'lift', charge: sp.charge };
  // A newer press supersedes the pending move, even if it is a thrust
  // retried by the client or server. Retries reuse the original press.
  if (pending) w.buf = null;
  if (twoOK(g, w, o, sp)) return cmd0(g, w, o, sp);
  if (w.arche === 'human' && w.state === 'stand' && w.launched && sp.t !== 'thrust') {
    if (w.lock > 0 && w.lock < 0.5 && !w.wind && w.stagger <= 0 && routeOf(o, sp) && g.t - o.kz.t < TUNE.kzWin) { w.lock = 0; g.ev.push({ t: 'cancel', w }); }
    else if (w.wind || (w.lock > 0 && w.lock < TUNE.bufT)) { w.buf = retry ? pending : { input, sp, t: g.t }; return false; }
  }
  return cmd0(g, w, o, sp);
}
function handSkill(w,o,sp) {
  if(o.lifted>0) return 'lift';
  return hand(w,sp.k).g ? {side:'throw',down:'bpull',fwd:'legthrow',up:'lift'}[sp.dir] : 'arm';
}
// Automated bouts substitute a basic action if the skill is still locked.
function careerCommand(w, o, sp) {
  const known = w.knownMoves;
  let skill = sp.t;
  if (sp.t === 'hand') {
    skill = handSkill(w,o,sp);
  } else if (sp.t === 'slap') skill = 'pull';
  if (o.lifted > 0 && (sp.t === 'slap' || sp.t === 'hand')) skill = 'lift';
  if (!known[skill] && !['thrust','tug','surge'].includes(skill)) {
    // Substitute a tap of PUSH. Cooldowns, stamina and AI reaction limits still apply.
    return grips(w) === 1 ? { t:'surge', k:w.hl.g ? 'l' : 'r' } : { t:'thrust' };
  }
  return sp.charge && !known.heavy ? { ...sp, charge:0 } : sp;
}
function cmd0(g, w, o, sp) {
  if (w.knownMoves) sp = careerCommand(w, o, sp);
  if (w.arche !== 'human' && w.arche !== 'dummy') { const sk = w.skill == null ? 1 : w.skill; if (HARD(sp) && sk < TUNE.aiHardAt) return false; /* a novice does not have the hard techniques yet */ const gap = TUNE.aiGap * (1 - clamp(sk / TUNE.aiGapTo, 0, 1)); if (gap > 0 && g.t - (w.cmdT || -9) < gap) return false; w.cmdT = g.t; } /* and cannot chain big moves back to back */
  if (w.state !== 'stand' || !w.launched || w.wind) return false;
  const t = sp.t, two = twoOK(g, w, o, sp); if (two) { w.throwCD = 0; w.lock = 0; }
  if (t === 'thrust') return thrust(g, w, o); if (t === 'tug') return tug(g, w, o, sp.k); if (t === 'surge') return surge(g, w, o, sp.k); if (t === 'shoot') return shoot(g, w, o, sp.k);
  if (!can(w) && !(t === 'hand' && tripFollow(g, w))) return false;
  if ((t === 'slap' || t === 'swat') && w.slapCD > 0 && o.lifted <= 0) return false; if (t === 'shove' && w.shoveCD > 0) return false; if (t === 'trip' && w.tripCD > 0) return false;
  if (t === 'hand' && sp.dir === 'fwd' && !hand(w, sp.k).g) return false;
  if (t === 'hand' && w.throwCD > 0 && o.lifted <= 0 && (hand(w, sp.k).g || clinch(w, o))) return false; if (t === 'lift' && (w.liftCD > 0 || grips(w) < 2)) return false; if (t === 'nodowa' && w.thrustCD > 0) return false;
  if (w.arche !== 'human' && w.tmp !== 'bull' && HARD(sp) && !setUp(g, o, sp) && o.open <= 0 && o.stagger <= 0 && o.lifted <= 0) return false; // only a bull throws a hard technique without setting it up
  const c = clamp(sp.charge || 0, 0, 1); let dur = ((t === 'hand' ? WIND[sp.dir] : WIND[t]) + 0.12 * c) * clamp(Math.pow(w.mass / 140, TUNE.massWind), 0.84, 1.3); // heavier men load their moves more slowly
  const counter = w.open <= 0 && o.big && g.t - o.big.t < 0.35 && o.big.imp, combo = t === 'hand' && tripFollow(g, w);
  if (o.lifted > 0 || counter || combo || (t === 'swat' && (o.armHigh > 0 || (g.t - o.last.t < 0.35 && (o.last.act === 'thrust' || o.last.act === 'shove'))))) dur = 0; // reactions are instant
  if (two) { dur = 0; w.twoHit = 1; w.two = null; } /* the second swipe of a two-part throw follows straight through */
  if (w.sig && MK(sp) === w.sig) dur *= TUNE.sigFast;
  if (dur > 0) { // set him up first and the finish comes fast; answer his wind-up with the right kind of move and yours beats it
    const su = setUp(g, o, sp), cls = CLS(sp), ans = o.wind && cls && CLS(o.wind.sp) === 'F' && cls === 'R';
    if (su) dur *= TUNE.kzFast; else if (answers(g, w, sp)) dur = Math.min(dur, 0.09); else if (o.open > 0 || o.stagger > 0) dur *= 0.5; else if (ans) dur = Math.min(dur, Math.max(0.06, (o.wind.dur - o.wind.t) - 0.04));
  }
  if (dur <= 0) return exec(g, w, o, sp);
  w.wind = { sp, t: 0, dur, su: setUp(g, o, sp), b0: (w.sx * w.nx + w.sy * w.ny) < -0.3, ans: answers(g, w, sp) };
  // A throw turns around the chosen hand. A belt trip can still finish
  // with either original grip. New grips cannot replace a stripped hand.
  if (t==='hand' && hand(w,sp.k).g) w.wind.anchor=sp.k==='l'?1:2;
  if (t==='trip' && grips(w)) w.wind.anchor=beltHands(w);
  if (w.arche !== 'human' && w.arche !== 'dummy' && dur > 0.2 && !w.wind.su && !w.wind.ans && rnd() < TUNE.aiFeint * (w.skill || 0.5) * TMP[w.tmp].fe) w.wind.fe = true; g.ev.push({ t: 'wind', w, sp }); return true;
}
// slip: step sideways just as a two-handed shove arrives and it goes past you. It does not work with a hand on either belt, against a true set-up, or against fighting spirit.
function slips(g, w, o) {
  const trueSet = !!o.kz && !o.kz.ch && setUp(g, o, { t: 'shove' });
  return g.t - o.sideT < TUNE.slipWin && !w.kiai && !trueSet && grips(w) + grips(o) === 0 && can(w) && o.state === 'stand' && o.stagger <= 0 && o.lifted <= 0 && inReach(w, o, 0.6);
}
function slipShove(g, w, o, sp) { // both arms hit air and he pitches after them
  w.shoveCD = 0.75; w.thrustCD = 0.35; w.armT = 0.18; w.armBoth = true; w.st = Math.max(0, w.st - 0.04); w.wt = Math.min(1, w.wt + 0.25);
  w.lx += w.nx * 0.13; w.ly += w.ny * 0.13; w.lock = Math.max(w.lock, 0.3); w.open = Math.max(w.open, TUNE.slipOpen); w.whiffT = g.t; w.rep = null; w.chain = 0;
  w.kz = { d: 'fwd', t: g.t, ch: 1, src: 'slip' }; mark(g, w, 'shove'); g.ev.push({ t: 'whiff', w }); g.ev.push({ t: 'read', w, k: 'denied', sp });
  if (!o.kiai) { o.sp = Math.min(1, (o.sp || 0) + TUNE.spRead); if (o.sp >= 1) { o.kiai = true; g.ev.push({ t: 'kiai', w: o }); } }
  return true;
}
function exec(g, w, o, sp, anchor) {
  if (anchor===0) {
    w.lock=Math.max(w.lock,.18); w.open=Math.max(w.open,TUNE.whiffOpen);
    w.whiffT=g.t; w.chain=w.twoHit=0; w.two=null; w.seqT=-9;
    if (sp.t==='trip') w.tripCD=Math.max(w.tripCD,.6);
    else w.throwCD=Math.max(w.throwCD,.4);
    g.ev.push({t:'whiff',w});
    return false;
  }
  // A hand can lose or gain a grip during the wind-up. Recheck the
  // resulting skill before a change of contact turns it into a new move.
  const learned=w.knownMoves||w.manualMoves;
  if(learned && sp.t==='hand' && !learned[handSkill(w,o,sp)]) {
    w.twoHit=0;
    w.lock=Math.max(w.lock,.18);
    g.ev.push({t:'whiff',w});
    return false;
  }
  if (sp.t === 'shove' && slips(g, w, o)) return slipShove(g, w, o, sp);
  const c = clamp(sp.charge || 0, 0, 1), steps = o.steps; w.chg = 1 + 0.35 * c; let ok = false, heavy = true;
  // the read: what was he doing when it landed?
  let rm = 1, rk = null, rn = null; { const cls = CLS(sp), su = setUp(g, o, sp), free = o.lifted > 0 || o.stagger > 0 || o.open > 0;
    if (cls && !free && (inReach(w, o, 0.5) || (sp.t === 'hand' && w['h' + sp.k].g))) {
      const bt = g.t - (o.braceT0 || 0), rt = su ? routeOf(o, sp) : null, light = su && (!(o.kz && o.kz.ch) || !!(rt && rt.hard)); // a true set-up beats a brace; a chained follow-up only comes out fast
      if (light) { rm = TUNE.kzPow; rk = 'combo'; }
      else if (cls === 'R') { if (driving(o)) { rm = TUNE.rdCatch * (1 + TUNE.momCatch * (o.mom || 0)); rk = 'caught'; } else if (braced(o)) { const fresh = bt < TUNE.freshT; rm = TUNE.rdDeny * (fresh ? 0.6 : 1); rk = fresh ? 'perfect' : 'denied'; } else rm = su ? 1 : TUNE.rdRaw; }
      else { if (braced(o)) { rm = bt > TUNE.staleT ? TUNE.rdBreak : 1.06; rk = bt > TUNE.staleT ? 'broke' : null; if (rk && (!HARD(sp) || su) && sp.t !== 'lift') o.hipBump = Math.min(0.5, o.hipBump + 0.12); } else if (!driving(o)) rm = su ? 1 : TUNE.rdRaw; }
      // hard techniques (trips, lifts, twists, leg throws) only work off a set-up; thrown raw they are weak and leave you open
      if (HARD(sp)) { if (su) rm *= !light ? 1 : sp.t === 'trip' ? (o.kz && g.t - o.kz.t < TUNE.tripWin ? TUNE.tripSet : 1) : TUNE.hardSet; /* only a true set-up earns the finisher; a trip must also land inside a tight window after it */ else { rm *= TUNE.hardRaw; if (rk !== 'denied' && rk !== 'perfect') rk = 'raw'; } }
      { const td = throwDir(w, sp), dot = td ? o.sx * td.x + o.sy * td.y : 0; if (td && !light && rk !== 'denied' && rk !== 'perfect') { if (dot > TUNE.rideDot) { rm *= TUNE.rideK; rk = 'rode'; } else if (dot < -TUNE.rideDot) rm *= TUNE.fightK; } } // step the way he throws and you ride it out; fight it and it bites harder
      if (su && !light && rk !== 'denied' && rk !== 'perfect' && rk !== 'rode') { rm *= 1 + TUNE.chainPow * Math.min(3, w.chain || 0); rk = rk || 'chain'; }
      // Apply the named continuation after resolving the defence. A ride,
      // denial or broken setup must never receive a clean sequence bonus.
      if (rt && (rk==='combo' || rk==='chain' || rk==='caught' || rk==='broke')) {
        rn=rt.n;
        rm*=rt.p || 1.04;
      }
    } else if (su) { rm = TUNE.kzPow; rk = 'combo'; } }
  const ans = answers(g, w, sp); if (ans) { rm *= TUNE.repPow; w.rep = null; }
  if (w.twoHit) { w.twoHit = 0; rm = Math.max(rm, 1) * TUNE.twoPow; rk = 'combo'; rn = 'Two-part throw'; }
  const seqA = o.kz && o.kz.src === 'thrust2' && MK(sp) === 'pull' && g.t - o.kz.t < TUNE.kzWin; if (o.kz && o.kz.src === 'pull' && (MK(sp) === 'throw' || MK(sp) === 'pullthrow' || MK(sp) === 'twist') && g.t - (w.seqT || -9) < 1.6) { rm = Math.max(rm, 1) * TUNE.seqPow; rn = 'Thrust, thrust, pull, throw'; rk = 'chain'; w.seqT = -9; } /* four beats landed in order: the finish cannot be braced away */
  if (w.sig && MK(sp) === w.sig) rm *= TUNE.sigPow;
  // fighting spirit: at full meter your next heavy move cannot be read down
  if (w.kiai && CLS(sp)) { rm = Math.max(rm, 1) * TUNE.kiaiPow; rk = 'kiai'; w.kiai = false; w.sp = 0; }
  w.rdm = rm;
  let clean = rk !== 'raw' && rk !== 'rode' && rk !== 'denied' && rk !== 'perfect';
  const previous = w.last, drillGrip = g.drillId && sp.t === 'hand' && hand(w, sp.k).g;
  switch (sp.t) {
    case 'shove': ok = shove(g, w, o); break; case 'slap': ok = slapDown(g, w, o); break; case 'swat': ok = sideDeflect(g, w, o, sp.s || 1); break;
    case 'nodowa': ok = nodowa(g, w, o); heavy = false; break; case 'lift': ok = lift(g, w, o, rk === 'kiai'); heavy = false; break;
    case 'trip': ok = trip(g, w, o, sp.dir, clean); break; case 'hand': ok = handTech(g, w, o, sp.k, sp.dir, true); break;
  }
  if (ok && w.last !== previous && w.last.stalled && clean) {
    clean=false;
    rk='raw';
    rn=null;
  }
  if (ok && w.last !== previous && w.last.act === 'liftfail') {
    if (setUp(g, o, sp)) o.kz = null;
    w.rdm = w.chg = 1;
    w.chain = 0; w.two = null; w.seqT = -9;
    if (rk === 'raw') g.ev.push({ t: 'read', w, k: 'raw', sp });
    return true;
  }
  // Missing still spends the move. It must never grant a reply, set-up,
  // spirit or follow-up to a wrestler standing out of reach.
  if (ok && w.last === previous) {
    w.rdm = w.chg = 1;
    w.chain = 0; w.two = null; w.seqT = -9;
    w.whiffT = g.t;
    w.open = Math.max(w.open, TUNE.whiffOpen);
    if (c > 0) w.st = Math.max(0, w.st - 0.03 * c);
    return true;
  }
  if (g.drillId && w === g.a && clean && ok && w.last && w.last.t === g.t) {
    const id = sp.t === 'hand' ? (drillGrip ? {side:'throw',down:'bpull',up:'twist',fwd:'legthrow'}[sp.dir] : 'arm') : sp.t === 'slap' ? 'pull' : sp.t;
    if (id === g.drillId || (g.drillId === 'heavy' && c > 0.5 && (sp.t === 'trip' || sp.t === 'hand'))) g.ev.push({t:'drillLanded',w});
  }
  if (ok && rk) { const up = (x, v) => { if (x.kiai) return; x.sp = Math.min(1, (x.sp || 0) + v); if (x.sp >= 1) { x.kiai = true; g.ev.push({ t: 'kiai', w: x }); } };
    if (rk === 'combo' || rk === 'chain' || rk === 'caught' || rk === 'broke') up(w, TUNE.spHit); if (ans && clean) up(w, TUNE.spHit); if (rk === 'denied' || rk === 'perfect' || rk === 'rode') up(o, rk === 'perfect' ? TUNE.spRead * 1.4 : TUNE.spRead); }
  if (rk === 'raw' || rk === 'rode') w.chain = 0; if (rk === 'rode' && ok) { const td = throwDir(w, sp); if (td) { o.vx += td.x * 1.2; o.vy += td.y * 1.2; } o.rep = null; }
  if (ok && (rk === 'combo' || rk === 'chain' || rk === 'caught' || rk === 'broke')) { w.chain = (g.t - (w.chainT || -9) < TUNE.chainWin ? (w.chain || 0) : 0) + 1; w.chainT = g.t; } else if (ok && rk) w.chain = 0;
  w.rdm = 1;
  if (ok && clean && seqA) w.seqT = g.t;
  if (ok) w.two = clean && sp.t === 'hand' && hand(w, sp.k).g && o.state === 'stand' && rn !== 'Two-part throw' ? { k: sp.k, dir: sp.dir, t: g.t } : null;
  if (ok && ans && clean) g.ev.push({ t: 'read', w, k: 'answer', sp });
  if (ok && CLS(sp) && o.state === 'stand' && o.lifted <= 0) o.rep = { t: g.t, c: sp.t === 'slap' || (sp.t === 'hand' && sp.dir === 'down') ? 'P' : CLS(sp) };
  if (ok && rk) { g.ev.push({ t: 'read', w, k: rk, sp, n: w.chain || 0, rn: rk === 'combo' || rk === 'chain' || rk === 'caught' || rk === 'broke' ? rn : null }); if (rk === 'denied' || rk === 'perfect') { w.open = Math.max(w.open, TUNE.denyOpen + (rk === 'perfect' ? 0.3 : 0)); w.lock = Math.max(w.lock, 0.3); if (rk === 'perfect') w.stagger = Math.max(w.stagger, 0.2); if (MK(sp) === 'pullthrow' || MK(sp) === 'pull') w.stagger = Math.max(w.stagger, TUNE.pullDenySt); /* he hauled on a rooted man and came off his own feet */ w.kz = { d: 'side', t: g.t, src: 'read' }; }
    if (rk === 'kiai') g.ev.push({ t: 'kiaihit', w });
    if ((rk === 'denied' || rk === 'perfect' || rk === 'raw') && sp.t === 'hand' && sp.k && w['h' + sp.k].g) { const h0 = w['h' + sp.k]; h0.g = false; h0.want = false; h0.reach = 0; h0.cd = 0.6; g.ev.push({ t: 'break', w, k: sp.k, self: 1 }); }
    if (rk === 'raw') { w.open = Math.max(w.open, TUNE.rawOpen); w.lock = Math.max(w.lock, 0.3); }
    if (rk === 'combo' || rk === 'chain') o.kz = null; }
  // what just landed sets up what comes next: dragged forward, rocked back, or turned
  if (ok && CLS(sp) && rk !== 'denied' && rk !== 'perfect' && rk !== 'raw' && rk !== 'rode' && o.state === 'stand' && o.lifted <= 0 && (w.chain || 0) < TUNE.chainMax) o.kz = { d: sp.t === 'slap' || (sp.t === 'hand' && sp.dir === 'down') ? 'fwd' : CLS(sp) === 'F' ? 'back' : 'side', t: g.t, ch: 1, src: MK(sp) };
  w.chg = 1; if (ok && heavy && o.lifted <= 0 && o.state === 'stand') w.chk = { t: g.t + 0.45, steps, pen: 0.36 + 0.2 * c + (sp.t === 'trip' ? 0.25 : 0), hk: sp.t === 'hand' ? sp.k : null }; if (ok && c > 0) w.st = Math.max(0, w.st - 0.03 * c);
  return ok;
}
function trip(g, w, o, dir, clean = true) {
  if (!can(w) || w.tripCD > 0 || o.lifted > 0 || o.state !== 'stand') return false;
  w.tripCD = 2.4; w.kickT = 0.3; w.kickK = w.pref; const myG = grips(w), m = MH(w, o);
  const back = (o.lx * w.nx + o.ly * w.ny) / supOf(g, o) + (o.brace ? 0.25 : 0) + 0.5 * o.hipBump + 0.6 * Math.max(0, -o.wt);
  const fwdS = dir === 'fwd' ? 1 : dir === 'back' ? -1 : 0, cross = dir === 'up' ? -1 : dir === 'down' ? 1 : 0, ro = hyp(o.x, o.y), ps = w.pref === 'r' ? 1 : -1; // the swipe picks the family of trip
  let name = null, J = 0, vx = 0, vy = 0, leg = 0.4, one = 0.55;
  if (!inReach(w, o, 0.3)) { w.lock = 0.3; w.oneLeg = 0.3; g.ev.push({ t: 'whiff', w }); return true; }
  // The supporting foot takes the weight. A last-second turn or a loose
  // belt can turn the kick into a brush, even after an excellent setup.
  const stalled = w.legOut>0 || w.oneLeg>0 || w.stepT>0 || w.hop>0 || w.fd<.55 ||
    w.st<.1 || (myG>0 && !gripReady(w,'l') && !gripReady(w,'r'));
  if (stalled) clean=false;
  const lat = (s, a, b) => { vx = -w.ny * s * a + w.nx * b; vy = w.nx * s * a + w.ny * b; };
  if (g.startT && g.t - g.startT < 0.7 && myG === 0) {
    const cl = Math.max(0, o.vx * -w.nx + o.vy * -w.ny), s = cross || (w.arche === 'human' ? ps : w.ai.side); J = (1.3 + 0.9 * cl) * w.str * m; name = 'ketaguri'; lat(s, 0.5, -0.8); w.vx += -w.ny * s * 1.5; w.vy += w.nx * s * 1.5; leg = 0.35;
  } else if (o.big && g.t - o.big.t < 0.35 && o.big.imp && NAGE[o.big.act]) { // he threw: pick his ankle as he turns
    w.lvx -= o.big.imp.x * 0.55; w.lvy -= o.big.imp.y * 0.55; J = 2.6 * w.str * m; name = 'susotori'; lat(ps, 0.7, -0.5); leg = 0.5;
  } else if (o.behind) { J = 2.6 * w.str * m; name = 'okurigake'; lat(0, 0, 1); }
  else if (myG === 0 && o.fd < 0.45) { J = (1.5 + 2.4 * Math.max(0, o.wt)) * w.str * m; name = 'tsumatori'; vx = Math.cos(o.face); vy = Math.sin(o.face); leg = 0.5; }
  else if (myG > 0) {
    const la = w.last, afterThrow = g.t - la.t < 0.9 && la.throwK;
    if (w.pushing && ins(w) > 0) { J = tpow(g, w, o, 2.7, 0) * (1 + 0.9 * Math.max(0, back)); name = 'mitokorozeme'; lat(0, 0, 1); leg = 0.6; one = 0.55; }
    else if (edgeBack(w) && o.wt > 0.3) { J = tpow(g, w, o, 2.6, 0.7); name = 'kawazugake'; lat(ps, 0.7, -0.5); leg = 0.45; }
    else if (afterThrow) {
      const sv = sideVec(w, la.throwK), pulled = la.act.indexOf('dashinage') > 0 || la.act === 'katasukashi';
      J = tpow(g, w, o, 2.4, 0.3); name = pulled ? (o.wt < 0 ? 'omata' : 'sotokomata') : (o.wt > 0.3 ? 'komatasukui' : 'susoharai');
      if (name === 'susoharai') { vx = sv.x * 0.7 - w.nx * 0.4; vy = sv.y * 0.7 - w.ny * 0.4; } else { vx = w.nx * 0.8 + sv.x * 0.3; vy = w.ny * 0.8 + sv.y * 0.3; leg = 0.6; }
    }
    else if (o.stepCD > 0.15 || o.stagger > 0 || o.stepT > 0) { J = tpow(g, w, o, 2.4, 0.3); name = 'nimaigeri'; lat(ps, 0.9, 0.2); }
    else if (ro > R - 0.55 && fwdS > 0.2) { J = tpow(g, w, o, 2.4, 0); name = 'watashikomi'; lat(0, 0, 1); leg = 0.5; }
    else if (fwdS < -0.4) { J = tpow(g, w, o, 2.3, 0.4); name = ins(w) > 0 ? 'uchimuso' : 'sotomuso'; lat(ps, 0.8, -0.4); leg = 0.35; }
    else if (Math.abs(cross) > 0.5) { const s = cross > 0 ? 1 : -1; if (myG === 1) { J = tpow(g, w, o, 2.3, 0) * (1 + 0.7 * Math.max(0, back)); name = 'chongake'; lat(s, 0.3, 0.85); } else { J = tpow(g, w, o, 2.4, 0.5); name = 'kirikaeshi'; lat(s, 0.8, 0.5); leg = 0.35; } }
    else if (ins(w) > 0) { J = tpow(g, w, o, 2.3, 0) * (1 + 0.9 * Math.max(0, back)); name = 'uchigake'; lat(0, 0, 1); }
    else { J = tpow(g, w, o, 2.5, 0) * (1 + 0.9 * Math.max(0, back)); name = 'sotogake'; lat(0, 0, 1); }
  } else if (clinch(w, o) && (w.brace || dir === 'up' || dir === 'fwd')) {
    if (o.wt > 0.85 && o.h > w.h + 0.22 && w.arche === 'human' && dir !== 'up') { J = tpow(g, w, o, 2.5, 0.9); name = 'kakezori'; lat(0, 0, -1); }
    else if (o.wt < -0.1) { J = 2.2 * w.str * m * (1 + 0.8 * -o.wt); name = 'kozumatori'; lat(0, 0, 1); leg = 0.6; }
    else { name = 'ashitori'; leg = 0.9; if (clean) { o.hop = 0.9; o.hipBump = Math.min(0.5, o.hipBump + 0.2); } J = 0.8 * w.str * m; lat(0, 0, 1); }
  }
  else { const f = fwdOf(g, o, w); J = (1.0 + 2.6 * Math.max(0, f - 0.15)) * w.str * m; name = 'kekaeshi'; lat(0, 0, -1); leg = 0.3; w.vx -= w.nx * 0.8; w.vy -= w.ny * 0.8; }
  { const set = o.stagger > 0 || o.stepT > 0 || o.open > 0 || o.hipBump > 0.3 || Math.abs(o.wt) > 0.8 || (o.big && g.t - o.big.t < 0.6) || (w.rdm || 1) > 1; J *= set ? 0.95 : 0.6; if (!set) leg *= 0.5; }
  // The kick animation also plays on a miss. Only a clean trip earns
  // the instant follow-up or takes the other wrestler off one foot.
  if (clean) { o.legOut = Math.max(o.legOut, leg); w.tripT = g.t; }
  J *= (w.chg || 1) * (stalled ? .4*Math.min(1,w.rdm||1) : (w.rdm||1));
  w.oneLeg = Math.max(w.oneLeg, one * (w.chg || 1)); w.lock = 0.4; w.st = Math.max(0, w.st - 0.1);
  push2(o, vx * J, vy * J); mark(g, w, name, { stalled, imp: { x: vx * J, y: vy * J } }); g.ev.push({ t: 'hit', w: o, v: J });
  return true;
}
// tap on a hand: grab the belt, cancel a reach, or switch an outside grip to inside
function tapHand(g, w, k) {
  const hd = hand(w, k); if (hd.mk > 0 || w.state !== 'stand') return;
  if (hd.g && hd.pos === 'out') { hd.g = false; hd.mk = 0.45; hd.want = true; w.hipBump += 0.1; g.ev.push({ t: 'tech', w, name: 'makikae' }); }
  else if (hd.g) { /* inside grip: keep it */ }
  else if (hd.want) { hd.want = false; hd.reach = 0; }
  else hd.want = true;
}
function release(w, k) { const hd = hand(w, k); hd.want = false; hd.g = false; hd.reach = 0; hd.mk = 0; }
function launch(g, w, style, mult, s, hand) {
  if (w.launched) return; w.launched = true;
  if (!g.startT) g.startT = g.t;
  const v0 = TUNE.chargeV * mult * (0.9 + 0.2 * w.str);
  // what the hands do at the charge: null = chest to chest, 'thrust' = two-handed thrust, 'slap' = face slap, 'grab' = go straight for the belt
  w.tHand = style === 'henka' ? null : hand || null; w.launchT = g.t;
  if (w.tHand === 'grab') { w.hl.want = w.hr.want = true; } else if (w.tHand === 'thrust') { w.hl.cd = w.hr.cd = 0.5; }
  if (style === 'henka') { const px = -w.ny * s, py = w.nx * s; w.vx = px * 2.8 + w.nx * 0.5; w.vy = py * 2.8 + w.ny * 0.5; w.hipBump = 0.15; w.hip = 0.3; w.wt = 0; w.stepT = 0.2; }
  else if (style === 'kachi') { w.vx = w.nx * v0 * 0.85; w.vy = w.ny * v0 * 0.85; w.lx = w.nx * 0.03; w.ly = w.ny * 0.03; w.hip = 0.26; w.wt = 0.4; w.armHigh = 0.5; } // forearm up under his chin: less drive, but it stands him up
  else if (style === 'low') { w.vx = w.nx * v0 * 1.2; w.vy = w.ny * v0 * 1.2; w.lx = w.nx * 0.12; w.ly = w.ny * 0.12; w.hip = 0.06; w.wt = 0.95; }
  else { w.vx = w.nx * v0; w.vy = w.ny * v0; w.lx = w.nx * 0.05; w.ly = w.ny * 0.05; w.hip = 0.2; w.wt = 0.55; }
  w.launchStyle = style; g.ev.push({ t: 'launch', w });
}
/* ---- AI ---- */
// Temperament, skill and scouting can stack. Even a veteran misses a tell.
function aiReads(chance) { return rnd() < Math.min(TUNE.aiReadCap, chance); }

function canPlanLift(w,o) {
  return !w.liftCD && w.skill>=TUNE.aiHardAt && w.st>=.3 && clinch(w,o) &&
    pivotPlanted(w) && gripReady(w,'l') && gripReady(w,'r');
}

// Choose a finish the wrestler can actually support. Auto-career players
// keep their learned move policy instead of inheriting a name-based style.
function signatureMove(w,o) {
  if (w.knownMoves || w.st < .16 || !pivotPlanted(w) || w.open || o.lifted || !inReach(w,o)) return null;
  const n=grips(w);
  switch(w.sig) {
    case 'pull': return !w.slapCD && !n ? {t:'slap'} : null;
    case 'shove': return !w.shoveCD && !n ? {t:'shove'} : null;
    case 'trip':
      return !w.tripCD && w.skill>=TUNE.aiHardAt && inReach(w,o,.3) &&
        (!n || gripReady(w,'l') || gripReady(w,'r')) ? {t:'trip',dir:'fwd'} : null;
    case 'lift':
      return canPlanLift(w,o) ? {t:'lift'} : null;
    case 'throw': case 'pullthrow': case 'twist': {
      if (w.throwCD || !clinch(w,o)) return null;
      // With both hands an upward swipe becomes a lift.
      if (w.sig==='twist' && (n!==1 || w.skill<TUNE.aiHardAt)) return null;
      const k=gripReady(w,w.pref)?w.pref:OTH[w.pref];
      if (!gripReady(w,k)) return null;
      return {t:'hand',k,dir:w.sig==='throw'?'side':w.sig==='twist'?'up':'down'};
    }
    default: return null;
  }
}

// Show the first beat through ordinary actions. The second beat depends
// on the resulting imbalance still being there at the next decision.
function signatureSetup(g,w,o) {
  const finish=signatureMove(w,o);
  if (!finish) return false;
  let sp;
  if (finish.t==='hand') {
    if (w.tugCD) return false;
    sp={t:'tug',k:finish.k};
  } else {
    if (w.thrustCD) return false;
    if (grips(w)===2) sp={t:'thrust'}; // belly bump
    else if (finish.t==='slap') {
      if (grips(o) || o.wt<.3) return false;
      sp={t:'thrust'};
    } else sp={t:'nodowa'};
  }
  if (!cmd(g,w,o,sp)) return false;
  w.ai.next=g.t+(w.wind?.dur || 0)+lerp(.25,.13,w.skill);
  return true;
}

function beltHand(w) {
  const pref=w.pref, other=OTH[pref];
  const primary=hand(w,pref), second=hand(w,other);
  if (!primary.g) return other;
  if (!second.g) return pref;
  const a=gripReady(w,pref), b=gripReady(w,other);
  if (a!==b) return a?pref:other;
  return second.pos==='out'?other:pref;
}
function ai(g, w, o) {
  if (w.state !== 'stand' || !w.launched) { w.sx = w.sy = 0; w.pushing = false; return; }
  const s = w.skill, A = w.ai, d = w.d, r = hyp(w.x, w.y), ux = r ? w.x / r : 0, uy = r ? w.y / r : 0;
  const turnHand=()=>w.arche==='belt'?beltHand(w):w.hl.g?'l':'r';
  const myG = grips(w), hisG = grips(o);
  let mx = w.nx, my = w.ny;
  const backToEdge = r > R - 0.75 && (ux * w.nx + uy * w.ny) < -0.2;
  const tx = -w.ny * A.side, ty = w.nx * A.side;
  if (w.arche === 'dummy') { mx = -w.x; my = -w.y; }
  else if (backToEdge) { mx = w.nx * 0.25 + tx * 0.9 - ux * 0.3; my = w.ny * 0.25 + ty * 0.9 - uy * 0.3; }
  else if (w.arche === 'tech' && myG === 0) {
    // Circle wider against a heavier opponent. Once caught, shorten the step
    // so the belt hand can come free without giving up the centre.
    const angle=.55+(!hisG && !w.knownMoves ? Math.min(.35,Math.max(0,o.mass/w.mass-1)*2.4*s) : 0);
    mx += tx * angle; my += ty * angle;
  }
  else if (myG + hisG > 0) { const ro = hyp(o.x, o.y) || 1; mx = w.nx * 0.7 + o.x / ro * 0.5; my = w.ny * 0.7 + o.y / ro * 0.5; }
  if (r > R - 0.4) { const vo = mx * ux + my * uy; if (vo > 0) { mx -= ux * vo; my -= uy * vo; } mx -= ux * 0.45; my -= uy * 0.45; }
  const edgeO = hyp(o.x, o.y) > R - 0.9; let mag = lerp(1.0, 0.6, s); // weaker wrestlers over-commit
  // A lighter pusher works off the centre line until a belt grip or the
  // boundary limits side steps. Keep the approach shallow enough to jab.
  if(w.arche==='pusher' && !myG && !hisG && !backToEdge && !edgeO && o.mass>w.mass) {
    const angle=clamp((o.mass/w.mass-1)*4,0,1)*s;
    mx+=tx*angle*.54; my+=ty*angle*.54; mag-=angle*.12;
  }
  const hb = o.hab, hsum = Math.max(2.2, hb.thrust + hb.pull + hb.throw + hb.trip + hb.grab), rd = c => (o.arche === 'human' || TUNE.readAll ? hb[c] / hsum * s * TUNE.read : 0) + (w.study === c ? TUNE.study : 0); // how much of his game is this, and how well I read it
  mag *= 1 - 0.4 * rd('pull'); // he keeps pulling: stop leaning on him
  if (w.arche === 'tech') mag = Math.min(mag, TUNE.techMag); // the small man stays low and balanced
  if (edgeO || o.hipBump > 0.25 || o.stagger > 0 || backToEdge) mag = 1; else if (myG + hisG > 0) mag = Math.max(mag, 0.78);
  // A belt specialist approaches a habitual pusher across the lead palm.
  // He has to give up some forward drive to make the angle.
  if(w.arche==='belt' && !myG && !hisG && !backToEdge && !edgeO &&
      (o.arche==='pusher'||o.hab.thrust>1.4) && d<1.65){
    const sweep=.28+.5*s;
    mx+=tx*sweep;my+=ty*sweep;
    mag*=.87;
  }
  // Commit to a scouting plan for a short time. It can be wrong, and the
  // player can exploit it by changing approach. No access to future inputs.
  if(!backToEdge && !edgeO && w.arche!=='dummy'){
    if(g.t-w.launchT<1.75 && A.prepare){
      if(w.study==='pull') mag*=.68;
      else if(w.study==='throw'||w.study==='grab'){
        if(!hisG&&!myG){mx+=tx*.42;my+=ty*.42;}
        else mag*=.72;
      } else if(w.study==='trip') mag*=.76;
      else if(w.study==='thrust'&&!myG){mx+=tx*.52;my+=ty*.52;}
    }
    // Wrestlers fighting to stay up take risks. Veterans save breath
    // mid-ring, which concedes territory against a patient opponent.
    if(w.stake==='mk' && w.st>.44)mag=Math.max(mag,.93);
    else if(w.age>=30 && w.st<.58 && g.t-g.startT>1.8 && !o.open && !o.kz){
      mag*=.69;
      if(!myG){mx+=tx*.27;my+=ty*.27;}
    }
  }
  const m = hyp(mx, my) || 1, sp = w.arche === 'dummy' ? Math.min(0.5, m) : (m < 0.25 ? 0.2 : mag); w.sx = mx / m * sp; w.sy = my / m * sp;
  if (g.t - A.moodT > 2.2) { A.moodT = g.t; A.mood = rnd() < 0.5; if (rnd() < 0.3) A.side = -A.side; }
  if (w.arche === 'dummy') return;
  // A skilled wrestler may plant against a sustained drive. Read the visible
  // push animation, then leave a reaction delay before committing the step.
  if (r < R - 0.5) A.straw = null;
  if (backToEdge && r >= R - 0.3 && g.t - o.modeT < 0.08 && A.straw == null) {
    A.straw = rnd() < TUNE.aiPlant * s * TMP[w.tmp].rd ? g.t + 0.48 : -1;
  }
  if (g.t < A.straw && w.plantT !== -1 && can(w) && !w.wind) {
    const stepIn = w.plantReady && g.t - w.plantT > lerp(0.36, 0.19, s);
    w.sx = stepIn ? w.nx : 0;
    w.sy = stepIn ? w.ny : 0;
    w.pushing = false;
    if (stepIn) A.next = g.t + 0.1;
    return;
  }
  // Predict the second palm from the last one, never the opponent's input.
  // A change of rhythm or a shove will catch the reaching defender.
  if (A.pinHand) { w.ott[A.pinHand] = false; A.pinHand = null; }
  if (o.last.act === 'thrust' && !hisG && !myG && o.last !== A.lastPalm && rd('thrust') > 0) {
    A.lastPalm = o.last;
    A.cover = aiReads(TUNE.aiPin * TMP[w.tmp].rd * rd('thrust')) ? (o.armSide < 0 ? 'l' : 'r') : null;
  }
  // he is reaching for the belt: a thruster knocks the hand away, if he reads it in time
  { const oR = hisG === 0 && (o.hl.reach > 0 || o.hr.reach > 0); if (!oR) A.rSeen = false; else if (!A.rSeen) { A.rSeen = true; A.rAt = g.t + Math.max(.125, lerp(TUNE.rSlow, TUNE.rFast, s) + rnd() * TUNE.rNoise - (w.arche === 'tech' ? TUNE.techR : 0) - 0.1 * rd('grab')); }
    if (w.arche === 'giant') { for (const k of ['l', 'r']) { const hk = hand(o, k); w.ott[OTH[k]] = !!(oR && hk.reach > 0 && !hk.g && g.t >= A.rAt && !hand(w, OTH[k]).g); } }
    if (oR && (w.arche === 'pusher' || w.arche === 'tech') && g.t >= A.rAt && inReach(w, o) && w.thrustCD <= 0 && !w.wind && can(w)) { thrust(g, w, o); A.rSeen = false; } }
  // Continue the chosen defence on every tick between AI decisions.
  if (g.t < (A.rideT || 0)) { w.sx = A.rideV.x; w.sy = A.rideV.y; w.pushing = false; return; }
  if (g.t < (A.braceT || 0)) { w.sx *= 0.1; w.sy *= 0.1; w.pushing = false; return; }
  if (A.cover && o.last === A.lastPalm && g.t - o.last.t >= 0.3 && g.t - o.last.t < 0.54 &&
      !myG && !hisG && can(w) && !w.wind && inReach(w, o)) {
    A.pinHand = A.cover;
    w.ott[A.cover] = true;
    w.pushing = false;
    return;
  }
  // A visible wind-up has its own reaction time. A slow attack decision
  // shouldn't make a wrestler blind for the entire duration of a throw.
  // Only one read per animation. A feint can draw this defence out early.
  const tell=o.wind;
  const react=tell && A.seen!==tell && !tell.su && can(w) && !w.wind &&
    tell.t>=lerp(.265,.115,s) && inReach(w,o,.54);
  // read his wind-up: jab him out of it, or sink and brace
  if (react) { A.seen = tell; const kc = CLS(o.wind.sp);
    const move=MK(tell.sp);
    // The scouting family describes the finish, while CLS describes its direction.
    const watched = move==='trip' ? 'trip' : move==='lift' ? 'grab' :
      move==='pull'||move==='pullthrow' ? 'pull' :
      move==='legthrow'||kc==='R' ? 'throw' : 'thrust';
    if (kc && aiReads(TUNE.aiRead * (w.weak && move === w.weak ? 0.45 : 1) * TMP[w.tmp].rd * (0.12 + 0.62 * s) + 0.5 * rd(watched))) {
      if (kc === 'R') { const td = throwDir(o, o.wind.sp); if (td && rnd() < TUNE.aiRide) { A.rideT = g.t + (o.wind.dur - o.wind.t) + 0.1; A.rideV = td; } else A.braceT = g.t + (o.wind.dur - o.wind.t) + 0.12; w.pushing = false; }
      else if (inReach(w, o, 0.5) && rnd() < 0.75) { const f0 = fwdOf(g, o, w); if (grips(w) > 0) cmd(g, w, o, { t: 'hand', k: turnHand(), dir: f0 > 0.3 ? 'down' : 'side' }); else if (w.dashCD <= 0 && rnd() < 0.4) dash(g, w, tx, ty, o); else cmd(g, w, o, { t: 'slap' }); return; } // he is loading a drive: use it
    } }
  if (g.t < (A.rideT || 0)) { w.sx = A.rideV.x; w.sy = A.rideV.y; w.pushing = false; return; }
  if (g.t < (A.braceT || 0)) { w.sx *= 0.1; w.sy *= 0.1; w.pushing = false; return; }
  // Follow a visible palm back to the belt. One read per hit, with a
  // reaction delay. The regular shoot can be pinned, stuffed or pulled.
  if (w.arche==='belt' && !myG && !hisG && o.last.act==='thrust' && !tell &&
      A.entryPalm!==o.last && g.t>=(A.entryAt||0) && (!w.knownMoves||w.knownMoves.shoot) &&
      g.t-o.last.t>=lerp(.26,.13,s) && g.t-o.last.t<.36 && inReach(w,o,.38) &&
      can(w) && !w.wind && !w.open && !w.oneLeg && !w.legOut && w.st>.18 &&
      !(A.cover && A.lastPalm===o.last)) {
    const free=k=>!hand(w,k).cd && !hand(w,k).mk && hand(w,k).reach<.2 && !o.ott[OTH[k]];
    const k=free(w.pref)?w.pref:free(OTH[w.pref])?OTH[w.pref]:null;
    if (k) {
      A.entryPalm=o.last;
      if (rnd()<.17+.61*s && cmd(g,w,o,{t:'shoot',k})) {
        A.entryAt=g.t+1; A.next=g.t+.2; w.pushing=false;
        return;
      }
    }
  }
  if (g.t < A.next) return;
  A.next = g.t + lerp(0.62, 0.16, s) + rnd() * 0.14;
  A.tdir = [null, 'fwd', 'fwd', 'back', 'down', 'up'][Math.floor(rnd() * 6)];
  if (w.arche !== 'dummy' && can(w) && !w.wind && grips(w) + grips(o) === 0) {
    if (!inReach(w, o) && inReach(w, o, 0.42 + TUNE.aiWhiff * (1 - s)) && w.thrustCD <= 0 && rnd() < 0.12 + 0.8 * (1 - s)) { thrust(g, w, o); return; }
    if (edgeBack(w) && driving(o) && w.dashCD <= 0 && rnd() < TUNE.aiCirc * s) { const r = hyp(w.x, w.y) || 1, sg = rnd() < 0.5 ? 1 : -1; dash(g, w, -w.y / r * sg, w.x / r * sg, o); return; }
  }
  if (o.kz && g.t - o.kz.t < TUNE.kzWin && A.kzUse !== o.kz && can(w) && !w.wind) { A.kzUse = o.kz; const d0 = o.kz.d, q0 = rnd();
    const finish=signatureMove(w,o);
    if (finish && q0 < .24+.64*s && routeOf(o,finish) && setUp(g,o,finish) &&
        (finish.t!=='slap' || o.wt>.75 || fwdOf(g,o,w)>TUNE.pullAt) && cmd(g,w,o,finish)) {
      A.plan=null;
      w.pushing=false;
      return;
    }
    if (q0 < 0.25 + 0.6 * s) { if (d0 === 'back' && myG > 0 && w.tripCD <= 0 && q0 < 0.3) { cmd(g, w, o, { t: 'trip', dir: 'fwd' }); return; } if (d0 === 'back' && myG === 2 && w.liftCD <= 0 && q0 < 0.45) { cmd(g, w, o, { t: 'lift' }); return; } if (d0 === 'back') { cmd(g, w, o, { t: 'shove' }); return; }
      if (d0 === 'fwd') { if (myG > 0) cmd(g, w, o, { t: 'hand', k: turnHand(), dir: q0 < 0.3 ? 'down' : 'side' }); else cmd(g, w, o, { t: 'slap' }); return; }
      if (d0 === 'side') { if (myG > 0) cmd(g, w, o, { t: 'hand', k: turnHand(), dir: q0 < 0.2 ? 'up' : 'side' }); else cmd(g, w, o, { t: 'shove' }); return; } } }
  if (A.plan === 'shove') { A.plan = null; cmd(g, w, o, { t: 'shove', charge: 0.3 }); return; }
  if (A.plan === 'throw') { A.plan = null; if (grips(w) > 0) cmd(g, w, o, { t: 'hand', k: turnHand(), dir: 'side' }); return; }
  if (w.rep && g.t - w.rep.t < TUNE.repWin && w.rep !== A.repSeen) { A.repSeen = w.rep; // he has just said something: answer it
    if (can(w) && inReach(w, o, 0.5) && rnd() < TUNE.aiRep * TMP[w.tmp].rd * (0.08 + 0.5 * s)) { if (w.rep.c === 'P') cmd(g, w, o, { t: 'shove' }); else if (grips(w) > 0) cmd(g, w, o, { t: 'hand', k: turnHand(), dir: 'side' }); else cmd(g, w, o, { t: 'slap' }); return; } }
  if (A.plan === 'slap') { A.plan = null; cmd(g, w, o, { t: 'slap' }); return; }
  if (A.plan === 'trip') { A.plan = null; cmd(g, w, o, { t: 'trip', dir: A.tdir }); return; }
  const reach = inReach(w, o), cl = clinch(w, o), f = fwdOf(g, o, w), oPush = o.wt > .52 || (o.mode && g.t - o.modeT < 0.2), q = rnd(), q2 = rnd();
  const nearEdgeO = hyp(o.x, o.y) > R - 0.9, pk = w.pref, ok = OTH[pk], ph = hand(w, pk), oh = hand(w, ok);
  const back = (o.lx * w.nx + o.ly * w.ny) / supOf(g, o), stalled = g.t - g.lastAct > 2.5, oJab = g.t - o.last.t < 0.3 && o.last.act === 'thrust';
  const gk = () => w.arche==='belt' && myG ? beltHand(w) : (oh.g && oh.pos === 'out') ? ok : ph.g ? pk : oh.g ? ok : (ph.pos === 'out' ? pk : ok);
  const armK = () => { const a = hand(o, 'l'), b = hand(o, 'r'); return (a.g && a.pos === 'in') ? 'r' : (b.g && b.pos === 'in') ? 'l' : pk; };
  w.pushing = false;
  // Take the opening before the generic tug or edge drive spends it.
  if (w.arche==='giant' && nearEdgeO && myG===2 && q<.12 && can(w) && !w.wind &&
      (o.open>0 || o.stagger>0 || setUp(g,o,{t:'lift'}))) {
    if (canPlanLift(w,o) && cmd(g,w,o,{t:'lift'})) return;
    w.pushing=true;
    return;
  }
  if (inReach(w, o) && myG === 0 && hisG === 0 && g.t - o.last.t < 0.3 && o.last.act === 'thrust' && rnd() < TUNE.readThr * rd('thrust')) { cmd(g, w, o, { t: 'swat', s: A.side }); return; } // he lives on the thrust: catch the arm
  // Sit on a suspected throw for a beat. Changing to a drive wins ground.
  if (hisG && !backToEdge && !edgeO && !o.kz && !o.open && can(w) && !w.wind &&
      rd('throw') + rd('trip') > .25 && rnd() < .6) {
    A.braceT=g.t+lerp(.26,.17,s);
    w.sx*=.1; w.sy*=.1;
    return;
  }
  if (myG && cl && !o.kz && !backToEdge && driving(o) && can(w) && !w.wind && !w.dashCD &&
      !w.throwCD && (w.arche === 'belt' || w.arche === 'tech') && q2 < TUNE.aiWheel * s) {
    const k = gk(), sv = sideVec(w, k);
    const ready = pivotPlanted(w) && gripReady(w,k) && w.st>=.035+TUNE.wheelCost &&
      w.open<=0 && !w.behind && o.lifted<=0;
    if (ready && !o.ott[OTH[k]] && dash(g, w, sv.x, sv.y, o)) {
      A.next = g.t + 0.14;
      return;
    }
  }
  if (o.open > 0 && inReach(w, o) && rnd() < 0.25 + 0.45 * s) { if (myG > 0 && edgeO) w.pushing = true; else if (myG > 0 && rnd() < 0.5) thrust(g, w, o); else if (myG > 0) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'side', charge: 0.3 }); else if (f > 0.5) cmd(g, w, o, { t: 'slap' }); else cmd(g, w, o, { t: 'shove', charge: 0.5 }); return; }
  if (o.lifted > 0) { if (!nearEdgeO && q < 0.1) cmd(g, w, o, { t: 'slap' }); return; }
  if (ins(o) === 2 && ins(w) === 0 && cl && w.arche !== 'giant') { if (myG > 0 && oh.g && oh.pos === 'out' && q < 0.3 * s) tapHand(g, w, ok); else if (q2 < TUNE.aiKime) w.pushing = true; if (w.pushing || q < 0.3 * s) return; } // clamp down on a double inside grip
  if (!o.kz && !backToEdge && can(w) && !w.wind && q2 < TUNE.aiSet*(.1+.32*s) && signatureSetup(g,w,o)) return;
  if (!o.kz && can(w) && !w.wind && rnd() < TUNE.aiSet * TMP[w.tmp === 'bull' ? 'steady' : w.tmp].rd * (0.05 + 0.22 * s)) {
    if (myG > 0 && cl && w.tugCD <= 0 && w.throwCD <= 0 && gripReady(w,gk())) { if (cmd(g, w, o, { t: 'tug', k: gk() })) { A.plan = 'throw'; A.next = g.t + 0.1; return; } }
    else if (myG === 0 && reach && w.thrustCD <= 0 && w.shoveCD <= 0 && w.arche !== 'belt') { if (cmd(g, w, o, { t: 'nodowa' })) { A.plan = 'shove'; A.next = g.t + 0.2; return; } }
  }
  switch (w.arche) {
    case 'pusher':
      // A throw specialist follows a palm inside with the same favored
      // hand. Covering that hand can keep him from starting the tug.
      ph.want = !w.knownMoves && w.sig==='throw' && cl && (ph.g || hisG || w.last.act==='thrust');
      oh.want = false;
      if (hisG > 0 && reach) { A.next = Math.min(A.next, g.t + 0.26); if (q2 < 0.04 + 0.08 * s && cl) cmd(g, w, o, { t: 'hand', k: armK(), dir: 'side' }); else if (q < 0.12 && o.hipBump > 0.2) cmd(g, w, o, { t: 'shove' }); else { thrust(g, w, o); A.next = Math.max(A.next, g.t + TUNE.aiBeat); } }
      else if (reach) {
        if (f > TUNE.aiPull && q < 0.2 + 0.4 * s) cmd(g, w, o, { t: 'slap' });
        else if (oJab && q < 0.12 * s) cmd(g, w, o, { t: 'swat', s: A.side });
        else if (cl && q < 0.5) w.pushing = true;
        else if (q2 < 0.05 + 0.1 * s) cmd(g, w, o, { t: 'shove' });
        else if (q < 0.92) { thrust(g, w, o); A.next = Math.max(A.next, g.t + TUNE.aiBeat); } // a pusher thrusts on the beat, not in a flurry
      }
      break;
    case 'belt':
      ph.want = ph.want || d < 1.15;
      if (!w.knownMoves && w.sig==='twist' && !oh.g) oh.want=false;
      else oh.want = oh.want || (d < 1.0 && (ph.g || q2 < 0.5));
      if (myG && !backToEdge && !o.kz && !gripReady(w,gk()) && !o.open) {
        // Keep the belt and set the feet before trying to finish.
        A.next=g.t+.14;
        break;
      }
      if (ph.g && ph.pos === 'out' && !oPush && !oJab && g.t - o.last.t > 0.6 && q2 < 0.1 * s) { tapHand(g, w, pk); break; }
      if (myG > 0) {
        if (backToEdge && r > R - 0.5 && q < 0.5) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'side' });
        else if (oPush && (o.h > w.h + 0.03 || o.stagger > 0 || o.st < w.st - 0.15 || stalled) && q < 0.12 + 0.28 * s) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'side' });
        else if (myG === 2 && (nearEdgeO || o.h > w.h + 0.12) && q < 0.14 && (o.open>0||o.stagger>0||setUp(g,o,{t:'lift'}))) cmd(g, w, o, { t: 'lift' });
        else if (back > 0.35 && (o.stagger > 0 || o.hipBump > 0.25) && q < 0.05 + 0.12 * s) cmd(g, w, o, { t: 'trip', dir: A.tdir });
        else if (nearEdgeO && (o.edgeBrace || myG === 1) && q < 0.55) w.pushing = true;
        else if (oPush && f > 0.35 && r < R - 1.0 && q < 0.2) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'down' });
        else if (myG === 1 && stalled && q < 0.3 * s) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'up' });
        else if (myG === 2 && q < 0.55) {
          if (cl && gripReady(w,'l') && gripReady(w,'r') && !w.stepT && !w.legOut && !w.oneLeg) thrust(g,w,o);
          else A.next=g.t+.12;
        }
      } else if (reach && q < 0.25) thrust(g, w, o);
      break;
    case 'tech':
      // Against a heavier opponent, keep the preferred grip for a wheel even after the urge to reach passes.
      ph.want = (A.mood && d < 1.0) || (ph.g && o.mass > w.mass && !w.knownMoves);
      oh.want = !w.knownMoves && w.sig==='lift' && ph.want && ph.g;
      if (hisG > 0 && myG === 0 && reach) {
        if (w.dashCD <= 0 && q2 < 0.3 + 0.3 * s) { dash(g, w, tx - w.nx * 0.6, ty - w.ny * 0.6, o); A.next = g.t + 0.15; }
        else if (cl && q < 0.15) cmd(g, w, o, { t: 'hand', k: armK(), dir: 'side' }); else if (cl && oPush && q < 0.4) cmd(g, w, o, { t: 'hand', k: OTH[armK()], dir: 'down' }); else if (q < 0.65) cmd(g, w, o, { t: 'shove' }); else if (q < 0.95) thrust(g, w, o);
      } else if (myG > 0) {
        if (oPush && f > 0.3 && q < 0.35) cmd(g, w, o, { t: 'hand', k: pk, dir: 'down' });
        else if (oPush && (o.h > w.h + 0.03 || o.stagger > 0) && q < 0.4 + 0.3 * s) cmd(g, w, o, { t: 'hand', k: pk, dir: 'side' });
        else if (back > 0.3 && q < 0.2) cmd(g, w, o, { t: 'trip', dir: A.tdir });
        else if (stalled && q < 0.5) cmd(g, w, o, { t: 'hand', k: pk, dir: 'up' });
      } else if (o.wt > 0.7 && d < 1.2 && hisG === 0 && q2 < 0.15 + 0.35 * s) { dash(g, w, tx, ty, o); A.plan = f > TUNE.aiPull - 0.15 ? 'slap' : null; A.next = g.t + 0.2; }
      else if (reach) {
        if (f > TUNE.aiPull && q < 0.55) cmd(g, w, o, { t: 'slap' });
        else if (oJab && q < 0.4 + 0.4 * s) cmd(g, w, o, { t: 'swat', s: A.side });
        else if (f > 0.6 && q < 0.06) cmd(g, w, o, { t: 'trip', dir: A.tdir });
        else if (oPush && q < 0.3) cmd(g, w, o, { t: 'swat', s: A.side });
        else if (q < TUNE.techThr) thrust(g, w, o);
      }
      break;
    default: /* giant */
      ph.want = oh.want = A.mood && d < 1.0;
      if (stalled && q2 < 0.4) { if (myG > 0) cmd(g, w, o, { t: 'hand', k: gk(), dir: q < 0.5 ? 'side' : 'down' }); else if (reach) cmd(g, w, o, { t: 'shove' }); break; }
      if (ins(o) === 2 && cl) { w.pushing = true; break; }
      if (myG > 0) {
        if (nearEdgeO && q < 0.55) w.pushing = true;
        else if (oPush && q < 0.15 + 0.15 * s) cmd(g, w, o, { t: 'hand', k: gk(), dir: 'side' });
        else if (myG === 2 && q < 0.5) thrust(g, w, o);
      } else if (hisG > 0 && cl && q < 0.2 + 0.2 * s) cmd(g, w, o, { t: 'hand', k: armK(), dir: 'side' });
      else if (reach) { if (cl && o.h > 0.45 && q < 0.4) w.pushing = true; else if (q < 0.55) thrust(g, w, o); }
  }
}
function aiLaunch(g, w) {
  const q = rnd(); let style = 'straight', s = rnd() < 0.5 ? 1 : -1;
  if (w.arche === 'tech') { if (q < 0.2) style = 'henka'; else if (q < 0.38) style = 'low'; else if (q < 0.44) { w.ai.plan = 'trip'; w.ai.next = g.t + 0.12; } }
  else if (w.arche === 'belt') { if (q < 0.5) style = 'low'; }
  else if (w.arche === 'pusher') { if (q < 0.25) style = 'low'; else if (q < 0.3) style = 'henka'; else if (q < 0.45) style = 'kachi'; }
  else if (w.arche === 'giant') { if (q < 0.3) style = 'kachi'; }
  else if (w.arche === 'dummy') { w.launched = true; if (!g.startT) g.startT = g.t; return; }
  const q3 = rnd(); let hand = w.arche === 'pusher' ? (q3 < 0.4 ? 'thrust' : q3 < 0.52 ? 'slap' : null) : w.arche === 'belt' ? (q3 < 0.55 ? 'grab' : null) : w.arche === 'giant' ? (q3 < 0.25 ? 'thrust' : q3 < 0.45 ? 'grab' : null) : (q3 < 0.2 ? 'slap' : q3 < 0.4 ? 'grab' : null);
  // Spend the existing hand roll on prep so a change in the scouting
  // report cannot perturb the random stream for the other wrestler.
  w.ai.prepare=!!w.study && q3 < .35+.34*w.skill;
  if(w.ai.prepare){
    w.ai.plan=null;
    if(w.study==='thrust'){
      style='low'; hand='grab';
      if(w.arche==='pusher') hand='thrust';
      else if(w.arche==='tech'){style='straight';hand='slap';}
    }
    if(w.study==='grab'||w.study==='throw'){style='straight';hand='thrust';}
    if(w.study==='pull'){style='straight';hand='grab';}
    if(w.study==='trip'){style='straight';hand='slap';}
  } else if(w.stake==='mk'&&q3<.44){
    style='low'; hand=w.arche==='belt'?'grab':'thrust';w.ai.plan=null;
  }
  if (style === 'henka' && w.knownMoves && !w.knownMoves.henka) style = 'straight';
  launch(g, w, style, lerp(0.8, 1.15, w.skill), s, hand);
  if (style === 'henka') { w.ai.plan = 'slap'; w.ai.next = g.t + 0.22; }
}
/* ---- deciding ---- */
const KIM = {
  yorikiri: ['寄り切り', 'Frontal force out'], yoritaoshi: ['寄り倒し', 'Frontal crush out'], oshidashi: ['押し出し', 'Frontal push out'], oshitaoshi: ['押し倒し', 'Frontal push down'],
  tsukidashi: ['突き出し', 'Frontal thrust out'], tsukitaoshi: ['突き倒し', 'Frontal thrust down'], abisetaoshi: ['浴びせ倒し', 'Backward force down'],
  uwatenage: ['上手投げ', 'Overarm throw'], shitatenage: ['下手投げ', 'Underarm throw'], uwatedashinage: ['上手出し投げ', 'Pulling overarm throw'], shitatedashinage: ['下手出し投げ', 'Pulling underarm throw'],
  koshinage: ['腰投げ', 'Hip throw'], kakenage: ['掛け投げ', 'Hooking inner thigh throw'], nichonage: ['二丁投げ', 'Body drop throw'], tsukaminage: ['つかみ投げ', 'Lifting throw'], yaguranage: ['櫓投げ', 'Inner thigh throw'],
  harimanage: ['波離間投げ', 'Backward belt throw'], kubinage: ['首投げ', 'Headlock throw'], ipponzeoi: ['一本背負い', 'One-armed shoulder throw'], sabaori: ['鯖折り', 'Forward force down'], makiotoshi: ['巻き落とし', 'Twist down'],
  uchimuso: ['内無双', 'Inner thigh propping twist down'], sotomuso: ['外無双', 'Outer thigh propping twist down'], waridashi: ['割り出し', 'Upper-arm force out'],
  chongake: ['ちょん掛け', 'Pulling heel hook'], kawazugake: ['河津掛け', 'Hooking backward counter throw'], nimaigeri: ['二枚蹴り', 'Ankle kicking twist down'], komatasukui: ['小股掬い', 'Over thigh scooping body drop'],
  sotokomata: ['外小股', 'Over thigh scooping body drop'], omata: ['大股', 'Thigh scooping body drop'], kozumatori: ['小褄取り', 'Ankle pick'], tsumatori: ['褄取り', 'Rear ankle pick'], susotori: ['裾取り', 'Toe pick'], mitokorozeme: ['三所攻め', 'Triple attack force out'],
  sakatottari: ['逆とったり', 'Arm bar throw counter'], kotehineri: ['小手捻り', 'Arm locking twist down'], kubihineri: ['首捻り', 'Head twisting throw'], kainahineri: ['腕捻り', 'Two-handed arm twist down'], amiuchi: ['網打ち', "The fisherman's throw"],
  tokkurinage: ['徳利投げ', 'Two handed head twist down'], gasshohineri: ['合掌捻り', 'Clasped hand twist down'], osakate: ['大逆手', 'Backward twisting overarm throw'], zubuneri: ['ずぶねり', 'Head pivot throw'],
  izori: ['居反り', 'Backwards body drop'], kakezori: ['掛け反り', 'Hooking backwards body drop'], shumokuzori: ['撞木反り', 'Bell hammer backwards body drop'], tasukizori: ['たすき反り', 'Reverse backwards body drop'],
  sototasukizori: ['外たすき反り', 'Outer reverse backwards body drop'], tsutaezori: ['伝え反り', 'Underarm forward body drop'], sokubiotoshi: ['素首落とし', 'Head chop down'], yobimodoshi: ['呼び戻し', 'Pulling body slam'], ushiromotare: ['後ろもたれ', 'Backward lean out'],
  kotenage: ['小手投げ', 'Armlock throw'], sukuinage: ['掬い投げ', 'Beltless arm throw'], katasukashi: ['肩透かし', 'Under-shoulder swing down'], tsukiotoshi: ['突き落とし', 'Thrust down'],
  tottari: ['とったり', 'Arm bar throw'], uwatehineri: ['上手捻り', 'Twisting overarm throw'], shitatehineri: ['下手捻り', 'Twisting underarm throw'],
  sotogake: ['外掛け', 'Outside leg trip'], uchigake: ['内掛け', 'Inside leg trip'], kirikaeshi: ['切り返し', 'Twisting backward knee trip'], kekaeshi: ['蹴返し', 'Minor inner foot sweep'],
  ketaguri: ['蹴手繰り', 'Pulling inside ankle sweep'], ashitori: ['足取り', 'Leg pick'], watashikomi: ['渡し込み', 'Thigh grabbing push down'], susoharai: ['裾払い', 'Rear foot sweep'],
  hatakikomi: ['叩き込み', 'Slap down'], hikiotoshi: ['引き落とし', 'Hand pull down'], hikkake: ['引っ掛け', 'Arm grabbing force out'], kimedashi: ['極め出し', 'Arm barring force out'], kimetaoshi: ['極め倒し', 'Arm barring force down'],
  tsuridashi: ['吊り出し', 'Frontal lift out'], tsuriotoshi: ['吊り落とし', 'Frontal lifting body slam'], utchari: ['うっちゃり', 'Backward pivot throw'],
  okuridashi: ['送り出し', 'Rear push out'], okuritaoshi: ['送り倒し', 'Rear push down'], okurinage: ['送り投げ', 'Rear throw down'], okuritsuridashi: ['送り吊り出し', 'Rear lift out'],
  okuritsuriotoshi: ['送り吊り落とし', 'Rear lifting body slam'], okurihikiotoshi: ['送り引き落とし', 'Rear pull down'], okurigake: ['送り掛け', 'Rear leg trip'],
  isamiashi: ['勇み足', 'Forward step out'], fumidashi: ['踏み出し', 'Rear step out'], tsukite: ['つき手', 'Hand touch down'], tsukihiza: ['つきひざ', 'Knee touch down'], koshikudake: ['腰砕け', 'Inadvertent collapse'], hansoku: ['反則', 'Foul: hand in the topknot']
};
const NAGE = { uwatenage: 1, shitatenage: 1, kotenage: 1, sukuinage: 1, koshinage: 1, kakenage: 1, nichonage: 1, yaguranage: 1, harimanage: 1, kubinage: 1, yobimodoshi: 1, gasshohineri: 1 }, PULLS = { amiuchi: 1, kainahineri: 1, sakatottari: 1, tokkurinage: 1, osakate: 1, kotehineri: 1, kubihineri: 1, zubuneri: 1, izori: 1, shumokuzori: 1, tasukizori: 1, sototasukizori: 1, tsutaezori: 1, uwatedashinage: 1, shitatedashinage: 1, katasukashi: 1, tottari: 1, ipponzeoi: 1, tsukiotoshi: 1, uwatehineri: 1, shitatehineri: 1, sabaori: 1, makiotoshi: 1 };
const TRIPS = { chongake: 1, kawazugake: 1, nimaigeri: 1, komatasukui: 1, sotokomata: 1, omata: 1, kozumatori: 1, tsumatori: 1, susotori: 1, mitokorozeme: 1, kakezori: 1, uchimuso: 1, sotomuso: 1, sotogake: 1, uchigake: 1, kirikaeshi: 1, kekaeshi: 1, ketaguri: 1, ashitori: 1, watashikomi: 1, susoharai: 1, okurigake: 1 };
function classify(g, W, L) {
  const la=L.finish || finishContact(g,W), age=la.age, out=L.loseHow==='out', fell=L.state==='fall', behind=L.behind;
  const jab = la.act === 'thrust' || la.act === 'shove', rec = age < (jab ? 0.48 : 0.82) ? la.act : null;
  if (L.loseHow === 'foul') return 'hansoku';
  if (rec === 'slam') return behind ? 'okuritsuriotoshi' : 'tsuriotoshi';
  if (rec === 'tsukaminage') return 'tsukaminage';
  if (out && g.t - L.liftedT < 0.4) return behind ? 'okuritsuridashi' : 'tsuridashi';
  if (out && W.state === 'fall') return 'isamiashi';
  if (g.contactT < L.loseT - 0.9 && (rec == null || age > 0.9)) {
    if (out) return (L.vx * L.nx + L.vy * L.ny) > 0 ? 'isamiashi' : 'fumidashi';
    const fd = L.fdx * Math.cos(L.face) + L.fdy * Math.sin(L.face); return fd > 0.5 ? 'tsukite' : fd < -0.5 ? 'koshikudake' : 'tsukihiza';
  }
  if (out && !fell) { const r = hyp(L.x, L.y) || 1, ox = L.x / r, oy = L.y / r; if (L.sx * ox + L.sy * oy > 0.4 && (-L.nx * ox - L.ny * oy) < 0.3) return 'isamiashi'; }
  if (rec && (NAGE[rec] || PULLS[rec]) && la.edge && (fell || out)) return 'utchari';
  if (rec && NAGE[rec] && fell) return behind ? 'okurinage' : rec;
  if (rec && PULLS[rec]) { if (fell) return rec; if (rec === 'ipponzeoi') return rec; if (rec === 'tottari' || rec === 'tsukiotoshi' || rec === 'katasukashi') return 'hikkake'; if (rec.indexOf('dashinage') > 0) return rec; }
  if (rec && TRIPS[rec] && (fell || rec === 'ashitori' || rec === 'watashikomi')) return rec;
  if (rec === 'sokubiotoshi') return fell ? 'sokubiotoshi' : 'hikkake';
  if (W.behind && out && !fell) return 'ushiromotare';
  if (rec === 'slap') return fell ? (behind ? 'okurihikiotoshi' : la.grip ? 'hikiotoshi' : 'hatakikomi') : 'hikkake';
  if (behind) return fell ? 'okuritaoshi' : 'okuridashi';
  if (g.t - W.modeT < 0.4 && W.mode === 'push') return fell ? 'oshitaoshi' : 'oshidashi';
  if (jab && rec) return fell ? 'tsukitaoshi' : 'tsukidashi';
  if (g.t - W.modeT < 0.6 && W.mode === 'kime') return fell ? 'kimetaoshi' : 'kimedashi';
  if (g.t - W.modeT < 0.5 && W.mode === 'wari' && !fell) return 'waridashi';
  if (g.t - W.hadGripT < 0.6) { if (!fell) return 'yorikiri'; return hyp(L.x, L.y) > R - 0.5 ? 'yoritaoshi' : 'abisetaoshi'; }
  return fell ? 'oshitaoshi' : 'oshidashi';
}
function decide(g) {
  const a = g.a, b = g.b;
  if (a.loseT != null && b.loseT != null) {
    const diff = Math.abs(a.loseT - b.loseT);
    if (diff < 0.05) return { rematch: true, mono: true };
    const W = a.loseT > b.loseT ? a : b, L = W === a ? b : a;
    return { W, L, mono: true, kim: classify(g, W, L) };
  }
  const L = a.loseT != null ? a : b, W = L === a ? b : a;
  return { W, L, mono: false, kim: classify(g, W, L) };
}
const ROSTER = [
  ['Dangomaru', 'pusher', 120, 0.1, 0.72, '#e2557a', 'r'], ['Pandanoumi', 'giant', 160, 0.15, 0.7, '#2f3b52', 'l'],
  ['Tanukiyama', 'tech', 112, 0.25, 0.86, '#8a5a2b', 'r'], ['Mochifuji', 'belt', 138, 0.3, 0.8, '#3d8f6b', 'r'],
  ['Kumanosato', 'giant', 172, 0.38, 0.8, '#6b3fa0', 'r'], ['Usagiryu', 'tech', 110, 0.46, 0.98, '#d9486e', 'l'],
  ['Daikonishiki', 'pusher', 136, 0.52, 0.92, '#2a8fb5', 'r'], ['Nekomusashi', 'belt', 132, 0.58, 0.92, '#c9a227', 'l'],
  ['Kabochayama', 'giant', 184, 0.62, 0.9, '#d2691e', 'r'], ['Kitsunekaze', 'tech', 116, 0.7, 1.08, '#b23a2e', 'r'],
  ['Tofunohana', 'pusher', 146, 0.76, 1.02, '#4b6cb7', 'l'], ['Onigiriho', 'belt', 148, 0.82, 1.02, '#1f7a5c', 'r'],
  ['Yuzutenryu', 'tech', 124, 0.88, 1.14, '#b8860b', 'l'], ['Momonofuji', 'belt', 154, 0.92, 1.08, '#a8326a', 'l'],
  ['Daifukuzan', 'giant', 170, 0.97, 1.1, '#141a2a', 'r']
];
function packW(w, now) {
    const r3 = v => Math.round((v || 0) * 1000) / 1000; const h = k => { const d = hand(w, k); return [d.g ? 1 : 0, d.pos === 'in' ? 1 : d.pos === 'out' ? 2 : 0, r3(d.reach), r3(d.mk), d.want ? 1 : 0, r3(d.shoot), d.g ? r3(d.age) : 0, d.g ? r3(Math.max(d.load,d.spike)) : 0]; };
    return [r3(w.x), r3(w.y), r3(w.face), r3(w.lx), r3(w.ly), r3(w.h), w.state === 'stand' ? 0 : 1, r3(w.fallT), r3(w.fdx), r3(w.fdy), h('l'), h('r'), r3(w.armT), w.armSide, w.armBoth ? 1 : 0, r3(w.armHigh), w.mode || 0, r3(now - w.modeT), w.wind ? [r3(w.wind.t), r3(w.wind.dur), w.wind.sp.t, w.wind.sp.dir || 0, w.wind.sp.k || 0] : 0, r3(w.kickT), w.kickK, r3(w.legOut), r3(w.oneLeg), r3(w.lifted), r3(w.open), r3(w.stagger), r3(w.st), r3(w.wt), w.launched ? 1 : 0, w.edgeBrace ? 1 : 0, r3(w.nx), r3(w.ny), r3(w.d), [w.ott.l ? 1 : 0, w.ott.r ? 1 : 0, w.draw.l ? 1 : 0, w.draw.r ? 1 : 0], w.pushing ? 1 : 0, w.loseT != null ? r3(w.loseT) : -1, w.last.act || 0, r3(now - w.last.t), w.big ? [w.big.act, r3(now - w.big.t)] : 0, r3(w.hip), r3(w.hipBump), r3(w.vx), r3(w.vy), w.side, r3(w.sp), +!!w.kiai, w.fallKind || null, r3(w.bowK), r3(w.walk), w.last.throwK || 0, w.launchStyle || 0, r3(now - (w.launchT == null ? -9 : w.launchT)),
      w.kz ? [w.kz.d, r3(now - w.kz.t), w.kz.src || null, +!!w.kz.ch] : 0, +!!w.brace, r3(w.mom), r3(w.stepT), +!!w.plantReady,
      w.finish ? [w.finish.act, r3(w.finish.age), +!!w.finish.edge, w.finish.throwK||0] : null,
      r3(w.lock), r3(w.thrustCD)];
}
const Sim = { packW, WIND, MK, sigOf, ROUTES, throwDir, START_X, GRIP, gripReady, gripStrength, CLS, temperOf, TUNE, R, ROSTER, KIM, OTH, NAGE, PULLS, TRIPS, mkW, newGame, step, thrust, shove, slapDown, sideDeflect, handTech, lift, trip, tapHand, release, dash, cmd, tug, surge, shoot, nodowa, launch, ai, aiLaunch, decide, supOf, grips, ins, hand, clamp, hyp, lerp, setRnd: f => { rnd = f; } };
if (typeof module !== 'undefined') module.exports = Sim;
