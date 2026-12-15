// Run node --test dev/tests/bout-plan.test.cjs
const test=require('node:test'),assert=require('node:assert/strict');
const read=n=>require('node:fs').readFileSync(require('node:path').join(__dirname,'..',n),'utf8');
const mk=new Function('module',read('sim.js')+read('career.js')
  .replace('function autoBout(e) {','function autoBout(e) {return {win:true,kim:"oshidashi"};')+
  read('ui.js')+'\nreturn mkCareer;')(undefined);
function setup(){
  let save={pref:'r'},html='',bout;
  const api={save:()=>save,store(){},sfx(){},show:s=>html=s,bout:(p,f,o)=>bout={p,f,o}};
  let game=mk(api);
  function act(a){game.act(a);return html}
  for(const a of ['open','prolskip','pick','sb0','nm0'])act(a);
  save.career.q=null;act('schoolskip');
  save.career.rank={d:6,n:12};save.career.wk=5;act('enter');
  function card(){
    act('tour');
    for(let i=0;i<60;i++){
      const next=['story','ch0','ev0'].find(x=>html.includes('data-a="c:'+x+'"'));
      if(!next)break;
      act(next);
    }
    assert.match(html,/data-a="c:corner"/);
  }
  card();
  return {act,card,get c(){return save.career},get b(){return bout},get view(){return html},
    result:(win,evidence,kim='oshidashi')=>game.result(win,kim,false,evidence),
    reload(){save=JSON.parse(JSON.stringify(save));game=mk(api);return act('open')}};
}
test('strategy survives a reload, rehearsal cannot touch the official draw, prizes or learning',()=>{
  const s=setup(), {act}=s;
  const before=JSON.stringify(s.c.t.opp), fat=s.c.fat, xp=s.c.xp, coins=s.c.coins;
  act('corner');act('stance:belt');
  const balanced=act('stance:off');assert.match(balanced,/Keep your usual/);
  act('rehearse');const regular=s.b.p;
  s.result(false,[],null);
  act('stance:belt');act('rehearse');
  assert.equal(s.b.o.spar,true);assert.equal(s.b.o.kensho,0);
  assert.notEqual(s.b.f,s.c.t.opp);assert.equal(s.b.f.mass,s.c.t.opp.mass);
  assert.equal(s.b.p.bal,regular.bal*.97);assert.equal(s.b.p.tek,regular.tek*1.05);
  s.result(true,['anchor','inside','double']);
  assert.equal(s.c.cornerBook,undefined);
  assert.deepEqual([s.c.t.i,s.c.fat,s.c.xp,s.c.coins],[0,fat,xp,coins]);
  act('rehearse');assert.match(s.reload(),/Bout plan · Inside line/);
  assert.equal(JSON.stringify(s.c.t.opp),before);
  assert.equal(s.c.pend,null);
  act('fight');assert.equal(s.b.o.spar,undefined);
  assert.deepEqual(s.b.p.tek,regular.tek*1.05);
  assert.match(s.reload(),/Bout plan · Inside line/);
  act('fight');s.result(true,['anchor']);
  assert.equal(s.c.cornerBook.belt.wins,1);
  s.card();act('fight');assert.equal(s.b.o.focus,null);
  s.result(false,[]);assert.equal(s.c.cornerBook.belt.bouts,1);
});
test('post-rehearsal coaching identifies the official opponent’s setup, including in balanced mode',()=>{
  const s=setup();
  s.c.t.opp.sig='lift';
  s.act('rehearse');
  assert.equal(s.b.f.sig,'lift');
  s.result(false,[]);
  assert.match(s.view,/Watch for the lift/);
  assert.match(s.view,/both grips, step sideways/);
  assert.match(s.view,/Rehearse again/);
  assert.equal(s.c.t.i,0);
});
test('only a goal met in a winning official bout awards a stamp and each milestone pays once',()=>{
  const s=setup();s.c.lvl=99;s.c.xp=0;
  for(let i=0;i<12;i++){
    if(i)s.card();
    s.act('stance:drive');s.act('fight');
    assert.equal(s.b.o.focus.keys[0],'rhythm');
    s.result(i!==0,i===1?[]:['rhythm','rhythm']);
  }
  assert.deepEqual(s.c.cornerBook.drive,{bouts:12,done:11,wins:10,last:{win:true,done:true}});
  // One loss, eleven regular wins, and all three one-time awards.
  assert.equal(s.c.xp,8+11*20+8+15+25);
  s.result(true,['rhythm']);assert.equal(s.c.cornerBook.drive.wins,10);
});
test('automatic resolution, forfeits and unconfirmed actions earn no plan awards',()=>{
  const s=setup();
  s.act('stance:read');s.act('auto');
  assert.equal(s.c.cornerBook,undefined);
  s.card();s.act('stance:read');s.act('fight');s.result(false,[],null);
  assert.equal(s.c.cornerBook,undefined);
  s.card();s.act('stance:drive');s.act('fight');s.act('stance:read');
  s.result(true,['punish']);
  assert.equal(s.c.cornerBook.drive.done,0);
  assert.equal(s.c.cornerBook.read,undefined);
});
test('playoff plans remain separate from the scheduled draw on reload and in rehearsal',()=>{
  const s=setup();s.act('stance:drive');
  const t=s.c.t;Object.assign(t,{po:t.opp,i:15,w:12,l:3,opp:null});
  assert.match(s.act('tour'),/Bout plan · Balanced/);
  s.act('stance:read');s.act('rehearse');s.result(true,['recover']);
  assert.equal(t.i,15);assert.equal(s.c.cornerBook,undefined);
  s.act('pfight');assert.equal(s.b.o.focus.name,'Second beat');
  s.reload();s.act('pfight');s.result(true,['recover']);
  assert.equal(s.c.cornerBook.read.wins,1);
});
