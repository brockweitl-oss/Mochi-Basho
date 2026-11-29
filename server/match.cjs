'use strict';
/*
 * Authoritative best-of-three ranked match. No sockets and no wall clock: the host calls tick() 120 times
 * a second, input() for each client message and snapshot() whenever it wants to send state.
 *
 * Seats are 0 and 1. Seat 0 is g.a (starts at x < 0), seat 1 is g.b (starts at x > 0). Coordinates are never
 * mirrored. Each snapshot is written from the receiving seat's point of view: a = opponent, z = self,
 * d[0] and ev[].s are 'a' for the opponent and 'b' for self, score is [opponent, self], ready is the opponent's.
 *
 * Clients send intentions only. Positions, results and the series winner are all decided here.
 */
const Sim = require('../dev/sim.js');
const { packW } = require('./wire.cjs');

const HZ = 120, DT = 1 / HZ;
const ticks = seconds => Math.round(seconds * HZ);

const LIMITS = Object.freeze({
  walk: ticks(0.9),
  reset: ticks(1.4),            // after a false start
  shikiri: ticks(30),           // total time to get a bout started, false starts included
  maxMatta: 5,                  // this many false starts by one seat in one bout forfeits the series
  autoLaunch: 0.8,              // seconds after GO
  mizuIri: 90,                  // seconds of fighting before the bout is replayed
  maxReplays: 5,                // consecutive replays before the series is closed with no winner
  monoIi: ticks(1.8),
  replayPause: ticks(2.2),
  ceremony: ticks(7.2),         // same length as the client's ceremony with one envelope
  ready: ticks(30),             // time to accept the next bout
  stale: ticks(1),              // held input is dropped after this long without a new sample
  commandBuffer: ticks(0.28),   // a command pressed slightly early is retried for this long
  heldQueue: 6,
  actQueue: 16,
  events: 14
});
const BOW = 2.7;                // seconds of the ceremony spent returning to the marks and bowing

const STYLES = ['straight', 'low', 'kachi', 'henka'];
const CHARGE_HANDS = ['thrust', 'slap', 'grab'];
const PLAIN_COMMANDS = ['thrust', 'shove', 'slap', 'swat', 'nodowa', 'lift'];
const ONE_HAND_COMMANDS = ['tug', 'surge', 'shoot'];
const HAND_DIRS = ['side', 'down', 'up', 'fwd'];
const TRIP_DIRS = ['fwd', 'back', 'up', 'down'];

const r3 = v => Math.round((v || 0) * 1000) / 1000;
const num = (v, lo, hi) => Number.isFinite(v) ? Sim.clamp(v, lo, hi) : 0;
const flag = v => v === true || v === 1;
const isHand = k => k === 'l' || k === 'r';
const pair = v => Array.isArray(v) ? { l: flag(v[0]), r: flag(v[1]) } : { l: false, r: false };

const neutralHeld = () => ({ buttons: 0, fl: false, fr: false, sx: 0, sy: 0, pu: false, ot: pair(), dr: pair(), style: 'straight', hand: null, side: 1 });

function cleanHeld(inp) {
  let sx = num(inp.sx, -1, 1), sy = num(inp.sy, -1, 1);
  const m = Math.hypot(sx, sy);
  if (m > 1) { sx /= m; sy /= m; }
  return {
    buttons: Number.isInteger(inp.buttons) ? inp.buttons & 15 : 0,
    fl: flag(inp.fl), fr: flag(inp.fr), sx, sy, pu: flag(inp.pu), ot: pair(inp.ot), dr: pair(inp.dr),
    style: STYLES.includes(inp.style) ? inp.style : 'straight',
    hand: CHARGE_HANDS.includes(inp.hand) ? inp.hand : null,
    side: inp.side === -1 ? -1 : 1
  };
}

/* Returns a sim command built only from known values, or null. */
function cleanCommand(sp) {
  if (!sp || typeof sp !== 'object') return null;
  const t = sp.t, out = { t, charge: num(sp.charge, 0, 1), s: sp.s === -1 ? -1 : 1, dir: null };
  if (PLAIN_COMMANDS.includes(t)) return out;
  if (t === 'trip') { if (TRIP_DIRS.includes(sp.dir)) out.dir = sp.dir; return out; }
  if (!isHand(sp.k)) return null;
  out.k = sp.k;
  if (ONE_HAND_COMMANDS.includes(t)) return out;
  if (t === 'hand' && HAND_DIRS.includes(sp.dir)) { out.dir = sp.dir; return out; }
  return null;
}

function cleanAct(a) {
  if (a.a === 'r') return { a: 'r' };
  if (a.a === 'w' || a.a === 't') return isHand(a.k) ? { a: a.a, k: a.k } : null;
  if (a.a === 'd') return { a: 'd', dx: num(a.dx, -400, 400), dy: num(a.dy, -400, 400) };
  if (a.a === 'c') { const sp = cleanCommand(a.sp); return sp ? { a: 'c', sp } : null; }
  return null;
}

class RankedMatch {
  constructor(configs, onFinish) {
    this.configs = configs.map(c => Object.assign({}, c));
    this.onFinish = onFinish;
    this.tickNo = 0;
    this.bid = 0;
    this.score = [0, 0];       // by seat
    this.winner = null;        // series winner's seat
    this.closed = false;       // abandoned with no winner
    this.endReason = null;     // 'score' | 'forfeit' | 'false-starts' | 'idle' | 'stalled'
    this.replays = 0;
    this.evId = 0;
    this.seats = [0, 1].map(() => ({ lastQ: 0, held: neutralHeld(), heldQueue: [], acts: [], buffered: null, heardAt: 0 }));
    this.startBout();
  }

  /* The series has a winner or has been abandoned; no new bout will start. */
  get over() { return this.winner !== null || this.closed; }

  /* ---- from the server ---- */

  input(seat, msg) {
    if ((seat !== 0 && seat !== 1) || this.closed || !msg || typeof msg !== 'object' || msg.b !== this.bid) return false;
    const s = this.seats[seat];
    if (msg.inp && typeof msg.inp === 'object') {
      s.heldQueue.push(cleanHeld(msg.inp));
      if (s.heldQueue.length > LIMITS.heldQueue) s.heldQueue.shift();
    }
    if (Array.isArray(msg.acts)) {
      for (const a of msg.acts.slice(-LIMITS.actQueue)) {
        if (!a || !Number.isSafeInteger(a.q) || a.q <= s.lastQ) continue;
        if (s.acts.length >= LIMITS.actQueue) break; // not acknowledged, so the client can send it again
        s.lastQ = a.q;
        const act = cleanAct(a);
        if (act && this.phase === 'bout' && this.wrestlers[seat].launched) s.acts.push(act);
      }
    }
    if (msg.readyBout === this.bid && this.phase === 'result' && !this.over) this.ready[seat] = true;
    return true;
  }

  /* A player left or was removed: the other seat takes the series. */
  forfeit(seat, reason = 'forfeit') {
    if ((seat !== 0 && seat !== 1) || this.over) return false;
    const winner = 1 - seat;
    this.score[winner] = 2;
    this.dec = { winner, kim: 'hansoku', shown: true, rematch: false, mono: false };
    this.phase = 'result';
    this.sk = null;
    this.endSeries(winner, reason);
    return true;
  }

  /* Abandon the series. onFinish is not called. */
  close(reason = 'stalled') {
    if (this.over) return false;
    this.closed = true;
    this.endReason = reason;
    this.phase = 'result';
    this.sk = null;
    this.dec = null;
    return true;
  }

  tick() {
    this.tickNo++;
    if (this.closed) return;
    this.phaseTicks++;
    this.sample();
    if (this.phase === 'walk' || this.phase === 'reset') this.walkTick();
    else if (this.phase === 'shikiri') this.shikiriPhaseTick();
    else if (this.phase === 'bout') this.boutTick();
    else if (this.phase === 'decision') this.decisionTick();
    else this.resultTick();
  }

  snapshot(seat) {
    const other = 1 - seat, g = this.g, w = this.wrestlers, sk = this.sk, d = this.dec;
    const who = n => n === other ? 'a' : 'b';
    return {
      b: this.bid, ph: this.phase, t: r3(g.t), ven: this.ven,
      sk: sk ? [sk.go != null ? 1 : 0, r3(sk.t), r3(sk.a1), r3(sk.a2)] : 0,
      d: d ? [d.winner == null ? 0 : who(d.winner), d.kim || 0, d.shown ? 1 : 0, d.rematch ? 1 : 0, d.mono ? 1 : 0] : 0,
      a: packW(w[other], g.t), z: packW(w[seat], g.t),
      ev: this.events.map(({ seat: n, ...e }) => Object.assign(e, { s: who(n) })),
      gy: [r3(this.gy.x), r3(this.gy.y)],
      score: [this.score[other], this.score[seat]],
      ready: this.ready[other],
      tick: this.tickNo,
      ack: this.seats[seat].lastQ
    };
  }

  /* ---- bout flow ---- */

  setPhase(phase) { this.phase = phase; this.phaseTicks = 0; }

  startBout() {
    this.bid++;
    this.g = Sim.newGame(this.configs[0], this.configs[1]);
    this.wrestlers = [this.g.a, this.g.b];
    for (const w of this.wrestlers) { w.comp = 0.5; if (w.stMax) w.st = w.stMax; w.x = -w.side * 1.5; }
    this.ven = Math.floor(Math.random() * 6);
    this.gy = { x: 0, y: -1.5 };
    this.sk = null;
    this.dec = null;
    this.events = [];
    this.ready = [false, false];
    this.mattas = [0, 0];
    this.preStartTicks = 0;
    for (const s of this.seats) Object.assign(s, { held: neutralHeld(), heldQueue: [], acts: [], buffered: null, charges: [0, 0, 0, 0], lastHeld: [-99, -99, -99, -99], heardAt: this.tickNo });
    this.setPhase('walk');
  }

  /* Take at most one held sample from each seat per tick, so both are read at the same instant. */
  sample() {
    this.seats.forEach((s, seat) => {
      if (s.heldQueue.length) { s.held = s.heldQueue.shift(); s.heardAt = this.tickNo; }
      else if (this.tickNo - s.heardAt > LIMITS.stale) {
        s.held = neutralHeld();
        if (this.sk) this.sk.had[seat] = false; // a dropped connection is not a release
      }
    });
  }

  walkTick() {
    this.preStartTicks++;
    const length = this.phase === 'reset' ? LIMITS.reset : LIMITS.walk;
    const left = Math.max(1, length - this.phaseTicks + 1);
    for (const w of this.wrestlers) {
      w.x += (-w.side * Sim.START_X - w.x) / left; w.y -= w.y / left;
      Object.assign(w, { vx: 0, vy: 0, launched: false, h: 0.3, face: w.side > 0 ? 0 : Math.PI, state: 'stand', lx: 0, ly: 0 });
      w.walk += DT * 6;
    }
    if (this.phaseTicks >= length) this.startShikiri();
  }

  startShikiri() {
    const a1 = 0.5 + Math.random() * 0.5;
    this.sk = { t: 0, a1, a2: a1 + 0.6 + Math.random() * 1.6, go: null, had: [false, false] };
    for (const w of this.wrestlers) Object.assign(w, { launched: false, vx: 0, vy: 0, x: -w.side * Sim.START_X, y: 0, lx: 0, ly: 0, lvx: 0, lvy: 0, hipBump: 0 });
    this.g.startT = 0;
    this.setPhase('shikiri');
  }

  /* Nobody can hold a bout open: the seat that is not ready at the deadline loses, or the series closes. */
  checkDeadline() {
    const sk = this.sk;
    if (this.preStartTicks < LIMITS.shikiri || sk.go != null || sk.t <= 0.5) return;
    const idle = [0, 1].filter(n => !(this.seats[n].held.fl && this.seats[n].held.fr));
    if (idle.length === 1) this.forfeit(idle[0], 'idle');
    else this.close('idle');
  }

  shikiriPhaseTick() {
    this.preStartTicks++;
    this.shikiriStep();
    if (this.phase === 'shikiri') this.checkDeadline();
    if (this.phase === 'shikiri' || this.phase === 'bout') this.stepSim(0);
  }

  /* Tachiai: GO once all four fists are down; each player charges by lifting a fist. */
  shikiriStep() {
    const sk = this.sk;
    sk.t += DT;
    const down = this.seats.map(s => s.held.fl && s.held.fr);
    if (sk.go == null && down[0] && down[1] && sk.t > 0.4) sk.go = sk.t;
    const released = [0, 1].filter(n => {
      if (down[n]) { sk.had[n] = true; return false; }
      return sk.had[n] && !this.wrestlers[n].launched;
    });
    if (released.length && sk.go == null) { this.matta(released); return; }
    for (const n of released) {
      const w = this.wrestlers[n], held = this.seats[n].held;
      const mult = Sim.clamp(1.25 - 2.2 * (sk.t - sk.go), 0.55, 1.25) + 0.1 * w.comp;
      Sim.launch(this.g, w, held.style, mult, held.side, held.hand);
    }
    if (sk.go != null && sk.t > sk.go + LIMITS.autoLaunch) {
      for (const w of this.wrestlers) if (!w.launched) { w.launched = true; w.hipBump = 0.3; if (!this.g.startT) this.g.startT = this.g.t; }
    }
    const [a, b] = this.wrestlers;
    if (this.phase === 'shikiri' && (a.launched || b.launched)) this.setPhase('bout');
    if (a.launched && b.launched) this.sk = null;
  }

  matta(seats) {
    for (const n of seats) this.mattas[n]++;
    const out = [0, 1].filter(n => this.mattas[n] >= LIMITS.maxMatta);
    if (out.length === 1) this.forfeit(out[0], 'false-starts');
    else if (out.length === 2) this.close('false-starts');
    else { this.sk = null; this.setPhase('reset'); }
  }

  boutTick() {
    if (this.sk) this.shikiriStep();
    this.applyInputs();
    this.stepSim(DT);
    const g = this.g, [a, b] = this.wrestlers;
    if ((a.loseT != null || b.loseT != null) && g.endAt == null) g.endAt = g.t + 0.22;
    if (g.endAt != null && g.t >= g.endAt) this.finishBout();
    else if (a.launched && b.launched && g.t - (g.startT || 0) > LIMITS.mizuIri) {
      this.settle();
      this.dec = { winner: null, kim: null, shown: true, rematch: true, mono: false };
      this.setPhase('decision');
    }
  }

  applyInputs() {
    // alternate who acts first, so neither seat has priority
    const order = this.tickNo & 1 ? [0, 1] : [1, 0];
    for (const n of order) {
      const w = this.wrestlers[n], { held } = this.seats[n];
      if (!w.launched) continue;
      const seat = this.seats[n];
      for (let key = 0; key < 4; key++) {
        if (held.buttons & (1 << key)) {
          if (seat.lastHeld[key] !== this.tickNo - 1) seat.charges[key] = 0;
          seat.lastHeld[key] = this.tickNo;
          seat.charges[key] = Math.min(96, seat.charges[key] + 1);
        } else if (this.tickNo - seat.lastHeld[key] > 2) {
          seat.charges[key] = 0;
        }
      }
      Object.assign(w, { sx: held.sx, sy: held.sy, pushing: held.pu, ott: Object.assign({}, held.ot), draw: Object.assign({}, held.dr) });
    }
    for (const n of order) {
      const s = this.seats[n], w = this.wrestlers[n], o = this.wrestlers[1 - n];
      const act = s.acts.shift(); // one action per seat per tick
      let pressed = false;
      if (act && w.launched) {
        if (act.a === 'w') { const hd = Sim.hand(w, act.k); if (!hd.g && !hd.want && hd.mk <= 0) hd.want = true; }
        else if (act.a === 't') Sim.tapHand(this.g, w, act.k);
        else if (act.a === 'd') Sim.dash(this.g, w, act.dx, act.dy, o);
        else if (act.a === 'r') { Sim.release(w, 'l'); Sim.release(w, 'r'); }
        else {
          const sp = act.sp;
          const keys = sp.t === 'trip' ? [1] : sp.k ? [sp.k === 'l' ? 2 : 3] : sp.t === 'swat' ? [0, 2, 3] : [0];
          const key = keys.reduce((best, k) => s.charges[k] > s.charges[best] ? k : best);
          sp.charge = Math.min(sp.charge, Sim.clamp((s.charges[key] / HZ - 0.25) / 0.55, 0, 1));
          s.charges[key] = 0;
          // the newest command is the player's intention: it replaces an earlier one still waiting, whether or not it lands now
          s.buffered = Sim.cmd(this.g, w, o, sp) ? null : { sp, until: this.tickNo + LIMITS.commandBuffer };
          pressed = true;
        }
      }
      // retried after this tick's action, as on the client, so a stale command cannot get in ahead of a new one
      if (!pressed && s.buffered && (this.tickNo > s.buffered.until || Sim.cmd(this.g, w, o, s.buffered.sp))) s.buffered = null;
    }
  }

  stepSim(dt) {
    Sim.step(this.g, dt);
    for (const e of this.g.ev) {
      this.events.push({
        i: ++this.evId, t: e.t, seat: e.w === this.g.a ? 0 : 1, v: e.v != null ? r3(e.v) : undefined, n: e.name, k: e.k,
        c: e.sp ? r3(e.sp.charge || 0) : undefined, p: e.sp ? e.sp.t : undefined
      });
    }
    this.g.ev.length = 0;
    if (this.events.length > LIMITS.events) this.events.splice(0, this.events.length - LIMITS.events);
  }

  /* Hands off: the bout has stopped. */
  settle() {
    this.sk = null;
    for (const s of this.seats) { s.acts = []; s.buffered = null; }
    for (const w of this.wrestlers) {
      Sim.release(w, 'l'); Sim.release(w, 'r');
      Object.assign(w, { sx: 0, sy: 0, pushing: false, wind: null, buf: null, ott: { l: false, r: false }, draw: { l: false, r: false } });
    }
  }

  finishBout() {
    const d = Sim.decide(this.g);
    this.settle();
    this.dec = {
      winner: d.rematch ? null : this.wrestlers.indexOf(d.W), kim: d.rematch ? null : d.kim,
      shown: false, rematch: !!d.rematch, mono: !!d.mono
    };
    this.setPhase('decision');
    if (!this.dec.mono) this.announce();
  }

  /* The point at which a result becomes official: score it, and report a finished series at once. */
  announce() {
    const d = this.dec;
    d.shown = true;
    this.phaseTicks = 0;
    if (d.rematch) return;
    this.replays = 0;
    if (++this.score[d.winner] === 2) this.endSeries(d.winner, 'score');
  }

  endSeries(winner, reason) {
    if (this.winner !== null) return;
    this.winner = winner;
    this.endReason = reason;
    this.ready = [false, false];
    this.onFinish(winner);
  }

  decisionTick() {
    this.stepSim(DT);
    const d = this.dec;
    if (!d.shown) { if (this.phaseTicks >= LIMITS.monoIi) this.announce(); return; }
    if (d.rematch) {
      if (this.phaseTicks < LIMITS.replayPause) return;
      if (++this.replays >= LIMITS.maxReplays) this.close('stalled');
      else this.startBout();
      return;
    }
    this.ceremonyTick(this.phaseTicks * DT);
    if (this.phaseTicks >= LIMITS.ceremony) this.setPhase('result');
  }

  /* Both return to their marks and bow, the loser leaves, and the referee comes to the winner. */
  ceremonyTick(time) {
    const winner = this.wrestlers[this.dec.winner], loser = this.wrestlers[1 - this.dec.winner];
    const turn = (w, a) => { w.face += Sim.clamp(Math.atan2(Math.sin(a - w.face), Math.cos(a - w.face)), -DT * 5, DT * 5); };
    const forward = w => w.side > 0 ? 0 : Math.PI;
    for (const w of this.wrestlers) {
      Sim.release(w, 'l'); Sim.release(w, 'r');
      Object.assign(w, { vx: 0, vy: 0, wind: null, armT: 0 });
      w.lx *= Math.sqrt(0.8); w.ly *= Math.sqrt(0.8);
    }
    if (time > 0.55 && loser.state === 'fall') Object.assign(loser, { state: 'stand', fallT: 0, lx: 0, ly: 0, stagger: 0, lifted: 0 });
    if (time < BOW) {
      for (const w of this.wrestlers) {
        if (w.state !== 'stand') continue;
        const dx = -w.side * Sim.START_X - w.x, dy = -w.y, dist = Math.hypot(dx, dy);
        if (dist > 0.04) {
          const move = Math.min(dist, DT * 2.6);
          w.x += dx / dist * move; w.y += dy / dist * move;
          turn(w, dist > 0.3 ? Math.atan2(dy, dx) : forward(w));
        } else turn(w, forward(w));
      }
    } else if (loser.state === 'stand' && Math.abs(loser.x) < 3.4) {
      loser.x += -loser.side * DT * 1.5;
      turn(loser, loser.side > 0 ? Math.PI : 0);
    }
    if (time > BOW - 0.5) {
      const k = Math.min(1, DT * 3.5);
      this.gy.x += (winner.x + (winner.side > 0 ? 0.95 : -0.95) - this.gy.x) * k;
      this.gy.y += (winner.y - 0.05 - this.gy.y) * k;
    }
  }

  resultTick() {
    if (this.over) return; // a finished series stays here; requeueing is the client's business
    if (this.ready[0] && this.ready[1]) { this.startBout(); return; }
    if (this.phaseTicks < LIMITS.ready) return;
    if (this.ready[0] !== this.ready[1]) this.forfeit(this.ready[0] ? 1 : 0, 'idle');
    else this.close('idle');
  }
}

RankedMatch.LIMITS = LIMITS;

module.exports = { RankedMatch };
