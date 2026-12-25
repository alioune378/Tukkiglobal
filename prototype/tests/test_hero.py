"""Homepage pictures (weekly choice, crossfade, pause, reduced motion, weight) and local / nationwide separation. Run after build.py."""
import json, pathlib, subprocess, sys, time
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; U = "http://127.0.0.1:8896/"; P = F = 0
LIB = {x["id"]: x for x in json.loads((H.parent.parent / "content/hero-library.json").read_text(encoding="utf-8"))["images"]}
def check(n, ok, info=""):
    global P, F
    print(("PASS  " if ok else "FAIL  ") + n + (f"  [{str(info)[:400]}]" if info and not ok else "")); P += bool(ok); F += not ok
srv = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8896"]); time.sleep(3)
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); c = b.new_context(viewport={"width": 390, "height": 760}); m = c.new_page(); errs, got = [], []
    m.on("pageerror", lambda e: errs.append(str(e))); m.on("request", lambda r: "/photos/hero/" in r.url and got.append(r.url.split("/")[-1]))
    m.goto(U); m.wait_for_timeout(1500); cur = lambda x=m: x.evaluate("[...document.querySelectorAll('#hero-g image')].pop().getAttribute('href')")
    check("first load fetches one phone-size picture only", len(set(got)) == 1 and got[0].endswith("-960.webp"), got)
    box = "['.hd h1','.sb','.hd .net','.jrs'].map(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.x, r.y, r.width, r.height].map(Math.round) })"
    one, pos = cur(), m.evaluate(box); m.wait_for_timeout(8300); m.wait_for_function("one => [...document.querySelectorAll('#hero-g image')].pop().getAttribute('href') !== one", arg=one, timeout=6000); m.wait_for_timeout(1700)
    check("the next picture fades in, nothing else moves", cur() != one and m.evaluate(box) == pos and m.locator("#hero-g image").count() == 1, [pos, m.evaluate(box)])
    check("only two pictures fetched after one change", len(set(got)) == 2, got)
    m.evaluate("render()"); two = cur(); m.click("#hero-b"); check("pause button says what it will do", m.get_attribute("#hero-b", "aria-label") == "Play the pictures")
    m.wait_for_timeout(10500); check("paused: the picture stays, and still after a reload", cur() == two and (m.reload(), m.wait_for_timeout(500), m.get_attribute("#hero-b", "aria-label"))[2] == "Play the pictures")
    # weekly choice
    W = lambda co, d: m.evaluate("([c, d]) => heroWeek({country: c}, new Date(d + 'T12:00:00')).map(x => x[0])", [co, d])
    a, a2, n = W("US", "2027-01-04"), W("US", "2027-01-08"), W("US", "2027-01-11")
    check("seven themes, one picture each; same set all week, another opening each day; a new set next week", len(a) == 7 and len({LIB[x]["theme"] for x in a}) == 7 and set(a) == set(a2) and W("US", "2027-01-05")[0] != a[0] and set(n) != set(a) and len(set(a) - set(n)) >= 6, [a, n])
    bad = []; seen = {k: set() for k in ("", "US", "CA", "FR", "GB", "AU", "SN")}
    for co in seen:
        for w in range(52):
            t = time.strftime("%Y-%m-%d", time.gmtime(1798718400 + w * 7 * 86400))
            for x in W(co, t):
                seen[co].add(x); s = (int(t[5:7]) % 12 // 3 + (2 if co == "AU" else 0)) % 4
                if LIB[x]["countries"] and co not in LIB[x]["countries"] or LIB[x]["seasons"] and ["winter", "spring", "summer", "autumn"][s] not in LIB[x]["seasons"]: bad.append((co, t, x))
    check("a flag or a landmark is only shown in its own country, summer trees not in winter", not bad, bad[:5]); check("over a year each place sees at least 20 pictures", all(len(v) >= 20 for v in seen.values()), {k: len(v) for k, v in seen.items()})
    check("the day never opens on a clinic or a place of worship", all(LIB[W("US", f"2027-02-{d:02d}")[0]]["theme"] not in ("health-professional-services", "community-belonging") for d in range(1, 29)))
    check("the page says that these pictures are illustrations made with AI", "made with AI" in m.inner_text("#foot"))
    # reduced motion, broken file, computer size
    c2 = b.new_context(reduced_motion="reduce", viewport={"width": 1440, "height": 900}); r = c2.new_page(); r.goto(U); r.wait_for_timeout(600); x = cur(r); r.wait_for_timeout(10000)
    check("reduced motion: one still picture, computer size, with a play button", cur(r) == x and x.endswith("-1600.webp") and r.get_attribute("#hero-b", "aria-label") == "Play the pictures"); c2.close()
    c3 = b.new_context(viewport={"width": 390, "height": 760}); r = c3.new_page(); r.goto(U); r.wait_for_timeout(500); nx = r.evaluate("heroL[1][0]"); r.route(f"**/{nx}-960.webp", lambda q: q.abort()); x = cur(r); r.evaluate("heroNext()"); r.wait_for_timeout(500); r.evaluate("heroNext()"); r.wait_for_timeout(600)
    check("a missing picture is skipped", cur(r) != x and nx not in cur(r), cur(r)); c3.close()
    # local and nationwide
    for co, city in (("US", "Saint Ann"), ("US", "New York"), ("CA", "Montréal")):
        m.evaluate("([a, b]) => setPlace(a, b)", [co, city]); 
        for h in ("#home", "#today"):
            m.goto(U + "?z" + h); m.wait_for_timeout(500)
            z = m.evaluate("""() => [...document.querySelectorAll('#view .sec')].filter(s => s.querySelector('a[href^="#info/"]')).map(s => [s.querySelector('h2') ? s.querySelector('h2').textContent : '', [...s.querySelectorAll('.card.info a[href^="#info/"]')].map(a => { const x = INFO.find(i => i.id === a.getAttribute('href').slice(6)); return [x.id, x.city || '', a.closest('.card').textContent.includes(x.city || 'Nationwide')]; })])""")
            wrong = [(t, i) for t, l in z for i in l if (" in " + city in t and not i[1]) or ("Nationwide" in t and i[1]) or not i[2]]
            check(f"{city} {h}: nothing national under the town's name, national items say so", not wrong and (city != "Saint Ann" or "Nothing local to Saint Ann" in m.inner_text("#view") and any("Nationwide" in t for t, _ in z)), [wrong, z])
    check("no script error", not errs, errs); b.close()
finally: srv.kill()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
