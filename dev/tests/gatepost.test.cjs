// node --test dev/tests/gatepost.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const src = file => require('node:fs').readFileSync(require('node:path').join(__dirname,'..',file),'utf8');
function season() {
  const localMath=Object.create(Math);
  const make = new Function('module','Math',src('sim.js')+src('career.js')+`
    const TRAITS=['a'],STYLE={},SCOUT={},cap=x=>x,shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
    return mkCareer;`)(undefined,localMath);
  let save={pref:'r'}, html='';
  const api={save:()=>save,show:h=>html=h,store(){},sfx(){},title(){},bout(){}};
  let game=make(api);
  const act=a=>{game.act(a);return html};
  for(const a of ['open','prolskip','pick','sb0','nm0'])act(a);
  save.career.q=null;
  act('schoolskip');
  assert.equal(save.career.paper,undefined);
  function resume(){
    save=JSON.parse(JSON.stringify(save));
    game=make(api);
    act('open');
  }
  function week(m,a) {
    act('plan'); act('m:'+m);
    localMath.random=()=>.9; // isolated forecast without an injury or weekly event
    act('a:'+a);
    if(save.career.pend)game.result(false,'',false);
    delete localMath.random;
    return html;
  }
  function wrap(){
    const c=save.career;
    c.q=null; c.wk=5;
    act('enter');
    const t=c.t;
    Object.assign(t,{i:t.n,w:Math.floor(t.n/2),l:Math.ceil(t.n/2),opp:null});
    act('tour');
    assert.equal(c.t,null);
    c.q=null;
    act('hub');
  }
  return {act,resume,week,wrap,get c(){return save.career}};
}
test('old saves, deadlines and planner estimates',()=>{
  const s=season();
  s.c.wk=5;
  s.act('paper:pick:0:0');
  s.wrap();
  assert.equal(s.c.paper,undefined);
  assert.match(s.act('paper'),/A stamp from home/);
  s.act('paper:pick:0:0');
  s.week('belt','rest');
  assert.equal(s.c.paper.request.met,false);
  s.wrap(); s.resume();
  assert.match(s.act('paper:read:0'),/Fumi wrote this issue/);
  s.c.fat=48; s.c.home.apt=true;
  s.act('paper:pick:1:1');
  const report=s.act('m:push');
  assert.match(report,/c:a:rest"><span class="forecast">Fatigue 31<\/span>Rest.+The Gatepost/);
  s.week('push','rest');
  assert.equal(s.c.fat,31);
  assert.equal(s.c.paper.request.met,true);
  s.wrap(); s.act('paper:pick:2:0'); s.wrap();
  assert.match(s.act('paper'),/sold the press/);
  const before=s.c.coins; s.wrap();
  assert.equal(s.c.coins,before);
});
for(let path=0;path<8;path++)test('Gatepost choices '+path.toString(2).padStart(3,'0'),()=>{
  const s=season();
  for(let i=0;i<3;i++) {
    const pick=(path>>i)&1;
    s.act('paper:pick:'+i+':'+pick);
    s.act('paper:pick:'+i+':'+(1-pick));
    s.resume();
    assert.deepEqual(s.c.paper.request,{pick,met:false});
    const m=[['feet','belt'],['spar','light'],['push','belt']][i][pick];
    assert.ok(s.act('plan').split('c:m:'+m+'"')[1].split('</button>')[0].includes('The Gatepost'));
    assert.match(s.week(m,'chores'),/evening train/);
    s.resume();
    assert.ok(s.c.paper.request.met);
    const stat=pick?'tec':'bal', initial=s.c.s[stat], respect=s.c.arc.resp, cash=s.c.coins;
    s.c.fat=55;
    s.wrap();
    if(!i)assert.equal(s.c.s[stat],initial+1);
    if(i===1&&pick)assert.equal(s.c.fat,27);
    if(i===1&&!pick)assert.equal(s.c.arc.resp,respect+1);
    if(i===2)assert.equal(s.c.coins,cash+(pick?0:2));
    s.resume();
    assert.equal(s.c.paper.issues.length,i+1);
    assert.equal(s.c.paper.request,undefined);
    const clip=s.act('paper:read:'+i);
    assert.ok(clip.includes('No. '+(i+1)));
    assert.ok(clip.includes(s.c.hist[i].w+'–'+s.c.hist[i].l));
  }
  assert.match(s.act('tab:record'),/Bound in blue/);
  assert.match(s.act('paper'),/every column/);
  s.act('paper:pick:3:0');
  assert.equal(s.c.paper.request,undefined);
  const discount=path&4?3:0;
  for(const [m,f] of [['feet',12],['belt',13]]) {
    const card=s.act('plan').split('c:m:'+m+'"')[1].split('</button>')[0];
    assert.ok(card.includes('Fatigue +'+(f-discount)));
    s.c.fat=20;
    s.week(m,'chores');
    assert.equal(s.c.fat,20+f-discount+5-6);
  }
  const cash=s.c.coins;
  s.wrap();
  assert.equal(s.c.coins,cash+(discount?0:2));
  assert.equal(s.c.paper.issues.length,3);
});
