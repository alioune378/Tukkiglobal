"""Replies to events on a phone: python3 prototype/tests/test_rsvp.py"""
import datetime, json, subprocess, sys, time, urllib.request
from pathlib import Path
from playwright.sync_api import sync_playwright
R = Path(__file__).resolve().parents[2]; P = 8937; U = f"http://127.0.0.1:{P}"; n = bad = 0; DAY = (datetime.date.today() + datetime.timedelta(days=9)).isoformat()
def ok(t, c, x=""):
    global n, bad; n += 1
    if not c: bad += 1; print("FAIL", t, str(x)[:500])
def call(path, b=None, desk=False):
    r = urllib.request.Request(U + "/api/" + path, data=json.dumps(b).encode() if b is not None else None, headers={"content-type": "application/json", **({"x-desk-key": "test-passphrase-1"} if desk else {})})
    try: return json.load(urllib.request.urlopen(r))
    except urllib.error.HTTPError as e: return {"error": json.load(e).get("error"), "status": e.code}
def see(q, sel, ms=6000):
    for _ in range(ms // 100):
        if q.locator(sel).count() and q.locator(sel).first.is_visible(): return True
        time.sleep(.1)
    return False
srv = subprocess.Popen(["node", str(R / "prototype/tests/dev_server.mjs"), str(P)])
try:
    for _ in range(80):
        try: urllib.request.urlopen(U + "/api/live", timeout=2); break
        except Exception: time.sleep(.25)
    with sync_playwright() as pw:
        b = pw.chromium.launch(); err = []; org = b.new_context(viewport={"width": 390, "height": 844}).new_page(); org.on("pageerror", lambda e: err.append(str(e)))
        org.goto(U + "/en/us/columbus"); org.goto(U + "/en/#submit/event"); see(org, "form[data-submit=event]"); org.select_option("[name=country]", "US"); org.fill("[name=city]", "Paris"); ok("not offered outside the pilots", not org.locator("#rv-o").is_visible()); org.fill("[name=city]", "Columbus"); ok("offered in Columbus", org.locator("#rv-o").is_visible())
        for k, v in dict(name="Teranga evening", org="Senegalese Association", date=DAY, time="18:00", venue="Community House", desc="Food, music and families together for one evening", owner_name="Moussa Fall", owner_email="moussa@example.com", places="2").items(): org.fill(f"form[data-submit=event] [name={k}]", v)
        org.select_option("[name=type]", "cultural"); org.check("[name=rsvp]"); org.check("[name=consent]"); org.screenshot(path="/tmp/rv-form.png", full_page=True); org.click("form[data-submit] [type=submit]"); ok("event sent", see(org, "a[href*='manage/']"), org.inner_text("#view")[:300]); link = org.locator("a.btn.solid[href*='manage/']").first.get_attribute("href"); ev = link.split("manage/")[1].split("/")[0]
        r = call("desk", {"action": "approve", "id": ev, "sure": True}, True); ok("approved", r.get("ok"), r)
        ctx = b.new_context(viewport={"width": 390, "height": 844}); q = ctx.new_page(); q.on("pageerror", lambda e: err.append(str(e))); q.goto(U + "/en/#biz/" + ev); ok("the form is on the event", see(q, "form[data-rv]"), q.inner_text("#view")[:400]); s = q.inner_text("#rv"); ok("says who sees it and until when", "Senegalese Association sees my name" in s and "erases them when the event is over" in s, s)
        q.click("form[data-rv] [type=submit]"); ok("nothing without the fields", "Required" in q.inner_text("#rv .err") or q.inner_text("#rv .err") != ""); q.fill("form[data-rv] [name=name]", "Awa Ndiaye"); q.fill("form[data-rv] [name=email]", "awa@example.com"); q.click("form[data-rv] [type=submit]"); ok("nor without the yes", q.locator("form[data-rv]").count() == 1); q.screenshot(path="/tmp/rv-guest.png", full_page=True); q.check("form[data-rv] [name=consent]"); q.click("form[data-rv] [type=submit]"); ok("on the list", see(q, "[data-rvout]") and "You are on the list" in q.inner_text("#rv")); q.screenshot(path="/tmp/rv-in.png")
        ok("nothing wider than the phone", q.evaluate("document.documentElement.scrollWidth") <= 390); q.goto(U + "/en/#me"); ok("in My Space", see(q, "#me-go") and "Teranga evening" in q.inner_text("#me-go"))
        org.goto(U + "/en/"); org.goto(U + "/en/#manage/" + link.split("manage/")[1]); ok("the organiser sees the name", see(org, "#rv-g") and "Awa Ndiaye" in org.inner_text("#rv-g") and "1 / 2" in org.inner_text("#rv-g"), org.inner_text("#view")[:500]); org.screenshot(path="/tmp/rv-org.png", full_page=True)
        org.click("[data-rvs=shut]"); ok("stops taking names", see(org, "[data-rvs=open]")); z = b.new_context(viewport={"width": 390, "height": 844}).new_page(); z.goto(U + "/en/#biz/" + ev); time.sleep(.8); ok("a visitor is told", "not taking more names" in z.inner_text("#rv")); org.click("[data-rvs=open]"); see(org, "[data-rvs=shut]")
        call("going/join", {"ev": ev, "name": "Fatou", "email": "f@example.com", "consent": "yes"}); z.reload(); time.sleep(.9); ok("full is said", "The list is full" in z.inner_text("#rv"), z.inner_text("#rv")); z.goto(U + "/ar/#biz/" + ev); time.sleep(1); ok("Arabic", "اكتملت" in z.inner_text("#rv") and z.evaluate("document.documentElement.dir") == "rtl")
        org.goto(U + "/en/"); org.goto(U + "/en/#manage/" + link.split("manage/")[1]); see(org, "#rv-g"); org.fill("[data-edit] [name=desc]", "Food, music and families, now with a children's corner"); org.click("[data-edit] [type=submit]"); time.sleep(1.2); call("desk", {"action": "approve", "id": ev, "sure": True}, True); x = [i for i in call("live")["items"] if i["id"] == ev][0]; ok("an edit keeps replies and places", x.get("rsvp") == 1 and x.get("places") == 2, x)
        go = q.evaluate("JSON.parse(localStorage.getItem('adunyaa.v2.going'))")[0]; q.goto(U + "/en/#biz/" + ev); see(q, "[data-rvout]"); q.click("[data-rvout]"); time.sleep(.6); ok("name taken off in one tap", "erased" in q.inner_text("#rv") and q.evaluate("localStorage.getItem('adunyaa.v2.going')") == "[]"); q.goto(U + f"/en/#going/{ev}/{go['id']}/{go['key']}"); see(q, "#rv-say"); q.click("[data-rvout]"); time.sleep(.5); ok("the old link says it no longer works", "no longer works" in q.inner_text("#rv-say"), q.inner_text("#rv-say"))
        q.goto(U + "/fr/privacy"); time.sleep(.5); ok("in the privacy page", "seul son organisateur voit" in q.inner_text("#view")); ok("no page error", not err, err); b.close()
finally: srv.terminate()
print(f"rsvp {n - bad}/{n}"); sys.exit(1 if bad else 0)
