"""Read a bout recap and a milestone choice at phone width without touching a real save."""
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
HOOK = """
  window.checkExchange=()=>{
    mode='quick';startBout(true);phase='bout';sk=null;
    g.startT=1;g.t=1.25;g.ev=[{t:'tachi',w:E}];recordExchange();
    g.t=1.53;g.ev=[{t:'grip',w:P,k:'r'}];recordExchange();
    g.t=2.04;g.ev=[];E.kz={src:'wheel'};recordExchange();recordExchange();
    g.t=2.39;g.ev=[{t:'recover',w:E}];recordExchange();
    g.t=3.06;g.ev=[{t:'punish',w:P}];recordExchange();
    dec={d:{W:P,L:E,kim:'oshidashi'},t:0,shown:false,finishTime:3.21};
    phase='decision';g.t=4.7;announce();result();
  };
  window.checkRival=()=>{
    mode='career';
    const act=k=>career.act(k);
    for(const k of ['open','prolskip','pick','sb1','nm0'])act(k);
    const c=save.career;
    c.q=null;act('schoolskip');
    c.rank={d:2,n:50};
    c.rival.pact={stage:'done',choice:0,kept:true,route:0,work:['degeiko']};
    c.rv=[1,2];
    c.rival.log=[2,1].map(streak=>({y:1,b:0,win:false,kim:'oshidashi',tag:'thrust',streak}));
    c.wk=5;act('enter');
    Object.assign(c.t,{i:6,n:7,w:3,l:3,rivalAt:6,opp:null});
    act('tour');act('fight');career.result(false,'oshidashi');act('tour');
    for(let i=0;i<80;i++){
      const has=k=>panel.querySelector('[data-a="c:'+k+'"]');
      if(c.q?.[0]?.ch==='rivalSaga' && has('ch0'))return;
      const next=['story','ch0','ev0'].find(has);
      if(!next)break;
      act(next);
    }
    throw Error('No rivalry choice');
  };
"""


def test_cards():
    html = (ROOT / "index.html").read_text(encoding="utf8")
    anchor = "  return { get phase()"
    assert html.count(anchor) == 1
    html = html.replace(anchor, HOOK + anchor)
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for case in ["Exchange", "Rival"]:
            page = browser.new_page(viewport={"width": 375, "height": 812}, has_touch=True)
            errors = []
            page.on("pageerror", lambda exc: errors.append(str(exc)))
            page.add_init_script("window.requestAnimationFrame=()=>0")
            page.route("**/*", lambda r: r.fulfill(content_type="text/html", body=html)
                       if r.request.url == "http://mochi.test/" else r.abort())
            page.goto("http://mochi.test/")
            page.evaluate("check" + case + "()")
            if case == "Exchange":
                page.locator(".exchange summary").evaluate("e=>e.click()")
                rows = page.locator(".exchange li")
                assert rows.count() == 6
                assert "2.21s" in rows.last.inner_text()
            else:
                assert "three stones" in page.locator("#panel").inner_text().lower()
                assert page.locator('[data-a="c:ch1"]').is_visible()
            assert page.locator("#panel").evaluate("e=>e.scrollWidth<=e.clientWidth+1")
            assert not errors, errors
            page.close()
            print(case, "passed")
        browser.close()


if __name__ == "__main__":
    test_cards()
