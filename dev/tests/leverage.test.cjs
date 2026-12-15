const test = require('node:test');
const assert = require('node:assert/strict');
const S = require('../sim.js');

function clinch(mass=140, flip=false) {
  const player={arche:'human',mass:140,str:1,skill:1};
  const other={...player,mass};
  const g=flip?S.newGame(other,player):S.newGame(player,other);
  const a=flip?g.b:g.a,b=flip?g.a:g.b;
  a.x=-a.side*.35; b.x=-b.side*.35; a.launched=b.launched=true;
  for(const h of [a.hl,a.hr]) Object.assign(h,{g:true,age:1,pos:'in',want:true});
  tick(g,96);
  return {a,b,g};
}
function tick(g,n=1) {
  for(let i=0;i<n;i++) S.step(g,1/120);
}
test('a charged leg throw cannot catch a sliding foot without a setup',()=>{
  for(const flip of [false,true]) for(let mass=110;mass<=180;mass+=10) {
    const {a,b,g}=clinch(mass,flip);
    assert.ok(S.cmd(g,a,b,{t:'hand',dir:'fwd',k:'r',charge:1}));
    tick(g,4);
    b.sy=a.side;
    tick(g,118);
    assert.ok(g.ev.some(e=>e.t==='read'&&e.k==='raw'));
    assert.equal(b.state,'stand');
    assert.equal(b.loseT,null);
    assert.equal(b.legOut,0);
  }
});
test('a loaded hip throw needs a committed opponent, and sinking stops the turn',()=>{
  for(const flip of [false,true]) for(const driving of [false,true]) {
    const {a,b,g}=clinch(140,flip);
    S.cmd(g,a,b,{t:'hand',dir:'side',k:'r',charge:1});
    tick(g,4);
    if(driving){b.sx=b.side; b.pushing=true;}
    tick(g,65);
    if(driving) {
      assert.equal(a.last.act,'yaguranage');
      tick(g,90);
      assert.equal(S.decide(g).kim,'yaguranage');
    } else {
      assert.equal(a.last.act,'shitatenage');
      assert.ok(g.ev.some(e=>e.t==='read'&&e.k==='denied'));
      assert.equal(b.state,'stand');
      assert.ok(a.open>0);
    }
  }
});

test('a failed counter cannot earn spirit, drill credit or a second throw',()=>{
  const {a,b,g}=clinch();
  g.drillId='heavy';
  a.rep={t:g.t,c:'F'};
  b.sx=-.35;
  tick(g,2);
  S.cmd(g,a,b,{t:'hand',k:'r',dir:'side',charge:1});
  tick(g,18);
  assert.ok(a.last.stalled);
  assert.equal(a.sp||0,0);
  assert.ok(!a.two);
  assert.ok(!g.ev.some(e=>e.t==='drillLanded'||e.k==='answer'));
});

test('an earned pulling throw opens the short leg pick follow-up',()=>{
  const {a,b,g}=clinch();
  S.release(a,'l');
  g.drillId='trip';
  assert.ok(S.cmd(g,a,b,{t:'tug',k:'r'}));
  assert.ok(S.cmd(g,a,b,{t:'hand',dir:'down',k:'r'}));
  tick(g,30);
  assert.equal(b.kz.src,'pullthrow');
  assert.ok(S.cmd(g,a,b,{t:'trip'}));
  assert.ok(a.wind.su);
  tick(g,45);
  assert.ok(g.ev.some(e=>e.rn==='Drag into leg pick'));
  assert.ok(g.ev.some(e=>e.t==='drillLanded'));
  assert.ok(b.legOut>0);
});
test('a shove after a survived throw gets credit even if another input comes during the fall',()=>{
  const {a,b,g}=clinch();
  a.big={act:'koshinage',t:g.t-.24,throwK:'r'};
  a.last={act:'shove',t:g.t};
  b.lx=.55;
  tick(g);
  assert.equal(b.state,'fall');
  assert.equal(b.finish.act,'shove');
  assert.equal(S.packW(b,g.t)[57][0],'shove');
  a.last={act:'kakenage',t:g.t};
  tick(g,70);
  assert.equal(S.decide(g).kim,'tsukitaoshi');
});

test('free feet turn a straight impact into ground lost instead of extra tilt',()=>{
  function shove(trapped) {
    const {a,b,g}=clinch();
    if(trapped) b.legOut=.25;
    assert.ok(S.shove(g,a,b));
    return {speed:b.vx, tilt:b.lvx};
  }
  const loose=shove(false), trapped=shove(true);
  assert.ok(loose.speed>trapped.speed);
  assert.ok(loose.tilt<trapped.tilt);
  assert.ok(Math.abs(loose.speed+loose.tilt-trapped.speed-trapped.tilt)<1e-6);
});

test('the AI can react between attacks only after seeing the wind-up, once per throw',()=>{
  const {a,b,g}=clinch();
  b.arche='belt'; b.ai.next=g.t+2;
  S.setRnd(()=>.12);
  try {
    assert.ok(S.cmd(g,a,b,{t:'hand',k:'r',dir:'side',charge:1}));
    const tell=a.wind;
    assert.equal(S.thrust(g,a,b),false);
    assert.equal(a.wind,tell);
    S.ai(g,b,a);
    assert.notEqual(b.ai.seen,tell);
    tick(g,18);
    S.ai(g,b,a);
    assert.equal(b.ai.seen,tell);
    const end=b.ai.braceT;
    assert.ok(end>g.t);
    tick(g,1);
    S.ai(g,b,a);
    assert.equal(b.ai.braceT,end);
    assert.ok(!b.pushing);
  } finally { S.setRnd(Math.random); }
});
