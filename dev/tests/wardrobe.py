"""Run with python dev/tests/wardrobe.py [--shots DIRECTORY]. Needs Playwright Chromium."""
import argparse
from pathlib import Path
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright


DEV = Path(__file__).resolve().parents[1]


def check(browser, url, width, height, shots):
    page = browser.new_page(viewport={"width": width, "height": height},
                            has_touch=width < 1000, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://**/*", lambda route: route.abort())
    page.set_default_timeout(4000)

    def photo(label):
        if shots:
            page.screenshot(path=shots / f"{width}-{label}.png")

    def choose(action):
        button = page.locator(f'[data-a="{action}"]')
        if width < 1000:
            button.tap()
        else:
            button.click()
        assert not errors, errors
        assert page.locator("#panel").evaluate(
            "p => p.scrollWidth <= p.clientWidth + 1"), f"Horizontal overflow after {action}"

    def save():
        return page.evaluate("JSON.parse(localStorage.getItem('mochi-basho-v2'))")

    try:
        page.goto(url)
        photo("title")
        choose("look")
        photo("outfits")
        preview = page.locator("#pv").evaluate("c => c.toDataURL()")
        page.locator(".turn-right").click()
        assert page.locator("#pv").evaluate("c => c.toDataURL()") != preview
        page.locator(".turn-left").click()
        choose("dress:style:1")
        assert page.locator("#pv").evaluate("c => c.toDataURL()") != preview
        choose("dress:save:0")
        outfit = [10, 4, 1, 8, 1, 1, 3]  # Sea spray
        assert save()["outfits"][0] == outfit
        choose("dress:style:5")
        choose("dress:save:2")
        assert save()["outfits"][2] != outfit
        choose("dress:tab:1")
        choose("lk:build:2")
        choose("lk:hair:2")
        choose("lk:mark:1")
        choose("lk:brows:3")
        choose("lk:eyes:2")
        if width > height and width >= 640:
            assert page.locator("#pv").evaluate("""c => {
                const r = c.getBoundingClientRect();
                return r.top >= 0 && r.bottom <= innerHeight;
            }"""), "Preview disappeared while editing eyes"
        choose("lk:skin:3")
        choose("lk:blush:x")
        photo("wrestler")
        choose("dress:tab:2")
        choose("lk:pattern:2")
        choose("lk:belt:9")
        choose("lk:wraps:3")
        photo("belt")
        choose("dress:tab:1")
        link = page.locator(".studio-link")
        assert link.get_attribute("href") == "dev/portrait-studio.html#belt=317a86&skin=d9a06c&build=2"
        assert link.get_attribute("target") == "_blank"
        choose("dress:tab:3")
        choose("lk:apc:3")
        choose("lk:pat:4")
        assert page.locator('[data-a="lk:em:12"]').is_disabled()
        photo("apron")
        page.reload()
        choose("look")
        assert save()["look"]["belt"] == 9
        choose("dress:wear:0")
        look = save()["look"]
        keys = ["belt", "trait", "pattern", "apc", "em", "pat", "fr"]
        assert [look[key] for key in keys] == outfit
        assert [look[key] for key in ["build", "eyes", "skin", "blush"]] == [2, 2, 3, 0]
        assert [look[key] for key in ["hair", "mark", "brows", "wraps"]] == [2, 1, 3, 3]
        photo("restored")
        choose("title")
        choose("quick")
        photo("match")
        choose("go")
        page.wait_for_function("() => !!window.__game?.g?.a")
        player = page.evaluate("""() => {
            const {color, trait, pattern, skin, wideK, eyes, blush} = __game.g.a;
            return [color, trait, pattern, skin, wideK, eyes, blush];
        }""")
        assert player == ["#1f395f", "leaf", 1, "#d9a06c", 1.07, 2, 0], player
        assert page.evaluate("() => {const w=__game.g.a; return [w.hair,w.mark,w.brows,w.wraps]}") == [2,1,3,3]
        page.wait_for_function("() => ['ritual','shikiri'].includes(__game.phase)", timeout=15000)
        if page.evaluate("__game.phase") == "ritual":
            page.locator("#skip").click()
            page.wait_for_function("() => __game.phase === 'shikiri'", timeout=10000)
        photo("ring")
        assert not errors, errors
        print(f"{width}x{height} wardrobe passed")
    except Exception:
        photo("failure")
        print(f"{width}x{height} browser errors", errors)
        raise
    finally:
        page.close()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--shots", type=Path)
    shots = parser.parse_args().shots
    if shots:
        shots.mkdir(parents=True, exist_ok=True)
    with TemporaryDirectory() as folder, sync_playwright() as pw:
        # Test current source without overwriting a published build or a real save.
        path = Path(folder) / "index.html"
        parts = ["head.html", "sim.js", "career.js", "ui.js", "tail.html"]
        path.write_bytes(b"".join((DEV / part).read_bytes() for part in parts))
        browser = pw.chromium.launch()
        for size in [(390, 844), (1440, 900), (844, 390), (667, 375), (640, 360)]:
            check(browser, path.as_uri(), *size, shots)
        browser.close()


if __name__ == "__main__":
    main()
