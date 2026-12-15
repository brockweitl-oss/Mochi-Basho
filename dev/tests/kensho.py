"""Sample the post-bout ceremony in an in-memory production build."""
from pathlib import Path

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
PROBE = """
  window.setupPrize=(east,model,venue=0,count=4)=>{
    save.models=model;
    startBout(true); sk=null; phase='decision'; VEN=venue; BOUT.kensho=count;
    const W=east?P:E, L=east?E:P;
    Object.assign(W,{x:-W.side,launched:true,happy:1,happyT:10});
    Object.assign(L,{x:-L.side,launched:true});
    dec={d:{W,L,kim:'yorikiri'},shown:true,t:0};
    GY.x=W.x+W.side*.95; GY.y=-.05;
    camx=camy=0; Z=1;
  };
  window.samplePrize=t=>{
    const w=dec.d.W;
    window.stack=[]; window.right=null;
    time=10+t-.016; dec.t=t-.016;
    frame(lastTs+16);
    const p=w.pose, a=p.prize;
    const hand=p.palms?.r||bodyPoint(handPt(w,w===P?E:P,'r'),p);
    return {model:cv.dataset.models, stack, right, hand, beat:dec.kst,
      fan:a?.fan, held:a?.held, end:kenEnd(), prize:!!a,
      height:(p.b.y-p.cy)/p.br, tilt:p.rot*w.side,
      feet:['l','r'].map(k=>[w.ft[k].x,w.ft[k].y,w.ft[k].z]),
      rewards:fx.filter(f=>f.k==='txt'&&f.t.includes('envelope')).length};
  };
"""


def build():
    source = "".join((DEV / name).read_text(encoding="utf8") for name in
                     ["head.html", "sim.js", "career.js", "ui.js", "tail.html"])
    for anchor, code in [
        ("  return { get phase()", PROBE + "  return { get phase()"),
        ("function arm(m,a,j,b,open,s,grip){",
         "function arm(m,a,j,b,open,s,grip){if(m.w===dec?.d.W&&s===1)window.right={a,j,b,open};"),
        ("ctx.rotate(lerp(q.angle", """const matrix=ctx.getTransform();
         stack.push({x:matrix.e/DPR-SCR.x,y:matrix.f/DPR-SCR.y});
         ctx.rotate(lerp(q.angle"""),
    ]:
        assert source.count(anchor) == 1
        source = source.replace(anchor, code)
    return source


def near(a, b):
    return all(abs(a[k]-b[k]) < .05 for k in ("x", "y"))


def check(page, east, model):
    page.evaluate(f"setupPrize({str(east).lower()},'{model}')")
    times = [2.69, 3.01, 3.21, 3.69, 4.01, 4.49, 4.81, 5.2,
             5.59, 5.61, 5.83, 6.05, 6.66, 7.1]
    frames = [page.evaluate("samplePrize", t) for t in times]
    assert not frames[0]["prize"] and not frames[0]["stack"]
    for f in frames[1:]:
        assert f["model"] == model and f["end"] == 6.6
        assert f["feet"] == frames[0]["feet"] and all(pt[2] == 0 for pt in f["feet"])
        assert len(f["stack"]) == 1
        assert near(f["stack"][0], f["hand"] if f["held"] else f["fan"])
    assert frames[0]["height"] - frames[4]["height"] > .35
    assert frames[11]["tilt"] > frames[12]["tilt"]+.3
    assert frames[12]["height"] > frames[11]["height"]+.35
    for i in (2, 4, 6):
        assert frames[i]["beat"] == i//2-1
        assert frames[i]["hand"]["y"] > frames[i-1]["hand"]["y"]+8
    before, after = frames[8:10]
    assert not before["held"] and after["held"] and after["beat"] == 3
    assert near(before["fan"], before["hand"]) and near(after["fan"], after["hand"])
    assert not before["rewards"] and all(f["rewards"] == 1 for f in frames[9:])
    if model == "3d":
        cuts = [frames[i]["right"] for i in (2, 4, 6)]
        assert all(c["open"] > .95 for c in cuts) and frames[10]["right"]["open"] < .3
        left, right, middle = [c["b"][2] for c in cuts]
        assert min(left, right) < middle < max(left, right)
        assert abs(left-right) > 8
        assert all(near(f["hand"], dict(zip("xy", f["right"]["b"]))) for f in frames)


def main():
    source = build()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=["--enable-unsafe-swiftshader"])
        page = browser.new_page(viewport={"width": 390, "height": 844})
        page.add_init_script("window.requestAnimationFrame=()=>0")
        page.route("**/*", lambda r: r.fulfill(body=source, content_type="text/html")
                   if r.request.url == "http://mochi.test/" else r.abort())
        page.goto("http://mochi.test/")
        for model in ("3d", "classic"):
            for east in (True, False):
                check(page, east, model)
            for venue, count in [(-1, 4), (0, 0)]:
                page.evaluate(f"setupPrize(true,'{model}',{venue},{count})")
                for t in (2.9, 3.5, 4.39):
                    f = page.evaluate("samplePrize", t)
                    assert f["end"] == 4.4 and not (f["prize"] or f["stack"] or f["rewards"])
        browser.close()
    print("Kensho passed on both sides in 3D and Classic, including no-prize practice.")


if __name__ == "__main__":
    main()
