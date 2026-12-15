// Real career UI, scripted wins and losses. Separate from the AI match simulator.
const fs=require('fs'),assert=require('node:assert/strict');
const src=f=>fs.readFileSync(require('path').join(__dirname,'..',f),'utf8');
const rng=Object.create(Math);
let seed=1225;
rng.random=()=> (seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
const make=new Function('module','Math',src('sim.js')+src('career.js')+src('ui.js')+`
return mkCareer;`)(undefined,rng);
const runs=+(process.argv[2]||200),seasons=+(process.argv[3]||12);
let bouts=0,reloads=0,visits=0;
for(let r=0;r<runs;r++){
  let save={pref:'r'},html='',pending;
  const api={save:()=>save,store(){},sfx(){},show:h=>html=h,bout:(p,f,o)=>pending=o};
  let C=make(api);
  const act=a=>C.act(a),actions=()=>[...html.matchAll(/data-a="c:([^"]+)"/g)].map(m=>m[1]);
  const random=a=>a[Math.floor(rng.random()*a.length)];
  const wr=.36+.58*(r%20)/19;
  for(const a of ['open','prolskip','pick','sb'+r%4,'nm0'])act(a);
  let guard=0,lastVisit=-1,ct=0;
  while(save.career.hist.length<seasons||save.career.q?.length){
    assert.ok(++guard<500*seasons,'stuck at '+html.slice(-150));
    const c=save.career;
    assert.ok(Number.isFinite(c.fat)&&Object.values(c.s).every(Number.isFinite));
    if(pending){
      const win=rng.random()<wr;bouts++;
      const marks=pending.morning?[true,rng.random()<.67,rng.random()<.7]:true;
      pending=null;C.result(win,random(['oshidashi','uwatenage','yorikiri','hatakikomi']),marks);continue;
    }
    const as=actions(),has=a=>as.includes(a);
    if(has('ch0'))act(random(as.filter(x=>/^ch\d+$/.test(x))));
    else if(has('story'))act('story');
    else if(has('schoolskip'))act('schoolskip');
    else if(has('ev0'))act(random(['ev0','ev1']));
    else if(has('enter'))act('enter');
    else if(has('fight'))act('fight');
    else if(has('pfight'))act('pfight');
    else if(has('tour'))act('tour');
    else if(has('m:teppo'))act(c.fat>60?'m:light':random(['m:teppo','m:belt','m:feet','m:push','m:spar']));
    else if(has('a:rest')){
      if(has('train:play'))act('train:play');
      act(c.fat>=50?'a:rest':has('a:mentor')?'a:mentor':'a:chores');
    }
    else if(has('plan')&&has('grounds')&&has('tab:train')){
      if(ct<c.hist.length){
        ct=c.hist.length;
        save=JSON.parse(JSON.stringify(save));C=make(api);act('open');reloads++;continue;
      }
      const stamp=c.hist.length*5+c.wk;
      if(lastVisit!==stamp){
        lastVisit=stamp;act('grounds');const rooms=[...html.matchAll(/class="stop live"[^>]*data-a="c:room:(\d)"/g)];
        if(rooms.length){
          act('room:'+random(rooms)[1]);act(actions().find(a=>a.startsWith('visit:')));
          act(actions().find(a=>a.startsWith('talk:')));visits++;
        }
      }
      act('plan');
    }
    else if(has('hub'))act('hub');
    else throw Error('unexpected screen '+as.join(','));
  }
}
console.log({runs,tournaments:runs*seasons,bouts,reloads,visits});
