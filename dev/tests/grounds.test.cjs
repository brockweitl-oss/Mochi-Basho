// Local story routes, medals and adaptive opening regressions.
const test=require('node:test');
const assert=require('node:assert/strict');
const source=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const rng=Object.create(Math);
const {make,Sim}=new Function('module','Math',source('sim.js')+source('career.js').replace(
  'return { body: () =>','return { pcfg, visits, episode, body: () =>')+`
  const TRAITS=['a'],STYLE={},SCOUT={},cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return {make:mkCareer,Sim};`)(undefined,rng);
function start(){
  let save={pref:'r'},html='',options;
  const api={save:()=>save,store(){},sfx(){},show:h=>html=h,bout:(p,f,o)=>options=o};
  let game=make(api);
  const act=a=>{game.act(a);return html};
  for(const a of ['open','prolskip','pick','sb0','nm0'])act(a);
  save.career.q=null;act('schoolskip');
  function reload(){save=JSON.parse(JSON.stringify(save));game=make(api);act('open')}
  return {act,reload,get game(){return game},get c(){return save.career},get options(){return options}};
}
test('each stable story follows both decisions, limits visits and survives reloading',()=>{
  for(let flags=0;flags<8;flags++){
    const s=start(), act=s.act;
    assert.match(act('grounds'),/grounds-map/);
    assert.equal(s.c.yard,undefined);
    s.c.coins=100;
    for(let n=0;n<3;n++){
      for(let i=0;i<9;i++){
        const arc=s.game.visits[i], room=arc[2][n], choice=(flags>>n)&1;
        s.c.wk=i%4+1;
        if(i%4===0)s.c.hist.push({d:1,b:1,y:1,w:3,l:4,yu:0});
        assert.ok(act('room:'+room).includes('c:visit:'+i+'"'));
        const page=act('visit:'+i);
        assert.ok(page.includes(arc[3+n][n?(flags>>(n-1))&1:0]));
        const button=page.match(/c:talk:[0-9:]+/g)[choice].slice(2);
        const result=act(button);
        if(n===2)assert.ok(result.includes(arc[6][choice]));
        const after=JSON.stringify(s.c);
        act(button);assert.equal(JSON.stringify(s.c),after);
        s.reload();assert.equal(s.c.yard.stories[i].picks.length,n+1);
        assert.ok(!act('grounds').includes('stop live'));
      }
    }
    assert.ok(act('grounds').includes('Journal · 9/9'));
    assert.ok(!/undefined|NaN/.test(act('journal')));
  }
});
test('no spend when short on coins, no story during a tournament, no stale buttons',()=>{
  const s=start();s.c.coins=0;
  const a=s.act('visit:2').match(/c:talk:[0-9:]+/g).map(x=>x.slice(2));
  s.act(a[1]);assert.equal(s.c.yard,undefined);
  s.c.wk++;s.act(a[0]);assert.equal(s.c.yard,undefined);
  s.c.wk=5;
  assert.ok(!s.act('visit:0').includes('c:talk:'));
});
test('all four medals require a perfect set, one-time XP, two slots, legacy look and ranked isolation',t=>{
  const s=start();s.c.wk=1;
  rng.random=()=>.91;t.after(()=>delete rng.random);
  function play(tier,score){
    s.c.q=null;s.c.wk=1;
    s.act('m:belt');s.act('train:play');s.act('tier:'+tier);s.act('a:rest');
    s.game.result(false,null,new Array(score).fill(true));
    return s.options.tier;
  }
  assert.equal(play(3,2),0);
  for(let i=0;i<4;i++){
    assert.equal(play(i,3),i);
    assert.equal(s.c.medals.belt.level,i+1);
    s.reload();
  }
  s.c.xp=0;play(3,3);assert.equal(s.c.xp,8);
  s.c.morningBest={feet:3,push:3};
  s.c.q=null;
  const pre=s.game.pcfg();
  for(const k of ['belt','feet','push','teppo'])s.act('habit:'+k);
  s.reload();const after=s.game.pcfg();
  assert.deepEqual(s.c.styleCard,['belt','feet']);
  assert.ok(after.bal>pre.bal&&after.tek>pre.tek);
  assert.equal(pre.reg,after.reg);
  assert.equal(pre.mass,after.mass);
  assert.equal(Sim.mkW({arche:'human',mass:135},1).compB,undefined);
});
test('study changes the opening without sampling player input or consuming extra random draws',()=>{
  for(const [study,action] of [['throw','thrust'],['grab','thrust'],['trip','slap'],['thrust','grab'],['pull','grab'],[null,'grab']]){
    const g=Sim.newGame({mass:140,str:1,arche:'human'},{mass:140,str:1,arche:'belt',skill:.9,study});
    let calls=0;Sim.setRnd(()=>{calls++;return .15});
    Sim.aiLaunch(g,g.b);
    assert.equal(g.b.tHand,action);
    assert.equal(calls,3);
  }
});

test('market fans are saved and abandoned practice leaves the map and medals available',()=>{
  const s=start();
  const answers=s.act('visit:7').match(/c:talk:[0-9:]+/g);
  s.act(answers[1].slice(2));s.reload();
  assert.equal(s.c.fans,3);
  const week=s.c.wk;
  s.act('m:spar');s.act('a:rest');
  assert.equal(s.c.pend.type,'spar');
  s.reload();
  assert.equal(s.c.wk,week);assert.equal(s.c.pend,null);
  assert.match(s.act('grounds'),/grounds-map/);
  assert.match(s.act('style'),/class="habits"/);
});
