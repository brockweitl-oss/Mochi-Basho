// node --test dev/tests/commitment.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../sim.js');
const h={arche:'human',mass:140,str:1,skill:1};
function tick(g,n=1){ for(let i=0;i<n;i++) S.step(g,1/120); }
function belt(side=1,n=1,age=48){
  const g=S.newGame(h,h), a=side===1?g.a:g.b, b=a===g.a?g.b:g.a;
  g.tachi=1;
  a.x=-side*.35; b.x=side*.35;
  a.launched=b.launched=true;
  if(n) S.tapHand(g,a,'r');
  if(n===2) S.tapHand(g,a,'l');
  for(let i=0;i<100&&S.grips(a)<n;i++) tick(g);
  assert.equal(S.grips(a),n);
  tick(g,age);
  g.ev.length=0;
  return {g,a,b};
}
const tug={t:'tug',k:'r'}, turn={t:'hand',k:'r',dir:'side'};
test('a tug rewards a backward step from neutral or releasing a drive, never a passive hold',()=>{
  for(const side of [-1,1]) for(const response of ['rest','back','release','hold','wrong']){
    const {g,a,b}=belt(side);
    if(response==='release') b.sx=b.side*.6;
    if(response==='hold') b.sx=-b.side;
    tick(g,5);
    assert.ok(S.cmd(g,a,b,tug));
    assert.ok(S.cmd(g,a,b,turn));
    tick(g,13);
    if(response==='back') b.sx=-b.side;
    if(response==='release') b.sx=0;
    if(response==='wrong') b.sy=1;
    tick(g,26);
    const recovered=['back','release'].includes(response);
    assert.equal(g.ev.some(e=>e.t==='recover'&&e.w===b&&e.fast),recovered,response);
    assert.equal(g.ev.some(e=>e.rn==='Tug and throw'),!recovered,response);
    if(recovered) {
      assert.equal(a.sp,0); assert.ok(a.open>0 && !a.two);
      assert.ok(!a.hr.g && b.sp>0);
    }
  }
});
test('the grip must already be settled when the tug starts',()=>{
  for(const side of [-1,1]) {
    const impulses=[];
    for(const age of [0,12,30]){
      const {g,a,b}=belt(side,1,age), velocity=b.vx;
      assert.equal(S.gripReady(a,'r'),age===30);
      assert.ok(S.cmd(g,a,b,tug));
      impulses.push((velocity-b.vx)*side);
      assert.equal(b.kz?.src==='tug',age===30);
      assert.ok(S.cmd(g,a,b,turn));
      assert.equal(a.wind.su,age===30);
      tick(g,52);
      assert.equal(a.last.act==='yobimodoshi',age===30);
    }
    assert.ok(impulses[0]<impulses[1]&&impulses[1]<impulses[2]);
  }
});
test('a fresh or strained second grip cannot buy a bump into an instant finish',()=>{
  for(const side of [-1,1]) for(const stressed of [false,true]) for(const move of ['lift','trip','legthrow']){
    const {g,a,b}=belt(side,2,stressed?45:0);
    if(stressed) a.hl.spike=.9*S.gripStrength(a,a.hl,'l');
    assert.ok(S.cmd(g,a,b,{t:'thrust'}));
    assert.ok(!b.kz && !b.slip);
    assert.ok(S.cmd(g,a,b,move==='legthrow'?{...turn,dir:'fwd'}:{t:move}));
    assert.ok(!a.wind.su);
    tick(g,60);
    assert.ok(!b.legOut && !b.lifted && !a.two && !a.sp && !b.loseT);
  }
});
test('losing the attacking hand cannot reroute a throw, releasing both cannot turn a trip into a leg grab',()=>{
  for(const side of [-1,1]) for(const kind of ['side','down','fwd','trip']){
    const {g,a,b}=belt(side,2);
    assert.ok(S.cmd(g,a,b,['side','down'].includes(kind)?tug:{t:'thrust'}));
    const last=a.last;
    assert.ok(S.cmd(g,a,b,kind==='trip'?{t:'trip'}:{...turn,dir:kind}));
    tick(g,12);
    S.release(a,'r');
    if(kind==='trip') S.release(a,'l');
    tick(g,28);
    assert.equal(a.last,last);
    assert.ok(a.open>0 && !a.sp && !a.two && !b.legOut && !b.hop);
    assert.equal(g.ev.filter(e=>e.t==='whiff'&&e.w===a).length,1);
  }
});
test('a trip can finish with one original grip but still needs its supporting foot',()=>{
  for(const side of [-1,1]) for(const blocked of [false,true]){
    const {g,a,b}=belt(side,2);
    g.drillId='trip';
    S.cmd(g,a,b,{t:'thrust'}); S.cmd(g,a,b,{t:'trip'});
    tick(g,12); S.release(a,'r');
    if(blocked) a.legOut=.45;
    tick(g,24);
    assert.equal(a.last.stalled,blocked);
    // Only the career player's seat can earn a drill mark.
    assert.equal(g.ev.some(e=>e.t==='drillLanded'),!blocked && a===g.a);
    assert.equal(b.legOut>0,!blocked);
    assert.equal(a.sp>0,!blocked);
    assert.equal(S.cmd(g,a,b,{...turn,k:'l'}),!blocked);
  }
});
test('the named one-two into shove adds exactly its advertised multiplier once',()=>{
  for(const side of [-1,1]){
    function impact(src){
      const {g,a,b}=belt(side,0);
      b.kz={t:g.t,d:'back',src};
      S.cmd(g,a,b,{t:'shove'}); tick(g,32);
      assert.ok(g.ev.some(e=>e.t==='read'&&e.k==='combo'));
      return g.ev.find(e=>e.t==='hit'&&e.w===b).v;
    }
    assert.ok(Math.abs(impact('thrust2')/impact(null)-S.ROUTES['thrust2>shove'].p)<1e-9);
  }
});
test('online hand state and partial setup cues survive JSON, including old hosts',()=>{
  const ui=require('node:fs').readFileSync(require.resolve('../ui.js'),'utf8');
  const unpack=new Function('hand','clamp','TUNE',ui.slice(ui.indexOf('function unpackW('),ui.indexOf('function snapshot('))+'return unpackW;')(S.hand,S.clamp,S.TUNE);
  const {g,a,b}=belt(1,2,12);
  a.hl.spike=1250; a.kz={t:g.t,d:'back',src:'thrust',ch:1};
  a.lock=.2;a.thrustCD=.45;
  const packet=JSON.parse(JSON.stringify(S.packW(a,g.t)));
  unpack(b,packet,g.t);
  assert.equal(b.hl.load,1250);
  assert.deepEqual([b.lock,b.thrustCD],[.2,.45]);
  assert.equal(b.hl.age,.1);
  assert.equal(b.kz.ch,1); assert.equal(b.kz.src,'thrust');
  assert.ok(!S.gripReady(b,'l'));
  for(const i of [10,11]) packet[i].length=6;
  packet[52].length=3;
  packet.length=58;
  unpack(b,packet,g.t);
  assert.ok(!b.kz.ch && S.gripReady(b,'l'));
  assert.equal(b.hl.load,0);
  assert.deepEqual([b.lock,b.thrustCD],[0,0]);
});
