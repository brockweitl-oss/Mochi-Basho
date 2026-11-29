const test = require('node:test');
const assert = require('node:assert/strict');
const { once } = require('node:events');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const { WebSocket } = require('ws');
const { createRankedServer } = require('../server.cjs');
const { RankedMatch } = require('../match.cjs');
const { fighter } = require('../wire.cjs');

test('both views agree each tick through a tied bout and a deciding third bout', () => {
  const results = [];
  const match = new RankedMatch(['East','West'].map(name => fighter({name})), seat => results.push(seat));
  function advance(until, limit = 2000) {
    for (let n = 0; n < limit && !until(); n++) {
      match.tick();
      const left = match.snapshot(0), right = match.snapshot(1);
      assert.deepEqual(left.a, right.z);
      assert.deepEqual(left.z, right.a);
      assert.deepEqual(left.score, right.score.slice().reverse());
      assert.equal(left.tick, right.tick);
    }
    assert.ok(until());
  }
  function send(seat, data) { match.input(seat, {b:match.bid,...data}); }
  for (const winner of [null, 0, 1, 1]) {
    advance(() => match.phase === 'shikiri');
    [0,1].forEach(n => send(n,{inp:{fl:1,fr:1}}));
    advance(() => match.sk.go !== null);
    [0,1].forEach(n => send(n,{inp:{fl:0,fr:0}}));
    advance(() => match.phase === 'bout');
    const previous = match.bid;
    if (winner === null) {
      match.g.a.x = -5; match.g.b.x = 5;
      advance(() => match.bid !== previous);
      assert.deepEqual(match.score,[0,0]);
      continue;
    }
    match.wrestlers[1-winner].x = 5;
    advance(() => match.phase === 'result');
    if (!match.over) {
      [0,1].forEach(n => send(n,{readyBout:match.bid}));
      advance(() => match.bid !== previous);
    }
  }
  assert.deepEqual(results,[1]);
  assert.deepEqual(match.score,[1,2]);
  match.forfeit(1);
  assert.deepEqual(results,[1]);
});

test('action acknowledgements deduplicate retries and charged moves need observed hold time', t => {
  const sim = require('../../dev/sim.js');
  const seen = [];
  t.mock.method(sim, 'cmd', (_g, _w, _o, sp) => { seen.push(sp.charge); return true; });
  const match = new RankedMatch([fighter({}), fighter({})], () => {});
  match.setPhase('bout');
  match.wrestlers.forEach(w => { w.launched = true; });
  const send = q => match.input(0, { b:match.bid, acts:[{q, a:'c', sp:{t:'shove',charge:1}}] });
  send(1); send(1); match.tick();
  assert.deepEqual(seen,[0]);
  match.input(0, { b:match.bid, inp:{buttons:1} });
  for (let i=0;i<100;i++) match.tick();
  send(2); match.tick();
  assert.deepEqual(seen,[0,1]);
  send(3); match.tick();
  assert.deepEqual(seen,[0,1,0]);
  assert.equal(match.snapshot(0).ack,3);
  assert.equal(match.input(0,{b:match.bid-1,readyBout:match.bid}),false);
});

test('ranked queue, same-origin sessions, forfeit settlement and durable Elo', { timeout: 10000 }, async () => {
  const dir = mkdtempSync(path.join(tmpdir(),'mochi-rating-'));
  const database = path.join(dir,'test.sqlite');
  const app = createRankedServer({ database });
  app.server.listen(0,'127.0.0.1'); await once(app.server,'listening');
  const origin = 'http://127.0.0.1:' + app.server.address().port;
  const sockets = [];
  async function player(name) {
    const response = await fetch(origin);
    assert.match(await response.text(), /name="mochi-ranked"/);
    const cookie = response.headers.get('set-cookie').split(';')[0];
    const ws = new WebSocket(origin.replace('http','ws')+'/ranked',{origin,headers:{Cookie:cookie}});
    sockets.push(ws); await once(ws,'open');
    const log = []; ws.on('message', bytes => log.push(JSON.parse(bytes)));
    ws.send(JSON.stringify({type:'queue',name,score:[2,0],rating:9999}));
    return {ws,log};
  }
  const wait = async (p,type) => {
    for (let n=0;n<150;n++) {
      const m = p.log.find(m=>m.type===type);
      if (m) return m;
      await new Promise(resolve=>setTimeout(resolve,15));
    }
    assert.fail('Missing message: '+type);
  };
  try {
    const a=await player('East'), b=await player('West');
    assert.equal((await wait(a,'paired')).opponent.name,'West');
    assert.deepEqual((await wait(b,'state')).s.score,[0,0]);
    b.ws.close();
    assert.equal((await wait(a,'ended')).forfeit,true);
    assert.equal((await wait(a,'rating')).rating,1216);
    const check=new DatabaseSync(database);
    try {
      assert.deepEqual(check.prepare('SELECT rating FROM players ORDER BY rating').all().map(p=>p.rating),[1184,1216]);
      assert.equal(check.prepare('SELECT count(*) AS n FROM results').get().n,1);
    } finally {check.close();}
  } finally {
    for (const ws of sockets) ws.terminate();
    app.close();
    rmSync(dir,{recursive:true,force:true});
  }
});
