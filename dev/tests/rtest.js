const S=require('./sim.js');const cnt={};
function run(dA,act,N){let r={};for(let i=0;i<N;i++){const g=S.newGame({arche:'human',mass:140,skill:1,str:1},{arche:'dummy',mass:140,skill:0.5,str:1});const A=g.a,B=g.b;S.step(g,0);S.aiLaunch(g,A);S.aiLaunch(g,B);
 for(let n=0;n<120*1.2;n++){A.sx=A.nx*0.4;A.sy=A.ny*0.4;A.hr.want=true;dA(B,A);S.step(g,1/120);g.ev.length=0;}
 act(g,A,B);let k='none',mx=0;for(let n=0;n<120*2;n++){A.sx=A.nx*0.3;A.sy=A.ny*0.3;dA(B,A);S.step(g,1/120);mx=Math.max(mx,Math.hypot(B.lx,B.ly));for(const e of g.ev)if(e.t==='read'&&e.w===A)k=e.k;g.ev.length=0;}
 const out=B.loseT!=null?'WIN':A.loseT!=null?'LOSS':'-';r[k+'/'+out]=(r[k+'/'+out]||0)+1;r.lean=((r.lean||0)+mx/N);}return JSON.stringify(r);}
const drive=(B,A)=>{B.sx=B.nx;B.sy=B.ny;B.pushing=true;}, brace=(B)=>{B.sx=0;B.sy=0;B.pushing=false;};
const thr=(g,A,B)=>S.cmd(g,A,B,{t:'hand',k:'r',dir:'side'}), pull=(g,A,B)=>S.cmd(g,A,B,{t:'slap'}), shv=(g,A,B)=>S.cmd(g,A,B,{t:'shove'});
console.log('throw v drive',run(drive,thr,40));console.log('throw v brace',run(brace,thr,40));
console.log('pull v drive',run(drive,pull,40));console.log('pull v brace',run(brace,pull,40));
console.log('shove v brace',run(brace,shv,40));console.log('shove v drive',run(drive,shv,40));
console.log('tug>throw v brace',run(brace,(g,A,B)=>{S.cmd(g,A,B,{t:'tug',k:'r'});for(let n=0;n<18;n++){S.step(g,1/120);g.ev.length=0;}thr(g,A,B);},40));
