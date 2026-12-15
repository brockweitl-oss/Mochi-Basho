"""Measure the live classic and WebGL wrists from concatenated game source."""
from pathlib import Path

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
PROBE = """
  window.testPalms=()=>{
    startBout(true); phase='bout'; sk=null; time=g.t=2;
    const check=(ok,msg)=>{if(!ok)throw Error(msg)};
    const dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]));
    const hands=['l','r'];
    const counts={classic:0,'3d':0};
    for(const model of ['classic','3d']){
      save.models=model==='classic'?'classic':'auto';
      for(const theta of [0,Math.PI/2,Math.PI,3*Math.PI/2]){
        const x=Math.cos(theta),y=Math.sin(theta);
        const render=(act,side,age,gap=.63)=>{
          for(const [w,s] of [[P,1],[E,-1]]){
            Object.assign(w,{x:-s*x*gap/2,y:-s*y*gap/2,face:theta+(s<0?Math.PI:0),
              nx:s*x,ny:s*y,rad:.36,launched:true,ft:null,h:.3});
          }
          P.last={act,t:g.t-age*strokes[act].duration,throwK:side};
          window.samples={};
          drawPair(1/60);
          check(cv.dataset.models===model,'Renderer changed: '+model);
          counts[model]++;
          return samples;
        };
        for(const [act,side] of [['shove','r'],['thrust','l'],['thrust','r']]){
          const peak=strokes[act].peak+.09;
          const active=act==='shove'?hands:[side];
          for(const [age,gap] of [[peak/2,.73],[peak,.63],[(1+peak)/2,.73],[peak,1.52]]){
            const pts=render(act,side,age,gap);
            const label=[model,theta,act,side,age,gap].join(' ');
            for(const k of active){
              const {a,b,max}=pts[k];
              check(dist(a,b)<=max+.001,'Overreach '+label+' '+k);
              if(gap>1)check(Math.abs(dist(a,b)-max)<.001,'Short extension '+label);
            }
            if(age===peak&&gap<1){
              if(act==='shove')check(dist(pts.l.b,pts.r.b)>.44*E.pose.br,'Stacked shove '+label);
              for(const k of active){
                const offset=pts[k].across*(k==='l'?1:-1)/E.pose.br;
                check(offset>.24 && offset<.78,'Missed chest '+label+' '+k);
              }
              // Hold both rigs fixed to isolate wrist interpolation from body motion.
              const sample=amount=>{
                P.pose.stroke.shoulder=amount;
                window.samples={};
                if(model==='3d')check(drawFight3D(P,E),'WebGL unavailable');
                else for(const layer of ['far','near'])drawArms(P,E,layer);
                return samples;
              };
              const start=sample(0),mid=sample(.5);
              for(const k of active){
                const expected=start[k].b.map((v,i)=>(v+pts[k].b[i])/2);
                check(dist(mid[k].b,expected)<.001,'Double interpolation '+label+' '+k);
              }
            }
          }
        }
        if(model==='3d'){
          for(const side of hands){
            const other=side==='l'?'r':'l';
            const end=render('thrust',side,.999)[other].b;
            const idle=render('thrust',side,1.001)[other].b;
            check(dist(end,idle)<.06*P.pose.br,'Guard snaps at recovery '+side);
          }
          Object.assign(P.hr,{g:true,pos:'out',age:1});
          Object.assign(E.hl,{g:true,pos:'in',age:0});
          let previous;
          for(const t of [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1]){
            E.hl.age=t*GRIP.rampT;
            const {elbow}=render('shove','r',2,.75).r;
            if(previous)check(dist(previous,elbow)<.16*P.pose.br,'Elbow snaps as grip settles');
            previous=elbow;
          }
          E.hl.g=P.hr.g=false;
        }
        // A free thrust must leave the other palm on the moving belt.
        for(const pos of ['in','out']){
          Object.assign(P.hl,{g:true,pos});
          const held=render('thrust','r',strokes.thrust.peak+.09).l;
          check(dist(held.b,held.belt)<.001,'Lost '+pos+' grip in '+model);
          P.hl.g=false;
        }
      }
    }
    return counts;
  };
"""


def main():
    source = "".join((DEV / name).read_text(encoding="utf8") for name in
                     ("head.html", "sim.js", "career.js", "ui.js", "tail.html"))
    # Observe the endpoints passed to each renderer without changing the files.
    for anchor, probe in [
        ("  return { get phase()", PROBE),
        ("palm(b,.239*br,p.fx,col,gc,", """
          if(w===P){
            const q=o.pose,t=bodyPoint(bodyPoint(b,p),q,true);
            const belt=bodyPoint(bodyPoint(q.belt(OTH[k],hd.pos),q),p,true);
            window.samples[k]={a:[a.x,a.y,0],b:[b.x,b.y,depth],max:br*(1.39+.085*drive),
              across:(t.x-q.chest.x)*q.rx+(t.y-q.chest.y)*q.ry/KY,
              belt:[belt.x,belt.y,depth]};
          }
        """),
        ("arm(m,sh,elbow,wrist,open,s,hd.g&&hd.pos);", """
          if(w===P){
            const inside=hd.pos==='in';
            window.samples[k]={a:sh,b:wrist,elbow,max:1.49*r,across:dot(sub(wrist,o.shoulder),o.side),
              belt:off(o.belt,o.bs,-s*o.r*o.width*(inside?.79:1.07),
                o.bf,o.depth*(inside?.782:.14),up,.012*o.r)};
          }
        """),
    ]:
        assert source.count(anchor) == 1, anchor
        source = source.replace(anchor, probe + anchor)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.route("**/*", lambda route: route.fulfill(body=source, content_type="text/html")
                   if route.request.url == "http://mochi.test/" else route.abort())
        page.goto("http://mochi.test/")
        print("Palm contact passed", page.evaluate("testPalms()"))
        browser.close()


if __name__ == "__main__":
    main()
