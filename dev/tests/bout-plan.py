"""Smoke-test the career corner using a temporary browser save."""
from pathlib import Path
import argparse
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
SETUP = """
window.stageCard = () => {
  mode='career';
  for(const k of ['open','prolskip','pick','sb0','nm0'])career.act(k);
  const c=save.career;
  c.q=null;career.act('schoolskip');
  c.rank={d:6,n:8};c.wk=5;career.act('enter');
  c.t.pre=c.t.i;c.q=null;career.act('tour');
};
"""


def main(shots):
    source=(ROOT/'index.html').read_text(encoding='utf8')
    anchor='  return { get phase()'
    assert source.count(anchor)==1
    source=source.replace(anchor,SETUP+anchor)
    if shots:
        shots.mkdir(parents=True,exist_ok=True)
    with sync_playwright() as pw:
        browser=pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
        for width,height in [(375,812),(844,390),(1280,800)]:
            page=browser.new_page(viewport=dict(width=width,height=height),has_touch=True)
            page.set_default_timeout(25000)
            errors=[]
            page.on('pageerror',lambda exc:errors.append(str(exc)))
            page.route('**/*',lambda r:r.fulfill(content_type='text/html',body=source)
                       if r.request.url=='http://mochi.test/' else r.abort())
            page.goto('http://mochi.test/')
            page.evaluate('stageCard()')

            def tap(action):
                page.locator('[data-a="'+action+'"]').tap()
                assert not errors, errors

            def shot(name):
                if shots:
                    page.screenshot(path=str(shots/f'{name}-{width}.png'))

            before=page.evaluate('JSON.stringify(__game.save.career.t.opp)')
            tap('c:corner')
            tap('c:stance:belt')
            assert page.locator('.corner-picks [aria-pressed=true]').inner_text()=='Inside line'
            assert page.locator('#panel').evaluate('p=>p.scrollWidth<=p.clientWidth+1')
            shot('corner')
            if width==375:
                page.evaluate('__game.save.diff=2')
                tap('c:rehearse')
                page.wait_for_function("__game.phase==='shikiri'")
                assert page.evaluate("__game.g.b.name==='Training partner'")
                rehearsal=page.evaluate("[__game.g.b.skill,__game.g.b.str,__game.g.b.sig]")
                page.keyboard.down('Space')
                page.wait_for_function("__game.sk()?.go!=null")
                page.keyboard.up('Space')
                page.wait_for_function("__game.phase==='bout' && __game.g.a.launched")
                shot('practice')
                page.locator('#pause').tap()
                tap('quitbout')
                assert page.locator('.corner').is_visible()
                assert page.evaluate("__game.save.career.t.i===0 && !__game.save.career.pend")
            tap('c:tour')
            assert before==page.evaluate('JSON.stringify(__game.save.career.t.opp)')
            assert 'Inside line' in page.locator('.prep-link').inner_text()
            shot('card')
            tap('c:fight')
            assert page.evaluate("__game.save.career.pend.corner==='belt'")
            if width==375:
                assert rehearsal==page.evaluate("[__game.g.b.skill,__game.g.b.str,__game.g.b.sig]")
            assert not errors,errors
            page.close()
            print(width, 'career plan passed')
        browser.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--shots',type=Path)
    main(parser.parse_args().shots)
