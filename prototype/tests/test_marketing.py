"""The marketing manager in a browser: python3 prototype/tests/test_marketing.py"""
import json, pathlib, subprocess, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; P = F = 0; SHOT = pathlib.Path("/tmp/mk"); SHOT.mkdir(exist_ok=True)
def sign_in(m, u):   # passphrase, then the code of the phone (held by the test server)
    import urllib.request as q
    m.fill("#dk", "test-passphrase-1"); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc"); m.fill("#dc", q.urlopen(u.rstrip("/") + "/totp").read().decode()); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc", state="detached", timeout=20000)
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:900])
s = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8871"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(4); U = "http://127.0.0.1:8871/"
def desk(b, k="test-passphrase-1"): return json.load(urllib.request.urlopen(urllib.request.Request(U + "api/desk", json.dumps(b).encode(), {"content-type": "application/json", "origin": U[:-1], "x-desk-key": k})))
try:
  try: desk({"action": "mk"}, "wrong-wrong-wrong"); check("closed without the passphrase", False)
  except urllib.error.HTTPError as e: check("closed without the passphrase", e.code in (401, 403), e.code)
  with sync_playwright() as pw:
    br = pw.chromium.launch(); v = br.new_context(viewport={"width": 390, "height": 844}).new_page(); hits = []; v.on("request", lambda r: "/api/visit" in r.url and hits.append(r.post_data)); v.goto(U + "?via=awadiop"); v.wait_for_timeout(1500); v.reload(); v.wait_for_timeout(800)
    check("one visit a day, with its link", len(hits) == 1 and json.loads(hits[0]) == {"n": 1, "via": "awadiop"}, hits)
    c = br.new_context(viewport={"width": 390, "height": 844}, permissions=["clipboard-read", "clipboard-write"], accept_downloads=True); m = c.new_page(); errs = []; m.on("pageerror", lambda e: errs.append(str(e))); t = lambda: m.inner_text("#view")
    m.goto(U + "#marketing"); m.wait_for_timeout(1200); check("asks for the passphrase", m.locator("#view input[type=password]").count() == 1 and m.locator("#mk-now").count() == 0, t())
    sign_in(m, U); m.wait_for_timeout(5000)
    if m.locator("#mk-now").count() == 0: m.goto(U + "#marketing"); m.wait_for_timeout(2500)
    check("opens", m.locator("#mk-now li").count() >= 2, t()); check("visit counted, nothing invented", "1 visits, 1 by newcomers" in t(), t()[:1500])
    check("businesses to contact in Columbus", m.locator("#mk-out .mkl").count() == 8 and m.locator("#mk-out a[href^='https://wa.me/1']").count() == 8, m.locator("#mk-out .mkl").count())
    first = m.locator("#mk-out .mkl h3").first.inner_text(); m.locator("#mk-out .mkl").first.locator("[data-v=no]").click(); m.wait_for_timeout(1200); check("a no leaves the list", first not in m.inner_text("#mk-out") and "1 said no" in t(), m.inner_text("#mk-out")[:300])
    m.fill("[data-mkamb] [name=name]", "Awa Diop"); m.select_option("[data-mkamb] [name=mlang]", "fr"); m.click("[data-mkamb] [type=submit]"); m.wait_for_timeout(1200); check("ambassador, with the visit of the link", "Awa Diop" in m.inner_text("#mk-amb") and "1 newcomers · 1 visits" in m.inner_text("#mk-amb"), m.inner_text("#mk-amb")[:500])
    m.locator("#mk-amb [data-copy]").first.click(); check("personal link", m.evaluate("navigator.clipboard.readText()").endswith("/fr/?via=awadiop"))
    m.locator("#mk-amb [data-v=awadiop][data-mk=fly]").click(); m.wait_for_timeout(300); check("flyer", m.locator(".sign svg").count() >= 2 and "do not print yet" in t(), t()); m.screenshot(path=str(SHOT / "flyer.png")); m.locator("[data-mk=fly]").first.click(); m.wait_for_timeout(300)
    x = m.inner_text("#mk-pub"); check("posts from the site", "African businesses in Columbus" in x and "undefined" not in x and "null" not in x, x)
    with m.expect_download() as d: m.locator("[data-mk=pic]").first.click()
    d.value.save_as(SHOT / "post.png"); check("picture", (SHOT / "post.png").stat().st_size > 20000)
    m.locator("#mk-pub [data-mkl]").select_option("fr"); m.wait_for_timeout(300); check("texts in French", "Commerces africains à Columbus" in m.inner_text("#mk-pub"))
    m.locator("[data-mkdone]").first.check(); m.wait_for_timeout(1000); check("task kept", m.locator("[data-mkdone]").first.is_checked() and len(desk({"action": "mk"})["done"]) == 1)
    r = m.locator("[data-mk=hol][data-id=ramadan]"); a = m.locator("#mk-cal .card", has_text="Ramadan").first.inner_text(); r.nth(1).click(); m.wait_for_timeout(1000); check("Ramadan moves a day", m.locator("#mk-cal .card", has_text="Ramadan").first.inner_text() != a and json.load(urllib.request.urlopen(U + "api/live"))["hol"] == {"ramadan": {"shift": 1}}, a)
    x = m.inner_text("#mk-cal"); check("country days listed", "Days of one country or community" in x and "vodun" in x.lower() and "undefined" not in x, x[-900:]); n = m.locator("#mk-cal .card").count(); m.click("[data-mk=days]"); m.wait_for_timeout(200); check("ten more", m.locator("#mk-cal .card").count() == n + 10)
    m.locator("#mk-cal .card", has_text="Sudan").locator("[data-v=off]").first.click(); m.wait_for_timeout(1000); check("a national day can be skipped", json.load(urllib.request.urlopen(U + "api/live"))["hol"].get("nat-SD") == {"off": 1})
    m.click("[data-mk=start]"); m.wait_for_timeout(1000); check("start by hand", "Day 1 of 90" in t()); m.click("[data-mk=start]"); m.wait_for_timeout(1000); check("start cancelled", "Day 1 of 90" not in t())
    check("no overflow", m.evaluate("document.documentElement.scrollWidth <= innerWidth"), m.evaluate("[...document.querySelectorAll('#view *')].filter(e=>e.getBoundingClientRect().right>innerWidth+1).slice(0,5).map(e=>e.outerHTML.slice(0,120))")); m.evaluate("scrollTo(0,0)"); m.screenshot(path=str(SHOT / "phone.png"), full_page=True)
    m.evaluate("setLang ? setLang('fr') : 0") if m.evaluate("typeof setLang") == "function" else None; m.wait_for_timeout(500)
    m.set_viewport_size({"width": 1280, "height": 900}); m.wait_for_timeout(300); m.screenshot(path=str(SHOT / "desk.png")); check("no errors", not errs, errs)
    pub = (H.parent / "dist/app.js").read_text(); check("the plan is not in the public code", "Juntu Market, Dior" not in pub and "Soft launch" not in pub)
    # another city: the lights leave the 'Looking at' line alone
    q = br.new_context(viewport={"width": 390, "height": 844}).new_page(); q.goto(U + "en/us/columbus"); q.wait_for_timeout(1500); q.screenshot(path=str(SHOT / "looking.png")); br.close()
finally: s.kill()
print(P, "passed", F, "failed")
