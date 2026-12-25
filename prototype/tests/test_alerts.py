"""My Alerts in a browser, with a pretend email service: python3 prototype/tests/test_alerts.py"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; P = F = 0; SHOT = pathlib.Path("/tmp/al/shots"); SHOT.mkdir(parents=True, exist_ok=True)
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:600])
def serve(port, mail):
    s = subprocess.Popen(["node", str(H / "dev_server.mjs"), str(port)], env={**os.environ, **({"MAIL": "1"} if mail else {})}, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(4); return s, f"http://127.0.0.1:{port}/"
get = lambda u: json.load(urllib.request.urlopen(u))
a, U = serve(8893, True); b, V = serve(8894, False)
try:
  with sync_playwright() as pw:
    br = pw.chromium.launch(); c = br.new_context(viewport={"width": 390, "height": 844}); m = c.new_page(); errs = []; m.on("pageerror", lambda e: errs.append(str(e))); t = lambda: m.inner_text("#view")
    go = lambda h, w=500: (m.goto(U + h), m.wait_for_timeout(w))
    go("", 1200); m.evaluate("setPlace('US','Columbus')"); m.evaluate("render()"); m.wait_for_timeout(500)
    check("home: My Alerts belongs to the page", m.locator("#alp .alq a").count() == 5); m.click("#menu-b"); check("in the menu", m.locator(".menu a[data-h='#alerts']").count() == 1); m.keyboard.press("Escape")
    for h, w in {"#opportunities/employment": "jobs", "#find": "business", "#opportunities": "grants", "#community": "events", "#need/immigration": "immigration", "#need/housing": "housing", "#updates/immigration": "immigration", "#updates/contracts": "contracts", "#opportunities/scholarship": "scholarships", "#weekly": "all"}.items():
        go(h, 350); check(f"button on {h}", m.locator(f"#view a[data-h^='#alerts/new/{w}']").count() >= 1)
    go("#submit/alert", 300); check("the earlier address leads here", m.evaluate("here()") == "#alerts/new/jobs" and m.is_checked("input[value=jobs]"))
    # choices survive a change of city; errors are said
    m.click("[data-alform] [type=submit]"); check("email and consent are required", "valid email" in m.inner_text("#al-err")); m.fill("#f-kw", "driver"); m.fill("#f-email", "awa@example.com"); m.check("input[value=events]"); m.check("[name=ok]"); m.evaluate("setPlace('US','New York'); render()"); m.wait_for_timeout(300)
    check("choices survive a change of city", m.input_value("#f-kw") == "driver" and m.is_checked("input[value=events]") and m.input_value("#f-email") == "awa@example.com" and "New York" in m.inner_text("#al-pl"))
    m.fill("#f-kw", ""); m.uncheck("input[value=events]"); m.click("[data-alsee]"); m.wait_for_timeout(700); check("what matches today", re.search(r"Matching today: \d+", m.inner_text("#al-n")), m.inner_text("#al-n")); m.uncheck("input[value=jobs]"); m.click("[data-alform] [type=submit]"); check("a subject is required", "at least one subject" in m.inner_text("#al-err")); m.check("input[value=housing]"); check("housing is honest", m.is_visible("#al-ho")); m.uncheck("input[value=housing]"); m.check("input[value=jobs]"); m.check("input[value=immigration]"); m.check("input[value=immediate]"); m.screenshot(path=str(SHOT / "form.png"), full_page=True)
    m.click("[data-alform] [type=submit]"); m.wait_for_timeout(1200); check("saved, one step left", "One step left" in t() and "a•••@example.com" in t(), t()); check("matches already visible on the site", m.locator(".alc .rl li").count() >= 1); box = get(U + "outbox"); check("one confirmation", len(box) == 1 and "Confirm" in box[0]["subject"]); m.screenshot(path=str(SHOT / "wait.png"), full_page=True)
    # confirmation opened on another device
    link = re.search(r"http://\S+#alerts/c/\S+", box[0]["text"])[0]; c2 = br.new_context(viewport={"width": 390, "height": 844}); q = c2.new_page(); q.goto(link); q.wait_for_timeout(800); check("opening the link confirms nothing by itself", get(U + "tick")["sent"] == 0 and q.locator("[data-alc]").count() == 1); q.click("[data-alc]"); q.wait_for_timeout(1200); v = q.inner_text("#view"); check("confirmed on the other device", "Your alerts are on" in v and "Sent to a•••@example.com" in v and q.evaluate("here()") == "#alerts", v)
    m.reload(); m.wait_for_timeout(1200); check("the first device says why its link ended", "no longer works" in t(), t())
    # a second alert, a change, a pause
    q.click("a[data-h='#alerts/new']"); q.wait_for_timeout(300); check("no email asked again", q.locator("#f-email").count() == 0); q.evaluate("setPlace('US','New York'); render()"); q.wait_for_timeout(200); q.check("input[value=business]"); q.click("[data-alform] [type=submit]"); q.wait_for_timeout(1200); check("second alert", q.locator(".alc").count() == 2 and len(get(U + "outbox")) == 1)
    q.locator("[data-ale]").first.click(); q.wait_for_timeout(300); check("editing shows the choices", q.is_checked("input[value=jobs]") and q.is_checked("input[value=immediate]") and "New York" in q.inner_text("#al-pl")); q.fill("#f-kw", "nurse"); q.check("input[value=weekly]"); q.click("[data-alform] [type=submit]"); q.wait_for_timeout(1200); v = q.inner_text("#view"); check("changed", "nurse" in v and "Weekly digest" in v, v)
    q.locator("[data-alp]").first.click(); q.wait_for_timeout(1200); check("paused", "Paused" in q.inner_text("#view")); q.locator("[data-alp]").first.click(); q.wait_for_timeout(1200); check("resumed", "Paused" not in q.inner_text("#view")); q.screenshot(path=str(SHOT / "mine.png"), full_page=True)
    q.select_option("#al-la", "fr"); q.wait_for_timeout(900)
    # a published notice reaches the subscriber as an email in the chosen language
    def post(path, d, h={}): return json.load(urllib.request.urlopen(urllib.request.Request(U + "api/" + path, json.dumps(d).encode(), {"content-type": "application/json", "origin": U[:-1], **h})))
    q.goto(U + "#alerts/new/news"); q.wait_for_timeout(500); q.evaluate("setPlace('US','New York'); render()"); q.wait_for_timeout(200); q.check("input[value=immediate]"); q.click("[data-alform] [type=submit]"); q.wait_for_timeout(1200)
    day = time.strftime("%Y-%m-%d", time.gmtime(time.time() + 9 * 86400)); post("submit", {"kind": "notice", "fields": {"owner_email": "x@example.com", "owner_name": "X", "consent": "yes", "name": "Free legal clinic", "org": "Community House", "desc": "Saturday", "country": "US", "city": "New York", "expiry": day, "phone": "+12125550000", "lang": "en"}}); check("nothing reaches the Desk before the sender confirms his email", not post("desk", {"action": "list"}, {"x-desk-key": "test-passphrase-1"})["waiting"]); vid, vt = re.search(r"#ok/([^/]+)/([\w-]+)", get(U + "outbox")[-1]["text"]).groups(); post("verify", {"id": vid, "t": vt}); D = {"x-desk-key": "test-passphrase-1"}
    try: l = post("desk", {"action": "list"}, D)
    except Exception: D = {"authorization": "Bearer test-passphrase-1"}; l = post("desk", {"action": "list"}, D)
    check("Desk counts people, not addresses", l["al"]["people"] == 1 and "example.com" not in json.dumps(l["al"])); post("desk", {"action": "approve", "id": l["waiting"][0]["id"]}, D); n0 = len(get(U + "outbox")); check("the sender hears that it is live", "live" in get(U + "outbox")[-1]["subject"]); r = get(U + "tick?h=1"); box = get(U + "outbox"); e = box[-1]; check("approved notice → email in French, local, with its page", r["sent"] == 1 and len(box) == n0 + 1 and "Free legal clinic" in e["text"] and "== Local ==" in e["text"] and "Se désabonner" in e["html"] and "/b/" in e["text"], (r, e["text"]))
    get(U + "tick?h=1"); check("not twice", len(get(U + "outbox")) == n0 + 1); x = c2.new_page(); x.set_content(e["html"]); x.screenshot(path=str(SHOT / "email.png"), full_page=True)
    w = c2.new_page(); w.goto(e["headers"]["List-Unsubscribe"][1:-1]); check("unsubscribe page in French", "Arrêter toutes vos alertes" in w.inner_text("body")); w.click("button"); w.wait_for_timeout(400); check("unsubscribed", "plus ces messages" in w.inner_text("body")); q.goto(U + "#alerts"); q.wait_for_timeout(1000); check("the page follows", q.locator(".alc").count() == 0 and "no longer works" in q.inner_text("#view"))
    # without an email service: honest, kept, still useful; and deletion
    n = br.new_context(viewport={"width": 360, "height": 780}).new_page(); n.on("pageerror", lambda e: errs.append(str(e))); n.goto(V); n.wait_for_timeout(1000); n.evaluate("setPlace('CA','Montréal')"); n.goto(V + "#alerts/new/events"); n.wait_for_timeout(500); n.uncheck("[name=ch][value=push]"); n.check("[name=ch][value=email]"); check("before: says emails have not started", "not being sent yet" in n.inner_text("[data-alform]")); n.fill("#f-email", "b@example.com"); n.check("[name=ok]"); n.click("[data-alform] [type=submit]"); n.wait_for_timeout(1300); v = n.inner_text("#view"); check("after: kept and says so", "not being sent yet" in v and n.locator(".alc").count() == 1, v); n.click("[data-ald='*']"); check("asks once more", "Tap again" in n.inner_text("[data-ald='*']")); n.click("[data-ald='*']"); n.wait_for_timeout(900); check("deleted", n.locator(".alc").count() == 0 and n.evaluate("localStorage.getItem('adunyaa.v2.alerts')") == "null")
    # eight languages, small phone and desktop
    for l in ["en", "fr", "es", "pt", "it", "de", "nl", "ar"]:
        n.evaluate(f"setLang('{l}', true)"); n.wait_for_timeout(350)
        for h in ["#alerts", "#alerts/new/all", "#alerts/c/x/y", "#home", "#opportunities/employment", "#find"]:
            n.goto(V + h); n.wait_for_timeout(200); z = n.inner_text("body"); wide = n.evaluate("document.documentElement.scrollWidth > innerWidth"); cut = n.evaluate("[...document.querySelectorAll('#view .btn')].filter(b => b.offsetParent && b.getBoundingClientRect().right > innerWidth + 1 || b.getBoundingClientRect().left < -1).length"); check(f"{l} {h}", not wide and not cut and not re.search(r"undefined|NaN|\[object|\{\w+\}", z), (wide, cut, re.findall(r".{20}(?:undefined|NaN|\{\w+\}).{20}", z)))
        if l in "de ar": n.goto(V + "#alerts/new/jobs"); n.wait_for_timeout(200); n.screenshot(path=str(SHOT / f"form-{l}.png"), full_page=True)
    n.evaluate("setLang('en', true)"); n.set_viewport_size({"width": 1280, "height": 900}); n.goto(V + "#home"); n.wait_for_timeout(600); n.locator("#alp").screenshot(path=str(SHOT / "home.png")); n.goto(V + "#alerts"); n.wait_for_timeout(400); n.screenshot(path=str(SHOT / "desk.png"), full_page=True)
    check("no script errors", not errs, errs); br.close()
finally: a.terminate(); b.terminate()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
