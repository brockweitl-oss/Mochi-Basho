"""Run with python dev/tests/studio.py using Playwright Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / 'portrait-studio.html').as_uri()


def studio(browser, fragment):
    page = browser.new_page(reduced_motion='reduce')
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.goto(URL + '#' + fragment)
    assert not errors, errors
    page.wait_for_function('!dirty && tris.length > 0')
    return page


def check_color(page, color):
    # Check the actual WebGL mesh attribute, including valid all-zero RGB.
    page.wait_for_function('''(hex) => {
        if (dirty) return false;
        const wanted = rgb(parseInt(hex,16));
        for (let i=6;i<points.length;i+=9) {
            if (wanted.every((v,k)=>points[i+k]===v)) return true;
        }
        return false;
    }''', arg=color, timeout=4000)


with sync_playwright() as pw:
    browser = pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
    p = studio(browser, 'skin=A8632E&build=2&belt=000000')
    assert p.locator('#shape').input_value() == 'Heavy'
    check_color(p, 'A8632E')
    check_color(p, '000000')
    for width, height in [(568, 320), (667, 375), (320, 568), (390, 844), (1280, 800)]:
        p.set_viewport_size(dict(width=width, height=height))
        assert p.evaluate('''() => document.body.scrollHeight <= innerHeight &&
            document.body.scrollWidth <= innerWidth &&
            document.querySelector('canvas').clientWidth > 220'''), (width, height)
    p.locator('#cloth').select_option('Indigo')
    check_color(p, '304470')
    p.locator('#cloth').select_option('custom')
    check_color(p, '000000')
    p.locator('#turn').click()
    canvas = p.locator('canvas')
    canvas.press('ArrowLeft')
    assert p.evaluate('!spin')
    canvas.press('Home')
    assert p.evaluate('angle === 0')
    canvas.press('ArrowRight')
    assert p.evaluate('angle > 0 && gl.getError()===gl.NO_ERROR')
    p.close()
    p = studio(browser, 'skin=%23ff0011&build=2.5&belt=11ff22ff')
    assert p.evaluate("Array.from(document.querySelectorAll('select'),s=>s.value)") == [
        'Stocky', 'Indigo', 'Peach']
    p.close()
    p = studio(browser, 'skin=001fff&build=3&belt=FFFFFF%3Cscript%3E')
    assert p.locator('#shape').input_value() == 'Agile'
    assert p.locator('#cloth').input_value() == 'Indigo'
    check_color(p, '001fff')
    browser.close()
    print('Studio colors, keyboard and five viewports passed')
