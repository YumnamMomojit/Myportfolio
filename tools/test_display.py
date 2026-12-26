"""Smoke tests for the display controls in an isolated practice session."""
import os
from pathlib import Path
from tempfile import TemporaryDirectory
from playwright.sync_api import sync_playwright, expect
from test_lab import host

CHANNEL = "https://www.youtube.com/@techwithyumnam?sub_confirmation=1"


def test_views(browser, base, denied):
    page = browser.new_page(viewport={"width": 774, "height": 632})
    errors = []
    page.on("pageerror", lambda error: (print(error,flush=True), errors.append(str(error))))
    page.add_init_script("""localStorage.setItem('cloud-island-settings-v1',
        JSON.stringify({quality:'low', muted:true}));""")
    page.set_default_timeout(45000)
    expect.set_options(timeout=25000)
    page.route("https://**/*", lambda route: route.abort())
    if denied:
        page.add_init_script("""Element.prototype.requestFullscreen = function () {
            return Promise.reject(new DOMException('Denied by host', 'NotAllowedError'));
        };""")
    exit_label = "Exit full window" if denied else "Exit full screen"
    marker = "html.game-pane" if denied else "html:fullscreen"
    node = page.locator

    def check_channel():
        link = node(".channel-link:visible")
        expect(link).to_have_attribute("href", CHANNEL, timeout=35000)
        expect(link).to_have_attribute("target", "_blank")
        expect(link).to_be_visible(timeout=35000)

    def capture(name):
        if os.getenv("DISPLAY_SHOTS"):
            page.screenshot(path=Path(os.environ["DISPLAY_SHOTS"]) / (name + ".png"))

    page.goto(base + "/island.html?race=practice", wait_until="domcontentloaded")
    expect(node("#race-display")).to_be_visible(timeout=35000)
    check_channel()
    capture("entry")
    page.fill("#agent-name", "Fenix")
    expect(node(marker)).to_have_count(0)
    page.click("#race-display")
    expect(node(marker)).to_have_count(1)
    expect(node("#race-display")).to_have_accessible_name(exit_label)
    page.click("#race-start")
    expect(node("#btn-full")).to_be_visible()
    expect(node(marker)).to_have_count(1)
    expect(node("#race-count")).to_have_text("0/27")
    expect(node("#btn-full")).to_have_accessible_name(exit_label)
    capture("game-" + str(denied))
    page.click("#btn-full")
    expect(node(marker)).to_have_count(0)
    expect(node("#scene")).to_be_focused()
    page.keyboard.press("f")
    expect(node(marker)).to_have_count(1)
    if denied:
        page.set_viewport_size({"width": 375, "height": 650})
    expect(node("#btn-full")).to_be_in_viewport(ratio=1)
    capture("narrow-" + str(denied))
    if denied:
        page.keyboard.press("Escape")
    else:
        page.click("#btn-full")
    expect(node(marker)).to_have_count(0)
    page.goto(base + "/arena/orbit.html")
    page.click(".ob-full")
    expect(node(marker)).to_have_count(1)
    expect(node(".ob-full")).to_have_accessible_name(exit_label)
    expect(node("#ob-board")).to_be_focused()
    page.keyboard.press("f")
    expect(node(marker)).to_have_count(0)
    if denied:
        for route in ("/arena/index.html", "/arena/leaderboard.html", "/index.html#contact", "/island.html"):
            page.goto(base + route, wait_until="domcontentloaded")
            check_channel()
            capture(route.split("/")[-1].split(".")[0] + str(len(route)))
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth + 1"), route
        page.click("#island-full")
        expect(node(marker)).to_have_count(1)
        page.click("#island-full")
        expect(node(marker)).to_have_count(0)
    assert not errors, errors
    page.close()
    print("Passed", "embedded fallback" if denied else "native fullscreen", flush=True)


if __name__ == "__main__":
    with TemporaryDirectory() as folder, host(Path(folder) / "display.sqlite") as url, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv("FWE_BROWSER"),
                                     args=["--enable-unsafe-swiftshader"])
        try:
            test_views(browser, url, False)
            test_views(browser, url, True)
        finally:
            browser.close()
