"""Builds prototype/dist/index.html from the template, the approved My African Network logo SVGs
(copied unchanged from the My African Network brand kit (December 2026)) and the reference-data seed file.
Usage: python3 prototype/build.py"""
import base64, json, pathlib, re, shutil, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent.parent / "tools"))
import content_import
STAGING = "--staging" in sys.argv  # private preview output (prototype/dist-staging)
SAMPLES = "--samples" in sys.argv
V1 = "--v1" in sys.argv            # previous editorial site (prototype/dist-v1), kept for tests and rollback
# Default build = V2 live site (prototype/dist, published by Netlify). --v2 = V2 private preview (dist-v2).
# --staging / --samples build the previous site's private staging and layout-test variants.
V2_PREVIEW = "--v2" in sys.argv
HELD_RES = {"resource-register-business-cameroon", "resource-return-senegal-customs"}   # 22 Dec 2026: apme.cm carries an injected gambling link; douanes-senegal.com redirects to an unrelated site
V2 = V2_PREVIEW or not (V1 or STAGING or SAMPLES)  # layout test build with sample content only (prototype/dist-samples)
# Production carries only founder-approved articles (content/approvals.json). Drafts in editorial
# review appear only in the private staging build and the Review Desk: never in the public page,
# its search, filters, related links or article files. (The 47 founding articles were approved on
# 2026-12-20; earlier the same day they were shown live labelled "In review" by founder decision.)
SHOW_IN_REVIEW_LIVE = False

ROOT = pathlib.Path(__file__).resolve().parent.parent
# Public address used in link previews. Change it here (one place) once myafricannetwork.com is registered and connected.
SITE_URL = "https://adunyaa.netlify.app"
BRAND = ROOT / "brand" / "SVG"
WEB = ROOT / "brand" / "Web"

def svg(name):
    s = (BRAND / name).read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*>\s*", "", s)
    # Size is controlled by CSS; artwork, viewBox and colours are untouched.
    s = re.sub(r'\s(width|height)="[^"]*"', "", s, count=2)
    s = s.replace('role="img"', 'focusable="false"')
    s = re.sub(r"<title>.*?</title>", "", s, flags=re.S)
    return s

seed = (ROOT / "supabase" / "seed" / "0001_reference_data.sql").read_text(encoding="utf-8")
rows = re.findall(r"\('([A-Z]{2})','([^']*)','([^']*)','([^']*)'(?:,(true|false))?\)", seed)
africa = [{"iso2": a, "en": b, "fr": c} for a, b, c, cont, _ in rows if cont == "Africa"]
launch = set(re.search(r"is_launch_market = true where iso2 in \(([^)]*)\)", seed).group(1).replace("'", "").split(","))
priority = [{"iso2": a, "en": b, "fr": c, "launch": a in launch} for a, b, c, cont, p in rows if p == "true"]
other = [{"iso2": a, "en": b, "fr": c, "cont": cont} for a, b, c, cont, p in rows if p == "false"]
assert len(launch) == 4, launch
assert len(africa) == 54, len(africa)
assert len(priority) == 9, len(priority)

# Licensed illustrative photos actually shipped (prototype/assets/photos), with credits from the manifest.
import urllib.parse
ASSETS = ROOT / "prototype" / "assets"
manifest_rows = json.loads((ROOT / "docs" / "photo-rights" / "photo-manifest.json").read_text(encoding="utf-8"))
photos = {}
for row in manifest_rows:
    pid = pathlib.Path(row["file"]).stem
    if (ASSETS / "photos" / f"{pid}.webp").exists():
        host = urllib.parse.urlparse(row["source_page"]).netloc
        photos[pid] = {"w": row["width"], "h": row["height"], "pos": row["object_position"],
                       "en": row["alt_en"], "fr": row["alt_fr"], "by": row["photographer"],
                       "site": "Pexels" if "pexels" in host else "Unsplash" if "unsplash" in host else host,
                       "src": row["source_page"], "lic": row["license_url"], "licName": row["license"],
                       "kind": row.get("kind", "illustrative"), "city": row.get("city"), "country": row.get("country")}
assert photos, "no photos found"

SRC = ROOT / "prototype" / "src" / ("v2" if V2 else "")
html = (SRC / ("index.html" if V2 else "index.template.html")).read_text(encoding="utf-8")
js = (SRC / ("app.js" if V2 else "app.template.js")).read_text(encoding="utf-8")
subs = {
    "{{SITE_URL}}": SITE_URL,
    "{{LOGO_PRIMARY}}": svg("MAN_Logo_Horizontal.svg"),
    # approved reverse logo; on the site it uses the web palette (off-white and warm gold, approved 24 Dec 2026)
    "{{LOGO_REVERSE}}": re.sub("#C99B49", "#C9A227", re.sub("#FFFFFF", "#F8F5F0", svg("MAN_Logo_Horizontal_Reverse.svg"), flags=re.I), flags=re.I) if V2 else svg("MAN_Logo_Horizontal_Reverse.svg"),
    "{{FAVICON_B64}}": base64.b64encode((WEB / "favicon.svg").read_bytes()).decode(),
}
jsubs = {
    "{{AFRICA_JSON}}": json.dumps(africa, ensure_ascii=False),
    "{{PRIORITY_JSON}}": json.dumps(priority, ensure_ascii=False),
    "{{OTHER_JSON}}": json.dumps(other, ensure_ascii=False),
    "{{PHOTOS_JSON}}": json.dumps(photos, ensure_ascii=False),
    "{{ARTICLES_JSON}}": "[]",
    "{{RESOURCES_JSON}}": "[]",
}
if V2:
    sys.path.insert(0, str(ROOT / "prototype")); import holidays; hols = holidays.table(); holidays_js = (SRC / "holidays.js").read_text(encoding="utf-8").replace("{{HOLIDAYS_JSON}}", json.dumps(hols, separators=(",", ":"))).replace("{{NATIONAL_JSON}}", json.dumps(holidays.NATIONAL, separators=(",", ":")))
    js = js.replace("{{NETWORK_JS}}", (SRC / "routes.js").read_text(encoding="utf-8") + holidays_js + (SRC / "address.js").read_text(encoding="utf-8") + (SRC / "network.js").read_text(encoding="utf-8")).replace("{{INTEL_JS}}", (SRC / "intel.js").read_text(encoding="utf-8")).replace("{{EXT_JS}}", (SRC / "ext.js").read_text(encoding="utf-8") + (SRC / "biz.js").read_text(encoding="utf-8") + (SRC / "geo.js").read_text(encoding="utf-8") + (SRC / "i18n.js").read_text(encoding="utf-8") + (SRC / "design.js").read_text(encoding="utf-8") + (SRC / "alerts.js").read_text(encoding="utf-8") + (SRC / "embassies.js").read_text(encoding="utf-8") + (SRC / "going.js").read_text(encoding="utf-8") + (SRC / "legal.js").read_text(encoding="utf-8") + (SRC / "copies.js").read_text(encoding="utf-8") + (SRC / "trust.js").read_text(encoding="utf-8") + (SRC / "marketing.js").read_text(encoding="utf-8"))
    # Languages: one text file each in src/i18n ("key=text", "_name", "_locale", "_dir", "_examples"). A new file is a new language.
    import hashlib
    L10N = {"en": {"n": "English", "loc": "en-CA", "dir": "ltr"}, "fr": {"n": "Français", "loc": "fr-CA", "dir": "ltr"}}; TEXTS = {}
    for f in sorted((ROOT / "prototype/src/i18n").glob("[a-z]*.txt"), key=lambda f: ["es", "pt", "it", "de", "nl", "ar"].index(f.stem) if f.stem in ("es", "pt", "it", "de", "nl", "ar") else 99):
        raw = f.read_text(encoding="utf-8"); kv = dict(l.split("=", 1) for l in raw.splitlines() if "=" in l)
        TEXTS[f.stem] = {k: v for k, v in kv.items() if k[0] != "_"}
        L10N[f.stem] = {"n": kv["_name"], "loc": kv["_locale"], "dir": kv["_dir"], "ex": kv["_examples"].split("|"), "v": hashlib.sha1(raw.encode()).hexdigest()[:8]}
    lex = {}
    for l in (ROOT / "prototype/src/i18n/_search.txt").read_text(encoding="utf-8").splitlines():
        if l.startswith("#") or "|" not in l: continue
        en, *cols = [c.split() for c in l.split("|")]
        for c in cols:
            lex.setdefault(c[0], []).extend([[w.replace("_", " "), " ".join(en).replace("_", " ")] for w in c[1:]])
    jsubs["{{L10N_JSON}}"] = json.dumps(L10N, ensure_ascii=False); jsubs["{{LEXICON_JSON}}"] = json.dumps(lex, ensure_ascii=False, separators=(",", ":"))
    html = html.replace("{{DESIGN_CSS}}", (SRC / "design.css").read_text(encoding="utf-8"))
    # Right-to-left: the stylesheet is written once; its left and right become start and end.
    a, b = html.index("<style>"), html.index("</style>"); css = html[a:b]
    for x, y in ((r"\b(margin|padding|border)-left\b", r"\1-inline-start"), (r"\b(margin|padding|border)-right\b", r"\1-inline-end"), (r"(?<=[;{])left:", "inset-inline-start:"), (r"(?<=[;{])right:", "inset-inline-end:"), (r"text-align:left", "text-align:start"), (r"text-align:right", "text-align:end")):
        css = re.sub(x, y, css)
    html = html[:a] + css + html[b:]
    import re as _re2   # the first cities and their coordinates, shared with the discovery engine
    jsubs["{{METROS_JSON}}"] = json.dumps({f"{c}|{n}": [float(a), float(o)] for n, c, a, o in _re2.findall(r'\["([^"]+)","([A-Z]{2})",(-?[\d.]+),(-?[\d.]+)', (ROOT / "netlify/lib/places.mjs").read_text(encoding="utf-8"))}, ensure_ascii=False)
    # homepage pictures: content/hero-library.json, one per theme each week, chosen in the page (no service, no schedule)
    hero = json.loads((ROOT / "content/hero-library.json").read_text(encoding="utf-8")); HD = ASSETS / "photos/hero"
    assert len({x["id"] for x in hero["images"]}) == len(hero["images"]) and {f"{x['id']}-{w}.webp" for x in hero["images"] for w in (1600, 960)} == {f.name for f in HD.glob("*.webp") if not f.name.startswith("h-")}, "hero library and files differ"
    assert all(0 <= x["focus_x"] <= 1 and set(x["seasons"]) <= {"spring", "summer", "autumn", "winter"} for x in hero["images"]) and all(any(y["theme"] == x["theme"] and not y["countries"] and not y["seasons"] for y in hero["images"]) for x in hero["images"]), "every theme needs a picture for everywhere and all year"
    assert {h[0] for h in hols} | {"nat"} == set(hero["holidays"]) and all((HD / f"{i}-{w}.webp").exists() for l in hero["holidays"].values() for i, _ in l for w in (1600, 960)), "every holiday needs a picture"
    jsubs["{{HERO_JSON}}"] = json.dumps({"open": hero["openers"], "l": [[x["id"], x["theme"], x["focus_x"], x["countries"], x["seasons"]] for x in hero["images"]], "h": hero["holidays"]}, separators=(",", ":"))
    jsubs["{{MODE}}"] = "preview" if V2_PREVIEW else "live"
    import listings as listings_mod   # tools/listings.py: screened listings, public fields only
    FIXTURE = "--fixture-listings" in sys.argv   # tests only: fictitious listings, output dist-v2-fixture
    lst = listings_mod.validate(listings_mod.load(ROOT / "prototype/tests/fixtures/listings.json" if FIXTURE else None))
    if not FIXTURE and not V2_PREVIEW:   # names the server functions may recognize: claims, visits, link previews
        (ROOT / "netlify" / "lib" / "known.json").write_text(json.dumps({x["id"]: [x["name"], x["city"], (x["desc"].get("en") or x["desc"].get("fr"))] for x in lst}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    if not FIXTURE and not V2_PREVIEW:   # already listed: the discovery engine never adds these twice
        (ROOT / "netlify" / "lib" / "listed.json").write_text(json.dumps([[x["id"], x["name"], x["city"], x["country"], (x.get("contact") or {}).get("phone", ""), x.get("address", ""), (x.get("contact") or {}).get("website", "")] for x in lst if x["kind"] == "biz"], ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    jsubs["{{LISTINGS_JSON}}"] = json.dumps(lst, ensure_ascii=False).replace("</", "<\\/")
if not SAMPLES:
    cols = content_import.load_collections()
    for c in cols:
        content_import.validate(c)
    content_import.validate_corpus(cols)
    approved = set(content_import.load_approvals())
    include = None if (STAGING or SHOW_IN_REVIEW_LIVE) else (lambda a: a["id"] in approved)
    articles = content_import.frontend_articles(cols, include)
    # Scale: the page carries a light index (titles, excerpts, places, scope); each article's full
    # text, disclaimers and sources live in content/<slug>.json and load when the article opens.
    bodies = {}
    for a in articles:
        bodies[a["slug"]] = {"sources": a.pop("sources"),
                             "t": {loc: {"body": a["t"][loc].pop("body"), "disclaimer": a["t"][loc].pop("disclaimer")} for loc in a["t"]}}
        a["nSources"] = len(bodies[a["slug"]]["sources"])
    jsubs["{{ARTICLES_JSON}}"] = json.dumps(articles, ensure_ascii=False).replace("</", "<\\/")
    res_ok = content_import.load_resource_approvals()
    resources = [dict(r, status="published" if r["id"] in res_ok else "in_review") for c in cols for r in content_import.load_resources(c) if not (V2 and r["id"] in HELD_RES)]
    jsubs["{{RESOURCES_JSON}}"] = json.dumps(resources, ensure_ascii=False).replace("</", "<\\/")
for k, v in subs.items():
    if (V2 or k == "{{SITE_URL}}") and k not in html:
        continue
    assert k in html, k
    html = html.replace(k, v)
for k, v in jsubs.items():
    assert k in js, k
    js = js.replace(k, v)
if V2 and not V2_PREVIEW:   # the first paint of the live site must never show the preview banner
    import re as _re
    html, _n = _re.subn(r'<div class="pv" role="note">.*?</div></div>', '', html, flags=_re.S)
    assert _n == 1 and "PREVIEW" not in html
assert "{{" not in html and "{{" not in js
if V2 and not V2_PREVIEW and not FIXTURE:   # live pages have real addresses (/en/jobs/...), so files are named from the root
    for x, y in (('href="favicon', 'href="/favicon'), ('href="apple-touch', 'href="/apple-touch'), ('href="manifest', 'href="/manifest'), ('href="fonts/', 'href="/fonts/'), ("url(fonts/", "url(/fonts/"), ('<script src="app.js">', '<script src="/app.js">')):
        assert x in html, x
        html = html.replace(x, y)
    for d in ("photos", "i18n", "content"):
        js, n = re.subn(r'(["`]|, )' + d + r'/(?=\$\{|home-|hero/)', r'\1/' + d + "/", js); assert n, d
        js = js.replace("$/", "$/")
out = ROOT / "prototype" / ("dist-v2-fixture" if V2 and "--fixture-listings" in sys.argv else "dist-v2" if V2_PREVIEW else "dist" if V2 else "dist-v1" if V1 else "dist-staging" if STAGING else "dist-samples") / "index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")
(out.parent / "app.js").write_text(js, encoding="utf-8")
if (out.parent / "content").exists():
    shutil.rmtree(out.parent / "content")
if jsubs["{{ARTICLES_JSON}}"] != "[]":
    (out.parent / "content").mkdir()
    for slug, b in bodies.items():
        (out.parent / "content" / f"{slug}.json").write_text(json.dumps(b, ensure_ascii=False), encoding="utf-8")
if V2:
    shutil.rmtree(out.parent / "i18n", ignore_errors=True); (out.parent / "i18n").mkdir()
    for l, d in TEXTS.items():
        (out.parent / "i18n" / f"{l}.json").write_text(json.dumps(d, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
for sub in ("photos", "fonts"):
    if (out.parent / sub).exists():
        shutil.rmtree(out.parent / sub)
    shutil.copytree(ASSETS / sub, out.parent / sub)

# Favicon / app icons copied unchanged from the approved kit, plus a PWA manifest.
for name in ["favicon.svg", "favicon.ico", "apple-touch-icon.png", "app-icon-192.png", "app-icon-512.png", "social-card.png"]:
    shutil.copyfile(WEB / name, out.parent / name)
manifest = {
    "name": "My African Network", "short_name": "My African Net", "lang": "en",
    "description": "Jobs, businesses, services, community and opportunities for Africans living abroad.",
    "start_url": "./", "display": "standalone",
    "background_color": "#F8F5F0", "theme_color": "#0B3D2C",
    "icons": [
        {"src": "app-icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "app-icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "favicon.svg", "sizes": "any", "type": "image/svg+xml"},
    ],
}
shutil.copyfile(SRC / "sw.js", out.parent / "sw.js") if V2 else None
(out.parent / "manifest.webmanifest").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
if V2 and not V2_PREVIEW and not FIXTURE:   # what the server needs to answer a page address: the shell, the texts, the lists (netlify/lib/page.mjs)
    import subprocess
    lib = ROOT / "netlify" / "lib"; site = json.loads((ROOT / "content/site.json").read_text(encoding="utf-8"))
    texts = json.loads(subprocess.run(["node", str(ROOT / "prototype/texts.mjs"), str(out.parent / "app.js")], capture_output=True, text=True, check=True).stdout); 
    for l, d in TEXTS.items():   # as in the page: an English sentence already translated under another key
        by = {texts["en"][k]: v for k, v in reversed(list(d.items())) if k in texts["en"]}; texts[l] = {k: d.get(k) or by.get(v) or v for k, v in texts["en"].items()}
    keep = re.compile(r"^(cat_|u_|opp_|org_|n_)|^(metaDesc|tagline|h1|h1p|bizIn|bizAf|a_biz|nvBiz|jobs|o_h|o_p|navCommunity|c_p|updT|updP|nvLive|todT|weekH|offerH|play|foundT|foundP|privacyT|privacyB|privacyL|termsT|termsB|rulesT|rulesB|sfT|sfB|sfTip|dataT|dataP|sgH|al_h|al_p|em_h|em_p|em_emb|em_cons|navMe|addT|searchAria|j_p|sourcesT|dl|openOff|adviceI|adviceG|bizAll|todAll|seeAll)$")
    pages = {"open": bool(site["open_to_search"]), "langs": {l: [L10N[l]["loc"], L10N[l]["dir"]] for l in L10N}, "t": {l: {k: v for k, v in d.items() if keep.match(k)} for l, d in texts.items()},
             "guides": {a["slug"]: {"cc": a["country"], "city": a["city"], "pack": a["pack"], "on": a["checked"], "t": {l: [a["t"][l]["title"], a["t"][l]["excerpt"]] for l in a["t"]}} for a in articles},
             "listed": [[x["id"], x["name"], x["city"], x["country"], x.get("cat", ""), x.get("address", ""), (x["desc"].get("en") or x["desc"].get("fr") or "") if isinstance(x["desc"], dict) else ""] for x in lst if x["kind"] == "biz"]}
    (lib / "pages.json").write_text(json.dumps(pages, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")
    (lib / "shell.json").write_text(json.dumps({"html": html}, ensure_ascii=False) + "\n", encoding="utf-8")
    # every outside link of the guides, with the guides that use it: visited by netlify/lib/check.mjs
    _lk = {}
    for slug, b in bodies.items():
        for u in set(re.findall(r'https?://[^\s"\'<>\\)\]]+', json.dumps(b, ensure_ascii=False))): _lk.setdefault(u.rstrip(".,;"), []).append(slug)
    (lib / "links.json").write_text(json.dumps({k: sorted(set(v))[:6] for k, v in sorted(_lk.items())}, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    import hashlib as _h; (lib / "build.json").write_text(json.dumps({"index": _h.sha256(html.encode()).hexdigest(), "app": _h.sha256((out.parent / "app.js").read_bytes()).hexdigest()}) + "\n", encoding="utf-8")   # the hourly watch compares the live front page with this
    (lib / "routes.mjs").write_text("// Copied by prototype/build.py from prototype/src/v2/routes.js. Do not edit here.\n" + (SRC / "routes.js").read_text(encoding="utf-8") + "export { toPath, fromPath, pageName, rtSlug, isRoute, RT_PLACE };\n", encoding="utf-8")
    # One switch for search engines: content/site.json. Closed = every file and every page says noindex.
    (out.parent / "_headers").write_text("# Written by prototype/build.py from content/site.json\n" + ("" if site["open_to_search"] else "/*\n  X-Robots-Tag: noindex, nofollow\n"), encoding="utf-8")
    # Where to tell us about a security problem (RFC 9116). Renewed at every build.
    import datetime as _dt; wk = out.parent / ".well-known"; wk.mkdir(exist_ok=True); base = site.get("url", "https://adunyaa.netlify.app")
    (wk / "security.txt").write_text(f"Contact: {base}/en/#submit/correction\nPolicy: {base}/en/safety\nPreferred-Languages: en, fr\nExpires: {(_dt.date.today() + _dt.timedelta(days=330)).isoformat()}T00:00:00Z\n", encoding="utf-8")
print(f"built {'V2 PREVIEW' if V2_PREVIEW else 'V2 LIVE' if V2 else 'V1' if V1 else 'STAGING' if STAGING else 'SAMPLES'}{'' if SAMPLES else ' (all articles, drafts labelled)' if (STAGING or SHOW_IN_REVIEW_LIVE) else ' (approved articles only)'} {len(articles) if not SAMPLES else 0} articles, {out} ({len(html)//1024} KB html, {len(js)//1024} KB js), {len(photos)} photos, {len(africa)} African countries, {len(priority)} priority destinations")
