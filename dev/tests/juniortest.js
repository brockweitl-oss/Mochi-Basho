// Run with node dev/tests/juniortest.js. Exercise queued story choices and save reloads.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const src = file => fs.readFileSync(path.join(__dirname, '..', file),'utf8');
const make = new Function('module',src('sim.js') + src('career.js') + `
  const TRAITS=['a'],STYLE={pusher:'p',belt:'b',tech:'t',giant:'g'},SCOUT={};
  const cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  return mkCareer;`)(undefined);

for(const method of [0,1])for(const role of [0,1])for(const legacy of [0,1]){
  let save={pref:'r'},html='';
  const api={save:()=>save,store(){},sfx(){},show:h=>html=h};
  let game=make(api);
  const act=a=>game.act(a), has=k=>html.includes('data-a="c:'+k+'"');
  function resume(){
    save=JSON.parse(JSON.stringify(save));
    game=make(api);
    act('open');
  }
  function read(){
    for(let n=0;n<70;n++){
      if(save.career.q?.[0]?.ch==='junior' && has('ch0')) return;
      if(has('plan')||has('fight')||has('enter')||has('schoolskip'))return;
      const next=['story','ch0','ev0','hub'].find(has);
      if(!next)return;
      act(next);
    }
    assert.fail('Story loop');
  }
  for(const a of ['open','prolskip','pick','sb1','nm0'])act(a);
  read();act('schoolskip');
  const active=method===0;
  save.career.rank={d:3,n:70};
  if(!active)save.career.fl.rjun=1; // old save already saw the unnamed recruit
  for(const [page,answer] of [method,role,legacy].entries()){
    save.career.wk=5;
    act('enter'); read();
    assert.ok(has('fight'));
    assert.equal(html.includes('Kohaku’s pencil'),page===2&&role===1);
    const t=save.career.t;
    Object.assign(t,{i:t.n,w:4,l:t.n-4,opp:null});
    act('tour');read();
    resume();
    assert.equal(save.career.q[0].ch,'junior');
    assert.equal(save.career.q[0].page,page);
    assert.match(html,/Kohaku/);
    if(!page)assert.equal(html.includes('worn it down'),!active);
    const coins=save.career.coins;
    act('ch'+answer);
    if(page===2)assert.equal(save.career.coins,coins+(active?5:0));
    read();resume();read();
    act('tab:people');
    assert.ok(has('junior'));act('junior');assert.match(html,/The red pencil/);
    act('tab:people');
    if(active&&page<2){
      const c=save.career,sta=c.s.sta,bal=c.s.bal;
      act('plan');act('m:light');
      assert.ok(has('a:mentor'));act('a:mentor');
      assert.equal(c.junior.visits,page+1);
      assert.ok(c.s.bal>bal);
      assert.equal(c.s.sta>sta,page===1&&role===0);
      read();
    }
  }
  const c=save.career;
  assert.equal(c.junior.legacy,legacy);
  c.rank={d:6,n:-3};c.home.share=1;c.shrine={stage:'done',legacy:1};
  act('retire2');
  assert.equal(save.dojo.legacy,1);
  assert.equal(save.dojo.junior.legacy,legacy);
  assert.match(html,/Kohaku/);
  act('pros');
  assert.equal(save.dojo.pros.length,legacy?4:3);
  const i=save.dojo.pros.length-1, b=save.dojo.pros[i].b;
  const expected=20+Math.round(c.s.bal*.08)+(b===1?7:0)+(legacy?0:3);
  act('pr'+i);
  assert.equal(save.career.s.bal,expected);
  assert.equal(save.career.junior,undefined);
}
console.log('Kohaku passed 8 paths including old saves, mentoring, scouting and inheritance.');
