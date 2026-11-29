const test = require('node:test');
const assert = require('node:assert/strict');
const sim = require('../../dev/sim.js');
const { RankedMatch } = require('../match.cjs');
const { fighter } = require('../wire.cjs');

/* A live bout in which only the move names in `ready` are accepted by the sim. */
function bout(t) {
  const ready = new Set(), landed = [];
  t.mock.method(sim, 'cmd', (_g, w, _o, sp) => {
    if (!ready.has(sp.t)) return false;
    landed.push([w.side > 0 ? 0 : 1, sp.t]);
    return true;
  });
  const match = new RankedMatch([fighter({}), fighter({})], () => {});
  match.setPhase('bout');
  match.wrestlers.forEach(w => { w.launched = true; });
  let q = 0;
  const send = (seat, act) => match.input(seat, { b: match.bid, acts: [{ q: ++q, ...act }] });
  const press = (seat, move) => send(seat, { a: 'c', sp: { t: move } });
  const run = n => { for (let i = 0; i < n; i++) match.tick(); };
  return { match, ready, landed, send, press, run };
}

test('a newer command that lands cancels the one still waiting', t => {
  const { ready, landed, press, run } = bout(t);
  press(0, 'shove'); run(1);
  ready.add('thrust');
  press(0, 'thrust'); run(1);
  ready.add('shove'); run(60);
  assert.deepEqual(landed, [[0, 'thrust']]);
});

test('on the tick it arrives, a new command goes ahead of the waiting one', t => {
  const { ready, landed, press, run } = bout(t);
  press(0, 'shove'); run(1);
  ready.add('shove'); ready.add('thrust');
  press(0, 'thrust'); run(60);
  assert.deepEqual(landed, [[0, 'thrust']]);
});

test('a newer command that is also early takes over the buffer', t => {
  const { ready, landed, press, run } = bout(t);
  press(0, 'shove'); run(1);
  press(0, 'slap'); run(1);
  ready.add('shove'); ready.add('slap'); run(60);
  assert.deepEqual(landed, [[0, 'slap']]);
});

test('an early command still comes out, past other actions and the opponent\'s commands', t => {
  const { ready, landed, send, press, run } = bout(t);
  press(0, 'shove'); run(1);
  ready.add('thrust');
  press(1, 'thrust'); send(0, { a: 'r' }); run(1);
  ready.add('shove'); run(60);
  assert.deepEqual(landed, [[1, 'thrust'], [0, 'shove']]);
});

test('an early command expires after the buffer window', t => {
  const { match, ready, landed, press, run } = bout(t);
  press(0, 'shove'); run(RankedMatch.LIMITS.commandBuffer + 2);
  ready.add('shove'); run(5);
  assert.deepEqual(landed, []);
  assert.equal(match.seats[0].buffered, null);
});
