import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        await pg.evaluate("(()=>{const p=document.getElementById('panel');p.hidden=false;p.innerHTML='<button data-a=\"c:hub\">x</button>'})()"); await pg.click('[data-a="c:hub"]'); trail=[]
        for i in range(20):
            await pg.wait_for_timeout(300)
            if await pg.query_selector('[data-a="c:nmB"]'): break
            acts = await pg.eval_on_selector_all('#panel [data-a]', "e=>e.map(x=>x.getAttribute('data-a'))")
            pick = next((a for a in acts if a in ('c:prolskip','c:sb0')), None) or next((a for a in acts if a.startswith('c:') and a not in ('c:tips',)), acts[0] if acts else None)
            trail.append(pick)
            if not pick: break
            await pg.click(f'[data-a="{pick}"]')
        print('trail', trail)
        await pg.click('[data-a="c:nmB"]'); await pg.click('[data-a="nb:r"]'); n = await pg.inner_text('.nbname'); await pg.click('[data-a="nb:ok"]')
        await pg.wait_for_timeout(500)
        tr=[]
        for i in range(40):
            await pg.wait_for_timeout(250)
            ph = await pg.evaluate("__game.phase")
            if ph in ('walk','shikiri','ritual'): break
            acts = await pg.eval_on_selector_all('#panel:not([hidden]) [data-a]', "e=>e.map(x=>x.getAttribute('data-a'))")
            if i==39 or (tr.count('c:m:degeiko')==1 and tr[-1]=='c:m:degeiko'): print('after', acts)
            pick = (next((a for a in acts if a=='c:m:degeiko'), None) if 'c:m:degeiko' not in tr else None) or (next((a for a in acts if a=='c:plan'), None) if 'c:plan' not in tr else None) or next((a for a in acts if a in ('c:run','c:doweek','c:start')), None) or next((a for a in acts if a.startswith('c:a:')), None) or next((a for a in acts if a in ('c:story','c:go','c:week')), None) or next((a for a in acts if a.startswith('c:') and a not in ('c:tips','c:hub','c:wipe','c:retire','c:names')), None)
            tr.append(pick)
            if not pick: break
            await pg.click(f'[data-a="{pick}"]')
        print('trail', tr[-8:], 'phase', await pg.evaluate("[__game.phase, __game.g && __game.g.b.name, __game.save.career.rival.name]"))
        # lesson drills
        await pg.evaluate("document.getElementById('panel').hidden=false; document.getElementById('panel').innerHTML='<button data-a=\"lesson\">x</button>'")
        print('errs', errs); await b.close()
asyncio.run(main())
