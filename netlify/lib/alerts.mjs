// My Alerts: free subscriptions matched against the Intelligence Engine, the Business Discovery Engine and what members publish.
// No account. An address is written to only after its owner confirms it. One profile per address, several alerts per profile, one message per run.
// Storage: al/<id> profile · alx/<hash of address> its id · alp/<id> waiting for confirmation · alr/<hash>/<day> attempts · altown towns already located · use/mail what was sent
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { norm } from "./core.mjs"; import { jobFits, officialFits, mailReady } from "./mailer.mjs"; import { makeMeter } from "./meter.mjs"; import { dist } from "./places.mjs"; import { confirmMail, linkMail, alertMail } from "./alertmail.mjs"; import TXT from "./alerts-text.json" with { type: "json" };
export const CATS = ["business", "jobs", "housing", "scholarships", "training", "grants", "contracts", "immigration", "health", "events", "news"], FREQS = ["immediate", "daily", "weekly"], SCOPES = ["local", "regional", "national", "international"], KMS = [0, 10, 25, 50, 100], LANGS = Object.keys(TXT);
const ABROAD = ["scholarships", "training", "grants", "contracts"];   // the only categories where another country's items can make sense
const sha = s => createHash("sha256").update(String(s)).digest("hex"), rnd = n => randomBytes(n).toString("base64url").replace(/[-_]/g, "x"), same = (a, b) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
const bad = (c, status = 422) => Object.assign(new Error(c), { status }), need = (ok, c) => { if (!ok) throw bad(c); }, uniq = l => [...new Set(l)], S = (v, n) => String(v ?? "").replace(/[\u0000-\u001f\u007f<>]/g, " ").replace(/\s+/g, " ").trim().slice(0, n);
const H = /\b(logements?|loyers?|locataires?|locations? (de|d.une?) (maison|appartement|logement)|housing|rentals?|renters?|tenan(t|cy)\w*|habitation|homeless\w*|apartments?)\b/, HE = /\b(sante|health\w*|maladie|medicaid|medicare|hospitals?|hopita(l|ux)|vaccin\w*|soins)\b/, TR = /\b(training|formations?|apprenti\w*|workshops?|ateliers?|francisation|courses?|cours|conversation)\b/, SC = /\b(bourses?|scholarships?|fellowships?|grants?)\b/;

// Which of the eleven categories one official item belongs to.
export function topicsOf(x) { const w = norm(Object.values(x.t || {}).map(t => t.title + " " + (t.sum || "")).join(" ")), o = { jobs: ["jobs"], events: ["events"], newcomer: ["events"], immigration: ["immigration"], grants: ["grants"], contracts: ["contracts"], education: [SC.test(w) ? "scholarships" : "training"], admin: ["news"] }[x.cat] || []; if (!["jobs", "contracts", "events", "grants"].includes(x.cat)) { if (H.test(w)) o.push("housing"); if (HE.test(w)) o.push("health"); } if (["newcomer", "admin"].includes(x.cat) && TR.test(w)) o.push("training"); return uniq(o); }
const OPP = { scholarship: "scholarships", mentorship: "training", training: "training", contract: "contracts", supplier: "contracts", partnership: "contracts", space: "housing" }, CAREG = { ON: "Ontario", QC: "Quebec", BC: "British Columbia", AB: "Alberta", MB: "Manitoba", SK: "Saskatchewan", NS: "Nova Scotia", NB: "New Brunswick", NL: "Newfoundland and Labrador", PE: "Prince Edward Island" };
const twin = a => JSON.stringify([a.cats, a.place.country, norm(a.place.city || a.place.region || ""), a.km, a.scope, a.freq, norm(a.kw || ""), a.f || 0]);   // the same alert asked twice
// What counts as a real change: dates, money, place. A reworded title does not.
const sig = (...v) => sha(v.map(x => x || "").join("|")).slice(0, 4), hid = id => sha(id).slice(0, 10);

export function makeAlerts({ store, core, intel, biz, places, env = {}, site = "", clock = () => new Date(), send = async () => ({ ok: false }) }) {
  const today = () => clock().toISOString().slice(0, 10), days = d => (Date.parse(today()) - Date.parse(d)) / 864e5, meter = makeMeter({ store, clock }), ready = mailReady(env), CAP = { day: +env.MAIL_DAY || 95, month: +env.MAIL_MONTH || 2900 }, RESERVE = Math.min(30, Math.floor(CAP.day / 3));
  const all = async p => { const k = await store.list(p), o = []; for (let i = 0; i < k.length; i += 50) o.push(...await Promise.all(k.slice(i, i + 50).map(x => store.get(x)))); return o.filter(Boolean); };
  const mailOf = v => { v = S(v, 160); need(/^[^@\s"]+@[^@\s"]+\.[a-z]{2,}$/i.test(v), "owner_email"); return v; }, mask = e => e.replace(/^(.)[^@]*/, "$1•••");
  const quota = async keep => { const u = await meter.read("mail"); return Math.max(0, Math.min(CAP.day - u.dn, CAP.month - u.n) - keep); };
  // Every message passes here: counted before it leaves, so the free allowance can never be exceeded.
  async function post(m, keep = 0) { if (!ready || ((await store.get("sfcfg") || {}).stop || []).includes("mail") || await quota(keep) < 1) return { ok: false, full: ready }; await meter.start("mail"); const r = await send(m).catch(e => ({ ok: false, err: e.message })); await meter.end("mail", r.ok ? "" : r.err || "refused"); return r; }

  async function placeOf(p) {
    p = p || {}; const country = S(p.country, 2).toUpperCase(), adm = !!p.adm || (!p.city && !!p.region), city = S(p.city || p.region, 60); need(/^[A-Z]{2}$/.test(country), "country"); if (!city) return { country, city: "" };
    const x = adm ? places && (await places.find(city, country, 8).catch(() => [])).find(x => x.adm && x.country === country && norm(x.region) === norm(city)) : await town(country, city); if (adm) return { country, city: "", region: x ? x.region : city, st: x && x.st || undefined };
    return x ? { country, city, region: x.region, st: x.st || undefined, lat: x.lat, lon: x.lon } : { country, city }; }
  // The index knows a city under its own name ("New York City", "Washington, D.C."): the same name first, then a name that starts the same, then another name of a big city.
  async function town(cc, city) { const k = norm(city), l = places ? (await places.find(city, cc, 6).catch(() => [])).filter(x => x.country === cc && !x.adm) : []; return l.find(x => norm(x.city) === k) || l.find(x => norm(x.city).startsWith(k) && x.pop > 4e4) || l.find(x => x.pop > 4e4) || null; }
  async function readAlert(a, old = {}) {
    a = a || {}; const cats = CATS.filter(c => (a.cats || []).includes(c)); need(cats.length, "cats"); need(FREQS.includes(a.freq), "freq");
    const o = { id: old.id || "a" + rnd(5).toLowerCase(), cats, place: await placeOf(a.place || {}), km: KMS.includes(+a.km) ? +a.km : 25, scope: SCOPES.filter(s => s === "local" || (a.scope || []).includes(s)), freq: a.freq, on: today() }, kw = S(a.kw, 120); if (kw) o.kw = kw; if (a.off) o.off = true;
    const f = {}; for (const k of ["industry", "jobtype", "experience", "langs", "pay_min", "pay_per"]) if (a.f && S(a.f[k], 60)) f[k] = S(a.f[k], 60); if (Object.keys(f).length && cats.includes("jobs")) o.f = f; return o; }

  // --- the pool: everything public right now, in one shape, already free of expired items --------------------------
  async function pool(ccs, needBiz = true) {
    const t = today(), out = [], src = {}; const [d, live, bz] = await Promise.all([intel.publicData(), core.live(), Promise.all(needBiz ? ccs.map(c => biz.pub(c)) : [])]);
    for (const x of d.items) { const s = d.sources[x.src] || {}; out.push({ id: x.id, k: "off", cats: topicsOf(x), country: x.country, city: x.city, reg: x.region, t: x.t, url: x.url, org: x.org, src: s.name, pub: x.pub, first: x.first, deadline: x.deadline, date: x.date, until: x.ongoing ? x.until : undefined, eff: x.effective, pay: x.pay, sig: sig(x.deadline, x.ongoing ? "" : x.date, x.until, x.effective, x.pay, x.value, x.venue), raw: x }); }
    for (const x of live.items) { const c = x.kind === "biz" ? "business" : x.kind === "job" ? "jobs" : x.kind === "event" ? "events" : x.kind === "notice" ? "news" : x.kind === "opp" ? OPP[x.type] : null; if (!c || (x.expires && x.expires < t)) continue; const l = x.desc || {}, T = Object.fromEntries(Object.keys(l).map(k => [k, { title: x.name, sum: Array.isArray(l[k]) ? "" : l[k] }])); out.push({ id: x.id, k: x.kind === "biz" ? "own" : "mem", cats: [c], country: x.country, city: x.city, t: Object.keys(T).length ? T : { en: { title: x.name } }, url: `${site}/b/${x.id}`, org: x.employer || x.org, first: x.screened_on, pub: x.screened_on, deadline: x.expires, date: x.date, pay: x.pay, cat: x.cat, sig: x.kind === "biz" ? "" : sig(x.expires, x.date, x.time, x.pay, x.venue), raw: x }); }
    for (const p of bz) for (const x of p.items) out.push({ id: x.id, k: "biz", cats: x.cat === "health" ? ["business", "health"] : ["business"], country: x.cc, city: x.city, area: x.area, st: x.st, lat: x.lat, lon: x.lon, t: { en: { title: x.name } }, url: `${site}/b/${x.id}`, org: x.address, first: x.first, cat: x.cat, tag: x.tag, sig: "", raw: x });
    return out; }
  // Towns named by official items get coordinates and a region from the place index, once each.
  let CITY, dirty; const tk = (cc, c) => cc + "|" + norm(c);
  async function warm(l) { if (!places) return; CITY = CITY || await store.get("altown") || {}; const m = [...new Map(l.filter(x => x.city && !x.lat && !(tk(x.country, x.city) in CITY)).map(x => [tk(x.country, x.city), x])).values()].slice(0, 600); for (let i = 0; i < m.length; i += 50) await Promise.all(m.slice(i, i + 50).map(async x => { const t = await town(x.country, x.city); CITY[tk(x.country, x.city)] = t ? [t.lat, t.lon, t.region, t.st || ""] : 0; dirty = true; })); }
  const townOf = (cc, city) => (CITY || {})[tk(cc, city)] || null;
  const saveTowns = async () => { if (dirty) { dirty = false; await store.set("altown", Object.fromEntries(Object.entries(CITY).slice(-4000))); } };

  // local, regional, national, international, or null when it is not for this person.
  async function scopeOf(a, x) {
    const P = a.place, has = s => a.scope.includes(s); if (x.country !== P.country) return has("international") && x.cats.some(c => a.cats.includes(c) && ABROAD.includes(c)) ? "international" : null;
    if (!x.city) return !P.city && !P.region || has("national") ? "national" : null; if (!P.city && !P.region) return "national";
    if (P.city && [x.city, x.area].some(c => c && norm(c) === norm(P.city))) return "local";
    const pos = x.lat ? [x.lat, x.lon] : townOf(x.country, x.city); if (P.city && a.km && pos && P.lat && dist(P.lat, P.lon, pos[0], pos[1]) <= a.km) return "local";
    if (!has("regional") && P.city) return null; const st = x.st && x.country === "US" ? x.st : pos && pos[3], reg = x.st && x.country === "CA" ? CAREG[x.st] : pos && pos[2];
    return P.region && ((st && P.st && st === P.st) || (reg && norm(reg) === norm(P.region))) ? (P.city ? "regional" : "local") : null; }
  const words = (a, x) => { if (!a.kw) return true; const w = norm([...Object.values(x.t).flatMap(t => [t.title, t.sum]), x.org, x.cat, x.tag].join(" ")); return norm(a.kw).split(/[,;]/).map(s => s.trim()).filter(Boolean).some(k => k.split(/\s+/).every(p => w.includes(p))); };
  const job = (a, x) => !a.f || !x.cats.includes("jobs") || (x.k === "off" ? officialFits(x.raw, a.f) : jobFits(x.raw, a.f));
  async function hits(a, P) { const o = [], l = P.filter(x => x.cats.some(c => a.cats.includes(c)) && job(a, x) && words(a, x)); if (a.place.city || a.place.region) await warm(l.filter(x => x.country === a.place.country)); for (const x of l) { const s = await scopeOf(a, x); if (s) o.push([s, x]); } return o; }
  const when = x => x.deadline || (x.date && x.date >= today() ? x.date : "") || "9999", order = l => l.sort((a, b) => SCOPES.indexOf(a[0]) - SCOPES.indexOf(b[0]) || (b[1].first || "").localeCompare(a[1].first || "") || when(a[1]).localeCompare(when(b[1])));
  const view = (s, x, lang) => { const l = x.t[lang] ? lang : x.t.en ? "en" : Object.keys(x.t)[0]; return { id: x.id, k: x.k, s, title: x.t[l].title, l, url: x.t[l].url || x.url, sum: x.k === "biz" ? "" : S(x.t[l].sum, 170), org: x.org, city: x.city, country: x.country, src: x.src, pub: x.k === "biz" ? undefined : x.pub, added: x.k === "biz" ? x.first : undefined, deadline: x.deadline, date: x.date, until: x.until, eff: x.eff, pay: x.pay, cat: x.cats[0], what: x.cat }; };

  // What already exists when an alert starts is known, not new: the first message brings only what comes after.
  async function baseline(p, a, before) { const P = await pool([a.place.country], a.cats.some(c => c === "business" || c === "health")); for (const [, x] of await hits(a, P)) if (!before || (x.first || "") < before) p.seen[hid(x.id)] = p.seen[hid(x.id)] ?? x.sig; await saveTowns(); trim(p); }
  const trim = p => { const k = Object.keys(p.seen); if (k.length > 20000) p.seen = Object.fromEntries(k.slice(-20000).map(i => [i, p.seen[i]])); };

  // --- requests from the page --------------------------------------------------------------------------------------
  const open = async (id, key) => { need(typeof key === "string" && key.length > 10 && key.length < 80, "notFound"); if (/^p[a-z0-9]{8,30}$/i.test(id || "")) { const w = await store.get("alp/" + id); if (w && same(key, w.key)) return { w }; } else if (/^m[a-z0-9]{8,30}$/i.test(id || "")) { const p = await store.get("al/" + id); if (p && same(key, p.tok)) return { p }; } throw bad("notFound", 404); };
  const tries = async (what, max) => { const k = `alr/${sha(what + (env.MAN_ADMIN_KEY || "")).slice(0, 24)}/${today()}`, n = (await store.get(k) || 0) + 1; if (n > max) return false; await store.set(k, n); return true; };
  const lead = (path, lang) => `${site}/?lang=${lang}#alerts/${path}`;
  async function askConfirm(w) { if (!await tries("c" + norm(w.email), 4)) return false; const r = await post({ to: w.email, idem: "c" + w.id, ...confirmMail(w.lang, lead(`c/${w.id}/${w.code}`, w.lang), w.alerts) }); if (r.ok) { w.asked = today(); await store.set("alp/" + w.id, w); } return r.ok; }
  async function create(b, ip = "") {
    if (b["bot-field"]) return { ok: true }; const lang = LANGS.includes(b.lang) ? b.lang : "en";
    if (b.id && b.key) { const { p, w } = await open(b.id, b.key), o = p || w; need(o.alerts.length < 20, "tooMany"); const a = await readAlert(b.alert), d = o.alerts.find(x => twin(x) === twin(a)); if (!d) { o.alerts.push(a); if (p) await baseline(p, a); await store.set((p ? "al/" : "alp/") + o.id, o); } return { ok: true, live: !!p, id: o.id, aid: (d || a).id, mail: ready }; }
    const email = mailOf(b.email), alert = await readAlert(b.alert); need(b.consent === true, "consent"); if (ip && !await tries("ip" + ip, 12)) throw bad("tooMany", 429); if (!await tries("n" + norm(email), 8)) throw bad("tooMany", 429);
    const w = { id: "p" + rnd(12), email, lang, key: rnd(20), code: rnd(20), alerts: [alert], on: today(), consent: { at: clock().toISOString(), v: "alerts-2026-12-25", lang } }; await store.set("alp/" + w.id, w); if (ready) await askConfirm(w).catch(e => console.error("confirm", e.message));
    return { ok: true, id: w.id, key: w.key, mail: ready }; }
  // The code in the message proves the address: only then does the profile exist, with a new key.
  async function confirm(b) {
    const w = /^p[a-z0-9]{8,30}$/i.test(b.id || "") && await store.get("alp/" + b.id); if (!w || !b.code || !same(b.code, w.code)) throw bad("notFound", 404);
    const xk = "alx/" + sha(w.email.toLowerCase()), have = await store.get(xk), p = have && await store.get("al/" + have) || { id: "m" + rnd(12), email: w.email, tok: rnd(24), stop: rnd(18), on: today(), consent: w.consent, ch: ["email"], alerts: [], seen: {}, last: {} };
    p.lang = w.lang; for (const a of w.alerts) if (p.alerts.length < 20 && !p.alerts.some(x => twin(x) === twin(a))) { p.alerts.push({ ...a, on: today() }); await baseline(p, a); } await store.set("al/" + p.id, p); await store.set(xk, p.id); await store.del("alp/" + w.id); return { ok: true, id: p.id, key: p.tok }; }
  async function get(b) {
    const { p, w } = await open(b.id, b.key), l = (p || w).alerts, P = await pool(uniq(l.map(a => a.place.country)), l.some(a => a.cats.some(c => c === "business" || c === "health"))), lang = LANGS.includes(b.lang) ? b.lang : (p || w).lang, o = [];
    for (const a of l) { const h = order(await hits(a, P)); o.push({ ...a, n: h.length, top: h.slice(0, 3).map(([s, x]) => view(s, x, lang)) }); } await saveTowns(); return { id: b.id, live: !!p, email: mask((p || w).email), lang: (p || w).lang, mail: ready, asked: w ? !!w.asked : undefined, alerts: o }; }
  async function save(b) { const { p, w } = await open(b.id, b.key); if (b.lang && LANGS.includes(b.lang)) (p || w).lang = b.lang;
    if (b.alert) { const o = p || w, i = o.alerts.findIndex(a => a.id === b.alert.id); need(i >= 0, "notFound"); const a = o.alerts[i] = await readAlert(b.alert, o.alerts[i]); if (p) { a.on = (p.last || {})[a.freq] || o.on; await baseline(p, a, a.on); } } await store.set((p ? "al/" : "alp/") + b.id, p || w); return { ok: true }; }
  const erase = async p => { await store.del("al/" + p.id); await store.del("alx/" + sha(p.email.toLowerCase())); };
  async function drop(b) { const { p, w } = await open(b.id, b.key); const o = p || w; if (b.aid && o.alerts.some(a => a.id !== b.aid)) { o.alerts = o.alerts.filter(a => a.id !== b.aid); await store.set((p ? "al/" : "alp/") + o.id, o); } else if (w) await store.del("alp/" + w.id); else await erase(p); return { ok: true }; }
  // The answer never says whether an address is known.
  async function link(b) { const email = mailOf(b.email); if (await tries("l" + norm(email), 3)) { const id = await store.get("alx/" + sha(email.toLowerCase())), p = id && await store.get("al/" + id); if (p) await post({ to: p.email, idem: "l" + p.id + clock().toISOString().slice(0, 16), ...linkMail(p.lang, lead(`k/${p.id}/${p.tok}`, p.lang)) }); } return { ok: true, mail: ready }; }
  async function preview(b) { const a = await readAlert({ freq: "daily", ...(b.alert || {}) }), P = await pool([a.place.country], a.cats.some(c => c === "business" || c === "health")), h = await hits(a, P), n = {}; for (const c of a.cats) n[c] = h.filter(([, x]) => x.cats.includes(c)).length; await saveTowns(); return { n: h.length, cats: n }; }
  // Unsubscribe from a message: its own key, which can only stop. One click for mail programs (RFC 8058), one button for people.
  async function unsub(i, k, a, act) { const p = /^m[a-z0-9]{8,30}$/i.test(i || "") && await store.get("al/" + i); if (!p || !k || !same(k, p.stop)) throw bad("notFound", 404); if (act) { p.alerts = a ? p.alerts.filter(x => x.id !== a) : []; if (p.alerts.length) await store.set("al/" + p.id, p); else await erase(p); } return p; }

  // --- sending ------------------------------------------------------------------------------------------------------
  // Subscriptions taken by the earlier job-alert and weekly forms become alerts here. Those addresses were never written to.
  async function adopt() { let n = 0; for (const s of await all("sub/")) { try { const f = s.f || {}; if (!f.country) continue; const a = await readAlert({ cats: s.kind === "alert" ? ["jobs"] : CATS, freq: s.kind === "alert" ? "daily" : "weekly", place: { country: f.country, city: f.city }, scope: ["national"], kw: f.keyword, f }), lang = LANGS.includes(s.lang) ? s.lang : "en", w = { id: "p" + rnd(12), email: s.email, lang, key: rnd(20), code: rnd(20), alerts: [a], on: s.on.slice(0, 10), consent: { at: s.on, v: s.consent, lang } }; await store.set("alp/" + w.id, w); await store.del("sub/" + s.id); n++; } catch (e) { console.error("adopt", e.message); } } return n; }
  // The hour where the person lives, from the longitude: a digest leaves in the morning, not in the night.
  const LON = { US: -90, CA: -79, GB: 0, FR: 2, IT: 12, ES: -3, PT: -9, DE: 10, NL: 5, BE: 4, CH: 8, AE: 55, SN: -17, CI: -5, TR: 30, AU: 145 };
  const local = p => { const P = (p.alerts[0] || { place: {} }).place, d = new Date(+clock() + Math.round((P.lon ?? LON[P.country] ?? 0) / 15) * 36e5); return [d.getUTCHours(), d.toISOString().slice(0, 10)]; };
  const since = (a, b) => (Date.parse(b) - Date.parse(a)) / 864e5;
  function dueOf(p) { const [h, d] = local(p), on = f => p.alerts.some(a => a.freq === f && !a.off), L = p.last || {}, o = []; if (on("immediate") && !(L.imm === d && L.immN >= 4)) o.push("immediate"); if (h >= 7) { if (on("daily") && L.daily !== d) o.push("daily"); if (on("weekly") && since(L.weekly || p.on, d) >= 7) o.push("weekly"); } return [o, d]; }
  async function run(budget = 20000) {
    const t0 = Date.now(), r = { adopted: await adopt(), sent: 0, items: 0, asked: 0, none: 0, wait: 0 };
    for (const k of await store.list("alr/")) if (days(k.split("/")[2]) > 1) await store.del(k);
    for (const w of await all("alp/")) { if (w.asked ? days(w.asked) > 14 : days(w.on) > 180) { await store.del("alp/" + w.id); continue; } if (ready && !w.asked && Date.now() - t0 < budget && await quota(0) > 0 && await askConfirm(w)) r.asked++; }
    if (!ready) return { ...r, off: true };
    const todo = (await all("al/")).map(p => [p, ...dueOf(p)]).filter(x => x[1].length).sort((a, b) => (a[0].last.at || "").localeCompare(b[0].last.at || "")); if (!todo.length) return r;
    const act = todo.flatMap(([p, f]) => p.alerts.filter(a => !a.off && f.includes(a.freq))), P = await pool(uniq(act.map(a => a.place.country)), act.some(a => a.cats.some(c => c === "business" || c === "health")));
    for (const [p, due, day] of todo) {
      if (Date.now() - t0 > budget) { r.wait++; continue; } const got = new Map(), used = new Set(), say = new Set();
      for (const a of p.alerts) if (!a.off && due.includes(a.freq)) for (const [s, x] of await hits(a, P)) { const k = hid(x.id), old = p.seen[k]; if (old !== undefined && old === x.sig || got.has(k) || (old === undefined && x.first && x.first < a.on)) continue; const l = Object.values(x.t)[0], dup = norm(l.title) + "|" + norm(x.city) + "|" + (x.deadline || x.date || ""); if (say.has(dup)) { p.seen[k] = x.sig; continue; } say.add(dup); used.add(a.id); got.set(k, [s, x, old !== undefined]); }
      const done = () => { for (const f of due) if (f !== "immediate") p.last[f] = day; };
      if (!got.size) { r.none++; if (due.some(f => f !== "immediate")) { done(); await store.set("al/" + p.id, p); } continue; }
      const list = order([...got.values()]), top = list.slice(0, 15).map(([s, x, up]) => ({ ...view(s, x, p.lang), up })), stop = `${site}/api/unsub?i=${p.id}&k=${p.stop}`;
      const m = alertMail(p.lang, { items: top, total: list.length, alerts: p.alerts.filter(a => used.has(a.id)), many: p.alerts.length > 1, manage: lead(`k/${p.id}/${p.tok}`, p.lang), stop });
      const res = await deliver(p, { ...m, stop, idem: sha([p.id, day, ...got.keys()].join()).slice(0, 40) }); if (res.full) { r.wait++; continue; }
      if (!res.ok) { p.fails = (p.fails || 0) + 1; if (p.fails >= 5) for (const a of p.alerts) a.off = true; await store.set("al/" + p.id, p); continue; }
      // written again from storage: a change made on the page meanwhile is kept, and an unsubscribe stays an unsubscribe
      const now = await store.get("al/" + p.id); if (now) { now.seen = { ...now.seen, ...Object.fromEntries([...got].map(([k, [, x]]) => [k, x.sig])) }; trim(now); now.last = { ...(now.last || {}), at: clock().toISOString() }; for (const f of due) if (f === "immediate") { now.last.immN = now.last.imm === day ? (now.last.immN || 0) + 1 : 1; now.last.imm = day; } else now.last[f] = day; delete now.fails; await store.set("al/" + p.id, now); } r.sent++; r.items += got.size; }
    await saveTowns(); return r; }
  // One message, several ways out. Browser and app notifications are added here: a function per channel, and its name in profile.ch.
  const CHANNELS = { email: (p, m) => post({ to: p.email, ...m }, RESERVE), ...(env.CHANNELS || {}) };
  async function deliver(p, m) { let out = { ok: false }; for (const c of p.ch || ["email"]) if (CHANNELS[c]) { const r = await CHANNELS[c](p, m); if (r.ok || !out.ok) out = r; } return out; }
  async function stats() { const p = await all("al/"), w = await store.list("alp/"), u = await meter.read("mail"); return { people: p.length, alerts: p.reduce((n, x) => n + x.alerts.length, 0), waiting: w.length, old: (await store.list("sub/")).length, freq: Object.fromEntries(FREQS.map(f => [f, p.filter(x => x.alerts.some(a => a.freq === f)).length])), cats: Object.fromEntries(CATS.map(c => [c, p.filter(x => x.alerts.some(a => a.cats.includes(c))).length])), ready, miss: ["RESEND_API_KEY", "MAIL_FROM", "MAIL_POSTAL"].filter(k => !env[k]), day: [u.dn, CAP.day], month: [u.n, CAP.month], err: u.err || "" }; }
  return { create, confirm, get, save, drop, link, preview, unsub, run, stats, pool, hits, readAlert, adopt };
}
