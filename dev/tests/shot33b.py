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
        await pg.wait_for_timeout(900)
        n=0
        for kind,fx_,fy_ in [('flip',0.8,0.3),('twist',-0.5,-0.8)]:
            for ft in [0.08,0.2,0.3,0.4,0.5,0.9]:
                await pg.evaluate(f"(()=>{{const b=__game.g.b; b.state='fall'; b.fallKind='{kind}'; b.fallSg=1; b.faceSg=-1; b.fdx={fx_}; b.fdy={fy_}; b.fallT={ft}; b.loseT=null; __game.g.endAt=null; b.x=0.6; b.y=0; __game.g.a.x=-0.9; __game.g.a.loseT=null;}})()")
                await pg.screenshot(path=f'f3_{n}.png', clip={'x':100,'y':120,'width':280,'height':200}); n+=1
        print('errs', errs); await b.close()
asyncio.run(main())
