"""Design of 24 Dec 2026: journeys, header in every language, search at once on a phone, readable colours. Run after build.py."""
import pathlib, re, subprocess, sys, time
from playwright.sync_api import sync_playwright
H = pathlib.Path(__file__).resolve().parent; U = "http://127.0.0.1:8897/"; P = F = 0
def check(n, ok, info=""):
    global P, F
    print(("PASS  " if ok else "FAIL  ") + n + (f"  [{str(info)[:400]}]" if info and not ok else "")); P += bool(ok); F += not ok
srv = subprocess.Popen(["node", str(H / "dev_server.mjs"), "8897"]); time.sleep(3)
LUM = "(()=>{const L=c=>{const v=c.match(/[\\d.]+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4);return .2126*v[0]+.7152*v[1]+.0722*v[2]};const bg=e=>{for(;e;e=e.parentElement){const c=getComputedStyle(e).backgroundColor;if(!/, 0\\)$/.test(c))return c}return 'rgb(255,255,255)'};return [...document.querySelectorAll('body *')].filter(e=>e.offsetParent&&[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim())&&!e.closest('.topics,.jobhero')).map(e=>{const s=getComputedStyle(e),a=L(s.color),b=L(bg(e)),r=(Math.max(a,b)+.05)/(Math.min(a,b)+.05),big=parseFloat(s.fontSize)>=24||parseFloat(s.fontSize)>=18.6&&s.fontWeight>=700;return [r<(big?3:4.5),e.className+' '+e.textContent.trim().slice(0,30)+' '+r.toFixed(2)]}).filter(x=>x[0]).map(x=>x[1])})()"
try:
  with sync_playwright() as p:
    b = p.chromium.launch(); m = b.new_page(viewport={"width": 390, "height": 740}); errs = []; m.on("pageerror", lambda e: errs.append(str(e)))
    m.goto(U); m.evaluate("setPlace('US','New York')"); m.goto(U + "?a#home"); m.wait_for_timeout(700)
    check("phone: the whole search box is visible at once, above the bottom bar", m.evaluate("document.querySelector('.sb').getBoundingClientRect().bottom < document.querySelector('nav.tabs').getBoundingClientRect().top"))
    check("the chosen city can be read in the search box", m.inner_text(".sb .wh button") == "New York, United States", m.inner_text(".sb .wh button"))
    seen = set()
    for k in ("new", "work", "biz", "fam"):
        m.goto(U + "?a#home"); m.wait_for_timeout(300); m.click(f"[data-jr={k}]"); m.wait_for_timeout(100); seen.add(m.inner_text(".path"))
        l = m.eval_on_selector_all(".path a", "a => a.map(x => x.getAttribute('href'))"); bad = []
        for h in l:
            m.goto(U + "?a" + h); m.wait_for_timeout(250)
            if m.locator(".hd").count() or len(m.inner_text("#view")) < 120: bad.append(h)
        check(f"journey '{k}': five steps, each opens a real page", len(l) == 5 and not bad, bad)
    m.goto(U + "?a#home"); m.wait_for_timeout(300); check("four different journeys, the last one is remembered", len(seen) == 4 and m.get_attribute("[data-jr=fam]", "aria-pressed") == "true")
    m.click("#menu-b"); n = m.locator(".menu a").count(); m.click(".menu a[href='#me']"); m.wait_for_timeout(200); check("menu opens, then opens a page and closes", n == 13 and "#me" in m.url and not m.evaluate("document.getElementById('dlg').open"), m.url)
    for l in ("en", "fr", "es", "pt", "it", "de", "nl", "ar"):
        bad = []; m.evaluate(f"setLang('{l}', true)")
        for w in (320, 360, 390, 768, 900, 1024, 1101, 1280, 1321, 1440, 1501):
            m.set_viewport_size({"width": w, "height": 800}); m.goto(U + "?a#home"); m.wait_for_timeout(120)
            x = m.evaluate("(()=>{const e=[...document.querySelectorAll('header.top .wrap > *')].filter(x=>x.offsetParent&&!x.matches('.sp')).map(x=>x.getBoundingClientRect()).sort((a,b)=>a.left-b.left);const n=document.querySelector('nav.desk');return [document.documentElement.scrollWidth-innerWidth,e.every((r,i)=>!i||r.left>=e[i-1].right-1),e[0].left>=-1&&e[e.length-1].right<=innerWidth+1,!n.offsetParent||n.scrollWidth<=n.clientWidth+1]})()")
            if x[0] > 0 or not all(x[1:]): bad.append((w, x))
        check(f"{l}: header fits, nothing overlaps, 320 to 1501 px", not bad, bad)
    m.evaluate("setLang('en', true)"); low = {}
    for w in (390, 1280):
        m.set_viewport_size({"width": w, "height": 800})
        for h in ("#home", "#find", "#opportunities/employment", "#opportunities", "#community", "#explore", "#search/braids", "#today", "#me", "#submit/business", "#guide/settle-paris", "#weekly", "#offers", "#founding"):
            m.goto(U + "?a" + h); m.wait_for_timeout(250); x = m.evaluate(LUM)
            if x: low[h] = x[:4]
    check("text contrast at least 4.5 (3 for large text)", not low, low); check("no script error", not errs, errs); b.close()
finally: srv.kill()
print(f"\n{P} passed, {F} failed"); sys.exit(1 if F else 0)
