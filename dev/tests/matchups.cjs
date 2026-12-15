const fs=require('fs'),path=require('path'),cp=require('child_process');
const ref=process.argv[2],n=process.argv[3]||'120';
const sim=ref==='local'?fs.readFileSync(path.join(__dirname,'../sim.js'),'utf8'):cp.execFileSync('git',['show',ref+':dev/sim.js'],{encoding:'utf8'});
const moduleRef={exports:{}};
new Function('module',sim)(moduleRef);
const S=moduleRef.exports;
// Give every bout its own repeatable seed. A longer fight on one build
// must not change the opening draws for the rest of that build's schedule.
const start=S.newGame;
let seed, bout=0;
S.newGame=(...args)=>{
  seed=(703+Math.imul(bout++,0x9e3779b9))>>>0;
  return start(...args);
};
S.setRnd(()=>(seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
new Function('S','process',fs.readFileSync(path.join(__dirname,'bal.js'),'utf8').replace(/^const S = .*\r?\n/,''))(S,{argv:['node','bal.js',n,process.argv[4]]});
