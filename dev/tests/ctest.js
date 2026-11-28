var schoolN;
const fs=require('fs');const src=fs.readFileSync('sim.js','utf8').replace(/^if \(typeof module.*$/m,'')+fs.readFileSync('career.js','utf8')+"const TRAITS=['a'];const STYLE={pusher:'p',belt:'b',tech:'t',giant:'g'};function shapeOf(){return {belly:1,chest:1,leg:1,tall:1}};const SCOUT={};const cap=x=>x;function foe(i){const r=ROSTER[i];return{name:r[0],arche:r[1],mass:r[2],skill:r[3],str:r[4],color:r[5],pref:r[6]}};module.exports={mkCareer,ROSTER};";
fs.writeFileSync('/tmp/ct.js',src);
const M=require('/tmp/ct.js');const WR=+process.argv[2]||0.86;let sv={pref:'r'};let html='';let boutReq=null;
const C=M.mkCareer({sfx:()=>{},save:()=>sv,store:()=>{},show:h=>{html=h},title:()=>{html='TITLE'},bout:(p,e,o)=>{boutReq={p,e,o}}});
C.act('open');C.act('pick');C.act('sb1');C.act('nm0');
function acts(){return [...html.matchAll(/data-a="c:([^"]+)"/g)].map(m=>m[1])}
let guard=0,log=[];const CH={},TT={};let lastRank='';
while(guard++<60000){const a=acts();const c=sv.career;
 if(c&&c.rank.d===6&&c.rank.n===-3&&!c.t&&!(c.q&&c.q.length)&&a.includes('plan')){log.push('YOKOZUNA after '+c.hist.length+' basho, year '+c.year);break}
 if(c&&c.hist.length>=60&&!c.t){log.push('stopped at 60 basho');break}
 if(boutReq){boutReq=null;C.result(Math.random()<WR,['yorikiri','oshidashi','uwatenage','hatakikomi','shitatenage','kakenage','tsukidashi'][Math.floor(Math.random()*7)],Math.random()<0.6);continue}
 if(a.includes('school')){schoolN=(typeof schoolN==='undefined'?0:schoolN)+1;C.act('school');continue}
 let p;
 if(a.includes('ch0')){p='ch'+Math.floor(Math.random()*a.filter(x=>/^ch\d/.test(x)).length);CH[html.match(/mtitle">([^<]+)/)[1].replace(/\d+/,'N')]=1}
 else if(a.includes('story'))p='story';else if(a.includes('enter'))p='enter';else if(a.includes('plan')&&a.some(x=>x.startsWith('tab:')))p='plan';
 else if(a.some(x=>x.startsWith('m:'))){const ms=a.filter(x=>x.startsWith('m:'));p=c.fat>60?'m:light':ms[Math.floor(Math.random()*6)]}
 else if(a.some(x=>x.startsWith('k:'))){const ks=a.filter(x=>x.startsWith('k:'));p=ks[Math.floor(Math.random()*ks.length)]}
 else if(html.includes('What do you learn')){p='plan';c.fat=99}
 else if(a.some(x=>x.startsWith('a:'))){const as=a.filter(x=>x.startsWith('a:'));p=c.inj&&as.includes('a:clinic')?'a:clinic':as[Math.floor(Math.random()*as.length)]}
 else if(a.includes('ev0'))p='ev'+(Math.random()<.5?0:1);
 else if(a.includes('fight'))p='fight';
 else if(a.includes('pfight'))p='pfight';
 else if(a.includes('tour'))p='tour';else if(a.includes('hub'))p='hub';else {log.push('STUCK '+html.slice(0,300));break}
 C.act(p);
 const rn=sv.career&&JSON.stringify(sv.career.rank);if(rn!==lastRank&&!sv.career.t){lastRank=rn;const h=sv.career.hist.slice(-1)[0];if(h)log.push('Y'+h.y+'b'+h.b+' d'+h.d+' n'+h.n+' '+h.w+'-'+h.l+(h.yu?' yu'+h.yu:'')+' -> '+rn)}
}
console.log(log.slice(-4).join('\n'));console.log('choices seen',Object.keys(CH).join(' | '));console.log('lvl',sv.career.lvl,'epi',JSON.stringify(sv.career.kw),'rv',sv.career.rv,'bv',sv.career.bv,'arc',JSON.stringify(sv.career.arc));const c=sv.career;console.log('prz',JSON.stringify(sv.career.prz),'kin',sv.career.kin,'ach',Object.keys(sv.ach||{}).length,'world',sv.career.world.length,'nem',Math.max(...sv.career.world.map(e=>e.yw+e.yl)));console.log('age',sv.career.age,'cm',sv.career.cm,'kg',Math.round(sv.career.kg));console.log('steps',guard,JSON.stringify(c.s),c.kg,c.fat,c.appr,c.bond,c.coins,c.inj);
if(process.argv[3]){ const c0=sv.career; console.log('skills',Object.keys(c0.sk).length,'home');
 c0.coins=600; C.act('home'); C.act('buy:apt'); C.act('buy:kitchen'); C.act('buy:share'); console.log('home',JSON.stringify(c0.home),c0.coins);
 C.act('retire'); C.act('retire2'); console.log('dojo', !!sv.dojo, sv.career, html.slice(0,80)); C.act('pros'); C.act('pr1'); console.log('pupil', sv.career.name, JSON.stringify(sv.career.s), sv.career.coins, JSON.stringify(sv.career.sk));
 const run=(nb)=>{let gd=0;const h0=sv.career.hist.length;while(gd++<5000&&sv.career.hist.length<h0+nb||(sv.career.q&&sv.career.q.length)||sv.career.t){const a=acts();const c=sv.career;if(boutReq){boutReq=null;C.result(true,'yorikiri',true);continue}
  let p;if(a.includes('ch0'))p='ch0';else if(a.includes('story'))p='story';else if(a.includes('enter'))p='enter';else if(a.includes('plan')&&a.some(x=>x.startsWith('tab:')))p='plan';else if(a.some(x=>x.startsWith('m:')))p='m:teppo';else if(a.some(x=>x.startsWith('a:')))p='a:chores';else if(a.includes('ev0'))p='ev0';else if(a.includes('fight'))p='autoall';else if(a.includes('pfight'))p='pauto';else if(a.includes('tour'))p='tour';else p='hub';C.act(p);}};
 run(2); console.log('pupil after 2', JSON.stringify(sv.career.rank), sv.career.coins); sv.career.coins+=400; C.act('dojo'); C.act('fac:dorm'); C.act('pros'); C.act('pr0'); console.log('bench', sv.dojo.bench.map(w=>w.name+' '+JSON.stringify(w.rank)));
 run(3); console.log('active', sv.career.name, JSON.stringify(sv.career.rank), 'bench', sv.dojo.bench.map(w=>w.name+' '+w.last+' y'+w.year+'b'+w.bi), 'active cal y'+sv.career.year+'b'+sv.career.bi, sv.career.coins);
 C.act('dojo'); C.act('sw0'); console.log('switched to', sv.career.name, sv.career.coins, 'bench', sv.dojo.bench.map(w=>w.name)); run(1); console.log('ok after switch', JSON.stringify(sv.career.rank), sv.dojo.bench[0].last);
}
