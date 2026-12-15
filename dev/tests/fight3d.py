"""Run python dev/tests/fight3d.py against the built index.html in Chromium."""
from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[2] / "index.html").as_uri()

# Observe the actual layer composited into the game, not the portrait studio
# or a WebGL capability check. Sample during drawImage before GL discards it.
PROBE = """
const contexts = new WeakMap();
for (const type of [HTMLCanvasElement, OffscreenCanvas]) {
  const get = type.prototype.getContext;
  type.prototype.getContext = function(kind, ...args) {
    const ctx = get.call(this, kind, ...args);
    if (ctx && kind.includes('webgl')) contexts.set(this, ctx);
    return ctx;
  };
}
const sample = document.createElement('canvas');
sample.width = 96;
sample.height = 64;
const pen = sample.getContext('2d', {willReadFrequently:true});
const draw = CanvasRenderingContext2D.prototype.drawImage;
const probe = window.fightProbe = {frames:0, hashes:new Set(), lost:false};
CanvasRenderingContext2D.prototype.drawImage = function(src, ...args) {
  const result = draw.call(this, src, ...args);
  const gl = contexts.get(src);
  if (gl && this.canvas.id === 'c' && window.__game?.phase === 'bout' &&
      !gl.isContextLost() && __game.g.t !== probe.time) {
    probe.gl = gl;
    probe.time = __game.g.t;
    probe.frames++;
    if (probe.hashes.size < 3) {
      pen.clearRect(0,0,96,64);
      draw.call(pen,src,0,0,96,64);
      const pixels = pen.getImageData(0,0,96,64).data;
      let hash = 0, visible = 0;
      for (let i=0; i<pixels.length; i+=4) {
        if (pixels[i+3] < 64) continue;
        visible++;
        hash = Math.imul(hash ^ i ^ (pixels[i]<<16 | pixels[i+1]<<8 | pixels[i+2]), 16777619);
      }
      if (visible > 24) probe.hashes.add(hash);
    }
  }
  return result;
};
"""


def start_touch_bout(page, cdp):
    # Free practice uses the live shikiri, physics and rendering loop without
    # a random opponent ending the bout during the rotation or loss checks.
    page.locator('[data-a="practice"]').tap()
    page.locator('[data-a="freePractice"]').tap()
    page.wait_for_function("__game.phase === 'shikiri'")
    fists = page.evaluate("""() => {
        const {DEV, DECK} = __game;
        return [0.27, 0.73].map((f,id) =>
          ({id, x:DEV.x+DEV.w*f, y:DECK.y+DECK.h/2}));
    }""")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": fists})
    page.wait_for_function("__game.ptr.size === 2 && __game.sk()?.go != null")
    cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    page.wait_for_function("""__game.phase === 'bout' && __game.ptr.size === 0 &&
        __game.g.a.launched && __game.g.b.launched && __game.g.contactT >= 0""")


def check_live(page, model):
    start = page.evaluate("__game.g.t")
    page.wait_for_function("""([model,start]) => __game.phase === 'bout' &&
        document.querySelector('#c').dataset.models === model && __game.g.t > start + .12
    """, arg=[model, start])
    if model == "3d":
        page.wait_for_function("fightProbe.hashes.size === 3")


def run(browser, model):
    page = browser.new_page(viewport={"width": 390, "height": 844},
                            device_scale_factor=2, is_mobile=True, has_touch=True)
    page.set_default_timeout(30000)
    errors = []
    page.on("pageerror", lambda exc: errors.append(str(exc)))
    page.route("https://**/*", lambda route: route.abort())
    page.add_init_script(PROBE)
    cdp = page.context.new_cdp_session(page)
    try:
        page.goto(URL)
        start_touch_bout(page, cdp)
        check_live(page, model)
        page.set_viewport_size({"width": 844, "height": 390})
        page.wait_for_function("""innerWidth === 844 && __game.SCR.h > 0 &&
            __game.SCR.w > __game.SCR.h && __game.BT.push.x > 422""")
        page.evaluate("fightProbe.hashes.clear()")
        check_live(page, model)

        if model == "3d":
            # Exercise both button and gesture mapping on the resized deck.
            # Check the simulation, not just the pointer overlay.
            page.wait_for_function("__game.g.a.thrustCD <= 0 && __game.g.a.stagger <= 0")
            push = page.evaluate("__game.BT.push")
            before = page.evaluate("__game.g.t")
            page.touchscreen.tap(push["x"], push["y"])
            page.wait_for_function("""t => __game.g.a.last?.t >= t &&
                ['thrust','gaburi'].includes(__game.g.a.last.act)""", arg=before)
            hand = page.evaluate("__game.BT.hl")
            point = {"id": 1, "x": hand["x"], "y": hand["y"]}
            cdp.send("Input.dispatchTouchEvent", {"type":"touchStart","touchPoints":[point]})
            point["x"] += 64
            cdp.send("Input.dispatchTouchEvent", {"type":"touchMove","touchPoints":[point]})
            cdp.send("Input.dispatchTouchEvent", {"type":"touchEnd","touchPoints":[]})
            page.wait_for_function("__game.g.a.hl.shoot > 0")
            check_live(page, model)
            page.evaluate("""() => {
                const gl = fightProbe.gl;
                const ext = gl.getExtension('WEBGL_lose_context');
                if (!ext) throw Error('WEBGL_lose_context unavailable');
                gl.canvas.addEventListener('webglcontextlost', () => fightProbe.lost = true,
                                           {once:true});
                ext.loseContext();
            }""")
            page.wait_for_function("fightProbe.lost")
            check_live(page, "classic")
        else:
            assert page.evaluate("fightProbe.frames") == 0

        # Check that the resized controls still receive a real touch in fallback.
        push = page.evaluate("__game.BT.push")
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [
            {"x": push["x"], "y": push["y"], "id": 1}]})
        page.wait_for_function("[...__game.ptr.values()].some(p => p.btn === 'push')")
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        check_live(page, "classic")
        assert page.evaluate("__game.ptr.size") == 0
        assert not errors, errors
        print(f"{model}: touch launch, contact, rotation and classic controls passed")
    except Exception:
        print(model, errors, page.evaluate("""() => ({
            phase: window.__game?.phase, models: document.querySelector('#c')?.dataset.models,
            frames: fightProbe.frames, samples: fightProbe.hashes.size, lost: fightProbe.lost
        })"""))
        raise
    finally:
        page.close()


if __name__ == "__main__":
    with sync_playwright() as pw:
        for model, flag in [("classic", "--disable-webgl"), ("3d", "--enable-unsafe-swiftshader")]:
            browser = pw.chromium.launch(args=[flag])
            try:
                run(browser, model)
            finally:
                browser.close()
