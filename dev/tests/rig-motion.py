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
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.on("pageerror", lambda exc: print(exc.stack))
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.route("**/*", lambda route: route.fulfill(body=source, content_type="text/html")
                   if route.request.url == "http://mochi.test/" else route.abort())
        page.goto("http://mochi.test/")
        print(page.evaluate("testRig()"), "3D poses, planted step and renderer switch passed")
        browser.close()


if __name__ == "__main__":
    main()
