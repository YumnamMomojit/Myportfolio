"""Exercise arcade gates, return paths and the island cabinet in an isolated browser."""
from pathlib import Path
from tempfile import TemporaryDirectory
import os
from playwright.sync_api import sync_playwright, expect
from test_lab import host


def check(url):
    with sync_playwright() as pw:
        options = {"headless": True, "args": ["--enable-unsafe-swiftshader"]}
        if os.getenv("FWE_BROWSER"):
            options["executable_path"] = os.environ["FWE_BROWSER"]
        browser = pw.chromium.launch(**options)
        page = browser.new_page(viewport={"width": 1260, "height": 780})
        page.set_default_timeout(35000)
        errors = []
        page.on("pageerror", lambda error: (errors.append(str(error)), print(error, flush=True)))
        page.route("https://**/*", lambda route: route.abort())
        page.add_init_script("""localStorage.setItem('cloud-island-settings-v1',
            JSON.stringify({quality:'low',muted:true}));""")
        node = page.locator
        click = page.click

        def capture(name):
            folder = os.getenv("ARCADE_SHOTS")
            if folder:
                page.screenshot(path=Path(folder) / (name + ".png"))

        def pick(game):
            click('[data-game="' + game + '"]')

        def play():
            click('#arc-controls [data-action="start"]')

        def level(n):
            # Each level is granted only in this disposable, unranked test context.
            page.evaluate("(n)=>__island.grant((n-1)*250-__island.state.xp)", n)
            expect(node("#lvl")).to_have_text("LV " + str(n))

        page.goto(url+"/island.html?debug", wait_until="domcontentloaded")
        click("#btn-agent")
        click("#lab-fwe")
        expect(node(".arc-lock")).to_contain_text("1000 more XP")
        expect(node("#fwe")).to_have_count(0)
        page.goto(url+"/island.html?debug",wait_until="domcontentloaded")
        capture("arc-start")
        click("#arc-start")
        expect(node(".arc-locked")).to_have_count(6)
        pick("desk")
        expect(node(".arc-lock")).to_contain_text("1000 more XP")
        capture("arc-locked")
        page.set_viewport_size({"width": 375, "height": 812})
        expect(node('[data-game="race"]')).to_be_in_viewport(ratio=1)
        capture("arc-small")
        click('[data-action="quests"]')
        click('[data-action="map"]')
        click('[data-travel="arcade"]')
        expect(node("#prompt-text")).to_contain_text("Island Arcade",timeout=15000)
        capture("arc-mobile-world")
        page.set_viewport_size({"width": 1260, "height": 780})
        expect(node("#prompt")).to_be_visible()
        capture("arc-cabinet")
        page.keyboard.press("e")
        expect(node('#island-arcade')).to_be_visible()
        click("#arc-close")
        page.keyboard.press("b")
        expect(node('#island-arcade')).to_be_visible()
        pick("orbit")
        expect(node(".arc-lock")).to_contain_text("level 2")
        level(2)
        expect(node(".arc-locked")).to_have_count(5)
        capture("arc-orbit")
        position = page.evaluate("()=>__island.player.pos.toArray()")
        play()
        expect(node("#ob-name")).to_have_text("Sunrise Run",timeout=20000)
        page.keyboard.down("w")
        expect(node("#ob-left")).not_to_have_text("01:30")
        page.keyboard.up("w")
        capture("arc-orbit-start")
        click(".ob-exit")
        expect(node(".ob")).to_have_count(0)
        expect(node("#island-arcade")).to_be_visible()
        print("PASS: cabinet, travel, LV 1 quests and LV 2 Orbit Breaker",flush=True)
        for game, lv in [("ai-engineer",3),("agentic-ai",4)]:
            pick(game)
            expect(node(".arc-lock")).to_contain_text("level " + str(lv))
            level(lv)
            play()
            frame=page.frame_locator("#arc-course iframe")
            expect(frame.locator("#map-hud")).to_be_visible(timeout=50000)
            capture("arc-"+game)
            expect(frame.locator("#map-hud .back")).to_be_hidden()
            click("#arc-course button")
            expect(node("#island-arcade")).to_be_visible()
            expect(node("#arc-course")).to_have_count(0)
        print("PASS: LV 3 and 4 Saga games and return controls",flush=True)
        pick("desk")
        expect(node(".arc-lock")).to_contain_text("level 5")
        level(5)
        expect(node(".arc-locked")).to_have_count(1)
        play()
        expect(node("#fw-begin")).to_be_enabled(timeout=20000)
        click("#fw-exit")
        expect(node('#island-arcade')).to_be_visible()
        assert page.evaluate("()=>__island.player.pos.toArray()")==position
        pick("room")
        play()
        expect(node("#lab-form")).to_be_visible()
        click("#lab-fwe")
        expect(node("#fw-begin")).to_be_enabled(timeout=20000)
        click("#fw-exit")
        expect(node("#agent-lab")).to_be_visible()
        click("#lab-close")
        click("#arc-toggle")
        pick("race")
        expect(node(".arc-lock")).to_contain_text("level 6")
        level(6)
        capture("arc-race")
        click('[data-action="practice"]')
        expect(node("#race-start")).to_be_visible(timeout=45000)
        expect(node("#arc-toggle")).to_have_count(0)
        expect(node("#entry .mode-switch")).to_have_attribute("href","?race=ranked&from=arcade")
        click("#entry a:first-child")
        expect(node('#island-arcade')).to_be_visible(timeout=45000)
        expect(node('#arc-stats')).to_contain_text("LV 6")
        expect(node('[data-game="race"]')).to_have_attribute("aria-pressed","true")
        click("#arc-close")
        click("#btn-guest")
        click("#arc-toggle")
        pick("quests")
        click('[data-action="park"]')
        expect(node("#island-arcade")).not_to_be_visible()
        expect(node("#zone-name")).to_have_text("Fun Park",timeout=20000)
        page.goto(url+"/arena/orbit.html",wait_until="domcontentloaded")
        expect(node("#ob-name")).to_have_text("Sunrise Run",timeout=20000)
        expect(node(".ob-exit")).to_have_attribute("aria-label","Back to Agent Arena")
        print("PASS: LV 5 desk and lab, LV 6 race lobby, separate progression", flush=True)
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    with TemporaryDirectory() as folder:
        with host(Path(folder)/"practice.sqlite") as base:
            check(base)
