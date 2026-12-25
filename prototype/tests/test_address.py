"""Page addresses, terms, community rules, safety copies at the Desk: python3 prototype/tests/test_address.py"""
import json, pathlib, re, subprocess, sys, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; P = F = 0; SHOT = pathlib.Path("/tmp/tr/shots"); SHOT.mkdir(parents=True, exist_ok=True); U = "http://127.0.0.1:8892"
def sign_in(m, u):   # passphrase, then the code of the phone (held by the test server)
    import urllib.request as q
    m.fill("#dk", "test-passphrase-1"); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc"); m.fill("#dc", q.urlopen(u.rstrip("/") + "/totp").read().decode()); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc", state="detached", timeout=20000)
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:700])
def raw(p, h={}):
    try: r = urllib.request.urlopen(urllib.request.Request(U + p, headers=h)); return r.status, r.read().decode(), r.headers
    except urllib.error.HTTPError as e: return e.code, e.read().decode(), e.headers
def post(p, d, h={}): return json.load(urllib.request.urlopen(urllib.request.Request(U + "/api/" + p, json.dumps(d).encode(), {"content-type": "application/json", "origin": U, **h})))
srv = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8892"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(5); L = "en fr es pt it de nl ar".split()
try:
  # --- without a browser: what search engines, link previews and slow phones receive
  s, b, h = raw("/en/businesses/grocery/us/columbus"); check("a real page: title, description, list, links", s == 200 and "Columbus" in re.search("<title>(.*?)</title>", b)[1] and b.count('class="item t"') > 3 and 'href="/en/business/' in b and b.count("hreflang=") == 9, b[:300]); check("closed to search engines for now", "noindex" in h["x-robots-tag"] and 'content="noindex, nofollow"' in b and raw("/sitemap.xml")[0] == 404 and "noindex" in (H.parent / "dist/_headers").read_text())
  s, b, h = raw("/fr/guides/settle-paris"); check("a guide is readable before any script", s == 200 and 'lang="fr"' in b and b.count("<h2>") > 3 and "Article" in b and b.count("hreflang=") == 3)
  check("what does not exist says 404", [raw(p)[0] for p in ("/en/business/nope", "/en/nope", "/en/guides/nope", "/en/notice/nope", "/en/businesses/nope", "/en/us/zzzz", "/en/businesses/qq")] == [404] * 7, [raw(p)[0] for p in ("/en/business/nope", "/en/nope", "/en/guides/nope", "/en/notice/nope", "/en/businesses/nope", "/en/us/zzzz", "/en/businesses/qq")])
  check("no language in the address: the visitor's own, never shared", 'lang="ar" dir="rtl"' in raw("/terms", {"accept-language": "ar-EG,en"})[1] and raw("/terms")[2]["netlify-cdn-cache-control"] == "no-store"); n = next(x["id"] for x in json.loads(raw("/api/intel")[1])["items"] if x["cat"] == "jobs"); check("a notice has its own page", raw("/en/notice/" + n)[0] == 200)
  check("nothing typed in an address is run", "<script>alert" not in raw("/en/businesses/%3Cscript%3Ealert(1)%3C/script%3E")[1] and raw("/en/%E0%A4%A")[0] == 404)
  for l in L:
      for p in ("/", "/businesses/us/columbus", "/jobs/us/new-york", "/community", "/updates/immigration", "/opportunities/contract", "/terms", "/community-rules", "/privacy", "/living-abroad", "/help/housing", "/alerts", "/sources", "/today", "/weekly/us/columbus"):
          s, b, h = raw(f"/{l}{p}"); t = re.search("<title>(.*?)</title>", b)[1]; v = b[b.index('<main id="view"'):b.index("</main>")]; check(f"{l}{p}", s == 200 and len(t) > 20 and not re.search(r"undefined|\[object|\{\w+\}|NaN", t + v), (s, t, re.findall(r".{20}(?:undefined|\{\w+\}).{20}", v)[:2]))
  with sync_playwright() as pw:
    br = pw.chromium.launch(); c = br.new_context(viewport={"width": 390, "height": 844}, locale="en-US"); m = c.new_page(); errs, seen, bad = [], [], []; m.on("pageerror", lambda e: errs.append(str(e))); m.on("request", lambda r: seen.append(r.url)); m.on("response", lambda r: r.status == 404 and bad.append(r.url)); path = lambda: m.evaluate("location.pathname + location.hash"); w = lambda n=350: m.wait_for_timeout(n)
    m.goto(U + "/"); w(1200); check("the front door stays short", path() == "/"); m.evaluate("setPlace('US','Columbus'); render()"); m.click("nav.tabs [data-h='#community']"); w(); check("a tap gives a real address with the city", path() == "/en/community/us/columbus", path()); check("tab title says what and where", "Columbus" in m.title() and "Community" in m.title(), m.title()); n0 = len(seen)
    m.click("nav.tabs [data-h='#opportunities/employment']"); w(); check("moving inside the site loads no new page", path() == "/en/jobs/us/columbus" and not [u for u in seen[n0:] if re.search(r"/en/", u)], seen[n0:]); m.evaluate("scrollTo(0, 500)"); w(100); m.locator("#view a[data-h^='#info/'], #view a[data-h^='#alerts/new']").first.click(); w(); m.go_back(); w(600); check("back returns to the same page and height", path() == "/en/jobs/us/columbus" and m.evaluate("scrollY") > 300, (path(), m.evaluate("scrollY"))); m.go_back(); w(); check("back again", path() == "/en/community/us/columbus"); m.go_forward(); w(); check("forward", path() == "/en/jobs/us/columbus")
    m.evaluate("setPlace('US','New York'); render()"); w(); check("changing city changes the address", path() == "/en/jobs/us/new-york", path()); m.go_back(); w(); check("an earlier page keeps its city", path() == "/en/community/us/columbus" and "Columbus" in m.inner_text("#place-label"), (path(), m.inner_text("#place-label"))); m.reload(); w(900); check("reload keeps page and city", path() == "/en/community/us/columbus" and "Columbus" in m.inner_text("#place-label"))
    m.evaluate("setLang('fr', true)"); w(); check("changing language changes the address", path() == "/fr/community/us/columbus" and m.get_attribute("html", "lang") == "fr", path()); m.evaluate("setLang('en', true)"); w()
    for old, new in {"/#find/grocery": "/en/businesses/grocery/", "/#guide/settle-paris": "/en/guides/settle-paris", "/#biz/bukom-cafe-washington": "/en/business/bukom-cafe-washington", "/#place/FR": "/en/living-abroad", "/#businesses": "/en/businesses", "/#privacy": "/en/privacy", "/#submit/digest": "/en/#alerts/new/all/weekly", "/?lang=de#terms": "/de/terms"}.items():
        m.goto("about:blank"); m.goto(U + old); w(600); check(f"old address {old}", path().startswith(new), path())
    m.evaluate("setLang('en', true)"); w(); seen.clear()
    for h in ("#manage/rec-1/SECRETKEY", "#alerts/c/p123456789/SECRETKEY", "#search/my%20SECRETKEY", "#desk", "#submit/job", "#me"): m.evaluate("h => go(h)", h); w(250); check(f"{h} stays behind #", "/#" in path() and "SECRETKEY" not in m.evaluate("location.pathname"), path()); m.reload(); w(400)
    check("no key and no search words in anything sent as an address", not [u for u in seen if "SECRETKEY" in u.split("#")[0] and "/api/" not in u], [u for u in seen if "SECRETKEY" in u][:3])
    c2 = br.new_context(viewport={"width": 390, "height": 844}, locale="it-IT"); q = c2.new_page(); q.on("pageerror", lambda e: errs.append(str(e))); q.goto(U + "/de/businesses/restaurant/us/new-york"); q.wait_for_timeout(1300); check("a shared address opens as shared: language, city, category", q.get_attribute("html", "lang") == "de" and "New York" in q.inner_text("#place-label") and q.evaluate("location.pathname") == "/de/businesses/restaurant/us/new-york" and q.locator(".cards li").count() > 0, (q.evaluate("location.pathname"), q.inner_text("#place-label"))); check("and changes nothing the visitor saved", q.evaluate("[localStorage.getItem('adunyaa.lang'), localStorage.getItem('adunyaa.v2.place')]") == [None, None], q.evaluate("[localStorage.getItem('adunyaa.lang'), localStorage.getItem('adunyaa.v2.place')]"))
    q.goto(U + "/en/us/zzzz"); q.wait_for_timeout(900); check("a town nobody knows opens the country", "United States" in q.inner_text("#place-label")); q.goto(U + "/b/bukom-cafe-washington"); q.wait_for_timeout(1500); check("short links still work", "/business/bukom-cafe-washington" in q.url, q.url)
    with c.expect_page() as pg: m.goto(U + "/en/community"); w(600); m.locator("nav.tabs [data-h='#opportunities/employment']").click(modifiers=["Control"])
    pg.value.wait_for_timeout(700); check("opens in a new tab too", "/en/jobs" in pg.value.url, pg.value.url); check("pictures, fonts and texts load from any depth", not [u for u in bad if re.search(r"\.(webp|woff2?|json|js|svg|png)", u)], bad[:5])
    m.goto(U + "/en/guides/settle-paris"); w(900); m.click("a.ref[data-src='3']"); w(200); check("a source number leads to its source", m.evaluate("document.activeElement.closest('.srcs li') === document.querySelectorAll('.srcs li')[2]") and path() == "/en/guides/settle-paris")
    # terms and rules
    for l in L:
        for p in ("terms", "community-rules"):
            m.goto(f"{U}/{l}/{p}"); w(350); check(f"{l} {p}: twelve points, fits", m.locator("article.art h2").count() == 12 and not m.evaluate("document.documentElement.scrollWidth > innerWidth"))
        if l in "en ar": m.screenshot(path=str(SHOT / f"rules-{l}.png"), full_page=True)
    m.goto(U + "/en/terms"); w(); m.screenshot(path=str(SHOT / "terms.png"), full_page=True); check("linked from every page", m.locator("#foot a[data-h='#terms'], #foot a[data-h='#rules']").count() == 2)
    for k in ("job", "business", "event", "request", "notice", "offer", "opportunity", "organization"): m.evaluate("k => go('#submit/' + k)", k); w(150); check(f"{k} form: terms and rules before sending", m.locator("form.sub a[data-h='#terms']").count() == 1 and m.locator("form.sub a[data-h='#rules']").count() == 1)
    # safety copies at the Desk
    D = {"x-desk-key": "test-passphrase-1"}; day = time.strftime("%Y-%m-%d", time.gmtime(time.time() + 9 * 86400)); post("submit", {"kind": "notice", "fields": {"owner_email": "x@example.com", "owner_name": "X", "consent": "yes", "name": "Kept notice", "org": "House", "desc": "Text", "country": "US", "city": "Columbus", "expiry": day, "phone": "+12125550000", "lang": "en"}}); post("desk", {"action": "approve", "id": post("desk", {"action": "list"}, D)["waiting"][0]["id"]}, D)
    try: post("desk", {"action": "copyget", "day": "2026-12-25"}); check("copies need the passphrase", False)
    except urllib.error.HTTPError as e: check("copies need the passphrase", e.code == 401, e.code)
    m.goto(U + "/#desk"); w(500); sign_in(m, U); w(1200); check("Desk says there is no copy yet", "No copy yet" in m.inner_text("#copies")); m.click("[data-cp=now]"); w(1200); check("copy made", re.search(r"Last copy: .* [1-9]\d* records", m.inner_text("#copies")), m.inner_text("#copies"))
    with m.expect_download() as d: m.click("[data-cp=get]")
    f = json.loads(pathlib.Path(d.value.path()).read_text()); check("the file holds the notice", "Kept notice" in json.dumps(f) and f["n"] == len(f["rows"])); m.click("[data-cp=back]"); check("asks once more", m.locator("[data-cp=back][data-sure]").count() == 1); m.click("[data-cp=back]"); w(1000); check("nothing missing, nothing changed", "Brought back: 0" in m.inner_text("#cp-s"), m.inner_text("#cp-s")); m.locator("#copies").screenshot(path=str(SHOT / "copies.png"))
    check("no script errors", not errs, errs[:4]); br.close()
finally: srv.terminate()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
