"""Private-staging checks for researched articles (build with: python3 prototype/build.py --staging).
Also checks that the PRODUCTION build contains none of the draft articles."""
import json, pathlib, re, sys, http.server, threading, functools
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
REPO = ROOT.parent
EXTERNAL_OK = ("fonts.googleapis.com", "fonts.gstatic.com", "ERR_TUNNEL_CONNECTION_FAILED")
results = []
def check(name, cond, detail=""): results.append((name, bool(cond), detail))

RES = json.loads((REPO / "content/collections/global-founding-v2/public_resources.json").read_text(encoding="utf-8"))["resources"]
sys.path.insert(0, str(REPO / "tools"))
import content_import as CI
# every collection, as the importer sees it (scopes, ISO subdivision codes, chosen photos applied)
COLS = CI.load_collections()
ARTS = [a for c in COLS for a in c["articles"]]
FOUNDING = [a for c in COLS if c["_dir"] == "global-founding-v2" for a in c["articles"]]
BATCH01 = [a for c in COLS if c["_dir"] == "global-expansion-batch-01" for a in c["articles"]]
check(f"library: {len(ARTS)} canonical articles, {len(ARTS) * 2} language versions (47 founding + 45 batch 01)", len(ARTS) == 92 and len(FOUNDING) == 47 and len(BATCH01) == 45)
SCOPE = {a["slug"]: CI.scope_of(a) for a in ARTS}
BYSLUG = {a["slug"]: a for a in ARTS}

# production build must not leak drafts
prod_js = (ROOT / "dist-v1/app.js").read_text(encoding="utf-8") + (ROOT / "dist-v1/index.html").read_text(encoding="utf-8")
_appr = set(CI.load_approvals())
present = [a["slug"] for a in ARTS if a["translations"]["en"]["title"] in prod_js and a["translations"]["fr"]["title"] in prod_js]
check(f"production build: carries exactly the {len(_appr)} founder-approved articles, in EN + FR", set(present) == {a["slug"] for a in ARTS if a["id"] in _appr})
check("production build: no article in editorial review (title, status, file or related link)",
      prod_js.count('"status": "in_review"') == 0 and not any(a["translations"][l]["title"] in prod_js for a in ARTS if a["id"] not in _appr for l in ("en", "fr"))
      and not any((ROOT / "dist-v1/content" / f"{a['slug']}.json").exists() for a in ARTS if a["id"] not in _appr)
      and not any(f'"{a["slug"]}"' in prod_js for a in ARTS if a["id"] not in _appr))
check("staging build: all 92 articles, drafts labelled in review", all((ROOT / "dist-staging/content" / f"{a['slug']}.json").exists() for a in ARTS))

# article text is split out of the page: one file per article, page index stays light
check("scale: each article's text ships in its own file, not in the page script",
      all((ROOT / "dist-v1/content" / f"{a['slug']}.json").exists() for a in ARTS if a["id"] in _appr) and ARTS[0]["translations"]["en"]["body_markdown"][:80] not in prod_js)
# photos: only place-matching licensed photos from the approved bank
photo_ok = all(a.get("photo_asset") in (None, "paris-city.webp", "nyc-bridge.webp") for a in BATCH01) and \
    {a["slug"]: a.get("photo_asset") for a in BATCH01 if a.get("photo_asset")} == {"public-transport-ile-de-france": "paris-city.webp", "public-school-enrollment-nyc": "nyc-bridge.webp"}
check("batch 01 photos: Paris photo only on the Paris guide, NYC photo only on the NYC guide; every other new article text-led", photo_ok)
check("batch 01: subdivisions are ISO codes (ENG, MD, IDF, GD, DU, BRU, NY, ON), nationwide guides carry no city",
      all(not a.get("province") or re.fullmatch(r"[A-Z]{2,3}", a["province"]) for a in BATCH01) and all(not a.get("city") for a in BATCH01 if CI.scope_of(a) == "national"))

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / "dist-staging")))
srv.RequestHandlerClass.log_message = lambda *a: None
threading.Thread(target=srv.serve_forever, daemon=True).start()
URL = f"http://127.0.0.1:{srv.server_address[1]}/index.html"

with sync_playwright() as p:
    b = p.chromium.launch()
    for vw, vh in [(1440, 900), (390, 844), (375, 667)]:
        pg = b.new_page(viewport={"width": vw, "height": vh})
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.on("requestfailed", lambda rq: not any(x in rq.url for x in EXTERNAL_OK) and errs.append("failed " + rq.url))
        pg.goto(URL); pg.wait_for_timeout(300)
        for a in ARTS:
            pg.goto(URL + "#guide/" + a["slug"]); pg.wait_for_timeout(120)
        sw = pg.evaluate("document.documentElement.scrollWidth")
        check(f"{vw}px: all {len(ARTS)} article pages open with no errors and no overflow", not errs and sw <= vw, "; ".join(errs) + f" sw={sw}")
        pg.close()

    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.goto(URL); pg.wait_for_timeout(300)
    # geographic neutrality of the default front page, over ten daily rotations
    HOME = "[...document.querySelectorAll('#featured a.lead,#featured .lead-more a,#featured-side a,#guides-body a,#biz-feature a')].map(a=>a.getAttribute('href').slice(7))"
    TOP = "[...document.querySelectorAll('#featured a.lead,#featured-side a')].map(a=>a.getAttribute('href').slice(7))"
    leads, worst_city, worst_country, conts_ok = set(), 0, 0, True
    import collections
    def cont(a):
        return "Africa" if a["country"] in CI.AFRICA_ISO else CI._continent(a["country"], a.get("region"))
    for seed in range(10):
        pg.goto(URL + f"?seed={seed}"); pg.wait_for_timeout(150)
        home = [BYSLUG[x] for x in pg.evaluate(HOME)]
        lead = pg.evaluate("document.querySelector('#featured a.lead').getAttribute('href').slice(7)")
        leads.add(lead)
        cities = collections.Counter(a["city"] for a in home if SCOPE[a["slug"]] == "city")
        countries = collections.Counter(a["country"] for a in home if a["country"])
        worst_city = max(worst_city, max(cities.values()))
        worst_country = max(worst_country, max(countries.values()))
        conts_ok &= len({cont(BYSLUG[x]) for x in pg.evaluate(TOP)}) >= 3
    check("front page: the lead is a guide for everyone (multi-country or worldwide), never one city", all(SCOPE[l] in ("regional", "global") for l in leads), str(leads))
    check("front page: the lead rotates between days", len(leads) >= 2, str(leads))
    check(f"front page: no city more than twice (max {worst_city}), no country more than 3 times (max {worst_country})", worst_city <= 2 and worst_country <= 3)
    check("front page: the top block always spans at least three continents", conts_ok)
    check("every card states where it applies (city / province / country / multi-country / worldwide)", pg.evaluate("[...document.querySelectorAll('#guides-body a .meta')].every(m=>m.querySelector('span').textContent.trim())"))
    pg.goto(URL); pg.wait_for_timeout(200)
    lead_bottom = pg.evaluate("document.querySelector('.lead h3').getBoundingClientRect().bottom")
    check(f"mobile: lead guide headline above the fold ({lead_bottom:.0f}px)", lead_bottom < 844)
    cards = pg.evaluate("[...document.querySelectorAll('#home a[href^=\"#guide/\"]')].map(a=>a.getAttribute('href'))")
    cards = set(pg.evaluate("[...document.querySelectorAll('#home a[href^=\"#guide/\"]')].map(a=>a.getAttribute('href'))"))
    check(f"front page: diverse mix of {len(cards)} articles across sections", len(cards) >= 20 and all(pg.locator(f"#{sec} a[href^='#guide/']").count() > 0 for sec in ("guides","stories","businesses","play")))
    check("no TEST sample cards left anywhere on the front page", pg.locator("#home .test").count() == 0)
    check("article cards say 'In review' only when not approved", pg.evaluate("ok=>[...document.querySelectorAll('#home a[href^=\"#guide/\"]')].every(a=>!!a.querySelector('.inreview') === !ok.includes(a.getAttribute('href').split('/').pop()))", [x["slug"] for x in ARTS if x["id"] in _appr]))
    check("named stories/interviews are text-only (no photos of people)", pg.locator("#stories img").count() == 0)
    check("business directory empty: no listings, only the screening explanation", pg.locator("#biz .bcard").count() == 0 and "No businesses have been screened yet" in pg.text_content("#biz"))
    check(f"official resources: {len(RES)} links, all labelled public institution, 'In review' only until approved, none inside the directory", pg.locator("#resources-body li").count() == len(RES) and pg.locator("#resources-body li .inreview").count() == len([x for x in RES if x["id"] not in CI.load_resource_approvals()]) and pg.locator("#biz a[href^='http']").count() == 0)
    play = pg.evaluate("[...document.querySelectorAll('#play-body a.watch')].map(a=>[a.href,a.target,a.rel])")
    watch_urls = sorted(a["external_watch_url"] for a in ARTS if a.get("external_watch_url"))
    check("Play: 4 selections link to the official provider in a new tab; no embeds or images", sorted(x[0] for x in play) == watch_urls and all(x[1] == "_blank" and "noopener" in x[2] for x in play) and pg.locator("#play iframe, #play img, #play video").count() == 0)
    # section filter (lists page in steps of 12; no country twice in a row when avoidable)
    for sec in ("mobility", "careers", "return"):
        pg.click(f"#cats [data-cat={sec}]")
        while pg.locator("[data-more]").count():
            pg.click("[data-more]")
        n = len([a for a in ARTS if a["section"].lower() == sec and a["content_type"] != "culture"])
        order = [BYSLUG[x]["country"] for x in pg.evaluate("[...document.querySelectorAll('#guides-body a')].map(a=>a.getAttribute('href').slice(7))")]
        check(f"section filter '{sec}' lists all {n} articles", len(order) == n)
        if sec == "mobility":
            check("topic list: never the same country twice in a row while others remain", all(order[i] != order[i + 1] for i in range(len(order) - 3)), str(order))
    pg.click("#cats [data-cat=all]")
    # destination filters drive the whole page, not only a results list
    def shown():
        return [BYSLUG[x] for x in pg.evaluate("[...document.querySelectorAll('#featured a.lead,#featured-side a,#guides-body a,#biz-feature a,#stories-body a,#play-body .tile > a:not(.watch)')].map(a=>a.getAttribute('href').slice(7))")]
    def applies(a, cs):
        return a["country"] in cs or set(a.get("related_countries") or []) & set(cs) or SCOPE[a["slug"]] == "global" or (SCOPE[a["slug"]] == "regional" and not a["country"])
    ca = len([a for a in ARTS if a["country"] == "CA" or "CA" in (a.get("related_countries") or [])])
    pg.select_option("#to", "CA"); pg.click("#route button[type=submit]"); pg.wait_for_timeout(200)
    got = shown()
    check(f"destination Canada: bar counts {ca} articles; every section shows only what applies to Canada",
          f"{ca} article" in pg.text_content("#geo-bar") and got and all(applies(a, ["CA"]) for a in got), str([a["slug"] for a in got if not applies(a, ["CA"])]))
    check("destination Canada: business and guide sections follow the filter", all(BYSLUG[x]["country"] in ("CA", None) for x in pg.evaluate("[...document.querySelectorAll('#biz-feature a')].map(a=>a.getAttribute('href').slice(7))")))
    pg.select_option("#to", "NA"); pg.click("#route button[type=submit]"); pg.wait_for_timeout(200)
    check("destination Namibia (no research yet): honest 'no guide researched yet', no other country's guide passed off as local",
          pg.locator(".geo-none").is_visible() and "Namibia" in pg.text_content(".geo-none") and all(SCOPE[a["slug"]] in ("regional", "global") for a in shown()))
    pg.click("[data-geo-clear]"); pg.wait_for_timeout(200)
    check("clearing the destination restores the full front page", pg.locator("#geo-bar").is_hidden() and pg.input_value("#to") == "")
    pg.click(".dest[data-region=rW]"); pg.wait_for_timeout(200)
    west = {"BJ","BF","CV","CI","GM","GH","GN","GW","LR","ML","NE","NG","SN","SL","TG"}
    nw = len([a for a in ARTS if a["country"] in west or set(a.get("related_countries") or []) & west])
    check(f"region West Africa: bar counts {nw} articles and the page shows only what applies there",
          f"{nw} article" in pg.text_content("#geo-bar") and all(applies(a, west) for a in shown()))
    pg.click("[data-geo-clear]"); pg.wait_for_timeout(200)
    # related reading: geography + topic, and one same-topic guide from elsewhere when one exists
    ok_rel = True
    for a in ARTS:
        rel = [BYSLUG[x] for x in CI.related_for(a, [x for c in CI.load_collections() for x in c["articles"]])]
        cand = [b for b in ARTS if b["id"] != a["id"] and b["category"] == a["category"] and b["country"] != a["country"]]
        if cand and not any(b["category"] == a["category"] and b["country"] != a["country"] for b in rel):
            ok_rel = False
        if sum(1 for b in rel if b.get("city") and b.get("city") == a.get("city")) > 2:
            ok_rel = False
    check("related reading: never three from one city, and includes the same topic in another place when it exists", ok_rel)
    pg.click("#open-search"); pg.fill("#sq", "OPUS"); pg.press("#sq", "Enter")
    check("search finds the transit guide by keyword", pg.locator("#search-status a[href='#guide/public-transit-montreal-laval']").count() == 1)
    pg.click("dialog#search [data-close]")
    pg.goto(URL + "#contribute-page"); pg.wait_for_timeout(150)
    check("contribution page: founder copy, 9 form fields, nothing sent", "Share something that helps someone else" in pg.text_content("#contribute-view h1") and pg.locator("#cp-form label").count() == 9)
    pg.click("#cp-form button[type=submit]")
    check("contribution form says it goes to editorial review (prototype)", "editorial review queue" in pg.text_content("#cp-status"))

    for a in ARTS:
        for loc in ("en", "fr"):
            pg.goto(URL + "#guide/" + a["slug"]); pg.wait_for_timeout(100)
            if loc == "fr": pg.click("button[data-lang=fr]")
            else: pg.click("button[data-lang=en]")
            pg.wait_for_timeout(80)
            tr = a["translations"][loc]
            ok_title = pg.text_content("#guide-title") == tr["title"]
            hrefs = pg.evaluate("[...document.querySelectorAll('.sources ol a')].map(x=>x.getAttribute('href'))")
            ok_src = hrefs == [s["url"] for s in a["sources"]]
            refs = sorted({int(x) for x in re.findall(r"\[(\d+)\]", tr["body_markdown"])})
            ok_refs = pg.evaluate("[...document.querySelectorAll('.body a.ref')].map(x=>+x.dataset.src)") and all(pg.locator(f"#src-{r}").count() == 1 for r in refs)
            txt = pg.text_content("#guide-view")
            ok_date = ("December 20, 2026" in txt) if loc == "en" else ("20 décembre 2026" in txt)
            ok_disc = tr["disclaimer"] in txt
            ok_rev = pg.locator(".review-banner").is_visible() != (a["id"] in _appr)
            ok_rel = pg.locator(".related a").count() == 3
            ok_aud = (pg.locator(".curated.audience").count() == 1) == bool(a.get("audience"))
            ok_cur = ok_aud and (pg.locator(".curated:not(.watchbox):not(.audience)").count() == 1) == bool(a.get("source_credit") and not a.get("original_interview") and a["section"] != "Play")
            ok_watch = (pg.locator(".watchbox a[target=_blank]").count() == 1) == bool(a.get("external_watch_url"))
            ok_disc = ok_disc and pg.locator(".change-note").count() == 1 and (("subject to change" if loc == "en" else "peuvent changer") in pg.text_content(".change-note")) and pg.locator(".change-note a[href='#src-title']").count() == 1
            ok_auth = "Contributor" not in txt and "My African Network Editorial" not in txt and (not a.get("external_original_published_at") or ("Originally published" if loc == "en" else "Publication originale") in txt)
            ok_img = (pg.locator("#guide-view figure img").count() == 1) == bool(a.get("photo_asset"))
            ok_lang = all((s["source_language"] != loc) == (pg.locator(f"#src-{i} .src-lang").count() == 2) for i, s in enumerate(a["sources"], 1))
            ok_pub = (("Approved by Pape Alioune Sène on" if loc == "en" else "Approuvé par Pape Alioune Sène le") in txt) if a["id"] in _appr else (("not yet" in txt) if loc == "en" else ("pas encore" in txt))
            check(f"{a['slug']} [{loc}]: title, exact URLs, refs, check + publication dates, disclaimer, review banner, related, no invented author, photo rule, source language, attribution/watch link",
                  all([ok_title, ok_src, ok_refs, ok_date, ok_disc, ok_rev, ok_rel, ok_auth, ok_img, ok_lang, ok_cur, ok_watch, ok_pub]),
                  str(dict(title=ok_title, src=ok_src, refs=bool(ok_refs), date=ok_date, disc=ok_disc, rev=ok_rev, rel=ok_rel, auth=ok_auth, img=ok_img, lang=ok_lang, cur=ok_cur, watch=ok_watch, pub=ok_pub)))
    pg.goto(URL + "#guide/public-transit-montreal-laval"); pg.click("button[data-lang=en]")
    check("airport photo captioned as not Montréal-Trudeau", "not Montréal-Trudeau" in pg.text_content("#guide-view figcaption"))
    pg.click(".body a.ref[data-src='3']"); pg.wait_for_timeout(200)
    check("numbered reference jumps to its source", pg.evaluate("(()=>{const r=document.getElementById('src-3').getBoundingClientRect();return r.top>0&&r.bottom<innerHeight})()"))
    pg.click("#report-btn"); pg.fill("#report-msg", "The schedule link has changed."); pg.click("#report-form button[type=submit]")
    check("report an error: goes to review (prototype says nothing sent)", "review queue" in pg.text_content("#report-status"))
    pg.keyboard.press("Escape")
    pg.click(".related a >> nth=0"); pg.wait_for_timeout(200)
    check("related guide link opens another guide", pg.url.split("#guide/")[1] != "public-transit-montreal-laval")
    # production site: approved articles only, nothing in review anywhere
    srv2 = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT / "dist-v1")))
    srv2.RequestHandlerClass.log_message = lambda *a: None
    threading.Thread(target=srv2.serve_forever, daemon=True).start()
    PURL = f"http://127.0.0.1:{srv2.server_address[1]}/index.html"
    pp = b.new_page(viewport={"width": 390, "height": 844}); perr = []
    pp.on("pageerror", lambda e: perr.append(str(e)))
    pp.goto(PURL); pp.wait_for_timeout(300)
    drafts = [a for a in ARTS if a["id"] not in _appr]
    pp.click("#open-search"); pp.fill("#sq", "passport"); pp.press("#sq", "Enter")
    kp_approved = BYSLUG["kenyan-passport-abroad"]["id"] in _appr
    check("production: search shows the Kenyan passport guide only once approved", (pp.locator("#search-status a[href='#guide/kenyan-passport-abroad']").count() == 1) == kp_approved)
    pp.click("dialog#search [data-close]")
    pp.click("button[data-to=FR]"); pp.wait_for_timeout(200)
    check("production: France filter lists approved guides only, no 'In review' label anywhere", pp.locator("main .inreview").count() == 0 and pp.locator("#featured a.lead").count() == 1 and not perr)
    if drafts:
        pp.goto(PURL + "#guide/" + drafts[0]["slug"]); pp.wait_for_timeout(300)
        check(f"production: a draft's address shows nothing ({drafts[0]['slug']})", pp.locator("#guide-title").count() == 0)
    pp.goto(PURL + "#guide/kenyan-passport-abroad"); pp.wait_for_timeout(500)
    check("production: approved batch-01 guide opens with its sources and approval line" if kp_approved else "production: Kenyan passport draft not reachable",
          (pp.locator(".sources li").count() >= 1 and "Approved by Pape Alioune Sène on" in pp.text_content("#guide-view")) if kp_approved else pp.locator("#guide-title").count() == 0)
    pp.close()
    pg.goto(URL + "#guide/kenyan-passport-abroad"); pg.click("button[data-lang=fr]"); pg.wait_for_timeout(300)
    check("staging: audience note shown in FR on the Kenyan passport guide", "citoyens kényans" in pg.text_content(".curated.audience"))
    pg.goto(URL + "#guide/register-gp-england"); pg.click("button[data-lang=en]"); pg.wait_for_timeout(300)
    check("staging: England-only guide reads 'England, United Kingdom'", "England, United Kingdom" in pg.text_content("#guide-view .crumb"))
    pg.goto(URL); pg.wait_for_timeout(200)
    pg.click("button[data-to=DE]"); pg.wait_for_timeout(200)
    check("new destinations: Germany in 'Explore by region' filters the page to its guide", "Germany" in pg.text_content("#geo-bar") and pg.locator("#featured a.lead[href='#guide/recognize-qualifications-germany']").count() == 1)
    # platform readiness: neutral header, destination hubs, formats, contents, photo labels
    pg.goto(URL); pg.wait_for_timeout(200); pg.click("button[data-lang=en]")
    check("header: no fixed launch-market label; shows 'All destinations' by default", pg.inner_text(".topics .pilot") == "All destinations")
    pg.click("button[data-to=ES]"); pg.wait_for_timeout(200)
    check("header follows the chosen destination and links to its hub", pg.inner_text(".topics .pilot") == "Spain" and pg.get_attribute(".topics .pilot", "href") == "#place/ES")
    pg.click("#geo-bar a.btn"); pg.wait_for_timeout(300)
    es = [a for a in ARTS if a["country"] == "ES" or "ES" in (a.get("related_countries") or [])]
    es_packs = {CI.pack_topic(a) for a in es} - {None}
    check(f"Spain hub: built from data, {len(es_packs)} of 12 starter-pack topics covered, the rest marked 'Not researched yet'",
          pg.locator("#hub-view h1").inner_text() == "Spain" and f"{len(es_packs)} of 12" in pg.inner_text(".hub-cov")
          and pg.locator(".pack.empty").count() == 12 - len(es_packs) and all(pg.locator(f"#hub-view a[href='#guide/{a['slug']}']").count() >= 1 for a in es))
    pg.goto(URL + "#place/NA"); pg.wait_for_timeout(300)
    check("hub for a country with no research says so and lists only broader guides as 'Also applies here'", "No article has been researched for Namibia yet" in pg.inner_text("#hub-view") and pg.locator(".pack.empty").count() == 12)
    pg.goto(URL + "#guide/mariam-kone-return-entrepreneurship"); pg.wait_for_timeout(500)
    check("curated story labelled as a summary of another publication's reporting", "Curated summary of reporting by another publication" in pg.inner_text("#guide-view .byline"))
    pg.goto(URL + "#guide/settle-paris"); pg.wait_for_timeout(500)
    check("practical guide labelled as researched by My African Network; contents list for 3+ sections", "Practical guide researched by My African Network" in pg.inner_text("#guide-view .byline") and pg.locator(".toc li").count() >= 3)
    pg.goto(URL + "#guide/public-transport-ile-de-france"); pg.wait_for_timeout(500)
    check("local photo says where it was taken (Paris, France); general photos say 'Illustrative photo'", "Photo taken in Paris, France" in pg.inner_text("#guide-view figcaption"))
    pg.goto(URL + "#guide/first-30-days-montreal"); pg.click("button[data-lang=fr]")
    check("FR page title and labels in French", pg.title().startswith("S’installer à Montréal") and "Sources officielles" in pg.text_content(".sources h2"))
    pg.screenshot(path=str(ROOT / "tests/shots/staging_guide_fr.png"), full_page=True)
    b.close()

for n, ok, d in results: print(f"{'PASS' if ok else 'FAIL'}  {n}" + (f"   -> {d}" if not ok and d else ""))
failed = sum(not ok for _, ok, _ in results); print(f"\n{len(results)-failed} passed, {failed} failed")
sys.exit(1 if failed else 0)
