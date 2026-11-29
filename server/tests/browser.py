"""Run against a local ranked server. Two independent browser profiles share one live match."""
import os
from playwright.sync_api import sync_playwright

url = os.environ.get("MOCHI_RANKED_URL", "http://127.0.0.1:8787")
with sync_playwright() as pw:
    browser = pw.chromium.launch(channel="chrome")
    pages = []
    errors = []
    for delay in (0, 40):
        page = browser.new_page(viewport={"width": 390, "height": 780})
        page.on("pageerror", lambda error: errors.append(str(error)))
        # Delay message delivery in both directions on the second connection. Keep
        # WebSocket order, including when the jitter interval changes.
        page.add_init_script("""
        const lag=DELAY;
        window.framesSeen=new Map();
        class DelayedSocket extends WebSocket {
          constructor(...args) { super(...args); this.inAt=0; this.outAt=0; this.n=0; }
          delay(last) {return Math.max(last+0.1, performance.now()+lag+(lag ? (++this.n%5)*3 : 0));}
          send(data) {
            this.outAt=this.delay(this.outAt);
            setTimeout(()=>{if(this.readyState===1)super.send(data)},this.outAt-performance.now());
          }
          set onmessage(fn) {
            super.onmessage=fn && (e=>{
              this.inAt=this.delay(this.inAt);
              setTimeout(()=>{
                const m=JSON.parse(e.data);
                if(m.type==='state') framesSeen.set(m.s.tick,m.s);
                fn(e);
              },this.inAt-performance.now());
            });
          }
        }
        window.WebSocket=DelayedSocket;
        """.replace("DELAY", str(delay)))
        page.goto(url)
        page.locator('[data-a=online]').click()
        page.locator('[data-a=standings]').click()
        page.get_by_text('Finish your first ranked series to appear on the board.').wait_for()
        page.locator('[data-a=ranked]').click()
        pages.append(page)
    for p in pages:
        p.wait_for_function("__game.phase === 'shikiri'")
        p.keyboard.down("Space")
    for p in pages:
        p.wait_for_function("__game.sk()?.go != null")
    for p in pages:
        p.keyboard.up("Space")
    for p in pages:
        p.wait_for_function("__game.phase==='bout' && __game.g.a.launched && __game.g.b.launched")
    p = pages[1]
    p.evaluate("""() => {
      const canvas=document.getElementById('c'), deck=__game.DECK, dev=__game.DEV;
      const y=Math.min(innerHeight-4,deck.y+deck.h-4), x=dev.x+dev.w-4;
      window.testPad=(t,dx=0)=>canvas.dispatchEvent(new PointerEvent(t,{pointerId:73,
        clientX:x+dx,clientY:y,pointerType:'touch',bubbles:true,cancelable:true}));
      testPad('pointerdown');
    }""")
    p.wait_for_function("__game.ptr.get(73)?.role==='pad' && (__game.net.inp?.buttons & 1)")
    p.evaluate("testPad('pointermove',-45); testPad('pointerup',-45)")
    pages[1].keyboard.press("q")
    pages[1].wait_for_function("[...framesSeen.values()].some(s=>s.ack>0)")
    pages[0].wait_for_timeout(500)
    snapshots = [p.evaluate("Object.fromEntries(framesSeen)") for p in pages]
    ticks = sorted(set(snapshots[0]) & set(snapshots[1]), key=int)
    combat = 0
    for tick in ticks:
        a, b = [frames[tick] for frames in snapshots]
        assert a['a'] == b['z'] and a['z'] == b['a'], tick
        assert a['score'] == b['score'][::-1], tick
        combat += a['ph'] == 'bout'
    assert combat > 3
    if os.environ.get("MOCHI_TEST_SERIES"):
        for bout, loser in enumerate((1, 0, 1)):
            if bout:
                for p in pages: p.locator('[data-a=onagain]').click()
                for p in pages:
                    p.wait_for_function("__game.phase==='shikiri'")
                    p.keyboard.down("Space")
                for p in pages: p.wait_for_function("__game.sk()?.go != null")
                for p in pages: p.keyboard.up("Space")
                for p in pages: p.wait_for_function("__game.phase==='bout'")
            pages[loser].keyboard.down("s")
            for p in pages: p.wait_for_function("__game.phase==='result'", timeout=35000)
            pages[loser].keyboard.up("s")
            print("Bout", bout+1, "score", pages[0].evaluate("__game.net.score"), flush=True)
        assert pages[0].get_by_text('Match won', exact=True).is_visible()
        assert pages[1].get_by_text('Match lost', exact=True).is_visible()
        assert pages[0].get_by_text('Rating · 1216').is_visible()
        for p in pages: p.get_by_text('Find next opponent').click()
        for p in pages: p.wait_for_function("__game.phase==='shikiri'")
    pages[1].close()
    pages[0].get_by_text('Your opponent left. You win by forfeit.').wait_for()
    expected = 1231 if os.environ.get('MOCHI_TEST_SERIES') else 1216
    assert pages[0].get_by_text(f'Rating · {expected}').is_visible()
    pages[0].locator('[data-a=standings]').click()
    profile = pages[0].locator('.board-profile')
    profile.wait_for()
    assert 'First Victory' in profile.inner_text() and str(expected) in profile.inner_text()
    assert pages[0].locator('.board-self').count() == 1
    assert not errors, errors
    print(f"{len(ticks)} matching snapshots, {combat} during combat; delayed input acknowledged; forfeit settled.")
    browser.close()
