"""Holidays: dates, decoration, disappearance: python3 prototype/tests/test_holidays.py"""
import pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; sys.path.insert(0, str(H.parent)); import holidays; P = F = 0
def check(n, ok, x=""):
    global P, F
    if ok: P += 1
    else: F += 1; print("FAIL", n, str(x)[:500])
T = {(i, a[:4]): (a, b) for i, a, b, *c in holidays.table() if c != ["DZ"]}
check("country days", T["magal", "2027"][1] == "2027-07-23" and T["vodun", "2027"] == ("2027-01-07", "2027-01-08") and T["vodun", "2028"][1] == "2028-01-14" and T["timkat", "2027"][0] == "2027-01-19" and T["timkat", "2028"][0] == "2028-01-20" and T["meskel", "2026"][0] == "2026-09-27" if ("meskel", "2026") in T else T["meskel", "2027"][0] == "2027-09-28")
check("national days: 53 countries, Ethiopia has Adwa", len(holidays.NATIONAL) == 53 and "ET" not in holidays.NATIONAL)
check("dates known in advance", T["easter", "2027"] == ("2027-03-26", "2027-03-29") and T["fasika", "2027"] == ("2027-05-01", "2027-05-03") and T["ramadan", "2027"] == ("2027-02-08", "2027-03-08") and T["eidfitr", "2027"][0] == "2027-03-09" and T["eidadha", "2027"][0] == "2027-05-16" and T["easter", "2028"][1] == "2028-04-17" and T["enkutatash", "2027"][0] == "2027-09-12" and T["enkutatash", "2028"][0] == "2028-09-11", T)
srv = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8891"], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(5); U = "http://127.0.0.1:8891"
try:
  with sync_playwright() as pw:
    br = pw.chromium.launch(); errs = []
    def at(day, path="/en/", w=390, h=844, keep=None):
        c = keep or br.new_context(viewport={"width": w, "height": h}); c.clock.install(time=day + "T12:00:00"); m = c.new_page(); m.on("pageerror", lambda e: errs.append(str(e))); m.goto(U + path); m.clock.run_for(2500); m.wait_for_timeout(700); return c, m
    for d, k in {"2026-12-23": None, "2026-12-24": "christmas", "2026-12-26": "christmas", "2026-12-27": None, "2026-12-31": "newyear", "2027-01-03": None, "2027-01-07": "genna", "2027-02-20": "ramadan", "2027-03-09": "eidfitr", "2027-03-12": None, "2027-03-28": "easter", "2027-05-02": "fasika", "2027-05-17": "eidadha", "2027-05-25": "africaday", "2027-08-14": "mawlid", "2027-09-12": "enkutatash", "2027-10-10": None}.items():
        c, m = at(d); on = m.evaluate("document.body.dataset.hol || null"); pic = m.evaluate("heroL[0][0]"); check(f"{d}: {k or 'nothing'}", on == k and m.locator("#hol, #hol2").count() == (2 if k else 0) and (pic == "h-" + k and m.evaluate("async () => { const i = new Image(); i.src = heroUrl(heroL[0], true); await i.decode(); return i.naturalWidth }") == 1600 if k else not pic.startswith("h-")), (on, pic)); c.close()
    for l in "en fr es pt it de nl ar".split():
        for p in ("", "jobs/us/columbus", "terms", "alerts"):
            c, m = at("2027-01-07", f"/{l}/{p}", 360); t = m.inner_text("#hol p span"); check(f"{l} /{p}: greeting in the right language, fits", t == m.evaluate("T[lang].hol_genna") and (l == "en" or t != m.evaluate("T.en.hol_genna")) and not m.evaluate("document.documentElement.scrollWidth > innerWidth"), t); c.close()
    c, m = at("2026-12-25"); m.click("[data-holx]"); m.clock.run_for(500); check("can be hidden", m.locator("#hol").count() == 0 and not m.evaluate("heroL[0][0]").startswith("h-")); m.close(); _, m = at("2026-12-25", keep=c); check("stays hidden for this feast", m.locator("#hol").count() == 0); m.close(); _, m = at("2026-12-31", keep=c); check("the next feast shows", m.evaluate("document.body.dataset.hol") == "newyear")
    def chosen(day, cc, path="/en/", w=390):
        c = br.new_context(viewport={"width": w, "height": 844}); c.add_init_script("localStorage.setItem('adunyaa.v2.me', JSON.stringify({origin:'%s',dest:'',city:'',situation:'',interests:[]}))" % cc); return at(day, path, keep=c)[1]
    for d, cc, k in [("2027-04-04", "SN", "nat-SN"), ("2027-04-04", "GH", None), ("2027-03-06", "GH", "nat-GH"), ("2027-07-23", "SN", "magal"), ("2027-07-23", "", None), ("2027-01-08", "BJ", "vodun"), ("2027-01-19", "ER", "timkat"), ("2027-09-28", "ET", "meskel"), ("2027-03-02", "ET", "adwa"), ("2027-01-14", "MA", "yennayer"), ("2027-01-14", "DZ", None), ("2027-09-24", "ZA", "heritage"), ("2026-12-25", "SN", "christmas"), ("2027-05-24", "ER", "nat-ER")]:
        m = chosen(d, cc); on = m.evaluate("document.body.dataset.hol || null"); check(f"{d}, {cc or 'nothing chosen'}: {k}", on == k and (k is None or m.evaluate("async () => { const i = new Image(); i.src = '/photos/hero/' + heroL[0][0] + '-960.webp'; await i.decode(); return heroL[0][0].startsWith('h-') }")), on)
        if d == "2027-04-04" and k: check("greeting names the country", "Senegal" in m.inner_text("#hol p span")); m.screenshot(path="/tmp/nat-sn.png")
        if k == "magal": m.screenshot(path="/tmp/magal.png")
        if k == "nat-GH": m.goto(U + "/ar/"); m.clock.run_for(1500); m.wait_for_timeout(500); check("Arabic, country named", "غانا" in m.inner_text("#hol p span"), m.inner_text("#hol p span")); m.screenshot(path="/tmp/nat-gh.png")
        m.close()
    m = chosen("2027-04-04", ""); check("every country has flag colours", m.evaluate("Object.keys(NATD).every(k => NATC[k] && NATC[k].length === 3)")); check("nobody is guessed: nothing without a choice", m.locator("#hol").count() == 0)
    m.evaluate("setPlace('SN','Dakar'); render()"); m.wait_for_timeout(300); check("living somewhere is not a choice of origin", m.locator("#hol").count() == 0)
    m.goto(U + "/en/#me"); m.clock.run_for(800); m.wait_for_timeout(300); m.select_option("#me-o", "SN"); m.click("[data-me] [type=submit]"); m.clock.run_for(800); m.wait_for_timeout(300); check("chosen in My space, seen at once", m.evaluate("document.body.dataset.hol") == "nat-SN"); check("the page says so", "celebrates with you" in m.inner_text("#view"))
    check("no script errors", not errs, errs[:3]); br.close()
finally: srv.terminate()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
