// Run with node --test dev/tests/rival.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const src=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
// Fix only auto results. Exercise real save/choice, training, result and wrap paths.
const make=new Function('module',src('sim.js')+src('career.js')
  .replace('function autoBout(e) {','function autoBout(e) { if(api.auto)return api.auto;')
  .replace('return { body: () =>','return { rivalCfg, foeFrom, juniorRead, rivalOrigin, rivalStatus, body: () =>')+`
  const TRAITS=['a'], STYLE={}, SCOUT={}, cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return mkCareer;`)(undefined);

function setup(){
  let save={pref:'r'},html='';
  const api={save:()=>save,store(){},show:h=>html=h,sfx(){},bout(){},auto:{win:true,kim:'oshidashi'}};
  let game=make(api);
  const act=a=>game.act(a), c=()=>save.career;
  for(const a of ['open','prolskip','pick','sb1','nm0'])act(a);
  c().q=null; act('schoolskip'); c().rank={d:2,n:50};
  function reload(){save=JSON.parse(JSON.stringify(save));game=make(api);act('open');}
  function begin(){
    c().wk=5; act('enter');
    Object.assign(c().t,{i:6,n:7,w:3,l:3,opp:game.rivalCfg()});
  }
  function skip(ch){
    for(let n=0;n<70;n++){
      if(html.includes('data-a="c:ch0"') && c().q?.[0]?.ch===ch)return;
      const next=['story','ch0','ev0'].find(a=>html.includes('data-a="c:'+a+'"'));
      if(!next)break;
      act(next);
    }
    if(ch)assert.fail('Missing choice '+ch+' · '+html.slice(0,150));
  }
  function result(win,kim){game.result(win,kim);}
  return {c,act,reload,begin,skip,result,api,get game(){return game;},get html(){return html;}};
}
function promise(s,route){
  const {c,act,begin,skip,reload}=s;
  for(let i=0;i<2;i++){
    begin();act(i?'autoall':'auto');
    assert.equal(c().t.gr,1);
    act('tour');skip(i?'rivalPage':null);
  }
  reload();assert.equal(c().q[0].ch,'rivalPage');
  act('ch'+route);skip();reload();
  assert.equal(c().rvStudy,'thrust');
  assert.equal(c().rival.pact.stage,'train');
}
for(const route of [0,1])for(const kept of [true,false]){
  test('Rematch route '+route+', kept '+kept+' survives saves, official rematch and epilogue',()=>{
    const s=setup(),{act,begin,c,result,reload,skip}=s;
    promise(s,route);
    const morning=k=>{act('m:'+k);act('a:rest');if(k==='degeiko')result(false,'yorikiri');skip();};
    if(route){
      morning('feet');morning('feet');assert.deepEqual(c().rival.pact.work,['feet']);
      morning('push');
    }else if(kept)morning('degeiko');
    assert.deepEqual(c().rv,[2,0]);
    act('rivals');assert.match(s.html,/Recent official meetings/);assert.match(s.html,/The second page/);
    reload();begin();
    const coins=c().coins, resp=c().arc.resp;
    act('fight');result(!!route,kept?'yorikiri':'oshidashi');
    assert.equal(c().rival.pact.kept,kept);
    assert.equal(c().arc.resp-resp,kept?(route?0:2):-1);
    assert.equal(c().coins-coins,route&&kept?6:0);
    act('tour');skip('rivalInk');reload();
    const cash=c().coins;
    act('ch'+route);skip();reload();
    assert.equal(c().rival.pact.stage,'done');
    assert.equal(c().rival.pact.choice,route);
    if(!route)assert.equal(c().rivalBoost,.025);
    else assert.equal(c().coins,cash+8);
  });
}
test('Sitting out cannot settle a rematch promise or add evidence',()=>{
  const s=setup();promise(s,1);s.begin();
  s.c().inj={part:'knee',weeks:2};s.act('sit');
  assert.equal(s.c().rival.pact.stage,'train');assert.equal(s.c().rival.log.length,2);
});
for(const auto of [true,false])test('Playoff and prior meeting share a ledger · auto '+auto,()=>{
  const s=setup(),{c,act}=s;
  s.begin();act('fight');s.result(true,'yorikiri');
  c().t.po=s.game.rivalCfg();
  if(auto){s.api.auto.kim='yoritaoshi';act('pauto');}
  else {act('pfight');s.result(true,'yoritaoshi');}
  assert.deepEqual(c().rv,[2,0]);assert.equal(c().rvStudy,'grab');
  assert.equal(c().rival.log[0].playoff,true);
  assert.equal(c().rival.log[0].kim,'yoritaoshi');
  assert.equal(c().rival.log[1].playoff,false);
  assert.ok(c().q.some(e=>e.ch==='rivalPage'));
});
test('Old study survives one new finish, changes with two and expires after six losses',()=>{
  const s=setup(),{c,act}=s;
  s.begin();c().rvStudy='grab';c().rvHow={grab:18};
  function bout(win,kim){c().t.opp=s.game.rivalCfg();act('fight');s.result(win,kim);}
  bout(true,'uwatenage');assert.equal(c().rvStudy,'grab');
  bout(true,'sukuinage');assert.equal(c().rvStudy,'throw');
  bout(true,'oshidashi');bout(true,'oshitaoshi');assert.equal(c().rvStudy,'thrust');
  for(let i=0;i<6;i++)bout(false,'sotogake');
  assert.equal(c().rvStudy,null);assert.equal(c().rival.log.length,6);
});
test('Each world opponent remembers his own losses and cools after a win',()=>{
  const s=setup(),{c,act}=s;s.begin();c().junior={role:1};
  const [a,b]=c().world;
  function bout(win,kim){c().t.opp=s.game.foeFrom(a);act('fight');s.result(win,kim);}
  bout(true,'hatakikomi');bout(true,'yorikiri');bout(true,'hikiotoshi');
  const f=s.game.foeFrom(a);
  assert.equal(f.study,'pull');assert.equal(s.game.foeFrom(b).study,null);
  assert.match(s.game.juniorRead(f),/changed his opening/);
  bout(false,'oshidashi');assert.equal(s.game.foeFrom(a).study,null);
  assert.deepEqual(c().rv,[0,0]);
});
test('Clinic callback follows the actual visit even when respect has reversed',()=>{
  for(const visit of [true,false]){
    const s=setup(),{act,c}=s;
    c().q=[{ch:'visit',o:['go','stay']}];act(visit?'ch0':'ch1');
    c().arc.resp=visit?-8:8;c().rival.out=1;c().q=null;
    s.begin();Object.assign(c().t,{opp:null,i:7,w:4});act('tour');
    assert.match(JSON.stringify(c().q),visit?/mandarins were sour/:/did not come/);
  }
});
test('Origins follow the skipped final, a win, a loss and a second generation',()=>{
  const s=setup(),line=()=>s.game.rivalOrigin();
  assert.match(line(),/rain/);s.c().fl.pro=1;assert.match(line(),/fluke/);
  s.c().fl.pro=0;assert.match(line(),/Three finals/);
  s.c().rival.heir='Old rival';assert.match(line(),/masters/);
});

test('a lifting slam is a valid answer to a promise to avoid thrusts',()=>{
  const s=setup();promise(s,1);
  for(const m of ['belt','feet']){s.act('m:'+m);s.act('a:rest');s.skip();}
  s.begin();s.act('fight');s.result(true,'tsuriotoshi');
  assert.equal(s.c().rival.pact.kept,true);
  assert.equal(s.c().rival.log[0].tag,'grab');
});
