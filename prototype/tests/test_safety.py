"""Trust and safety in a browser: python3 prototype/tests/test_safety.py"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H)); P = F = 0; SHOT = pathlib.Path("/tmp/ts"); SHOT.mkdir(exist_ok=True)
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:900])
CSP = re.search(r'CSP = "([^"]+)"', (H.parents[1] / "netlify/lib/headers.mjs").read_text())[1].replace("; upgrade-insecure-requests", "")
def serve(port, **env): s = subprocess.Popen(["node", str(H / "dev_server.mjs"), str(port)], env={**os.environ, **env}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(4.5); return s, f"http://127.0.0.1:{port}/"
a, U = serve(8861, MAIL="1", ENROLL="1"); b, V = serve(8862); get = lambda u: urllib.request.urlopen(u).read().decode()
def post(u, path, d, ip="7.7.7.7", h={}): return json.load(urllib.request.urlopen(urllib.request.Request(u + "api/" + path, json.dumps(d).encode(), {"content-type": "application/json", "origin": u[:-1], "x-test-ip": ip, **h})))
try:
  with sync_playwright() as pw:
    br = pw.chromium.launch(); errs, csp = [], []
    def page(w=390, h=844):   # the browser applies the real content policy
        c = br.new_context(viewport={"width": w, "height": h}, permissions=["clipboard-read", "clipboard-write"], accept_downloads=True); m = c.new_page(); m.on("pageerror", lambda e: errs.append(str(e))); m.on("console", lambda x: csp.append(x.text) if "Content Security Policy" in x.text or "Refused to" in x.text else None)
        def r(route): q = route.fetch(); route.fulfill(response=q, headers={**q.headers, "content-security-policy": CSP}) if "text/html" in q.headers.get("content-type", "") else route.fulfill(response=q)
        c.route(lambda u: u.startswith("http://127.0.0.1") and "/api/" not in u, r); return m
    m = page(); t = lambda: m.inner_text("#view"); w = m.wait_for_timeout
    # first sign-in with the phone
    m.goto(U + "#trust"); w(1200); m.fill("#dk", "wrong"); m.click("[data-desk] [type=submit]"); w(500); check("wrong passphrase", "Wrong" in m.inner_text("#desk-err")); m.fill("#dk", "test-passphrase-1"); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#ds"); check("the second word is asked the first time", "MAN_SETUP_CODE" in t()); m.fill("#ds", "test-setup-1"); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc"); check("phone set-up: square and key", m.locator(".tsqr svg").count() == 1 and m.locator("code").count() == 1); m.screenshot(path=str(SHOT / "enroll.png"), full_page=True)
    key = m.inner_text("code").replace(" ", ""); m.fill("#dc", "000000"); m.click("[data-desk] [type=submit]"); w(500); check("wrong code", "Wrong" in m.inner_text("#desk-err")); m.fill("#dc", get(U + "totp?s=" + key)); m.click("[data-desk] [type=submit]"); m.wait_for_selector(".tsrc"); check("eight recovery codes", len(m.inner_text(".tsrc").split()) == 8); m.click("[data-ts=go]"); m.wait_for_selector("#ts-rep", timeout=20000); check("no key left in the page", not m.evaluate("JSON.stringify(localStorage) + JSON.stringify(sessionStorage) + document.cookie").count("man-local") and "passphrase" not in m.evaluate("JSON.stringify(localStorage) + JSON.stringify(sessionStorage)")); m.reload(); m.wait_for_selector("#ts-rep", timeout=20000); check("still signed in after a reload", True)
    # a person publishes, confirms, is approved
    v = page(); v.goto(U + "en/us/columbus"); v.wait_for_timeout(1200); v.goto(U + "en/#submit/notice"); v.wait_for_timeout(4200)
    for k, x in {"name": "Free legal clinic", "org": "Community House", "desc": "Lawyers answer questions on Saturday morning", "city": "Columbus", "owner_email": "awa@example.com", "owner_name": "Awa"}.items():
        if v.locator(f"form.sub [name={k}]").count(): v.fill(f"form.sub [name={k}]", x)
    for s, x in (("country", "US"),):
        if v.locator(f"form.sub select[name={s}]").count(): v.select_option(f"form.sub select[name={s}]", x)
    v.fill("form.sub [name=expiry]", time.strftime("%Y-%m-%d", time.gmtime(time.time() + 20 * 86400))); [x.check() for x in v.locator("form.sub input[type=checkbox][required]").all()]; v.click("form.sub [type=submit]"); v.wait_for_timeout(1500); check("asked to confirm the email", "One last step" in v.inner_text("#view"), v.inner_text("#view")[-600:]); link = v.evaluate("JSON.parse(localStorage.getItem('adunyaa.v2.mine'))[0]")
    box = json.loads(get(U + "outbox")); url = re.search(r"http\S+#ok/\S+", box[-1]["text"])[0]; q = page(); q.goto(url); q.wait_for_timeout(900); check("opening the link confirms nothing by itself", "Confirm that this post is yours" in q.inner_text("#view")); q.click("[data-vfy]"); q.wait_for_timeout(700); check("confirmed", "A person now reviews" in q.inner_text("#view")); 
    m.goto(U + "#desk"); m.wait_for_selector("[data-rec]", timeout=20000); check("the Desk says who sends it", "email confirmed" in t() and "first post" in t()); check("no false warning", "Warnings" not in t(), t()[:900]); m.locator("[data-act=approve]").first.click(); w(5000); rid = json.loads(get(U + "api/live"))["items"][0]["id"]
    # reports hide it, the sender appeals
    v.goto(U + "en/business/" + rid); v.wait_for_timeout(1500); check("warning on a member's page", "Never send money" in v.inner_text("#view")); v.click("[data-rp]"); v.wait_for_timeout(200); v.screenshot(path=str(SHOT / "report.png")); v.check("input[name=why][value=money]"); v.fill("#rp-x", "Asked me for 200 dollars"); v.click("[data-rpf] [type=submit]"); v.wait_for_timeout(800); check("report thanked", "Thank you" in v.inner_text("#dlg-in"))
    for i, x in ((1, "Wanted a deposit first and then blocked my number"), (2, "My sister lost money with this seller last month")): post(U, "report", {"kind": "page", "id": rid, "why": "money", "text": x}, f"8.{i}.8.1")
    check("hidden after several reports", not json.loads(get(U + "api/live"))["items"]); m.goto(U + "#trust"); m.reload(); m.wait_for_selector("#ts-rep .card", timeout=20000); check("report readable", "200 dollars" in m.inner_text("#ts-rep")); check("in quarantine", m.locator("#ts-q [data-rec]").count() == 1); m.screenshot(path=str(SHOT / "trust.png"), full_page=True)
    m.on("dialog", lambda d: d.accept("Asked for money")); m.click("#ts-q [data-act=fraud]"); w(5000); v.goto(U + f"#manage/{link['id']}/{link['key']}"); v.reload(); v.wait_for_timeout(1500); check("the sender sees the reason", "Asked for money" in v.inner_text("#view") and "No longer on the site" in v.inner_text("#view"), v.inner_text("#view")); v.fill("[data-appeal] textarea", "Someone used my name, please look again"); v.click("[data-appeal] [type=submit]"); v.wait_for_timeout(700); check("second look asked", "received" in v.inner_text("#view")); v.screenshot(path=str(SHOT / "appeal.png"), full_page=True)
    m.reload(); m.wait_for_selector("#ts-q [data-rec]", timeout=20000); check("appeal shown", "Someone used my name" in m.inner_text("#ts-q")); m.click("#ts-q [data-act=restore]"); w(5000); check("put back", json.loads(get(U + "api/live"))["items"]); m.locator("#ts-man [data-v=suspend]").first.click(); w(5000); check("suspended from the page", "Suspended" in m.inner_text("#ts-man") and not json.loads(get(U + "api/live"))["items"])
    m.click("[data-ts=close]"); m.click("[data-ts=close]"); w(5000); check("stop switch on", "New posts are stopped" in t()); check("history", m.locator(".tslog li").count() > 5); check("fits the phone", m.evaluate("document.documentElement.scrollWidth <= innerWidth")); m.click("[data-ts=out]"); w(900); check("signed out", m.locator("#dk").count() == 1); m.reload(); w(1500); check("and stays out", m.locator("#dk").count() == 1)
    # the Safety Center in eight languages, on a small phone
    s = page(360, 740)
    for l in "en fr es pt it de nl ar".split():
        s.goto(V + l + "/safety"); s.wait_for_timeout(900); x = s.inner_text("#view"); check(f"{l}: Safety Center", s.locator("#view h2").count() == 10 and s.evaluate("document.documentElement.scrollWidth <= innerWidth") and "undefined" not in x and (l == "en" or "Three habits" not in x), x[:200])
    s.screenshot(path=str(SHOT / "safety-ar.png")); s.goto(V + "en/safety"); s.wait_for_timeout(700); s.screenshot(path=str(SHOT / "safety.png"), full_page=True); check("linked from every page", s.locator("#foot a[data-h='#safety']").count() == 1)
    s.goto(V + "en/us/columbus"); s.wait_for_timeout(1500); k = s.evaluate("LISTINGS.find(l => l.kind === 'biz').id"); s.goto(V + "en/business/" + k); s.wait_for_timeout(900); check("Report on a business", s.locator("[data-rp]").count() == 1); s.goto(V + "en/jobs/us/new-york"); s.wait_for_timeout(1200); i = s.evaluate("INFO.length && INFO[0].id"); s.goto(V + "en/notice/" + i); s.wait_for_timeout(1200); check("Report on official information", s.locator("[data-rp]").count() == 1); s.goto(V + "en/guides/build-credit-history-us"); s.wait_for_timeout(1200); check("Report on a guide", s.locator("[data-rp]").count() == 1); s.click("[data-back]"); s.wait_for_timeout(500); check("back works without inline code", "/guides/" not in s.url, s.url)
    check("nothing refused by the content policy", not csp, csp[:3]); check("no script errors", not errs, errs[:3]); br.close()
finally: a.kill(); b.kill()
print(P, "passed", F, "failed"); sys.exit(1 if F else 0)
