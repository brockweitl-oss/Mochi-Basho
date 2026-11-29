"""Render a staged contact-to-recovery reel using the production canvas, one page per set of nine techniques.
Run from any directory with Python, Playwright, Chrome, Pillow and ffmpeg installed.
Usage: python dev/tests/motion_review.py output-directory
"""
import base64
import io
import pathlib
import subprocess
import sys

from PIL import Image, ImageDraw
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[2]
OUT = pathlib.Path(sys.argv[1])
OUT.mkdir(parents=True, exist_ok=True)
STAGE = '''window.motionReview = (name, t) => {
  if (t === 0) { startBout(); P.ft = E.ft = null; }
  phase = 'bout'; time = 10+t; g.t = 10+t;
  Object.assign(P,{x:-.54,y:.08,face:.13,nx:.99,ny:.13,launched:true});
  Object.assign(E,{x:.54,y:-.08,face:Math.PI+.13,nx:-.99,ny:-.13,launched:true});
  P.last = {act:name,t:10,throwK:'r'}; E.state='stand'; E.outT=0;
  if (['shoot','makikae','reach'].includes(name)) {
    const d=P.hr; d.shoot=name==='shoot'?Math.max(0,.6-t):0;
    d.mk=name==='makikae'?Math.max(0,.45-t):0;
    d.reach=name==='reach'||name==='shoot'?Math.min(t,.34):0;
  }
  if(['henka','low','straight','kachi'].includes(name)) { P.launchStyle=name; P.launchT=10; P.vy=name==='henka'?2:0; }
  if(name.startsWith('coil ')) { const [_,cmd,dir]=name.split(' '); P.wind=t<.5?{sp:{t:cmd,dir,k:'r'},t,dur:.5}:null; }
  if(t >= .30 && Object.hasOwn(KIM,name) && name !== 'hansoku'){
    if (FALLOF[name] || ['tsukite','tsukihiza','koshikudake','yoritaoshi','oshitaoshi','tsukitaoshi','okuritaoshi','kimetaoshi','abisetaoshi'].includes(name)) {
      Object.assign(E,{state:'fall',fallTech:name,fallKind:FALLOF[name]||'back',fallSg:1,faceSg:-1,fallT:t-.30,fdx:.94,fdy:.34});
      P.anim={k:FOLLOW[E.fallKind]||'lunge', t0:10.30,s:1,d:1.1,hold:1};
    } else if (Object.hasOwn(KIM,name)) { E.outT=10.30; E.x+=Math.min(.58,(t-.30)*1.8); }
  }
  S=63; cx=124; cy=128; camx=camy=0;
  ctx.setTransform(1,0,0,1,0,0); ctx.fillStyle='#d6b68a';ctx.fillRect(0,0,248,156);
  drawPair(1/24);
  const c=document.createElement('canvas'); c.width=248;c.height=156;
  c.getContext('2d').drawImage(ctx.canvas,0,0,248,156,0,0,248,156);
  return c.toDataURL('image/jpeg',.86).split(',')[1];
}; window.motionNames=Object.keys(KIM).concat(['thrust','shove','nodowa','slap','tug','lift','liftfail','gaburi','slam','shoot','makikae','reach','henka','low','straight','kachi','coil shove','coil nodowa','coil slap','coil lift','coil trip','coil swat','coil hand side','coil hand down','coil hand up','coil hand fwd']);'''
source = ''.join((ROOT/'dev'/part).read_text(encoding='utf8') for part in ['head.html','sim.js','career.js','ui.js','tail.html'])
anchor='  return { get phase()'
assert source.count(anchor)==1
source=source.replace(anchor,STAGE+'\n'+anchor)
with sync_playwright() as pw:
    browser=pw.chromium.launch(channel='chrome')
    page=browser.new_page(viewport={'width':390,'height':780})
    page.add_init_script('window.requestAnimationFrame=()=>0')
    page.route('http://mochi.test/**',lambda route: route.fulfill(body=source,content_type='text/html') if route.request.url.endswith('/') else route.abort())
    page.goto('http://mochi.test/',wait_until='domcontentloaded')
    names=page.evaluate('motionNames')
    encoder=subprocess.Popen(['ffmpeg','-hide_banner','-loglevel','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','744x540','-r','24','-i','-','-c:v','libx264','-pix_fmt','yuv420p',str(OUT/'motion-review.mp4')],stdin=subprocess.PIPE)
    for start in range(0,len(names),9):
        frames=[Image.new('RGB',(744,540),'#282424') for _ in range(30)]
        for cell,name in enumerate(names[start:start+9]):
            results=page.evaluate('(name)=>Array.from({length:30},(_,i)=>motionReview(name,i/24))',name)
            x,y=cell%3*248,cell//3*180
            for i,result in enumerate(results):
                im=Image.open(io.BytesIO(base64.b64decode(result)))
                frames[i].paste(im,(x,y)); ImageDraw.Draw(frames[i]).text((x+6,y+158),name,fill='white')
        frames[12].save(OUT/f'contact-{start//9+1:02}.jpg')
        for frame in frames*2: encoder.stdin.write(frame.tobytes())
    encoder.stdin.close()
    assert encoder.wait()==0
    browser.close()
print(f'{len(names)} staged entries at 24 fps')
