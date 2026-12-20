"""Browser tests for the private prototype (Playwright, Chromium).
Usage: python3 prototype/tests/test_prototype.py  -> screenshots in prototype/tests/shots/"""
import pathlib, sys
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
URL = (ROOT / "dist" / "index.html").as_uri()
SHOTS = ROOT / "tests" / "shots"; SHOTS.mkdir(exist_ok=True)
results = []
def check(name, cond, detail=""):
    results.append((name, bool(cond), detail))

def lum(hexc):
    r, g, b = (int(hexc[i:i+2], 16) / 255 for i in (1, 3, 5))
    f = lambda c: c / 12.92 if c <= 0.03928 else ((c + 0.055) / 1.055) ** 2.4
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b)
def ratio(a, b):
    la, lb = sorted([lum(a), lum(b)], reverse=True); return (la + 0.05) / (lb + 0.05)

for fg, bg, need, label in [("#202321","#F9F6F1",4.5,"charcoal on ivory"),("#9E3D26","#F9F6F1",4.5,"terracotta-ink text on ivory"),
                            ("#FFFFFF","#B6492F",4.5,"white on terracotta button"),("#DCD6CC","#202321",4.5,"footer text on charcoal"),
                            ("#5A5D5A","#F9F6F1",4.5,"muted text on ivory"),("#B6492F","#F9F6F1",3.0,"terracotta UI accents on ivory")]:
    r = ratio(fg, bg); check(f"contrast {label} ({r:.2f}:1 ≥ {need})", r >= need)

with sync_playwright() as p:
    b = p.chromium.launch()
    for name, vw, vh in [("desktop", 1440, 900), ("tablet", 820, 1100), ("mobile", 390, 844), ("mobile375", 375, 667)]:
        pg = b.new_page(viewport={"width": vw, "height": vh}, locale="en-US")
        errors = []; pg.on("pageerror", lambda e: errors.append(str(e))); pg.on("console", lambda m: m.type == "error" and errors.append(m.text))
        pg.goto(URL); pg.wait_for_load_state("load")
        check(f"{name}: no JS errors", not errors, "; ".join(errors))
        sw = pg.evaluate("document.documentElement.scrollWidth"); check(f"{name}: no horizontal overflow ({sw}px ≤ {vw}px)", sw <= vw)
        check(f"{name}: header logo visible", pg.locator(".brand svg").is_visible())
        lw = pg.evaluate("document.querySelector('.brand svg').getBoundingClientRect().width")
        check(f"{name}: header wordmark ≥ 120px wide, brand minimum ({lw:.0f}px)", lw >= 120)
        ratio_ = pg.evaluate("(()=>{const r=document.querySelector('.brand svg').getBoundingClientRect();return r.width/r.height})()")
        check(f"{name}: wordmark aspect ratio preserved ({ratio_:.3f} vs 515/160={515/160:.3f})", abs(ratio_ - 515/160) < 0.02)
        hdr = pg.evaluate("document.querySelector('header.site').getBoundingClientRect().bottom")
        pg.mouse.wheel(0, 1500); pg.wait_for_timeout(150)
        hdr2 = pg.evaluate("document.querySelector('header.site').getBoundingClientRect().top")
        check(f"{name}: header stays sticky on scroll", hdr2 == 0)
        pg.evaluate("window.scrollTo(0,0)")
        small = pg.evaluate("[...document.querySelectorAll('button:not(.dest), a.btn, select, input, nav.tabbar a')].filter(e=>e.offsetParent&&e.getBoundingClientRect().height<36).map(e=>e.textContent.trim()||e.id)")
        check(f"{name}: touch targets ≥ 36px tall", not small, str(small))
        pg.screenshot(path=str(SHOTS / f"{name}_en.png"), full_page=True)
        pg.close()

    pg = b.new_page(viewport={"width": 390, "height": 844}, locale="en-US")
    pg.goto(URL)
    check("EN default: html lang=en", pg.get_attribute("html", "lang") == "en")
    # Discovery reachable early: route form starts within the first mobile screen
    top = pg.evaluate("document.getElementById('route').getBoundingClientRect().top")
    check(f"mobile: origin/destination search starts in first screen ({top:.0f}px < 844)", top < 844)
    feat = pg.evaluate("document.getElementById('featured').getBoundingClientRect().top")
    check(f"mobile: featured section begins within ~1.5 screens ({feat:.0f}px)", feat < 1300)
    how = pg.evaluate("document.getElementById('how').getBoundingClientRect().top")
    biz = pg.evaluate("document.getElementById('businesses').getBoundingClientRect().top")
    check("editorial process explained below content and businesses", how > biz > feat)
    check("from list has 54 countries + 'any'", pg.locator("#from option").count() == 55)
    check("to list has 4 launch + 5 other + 54 Africa + 'any'", pg.locator("#to option").count() == 64)
    check("launch markets group = France, UK, Canada, US", sorted(pg.eval_on_selector_all("#to optgroup:first-of-type option", "o=>o.map(x=>x.value)")) == ["CA","FR","GB","US"])
    check("4 destination tiles marked launch market", pg.locator(".dest.pilot").count() == 4)
    n_content = pg.locator(".lead, .mini, .card, .bcard").count()
    n_test = pg.locator(".lead .test, .mini .test, .card .test, .bcard .test").count()
    check(f"every content/business card labelled TEST ({n_test}/{n_content})", n_content == 14 and n_test == n_content)
    check("every image area labelled as pending approved photo", pg.locator(".ph").count() == pg.locator(".ph .ph-tag").count() == 14)
    check("sponsored disclosure shown on sponsored test card", pg.locator(".bcard .sponsor").count() == 1)
    check("no numbers posing as engagement stats", not pg.evaluate("/\\b\\d[\\d,.]*\\s*(readers|members|views|users|lecteurs|membres|vues)\\b/i.test(document.body.innerText)"))
    check("mobile bottom navigation visible", pg.locator("nav.tabbar").is_visible())
    check("desktop nav hidden on mobile", not pg.locator("nav.primary").is_visible())
    pg.click("nav.tabbar a[href='#businesses']")
    check("tab bar marks current tab", pg.get_attribute("nav.tabbar a[href='#businesses']", "aria-current") == "page")
    pg.select_option("#from", "SN"); pg.select_option("#to", "GB"); pg.click("#route button[type=submit]")
    st = pg.text_content("#route-status"); check("route search reports honestly (no fake results)", "Senegal → United Kingdom" in st and "No published guides" in st, st)
    pg.click(".dest[data-to=FR]")
    check("destination tile sets destination", pg.input_value("#to") == "FR")
    pg.click("button[data-lang=fr]")
    check("FR: html lang=fr", pg.get_attribute("html", "lang") == "fr")
    check("FR: tagline translated", "Connecter l’Afrique et sa diaspora." in pg.text_content(".intro .tag"))
    check("FR: country names translated", pg.locator("#from option[value=SN]").text_content() == "Sénégal")
    check("FR: selections kept after switching", pg.input_value("#from") == "SN" and pg.input_value("#to") == "FR")
    untranslated = pg.evaluate("""(()=>{const en=['Sign in','Practical guides','Become a contributor','Screened businesses','Featured','Photo slot','Photo pending','Explore by destination','Stories from the diaspora'];
       return en.filter(s=>document.body.innerText.includes(s));})()""")
    check("FR: no leftover English UI strings", not untranslated, str(untranslated))
    sw = pg.evaluate("document.documentElement.scrollWidth"); check(f"FR mobile: no horizontal overflow ({sw}px)", sw <= 390)
    pg.evaluate("window.scrollTo(0,0)"); pg.screenshot(path=str(SHOTS / "mobile_fr_top.png"))
    pg.screenshot(path=str(SHOTS / "mobile_fr.png"), full_page=True)
    pg.reload(); check("language choice persists on reload", pg.get_attribute("html", "lang") == "fr")
    pg.click("button[data-lang=en]")
    pg.click(".contrib .btn.solid"); check("sign-in dialog opens from contributor CTA", pg.locator("dialog#signin").is_visible())
    check("focus moves to email field", pg.evaluate("document.activeElement.id") == "email")
    pg.fill("#email", "not-an-email"); pg.click("#send-link"); check("invalid email rejected", pg.text_content("#signin-status") == "")
    pg.fill("#email", "test@example.com"); pg.click("#send-link")
    check("dialog states that no email is sent (prototype)", "Prototype only" in pg.text_content("#signin-status"))
    pg.keyboard.press("Escape"); check("Escape closes dialog", not pg.locator("dialog#signin").is_visible())
    pg.click(".list-cta .btn"); check("business-listing CTA opens sign-in", pg.locator("dialog#signin").is_visible()); pg.keyboard.press("Escape")
    pg.reload(); pg.keyboard.press("Tab"); check("first Tab reaches skip link", pg.evaluate("document.activeElement.className") == "skip")
    check("home link has accessible name 'ADUNYAA — home'", pg.get_attribute(".brand", "aria-label") == "ADUNYAA — home")
    check("page title is ADUNYAA", pg.title() == "ADUNYAA — Private prototype")
    check("one h1 on page", pg.locator("h1").count() == 1)
    check("noindex set (private)", pg.get_attribute("meta[name=robots]", "content") == "noindex, nofollow")
    # --- rebrand checks ---
    html = pg.content()
    vis = pg.evaluate("document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label],meta[content],[placeholder],[title]')].map(e=>(e.getAttribute('aria-label')||'')+' '+(e.getAttribute('content')||'')+' '+(e.getAttribute('placeholder')||'')+' '+(e.getAttribute('title')||'')).join(' ')")
    check("EN: no TUKKI in visible text, title, meta or accessible names", "tukki" not in vis.lower())
    KIT = ROOT.parent / "brand" / "SVG"
    import re as _re
    dpaths = lambda t: _re.findall(r' d="([^"]+)"', t)
    hdr_svg = pg.evaluate("document.querySelector('.brand svg').outerHTML")
    ftr_svg = pg.evaluate("document.querySelector('footer.site svg').outerHTML")
    check("header logo paths identical to kit 01_ADUNYAA_Primary.svg", dpaths(hdr_svg) == dpaths((KIT/"01_ADUNYAA_Primary.svg").read_text()))
    check("footer logo paths identical to kit 02_ADUNYAA_Reverse.svg", dpaths(ftr_svg) == dpaths((KIT/"02_ADUNYAA_Reverse.svg").read_text()))
    check("header logo colours unchanged (charcoal + terracotta)", set(_re.findall(r'fill="(#[0-9A-Fa-f]{6})"', hdr_svg)) == set(_re.findall(r'fill="(#[0-9A-Fa-f]{6})"', (KIT/"01_ADUNYAA_Primary.svg").read_text())))
    import base64 as _b64
    fav = pg.get_attribute("link[rel=icon][type='image/svg+xml']", "href")
    check("SVG favicon is the kit favicon.svg", _b64.b64decode(fav.split(",",1)[1]) == (ROOT.parent/"brand"/"Web"/"favicon.svg").read_bytes())
    dist = ROOT / "dist"
    import json as _json
    man = _json.loads((dist/"manifest.webmanifest").read_text())
    check("manifest: name ADUNYAA, 192 + 512 icons present on disk", man["name"] == "ADUNYAA" and all((dist/i["src"]).exists() for i in man["icons"]))
    check("apple-touch-icon + favicon.ico linked and present", (dist/"apple-touch-icon.png").exists() and (dist/"favicon.ico").exists() and pg.locator("link[rel=apple-touch-icon]").count()==1)
    links = pg.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].map(a=>a.getAttribute('href')).filter(h=>h.length>1&&!document.getElementById(h.slice(1)))")
    check("no broken in-page links", not links, str(links))
    pg.click("button[data-lang=fr]")
    vis = pg.evaluate("document.body.innerText + ' ' + document.title + ' ' + [...document.querySelectorAll('[aria-label]')].map(e=>e.getAttribute('aria-label')).join(' ')")
    check("FR: no TUKKI anywhere visible", "tukki" not in vis.lower())
    check("FR: title + home label in French", pg.title() == "ADUNYAA — Prototype privé" and pg.get_attribute(".brand","aria-label") == "ADUNYAA — accueil")
    check("FR: editorial promise kept", "Connecter l’Afrique et sa diaspora." in vis)
    pg.click("button[data-lang=en]")
    pg.close()
    pg = b.new_page(viewport={"width": 1440, "height": 900})
    pg.goto(URL)
    top = pg.evaluate("document.getElementById('featured').getBoundingClientRect().top")
    check(f"desktop: featured content starts in first screen ({top:.0f}px < 900)", top < 900)
    pg.screenshot(path=str(SHOTS / "desktop_top.png"))
    b.close()

w = max(len(n) for n, _, _ in results)
for n, ok, d in results: print(f"{'PASS' if ok else 'FAIL'}  {n}" + (f"   -> {d}" if not ok and d else ""))
failed = sum(not ok for _, ok, _ in results); print(f"\n{len(results)-failed} passed, {failed} failed")
sys.exit(1 if failed else 0)
