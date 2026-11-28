const fs=require('fs');const src=fs.readFileSync('sim.js','utf8').replace(/^if \(typeof module.*$/m,'')+fs.readFileSync('career.js','utf8')+"const TRAITS=['a'];const STYLE={pusher:'p',belt:'b',tech:'t',giant:'g'};function shapeOf(){return {belly:1,chest:1,leg:1,tall:1}};const SCOUT={};const cap=x=>x;function foe(i){const r=ROSTER[i];return{name:r[0],arche:r[1],mass:r[2],skill:r[3],str:r[4],color:r[5],pref:r[6]}};module.exports={mkCareer,ROSTER};";
fs.writeFileSync('/tmp/ct2.js',src);
const M=require('/tmp/ct2.js');let sv={pref:'r'};let html='';let boutReq=null;
const C=M.mkCareer({sfx:()=>{},save:()=>sv,store:()=>{},show:h=>{html=h},title:()=>{html='TITLE'},bout:(p,e,o)=>{boutReq={p,e,o}}});
C.act('open');C.act('pick');C.act('sb1');C.act('nm0');
const acts=()=>[...html.matchAll(/data-a="c:([^"]+)"/g)].map(m=>m[1]);const T=()=>(html.match(/<h2>([^<]*)/)||[])[1];

let seen=0;for(let n=0;n<3000&&seen<6;n++){const a=acts(),c=sv.career;
 if(boutReq){boutReq=null;C.result(Math.random()<0.6,'yorikiri',1);continue}
 if(/Step onto the ring/.test(html)&&c.t&&c.t.i>=2){const m=html.match(/<p class="small">(<b>|You need|Winning|Losing)[^]*?<\/p>(<p class="small">[^]*?<\/p>)?/);if(m){console.log('D'+(c.t.i+1),m[0].replace(/<[^>]+>/g,' ').slice(0,420));seen++;}}
 if(a.includes('schoolskip'))C.act('schoolskip');else if(a.includes('auto'))C.act('auto');else if(a.length)C.act(a[Math.floor(Math.random()*Math.min(2,a.length))]);else break;}
C.act('rivals');const mm=html.match(/Who's who[^]*?<\/div><\/div>/);console.log((mm?mm[0]:'NO WHO '+html.slice(0,80)).replace(/<[^>]+>/g,' ').slice(0,420));console.log('hof',(sv.career.hof||[]).length);const W=sv.career.world;const ag=W.map(e=>e.age).sort((a,b)=>a-b),bn=W.map(e=>e.bn||0).sort((a,b)=>a-b);console.log('ages',ag[0],ag[55],ag[109],'tournaments',bn[0],bn[55],bn[109],'you',sv.career.hist.length);const cnt={};W.forEach(e=>cnt[e.arc||'none']=(cnt[e.arc||'none']||0)+1);console.log(JSON.stringify(cnt));
