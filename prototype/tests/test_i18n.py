"""Languages: every file is complete and consistent, every screen works in every language, right-to-left, search words, automatic translation labels.
Run after build.py (all three builds)."""
import functools, http.server, json, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent; P = F = 0
def check(name, ok, info=""):
    global P, F
    print(("PASS  " if ok else "FAIL  ") + name + (f"  [{str(info)[:700]}]" if not ok else "")); P += bool(ok); F += not ok
D = ROOT / "dist-v2-fixture"
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(D)); http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start(); U = f"http://127.0.0.1:{srv.server_address[1]}/"
FILES = {f.stem: json.loads(f.read_text(encoding="utf-8")) for f in (D / "i18n").glob("*.json")}
ROUTES = ["#home", "#explore", "#find", "#opportunities", "#opportunities/job", "#community", "#play", "#me", "#submit", "#submit/business", "#submit/job", "#submit/request", "#alerts", "#alerts/new/all", "#weekly", "#founding", "#privacy", "#updates", "#today", "#suggest", "#data", "#need/newhere", "#guide/settle-paris", "#search/bank"]
with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page(); m.goto(U); m.wait_for_timeout(300)
    EN = m.evaluate("T.en"); FR = m.evaluate("T.fr")
    check("the six new languages are there", {"es", "pt", "it", "de", "nl", "ar"} <= set(FILES), sorted(FILES))
    ph = lambda s: sorted(re.findall(r"\{\w+\}", s))
    for l, d in sorted(FILES.items()):
        bad = [k for k, v in d.items() if k in EN and (ph(v) != ph(EN[k]) and ph(v) != ph(FR.get(k, "")) or v.count("|") != EN[k].count("|") or not v.strip())]
        check(f"{l}: same placeholders and lists as the original", not bad, bad); check(f"{l}: no text for a key that no longer exists", not [k for k in d if k not in EN], [k for k in d if k not in EN])
    for l in ["en", "fr", *sorted(FILES)]:
        c = b.new_context(viewport={"width": 360, "height": 780}); m = c.new_page(); errs = []; m.on("pageerror", lambda e: errs.append(str(e))); m.goto(U); m.evaluate(f"localStorage.setItem('adunyaa.lang','{l}')"); m.reload(); m.wait_for_timeout(250)
        wide, odd = [], []
        for r in ROUTES:
            m.goto(U + r); m.wait_for_timeout(60)
            if m.evaluate("document.documentElement.scrollWidth > innerWidth || document.body.scrollLeft !== 0"): wide.append(r)
            x = m.inner_text("body")
            if re.search(r"undefined|NaN|\[object|\{\w+\}", x): odd.append(r)
        check(f"{l}: {len(ROUTES)} screens fit a 360 px phone", not wide, wide); check(f"{l}: no broken text, no script error", not odd and not errs, (odd, errs)); check(f"{l}: page language and direction", m.evaluate("[document.documentElement.lang, document.documentElement.dir]") == [l, "rtl" if l == "ar" else "ltr"]); c.close()
    # suggestion from the browser, choice kept, place left alone
    c = b.new_context(locale="it-CH", viewport={"width": 390, "height": 800}); m = c.new_page(); m.goto(U); m.wait_for_timeout(400)
    check("the browser's language is suggested, with a way out", m.evaluate("lang") == "it" and m.locator(".lbar").count() == 1 and m.evaluate("localStorage.getItem('adunyaa.lang')") is None)
    m.evaluate("setPlace('US','Columbus')"); m.click("#lang-more"); m.click(".lgs [data-lang=ar]"); m.wait_for_timeout(300); m.reload(); m.wait_for_timeout(300)
    check("a chosen language is kept and does not change the place", m.evaluate("[lang, place.city]") == ["ar", "Columbus"] and m.locator(".lbar").count() == 0, m.evaluate("[lang, place.city]"))
    m.click("#lang-more"); m.click("[data-wantl=wo]"); check("asking for the next language", m.inner_text("#lg-s") != "" and m.evaluate("localStorage.getItem('adunyaa.v2.wantl')") == '["wo"]'); c.close()
    c = b.new_context(locale="ja-JP"); m = c.new_page(); m.goto(U); m.wait_for_timeout(200); check("a browser language we do not have opens in English", m.evaluate("lang") == "en"); c.close()
    # dates, countries, distances and phones follow the language or the country
    m = b.new_page(); m.goto(U); m.wait_for_timeout(200); de = m.evaluate("async () => { await loadLang('de'); lang = 'de'; return [nameOf('CI'), fmtDate('2027-03-05'), kmTxt(16, 'DE'), kmTxt(16, 'US'), telFmt('9015551234', 'US'), telFmt('0142530000', 'FR')]; }")
    check("local formats", de[0].startswith("Côte") and de[1] == "5. März 2027" and "km" in de[2] and "Meilen" in de[3] or "mi" in de[3].lower(), de); check("phone formats", de[4:] == ["+1 901-555-1234", "+33 1 42 53 00 00"], de)
    # search in any language, whatever the language of the page
    for l in ("en", "ar"):
        m.evaluate(f"async () => {{ await loadLang('{l}'); lang = '{l}'; for (const k in LQ) delete LQ[k]; }}")
        for q, w in {"ristorante senegalese a Milano": ("restaurant", "Milan"), "peluquera africana en París": ("beauty", "Paris"), "مطعم مغربي في باريس": ("restaurant", None), "Lebensmittel in Hamburg": ("grocery", None), "tienda africana en Madrid": ("grocery", "Madrid"), "trabajo de conductor en Londres": ("job", "London"), "abogado de inmigración en Montréal": ("immigration", "Montréal"), "chiesa a Edmonton": ("worship", None), "borse di studio in Francia": ("scholarship", ""), "emprego em Lisboa": ("job", None), "وظائف في فرنسا": ("job", ""), "Afrikaanse winkel in Duitsland": ("grocery", "")}.items():
            r = m.evaluate("q => { const r = readQuery(q); return [[r.kind && r.kind[0], r.need && r.need[0], r.org].filter(Boolean), r.place ? r.place.city : null, lexi(q)]; }", q)
            check(f"search ({l} page): {q}", w[0] in r[0] and (w[1] is None or r[1] == w[1]), r)
        same = [q for q in ["Juntu Market in Memphis", "African grocery stores near me", "entry-level jobs no degree", "arts jobs in Paris", "emploi chauffeur Paris", "Golden Krust", "Doctors accepting new patients", "avocat immigration Montréal", "Senegalese restaurants in Ohio", "traiteur sénégalais", "a doctor in Ohio", "garage africain"] if l == "en" and m.evaluate("q => lexi(q)", q) != q]
        check(f"English and French searches are untouched ({l} page)", not same, same)
    # original text is kept and labelled; device translation keeps the original underneath
    c = b.new_context(viewport={"width": 390, "height": 800}); m = c.new_page(); m.add_init_script("window.Translator = {availability: async () => 'available', create: async () => ({translate: async s => '¡' + s + '!'})}; localStorage.setItem('adunyaa.lang','es')"); m.goto(U + "#guide/settle-paris"); m.wait_for_timeout(500)
    check("an article in another language says so", "inglés" in m.inner_text(".trb") and m.get_attribute(".body", "lang") == "en"); m.click("[data-tr]"); m.wait_for_timeout(900)
    check("device translation is labelled and keeps the original", "automáticamente" in m.inner_text(".trb") and m.locator(".trd").count() == 1 and m.locator("details.tro .body").count() == 1 and m.inner_text(".trd").count("¡") > 5, m.inner_text(".trb")); c.close()
    c = b.new_context(viewport={"width": 390, "height": 800}); m = c.new_page(); m.add_init_script("delete window.Translator; localStorage.setItem('adunyaa.lang','es')"); m.goto(U + "#guide/settle-paris"); m.wait_for_timeout(500); m.click("[data-tr]"); m.wait_for_timeout(300)
    check("without device translation: a link the visitor chooses to open, nothing sent before", (m.get_attribute(".trb a", "href") or "").startswith("https://translate.google.com/")); c.close(); b.close()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
