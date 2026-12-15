// Run with node --test dev/tests/auto-career.test.cjs
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const source = name => fs.readFileSync(path.join(__dirname, '..', name), 'utf8');

// Exercise the same private simulation and career functions as the built game.
function load() {
  const api = new Function('module', source('sim.js') + source('career.js') + `
    const TRAITS=['a'], STYLE={}, SCOUT={}, cap=x=>x, shapeOf=()=>({belly:1,chest:1,leg:1,tall:1});
    const games = [], start = newGame;
    newGame = (a,b) => { const g = start(a,b); games.push(g); return g; };
    return { Sim, games, mkCareer, careerCommand };
  `)(undefined);
  let seed = 4201;
  api.Sim.setRnd(() => (seed = (1664525 * seed + 1013904223) >>> 0) / 4294967296);
  return api;
}

test('a grip change during a wind-up cannot unlock a new career technique',()=>{
  const {Sim:S}=load();
  for(const mode of ['knownMoves','manualMoves']) for(const lose of [true,false]) {
    const h={arche:'human',mass:140,str:1,skill:1};
    const g=S.newGame(h,h), {a,b}=g;
    a[mode]=lose?{throw:1}:{arm:1};
    a.x=-.35; b.x=.35; a.launched=b.launched=true;
    S.step(g,1/120);
    const grip=()=>Object.assign(a.hr,{g:true,want:true,pos:'in',age:1});
    if(lose)grip();
    assert.ok(S.cmd(g,a,b,{t:'hand',dir:'side',k:'r'}));
    if(lose)S.release(a,'r'); else grip();
    for(let i=0;i<55;i++)S.step(g,1/120);
    assert.ok(g.ev.some(e=>e.t==='whiff'&&e.w===a));
    assert.ok(!g.ev.some(e=>e.t==='tech'&&e.w===a));
  }
});

test('an auto bout uses the saved moves on the player alone', () => {
  const {games,mkCareer} = load();
  let save = {pref:'r'};
  const api = {save:()=>save, show(){}, store(){}, sfx(){}, title(){}};
  const career = mkCareer(api);
  for (const a of ['open','prolskip','pick','sb0','nm0']) career.act(a);
  // Resume a pre-update Kazan save with just its starting shove.
  save = JSON.parse(JSON.stringify(save));
  save.career.q=null; save.career.wk=5;
  const resumed = mkCareer(api);
  for (const a of ['schoolskip','enter','story','auto']) resumed.act(a);
  const first = games[0];
  assert.deepEqual(first.a.knownMoves, {shove:1});
  assert.equal(first.b.knownMoves, undefined);
  assert.equal(save.career.t.i, 1);
  save.career.sk = {shove:1, throw:1};
  games.length=0;
  resumed.act('tour'); resumed.act('autoall');
  assert.ok(games.length>=2);
  for (const {a,b} of games) {
    assert.deepEqual(a.knownMoves, {shove:1, throw:1});
    assert.equal(b.knownMoves, undefined);
  }
});

test('locked techniques use a basic PUSH tap, learning restores the original actions', () => {
  const {Sim,careerCommand} = load();
  const w=Sim.mkW({mass:135,arche:'belt'},1);
  const o=Sim.mkW({mass:135,arche:'giant'},-1);
  const cases = [
    ['shove',{t:'shove'}], ['pull',{t:'slap'}], ['nodowa',{t:'nodowa'}], ['swat',{t:'swat'}],
    ['shoot',{t:'shoot',k:'r'}], ['trip',{t:'trip'}], ['arm',{t:'hand',k:'r',dir:'side'}],
    ['throw',{t:'hand',k:'r',dir:'side'},1], ['bpull',{t:'hand',k:'r',dir:'down'},1],
    ['legthrow',{t:'hand',k:'r',dir:'fwd'},1], ['lift',{t:'hand',k:'r',dir:'up'},1],
    ['lift',{t:'lift'},2]
  ];
  for (const [key,move,count=0] of cases) {
    w.hr.g=count>0; w.hl.g=count===2; w.knownMoves={};
    assert.deepEqual(careerCommand(w,o,move), count===1 ? {t:'surge',k:'r'} : {t:'thrust'}, key);
    w.knownMoves[key]=1;
    assert.equal(careerCommand(w,o,move),move,key);
  }
  o.lifted=1;
  assert.equal(careerCommand(w,o,{t:'slap'}).t,'slap');
  o.lifted=0;
  const charged={t:'lift',charge:.8};
  assert.equal(careerCommand(w,o,charged).charge,0);
  w.knownMoves.heavy=1;
  assert.equal(careerCommand(w,o,charged).charge,.8);
});

test('the simulation gates the chosen attack before wind-up and leaves regular AI unrestricted', () => {
  const {Sim} = load();
  const base = {mass:135,skill:.7,str:1,arche:'belt'};
  for (const knownMoves of [{},{pull:1},undefined]) {
    const g=Sim.newGame({...base,knownMoves},base);
    Sim.step(g,0); Sim.aiLaunch(g,g.a); Sim.aiLaunch(g,g.b);
    Sim.cmd(g,g.a,g.b,{t:'slap'});
    if (knownMoves && !knownMoves.pull) {
      assert.equal(g.a.wind,null); assert.ok(g.a.thrustCD>0);
    } else assert.equal(g.a.wind.sp.t,'slap');
  }
  Sim.setRnd(()=>.01);
  for (const knownMoves of [{},{henka:1},undefined]) {
    const g=Sim.newGame({...base,arche:'tech',knownMoves},base);
    Sim.step(g,0); Sim.aiLaunch(g,g.a);
    assert.equal(g.a.launchStyle,knownMoves && !knownMoves.henka ? 'straight' : 'henka');
  }
});

// Exercise each lesson from the starting lines using only its prerequisites
// and the temporary drill move. No artificial grips or set-up flags.
for (const [id,requires] of Object.entries({
  lift:['shoot'], trip:['pull'], legthrow:['throw','trip'], heavy:['nodowa','throw']
})) test(id+' lesson works with the stated prerequisites', () => {
  const {Sim,mkCareer}=load(), save={pref:'r'};
  let bout;
  const c=mkCareer({save:()=>save, show(){}, store(){}, sfx(){}, title(){}, bout:(p,f,o)=>bout={p,f,o}});
  for (const act of ['open','prolskip','pick','sb0','nm0']) c.act(act);
  save.career.q=null;
  c.act('schoolskip');
  save.career.sk=Object.fromEntries(requires.map(k=>[k,1]));
  save.career.s.pow=30; save.career.s.tec=45;
  c.act('k:'+id); c.act('a:rest');
  assert.equal(bout.o.drill,id);
  assert.match(bout.o.how,id==='heavy' ? /tug/ : /BUMP/);
  const g=Sim.newGame(bout.p,bout.f), {a,b}=g;
  g.drillId=bout.o.drill;
  Sim.step(g,0); Sim.launch(g,a,'straight',1,1,'grab'); Sim.aiLaunch(g,b);
  a.st=bout.p.stMax;
  let first=-1;
  for (let n=0;n<500;n++) {
    if (first<0 && Math.min(a.hl.age,a.hr.age)>.35 && Sim.ins(a)===2) first=n;
    a.sx=first<0 ? .32 : 0;
    if (first>=0) {
      const elapsed=n-first;
      if (id==='heavy') {
        a.draw.l=elapsed>27 && elapsed<90;
        if (elapsed===72) Sim.cmd(g,a,b,{t:'tug',k:'r'});
        if (elapsed===90) Sim.cmd(g,a,b,{t:'hand',k:'l',dir:'side',charge:.9});
      } else {
        if (elapsed===0) Sim.cmd(g,a,b,{t:'thrust'});
        if (elapsed===24) Sim.cmd(g,a,b,id==='trip'?{t:'trip'}:{t:'hand',k:'l',dir:id==='lift'?'up':'fwd'});
      }
    }
    Sim.step(g,1/120);
    if (g.ev.some(e=>e.t==='drillLanded' && e.w===a)) return;
    g.ev.length=0;
  }
  assert.fail('No drill credit, last action was '+a.last.act);
});
