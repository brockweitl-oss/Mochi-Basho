"""Exercise Slip & Strike with keyboard and touch against the in-memory build."""
from pathlib import Path

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]
HTML = "".join((DEV / part).read_text(encoding="utf-8") for part in
               ("head.html", "sim.js", "career.js", "ui.js", "tail.html"))
URL = "http://localhost/slip-drill"

# Drive only the game's animation clock. Slow machines can then exercise the
# real input handlers inside a 200 ms window without racing browser rendering.
CLOCK = """
const raf = window.requestAnimationFrame.bind(window);
let nextFrame, now = 0;
window.requestAnimationFrame = fn => {
  if (fn.name !== 'frame') return raf(fn);
  nextFrame = fn;
};
window.advance = until => {
  for (let i = 0; i < 150; i++) {
    nextFrame(now += 40);
    if (until(__game.g)) return;
  }
  throw Error('Timed out: ' + until + ' ' + JSON.stringify(__game.g?.trial));
};
"""


def play(browser, mobile):
    spec = dict(viewport={"width": 375, "height": 812}, is_mobile=True,
                has_touch=True) if mobile else dict(viewport={"width": 1280, "height": 780})
    page = browser.new_page(**spec)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.add_init_script(CLOCK)
    page.route("**/*", lambda r: r.fulfill(content_type="text/html; charset=utf-8", body=HTML)
               if r.request.url == URL else r.abort())
    page.set_default_timeout(10000)
    page.goto(URL)
    cdp = page.context.new_cdp_session(page)

    def choose(action):
        button = page.locator(f'[data-a="{action}"]')
        button.tap() if mobile else button.click()

    def advance(condition="true"):
        page.evaluate(f"advance(g => {condition})")

    def step(direction):
        if mobile:
            x, y = page.evaluate("[__game.STK.x, __game.STK.y]")
            dx, dy = {"w": (0, -55), "s": (0, 55), "a": (-55, 0)}[direction]
            for event, points in (("touchStart", [{"x": x, "y": y}]),
                                  ("touchMove", [{"x": x+dx, "y": y+dy}]),
                                  ("touchEnd", [])):
                cdp.send("Input.dispatchTouchEvent", {"type": event, "touchPoints": points})
                advance()
        else:
            page.keyboard.down("Shift")
            page.keyboard.down(direction)
            advance()
            page.keyboard.up(direction)
            page.keyboard.up("Shift")

    def strike():
        if mobile:
            page.touchscreen.tap(*page.evaluate("[__game.BT.push.x, __game.BT.push.y]"))
        else:
            page.keyboard.press("Space")

    advance()
    choose("practice")
    choose("slipTrial")
    expected = ["Clean counter", "Stepped too early", "Step up or down",
                "Slipped", "Clean counter"]
    for i, result in enumerate(expected):
        advance(f"g.trial.scores.length === {i} && !g.trial.outcome")
        if i != 1:
            advance("g.b.wind && g.b.wind.dur - g.b.wind.t <= .19")
        step(["w", "s", "a", "w", "s"][i])
        if result == "Clean counter":
            advance("g.trial.slipped != null || g.trial.outcome")
            assert page.evaluate("__game.g.b.kz?.src === 'slip'"), (i, errors)
            advance("g.t - g.trial.slipped >= .12")
            strike()
        advance("g.trial.outcome")
        actual = page.evaluate("__game.g.trial.outcome")
        assert actual.startswith(result), (mobile, i, actual, result, errors)
        if i == 3:
            strike()
            advance()
            assert page.evaluate("__game.g.trial.scores[3]") == actual
    advance("!g")
    page.get_by_text("2 of 5 countered", exact=True).wait_for()
    choose("slipTrial")
    assert page.evaluate("__game.g.trial.slip && !__game.g.trial.scores.length")
    advance("g.trial.outcome")
    assert page.evaluate("__game.g.trial.outcome").startswith("Missed")
    page.get_by_text("Exit practice", exact=True).click()
    page.reload()
    advance()
    choose("practice")
    assert "2 / 5" in page.locator('[data-a="slipTrial"]').inner_text()
    assert "0 / 5" in page.locator('[data-a="rimTrial"]').inner_text()
    choose("freePractice")
    advance("__game.phase === 'shikiri'")
    assert not page.evaluate("!!__game.g.trial")
    assert not errors, errors
    print("Touch" if mobile else "Keyboard", "passed", flush=True)
    page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        for mobile in (False, True):
            play(browser, mobile)
        browser.close()
