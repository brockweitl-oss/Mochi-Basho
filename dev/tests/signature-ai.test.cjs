// node --test dev/tests/signature-ai.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../sim.js');
test.afterEach(()=>S.setRnd(Math.random));

function setup(side,opts={}) {
  const base={mass:140,str:1,skill:.85,tmp:'steady'};
  const cpu={...base,arche:'belt',sig:'throw',...opts}, player={...base,arche:'human'};
  const g=side===1?S.newGame(cpu,player):S.newGame(player,cpu);
  const w=side===1?g.a:g.b, o=side===1?g.b:g.a;
  g.tachi=1;
  w.launched=o.launched=true;
  w.x=-side*.36; o.x=side*.36;
  S.step(g,1/120);
  const tick=()=>{ S.ai(g,w,o); S.step(g,1/120); };
  return {g,w,o,tick};
}
function grip(w,k='r',age=1) {
  Object.assign(S.hand(w,k),{g:true,want:true,pos:'in',age});
}

test('light technicians circle a heavy opponent without extra speed, then shorten the step in a grip',()=>{
  S.setRnd(()=>.26);
  for(const side of [1,-1]){
    function approach(mass,caught){
      const {g,w,o}=setup(side,{arche:'tech',mass,skill:.6});
      if(caught)grip(o);
      w.ai.next=1;
      S.ai(g,w,o);
      return {angle:Math.abs(w.sy/w.sx),speed:Math.hypot(w.sx,w.sy)};
    }
    const light=approach(112,false),even=approach(140,false);
    assert.ok(light.angle>even.angle);
    assert.ok(Math.abs(light.speed-even.speed)<1e-8);
    assert.ok(Math.abs(approach(112,true).angle-even.angle)<1e-8);
  }
});

test('a lighter technician keeps the preferred grip through a mood change but can still be stripped',()=>{
  S.setRnd(()=>.95);
  for(const side of [1,-1]) {
    const pref=side===1?'l':'r';
    const {w,tick}=setup(side,{arche:'tech',mass:112,pref});
    grip(w,pref);
    w.ai.mood=false;
    tick();
    assert.ok(S.gripReady(w,pref));
    const h=S.hand(w,pref);
    h.spike=2*S.gripStrength(w,h,pref);
    for(let i=0;i<S.GRIP.breakSteps;i++) tick();
    assert.ok(!h.g && h.cd>0);
    w.ai.next=0;
    tick();
    assert.equal(h.want,false);
  }
  for(const opts of [{mass:140},{mass:112,knownMoves:{}}]) {
    const {w,tick}=setup(1,{arche:'tech',...opts});
    grip(w);
    w.ai.mood=false;
    tick();
    assert.equal(w.hr.g,false);
  }
});

test('each specialty builds a real setup and commits through the ordinary wind-up on either side',()=>{
  S.setRnd(()=>.26);
  for(const side of [1,-1]) for(const [sig,arche,src,n] of [
    ['throw','belt','tug',1], ['pullthrow','belt','tug',1], ['twist','belt','tug',1],
    ['lift','giant','bump',2], ['trip','tech','nodowa',0],
    ['shove','pusher','nodowa',0], ['pull','pusher','thrust',0]
  ]) {
    const {g,w,o,tick}=setup(side,{sig,arche});
    if(n) grip(w);
    if(n===2) grip(w,'l');
    if(sig==='pull') Object.assign(o,{wt:.9,sx:-side,pushing:true,brace:false});
    for(let i=0;i<48 && !w.wind?.su;i++) tick();
    assert.equal(o.kz?.src,src,sig);
    assert.ok(w.wind?.su && g.t-o.kz.t>.1,sig);
    assert.equal(S.MK(w.wind.sp),sig);
    for(let i=0;i<50 && w.wind;i++) tick();
    assert.ok(g.ev.some(e=>e.w===w && e.t==='read' && S.MK(e.sp)===sig &&
      ['combo','chain','caught'].includes(e.k)),sig);
  }
});

test('recovering from the tug removes the setup, stripping the committed hand draws a whiff',()=>{
  S.setRnd(()=>.26);
  for(const recover of [true,false]) {
    const {g,w,o,tick}=setup(1,{sig:'twist'});
    grip(w);
    tick();
    assert.equal(o.kz.src,'tug');
    if(recover) o.sx=1;
    for(let i=0;i<20;i++) tick();
    if(recover) {
      assert.ok(g.ev.some(e=>e.t==='recover' && e.w===o));
      assert.equal(w.wind,null);
    } else {
      assert.equal(S.MK(w.wind.sp),'twist');
      S.release(w,'r');
      for(let i=0;i<30;i++) tick();
      assert.ok(g.ev.some(e=>e.t==='whiff' && e.w===w));
      assert.ok(w.open>0);
    }
  }
});

test('a throw specialist follows a palm with the preferred hand and can be pinned',()=>{
  S.setRnd(()=>.8);
  for(const pinned of [true,false]) {
    const {w,o,g,tick}=setup(1,{arche:'pusher',pref:'l'});
    S.thrust(g,w,o);
    o.ott.r=pinned;
    for(let i=0;i<40;i++) tick();
    assert.equal(w.hl.g,!pinned);
    assert.equal(w.hr.g,false);
  }
});

test('habitual throws and trips draw a sustained, finite brace even when no attack comes',()=>{
  S.setRnd(()=>.4);
  for(const side of [1,-1]) for(const family of ['throw','trip']) {
    const {g,w,o,tick}=setup(side);
    grip(o); o.hab[family]=3; w.pushing=true;
    for(let i=0;i<18;i++) {
      tick();
      assert.ok(w.brace && !w.pushing);
    }
    assert.ok(w.ai.braceT>g.t);
    for(let i=0;i<9;i++) tick();
    assert.ok(!w.brace && g.t<w.ai.next);
  }
});

test('giant takes an available edge lift before pushing, unless the second hand is loose',()=>{
  S.setRnd(()=>.08);
  for(const side of [1,-1]) for(const ready of [true,false]) {
    const {g,w,o}=setup(side,{arche:'giant'});
    o.x=side*(S.R-.5); w.x=o.x-side*.72;
    grip(w); grip(w,'l',ready?1:.01);
    o.stagger=.15;
    S.ai(g,w,o);
    assert.equal(w.wind?.sp.t==='lift',ready);
    assert.equal(w.pushing,!ready);
  }
});

test('even a fully scouted reader can miss a tell and cannot reroll it',()=>{
  for(const roll of [.89,.91]) {
    S.setRnd(()=>roll);
    const {g,w,o}=setup(1,{skill:1,tmp:'reader',study:'throw'});
    w.ai.next=2; o.hab.throw=5;
    o.wind={sp:{t:'hand',dir:'side',k:'l'},t:.2,dur:.38};
    S.ai(g,w,o);
    assert.equal(w.ai.seen,o.wind);
    S.setRnd(()=>.2);
    S.ai(g,w,o);
    assert.equal(!!w.ai.braceT,roll<.9);
  }
});

test('stacked reads still leave a chance to miss the next palm or a recovery',()=>{
  for(const roll of [.89,.91]) {
    S.setRnd(()=>roll);
    const {g,w,o,tick}=setup(1,{skill:1,tmp:'reader',study:'thrust'});
    w.ai.next=2;
    o.hab.thrust=5;
    o.last={act:'thrust',t:g.t};
    w.kz={src:'tug',d:'fwd',t:g.t};
    tick();
    assert.equal(!!w.ai.cover,roll<.9);
    assert.equal(!!w.ai.kzClr,roll<.9);
  }
});

test('scouting thrusts changes the approach by style using the original three opening draws',()=>{
  for(const [arche,style,hand] of [
    ['belt','low','grab'],['giant','low','grab'],['tech','straight','slap'],['pusher','low','thrust']
  ]) {
    const g=S.newGame({mass:140,str:1,arche:'human'},{mass:140,str:1,arche,skill:.8,study:'thrust'});
    let calls=0;
    S.setRnd(()=>{calls++; return .25;});
    S.aiLaunch(g,g.b);
    assert.deepEqual([calls,g.b.launchStyle,g.b.tHand],[3,style,hand]);
  }
});

test('seeded script and server module produce the same packed bout states',()=>{
  const source=require('node:fs').readFileSync(require.resolve('../sim.js'),'utf8');
  const script=new Function('module',source+'\nreturn Sim;')(undefined);
  function replay(sim) {
    let seed=923;
    sim.setRnd(()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
    const base={mass:140,str:1,skill:.85};
    const g=sim.newGame({...base,arche:'belt',sig:'pullthrow',study:'thrust'},
      {...base,arche:'pusher',sig:'shove',study:'throw'});
    sim.step(g,0);
    sim.aiLaunch(g,g.a); sim.aiLaunch(g,g.b);
    const frames=[];
    for(let i=0;i<720 && g.a.loseT==null && g.b.loseT==null;i++) {
      sim.ai(g,g.a,g.b); sim.ai(g,g.b,g.a);
      sim.step(g,1/120);
      if(i%6===0) frames.push([sim.packW(g.a,g.t),sim.packW(g.b,g.t)]);
    }
    return {seed,frames,t:g.t};
  }
  assert.deepEqual(replay(script),replay(S));
});
