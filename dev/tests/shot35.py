import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}, device_scale_factor=1); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html'); await pg.wait_for_timeout(1200)
        await pg.click('[data-a=quick]'); await pg.wait_for_timeout(400)
        acts = await pg.eval_on_selector_all('#panel [data-a]', "e=>e.map(x=>x.getAttribute('data-a'))"); print(acts)
        await pg.click('[data-a=go]'); await pg.wait_for_timeout(500)
        acts = await pg.eval_on_selector_all('#panel [data-a]', "e=>e.map(x=>x.getAttribute('data-a'))"); print(acts)
        print(await pg.evaluate("__game.phase"))
        for i,t in enumerate([500,1300,1500,2500,3000]):
            await pg.wait_for_timeout(t); print(await pg.evaluate("__game.phase")); await pg.screenshot(path=f'in{i}.png')
        print('errs', errs); await b.close()
asyncio.run(main())
