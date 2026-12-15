// node --test dev/tests/belt-ai.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const S=require('../sim.js');

function setup(side=1,opts={}){
  const fighter={mass:140,skill:.6,str:1,tmp:'steady'};
  const belt={...fighter,arche:'belt',...opts}, pusher={...fighter,arche:'pusher'};
  const g=side===1?S.newGame(belt,pusher):S.newGame(pusher,belt);
  const w=side===1?g.a:g.b, o=side===1?g.b:g.a;
  w.x=-side*.36; o.x=side*.36; w.launched=o.launched=true;
  g.tachi=1;
  S.step(g,1/120);
  w.ai.next=2;
  return {g,w,o};
}
function tick(g,n){ for(let i=0;i<n;i++) S.step(g,1/120); }
function grip(w,k,pos,age){
  Object.assign(S.hand(w,k),{g:true,want:true,pos,age});
}
test.afterEach(()=>S.setRnd(Math.random));

test('one delayed shot after a visible palm, from either seat, can still be pinned',()=>{
  S.setRnd(()=>.15);
  for(const side of [1,-1]) for(const pin of [true,false]){
    const {g,w,o}=setup(side);
    assert.ok(S.cmd(g,o,w,{t:'thrust'}));
    tick(g,12); S.ai(g,w,o);
    assert.equal(w.hr.shoot||0,0);
    tick(g,12); S.ai(g,w,o);
    assert.ok(w.hr.shoot>0 && !w.hr.g);
    if(pin) o.ott.l=true;
    for(let i=0;i<20;i++){ S.ai(g,w,o); S.step(g,1/120); }
    assert.equal(w.hr.g,!pin);
    assert.equal(g.ev.filter(e=>e.name==='shoot').length,1);
    assert.ok(!w.kiai && !o.loseT);
  }
});

test('a missed read is never rerolled, a locked or covered shoot is skipped',()=>{
  for(const situation of ['miss','locked','covered','fresh tell','old hit']){
    const {g,w,o}=setup();
    o.last={t:0,act:'thrust'};
    g.t=situation==='old hit'?.45:.22;
    if(situation==='covered') o.ott.l=o.ott.r=true;
    if(situation==='locked') w.knownMoves={};
    if(situation==='fresh tell') o.wind={t:.02,dur:.34,sp:{t:'shove'}};
    S.setRnd(()=>situation==='miss'?.99:.01);
    S.ai(g,w,o);
    S.setRnd(()=>.01);
    for(let i=0;i<6;i++){g.t+=1/120; S.ai(g,w,o);}
    assert.equal(S.grips(w),0);
    assert.equal(w.last.act,null);
    assert.ok(!g.ev.some(e=>e.name==='shoot'),situation);
  }
});

test('a settled hand takes priority over a loose outside or preferred grip',()=>{
  S.setRnd(()=>.4);
  for(const pref of ['l','r']) for(const loose of ['l','r']) for(const issue of ['fresh','loaded']){
    const {g,w,o}=setup(1,{pref});
    const other=S.OTH[loose];
    grip(w,other,'in',1);
    grip(w,loose,'out',issue==='fresh'?.05:1);
    if(issue==='loaded') S.hand(w,loose).load=.9*S.gripStrength(w,S.hand(w,loose),loose);
    w.ai.next=0; w.ai.plan='throw';
    S.ai(g,w,o);
    assert.equal(w.wind.sp.k,other);
    assert.equal(w.wind.sp.dir,'side');
  }
});

test('the second hand settles before a proactive belly bump',()=>{
  S.setRnd(()=>.43);
  for(const ready of [true,false]){
    const {g,w,o}=setup();
    grip(w,'r','in',1);
    grip(w,'l','in',ready?1:.05);
    w.ai.next=0;
    S.ai(g,w,o);
    assert.equal(o.kz?.src==='bump',ready);
    assert.equal(w.thrustCD>0,ready);
    if(!ready) assert.ok(w.ai.next<g.t+.2);
  }
});

test('scouts distinguish belt lifts and forward throws from forward thrusts',()=>{
  S.setRnd(()=>.55);
  for(const study of ['throw','grab','thrust']){
    for(const [sp,family] of [[{t:'hand',k:'r',dir:'fwd'},'throw'],[{t:'lift'},'grab'],[{t:'shove'},'thrust']]){
      const {g,w,o}=setup(1,{study,sig:'shove'});
      if(sp.t!=='shove') grip(o,'r','in',1);
      if(sp.t==='lift') grip(o,'l','in',1);
      o.wind={t:.23,dur:.38,sp};
      S.ai(g,w,o);
      assert.equal(w.wind?.sp.t==='slap',study===family,study+' against '+sp.t);
    }
  }
});

test('scouting a pull helps against a slap or pulling throw, not a side throw',()=>{
  // Between the normal read probability (.492) and a studied one (.602).
  S.setRnd(()=>.55);
  for(const study of ['throw','pull']) for(const dir of ['slap','side','down']){
    const {g,w,o}=setup(1,{study,sig:'shove'});
    const sp=dir==='slap'?{t:'slap'}:{t:'hand',k:'r',dir};
    if(dir!=='slap') grip(o,'r','in',1);
    o.wind={t:.23,dur:.38,sp};
    S.ai(g,w,o);
    assert.equal(!!w.ai.braceT,study===(dir==='side'?'throw':'pull'),study+' against '+dir);
  }
});
