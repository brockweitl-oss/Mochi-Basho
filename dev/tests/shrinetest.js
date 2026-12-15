// Run with node dev/tests/shrinetest.js. Drive the actual career menus and saved state.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');
const mkCareer = new Function('module', src('sim.js') + src('career.js') + `
  const TRAITS=['a'], STYLE={pusher:'p',belt:'b',tech:'t',giant:'g'}, SCOUT={};
  const cap=x=>x, shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return mkCareer;`)(undefined);

for (const route of [0, 1, 2]) for (const promise of [0, 1]) for (const gift of [0, 1]) {
  let save = {pref:'r'}, html, bout;
  const api = {save:()=>save, show:h=>html=h, store(){}, sfx(){}, title(){}, bout:(p,f,o)=>bout={p,f,o}};
  let career = mkCareer(api);
  const act = a => career.act(a);
  const reload = () => { save = JSON.parse(JSON.stringify(save)); career = mkCareer(api); act('open'); };
  const has = a => html.includes('data-a="c:' + a + '"');
  function advance() {
    for (let n=0; n<50; n++) {
      const next=['story','ch0','ev0','hub'].find(has);
      if (!next || has('plan') || has('enter') || has('fight')) return;
      act(next);
    }
    assert.fail('Stuck in story queue');
  }
  for (const a of ['open','prolskip','pick','sb1','nm0']) act(a);
  advance(); act('schoolskip'); reload();
  assert.ok(has('shrine')); assert.equal(save.career.shrine, undefined);
  act('shrine'); assert.match(html,/After the flood/);
  save.career.coins = 1;
  act('shrine:route2'); assert.equal(save.career.shrine,undefined);
  save.career.coins = 3;
  act('shrine:route'+route); act('shrine:route2');
  assert.equal(save.career.coins, route===2 ? 1 : 3);
  act('shrine:promise0'); assert.equal(save.career.shrine.stage,'build');
  for (let i=0;i<2;i++) {
    act('plan'); assert.match(html,/The Fourth Final/);
    act('m:'+['push','belt','light'][route]); act('a:attend'); advance();
    assert.equal(save.career.shrine.work,i+1);
  }
  reload(); act('shrine'); assert.ok(has('shrine:promise1'));
  act('shrine:promise'+promise); act('hub'); act('enter'); advance();
  for (let i=0;i<3;i++) {
    assert.ok(has('fight')); act('fight');
    career.result(route!==2,'oshidashi',false,route!==2 ? ['inside','inside'] : []);
    if (promise && route!==2) assert.equal(save.career.shrine.inside, Math.min(2,i+1));
    act('tour'); advance();
  }
  reload();
  const c = save.career, s = c.shrine;
  assert.equal(s.stage,'duel'); assert.equal(s.kept,route!==2);
  c.rival.out=1; bout=null; act('shrine:duel'); assert.equal(bout,null);
  c.rival.out=0; act('shrine:duel'); assert.ok(bout.f.rival);
  if (route===1) assert.equal(bout.f.study,'grab');
  const record = JSON.stringify([c.rank,c.hist,c.rv]);
  career.result(true,'oshidashi'); career.result(true,'oshidashi');
  reload(); act('shrine:duel');
  assert.equal(bout.f.study,'thrust'); assert.equal(save.career.shrine.w,1);
  career.result(false,'yorikiri'); act('shrine:duel'); career.result(!gift,'yorikiri');
  assert.equal(save.career.shrine.stage,'gift'); assert.ok(has('shrine:gift1'));
  assert.equal(JSON.stringify([save.career.rank,save.career.hist,save.career.rv]),record);
  act('shrine:gift'+gift); act('shrine:gift'+(1-gift));
  reload(); assert.equal(save.career.shrine.legacy,gift); act('tab:record'); assert.ok(has('shrine'));
  act('plan'); assert.ok(html.includes('Fatigue +'+(gift ? 16 : 12)));
  save.career.home.share=1; save.career.rank={d:6,n:-3}; act('retire2');
  assert.equal(save.dojo.legacy,gift);
  assert.match(html,/The last cut/);
  act('pros'); act('pr0'); advance(); act('schoolskip');
  assert.equal(save.career.stable,'own'); assert.ok(!has('shrine'));
  act('plan'); assert.ok(html.includes('Fatigue +'+(gift ? 16 : 12)));
  for (let i=0;i<4;i++) {
    act('m:light'); act('a:chores'); advance();
  }
  const coins=save.career.coins;
  act('enter'); advance();
  for (let i=0;i<3;i++) {
    assert.ok(has('fight')); act('fight');
    career.result(true,'yorikiri'); act('tour'); advance();
  }
  assert.equal(save.career.hist.length,1);
  assert.equal(save.career.coins,coins+(gift ? 3 : 0));
}
console.log('The Fourth Final passed all 12 route, promise and legacy combinations.');
