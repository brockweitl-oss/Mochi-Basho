import asyncio
from playwright.async_api import async_playwright
JS = "window.__pe=(type,id,x,y)=>{document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',bubbles:true,cancelable:true}));};"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}, device_scale_factor=2); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200); await pg.evaluate(JS)
        await pg.click('[data-a=quick]'); await pg.wait_for_timeout(400)
        acts = await pg.eval_on_selector_all('#panel [data-a]', "e=>e.map(x=>x.getAttribute('data-a'))"); print(acts[:6])
        await pg.click(f'[data-a="{acts[0]}"]')
        for i in range(60):
            await pg.wait_for_timeout(300)
            ph = await pg.evaluate("__game.phase")
            if ph=='shikiri': break
            sk = await pg.query_selector('#skip:not([hidden])')
            if sk: await sk.click()
        pe = lambda t,i,x,y: pg.evaluate(f"__pe('{t}',{i},{x},{y})")
        await pe('pointerdown',1,90,650); await pe('pointerdown',2,300,650)
        for i in range(80):
            await pg.wait_for_timeout(60)
            if await pg.evaluate("!!(__game.sk() && __game.sk().go != null)"): break
        await pg.wait_for_timeout(250); await pe('pointerup',1,90,650); await pe('pointerup',2,300,650)
        await pg.wait_for_timeout(700); shot=False
        for i in range(120):
            await pg.wait_for_timeout(80)
            st = await pg.evaluate("(()=>{const g=__game.g;return g?[__game.phase, !!g.b.wind, !!g.a.wind]:[__game.phase]})()")
            if st[0]!='bout': break
            if len(st)>1 and st[1] and not shot: await pg.screenshot(path='rd1.png'); shot=True
        print('phase', st, 'shot', shot, 'errs', errs); await pg.screenshot(path='rd2.png'); r0 = await pg.evaluate("(()=>{const g=__game.g;for(const w of [g.a,g.b]){w.hr.g=true;w.hr.reach=1;w.hl.g=true;w.hl.reach=1;}return __game.phase})()")
        print('phase', st, 'shot', shot, 'errs', errs); await pg.screenshot(path='rd2.png'); await pg.wait_for_timeout(3200)
        print('phase', st, 'shot', shot, 'errs', errs); await pg.screenshot(path='rd2.png'); print('GRIPS', r0, await pg.evaluate("(()=>{const g=__game.g;return [__game.phase,g.a.hr.g,g.a.hl.g,g.b.hr.g,g.b.hl.g,g.a.hr.reach]})()"))
        print('phase', st, 'shot', shot, 'errs', errs); await pg.screenshot(path='rd2.png'); await b.close()
asyncio.run(main())
