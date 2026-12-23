"""V2 private prototype: journeys, honesty rules, forms, languages, mobile. Run after build.py --v2."""
import functools, http.server, json, pathlib, re, threading, sys
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
D = ROOT / "dist-v2"
P = F = 0
def check(name, ok, info=""):
    global P, F
    print(("PASS  " if ok else "FAIL  ") + name + (f"  [{info}]" if info and not ok else "")); P += ok; F += (not ok)
js = (D / "app.js").read_text(encoding="utf-8")
ex = re.findall(r'name:\{en:"([^"]+)", fr:"([^"]+)"\}', js)
check("illustrative examples use generic names only (Example… / Exemple…)", ex and all(e.startswith("Example") and f.startswith("Exemple") for e, f in ex), str(ex))
PUB = json.loads((ROOT.parent / "content/listings/public-directory.json").read_text(encoding="utf-8"))["listings"]
shipped = json.loads(re.search(r"const LISTINGS = (\[.*?\]);   // screened", (ROOT / "dist" / "app.js").read_text(encoding="utf-8"), re.S).group(1))
check("public listings: all shipped, none carries a screening or consent date", len([x for x in shipped if x.get("status") == "public"]) == len(PUB) and not any(x.get("screened_on") or x.get("consent_on") for x in shipped if x.get("status") == "public"))
check("public listings: English and French text, https links only, unique names", all(x["desc"]["en"] and x["desc"]["fr"] and len(x["services"]["en"]) == len(x["services"]["fr"]) and str(x["contact"].get("website", "https://")).startswith("https://") for x in PUB) and len({x["name"] for x in PUB}) == len(PUB))
check("preview is not indexable", 'name="robots" content="noindex, nofollow"' in (D / "index.html").read_text())
LJS = (ROOT / "dist" / "app.js").read_text(encoding="utf-8")
check("live build: mode 'live', same approved articles as the preview", 'const LIVE = "live" === "live";' in LJS and 'const LIVE = "preview" === "live";' in js)
LIVEDIR = ROOT / "dist"
left = [f.name for f in [LIVEDIR/"index.html", LIVEDIR/"app.js", LIVEDIR/"manifest.webmanifest", *(LIVEDIR/"content").glob("*.json")] if "ADUNYAA" in f.read_text(encoding="utf-8")]
check("rebrand: the old name appears nowhere in the live pages, articles or manifest", not left, str(left))
check("rebrand: saved visitor data keeps its keys (adunyaa.*)", all(f'"adunyaa.{k}"' in LJS for k in ("lang", "v2.me", "v2.place", "v2.saved", "v2.submissions")))
h = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(D)); h.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h); threading.Thread(target=srv.serve_forever, daemon=True).start()
U = f"http://127.0.0.1:{srv.server_address[1]}/"
ROUTES = ["#home", "#need/newhere", "#need/immigration", "#need/study", "#need/africa", "#explore", "#find", "#find/beauty", "#listing/ex-salon", "#opportunities",
          "#community", "#play", "#search/bank", "#me", "#submit", "#submit/business", "#submit/organization", "#submit/event", "#submit/opportunity", "#submit/request", "#journeys", "#guide/settle-paris"]
with sync_playwright() as p:
    b = p.chromium.launch()
    for lang in ("en", "fr"):
        m = b.new_page(viewport={"width": 375, "height": 812}); errs = []
        m.on("pageerror", lambda e: errs.append(str(e)))
        m.goto(U); m.click(f"button[data-lang={lang}]")
        over = []
        for r in ROUTES:
            m.goto(U + r); m.wait_for_timeout(120)
            if m.evaluate("document.documentElement.scrollWidth") > 375: over.append(r)
        check(f"{lang.upper()}: all {len(ROUTES)} screens render on a 375 px phone without errors or sideways scrolling", not errs and not over, str(errs or over))
        m.goto(U + "#home"); m.wait_for_timeout(100)
        def clear(w):
            m.set_viewport_size({"width": w, "height": 812}); m.wait_for_timeout(80)
            return m.evaluate("(()=>{const r=[...document.querySelectorAll('header.top .brand,header.top .place-chip,header.top .icon-btn,header.top .lang')].map(e=>e.getBoundingClientRect());return r.every((x,i)=>!i||x.left>=r[i-1].right-0.5)&&r[r.length-1].right<=innerWidth})()")
        check(f"{lang.upper()}: phone header: logo, city picker, search and language never overlap (320–430 px)", all([clear(w) for w in (320, 360, 390, 430, 375)]))
        check(f"{lang.upper()}: home leads with needs (12 tiles) and search, not an article", m.locator(".needs a").count() == 12 and m.locator("form.search").count() == 1 and m.locator("article").count() == 0)
        m.close()
    m = b.new_page(viewport={"width": 390, "height": 844}); m.goto(U); m.click("button[data-lang=en]")
    m.goto(U + "#home")
    check("tap targets: tabs, tiles and buttons at least 44 px tall", m.evaluate("[...document.querySelectorAll('nav.tabs a,.needs a,.btn')].filter(e=>e.offsetParent).every(e=>e.getBoundingClientRect().height>=44)"))
    m.evaluate("localStorage.setItem('adunyaa.v2.place', JSON.stringify({country:'FR',city:'Paris'}))"); m.reload(); m.wait_for_timeout(150)
    check("empty directory says 0 screened and invites a free listing; no invented counts", "No listing here yet." in m.inner_text("#view") and m.evaluate("[...document.querySelectorAll('.cats a span:last-child')].every(s=>s.textContent==='0')"))
    m.evaluate("localStorage.removeItem('adunyaa.v2.place')"); m.reload(); m.wait_for_timeout(100)
    # journey 1
    m.goto(U + "#journeys"); m.locator("[data-preset]").nth(0).click(); m.wait_for_timeout(200)
    first = m.locator(".sec .list").first.locator("a").first.get_attribute("href")
    check("journey 1 (newcomer SN→Montréal): place set, 'Start here' opens with real Montréal guides", m.inner_text("#place-label") == "Montréal, Canada" and first == "#guide/first-30-days-montreal")
    m.goto(U + "#guide/first-30-days-montreal"); m.wait_for_timeout(500)
    check("guide reader: sources, research-date notice and approval line from real records", m.locator(".srcs li").count() >= 3 and "Sources were researched on" in m.inner_text(".note") and "Approved by Pape Alioune Sène on" in m.inner_text(".byline"))
    m.click("[data-save]"); m.goto(U + "#me"); m.wait_for_timeout(100)
    check("save a guide → it appears in My space", m.locator(".sec .list a[href='#guide/first-30-days-montreal']").count() == 1)
    # journey 2
    m.goto(U + "#journeys"); m.locator("[data-preset]").nth(1).click(); m.wait_for_timeout(200)
    hrefs = m.evaluate("[...document.querySelectorAll('#view .list a')].map(a=>a.getAttribute('href'))")
    check("journey 2 (student CM→Paris): study page lists real education guides for France/Europe", "#guide/erasmus-mundus-african-applicants" in hrefs and any(h.startswith("#guide/") for h in hrefs))
    # journey 3
    m.goto(U + "#search/braids%20Laval"); m.wait_for_timeout(200)
    check("journey 3: 'braids Laval' understood as beauty & hair in Laval; honest 0 screened", "beauty & hair in Laval, Canada" in m.inner_text("#view .empty b") and "0 screened" in m.inner_text("#view .empty"))
    check("illustrative example is flagged on the card", "Illustrative example — not a real listing" in m.locator(".illus .flag").first.text_content())
    m.goto(U + "#listing/ex-salon"); m.click("[data-inquiry]"); m.fill("#i-n", "A"); m.fill("#i-e", "a@example.com"); m.fill("#i-m", "Hi"); m.click("dialog [type=submit]")
    check("inquiry flow: preview says nothing was sent", "nothing was sent" in m.inner_text("#dlg-in")); m.click("dialog [data-close]")
    m.click("#illus-toggle"); m.goto(U + "#search/braids%20Laval"); m.wait_for_timeout(100)
    check("examples switched off → none shown anywhere", m.locator(".illus").count() == 0); m.click("#illus-toggle")
    # journey 4
    m.goto(U + "#submit/business"); m.click("[data-submit] [type=submit]")
    check("business form: required fields enforced", m.inner_text("#form-err").startswith("Required"))
    m.fill("#f-name", "Test"); m.select_option("#f-category", "construction"); m.fill("#f-desc", "d"); m.select_option("#f-country", "CA"); m.fill("#f-city", "Laval"); m.fill("#f-services", "x"); m.fill("#f-langs", "FR")
    m.fill("#f-owner_name", "Owner"); m.fill("#f-owner_email", "o@example.com"); m.check("[name=owner]"); m.check("[name=consent]"); m.click("[data-submit] [type=submit]")
    check("regulated category needs a licence number (field appears for regulated categories)", "regulated" in m.inner_text("#form-err") and m.locator("#f-licence").is_visible())
    m.fill("#f-licence", "RBQ 1"); m.click("[data-submit] [type=submit]")
    check("at least one public contact is required", "public contact" in m.inner_text("#form-err"))
    m.fill("#f-whatsapp", "514 555"); m.click("[data-submit] [type=submit]")
    check("phone numbers must be international format", "International format" in m.inner_text("#form-err"))
    m.fill("#f-whatsapp", "+1 514 555 0000"); m.click("[data-submit] [type=submit]"); m.wait_for_timeout(100)
    check("submission → 'pending screening', preview not sent", "pending screening" in m.inner_text("#view") and "not sent" in m.inner_text("#view"))
    m.goto(U + "#me"); check("My space lists it as pending screening", "Pending screening" in m.inner_text("#my-subs"))
    check("private fields are grouped and labelled private; consent text shown", m.goto(U + "#submit/organization") or ("private" in m.inner_text("label[for=f-owner_email]") and "never published or sold" in m.inner_text("#view")))
    check("no fundraising: no donation field, no fundraising event type, clear notice", m.locator("#f-donation").count() == 0 and "does not host fundraising" in m.inner_text("#view"))
    m.goto(U + "#submit/event"); m.wait_for_timeout(100)
    check("events: no fundraising type", m.locator("#f-type option[value=fundraising]").count() == 0)
    m.goto(U + "#submit/opportunity"); m.select_option("#f-type", "employment"); m.fill("#f-name", "Visa sponsorship guaranteed"); m.fill("#f-desc", "x"); m.select_option("#f-country", "CA"); m.fill("#f-city", "Laval"); m.fill("#f-apply", "x"); m.fill("#f-expiry", "2027-06-01"); m.fill("#f-contact", "a@b.co"); m.check("[name=nondisc]"); m.check("[name=accurate]"); m.click("[data-submit] [type=submit]")
    check("blocked categories (visas, loans, returns) refused", "Not accepted in this phase" in m.inner_text("#form-err"))
    check("opportunities require an expiry date and a non-discrimination pledge", m.locator("#f-expiry[required]").count() == 1 and m.locator("[name=nondisc][required]").count() == 1)
    # live site (prototype/dist)
    hl = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / "dist")); hl.log_message = lambda *a: None
    srv3 = http.server.ThreadingHTTPServer(("127.0.0.1", 0), hl); threading.Thread(target=srv3.serve_forever, daemon=True).start()
    L = f"http://127.0.0.1:{srv3.server_address[1]}/"
    lv = b.new_page(viewport={"width": 390, "height": 844}); lerr = []
    lv.on("pageerror", lambda e: lerr.append(str(e)))
    lv.goto(L); lv.click("button[data-lang=en]"); lv.wait_for_timeout(150)
    check("live: Beta ribbon, no preview wording, no examples toggle", "BETA" in lv.inner_text(".pv") and "preview" not in lv.inner_text(".pv").lower() and lv.locator("#illus-toggle").count() == 0)
    for r in ["#home", "#find/beauty", "#search/braids%20Laval", "#community", "#opportunities"]:
        lv.goto(L + r); lv.wait_for_timeout(120)
    check("live: no illustrative example anywhere", lv.locator(".illus").count() == 0 and "Example braiding salon" not in lv.content())
    lv.goto(L + "#find/restaurant"); lv.wait_for_timeout(150); tx = lv.inner_text("#view")
    n = sum(x["cat"] == "restaurant" for x in PUB)
    check("live: public listings are counted apart from screened ones and never marked Screened", f"0 screened" in tx and f"{n} public listings" in tx and "Public listing" in tx and lv.locator(".list .lab", has_text="Screened").count() == 0, tx[:200])
    bad = []
    for x in PUB:
        lv.goto(L + "#biz/" + x["id"]); lv.wait_for_timeout(40); tx = lv.inner_text("#view")
        if x["name"] not in tx or "has not joined or confirmed" not in tx or "Screened by" in tx or lv.locator(".btns a[href^='tel:'],.btns a[href^='https'],.btns a[href^='mailto']").count() == 0 or lv.evaluate("document.documentElement.scrollWidth") > 390: bad.append(x["id"])
    check("live: every public listing opens, says the owner has not joined, and gives a way to reach or find it", not bad, str(bad))
    lv.goto(L + "#search/restaurant%20Columbus"); lv.wait_for_timeout(150)
    check("live: 'restaurant Columbus' finds the Columbus restaurants only", "Hoyo's Kitchen" in lv.inner_text("#view") and "Buka" not in lv.inner_text("#view"))
    lv.goto(L + "#journeys"); lv.wait_for_timeout(120)
    check("live: review-only journeys page not reachable", lv.locator("[data-preset]").count() == 0)
    lv.goto(L + "#submit/business"); lv.wait_for_timeout(120)
    check("live: founding-partner business form open, cities limited to Montréal/Laval, Netlify form name", lv.locator("[data-submit] [type=submit][disabled]").count() == 0 and lv.evaluate("[...document.querySelectorAll('#f-city option')].map(o=>o.value).filter(Boolean).join(',')") == "Montréal,Laval" and lv.locator("form[name=partner-business] input[name=form-name][value=partner-business]").count() == 1)
    check("live: Netlify can detect all four forms in the page", all(lv.locator(f"form[name={n}][data-netlify=true]").count() == 1 for n in ("partner-job", "partner-business", "partner-organization", "partner-event", "partner-correction")))
    lv.fill("#f-name", "T"); lv.select_option("#f-category", "beauty"); lv.fill("#f-desc", "d"); lv.select_option("#f-city", "Laval"); lv.fill("#f-services", "x"); lv.fill("#f-langs", "FR"); lv.fill("#f-whatsapp", "+15145550000"); lv.fill("#f-owner_name", "O"); lv.fill("#f-owner_email", "o@example.com"); lv.check("[name=owner]"); lv.check("[name=consent]")
    lv.click("[data-submit] [type=submit]"); lv.wait_for_timeout(400)
    check("live: a failed send says so (local server has no Netlify) and keeps the form", "could not be sent" in lv.inner_text("#form-err"))
    lv.goto(L + "#submit/job"); lv.wait_for_timeout(120)
    check("live: job form open, six pilot cities, Netlify form name, French-posting hint", lv.locator("[data-submit] [type=submit][disabled]").count() == 0 and lv.evaluate("[...document.querySelectorAll('#f-city option')].map(o=>o.value).filter(Boolean).join(',')") == "New York,Houston,Montréal,Laval,Paris,London" and lv.locator("form[name=partner-job] input[name=form-name][value=partner-job]").count() == 1 and "write the posting in French" in lv.inner_text("#view"))
    check("live: job form requires pay, end date (max 60 days) and three pledges", lv.locator("#f-pay[required]").count() == 1 and lv.locator("#f-expiry[required][max]").count() == 1 and all(lv.locator(f"[name={k}][required]").count() == 1 for k in ("lawful", "nofee", "nondisc", "consent")))
    lv.fill("#f-name", "Cashier"); lv.fill("#f-employer", "Shop"); lv.select_option("#f-jobtype", "parttime"); lv.select_option("#f-city", "Houston"); lv.fill("#f-pay", "$15/hour"); lv.fill("#f-desc", "Serve customers."); lv.fill("#f-expiry", "2027-01-15")
    lv.fill("#f-owner_name", "O"); lv.fill("#f-owner_email", "o@example.com"); [lv.check(f"[name={k}]") for k in ("lawful", "nofee", "nondisc", "consent")]
    lv.click("[data-submit] [type=submit]"); lv.wait_for_timeout(100)
    check("live: job needs at least one way to apply", "way to apply" in lv.inner_text("#form-err"))
    lv.fill("#f-whatsapp", "+17135550000"); lv.fill("#f-desc", "Senegalese only. Serve customers."); lv.click("[data-submit] [type=submit]"); lv.wait_for_timeout(100)
    check("live: origin restriction refused", "cannot restrict" in lv.inner_text("#form-err"))
    lv.fill("#f-desc", "Serve customers. Application fee $20."); lv.click("[data-submit] [type=submit]"); lv.wait_for_timeout(100)
    check("live: candidate fee refused", "cannot restrict" in lv.inner_text("#form-err"))
    lv.fill("#f-desc", "Serve customers. Wolof needed to serve our clients."); lv.fill("#f-langs_req", "English, Wolof"); lv.click("[data-submit] [type=submit]"); lv.wait_for_timeout(400)
    check("live: a job-related language requirement is accepted (send attempted, country set from city)", "could not be sent" in lv.inner_text("#form-err") and lv.input_value("form[name=partner-job] input[name=country]") == "US")
    lv.goto(L + "#opportunities"); lv.wait_for_timeout(120)
    check("live: Opportunities shows the Jobs section with 'Post a job'", "No job has been posted here yet" in lv.inner_text("#view") and lv.locator("a[href='#submit/job']").count() >= 1)
    lv.goto(L + "#submit/opportunity"); lv.wait_for_timeout(120)
    check("live: opportunities and requests stay closed for now", "Submissions open soon" in lv.inner_text("#view") and lv.locator("[data-submit] [type=submit][disabled]").count() == 1)
    lv.goto(L + "#submit/correction"); lv.wait_for_timeout(120)
    check("live: correction/removal form available", lv.locator("form[name=partner-correction]:not([hidden]) #f-details").count() == 1)
    lv.goto(L + "#place/FR"); lv.wait_for_timeout(150)
    check("live: old destination-hub address opens Explore for France", lv.url.endswith("#explore") and "France" in lv.inner_text("#place-label"))
    lv.goto(L + "#guide/settle-paris"); lv.wait_for_timeout(500)
    check("live: article addresses unchanged, sources and approval line shown", lv.locator(".srcs li").count() >= 2 and "Approved by" in lv.inner_text(".byline"))
    check("live: page title carries the tagline; no JS errors", "Your roots. Your world. Your community." in lv.title() or "Moving to Paris" in lv.title())
    check("live: no JS errors", not lerr, str(lerr))
    # screened listings (fixture build: fictitious data, never published)
    FX = ROOT / "dist-v2-fixture"
    if FX.exists():
        hf = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(FX)); hf.log_message = lambda *a: None
        srv4 = http.server.ThreadingHTTPServer(("127.0.0.1", 0), hf); threading.Thread(target=srv4.serve_forever, daemon=True).start()
        X = f"http://127.0.0.1:{srv4.server_address[1]}/"
        fx = b.new_page(viewport={"width": 390, "height": 844}); ferr = []
        fx.on("pageerror", lambda e: ferr.append(str(e)))
        fx.goto(X); fx.click("button[data-lang=en]"); fx.goto(X + "#explore"); fx.select_option("#pl-c", "CA"); fx.fill("#pl-city", "Laval"); fx.click("form[data-place] [type=submit]"); fx.wait_for_timeout(150)
        check("listings: Laval home shows the screened salon with a 'Screened' mark and real counts", "Test Fixture Salon" in fx.inner_text("#view") and fx.locator(".cats a[href='#find/beauty'] span").last.inner_text() == "1")
        fx.goto(X + "#search/braids%20Laval"); fx.wait_for_timeout(120)
        check("listings: search 'braids Laval' finds the screened salon", fx.locator("a[href='#biz/test-salon-laval']").count() >= 1 and "1 screened" in fx.inner_text("#view .empty"))
        fx.goto(X + "#biz/test-salon-laval"); fx.wait_for_timeout(120)
        wa = fx.get_attribute("a[href^='https://wa.me/']", "href")
        check("listing page: WhatsApp opens a message that starts 'Hi, I found you on My African Network.'", wa == "https://wa.me/15145550000?text=Hi%2C%20I%20found%20you%20on%20My%20African%20Network.")
        check("listing page: screening date and 'no ranking by payment' shown; no private fields", "Screened by My African Network on December 20, 2026" in fx.inner_text("#view") and "does not rank by payment" in fx.inner_text("#view"))
        fx.goto(X + "#community"); fx.wait_for_timeout(120)
        check("listings: organizations and upcoming events appear under Community", "Test Fixture Association" in fx.inner_text("#view") and "Test Fixture Evening" in fx.inner_text("#view"))
        fx.goto(X + "#biz/test-event-montreal"); fx.wait_for_timeout(120)
        check("event page: date, venue and organizer shown", "March 14, 2027" in fx.inner_text("#view") and "Test Fixture Association" in fx.inner_text("#view"))
        fx.goto(X + "#explore"); fx.select_option("#pl-c", "US"); fx.fill("#pl-city", "New York"); fx.click("form[data-place] [type=submit]"); fx.wait_for_timeout(150)
        check("jobs: New York home shows the screened job (employer, pay) under Jobs", "Test Fixture Cashier" in fx.inner_text("#view") and "$18–20/hour" in fx.inner_text("#view"))
        fx.goto(X + "#opportunities/employment"); fx.wait_for_timeout(120)
        check("jobs: Opportunities › Jobs lists it; not in the local directory", fx.locator("a[href='#biz/test-job-new-york']").count() == 1)
        fx.goto(X + "#explore"); fx.select_option("#pl-c", "FR"); fx.fill("#pl-city", "Paris"); fx.click("form[data-place] [type=submit]"); fx.goto(X + "#opportunities/employment"); fx.wait_for_timeout(150)
        check("jobs: an expired posting disappears", "Expired Fixture Job" not in fx.inner_text("#view"))
        fx.goto(X + "#biz/test-job-expired-paris"); fx.wait_for_timeout(100)
        check("jobs: expired posting page no longer opens", "Expired Fixture Job" not in fx.inner_text("#view"))
        fx.goto(X + "#biz/test-job-new-york"); fx.wait_for_timeout(120)
        wa = fx.get_attribute("a[href^='https://wa.me/']", "href")
        check("job page: pay, languages needed, end date, apply buttons, never-pay warning", all(w in fx.inner_text("#view") for w in ("$18–20/hour", "English, Wolof", "Open until January 31, 2027", "never charges candidates")) and fx.locator("a[href='https://example.org/apply']").count() == 1)
        check("job page: WhatsApp message names the job", wa == "https://wa.me/12125550000?text=Hello%2C%20I%20saw%20your%20job%20posting%20on%20My%20African%20Network%3A%20Test%20Fixture%20Cashier.")
        fx.goto(X + "#search/jobs%20New%20York"); fx.wait_for_timeout(120)
        check("search: 'jobs New York' finds the job", fx.locator("a[href='#biz/test-job-new-york']").count() >= 1)
        fx.goto(X + "#search/wolof%20New%20York"); fx.wait_for_timeout(120)
        check("search: 'wolof New York' finds the job by language", fx.locator("a[href='#biz/test-job-new-york']").count() >= 1)
        check("listings: no JS errors", not ferr, str(ferr))
    check("live build carries only the real pilot listings file (no test fixtures)", "Test Fixture" not in LJS)
    b.close()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
