"""Embassies page in a phone browser: python3 prototype/tests/test_embassies.py"""
import subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parents[2]; P = 8931; U = f"http://127.0.0.1:{P}"; n = bad = 0
def ok(t, c, x=""):
    global n, bad; n += 1
    if not c: bad += 1; print("FAIL", t, str(x)[:400])
srv = subprocess.Popen(["node", str(R / "prototype/tests/dev_server.mjs"), str(P)])
try:
    for _ in range(80):
        try: urllib.request.urlopen(U + "/api/embassies", timeout=2); break
        except Exception: time.sleep(.25)
    raw = urllib.request.urlopen(U + "/en/embassies/us").read().decode(); ok("the page holds the offices without a script", "+12022340540" in raw and "Embassies and consulates" in raw)
    ok("closed to search engines", "noindex" in raw)
    with sync_playwright() as pw:
        b = pw.chromium.launch(); q = b.new_page(viewport={"width": 390, "height": 844}); err = []; q.on("pageerror", lambda e: err.append(str(e)))
        q.goto(U + "/en/embassies/us/columbus"); q.wait_for_selector("#em-SN"); ok("every country at first", q.locator("section[id^=em-]").count() == 54, q.locator("section[id^=em-]").count())
        q.select_option("#em-c", "SN"); q.wait_for_timeout(200); ok("one country chosen", q.locator("section[id^=em-]").count() == 1); s = q.inner_text("#em-SN"); ok("three offices", q.locator("#em-SN .emb li").count() == 3 and "Embassy · Washington, DC" in s and "Consulate · New York, NY" in s, s)
        ok("one tap to call", q.locator("#em-SN a[href='tel:+12022340540']").count() == 1); ok("old address says so", "October 2022" in s); ok("source and date", "U.S. Department of State" in s and q.locator("#em-SN a[href$='/Senegal.html']").count() == 1); ok("call first, and beware of scams", "scammer" in q.inner_text("#view"))
        q.screenshot(path="/tmp/emb.png", full_page=True); q.click("[data-emin=ca]"); q.wait_for_timeout(200); s = q.inner_text("#em-SN"); ok("Canada", "Ottawa, ON" in s and "Montréal, QC" in s, s); ok("the federal list for other provinces", q.locator("a[href*='reps.aspx']").count() == 1); ok("nothing wider than the phone", q.evaluate("document.documentElement.scrollWidth") <= 390)
        q.goto(U + "/en/#search/ambassade%20du%20S%C3%A9n%C3%A9gal"); q.wait_for_timeout(700); t = q.locator("[data-emgo]"); ok("found from the search box", t.count() == 1 and "Senegal" in t.inner_text()); t.click(); q.wait_for_selector("#em-c"); ok("opens on that country", q.input_value("#em-c") == "SN")
        q.goto(U + "/en/#search/embassy"); q.wait_for_timeout(600); ok("without a country, the whole list", q.locator("[data-emgo='']").count() == 1); q.goto(U + "/en/#search/braids"); q.wait_for_timeout(600); ok("not for another search", q.locator("[data-emgo]").count() == 0)
        q.goto(U + "/en/#me"); q.wait_for_selector("#me-o"); q.select_option("#me-o", "SN"); q.select_option("#me-d", "US"); q.click("form[data-me] button[type=submit]"); q.wait_for_timeout(900); ok("your embassy in My Space", "Your embassy" in q.inner_text("#view"), q.inner_text("#view")[:300])
        q.goto(U + "/ar/embassies/us"); q.wait_for_selector("#em-c"); ok("Arabic, right to left", q.evaluate("document.documentElement.dir") == "rtl" and "السفارات" in q.inner_text("h1")); q.goto(U + "/fr/embassies/fr/paris"); q.wait_for_selector("#em-c"); ok("elsewhere we say what we cover", "Pour l’instant" in q.inner_text("#view"))
        q.goto(U + "/en/living-abroad"); q.wait_for_timeout(600); ok("in Explore", q.locator("a.tile[href*='embassies']").count() == 1); ok("no page error", not err, err); b.close()
finally: srv.terminate()
print(f"embassies {n - bad}/{n}"); sys.exit(1 if bad else 0)
