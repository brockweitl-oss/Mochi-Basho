// node --test dev/tests/rival-saga.test.cjs
const test=require('node:test');
const assert=require('node:assert/strict');
const src=f=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',f),'utf8');
const load=new Function('module','Math',src('sim.js')+src('career.js')
  .replace('return { body: () =>','return { rivalCfg, body: () =>')+`
  const TRAITS=['a'], STYLE={}, SCOUT={}, cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return {mkCareer,Sim};`);

// Start with a pre-saga save. Use real cards, choice queues, reloads and settlement.
function setup(){
  let seed=411, save={pref:'r'}, html='', foe;
  const random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const {mkCareer,Sim}=load(undefined,Object.assign(Object.create(Math),{random}));
  Sim.setRnd(random);
  const api={save:()=>save,store(){},show:h=>html=h,sfx(){},bout:(p,f)=>foe=f};
  let game=mkCareer(api);
  const act=a=>game.act(a), c=()=>save.career, rival=()=>c().rival;
  for(const a of ['open','prolskip','pick','sb1','nm0'])act(a);
  c().q=null; act('schoolskip');
  c().rank={d:2,n:50};
  rival().pact={stage:'done',choice:0,kept:true,route:0,work:['degeiko']};
  function reload(){
    save=JSON.parse(JSON.stringify(save));game=mkCareer(api);act('open');
  }
  function card(){
    c().wk=5;act('enter');
    Object.assign(c().t,{i:6,n:7,w:3,l:3,rivalAt:6,opp:null});
    act('tour');assert.ok(c().t.opp.rival);
  }
  function fight(win,kim){
    act('fight');game.result(win,kim);
  }
  function playoff(win,kim){
    Object.assign(c().t,{w:7,l:0,i:7,opp:null,po:game.rivalCfg()});
    act('pfight');game.result(win,kim);
  }
  function skip(id){
    for(let n=0;n<80;n++){
      if(c().q?.[0]?.ch==='rivalSaga' && html.includes('data-a="c:ch0"')){
        assert.equal(c().q[0].id,id);return;
      }
      const next=['story','ch0','ev0'].find(a=>html.includes('data-a="c:'+a+'"'));
      if(!next)break;
      act(next);
    }
    if(id)assert.fail('Missing '+id+' chapter');
  }
  function choose(id,i){
    skip(id);reload();
    assert.equal(c().q[0].id,id);
    const resp=c().arc.resp;
    act('ch'+i);
    const change=c().arc.resp-resp;
    skip();reload();
    assert.equal(rival().saga.find(x=>x.id===id).choice,i);
    return change;
  }
  function losses(){
    c().rv=[1,2];
    rival().log=[2,1].map(streak=>({y:1,b:0,win:false,kim:'oshidashi',tag:'thrust',streak}));
  }
  return {act,c,rival,card,fight,playoff,reload,skip,choose,losses,
    get game(){return game;},get html(){return html;},get foe(){return foe;}};
}

for(const i of [0,1]){
  test('Three stones '+i+' lasts through practice, a default and an interrupted bout',()=>{
    const s=setup(),{act,c,card,rival}=s;
    s.losses();c().rvStudy='thrust';
    card();s.fight(false,'oshidashi');act('tour');
    assert.equal(s.choose('stones',i),i?-1:1);
    act('m:degeiko');act('a:rest');
    assert.equal(s.foe.study,'thrust');
    s.game.result(true,'yorikiri');s.skip();
    card();assert.equal(c().t.opp.study,i?null:'grab');
    c().inj={part:'knee',weeks:2};act('sit');
    assert.equal(rival().saga[0].result,undefined);
    act('tour');s.skip();card();act('fight');s.reload();
    assert.match(s.html,/Three stones/);
    assert.equal(c().t.opp.study,i?null:'grab');
    s.fight(false,'oshidashi');
    assert.equal(rival().saga[0].result.win,false);
    assert.equal(s.game.rivalCfg().study,'thrust');
    assert.equal(rival().saga.length,1);
    act('tour');s.skip();
  });

  test('The missing frame '+i+' pays once for the specified finish and survives log turnover',()=>{
    const s=setup(),{act,c,card,rival}=s;
    c().rvStudy='thrust';card();s.fight(true,'yorikiri');act('tour');
    assert.equal(s.choose('film',i),0);
    card();assert.equal(c().t.opp.study,i?'grab':'thrust');
    const coins=c().coins,fans=c().fans||0;
    s.fight(true,'yoritaoshi');
    assert.equal(c().coins-coins,i?4:0);
    assert.equal(c().fans-fans,i?4:9);
    assert.equal(rival().saga[0].result.paid,true);
    assert.equal(c().rvStudy,'grab');
    for(let n=0;n<6;n++){
      c().t.opp=s.game.rivalCfg();s.fight(true,'oshidashi');
    }
    assert.equal(c().coins-coins,i?4:0);
    assert.equal(c().fans-fans,(i?4:9)+24);
    assert.equal(rival().saga.length,1);
    assert.ok(rival().log.every(h=>h.kim==='oshidashi'));
    act('tour');s.skip();s.reload();act('rivals');
    assert.match(s.html,/The missing frame/);
    assert.match(s.html,/yorikiri against his study/);
    assert.match(s.html,/You won the rematch by yoritaoshi/);
    assert.match(s.html,/Promise kept/);
  });

  test('Playoff '+i+' takes priority without losing a simultaneous counter breakthrough',()=>{
    const s=setup(),{act,c,card,rival}=s;
    c().rvStudy='thrust';card();s.playoff(true,'yorikiri');
    assert.equal(s.choose('cup',i),i?0:1);
    card();assert.equal(c().t.opp.study,i?'grab':null);
    const coins=c().coins,fans=c().fans||0;
    s.fight(true,'oshidashi');
    assert.equal(c().coins-coins,i?3:0);
    assert.equal(c().fans-fans,i?12:4);
    act('tour');s.choose('film',1);
    assert.equal(rival().saga.length,2);
    card();assert.equal(c().t.opp.study,'grab');
    s.playoff(false,'yorikiri');
    s.skip();s.reload();act('rivals');
    assert.match(s.html,/He won the playoff by yorikiri. Challenge missed/);
    assert.equal(rival().saga.length,2);
  });
}

test('A saved card determines what the rival actually studied, and the wrong finish earns nothing',()=>{
  const s=setup(),{act,c,card,rival}=s;
  card();c().rvStudy='thrust';s.fight(true,'yorikiri');
  assert.equal(rival().saga,undefined);
  act('tour');s.skip();card();s.fight(true,'yorikiri');act('tour');
  s.choose('film',0);card();
  const fans=c().fans;
  s.fight(true,'oshidashi');
  assert.equal(c().fans-fans,4);
  assert.equal(rival().saga[0].result.paid,false);
});

test('A lost playoff opens the train chapter and a real auto bout settles it',()=>{
  const s=setup();
  s.card();s.playoff(false,'oshidashi');s.choose('cup',1);
  s.card();assert.equal(s.c().t.opp.study,'thrust');
  s.act('autoall');
  const page=s.rival().saga[0];
  assert.equal(page.win,false);
  assert.equal(page.result.paid,page.result.win);
  assert.equal(page.result.win,s.rival().log[0].win);
});
