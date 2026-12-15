// node --test dev/tests/world-history.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const source = name => require('node:fs').readFileSync(require('node:path').join(__dirname, '..', name), 'utf8');
const make = new Function('module', 'Math', source('sim.js') + source('career.js')
  .replace('return { body: () =>', 'return { worldTick, worldResult, stakeOf, foeFrom, body: () =>') +
  source('ui.js') + '\nreturn mkCareer;');

function setup() {
  let seed = 315, save = {pref:'r'}, html = '';
  const rng = Object.create(Math);
  rng.random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const mkCareer = make(undefined, rng);
  const api = {save:()=>save, show:h=>html=h, store(){}, sfx(){}, bout(){}};
  let game = mkCareer(api);
  const act = action => game.act(action), c = () => save.career;
  for (const action of ['open','prolskip','pick','sb0','nm0']) act(action);
  c().q = null;
  act('schoolskip');
  function reload() {
    save = JSON.parse(JSON.stringify(save));
    game = mkCareer(api);
  }
  function wrestler(lv, slot = 0) {
    return Object.assign(c().world[slot], {
      lv, age:23, deb:16, bn:40, kk:20, arc:'prodigy', cap:0.95, pk:lv
    });
  }
  function tick() {
    const q = [];
    c().hist.push({y:c().year, b:c().bi});
    game.worldTick(q);
    if (++c().bi === 6) { c().bi = 0; c().year++; }
    return q;
  }
  return {act,c,reload,wrestler,tick,rng,get game(){return game;},get html(){return html;}};
}

for (const action of ['sit','wd']) test(action+' credits a scheduled win without inventing a meeting or scouting read',()=>{
  const s=setup(),c=s.c(),e=s.wrestler(.54);
  c.rank={d:4,n:8};c.wk=5;
  s.act('enter');
  e.reads=['grab','grab'];
  c.inj={part:'knee',weeks:3};
  Object.assign(c.t,{i:6,w:3,l:3,opp:{...s.game.foeFrom(e),rec:[3,3]}});
  s.act(action);
  assert.deepEqual(e.liveRecord,{n:7,w:4,l:3,duel:0});
  s.act('tour');
  assert.deepEqual(e.rec,[4,3]);
  assert.deepEqual(e.reads,['grab','grab']);
  assert.equal(e.yw+e.yl,0);
});

test('legacy duplicate ids display the correct opponent’s head-to-head',()=>{
  const s=setup(),c=s.c(),a=s.wrestler(.52),b=s.wrestler(.53,1);
  c.rank={d:4,n:8};c.wk=5;s.act('enter');
  Object.assign(a,{yw:6,yl:3});
  Object.assign(b,{id:a.id,yw:1,yl:2});
  c.t.opp=s.game.foeFrom(b);c.t.pre=c.t.i;c.q=null;
  s.act('tour');
  assert.match(s.html,/You have met 3 times: 1–2/);
});

test('a leaderboard wrestler carries his identity through a playoff and receives no extra regular loss',()=>{
  const s=setup(),c=s.c();
  c.rank={d:6,n:8};c.wk=5;s.act('enter');
  const t=c.t, leader=t.race.find(r=>r.wid!=null);
  assert.ok(leader);
  const e=c.world.find(e=>e.id===leader.wid);
  Object.assign(e,{age:22,reads:['thrust','thrust']});
  Object.assign(t,{i:15,w:12,l:3,best:12,opp:null,goal:null});
  c.q=null;
  for(const row of t.race) row.L=row===leader?{0:1,1:1,2:1}:{0:1,1:1,2:1,3:1};
  s.act('tour');
  assert.equal(t.po.wid,e.id);
  assert.equal(t.po.study,'thrust');
  s.reload();s.act('pfight');
  const before=s.c().coins;
  s.game.result(true,'yorikiri');
  const settled=s.c().world.find(x=>x.id===leader.wid);
  assert.equal(settled.yw,1);
  assert.deepEqual(settled.rec,[12,3]);
  assert.ok(s.c().coins>=before+66);
  assert.equal(s.c().q.filter(x=>x[1]==='Prize envelopes').length,1);
});

for (const n of [7,15]) for (const win of [true,false]) {
  test('a deciding ' + n + '-bout result survives reload and wrap, player win = ' + win, () => {
    const s = setup(), {act,c} = s, half = Math.floor(n / 2);
    const e = s.wrestler(n === 7 ? 0.559 : 0.561);
    c().rank = n === 7 ? {d:4,n:2} : {d:5,n:14};
    c().wk = 5;
    act('enter');
    Object.assign(c().t, {i:n-1,n,w:half,l:half,rivalAt:-1,bossAt:-1});
    const f = s.game.stakeOf(s.game.foeFrom(e),e);
    f.rec = [half,half];
    c().t.opp = f;
    s.reload();
    act('fight');
    s.game.result(win,'oshidashi');
    const expected = win ? [half,half+1] : [half+1,half];
    assert.match(s.html, win ? /sealed his losing record/ : /secured his winning record/);
    s.reload();
    act('folio:tour:0');
    assert.match(s.html,/After your bout/);
    act('tour');
    s.reload();
    const settled = c().world[0];
    assert.deepEqual(settled.rec,expected);
    assert.equal(settled.liveRecord,undefined);
    assert.equal(settled.kk,win ? 20 : 21);
    assert.equal(settled.bn,41);
    assert.equal(settled.moments[0].duel,win ? -1 : 1);
    assert.equal(settled.lv > e.lv,!win);
    assert.ok(c().worldNews.some(row=>row.id === e.id));
    assert.equal(c().q.filter(x=>x[1] === 'Around the stables').length,1);
    c().q = null;
    act('folio:rivals:0');
    assert.match(s.html,/Career highlights/);
    assert.match(s.html,/Y1 Haru/);
    assert.ok(s.html.includes(expected.join('–')));
    c().wk = 5;
    act('enter');
    c().t.opp = s.game.stakeOf(s.game.foeFrom(settled),settled);
    act('tour');
    assert.match(s.html,/Your last decisive meeting · Y1 Haru/);
  });
}

test('early results constrain remaining bouts, with no extra day for a playoff', () => {
  const s = setup(), e = s.wrestler(0.55);
  const f = {...s.game.foeFrom(e),rec:[0,3]};
  s.c().t = {n:7,opp:f};
  s.game.worldResult(f,true,'yorikiri',[]);
  s.c().t = {n:7,po:f};
  s.game.worldResult(f,false,'oshidashi',[]);
  assert.deepEqual(e.liveRecord,{n:7,w:0,l:4,duel:-1});
  assert.deepEqual([e.yw,e.yl],[1,1]);
  s.tick();
  assert.ok(e.rec[1] >= 4);
  assert.equal(e.rec[0]+e.rec[1],7);
  assert.equal(e.kk,20);
  assert.ok(e.lv < 0.55);
});

test('offscreen promotions, loss of salary and return are dated, linked and bounded', () => {
  const s = setup(), {c,act} = s, e = s.wrestler(0.559);
  c().world = [e];
  s.rng.random = () => 0.5;
  assert.match(JSON.stringify(s.tick()),/Earned a salary/);
  assert.equal(e.rec[0]+e.rec[1],7);
  Object.assign(e,{age:28,arc:'fade',lv:0.561});
  s.tick();
  assert.equal(e.rec[0]+e.rec[1],15);
  assert.equal(e.moments[0].kind,'lost');
  Object.assign(e,{arc:'late',lv:0.559});
  s.tick();
  assert.equal(e.moments[0].kind,'back');
  act('rivals');
  assert.match(s.html,/Around the stables.*?c:folio:rivals:0.*?Won his salary back/s);
  act('folio:rivals:0');
  assert.match(s.html,/Y1 Nagoya.*?Y1 Natsu.*?Y1 Haru/s);
  e.lv = 0.679;
  s.tick();
  assert.equal(e.moments[0].kind,'top');
  for (let i=0; i<10; i++) {
    Object.assign(e, i%2 ? {lv:0.679,arc:'legend',age:22} : {lv:0.681,arc:'fade',age:28});
    s.tick();
  }
  assert.equal(e.moments.length,6);
  assert.equal(e.moments[0].kind,'return');
  assert.equal(e.moments[1].kind,'down');
});

test('a decisive meeting survives journal turnover and retirement, without passing to the recruit', () => {
  const s = setup(), {c,act} = s, e = s.wrestler(0.561);
  c().world = [e];
  s.rng.random = () => 0.5;
  e.yw = 3;
  const f = {...s.game.foeFrom(e),rec:[7,7]};
  c().t = {n:15,opp:f};
  s.game.worldResult(f,true,'oshidashi',[]);
  s.tick();
  c().t = null;
  for (let i=0; i<8; i++) {
    Object.assign(e, i%2 ? {lv:0.561,arc:'fade',age:28} : {lv:0.559,arc:'late',age:28});
    const news = JSON.stringify(s.tick());
    if (i === 0) assert.match(news,/salary back.*Y1 Haru.*eighth loss/);
    if (i === 2) assert.doesNotMatch(news,/eighth loss/);
  }
  e.age = 40;
  const q = s.tick();
  assert.match(JSON.stringify(q),/retires.*Y1 Haru.*eighth loss/);
  s.reload();
  assert.equal(c().hof[0].moments.length,6);
  assert.equal(c().hof[0].moments[0].kind,'retired');
  assert.notEqual(c().world[0].id,e.id);
  assert.equal(c().world[0].moments,undefined);
  act('rivals');
  assert.match(s.html,/Hall of fame.*Cut his topknot.*eighth loss/s);
});

test('retirement in the deciding tournament tells the farewell once', () => {
  const s = setup(), e = s.wrestler(0.6);
  s.c().world = [e];
  Object.assign(e,{age:40,yw:3});
  const f = {...s.game.foeFrom(e),rec:[7,7]};
  s.c().t = {n:15,opp:f};
  s.game.worldResult(f,true,'yorikiri',[]);
  const q = s.tick();
  assert.equal(q.length,1);
  assert.equal(q[0][2].match(/topknot/g).length,1);
  assert.match(q[0][2],/eighth loss/);
  assert.equal(s.c().hof[0].moments[0].duel,-1);
});

test('legacy saves, duplicate IDs and old Hall entries remain usable', () => {
  const s = setup(), {c,act} = s;
  assert.equal(new Set(c().world.map(e=>e.id)).size,110);
  delete c().worldSerial;
  c().hof = [{n:'Old name',a:36,bn:105,kk:56,yw:0,yl:0}];
  const a = s.wrestler(0.03), b = s.wrestler(0.45,1);
  b.id = a.id;
  b.name = 'Later';
  c().world = [a,b];
  s.reload();
  act('rivals');
  assert.match(s.html,/Old name/);
  act('folio:rivals:0');
  assert.doesNotMatch(s.html,/undefined|NaN/);
  s.tick();
  assert.equal(c().world[0].rec.reduce((x,y)=>x+y),3);
  assert.notEqual(c().world[0].id,c().world[1].id);
  assert.ok(c().worldNews.length<=2);
});
