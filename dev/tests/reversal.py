"""Play the five-attempt timing drill against the built game in Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright


def play(page):
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("https://**/*", lambda route: route.abort())
    page.set_default_timeout(6000)
    page.goto((Path(__file__).resolve().parents[2] / "index.html").as_uri())

    def choose(action):
        page.locator(f'[data-a="{action}"]').click()

    choose("practice")
    choose("rimTrial")
    expected = ["Reversed", "Too early", "Too late", "Reversed", "Reversed"]
    for i, result in enumerate(expected):
        page.wait_for_function(f"__game.g?.trial.scores.length === {i} && !__game.g.trial.outcome")
        if result != "Too early":
            page.wait_for_function("__game.g.a.plantReady")
        if result != "Too late":
            page.keyboard.down("d")
        page.wait_for_function("!!__game.g?.trial.outcome")
        page.keyboard.up("d")
        actual = page.evaluate("__game.g.trial.outcome")
        assert result == actual, (i, result, actual, errors)
    page.get_by_text("3 of 5 reversed", exact=True).wait_for()
    page.reload()
    choose("practice")
    assert "3 / 5" in page.locator('[data-a="rimTrial"]').inner_text()
    choose("freePractice")
    page.wait_for_function("__game.phase === 'shikiri'")
    assert not page.evaluate("!!__game.g.trial")
    assert not errors, errors
    print("Five attempts, personal best and free practice passed")


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch()
        play(browser.new_page(viewport={"width": 1280, "height": 780}))
        browser.close()
