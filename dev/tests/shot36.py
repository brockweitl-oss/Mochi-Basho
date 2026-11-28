import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        trail=[]
        for i in range(40):
            acts = await pg.eval_on_selector_all('#panel:not([hidden]) [data-a]', "e=>e.filter(x=>!x.disabled).map(x=>x.getAttribute('data-a'))")
            if not acts: break
            pick = next((a for a in acts if a=='c:school'), None)
            if pick: 
                await pg.screenshot(path='sc_card.png'); trail.append(pick); await pg.click(f'[data-a="{pick}"]'); break
            pref = [a for a in acts if a.startswith('c:') and a not in ('c:schoolskip',)] or acts
            pick = 'c:prolskip' if 'c:prolskip' in acts else pref[0]
            trail.append(pick); await pg.click(f'[data-a="{pick}"]'); await pg.wait_for_timeout(350)
        print(trail)
        for i in range(30):
            await pg.wait_for_timeout(300); ph = await pg.evaluate("__game.phase")
            sk = await pg.query_selector('#skip:not([hidden])')
            if ph=='shikiri': break
        print('phase', ph, 'skipbtn', await pg.evaluate("document.getElementById('skip').textContent"))
        await pg.screenshot(path='sc_bout.png')
        # force a pass: drive result through the goal hook
        await pg.evaluate("document.getElementById('skip').click()"); await pg.wait_for_timeout(600)
        print('after end', await pg.evaluate("(document.querySelector('#panel h2')||{}).textContent"), 'errs', errs); await b.close()
asyncio.run(main())
