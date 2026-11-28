import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate('''document.getElementById('panel').innerHTML='<button data-a="lesson:6">x</button>' ''')
        await pg.click('[data-a="lesson:6"]')
        await pg.evaluate("window.__pe=(type,id,x,y)=>{document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',bubbles:true,cancelable:true}));};")
        pe = lambda t,i,x,y: pg.evaluate(f"__pe('{t}',{i},{x},{y})")
        for i in range(30):
            await pg.wait_for_timeout(200)
            if await pg.evaluate("__game.phase")=='shikiri': break
        await pe('pointerdown',1,90,650); await pe('pointerdown',2,300,650)
        for i in range(80):
            await pg.wait_for_timeout(60)
            if await pg.evaluate("!!(__game.sk() && __game.sk().go != null)"): break
        await pg.wait_for_timeout(250); await pe('pointerup',1,90,650); await pe('pointerup',2,300,650)
        out=[]; w=0
        for i in range(90):
            await pg.wait_for_timeout(100)
            st = await pg.evaluate("__game.g ? [__game.phase, !!__game.g.b.wind, __game.g.b.hr.g] : [__game.phase]")
            out.append(st); w += 1 if len(st)>1 and st[1] else 0
        print('winds seen', w)
        print(out[:3], out[-1], errs); await b.close()
asyncio.run(main())
