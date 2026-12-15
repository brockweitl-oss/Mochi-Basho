// node --test dev/tests/career-resume.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const src=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');

// Drive the public career actions. Only fix auto outcomes and the weekly event draws.
function play(){
  const rng=Object.create(Math);
  const make=new Function('module','Math',src('sim.js')+src('career.js')
    .replace('function autoBout(e) {','function autoBout(e) { return api.auto(e);')+`
    const TRAITS=['a'],STYLE={},SCOUT={},cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
    return mkCareer;`)(undefined,rng);
  let save={pref:'r'}, html='';
  const opponents=[];
  const api={save:()=>save,store(){},show:h=>html=h,sfx(){},bout:(p,e)=>opponents.push(e),
    auto:e=>{opponents.push(e);return {win:true,kim:'oshidashi'};}};
  let game=make(api);
  const act=a=>{game.act(a);return html;};
  for(const a of ['open','prolskip','pick','sb0','nm0'])act(a);
  save.career.q=null;
  act('schoolskip');
  function reload(){save=JSON.parse(JSON.stringify(save));game=make(api);return act('open');}
  function enter(){
    const c=save.career;
    c.rank={d:6,n:7};c.wk=5;
    act('enter');
    c.t.goal={k:'kim',c:'push'};
  }
  function read(){
    for(let n=0;n<60;n++){
      const next=['story','ch0','ev0'].find(k=>html.includes('data-a="c:'+k+'"'));
      if(!next)return html;
      act(next);
    }
    assert.fail('Story did not return to the career');
  }
  return {act,rng,reload,enter,read,opponents,get game(){return game;},get c(){return save.career;}};
}

for(const mode of ['manual','auto','autoall'])test(mode+' pays every prize, records every finish and satisfies the same goal',()=>{
  const s=play();s.enter();
  const t=s.c.t, first=t.opp, coins=s.c.coins;
  // Last three days, with the actual final-day rival and a previously saved prize.
  Object.assign(t,{i:12,w:4,l:8}); first.kensho=12;
  if(mode==='autoall')s.act('autoall');
  else for(let i=0;i<3;i++){
    if(i){s.act('tour');s.read();}
    if(mode==='manual'){s.act('fight');s.game.result(true,'oshidashi');}
    else s.act('auto');
  }
  assert.equal(t.i,15);
  assert.deepEqual(t.gk,{push:3});
  assert.equal(s.c.kw.push,3);
  assert.equal(s.opponents[0].kensho,12);
  assert.ok(s.opponents[1].kensho>=3);
  assert.ok(s.opponents[2].rival && s.opponents[2].kensho>=6);
  assert.equal(s.c.coins-coins,s.opponents.reduce((n,f)=>n+f.kensho,0));
  s.act('tour');
  assert.ok(s.c.q.some(e=>e[0]==='Goal met'));
});

for(const playoff of [false,true])test('abandoned '+(playoff?'playoff':'bout')+' keeps the opponent and unlocks grounds and habits after auto',()=>{
  const s=play();s.enter();
  const t=s.c.t;
  if(playoff){Object.assign(t,{i:15,w:12,l:3,po:t.opp,opp:null});}
  else Object.assign(t,{i:14,w:5,l:9});
  s.act(playoff?'pfight':'fight');
  const foe=JSON.parse(JSON.stringify(s.opponents[0]));
  const state=JSON.stringify(t);
  s.reload();
  assert.equal(s.c.pend,null);
  assert.equal(JSON.stringify(s.c.t),state);
  s.act(playoff?'pauto':'autoall');
  assert.deepEqual(s.opponents[1],foe);
  if(!playoff)s.act('tour');
  s.read();
  assert.match(s.act('grounds'),/grounds-map/);
  assert.match(s.act('style'),/class="habits"/);
});

for(const id of [0,1])test('weekly event '+id+' resumes once before the tournament and before pending level rewards',()=>{
  const s=play();
  s.c.wk=4;s.c.xp=79;
  // Light morning and rest have no injury roll. Draw event id directly.
  s.rng.random=()=>(id+.1)/8;
  s.act('m:light');
  const before=s.act('a:rest');
  delete s.rng.random;
  assert.equal(s.c.ev,id);
  assert.match(before,/c:ev0/);
  const week=JSON.stringify(s.c), bond=s.c.bond, fatigue=s.c.fat;
  for(let i=0;i<2;i++){
    const screen=s.reload();
    assert.match(screen,id?/pot scorches/:/bowl of rice/);
    assert.match(screen,/c:ev1/);
    assert.doesNotMatch(screen,/c:enter/);
    assert.equal(JSON.stringify(s.c),week);
  }
  s.act('ev0');
  assert.equal(s.c.ev,null);
  assert.equal(s.c.bond,bond+(id===0?2:0));
  assert.equal(s.c.fat,fatigue+(id===1?8:0));
  const resumed=s.reload();
  assert.doesNotMatch(resumed,/c:ev0/);
  assert.match(resumed,/c:ch0/);
  assert.match(s.read(),/c:enter/);
  assert.equal(s.c.wk,5);
});

test('planner marks only eligible rival mornings and retires markers once ready',()=>{
  const s=play();
  const p=s.c.rival.pact={stage:'train',route:1,work:['feet'],avoid:'thrust'};
  const marked=()=>Array.from(s.act('plan').matchAll(/data-a="c:m:(\w+)">([^]*?)<\/button>/g))
    .filter(m=>m[2].includes('Rival promise')).map(m=>m[1]);
  assert.deepEqual(marked(),['teppo','belt','push']);
  assert.match(s.act('plan'),/Drills 1\/2 · Win without pushing and thrusting/);
  p.work.push('push');assert.deepEqual(marked(),[]);
  p.work=[];p.route=0;assert.deepEqual(marked(),['degeiko']);
  p.work.push('degeiko');assert.deepEqual(marked(),[]);
});
