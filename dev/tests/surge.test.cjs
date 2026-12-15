// node --test dev/tests/surge.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sim.js');
const human = { arche:'human', mass:140, str:1, skill:1 };
const close = (actual, expected) => assert.ok(Math.abs(actual-expected)<1e-9, `${actual} vs ${expected}`);

function fixture(side, k, career=false) {
  const player = career ? {...human, arche:'belt', knownMoves:{shove:1}} : human;
  const g = side===1 ? S.newGame(player,human) : S.newGame(human,player);
  const [a,b] = side===1 ? [g.a,g.b] : [g.b,g.a];
  a.x=-side*.37;
  b.x=side*.37;
  a.launched=b.launched=true;
  g.tachi=1;
  S.step(g,0);
  const hd = Object.assign(S.hand(a,k), {g:true,want:true,pos:'in',age:S.GRIP.rampT});
  g.ev.length=0;
  return {g,a,b,hd};
}

test('only a settled one-hand surge in close with planted feet interrupts a shove',()=>{
  for (const side of [-1,1]) for (const k of ['l','r']) {
    for (const [condition,transfer] of [
      ['ready',1], ['fresh',.13], ['half',.39], ['spike',.65*.89], ['load',.65*.89],
      ['stepT',.65], ['legOut',.65], ['oneLeg',.65], ['separated',.65]
    ]) {
      const {g,a,b,hd}=fixture(side,k);
      if (condition==='fresh') hd.age=0;
      if (condition==='half') hd.age/=2;
      if (condition==='spike'||condition==='load') hd[condition]=.9*S.gripStrength(a,hd,k);
      if (condition==='separated') a.d=a.rad+b.rad+.17;
      if (['stepT','legOut','oneLeg'].includes(condition)) a[condition]=.15;
      assert.ok(S.cmd(g,b,a,{t:'shove'}));
      const wind=b.wind, st=a.st, move={t:'surge',k};
      assert.ok(wind);
      assert.ok(S.cmd(g,a,b,move));
      const set=condition==='ready';
      close(a.last.transfer,transfer);
      assert.equal(b.wind,set?null:wind,condition);
      assert.equal(b.stagger,set ? .25 : 0);
      assert.equal(b.slip,set ? .35 : 0);
      assert.equal(b.kz?.src,set?'step':undefined);
      assert.equal(g.ev.some(e=>e.t==='stuffed'),set);
      close(b.lvx,side*transfer);
      close(b.vx,side*.8*transfer);
      close(b.vy,side*(k==='l' ? .5 : -.5)*transfer);
      close(g.ev.find(e=>e.t==='hit').v,transfer);
      close(a.vx,side*2);
      close(st-a.st,.025);
      assert.equal(a.thrustCD,.45);
      assert.equal(a.last.act,'gaburi');
      assert.equal(S.cmd(g,a,b,move),false);
      assert.equal(S.cmd(g,a,b,{t:'thrust'}),false);
      assert.ok(S.cmd(g,a,b,{t:'shove'}));
      assert.equal(a.wind.su,set,condition);
    }
  }
});

test('squaring up after a surge counts immediately, holding forward beforehand does not',()=>{
  for(const side of [-1,1]) for(const interrupt of [false,true]) for(const held of [false,true]){
    const {g,a,b}=fixture(side,'r');
    if(interrupt)assert.ok(S.cmd(g,b,a,{t:'shove'}));
    if(held)b.sx=-side;
    assert.ok(S.cmd(g,a,b,{t:'surge',k:'r'}));
    b.sx=-side;
    let recovered=false;
    for(let i=0;i<40;i++){
      S.step(g,1/120);
      recovered ||= g.ev.some(e=>e.t==='recover'&&e.w===b);
    }
    assert.equal(recovered,!held);
    assert.equal(!!b.kz,held);
  }
});

test('a weak surge leaves an earlier setup and slip timer intact',()=>{
  const {g,a,b,hd}=fixture(1,'r');
  hd.age=0;
  const setup={d:'fwd',src:'tug',t:g.t};
  b.kz=setup;
  b.slip=.1;
  assert.ok(S.cmd(g,a,b,{t:'surge',k:'r'}));
  assert.equal(b.kz,setup);
  assert.equal(b.slip,.1);
});

test('career fallback to PUSH transfers the same force and setup as manual surge',()=>{
  for (const side of [-1,1]) for (const age of [0,S.GRIP.rampT]) {
    function run(career) {
      const {g,a,b,hd}=fixture(side,'r',career);
      hd.age=age;
      assert.ok(S.cmd(g,a,b,career ? {t:'slap'} : {t:'surge',k:'r'}));
      return [b.vx,b.vy,b.lvx,b.lvy,b.kz,b.slip,a.last.act,a.thrustCD,a.st];
    }
    assert.deepEqual(run(true),run(false));
  }
});

test('a second grip still redirects surge to the existing belly bump',()=>{
  const {g,a,b}=fixture(1,'r');
  Object.assign(a.hl,{g:true,want:true,pos:'in',age:S.GRIP.rampT});
  assert.ok(S.cmd(g,a,b,{t:'surge',k:'r'}));
  assert.equal(b.kz.src,'bump');
  assert.equal(a.thrustCD,.45);
  close(b.vy,0);
});
