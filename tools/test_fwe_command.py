"""Regression test for the local Certificate Desk. Requires Playwright + Chromium.
Use --mixed for alternate roles and a six-prediction cap. Never touches a real leaderboard.
"""
from contextlib import closing
from pathlib import Path
from tempfile import TemporaryDirectory
import os
import sqlite3
import sys

from playwright.sync_api import sync_playwright, expect
from test_lab import host


def check(url, db, mixed):
    errors = []
    with sync_playwright() as playwright:
        options = {"headless": True, "args": ["--enable-unsafe-swiftshader"]}
        if os.environ.get("FWE_BROWSER"):
            options["executable_path"] = os.environ["FWE_BROWSER"]
        browser = playwright.chromium.launch(**options)
        page = browser.new_page(viewport={"width": 1440, "height": 860})
        page.set_default_timeout(50000)
        page.on("pageerror", lambda e: errors.append(str(e)))
        page.route("https://**/*", lambda route: route.abort())  # offline font fallback
        # Give this isolated practice browser the saved island level that opens the desk.
        page.add_init_script("""if (window === window.top)
            localStorage.setItem('cloud-island-progress-v1',JSON.stringify({xp:1000}));""")
        page.goto(url + "/island.html?lab=1", wait_until="domcontentloaded")

        def field(element):
            return page.locator("#" + element)

        field("lab-fwe").click()
        expect(field("fw-begin")).to_be_enabled(timeout=35000)
        if mixed:
            field("fc-pilot-review").select_option("Scout")
            expect(field("fc-pilot-registry")).to_have_value("Nova")
            field("fc-registry").select_option("rule")
            for key in ("Home", "ArrowRight", "ArrowRight"):
                field("fc-budget").press(key)
        field("fw-full").click()
        expect(field("fw-full")).to_have_attribute("aria-label", "Exit full screen", timeout=5000)
        field("fw-begin").click()
        expect(field("fw-history")).to_be_visible(timeout=95000)
        expect(field("fc-total")).to_have_text("6 / 6" if mixed else "30 / 30")
        expect(field("fc-rules")).to_have_text("24" if mixed else "0")
        expect(field("fw-action")).to_contain_text("100%")
        saved = field("fw-info").inner_text()
        field("fc-go").click()
        expect(field("fc-point")).to_contain_text("Late credit")
        page.get_by_role("button", name="Opening", exact=True).click()
        expect(field("fw-clock")).to_have_text("00:00")
        field("fc-next").click()
        field("fc-fork").click()
        expect(field("fw-action")).to_contain_text("Approved → Held", timeout=18000)
        expect(field("fc-comparison")).to_contain_text("1 of 10")
        field("fc-return").click()
        expect(field("fw-info")).to_have_text(saved)
        expect(field("fw-full")).to_have_attribute("aria-label", "Exit full screen")
        field("fw-full").click()
        expect(field("fw-full")).to_have_attribute("aria-label", "Enter full screen")
        field("fw-history").click()
        expect(page.locator("#fw-audit tbody tr")).to_have_count(10)
        expect(page.locator("#fw-audit .fw-changed")).to_have_count(1)
        field("fw-dismiss").click()
        field("fw-begin").click()
        expect(field("fc-team")).to_be_visible()
        field("fw-exit").click()
        expect(field("agent-lab")).to_be_visible()
        assert not errors, errors
        browser.close()

    with closing(sqlite3.connect(db)) as connection:
        rows = connection.execute("SELECT accuracy FROM fwe_runs").fetchall()
        assert rows == [(100,)], rows
    print("PASS: team, inference, rewind, what-if and original score isolation")


if __name__ == "__main__":
    with TemporaryDirectory() as temp:
        database = Path(temp) / "test.sqlite"
        with host(database) as lobby:
            check(lobby, database, "--mixed" in sys.argv)
