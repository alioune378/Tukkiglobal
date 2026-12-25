"""The second layer in a browser: health, switches, quick lane, moderators, copies. python3 prototype/tests/test_guard.py"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request, random, tempfile
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; P = F = 0; SHOT = pathlib.Path("/tmp/gd"); SHOT.mkdir(exist_ok=True)
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:700])
CSP = re.search(r'CSP = "([^"]+)"', (H.parents[1] / "netlify/lib/headers.mjs").read_text())[1].replace("; upgrade-insecure-requests", "")
s = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8871"], env={**os.environ, "WATCH": "1"}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(5); U = "http://127.0.0.1:8871/"; get = lambda u: urllib.request.urlopen(u).read().decode()
def post(path, d, ip="7.7.7.7", h={}): return json.load(urllib.request.urlopen(urllib.request.Request(U + "api/" + path, json.dumps(d).encode(), {"content-type": "application/json", "origin": U[:-1], "x-test-ip": ip, **h})))
K = {"x-desk-key": "test-passphrase-1"}; W = "maize river lantern market drum copper garden winter bridge basket violet harbour cotton silver meadow ginger pepper timber".split()
def send(kind, mail, ip, **f): time.sleep(.01); return post("submit", {"kind": kind, "fields": {"owner_name": "Awa", "owner_email": mail, "consent": "yes", "lang": "en", "country": "US", "city": "Columbus", "org": "Sunday House", "name": " ".join(random.sample(W, 3)).title(), "desc": " ".join(w + random.choice("abcdefghkmn") for w in random.sample(W, 9)), "expiry": time.strftime("%Y-%m-%d", time.gmtime(time.time() + 20 * 86400)), **f}}, ip)
def tick(): t = json.loads(get(U + "api/ticket"))["t"]; return t
def sendT(*a, **k):
    t = tick(); time.sleep(3.7); r = {}
    f = {"owner_name": "Awa", "owner_email": a[1], "consent": "yes", "lang": "en", "country": "US", "city": "Columbus", "org": "Sunday House", "name": " ".join(random.sample(W, 3)).title(), "desc": " ".join(w + random.choice("abcdefghkmn") for w in random.sample(W, 9)), "expiry": time.strftime("%Y-%m-%d", time.gmtime(time.time() + 20 * 86400)), **k}; return post("submit", {"kind": a[0], "fields": f, "ticket": t}, a[2])
try:
  with sync_playwright() as pw:
    br = pw.chromium.launch(); errs, csp = [], []
    def page(w=390, h=844):
        c = br.new_context(viewport={"width": w, "height": h}, accept_downloads=True); m = c.new_page(); m.on("pageerror", lambda e: errs.append(str(e))); m.on("console", lambda x: csp.append(x.text) if "Content Security Policy" in x.text or "Refused to" in x.text else None)
        def r(route): q = route.fetch(); route.fulfill(response=q, headers={**q.headers, "content-security-policy": CSP}) if "text/html" in q.headers.get("content-type", "") else route.fulfill(response=q)
        c.route(lambda u: u.startswith("http://127.0.0.1") and "/api/" not in u, r); return m
    def until(m, js):
        for _ in range(60):
            if m.evaluate(js): return
            m.wait_for_timeout(250)
        raise AssertionError("never: " + js)
    def sub(m, sel, until): m.click(sel); m.wait_for_selector(until, timeout=20000)
    for i in range(2): r = sendT("notice", "good@example.com", "20.1.1.1"); post("desk", {"action": "approve", "id": r["id"], "sure": True}, h=K)
    for i in range(3): sendT("notice", "good@example.com", "20.1.1.1")
    law = sendT("business", "law@example.com", "20.2.1.1", name="Diallo Immigration Lawyers", category="pro", licence="NY 1", desc="Law office for asylum and family files", phone="+16145557777")
    m = page(); t = lambda: m.inner_text("#view"); w = m.wait_for_timeout; m.goto(U + "#trust"); w(1200); m.fill("#dk", "test-passphrase-1"); sub(m, "[data-desk] [type=submit]", "#dc"); m.fill("#dc", get(U + "totp")); sub(m, "[data-desk] [type=submit]", "#ts-health")
    h = m.inner_text("#ts-health"); check("health is readable", "Today:" in h and "credits this month" in h and "undefined" not in h and "{" not in h, h); check("nothing breaks the width", m.evaluate("document.documentElement.scrollWidth") <= 391); m.screenshot(path=str(SHOT / "trust.png"), full_page=True)
    m.fill("#gd-b", "2000"); m.click("[data-gd=budget] [type=submit]"); until(m, "document.querySelector('#ts-health').innerText.includes('of 2000')"); check("own monthly limit", True)
    b = m.locator("[data-ts=part][data-id=job]"); b.click(); check("a switch asks twice", post("desk", {"action": "trust"}, h=K)["cfg"]["stop"] == []); b.click(); until(m, "document.querySelector('#ts-sw').innerText.includes('Stopped')")
    v = page(); v.goto(U + "en/"); v.wait_for_timeout(800)
    try: send("job", "z@example.com", "20.3.1.1"); check("jobs are stopped", False)
    except urllib.error.HTTPError as e: check("jobs are stopped, visitors get a sentence", json.load(e)["error"] == "closed")
    m.locator("[data-ts=part][data-id=job]").click(); until(m, "!document.querySelector('#ts-sw').innerText.includes('Stopped')"); check("and start again in one tap", True)
    # moderator: invited, joins with her own phone, sees less
    m.fill("#gd-m", "Fatou D"); m.click("[data-gd=mod] [type=submit]"); m.wait_for_selector("#ts-mods pre", timeout=15000); inv = m.inner_text("#ts-mods pre").split("\n"); check("invitation", inv[1] == "fatou-d" and len(inv[2]) > 15, inv)
    g = page(); g.goto(U + "#trust"); g.wait_for_timeout(1200); g.click("[data-ts=iam]"); g.wait_for_selector("#dm"); g.fill("#dm", inv[1]); g.fill("#di", inv[2]); g.fill("#dk", "short"); g.click("[data-desk] [type=submit]"); g.wait_for_timeout(600); check("short passphrase explained", "12" in g.inner_text("#desk-err"), g.inner_text("#desk-err")); g.screenshot(path=str(SHOT / "mod-in.png"), full_page=True); g.fill("#dk", "a-long-one-for-fatou"); sub(g, "[data-desk] [type=submit]", "#dc"); key = g.inner_text("code").replace(" ", ""); own = m; code = get(U + "totp?s=" + key); g.fill("#dc", code); sub(g, "[data-desk] [type=submit]", "#ts-rep"); gt = g.inner_text("#view"); check("reports only, no settings", "Switches" not in gt and "Hosting" not in gt and "History" not in gt, gt[:400])
    g.goto(U + "#desk"); g.wait_for_selector("[data-rec]", timeout=15000); gt = g.inner_text("#view"); check("ordinary posts, nothing private", "good@example.com" not in gt and "Diallo" not in gt and "Safety copies" not in gt and "Remove as fraud" not in gt, gt[:600]); g.screenshot(path=str(SHOT / "mod-desk.png"), full_page=True); nb = g.locator("[data-act=approve]").count(); g.locator("[data-act=approve]").first.click(); until(g, f"document.querySelectorAll('[data-act=approve]').length === {nb - 1}"); check("she approves one", nb == 3, nb)
    m.goto(U + "#desk"); m.reload(); m.wait_for_selector("[data-ts=many]", timeout=20000); check("quick lane", "2 quick ones" in t(), t()[:900]); m.screenshot(path=str(SHOT / "desk.png"), full_page=False); m.click("[data-ts=many]"); check("asks twice", "Tap again" in m.inner_text("[data-ts=many]")); m.click("[data-ts=many]"); m.wait_for_selector("[data-ts=many]", state="detached", timeout=15000); check("both published", len([x for x in json.loads(get(U + "api/live"))["items"] if x["kind"] == "notice"]) == 5)
    c = m.locator(f"[data-rec='{law['id']}']"); check("regulated profession explained", "official register" in c.inner_text(), c.inner_text()[:300]); c.locator("[data-act=approve]").click(); w(900); check("asked for the register", "register" in c.locator("[data-act=approve]").inner_text(), c.locator("[data-act=approve]").inner_text()); c.locator("[name=reg]").check(); c.locator("[data-act=approve]").click(); m.wait_for_selector(f".card[data-rec='{law['id']}']", state="detached", timeout=15000); check("then approved", True)
    m.goto(U + "#trust"); m.reload(); m.wait_for_selector("#ts-log", timeout=20000); check("her name is in the history", "Fatou D" in m.inner_text("#ts-log")); 
    m.goto(U + "#desk"); m.wait_for_selector("#copies", timeout=20000); k = m.inner_text("#week"); check("the week", "Returning visits" in k and "Switch on emails" in k and "undefined" not in k and "NaN" not in k, k); m.locator("#week").screenshot(path=str(SHOT / "week.png")); check("rehearsal shown", "everything came back" in m.inner_text("#copies"), m.inner_text("#copies")); m.click("[data-cp=now]"); until(m, "!document.querySelector('[data-cp=now]').disabled"); w(500)
    with m.expect_download() as d: m.click("[data-cp=get]")
    f = pathlib.Path(tempfile.mkdtemp()) / "copy.json"; d.value.save_as(str(f)); check("the copy holds the records", json.loads(f.read_text())["n"] > 5)
    post("desk", {"action": "trust"}, h=K); x = json.loads(f.read_text()); x["rows"] = x["rows"][1:]; bad = f.with_name("bad.json"); bad.write_text(json.dumps(x))
    for (name, want) in ((bad, "not one of our copies"), (f, "Brought back")):
        with m.expect_file_chooser() as fc: m.click("[data-cp=file]")
        fc.value.set_files(str(name)); until(m, f"document.querySelector('#cp-s').innerText.includes({json.dumps(want)})"); check("file: " + want, True)
    # French, and a wide screen
    m.goto(U + "fr/"); w(900); m.goto(U + "fr/#trust"); m.wait_for_selector("#ts-health", timeout=20000); check("in French", "Santé du site" in t() and "undefined" not in t(), t()[:200]); d2 = m; d2.set_viewport_size({"width": 1280, "height": 900}); w(400); check("wide", m.evaluate("document.documentElement.scrollWidth") <= 1281); m.screenshot(path=str(SHOT / "trust-fr.png"), full_page=True)
    check("no script error", not errs, errs); check("the content policy holds", not csp, csp); br.close()
finally: s.terminate()
print(f"{P} ok, {F} failed"); sys.exit(1 if F else 0)
