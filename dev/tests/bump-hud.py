"""Check live belt controls and touch input against the in-memory build."""
from pathlib import Path

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
HTML = "".join((DEV / part).read_text(encoding="utf-8") for part in
               ("head.html", "sim.js", "career.js", "ui.js", "tail.html"))
URL = "http://localhost/bump-hud"

# Freeze between ticks and capture the text actually painted on the buttons.
HOOK = """
  window.beltTest = (practice, mirrored) => {
    mode=practice?'practice':'quick';
    lefty=mirrored;
    startBout(true);
    phase='bout'; sk=null; g.tachi=1;
    P.launched=E.launched=true;
    P.x=-.35; E.x=.35;
    step(g,0);
    window.grab=(k,age,stress=0)=>{
      const h=Object.assign(hand(P,k),{g:true,want:true,age,pos:k==='l'?'in':'out',load:0});
      h.spike=stress*gripStrength(P,h,k);
    };
    window.peerTimers=(lock,cooldown)=>{
      const packet=packW({...P,lock,thrustCD:cooldown},g.t);
      unpackW(P,JSON.parse(JSON.stringify(packet)),g.t);
    };
    window.readButtons=()=>{
      const out={push:[],hl:[],hr:[],glow:false};
      const fill=ctx.fillText, stroke=ctx.stroke;
      ctx.fillText=function(t,x,y,...args){
        for(const k of ['push','hl','hr']){
          const b=BT[k];
          if(x!==b.x || Math.abs(y-b.y)>b.r*.6) continue;
          if(this.measureText(t).width>1.8*b.r) throw Error('Caption too wide: '+t);
          out[k].push(t);
        }
        return fill.call(this,t,x,y,...args);
      };
      ctx.stroke=function(...args){
        if(this.strokeStyle==='#a0ff94') out.glow=true;
        return stroke.apply(this,args);
      };
      try { hud(); } finally { ctx.fillText=fill;ctx.stroke=stroke; }
      return out;
    };
    return [tipsOn(),BT.push.x,BT.push.y];
  };
"""
ANCHOR = "  return { get phase()"
assert HTML.count(ANCHOR) == 1
HTML = HTML.replace(ANCHOR, HOOK + ANCHOR)


def check(browser, width, height, practice, mirrored):
    page = browser.new_page(viewport=dict(width=width, height=height),
                            is_mobile=True, has_touch=True)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script("window.requestAnimationFrame=()=>0")
    page.route("**/*", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body=HTML)
               if r.request.url == URL else r.abort())
    page.goto(URL)
    tips, x, y = page.evaluate("args=>beltTest(...args)", [practice, mirrored])
    assert tips == practice and (x < width / 2) == mirrored

    def expect(action, *labels, left=None, right=None):
        result = page.evaluate("()=>{const {a,b}=__game.g;" + action + ";return readButtons()}")
        assert result["push"] == list(labels), (action, result)
        assert result["glow"] == ("set" in labels), (action, result)
        if left:
            assert result["hl"] == ["L HAND", left], result
        if right:
            assert result["hr"] == ["R HAND", right], result

    expect("", "PUSH")
    expect("grab('r',0)", "SURGE", "R wait", right="OUT · wait")
    expect("grab('r',GRIP.rampT)", "SURGE", "set", right="OUTSIDE")
    expect("grab('l',0)", "BUMP", "L wait", left="IN · wait")
    expect("grab('r',0)", "BUMP", "wait", left="IN · wait", right="OUT · wait")
    expect("grab('r',1)", "BUMP", "L wait")
    page.touchscreen.tap(x, y)
    assert page.evaluate("!__game.g.b.kz && __game.g.a.thrustCD>0")
    expect("a.thrustCD=0;grab('r',1,.9)", "BUMP", "R slip", right="OUT · slip")
    expect("grab('l',1,.9)", "BUMP", "slip", left="IN · slip", right="OUT · slip")
    expect("grab('r',1,.6)", "BUMP", "L slip")
    expect("grab('l',1);a.d=2", "BUMP", "closer")
    expect("a.d=.7;a.stepT=.1", "BUMP", "plant")
    expect("a.stepT=0;a.lock=.1", "BUMP")
    expect("peerTimers(.2,0)", "BUMP")
    expect("peerTimers(0,.45)", "BUMP")
    expect("peerTimers(0,0)", "BUMP", "set")
    expect("a.lock=0;b.lifted=.3", "BUMP")
    expect("b.lifted=0;a.pushing=true", "BUMP", "pushing")
    expect("a.pushing=false", "BUMP", "set", left="INSIDE", right="OUTSIDE")
    page.touchscreen.tap(x, y)
    assert page.evaluate("__game.g.b.kz?.src==='bump'")
    expect("", "BUMP")
    assert not errors, errors
    page.close()
    print(f"{width}x{height} practice={practice} lefty={mirrored} passed")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for size in [(360, 800), (390, 844), (844, 390)]:
            for practice in (False, True):
                for mirrored in (False, True):
                    check(browser, *size, practice, mirrored)
        browser.close()
