// Copied by prototype/build.py from prototype/src/v2/routes.js. Do not edit here.
// --- addresses: one table for the page and for the server (the build copies this file to netlify/lib/routes.mjs) ----------------
// Inside the application a page is still "#find/grocery". What people see, share and what search engines read is
// "/en/businesses/grocery/us/columbus". Pages that carry a private key or a visitor's own words (manage, alert links,
// search, desk) stay behind "#": that part of an address is never sent to any server.
const RT_ONE = {explore: "living-abroad", today: "today", weekly: "weekly", embassies: "embassies", offers: "offers", play: "culture", founding: "free-listing", privacy: "privacy", terms: "terms", rules: "community-rules", data: "sources", suggest: "suggest-business", alerts: "alerts", safety: "safety"};
const RT_ARG = {guide: "guides", biz: "business", info: "notice", need: "help"};                                    // needs something after it
const RT_OPT = {find: "businesses", opportunities: "opportunities", community: "community", updates: "updates"};     // may have a category
const RT_PLACE = ["home", "find", "opportunities", "community", "updates", "today", "weekly", "embassies"];
const RT_HASH = ["listing", "search", "me", "submit", "reply", "claim", "journeys", "ask", "manage", "desk", "marketing", "trust", "ok", "going", "sign", "place", "contribute", "contribute-page", "article", "guides", "stories", "businesses", "destinations", "resources", "how", "credits", "alerts"];
const rtFlip = o => Object.fromEntries(Object.entries(o).map(([a, b]) => [b, a])), RT_ONE_ = rtFlip(RT_ONE), RT_ARG_ = rtFlip(RT_ARG), RT_OPT_ = rtFlip(RT_OPT);
const rtSlug = s => String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const isRoute = h => { const r = String(h).replace(/^#/, "").split("/")[0]; return r === "home" || r in RT_ONE || r in RT_ARG || r in RT_OPT || RT_HASH.includes(r); };
// "us/columbus", "us/springfield-il" (a town our own list does not know, in a country with many namesakes), "us/region-ohio", "us"
const placePath = (p, plain) => { if (!p || !p.country) return ""; const c = p.country.toLowerCase(), s = rtSlug(p.adm ? p.region : p.city); return "/" + c + (!s ? "" : "/" + (p.adm ? "region-" + s : s + (p.st && p.country === "US" && !plain ? "-" + p.st.toLowerCase() : ""))); };
// "#route" → path, or null when the page keeps its "#"
function toPath(h, lang, p, plain){
  const [r, ...x] = String(h || "").replace(/^#/, "").split("/"), a = x.join("/"), at = RT_PLACE.includes(r || "home") ? placePath(p, plain) : "", l = "/" + lang, ok = /^[a-z0-9-]{1,120}$/i.test(a);
  if (!r || r === "home") return a ? null : l + (at || "/");
  if (r in RT_ONE) return a ? null : l + "/" + RT_ONE[r] + at;
  if (r in RT_ARG) return ok ? l + "/" + RT_ARG[r] + "/" + a : null;
  if (r === "opportunities" && a === "employment") return l + "/jobs" + at;
  return r in RT_OPT && (!a || ok && a.length > 2) ? l + "/" + RT_OPT[r] + (a ? "/" + a : "") + at : null; }
// path → {lang, h, at: {cc, slug} | null}, or null when it is not one of our pages
function fromPath(path, langs){
  const s = String(path).split("/").filter(Boolean).map(x => { try { return decodeURIComponent(x); } catch (e) { return "?"; } }); let lang = ""; if (langs.includes(s[0])) lang = s.shift();
  const at = l => !l.length ? null : /^[a-z]{2}$/.test(l[0]) && l.length < 3 && (l.length < 2 || /^[a-z0-9-]{1,80}$/.test(l[1])) ? {cc: l[0].toUpperCase(), slug: l[1] || ""} : undefined, end = (h, l) => { const p = at(l); return p === undefined ? null : {lang, h, at: p}; };
  if (!s.length) return {lang, h: "#home", at: null}; const [k, ...x] = s;
  if (/^[a-z]{2}$/.test(k)) return end("#home", s); if (k === "jobs") return end("#opportunities/employment", x);
  if (k in RT_ONE_) return RT_PLACE.includes(RT_ONE_[k]) ? end("#" + RT_ONE_[k], x) : x.length ? null : {lang, h: "#" + RT_ONE_[k], at: null};
  if (k in RT_ARG_) return x.length === 1 && /^[a-z0-9-]{1,120}$/i.test(x[0]) ? {lang, h: "#" + RT_ARG_[k] + "/" + x[0], at: null} : null;
  if (k in RT_OPT_) { const c = x.length && x[0].length > 2 ? x.shift() : ""; return /^[a-z0-9-]*$/i.test(c) ? end("#" + RT_OPT_[k] + (c ? "/" + c : ""), x) : null; } return null; }
// The name of a page, in the browser's tab and in search results. x: the item, article or business shown, when there is one.
function pageName(h, T, where, x){
  const [r, a] = [h.replace(/^#/, "").split("/")[0], h.split("/").slice(1).join("/")], t = k => T[k] || "", j = (...l) => l.filter(Boolean).join(" · "), g = k => t(k).replace("{place}", where);
  if (x) return x; if (r === "find") return a ? j(t("cat_" + a), where) : where ? g("bizAf") : t("a_biz");
  if (r === "opportunities") return a === "employment" ? j(t("jobs"), where) : j(a ? t("opp_" + a) : t("o_h"), where);
  if (r === "community") return j(a ? t("org_" + a) : t("navCommunity"), where); if (r === "updates") return j(a ? t("u_" + a) : t("updT"), where);
  if (r === "need") return t("n_" + a); if (r === "home" || !r) return where; return j({explore: t("nvLive"), today: t("todT"), weekly: t("weekH"), embassies: t("em_h"), offers: t("offerH"), play: t("play"), founding: t("foundT"), privacy: t("privacyT"), terms: t("termsT"), rules: t("rulesT"), safety: t("sfT"), data: t("dataT") || t("srcAll"), suggest: t("sgH"), alerts: t("al_h"), me: t("navMe"), submit: t("addT"), search: t("searchAria")}[r], RT_PLACE.includes(r) ? where : ""); }
export { toPath, fromPath, pageName, rtSlug, isRoute, RT_PLACE };
