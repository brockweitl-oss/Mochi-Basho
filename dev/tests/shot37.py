import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        pg = await b.new_page(viewport={'width':390,'height':780}); errs=[]
        pg.on('pageerror', lambda e: errs.append(str(e)))
        await pg.goto('http://localhost:8765/index.html?fight=abcd'); await pg.wait_for_timeout(1200)
        print(await pg.evaluate("document.querySelector('#panel h2').textContent"), await pg.evaluate("location.search"), await pg.evaluate("__game.net.inv"), errs); await b.close()
asyncio.run(main())
