// node --test dev/tests/morning.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const source = name => require('node:fs').readFileSync(require('node:path').join(__dirname,'..',name),'utf8');
const ui = source('ui.js');
const localMath=Object.create(Math);
const api = new Function('module','assert','Math',source('sim.js') + source('career.js') + `
  const TRAITS=['a'], STYLE={}, SCOUT={}, cap=x=>x, shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
  function play({p,f,o}, i, active, pullDown=false) {
    const g=newGame(p,f), P=g.a, E=g.b, kt=x=>x, kbd=true,padOn=false,sfx={ki(){}},skipBtn={};
    let sk,phase,banner,acc,stall,guide,pend;
    ${ui.slice(ui.indexOf('function morningStart('),ui.indexOf('function trialTick('))}
    morningStart(o.morning,Array(i).fill(false),o.tier);
    const t=g.trial;
    for (let frame=0;frame<480&&!t.outcome;frame++) {
      morningTick(t,1/60);
      if (active) {
        if(t.kind==='teppo' && (i===2 ? E.wind && E.wind.t>.12 : frame===24||frame===49)) cmd(g,P,E,{t:'thrust'});
        if(t.kind==='belt') {
          if(frame===25) P.hl.want=P.hr.want=true;
          if(frame===75) cmd(g,P,E,pullDown?{t:'hand',k:'r',dir:'down'}:{t:'tug',k:'r'});
          if(pullDown&&frame>75) P.hl.want=P.hr.want=true;
          if(frame===(pullDown?147:96)) cmd(g,P,E,{t:'thrust'});
        }
        if(t.kind==='feet' && P.plantReady) P.sx=1;
        if(t.kind==='push') {
          if(frame===23) cmd(g,P,E,{t:'thrust'});
          if(frame>34) P.pushing=true;
          if(frame>45 && i) P.sx=i===1?1:.5;
        }
      }
      step(g,1/120); step(g,1/120);
      scoreMorning(t); g.ev.length=0;
    }
    assert.equal(t.scores[i],active && !pullDown,t.kind+' #'+(i+1)+' '+t.outcome+' '+t.tip+' at '+g.t);
  }
  return {play,mkCareer};
`)(undefined,assert,localMath);

function begin(m) {
  let save={pref:'r'}, bout;
  const adapters={save:()=>save, show(){}, store(){}, sfx(){}, title(){}, bout:(p,f,o)=>bout={p,f,o}};
  const career=api.mkCareer(adapters);
  for (const action of ['open','prolskip','pick','sb0','nm0']) career.act(action);
  save.career.q=null; career.act('schoolskip');
  career.act('m:'+m); career.act('train:play'); career.act('a:rest');
  assert.equal(bout.o.morning,m);
  return {save,career,bout,adapters};
}
for (const m of ['teppo','belt','feet','push']) test(m+' requires real input in all three rounds',()=>{
  const {bout}=begin(m);
  for (const mass of [82,155,200]) {
    bout.p.mass=mass; bout.f.mass=mass+(m==='push'?12:0);
    if (mass===200) Object.assign(bout.p,{st:.65,stMax:.65,str:.68});
    for (const tier of [0,1,2,3]) {
      bout.o.tier=tier;
      for (let i=0;i<3;i++) for (const active of [false,true]) api.play(bout,i,active);
    }
  }
});
test('pulling down and bumping cannot substitute for a tug in the belt drill',()=>{
  api.play(begin('belt').bout,2,true,true);
});
test('morning bonus is bounded, single use and independent of notebook and fatigue',t=>{
  const {save,career,adapters}=begin('belt'), c=save.career;
  const clone=JSON.parse(JSON.stringify(save)), quick=api.mkCareer({...adapters,save:()=>clone});
  const before=c.s.tec, week=c.wk, book=JSON.stringify(c.notebook);
  quick.act('open');
  assert.equal(clone.career.pend,null);
  assert.equal(clone.career.wk,week);
  // Keep random injuries and unrelated weekly events out of this comparison.
  localMath.random=()=>.91;
  t.after(()=>{delete localMath.random;});
  quick.act('m:belt'); quick.act('train:play'); quick.act('train:quick'); quick.act('a:rest');
  career.result(false,null,[true,true,false,true]);
  assert.equal(c.morningBest.belt,2);
  assert.ok(Math.abs((c.s.tec-before)/(clone.career.s.tec-before)-1.2)<1e-6);
  assert.equal(c.fat,clone.career.fat);
  assert.equal(JSON.stringify(c.notebook),book);
  const after=c.s.tec;
  career.result(false,null,[true,true,true]);
  assert.equal(c.wk,week+1);
  assert.equal(c.s.tec,after);
});
