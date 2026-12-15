"""Run with python dev/tests/modelcheck.py using Playwright Chromium."""
from pathlib import Path

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
PARTS = ["head.html", "sim.js", "career.js", "ui.js", "tail.html"]

# Capture the projected joints in the real renderer, including the clay clearance
# and the winner's throw motion. The hook lives only in this test page.
PROBE = """
  window.inspectLooks = () => {
    const local = lookCfg(), packet = peerLook(local);
    const remote = cfgOf({lk:packet}), older = cfgOf({lk:packet.slice(0,11)});
    if (remote.pref!=='r'||cfgOf({lk:packet,pref:'l'}).pref!=='l'||cfgOf({lk:packet,pref:'bad'}).pref!=='r')
      throw Error('Casual grip preference not transported correctly');
    const fields = f => [f.frameShape,f.faceCut,f.hairTone,f.wraps,f.wideK];
    startBout(true); phase='bout'; sk=null;
    return [local,remote,older,P].map(fields);
  };
  window.inspectPose = () => {
    function sample(name,t,dir){
      const side = dir>0 ? 'r':'l';
      Object.assign(P,{state:'stand',x:-.43*dir,y:.05,face:dir>0?.17:Math.PI-.17,
        last:{act:name,t:g.t,throwK:side},ft:null,launched:true});
      Object.assign(E,{state:'fall',x:.43*dir,y:-.05,face:dir>0?Math.PI+.17:-.17,
        fallKind:FALLOF[name],fallTech:name,fallSg:dir,fdx:dir*.8,fdy:.6,fallT:t,ft:null});
      drawPair(1/60);
      const joints={};
      for(const {cap} of E.pose.fall.items){
        if(!cap)continue;
        const xyz=([x,y,z])=>[dir*x,y,z];
        joints[(cap.leg?'leg':'arm')+cap.s*dir]=[
          ...xyz(cap.a),...xyz(cap.j),...xyz(cap.b),
          ...(cap.leg?xyz(cap.toe):[cap.open])];
      }
      return joints;
    }
    let comparisons=0;
    for(const name of ['ipponzeoi','uwatenage','slap','kakenage','tsukite','sabaori','tottari']){
      for(const t of [0,.08,.16,.24,.32,.51]){
        const a=sample(name,t,1),b=sample(name,t,-1);
        for(const limb of ['leg1','leg-1','arm1','arm-1']){
          if(!a[limb].every((v,i)=>Math.abs(v-b[limb][i])<1e-6))
            throw new Error(name+' at '+t+' mirrored '+limb);
          comparisons++;
        }
        if(t>=.32 && name==='slap' && (a.arm1[9]!==1||a['arm-1'][9]!==1))
          throw new Error('closed palm on a face-first landing');
        if(t>=.32 && name==='tottari' && a.arm1[9]!==0)
          throw new Error('opened trapped arm');
      }
    }
    return comparisons;
  };
"""


def main():
    source = "".join((DEV / part).read_text(encoding="utf8") for part in PARTS)
    anchor = "  return { get phase()"
    assert source.count(anchor) == 1
    source = source.replace(anchor, PROBE + anchor)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        url = "http://mochi.test/"
        page.route("**/*", lambda route: route.fulfill(body=source, content_type="text/html")
                   if route.request.url == url else route.abort())
        page.goto(url)
        page.set_default_timeout(4000)

        def click(item):
            page.locator(f'[data-a="{item}"]').click()
            assert not errors, errors

        page.evaluate("""localStorage.setItem('mochi-basho-v2',
            JSON.stringify({day:1, look:{belt:500, skin:-1, build:7}}))""")
        page.reload()
        click("look")
        click("dress:tab:1")
        assert page.locator(".studio-link").get_attribute("href").endswith(
            "#belt=f08a24&skin=f7d3ad&build=0")
        for key, value in [("frameShape", 1), ("faceCut", 3), ("hairTone", 2), ("build", 2)]:
            before = page.locator("#pv").evaluate("c=>c.toDataURL()")
            click(f"lk:{key}:{value}")
            assert page.locator("#pv").evaluate("c=>c.toDataURL()") != before, key
        click("dress:tab:2")
        click("lk:wraps:3")
        click("dress:tab:0")
        click("dress:capture:1")
        click("dress:tab:1")
        click("lk:hairTone:0")
        click("lk:frameShape:0")
        click("dress:tab:2")
        click("lk:wraps:0")
        page.reload()
        click("look")
        click("dress:restore:1")
        assert page.evaluate("__game.save.look.wraps") == 3
        assert page.evaluate("__game.save.look.hairTone") == 2
        expected = [1, 3, 2, 3, 1.07]
        assert page.evaluate("inspectLooks()") == [expected,expected,[0,0,0,3,1.07],expected]
        assert page.evaluate("inspectPose()") == 168
        assert not errors, errors
        browser.close()
        print("Full looks, peer compatibility, contact poses and 168 mirrored limbs passed.")


if __name__ == "__main__":
    main()
