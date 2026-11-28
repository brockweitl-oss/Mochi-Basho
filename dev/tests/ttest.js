const S=require('./sim.js');
function run(seq,stickT){const g=S.newGame({arche:'human',mass:140,skill:0.6,str:1,pref:'r'},{arche:'dummy',mass:140,skill:0.2,str:0.8,pref:'r'});const A=g.a,B=g.b;S.step(g,0);S.aiLaunch(g,A);S.aiLaunch(g,B);const out=[];let i=0;
 for(let n=0;n<120*8;n++){const t=n/120; if(t<stickT){A.sx=A.nx;A.sy=A.ny;}else{A.sx=A.sy=0;} while(i<seq.length&&t>=seq[i][0]){const c=seq[i][1];const r=c==='grab'?(S.tapHand(g,A,'r'),'grab'):S.cmd(g,A,B,c);out.push(t.toFixed(2)+' '+(c.t||c)+(c.dir||'')+':'+r);i++;}
  S.step(g,1/120);for(const e of g.ev)if(e.t==='read'||e.t==='onetwo'||e.t==='punish')out.push('  ev '+e.t+' '+(e.k||'')+' '+(e.rn||''));g.ev.length=0;if(A.loseT!=null||B.loseT!=null){out.push('END '+(B.loseT!=null?'win':'loss')+' '+t.toFixed(2));break;}}
 console.log(out.join('\n'));}
run([[1.5,{t:'thrust'}],[2.0,{t:'thrust'}],[2.25,{t:'slap'}],[2.75,{t:'hand',k:'r',dir:'side'}]],9);
console.log('---');
run([[1.2,'grab'],[2.6,{t:'tug',k:'r'}],[2.75,{t:'hand',k:'r',dir:'side'}],[3.1,{t:'hand',k:'r',dir:'down'}]],1.6);
