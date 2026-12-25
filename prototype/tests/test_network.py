import urllib.parse
"""Live site + server functions end to end (in-memory store): publish, approve, reply, claim, stats, search, QR."""
import json, pathlib, subprocess, sys, time, urllib.request, urllib.error
from playwright.sync_api import sync_playwright
import cv2, numpy as np
H = pathlib.Path(__file__).resolve().parent; U = "http://127.0.0.1:8899"; P = F = 0
SHOT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
def sign_in(m, u):   # passphrase, then the code of the phone (held by the test server)
    import urllib.request as q
    m.fill("#dk", "test-passphrase-1"); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc"); m.fill("#dc", q.urlopen(u.rstrip("/") + "/totp").read().decode()); m.click("[data-desk] [type=submit]"); m.wait_for_selector("#dc", state="detached", timeout=20000)
def check(n, ok, info=""):
    global P, F
    print(("PASS  " if ok else "FAIL  ") + n + (f"  [{str(info)[:400]}]" if info and not ok else "")); P += bool(ok); F += not ok
def api(path, b=None, h={}):
    r = urllib.request.Request(U + "/api/" + path, json.dumps(b).encode() if b is not None else None, {"content-type": "application/json", **h})
    try: return 200, json.loads(urllib.request.urlopen(r).read())
    except urllib.error.HTTPError as e: return e.code, json.loads(e.read())
D = {"x-desk-key": "test-passphrase-1"}
srv = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8899"]); time.sleep(2.5)
try:
  day = lambda n: time.strftime("%Y-%m-%d", time.gmtime(time.time() + n * 86400))
  own = {"owner_name": "Secret Person", "owner_email": "secret@example.com", "consent": "yes", "lang": "en"}
  c, j = api("submit", {"kind": "job", "fields": {**own, "name": "Cashier, Wolof", "employer": "Test Shop", "desc": "Serve customers", "country": "US", "city": "Columbus", "jobtype": "parttime", "industry": "retail", "experience": "none", "pay": "$18/hour", "langs_req": "Wolof, English", "expiry": day(20), "phone": "+16145550000"}})
  check("job accepted and waits: nothing public yet", c == 200 and api("live")[1]["items"] == [], j)
  check("a job restricted by origin is refused by the server too", api("submit", {"kind": "job", "fields": {**own, "name": "Cashier", "employer": "S", "desc": "Senegalese only", "country": "US", "city": "Columbus", "jobtype": "parttime", "industry": "retail", "experience": "none", "pay": "$1", "expiry": day(20), "phone": "+16145550000"}})[1].get("error") == "jobBlocked")
  check("no consent → refused; javascript: link → refused", api("submit", {"kind": "notice", "fields": {**own, "consent": ""}})[0] == 422 and api("submit", {"kind": "notice", "fields": {**own, "name": "a", "org": "b", "desc": "c", "country": "US", "city": "X", "expiry": day(9), "link": "javascript:alert(1)"}})[1]["error"] == "link")
  check("Desk refuses a wrong passphrase", api("desk", {"action": "list"}, {"x-desk-key": "nope"})[0] == 401 and api("desk", {"action": "list"})[0] in (401, 403))
  check("dashboard refuses a wrong private key", api("mine", {"id": j["id"], "key": "x"})[0] == 404)
  q = api("desk", {"action": "list"}, D)[1]; check("Desk shows the job with private details and never the key", len(q["waiting"]) == 1 and q["waiting"][0]["priv"]["owner_email"] == "secret@example.com" and "key" not in q["waiting"][0])
  api("desk", {"action": "approve", "id": j["id"]}, D); L = api("live")[1]; check("approved → public, without private data", len(L["items"]) == 1 and "ecret" not in json.dumps(L), L)
  _, ev = api("submit", {"kind": "event", "fields": {**own, "name": "Mosque fundraising dinner", "org": "Test Masjid", "type": "fundraiser", "desc": "Dinner", "country": "US", "city": "Columbus", "date": day(6), "venue": "Hall"}}); api("desk", {"action": "approve", "id": ev["id"]}, D)
  _, of = api("submit", {"kind": "offer", "fields": {**own, "name": "10% off yams", "org": "Test Shop", "desc": "This week", "country": "US", "city": "Columbus", "expiry": day(6)}}); api("desk", {"action": "approve", "id": of["id"]}, D)
  _, sp = api("submit", {"kind": "opportunity", "fields": {**own, "name": "Shared commercial kitchen", "type": "space", "desc": "By the hour", "country": "US", "city": "Columbus", "expiry": day(30), "apply": "Call"}}); api("desk", {"action": "approve", "id": sp["id"]}, D)
  check("alert stored, not public", (lambda r: r["ok"] and not r["mail"])(api("alerts/new", {"email": "secret@example.com", "consent": True, "lang": "en", "alert": {"cats": ["news"], "freq": "weekly", "place": {"country": "US", "city": "Columbus"}}})[1]) and api("desk", {"action": "list"}, D)[1]["al"]["waiting"] == 1)
  with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page(viewport={"width": 390, "height": 844}); errs = []; m.on("pageerror", lambda e: errs.append(str(e)))
    def shot(n, full=False): SHOT and m.screenshot(path=str(SHOT / (n + ".png")), full_page=bool(full))
    go = lambda h, w=250: (m.goto(U + "/" + h), m.wait_for_timeout(w))
    m.goto(U); (m.evaluate("setLang('en', true)"), m.wait_for_timeout(60)); m.wait_for_timeout(400)
    check("home: add a business, post a job, ask; new items, city suggestion", all(m.locator(f"#view a[data-h='{h}']").count() for h in ("#submit/business", "#submit/job", "#submit/request")) and "New and coming up" in m.inner_text("#view") and m.locator("[data-near]").count() == 1); shot("home", 1)
    m.click("[data-near]"); m.wait_for_timeout(200); check("one tap sets Columbus everywhere", m.inner_text("#place-label") == "Columbus" and "Businesses in Columbus" in m.inner_text("#view"))
    S = {"A Senegalese restaurant in Columbus": ("restaurants in Columbus", None), "A French-speaking accountant in Montréal": ("accounting and tax, speaking French in Montréal", None), "An African grocery store selling fresh cassava": ("african groceries in Columbus", "Call to check"),
         "A Wolof-speaking cashier position": ("jobs, speaking Wolof in Columbus", "Cashier, Wolof"), "A braiding salon in Laval": ("beauty & hair in Laval", None), "An African wedding photographer in London": ("photographers in London", "Ask for it"),
         "A mosque organizing a fundraising event": ("events", "Mosque fundraising dinner"), "Are there jobs requiring French in New York?": ("jobs, speaking French in New York", "Counselor"), "What grants are available to small businesses in the United States?": ("business funding", "Small Business Support & Training"), "newcomer help in Montréal": ("newcomer help in Montréal", "Club de conversation"), "tenders in Canada": ("contracts and tenders in Canada", "Catering"), "Where can I find African cultural events in Paris?": ("events in Paris", "Cercle Littéraire"), "Who offers Senegalese catering in Toronto?": ("catering in Toronto", None), "How can I open a business in Senegal while living abroad?": ("in Senegal", "enegal"), "What scholarships are available for Senegalese students in Canada?": ("scholarships in Canada", None), "Visa rules in the United Kingdom": ("immigration information in United Kingdom", "Visa fees"), "A commercial kitchen available for rent": ("commercial spaces to rent", "Shared commercial kitchen")}
    for q, (a, z) in S.items():
        go("#search/" + urllib.request.quote(q)); t = m.inner_text("#view"); u = m.inner_text(".under b") if m.locator(".under b").count() else ""
        check("search: " + q, a.lower() in u.lower() and (not z or z in t), u + " | " + t[:260])
    go("#search/" + urllib.request.quote("A Senegalese restaurant in Columbus")); shot("search")
    (m.evaluate("setLang('fr', true)"), m.wait_for_timeout(60)); go("#search/" + urllib.request.quote("Comptable francophone à Montréal")); check("search in French", "comptabilité et impôts, parlant français" in m.inner_text(".under b"), m.inner_text("#view")[:300]); (m.evaluate("setLang('en', true)"), m.wait_for_timeout(60))
    go("#search/African%20grocery%20in%20Tupelo"); m.wait_for_selector("text=Tupelo Example African Market", timeout=9000); v = m.inner_text("#view"); check("a town nobody covered is read at once and shown", "Tupelo" in v and m.locator("[data-km]").count() == 1, v[:400])
    go("#search/Zuntu%20Tupelo"); m.wait_for_selector("#lk", timeout=9000); v = m.inner_text("#lk"); check("an unknown name is found in open map data, apart from the directory", "Zuntu Hardware" in v and "not checked by us" in v and m.locator("[data-lkadd]").count() == 1, v)
    go("#search/immigration%20lawyer%20Columbus"); m.wait_for_selector("#useful", timeout=9000); v = m.inner_text("#useful"); check("useful services are labelled as such", "Example Law Office" in v and "do not know who owns them" in v, v)
    go("#search/African%20churches%20Columbus"); m.wait_for_selector("#useful", timeout=9000); check("African churches", "African Example Church" in m.inner_text("#useful"), m.inner_text("#view")[:400])
    go("#search/African%20restaurants%20in%20Ohio"); m.wait_for_timeout(900); v = m.inner_text("#view"); check("a whole state", "Ohio" in v and "Teranga Example Kitchen" in v, v[:500])
    m.click("#place-chip"); m.fill("#pk-q", "38114"); m.wait_for_selector("#pk-l button:has-text('Memphis')", timeout=5000); m.click("#pk-l button:has-text('Memphis')"); m.wait_for_timeout(300); check("a postal code opens its town", "Memphis" in m.inner_text("#place-chip"), m.inner_text("#place-chip")); m.evaluate("setPlace('', ''); render()")
    go("#search/affordable%20housing%20Columbus"); v = m.inner_text("#view"); check("help: official links, no unrelated business, no missing-business form", m.locator("#help a.btn").count() == 3 and not m.locator("ul.cards li").count() and not m.locator("[data-suggest]").count() and "Housing help" in v, v[:500])
    go("#search/Visa%20rules%20in%20the%20United%20Kingdom"); check("search: the answer says what it found and gives the caution on immigration", "from official sources" in m.inner_text(".ans") and "not legal advice" in m.inner_text("#view"), m.inner_text(".under"))
    go("#search/" + urllib.request.quote("Lingala teacher in Dubai")); check("search: says so when it has nothing", "will not guess" in m.inner_text("#view") or "No results" in m.inner_text("#view") or "Nothing" in m.inner_text("#view"), m.inner_text("#view")[:300]); shot("ask2")
    go("#today"); v = m.inner_text("#view"); check("today: picks with source, date and choices", m.locator(".card.info").count() >= 2 and m.locator("[data-int]").count() == 8, v[:300]); shot("today", 1)
    m.click("[data-int=jobs]"); m.wait_for_timeout(200); check("choosing an interest sticks and leads", m.get_attribute("[data-int=jobs]", "aria-pressed") == "true"); m.click("[data-int=jobs]")
    m.click("[data-tl=fr]"); m.wait_for_timeout(200); check("French only hides English items", "Statement" not in m.inner_text("#view") and "Counselor" not in m.inner_text("#view")); m.click("[data-tl='']")
    m.evaluate("localStorage.setItem('adunyaa.v2.place', JSON.stringify({country:'',city:''}))"); m.goto(U + "/?j=1#opportunities/employment"); m.wait_for_timeout(500); R = lambda: m.inner_text("#job-results")
    check("jobs: official ones are in the results", "Counselor" in R() and "Mobile Outreach Driver" in R(), R()[:300])
    m.fill("#jf-q", "driver"); m.wait_for_timeout(450); check("jobs: typing filters every job at once", "Mobile Outreach Driver" in R() and "Counselor" not in R(), R()[:300])
    m.fill("#jf-q", "chauffeur"); m.wait_for_timeout(450); check("jobs: French word finds the English job", "Mobile Outreach Driver" in R(), R()[:200])
    m.fill("#jf-q", "Truck driver "); m.wait_for_timeout(450); v = R(); check("jobs: nothing exact → said plainly, only close ones shown", "No “Truck driver” job right now" in v and "Close to your search" in v and "Counselor" not in v, v[:300]); m.click("[data-jobs] [type=submit]"); m.wait_for_timeout(500); shot("jobs", 1)
    m.click("[data-jreset]"); m.wait_for_timeout(200); m.select_option("#jf-ind", "logistics"); m.wait_for_timeout(450); check("jobs: industry applies to official jobs", "Driver" in R() and "Counselor" not in R(), R()[:200])
    m.click("[data-jreset]"); m.evaluate("localStorage.setItem('adunyaa.v2.place', JSON.stringify({country:'US',city:'Columbus'}))"); m.goto(U + "/?j=2"); m.wait_for_timeout(300)
    c, h = api("health"); check("health: last runs, sources, no secrets", c == 200 and len(h["sources"]) == 15 and h["runs"][0]["failed"] == 0 and "err" not in json.dumps(h), h)
    go("#updates"); check("updates page lists items with their source and terms", m.locator(".card.info").count() >= 2 and "Creative Commons" in m.inner_text("#view")); shot("updates")
    go("#info/" + next(x["id"] for x in api("intel")[1]["items"] if x["cat"] == "jobs")); t = m.inner_text("#view"); check("item page: publisher, dates, deadline, eligibility, official link", all(w in t for w in ("City of New York", "Published", "Last checked", "Deadline", "High school")) and m.locator("a[href^='https://cityjobs.nyc.gov']").count() == 1, t); shot("info")
    m.goto(U + "/#home"); m.wait_for_timeout(200)
    # ask → approve → reply → approve → both see it
    go("#search/caterer%20for%20a%20wedding"); m.click(".panel.dark a.btn"); m.wait_for_timeout(200)
    check("search turns into a request with the text filled in", m.input_value("#f-name") == "caterer for a wedding" and m.input_value("#f-type") == "service" and m.input_value("#f-city") == "Columbus")
    m.fill("#f-desc", "80 guests"); m.fill("#f-first", "Awa"); m.fill("#f-owner_email", "awa@example.com"); m.check("[name=consent]"); m.click("[data-submit] [type=submit]"); m.wait_for_timeout(400)
    check("the sender gets a private link", m.locator("a[data-h^='#manage/']").count() == 1, m.inner_text("#view")); dash = m.get_attribute("a[data-h^='#manage/']", "data-h"); ask = dash.split("/")[1]
    go("#desk"); m.fill("#dk", "wrong-passphrase"); m.click("[data-desk] button"); m.wait_for_timeout(250); check("Desk screen: wrong passphrase", "Wrong" in m.inner_text("#desk-err"))
    sign_in(m, U); m.wait_for_timeout(500); check("Desk screen lists the request", "caterer for a wedding" in m.inner_text("#view") and "awa@example.com" in m.inner_text("#view")); shot("desk")
    check("Desk shows the engine: sources, unconnected ones, demand", m.locator(".eng tbody tr").count() >= 13 and "USAJOBS" in m.inner_text("#view") and "photographers · london" in m.inner_text("#view"), m.inner_text("#engine")[:300]); m.locator("#engine").screenshot(path="/tmp/eng.png")
    m.click("[data-eng=pause][data-id=worldbank]"); m.wait_for_timeout(400); check("Desk can pause a source", not any(x["src"] == "worldbank" for x in api("intel")[1]["items"])); m.click("[data-eng=pause][data-id=worldbank]"); m.wait_for_timeout(400)
    check("engine actions need the passphrase", api("desk", {"action": "sync"})[0] in (401, 403))
    m.click("[data-act=approve]"); m.wait_for_timeout(400); check("Desk: approved, nothing left", "Nothing is waiting" in m.inner_text("#view"))
    m.goto("about:blank"); go("#reply/" + ask, 500); m.goto(U + "/#home"); m.wait_for_timeout(300); go("#reply/" + ask); m.fill("#f-desc", "We cater Senegalese weddings"); m.fill("#f-owner_name", "Test Catering"); m.fill("#f-owner_email", "chef@example.com"); m.check("[name=consent]"); m.click("[data-submit] [type=submit]"); m.wait_for_timeout(300)
    w = api("desk", {"action": "list"}, D)[1]["waiting"]; check("reply waits for review", len(w) == 1 and w[0]["kind"] == "reply", w); api("desk", {"action": "approve", "id": w[0]["id"], "how": ["call"]}, D)
    m.goto("about:blank"); go("#home", 500); go("#ask/" + ask); t = m.inner_text("#view"); check("reply is public under the request, its email is not", "We cater Senegalese weddings" in t and "chef@example.com" not in t and "chef@" not in json.dumps(api("live")[1])); shot("ask")
    go(dash, 500); check("the person who asked sees the reply and the email", "chef@example.com" in m.inner_text("#view"), m.inner_text("#view")[:300])
    # claim → photo → approve → public page, stats
    biz = next(k for k, v in json.load(open(H.parents[1] / "netlify/lib/known.json")).items() if v[1] == "Columbus")
    go("#claim/" + biz); m.select_option("#f-proof", "phone"); m.fill("#f-owner_name", "O"); m.fill("#f-owner_email", "o@example.com"); m.check("[name=owner]"); m.check("[name=consent]"); m.click("[data-submit] [type=submit]"); m.wait_for_timeout(400); m.click("a[data-h^='#manage/']"); m.wait_for_timeout(500)
    im = np.full((900, 1200, 3), 90, np.uint8); cv2.imwrite("/tmp/p.jpg", im)
    m.set_input_files("[data-pic=photo]", "/tmp/p.jpg"); m.wait_for_timeout(200); check("a picture needs the rights box", "own these pictures" in m.inner_text("#pic-err"))
    m.check("#rights"); m.set_input_files("[data-pic=photo]", "/tmp/p.jpg"); m.wait_for_timeout(700); m.check("#rights"); m.set_input_files("[data-pic=logo]", "/tmp/p.jpg"); m.wait_for_timeout(700); check("logo and photo uploaded", m.locator(".pics img").count() == 2, m.inner_text("#view")[:500])
    m.fill("#e-langs", "Wolof, French"); m.fill("#e-hours", "9-18"); m.click("[data-edit] [type=submit]"); m.wait_for_timeout(1300); check("changes sent for review", "short review" in m.inner_text("#view"), m.inner_text("#view")[-600:]); mdash = m.url
    check("before approval the public page is unchanged", api("live")[1]["items"] and not any(x["kind"] == "claimed" for x in api("live")[1]["items"]))
    w = api("desk", {"action": "list"}, D)[1]["waiting"]; api("desk", {"action": "approve", "id": w[0]["id"], "how": ["call"]}, D)
    m.goto("about:blank"); go("#home", 500); go("#biz/" + biz, 400); t = m.inner_text("#view"); check("claimed page: confirmed by the owner, logo, photo, languages; no 'claim' box", "Confirmed by the owner" in t and "Wolof, French" in t and m.locator(".gal img").count() == 1 and m.locator("img.ini").count() >= 1 and "Claim this business" not in t, t[:700]); shot("biz", 1)
    check("the picture loads", m.evaluate("document.querySelector('.gal img').naturalWidth") > 0)
    m.evaluate("fetch('/b/%s?s=qr')" % biz); m.wait_for_timeout(200); m.goto("about:blank"); m.goto(mdash); m.wait_for_timeout(700); t = m.inner_text(".stats"); check("owner sees views and QR scans", "1\npage views" in t and "1\nQR scans" in t, t); shot("dash", 1)
    html = urllib.request.urlopen(U + "/b/" + biz).read().decode(); check("short link carries a preview title and opens the page", 'og:title' in html and "/business/" + biz in html)
    go("#sign/" + biz, 300); shot("sign"); m.evaluate("document.querySelector('.qr').scrollIntoView({block: 'center'})"); m.locator(".qr").screenshot(path="/tmp/qr.png"); txt = cv2.QRCodeDetector().detectAndDecode(cv2.resize(cv2.imread("/tmp/qr.png"), None, fx=3, fy=3, interpolation=cv2.INTER_NEAREST))[0]; check("QR code scans to the business page", txt == U + "/b/" + biz + "?s=qr", txt)
    bad = []
    for n in range(12, 200, 9):
        s = "https://a.co/" + "x" * (n - 13) if n > 13 else "x" * n; svg = m.evaluate("s=>{const q=qrMatrix(s);return q&&q.map(r=>r.map(Number))}", s)
        a = np.pad((1 - np.array(svg, np.uint8)) * 255, 4, constant_values=255)
        if not any(cv2.QRCodeDetector().detectAndDecode(cv2.resize(a, None, fx=k, fy=k, interpolation=cv2.INTER_NEAREST))[0] == s for k in (3, 4, 6, 8)): bad.append(n)
    check("QR codes of every size decode", not bad, bad)
    over = []
    for l in ("en", "fr"):
        go("#home"); (m.evaluate(f"setLang('{l}', true)"), m.wait_for_timeout(60))
        for h in ["#home", "#offers", "#weekly", "#founding", "#privacy", "#updates", "#today", "#updates/contracts", "#info/worldbank-op00485827", "#search/", "#submit/offer", "#submit/notice", "#alerts", "#alerts/new/all/weekly", "#sign/" + biz, "#ask/" + ask, "#community", "#explore", "#me", "#opportunities/employment"]:
            m.set_viewport_size({"width": 360, "height": 800}); go(h, 120)
            if m.evaluate("document.documentElement.scrollWidth") > 360: over.append(l + h + str(m.evaluate("""[...document.querySelectorAll('body *')].filter(e=>e.scrollWidth>e.clientWidth+1&&e.clientWidth).slice(0,9).map(e=>[e.tagName,e.className,e.textContent.slice(0,30),e.scrollWidth,e.clientWidth].join('|'))""")) + str(m.evaluate("document.documentElement.scrollWidth")))
            if "undefined" in m.inner_text("#view"): over.append("undefined " + h)
    check("new screens fit a 360 px phone in both languages", not over, over); m.set_viewport_size({"width": 390, "height": 844}); (m.evaluate("setLang('en', true)"), m.wait_for_timeout(60))
    go("#weekly", 300); shot("weekly"); go("#home", 200); shot("home2")
    m.goto(U + "/" + dash); m.wait_for_timeout(500); m.click("[data-erase]"); m.click("[data-erase]"); m.wait_for_timeout(400); check("the owner can remove a request, replies included", not any(x["id"] == ask for x in api("live")[1]["items"]) and api("mine", {"id": ask, "key": dash.split("/")[2]})[0] == 404)
    # outside search, followed searches, saved official items
    m.goto("about:blank"); go("#home", 500); m.evaluate("browsePlace('US','Columbus')"); go("#opportunities/employment", 300); m.fill("#jf-q", "truck driver"); m.wait_for_timeout(2300); v = m.inner_text("#job-results")
    check("jobs: nothing here → outside results, labelled and separate", "No “truck driver” job right now" in v and "From other sites" in v and "Other site: USAJOBS" in v and "Motor Vehicle Operator" in v and "$26.33 / hour" in v, v[:600]); shot("ext", 1)
    check("outside results open the source, never a page of ours", m.get_attribute(".card.ext a.item", "href") == "https://www.usajobs.gov/job/7001" and m.locator(".xbox .btns a[href*='usajobs.gov/search']").count() == 1)
    m.click("[data-watch]"); m.wait_for_timeout(100); check("a search can be followed, and says how it works", "home page" in m.inner_text(".wmsg") and m.get_attribute("[data-watch]", "aria-pressed") == "true")
    m.fill("#jf-q", "driver"); m.wait_for_timeout(600); m.evaluate("browsePlace('US','New York')"); m.evaluate("render()"); m.wait_for_timeout(200); m.click("[data-watch]"); go("#home", 300); check("followed search: nothing new, nothing shown", m.locator("#wnew").count() == 0)
    m.evaluate("(()=>{const w=JSON.parse(localStorage['adunyaa.v2.watch']);w[0].seen=[];localStorage['adunyaa.v2.watch']=JSON.stringify(w)})()"); m.reload(); m.wait_for_timeout(700); check("followed search: a new match shows on the home page", m.locator("#wnew").count() == 1 and "Mobile Outreach Driver" in m.inner_text("#wnew")); shot("wnew"); m.click("[data-wseen]"); check("and goes away once seen", m.locator("#wnew").count() == 0)
    go("#me", 300); check("My space lists followed searches", m.locator(".wrow").count() == 2); m.click("[data-wstop='1']"); m.wait_for_timeout(150); check("and lets people stop", m.locator(".wrow").count() == 1)
    iid = next(x["id"] for x in api("intel")[1]["items"] if x["src"] == "ukschools"); go("#info/" + iid, 300); m.click("[data-save]"); go("#me", 300); check("an official item can be saved and found again", m.locator(f"a[data-h='#info/{iid}']").count() == 1); shot("me", 1)
    m.evaluate("(()=>{const w=JSON.parse(localStorage['adunyaa.v2.saved']);w.push({kind:'info',id:'gone-1',title:'Old grant',url:'https://www.grants.gov/x'});localStorage['adunyaa.v2.saved']=JSON.stringify(w)})()"); m.reload(); m.wait_for_timeout(700); check("a saved item that ended says so and keeps its link", "No longer listed" in m.inner_text("#view"))
    go("#search/" + urllib.parse.quote("solar panels in Columbus"), 400); check("businesses: Google Maps when we have none", m.locator("a[href^='https://www.google.com/maps/search/']").count() == 1, m.inner_text("#view")[:400]); go("#search/" + urllib.parse.quote("concert in Paris"), 2000); check("events: live search of the city calendar", "Concert de jazz" in m.inner_text("#view"), m.inner_text("#view")[:500])
    go("#search/" + urllib.parse.quote("plumber jobs in New York"), 2000); v = m.inner_text("#view"); check("search: unrelated jobs never count as an answer; outside results come first", "We do not have this" in v and "Plumber Helper" in v and "Other results, without" in v and v.index("Plumber Helper") < v.index("Other results, without"), v[:700]); shot("plumber", 1)
    go("#search/" + urllib.parse.quote("cleaner jobs in Birmingham"), 1500); v = m.inner_text("#view"); check("search: the same job in another city of the country is offered", m.locator("#far").count() == 1 and "Cleaner" in m.inner_text("#far"), v[:500])
    m.evaluate("browsePlace('GB','Birmingham'); go('#opportunities/employment')"); m.wait_for_timeout(300); m.fill("#jf-q", "cleaner"); m.wait_for_timeout(500); check("jobs: same on the job page", m.locator("#far").count() == 1 and "Cleaner" in m.inner_text("#job-results")); m.fill("#jf-q", ""); m.wait_for_timeout(300); m.evaluate("browsePlace('US','Columbus')")
    go("#submit/alert", 300); m.check("[name=ch][value=email]"); check("alert form is honest while emails are off", "Emails are not being sent yet" in m.inner_text("#view"))
    go("#desk", 300); sign_in(m, U) if m.locator("#dk").count() else None; m.wait_for_timeout(500); v = m.inner_text("#providers"); check("Desk: providers, what is missing, limits", "ADZUNA_APP_KEY" in v and "Off, needs a key" in v and "On" in v, v[:500])
    m.fill("[data-limit=usajobs] input", "7"); m.click("[data-limit=usajobs] button"); m.wait_for_timeout(500); check("Desk: a limit is kept", m.input_value("[data-limit=usajobs] input") == "7" and "1" in m.inner_text("#providers"))
    v = m.inner_text("#coverage"); check("Desk: coverage by city and what to fix first", "Montréal" in v and "Where to improve first" in v and "Connect" in v, v[-900:]); 
    if SHOT: m.locator("#providers").screenshot(path=str(SHOT / "prov.png")); m.locator("#coverage").screenshot(path=str(SHOT / "cov.png"))
    (m.evaluate("setLang('fr', true)"), m.wait_for_timeout(60)); m.wait_for_timeout(300); check("Desk in French", "undefined" not in m.inner_text("#view") and "À améliorer" in m.inner_text("#view")); (m.evaluate("setLang('en', true)"), m.wait_for_timeout(60))
    # business discovery, name search, suggestions
    m.evaluate("browsePlace('US','Columbus')"); S = lambda q, w=900: (go("#search/" + urllib.parse.quote(q), w), m.inner_text("#view"))[1]; first = lambda: m.locator("#view .cards .t").first.inner_text()
    v = S("Example African Market"); check("biz: found by its name", "Example African Market" in first(), first())
    v = S("exmaple african markt"); check("biz: spelling mistakes", "Example African Market" in first(), first())
    v = S("terangaexample"); check("biz: words stuck together, part of a name", "Teranga Example Kitchen" in first(), first())
    v = S("Senegalese food in Columbus"); check("biz: origin in English", "Teranga Example Kitchen" in v[:900] or "Senegal" in v[:900], v[:600]); v = S("cuisine sénégalaise à Columbus"); check("biz: origin in French", "Teranga Example Kitchen" in v, v[:600])
    v = S("African grocery in Cleveland"); check("biz: a city that had nothing", "Cleveland Example African Grocery" in v, v[:500]); v = S("tresses africaines Laval"); check("biz: Laval", "Example" in v or "Exemple" in v or "Montréal" in v, v[:500])
    v = S("Zyxwv Imaginary Market", 1300); check("biz: unknown name → said, suggest form filled, outside links apart", "is not listed yet" in v and m.locator("[data-suggest]").count() == 1 and m.input_value("[data-suggest] [name=name]") == "Zyxwv Imaginary Market" and m.locator(".xbox a[href^='https://www.google.com/maps/search/']").count() == 1 and "Other businesses, without" in v, [v[500:2500], m.locator("[data-suggest]").count()]); shot("suggest", 1)
    m.click("[data-suggest] [type=submit]"); m.wait_for_timeout(400); check("biz: suggestion received", "looking for it now" in m.inner_text("[data-suggest]"))
    go("#find/restaurant", 500); check("biz: list shows found businesses with credit", "Teranga Example Kitchen" in m.inner_text("#view") and "OpenStreetMap contributors" in m.inner_text("#view")); shot("find", 1)
    bid = next(x["id"] for x in api("biz?cc=US")[1]["items"] if "Teranga" in x["name"]); m.goto("about:blank"); go("#biz/" + bid, 900); v = m.inner_text("#view"); check("biz: page opens from a link, source and date shown", "Overture Maps" in v and "has not confirmed it yet" in v and "Senegalese restaurant" in v, v[:700]); shot("bizpage", 1); m.click(f"a[data-h='#claim/{bid}']"); m.wait_for_timeout(300); check("biz: can be claimed", m.locator("form[data-submit=claim]").count() == 1)
    go("#data", 700); check("biz: sources and licences page", "CC BY 4.0" in m.inner_text("#view") and "Open Database License" in m.inner_text("#view"))
    go("#desk", 600); v = m.inner_text("#bizdesk"); check("Desk: discovery, suggestions, missing names", "Zyxwv Imaginary Market" in v and "Waiting for a decision" in v, v[:500]); m.locator("#bizdesk [data-bz=sgno]").first.click(); m.wait_for_timeout(600); check("Desk: a suggestion can be removed", "Zyxwv Imaginary Market" not in m.inner_text("#bizdesk"))
    (m.evaluate("setLang('fr', true)"), m.wait_for_timeout(60)); go("#suggest", 200); check("biz in French", "Une entreprise manque" in m.inner_text("#view") and "undefined" not in m.inner_text("#view")); (m.evaluate("setLang('en', true)"), m.wait_for_timeout(60))
    check("no script errors", not errs, errs)
finally: srv.kill()
print(f"\n{P} passed, {F} failed"); sys.exit(bool(F))
