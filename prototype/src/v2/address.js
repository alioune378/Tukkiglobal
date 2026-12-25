// --- the address bar: see routes.js for the table ---------------------------------------------------------------------------------
// On the live site public pages have a real address. Everywhere else (preview, tests with fixtures) "#" stays.
const PATHS = LIVE && /^https?:/.test(location.protocol), URL_LANGS = Object.keys(L10N); let RT = "", placeAsk = "";
const here = () => PATHS ? RT : location.hash;
const plainP = () => !!SPOT[place.country + "|" + place.city] || CITIES.some(c => c.country === place.country && c.city === place.city);   // no state needed in the address
const curP = () => ({pl: [place.country, place.adm ? "~" + norm(place.region) : place.city], y: scrollY});
function setAddr(h, push){
  if (!PATHS) { if (push) location.hash = h; else history.replaceState(null, "", h); return; }
  RT = h; const p = toPath(h, lang, placeAsk ? null : place, plainP()), u = p === null ? "/" + lang + "/" + (h.startsWith("#") ? h : "#" + h) : p; if (push) { history.replaceState({...history.state, y: scrollY}, ""); history.pushState(curP(), "", u); } else if (u !== location.pathname + location.hash) history.replaceState(curP(), "", u); }
// The address follows what is on screen: city, language. The bare front door "/" stays as it is.
function syncAddr(){ if (!PATHS) return; if (!(location.pathname === "/" && !location.hash && /^#home$|^$/.test(RT)) && !placeAsk) setAddr(RT || "#home"); else if (history.state === null) history.replaceState(curP(), "");
  const c = document.querySelector("link[rel=canonical]"); if (c && !location.hash) c.href = location.origin + location.pathname; }
// A town in an address: our own list first, then the places kept on this device, then the worldwide index.
function placeFrom(at){
  if (!at) return; const {cc, slug} = at; placeAsk = ""; if (!slug) return browsePlace(cc, "");
  const near = c => rtSlug(c) === slug, own = CITIES.find(c => c.country === cc && near(c.city)) || Object.keys(SPOT).filter(k => k.startsWith(cc + "|")).map(k => ({city: k.slice(3)})).find(c => near(c.city)); if (own) return browsePlace(cc, own.city);
  const g = Object.entries(GEOP).find(([k, g]) => g.country === cc && placePath(g).split("/")[2] === slug); if (g) return browsePlace(cc, g[1].adm ? g[0].split("|")[1] : g[1].city);
  const reg = slug.startsWith("region-"), st = !reg && cc === "US" && (slug.match(/-([a-z]{2})$/) || [])[1], w = (reg ? slug.slice(7) : st ? slug.slice(0, -3) : slug).replace(/-/g, " "), key = placeAsk = cc + "/" + slug; place = {country: cc, city: ""};
  api("geo?" + new URLSearchParams({q: w, cc})).then(d => { const l = (d.items || []).filter(i => i.country === cc && !!i.adm === reg), x = l.find(i => rtSlug(i.adm ? i.region : i.city) === rtSlug(w) && (!st || (i.st || "").toLowerCase() === st)) || l.find(i => !st || (i.st || "").toLowerCase() === st); if (placeAsk !== key) return; if (x) { const o = keepSpot(x); browsePlace(cc, o.adm ? "~" + norm(o.region) : o.city); } }).catch(() => {}).finally(() => { if (placeAsk === key) { placeAsk = ""; render(); } }); }
function readAddr(st){
  if (!PATHS) return; const f = fromPath(location.pathname, URL_LANGS) || {lang: "", h: "#home", at: null}; placeAsk = "";
  if (location.hash.length > 1 && isRoute(location.hash)) { RT = location.hash; const v = decodeURIComponent(RT.slice(1)); if (v.startsWith("place/")) return; } else RT = f.h;
  if (st && st.pl) browsePlace(st.pl[0], st.pl[1]); else placeFrom(f.at);
  if (f.lang && f.lang !== lang) { lang = T[f.lang] ? f.lang : lang; if (!T[f.lang]) loadLang(f.lang).then(() => { lang = f.lang; render(); }).catch(() => {}); } }
const onRoute = []; const routed = () => onRoute.forEach(f => f());
if (PATHS) {
  addEventListener("popstate", e => { const h = location.hash; if (h.length > 1 && !isRoute(h)) return; readAddr(e.state); routed(); render(); scrollTo(0, (e.state && e.state.y) || 0); });
  // links are written as "#…" in the pages; on screen they carry the real address, so they can be copied, shared and opened in a new tab
  const real = r => r.querySelectorAll && r.querySelectorAll('a[href^="#"]').forEach(a => { const h = a.getAttribute("href"); if (h.length > 1 && isRoute(h)) { a.dataset.h = h; a.setAttribute("href", toPath(h, lang, place, plainP()) || "/" + lang + "/" + h); } });
  const fresh = l => l.forEach(m => m.addedNodes.forEach(n => { if (n.nodeType === 1) real(n.matches('a[href^="#"]') ? n.parentNode : n); })); new MutationObserver(fresh).observe(document.body, {childList: true, subtree: true});
  onRoute.real = () => document.querySelectorAll("header.top, nav.tabs").forEach(n => { n.querySelectorAll('a[href^="/"]:not([data-h])').forEach(a => { const [p, h] = a.getAttribute("href").split("#"), f = h ? {h: "#" + h} : fromPath(p, URL_LANGS); if (f) a.dataset.h = f.h; }); n.querySelectorAll("a[data-h]").forEach(a => a.setAttribute("href", a.dataset.h)); real(n); });
  addEventListener("click", e => { const a = e.target.closest && e.target.closest("a[data-h]"); if (!a || e.defaultPrevented || e.button || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.target === "_blank") return; e.preventDefault(); go(a.dataset.h); });
} else addEventListener("hashchange", () => { routed(); render(); scrollTo(0, 0); });
