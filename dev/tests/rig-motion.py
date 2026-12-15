"""Exercise actual animated meshes and contact points in WebGL (Playwright)."""
from pathlib import Path
from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
PROBE = """
  window.testRig = () => {
    const results=[];
    function check(ok, message){if(!ok)throw Error(message)}
    startBout(true); phase='bout'; sk=null; time=2; g.t=2;
    const poseAt=(turn,act,t)=>{
      const x=Math.cos(turn),y=Math.sin(turn);
      Object.assign(P,{x:-.365*x,y:-.365*y,face:turn,nx:x,ny:y,launched:true,
        last:{act,t:g.t-t,throwK:'r'},ft:null});
      Object.assign(E,{x:.365*x,y:.365*y,face:turn+Math.PI,nx:-x,ny:-y,launched:true,
        state:'stand',ft:null});
      window.bones=[];
      drawPair(1/60);
      check(cv.dataset.models==='3d','Unexpected fallback for '+act);
      check(bones.length===8 && bones.flat(2).every(Number.isFinite),'Nonfinite bones for '+act);
      check(bones.every(([a,j,b])=>Math.hypot(...a.map((v,i)=>v-j[i]))>.001 &&
          Math.hypot(...b.map((v,i)=>v-j[i]))>.001),'Collapsed bone for '+act);
      const palm=P.pose.palms.r;
      check(Number.isFinite(palm.x+palm.y),'Invalid wrist');
      results.push(act);
    };
    for(const angle of [0,1.1,Math.PI,4.4]){
      for(const name of ['shove','nodowa','kakenage','ashitori','slap','thrust','koshinage']){
        const profile=strokes[name];
        poseAt(angle,name,profile.duration*(profile.peak+.09));
      }
      for(const pos of ['in','out']){
        Object.assign(P.hr,{g:true,pos});
        poseAt(angle,'gaburi',.1);
        const [a,j,b]=bones[P.y<=E.y?3:7];
        check(Math.hypot(b[0]-P.pose.palms.r.x,b[1]-P.pose.palms.r.y)<.01,'Detached badge');
        P.hr.g=false;
      }
    }
    for(const name of ['ipponzeoi','kakenage','tsukite','sabaori']){
      for(const t of [.02,.21,.34,.54]){
        Object.assign(E,{state:'fall',fallKind:FALLOF[name],fallTech:name,fallSg:1,fdx:.9,fdy:.39,fallT:t});
        window.bones=[];
        drawPair(1/60);
        check(cv.dataset.models==='3d' && bones.length===8 &&
          bones.flat(2).every(Number.isFinite),'Lost mesh during '+name);
        results.push(name);
      }
    }
    // A long change in position must start a recovery step, never warp the sole.
    poseAt(0,'shove',1);
    const x=P.ft.l.x;
    P.x+=.63;
    stepFeet(P,1/120);
    check(P.ft.l.x===x && P.ft.l.t===0,'Foot teleported');
    stepFeet(P,1/120);
    check(P.ft.l.x>x && P.ft.l.z>0,'No takeoff');
    for(let i=0;i<30;i++)stepFeet(P,1/120);
    check(P.ft.l.z===0,'No landing');
    // A partially specified old body must retain its trunk. A tightening
    // grip should lower the head without moving the belt or stance.
    P.shp={belly:1.09,chest:.97,leg:1.02};
    P.hr.g=true;P.hr.age=0;
    poseAt(0,'shove',1);
    const fresh=window.contactSample;
    const pos=JSON.stringify([P.x,P.y,P.ft]);
    P.hr.age=.5;
    drawPair(0);
    const tense=window.contactSample;
    check(tense && tense.head.concat(tense.belt).every(Number.isFinite),'Missing torso');
    check(tense.head[1]>fresh.head[1]+.025*P.pose.br,'No clinch posture');
    check(tense.belt.every((c,i)=>Math.abs(c-fresh.belt[i])<.001),'Belt wandered');
    check(pos===JSON.stringify([P.x,P.y,P.ft]),'Clinch moved the stance');
    check(tense.shadows.every(Number.isFinite),'Nonfinite shade data');
    check(tense.glError===0,'WebGL error');
    // An outside grip on the same flank takes the high path over the
    // inside elbow. Neither arm may lose its hand target on a side swap.
    for(const angle of [0,Math.PI]){
      Object.assign(P.hr,{g:true,pos:'in',age:.8});
      Object.assign(E.hl,{g:true,pos:'out',age:.8});
      poseAt(angle,'shove',1);
      const first=P.y<=E.y;
      const inside=bones[first?3:7],outside=bones[first?5:1];
      const height=b=>-.866*b[1]+.5*b[2];
      check(height(outside[1])>height(inside[1])+.15*P.pose.br,'Elbow overlap');
      for(const [arm,target] of [[inside,P.pose.palms.r],[outside,E.pose.palms.l]])
        check(Math.hypot(arm[2][0]-target.x,arm[2][1]-target.y)<.01,'Lost belt');
    }
    E.hl.g=P.hr.g=false;
    save.models='classic';drawPair(1/60);
    check(cv.dataset.models==='classic','Manual fallback');
    save.models='auto';drawPair(1/60);
    check(cv.dataset.models==='3d','3D restoration');
    return results.length;
  };
"""


def main():
    source = "".join((DEV / n).read_text(encoding="utf8") for n in
                     ["head.html", "sim.js", "career.js", "ui.js", "tail.html"])
    anchor = "  return { get phase()"
    mesh = "function mesh(group,c,x,y,z,color,motif=0){"
    assert source.count(anchor) == source.count(mesh) == 1
    source = source.replace(anchor, PROBE + anchor).replace(
        mesh, mesh + "if(motif===-2)window.bones.push([c,x,y]);")
    inspect = "gl.uniform4fv(shadows,contactData);"
    assert source.count(inspect) == 1
    source = source.replace(inspect, inspect + """
      const playerRig=ma.w===P?ma:mb;
      window.contactSample={head:playerRig.head,belt:playerRig.belt,
        shadows:Array.from(contactData),glError:gl.getError()};
    """)
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda exc: print(exc.stack))
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.route("**/*", lambda route: route.fulfill(body=source, content_type="text/html")
                   if route.request.url == "http://mochi.test/" else route.abort())
        page.goto("http://mochi.test/")
        print(page.evaluate("testRig()"), "3D poses, planted step, clinch posture and renderer switch passed")
        browser.close()


if __name__ == "__main__":
    main()
