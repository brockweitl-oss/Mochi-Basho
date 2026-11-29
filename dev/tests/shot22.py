import asyncio
import os
from playwright.async_api import async_playwright
MOCK = """(() => { const bc = new BroadcastChannel('mockpeer'); const reg = new Set();
 class Conn { constructor(peer, other, id){ this.peer=peer; this.other=other; this.id=id; this.open=false; this.h={}; } on(e,f){ this.h[e]=f; } send(d){ window.__max=Math.max(window.__max||0, JSON.stringify(d).length); bc.postMessage({to:this.other, from:this.peer.id, cid:this.id, d}); } close(){ this.open=false; } fire(e,a){ this.h[e]&&this.h[e](a); } }
 class Peer { constructor(id){ this.id=id||('r'+Math.random().toString(36).slice(2)); this.h={}; this.conns={}; window.__peer=this; setTimeout(()=>{ this.fire('open', this.id); }, 50);
   bc.addEventListener('message', ev => { const m=ev.data; if (m.to!==this.id) return; if (m.hello) { const c=new Conn(this, m.from, m.cid); c.open=true; this.conns[m.cid]=c; this.fire('connection', c); setTimeout(()=>{ c.fire('open'); bc.postMessage({to:m.from, from:this.id, cid:m.cid, ack:1}); }, 20); return; } const c=this.conns[m.cid]; if (!c) return; if (m.ack) { c.open=true; c.fire('open'); return; } c.fire('data', m.d); }); }
   on(e,f){ this.h[e]=f; } fire(e,a){ this.h[e]&&this.h[e](a); }
   connect(id){ const cid=Math.random().toString(36).slice(2); const c=new Conn(this, id, cid); this.conns[cid]=c; bc.postMessage({to:id, from:this.id, cid, hello:1}); return c; } destroy(){} }
 window.Peer = Peer; })();"""

JS = "window.__pe=(type,id,x,y)=>{document.getElementById('c').dispatchEvent(new PointerEvent(type,{pointerId:id,clientX:x,clientY:y,pointerType:'touch',bubbles:true,cancelable:true}));};"
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(channel='chrome', args=['--no-sandbox'])
        ctx = await b.new_context(viewport={'width':390,'height':780}, device_scale_factor=2)
        await ctx.add_init_script(MOCK); await ctx.route('**/peerjs.min.js', lambda r: r.fulfill(status=200, content_type='application/javascript', body='//'))
        T = await ctx.new_page(); errs=[]; T.on('pageerror', lambda e: errs.append(str(e))); T.on('console', lambda m: errs.append(m.text) if m.type=='error' else None)
        await T.set_viewport_size({'width':800,'height':800})
        await T.route('**/twin.html', lambda route: route.fulfill(content_type='text/html', body='<style>*{margin:0;border:0}iframe{width:390px;height:780px}</style><iframe id="fa" src="/index.html"></iframe><iframe id="fb" src="/index.html"></iframe>'))
        await T.goto(os.environ.get('MOCHI_TEST_URL', 'http://localhost:8765') + '/twin.html'); await T.wait_for_timeout(1500)
        A = T.frame_locator('#fa'); B = T.frame_locator('#fb')
        A = await (await T.query_selector('#fa')).content_frame(); B = await (await T.query_selector('#fb')).content_frame()
        for pg in (A,B): await pg.evaluate(JS)
        await A.evaluate("__game.save.h2h = { Earlier: [3, 2] }")
        await A.click('[data-a=online]'); assert 'Earlier 3–2' in await A.inner_text('#panel'); await A.click('[data-a=onhost]'); await T.wait_for_timeout(600)
        code = (await A.inner_text('.code4.big')).strip(); print('code', code)
        await B.click('[data-a=online]'); await B.fill('#oncode', code); await B.click('[data-a=onjoin]')
        await T.wait_for_timeout(2500)
        print('A', await A.evaluate("[__game.phase, __game.g && __game.g.b.name]"), 'B', await B.evaluate("[__game.phase, __game.g && __game.g.a.name]"))
        for i in range(30):
            if await A.evaluate("__game.phase")=='shikiri': break
            await T.wait_for_timeout(150)
        pe = lambda pg,t,i,x,y: pg.evaluate(f"__pe('{t}',{i},{x},{y})")
        await pe(A,'pointerdown',1,90,650); await pe(A,'pointerdown',2,300,650); await pe(B,'pointerdown',1,90,650); await pe(B,'pointerdown',2,300,650)
        for i in range(60):
            await T.wait_for_timeout(60)
            if await A.evaluate("!!(__game.sk() && __game.sk().go != null)"): break
        await T.wait_for_timeout(300)
        await pe(A,'pointerup',1,90,650); await pe(A,'pointerup',2,300,650); await pe(B,'pointerup',1,90,650); await pe(B,'pointerup',2,300,650)
        await T.wait_for_timeout(800)
        print('launch A', await A.evaluate("[__game.phase, __game.g.a.launched, __game.g.b.launched]"), 'B sees', await B.evaluate("[__game.phase, __game.g.a.launched, __game.g.b.launched]"))
        BT = await B.evaluate("__game.BT"); STK = await B.evaluate("__game.STK")
        await pe(B,'pointerdown',5,STK['x'],STK['y']); await pe(B,'pointermove',5,STK['x']-40,STK['y'])
        for k in ['hr','hl']:
            await pe(B,'pointerdown',6,BT[k]['x'],BT[k]['y']); await T.wait_for_timeout(80); await pe(B,'pointerup',6,BT[k]['x'],BT[k]['y'])
        await T.wait_for_timeout(1500)
        print('big', await A.evaluate("window.__big||0"), await B.evaluate("window.__big||0"))
        print('dbg', await A.evaluate("JSON.stringify(__game.net ? {r:__game.net.role,ls:__game.net.lastSeq} : 'nonet')"), await B.evaluate("JSON.stringify(__game.net ? {r:__game.net.role,seq:__game.net.seq,acts:__game.net.acts.length,gbid:__game.net.gbid} : 'nonet')"))
        print('host sees guest', await A.evaluate("(()=>{const e=__game.g.b;return {want:[e.hl.want,e.hr.want], g:[e.hl.g,e.hr.g], sx:+e.sx.toFixed(2), x:+e.x.toFixed(2)}})()"))
        print('guest sees itself', await B.evaluate("(()=>{const e=__game.g.b;return {g:[e.hl.g,e.hr.g], x:+e.x.toFixed(2)}})()"))
        await T.screenshot(path='o1.png')
        for i in range(80):
            if await A.evaluate("__game.phase")!='bout': break
            await pe(B,'pointerdown',8,BT['push']['x'],BT['push']['y']); await T.wait_for_timeout(50); await pe(B,'pointerup',8,BT['push']['x'],BT['push']['y']); await T.wait_for_timeout(150)
        await pe(B,'pointerup',5,STK['x']-40,STK['y'])
        if await A.evaluate("__game.phase") == 'bout':
            await A.evaluate("__game.g.b.x = 500")
        again = '[data-a=onagain]'
        for pg in (A, B): await pg.wait_for_selector(again, timeout=30000)
        async def advance(first, second, label):
            old_id = await A.evaluate('__game.net.bid')
            await first.click(again)
            await second.wait_for_function("(label) => document.querySelector('[data-a=onagain]')?.textContent === label", arg=label)
            assert await first.locator(again).is_disabled()
            assert await A.evaluate('__game.net.bid') == old_id
            await second.click(again)
            await B.wait_for_function('__game.net.gbid > ' + str(old_id))

        async def finish(host_win):
            for pg in (A, B):
                await pg.wait_for_function("__game.phase === 'shikiri'")
                await pe(pg,'pointerdown',1,90,650)
                await pe(pg,'pointerdown',2,300,650)
            await A.wait_for_function('__game.sk()?.go != null')
            await T.wait_for_timeout(300)
            for pg in (A, B):
                await pe(pg,'pointerup',1,90,650)
                await pe(pg,'pointerup',2,300,650)
            await A.wait_for_function("__game.phase === 'bout' && __game.g.a.launched && __game.g.b.launched")
            if host_win is None:
                old_id = await A.evaluate('__game.net.bid')
                await A.evaluate('__game.g.a.x=-500; __game.g.b.x=500')
                await B.wait_for_function('__game.net.gbid > ' + str(old_id))
                return
            await T.wait_for_timeout(1000)
            await A.evaluate('__game.g.' + ('b' if host_win else 'a') + '.x = 500')
            for pg in (A, B): await pg.wait_for_selector(again, timeout=30000)

        async def check_score(host, guest, matches):
            for pg in (A, B):
                assert await pg.evaluate('__game.net.score') == [host, guest]
                text = await pg.locator('#panel h1').inner_text()
                assert text.startswith('Match' if max(host, guest) == 2 else 'Bout'), text
                total = await pg.evaluate("Object.values(__game.save.h2hSeries || {}).reduce((n,r)=>n+r[0]+r[1],0)")
                assert total == matches, (total, matches)
        first_win = await A.evaluate('__game.net.score[0] === 1')
        await check_score(int(first_win), int(not first_win), 0)
        await advance(B, A, 'Start next bout')
        await finish(None)
        for pg in (A, B): assert await pg.evaluate('__game.net.score') == [int(first_win), int(not first_win)]
        await finish(first_win)
        await check_score(2 * int(first_win), 2 * int(not first_win), 1)
        await advance(A, B, 'Accept rematch')
        assert await B.evaluate('__game.net.score') == [0, 0]
        for i, (host_win, score) in enumerate([(True, (1,0)), (False, (1,1)), (False, (1,2))]):
            if i: await advance(A, B, 'Start next bout')
            await finish(host_win)
            await check_score(*score, 1 + int(i == 2))
        await A.click('#replay')
        await A.wait_for_function("__game.phase === 'result'")
        await T.wait_for_timeout(400)
        await check_score(1, 2, 2)
        assert await A.evaluate('__game.save.h2h.Earlier') == [3, 2]
        print('Verified sweep, fresh series, deciding third bout and two match records.')
        print('big presence', await A.evaluate("[window.__big||0, window.__max]"), await B.evaluate("window.__big||0"))
        print('errors', errs); await b.close()
asyncio.run(main())
