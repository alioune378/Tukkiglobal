// My African Network server logic, independent of Netlify so it can be tested with an in-memory store.
// Rule: nothing a visitor sends is public until the founder approves it at the Desk.
// Storage keys: rec/<id> full record (private) · pub/<id> public copy · queue/<id> waiting for review ·
// reply/<ask>/<id> approved replies · sub/<id> alert and weekly subscriptions · img/<id> pictures · ev/<listing>/<day>/<type>/<x> one contact or view
import { makeRsvp, wish } from "./rsvp.mjs"; import { HOW, bare } from "./safety.mjs"; import { tight, near } from "./screen.mjs"; import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

const BIZ_CATS = ["grocery","restaurant","beauty","fashion","pro","construction","travel","training","tech","other"], REGULATED = ["construction","pro"];
const ORG_TYPES = ["student","professional","cultural","worship","charity","support","education"], EV_TYPES = ["cultural","networking","religious","education","family","fundraiser"];
const OPPS = ["contract","space","partnership","supplier","scholarship","mentorship","training"], ASKS = ["recommend","connect","service","mentor","business","other"];
const JOB_TYPES = ["fulltime","parttime","temporary","contract"], INDS = ["food","retail","beauty","care","logistics","trades","office","tech","education","clean","other"], EXPS = ["none","some","mid","senior"], PERS = ["hour","month","year"];
export const HITS = ["view","call","web","map","wa","email","share","qr"];
const JOB_BAD = /(\b(only|uniquement|seulement|exclusivement)\b.{0,25}\b(senegal|senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|musulmane|christian|chretien|chretienne|nationals?|citizens?|men|women|hommes|femmes)\b)|(\b(senegalese|senegalais|senegalaise|african|africain|africaine|muslim|musulman|christian|chretien|men|women|hommes|femmes)\b.{0,15}\b(only|uniquement|seulement)\b)|\b(nationality|nationalite)\b|\b(application fee|registration fee|training fee|pay to apply|deposit|frais (d.inscription|de dossier|de formation|de candidature)|caution|payer pour postuler|visa|loan|pret)\b/;
const BAD = /\b(visas?|immigration guarantee|garanti|loans?|prets?|invest(ment)? return|rendement|money transfer|transfert d.argent|donations?|cagnotte|crypto|forex)\b/;

export const norm = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const slug = s => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const sha = s => createHash("sha256").update(String(s)).digest("hex");
const same = (a, b) => { const x = Buffer.from(sha(a)), y = Buffer.from(sha(b)); return timingSafeEqual(x, y); };
const rnd = n => randomBytes(n).toString("base64url");
const isDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d));
class Bad extends Error { constructor(code, status = 422) { super(code); this.status = status; } }
const need = (ok, code) => { if (!ok) throw new Bad(code); };

const str = (d, k, max = 200) => String(d[k] ?? "").replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, "").trim().slice(0, max);
const pick = (d, k, list, req = true) => { const v = str(d, k, 40); need(list.includes(v) || (!req && !v), k); return v || undefined; };
const https = (d, k) => { const v = str(d, k, 300); if (!v) return; let u; try { u = new URL(v); } catch { throw new Bad(k); } need(u.protocol === "https:" && !u.username, k); return u.href; };
const phone = (d, k) => { const v = str(d, k, 40).replace(/[\s().-]/g, ""); if (!v) return; need(/^\+\d{8,15}$/.test(v), k); return v; };
const mail = (d, k) => { const v = str(d, k, 160); if (!v) return; need(/^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(v), k); return v; };
const list = v => v.split(/[,;\n]/).map(s => s.trim()).filter(Boolean).slice(0, 12);
const bizId = d => /^[a-z0-9-]{3,90}$/.test(d.biz || "") ? d.biz : undefined;
const trim = o => { for (const k in o) if (o[k] === undefined || o[k] === "" || (Array.isArray(o[k]) && !o[k].length)) delete o[k]; return o; };

const contacts = (d, link) => { const c = trim({ whatsapp: phone(d, "whatsapp"), phone: phone(d, "phone"), email: mail(d, "email_public"), website: https(d, "website"), instagram: https(d, "instagram"), facebook: https(d, "facebook"), link: link ? https(d, "link") : undefined }); return Object.keys(c).length ? c : undefined; };

// Form fields -> public fields only. Everything else stays in the private record.
export function publicFields(kind, d, lang, today) {
  const L = v => v ? { [lang]: v } : undefined, x = { name: str(d, "name", 120), desc: L(str(d, "desc", 2000)), country: str(d, "country", 2).toUpperCase(), city: str(d, "city", 80), area: str(d, "area", 120), langs: str(d, "langs", 200) };
  const base = () => { need(x.name, "name"); need(x.desc, "desc"); need(/^[A-Z]{2}$/.test(x.country), "country"); need(x.city, "city"); };
  const until = max => { const e = str(d, "expiry", 10); need(isDay(e) && e >= today, "expiry"); if (max) need(Date.parse(e) - Date.parse(today) <= max * 864e5, "expiry"); return e; };
  const addr = d.address_public === "yes" ? str(d, "address", 200) : undefined;
  if (kind === "business") { base(); Object.assign(x, { kind: "biz", cat: pick(d, "category", BIZ_CATS), services: L(list(str(d, "services", 500))), hours: L(str(d, "hours", 200)), licence: str(d, "licence", 80), address: addr, contact: contacts(d) }); need(x.contact, "contact"); need(!REGULATED.includes(x.cat) || x.licence, "licence"); }
  else if (kind === "claim") { delete x.name; delete x.country; delete x.city; delete x.area; Object.assign(x, { services: L(list(str(d, "services", 500))), hours: L(str(d, "hours", 200)), address: str(d, "address", 200), contact: contacts(d) }); }
  else if (kind === "organization") { base(); Object.assign(x, { kind: "org", type: pick(d, "type", ORG_TYPES), services: L(list(str(d, "activities", 500))), address: addr, contact: contacts(d) }); need(x.contact, "contact"); }
  else if (kind === "event") { base(); const day = str(d, "date", 10); need(isDay(day) && day >= today, "date"); Object.assign(x, { kind: "event", type: pick(d, "type", EV_TYPES), date: day, time: str(d, "time", 5), venue: str(d, "venue", 160), org: str(d, "org", 120), price: str(d, "price", 80), link: https(d, "link"), ...wish(d, x) }); need(x.venue, "venue"); need(x.org, "org"); }
  else if (kind === "job") { base(); Object.assign(x, { kind: "job", employer: str(d, "employer", 120), jobtype: pick(d, "jobtype", JOB_TYPES), industry: pick(d, "industry", INDS), experience: pick(d, "experience", EXPS), pay: str(d, "pay", 80), schedule: str(d, "schedule", 160), langs_req: str(d, "langs_req", 120), langs_plus: str(d, "langs_plus", 120), expires: until(60), biz: bizId(d), contact: contacts(d, true) });
    need(x.employer, "employer"); need(x.pay, "pay"); need(x.contact, "contact"); const m = parseFloat(d.pay_min); if (m > 0 && PERS.includes(d.pay_per)) Object.assign(x, { pay_min: m, pay_per: d.pay_per });
    need(!JOB_BAD.test(norm([x.name, d.desc, x.langs_req, x.langs_plus, x.pay, x.schedule].join(" "))), "jobBlocked"); }
  else if (kind === "opportunity") { base(); Object.assign(x, { kind: "opp", type: pick(d, "type", OPPS), elig: str(d, "elig", 300), comp: str(d, "comp", 200), apply: str(d, "apply", 300), expires: until() }); need(x.apply, "apply"); }
  else if (kind === "request") { base(); Object.assign(x, { kind: "ask", type: pick(d, "type", ASKS), first: str(d, "first", 40).split(" ")[0] }); need(x.first, "first"); delete x.area; delete x.langs; }
  else if (kind === "offer") { base(); Object.assign(x, { kind: "offer", org: str(d, "org", 120), code: str(d, "code", 40), expires: until(120), link: https(d, "link"), biz: bizId(d), contact: contacts(d) }); need(x.org, "org"); }
  else if (kind === "notice") { base(); Object.assign(x, { kind: "notice", org: str(d, "org", 120), expires: until(90), link: https(d, "link") }); need(x.org, "org"); }
  else throw new Bad("kind");
  if (["opportunity", "request", "offer", "notice"].includes(kind)) need(!BAD.test(norm(x.name + " " + Object.values(x.desc)[0])), "r_blocked");
  return trim(x);
}
const PRIV = ["owner_name","owner_role","owner_email","owner_phone","neq","registration","bizreg","heard","proof","details","logo","consent_version","profile","request"];
const POSTS = ["business","organization","event","job","opportunity","request","offer","notice"];

export function makeCore({ store, env = {}, clock = () => new Date(), known = {}, notify = async () => {}, findBiz = async () => null, alertStats = null, safe = null, listed = null, namesOf = null }) {
  const today = () => clock().toISOString().slice(0, 10), rsvp = makeRsvp({ store, clock, safe, site: env.SITE || "" });
  const all = async prefix => (await Promise.all((await store.list(prefix)).map(k => store.get(k)))).filter(Boolean);
  const rec = async (id, key) => { need(/^[a-z0-9-]{3,90}$/.test(id || "") && typeof key === "string" && key.length < 80, "notFound"); const r = await store.get("rec/" + id); if (!r || !same(sha(key), r.key)) throw new Bad("notFound", 404); return r; };
  const enqueue = r => store.set("queue/" + r.id, { on: clock().toISOString() });

  // Waiting for the sender to open the link in his email, or straight to the Desk when emails are off.
  async function arrive(r) { r.status = r.safe && r.safe.level === "hold" ? "held" : "pending"; await store.set("rec/" + r.id, r); if (safe && await safe.direct(r)) { await publish(r, "trusted"); return; } await enqueue(r); }
  const verifyLink = (r, t) => safe.say(r, "v", "", [safe.T(r.lang).vA, `${env.SITE || ""}/${r.lang}/#ok/${r.id}/${t}`]);
  async function receive(r, x) { if (safe) { r.safe = await safe.check(r, x); if (safe.ready && r.priv.owner_email && r.kind !== "correction") { const t = rnd(18); r.status = "unverified"; r.vt = sha(t); await store.set("rec/" + r.id, r); if (!await safe.count("v", await safe.person(r.priv.owner_email), safe.LIMIT.mail) || !await verifyLink(r, t)) { delete r.vt; r.late = 1; await store.set("rec/" + r.id, r); } return true; } } await arrive(r); return false; }
  async function verify(b) { need(/^[a-z0-9-]{3,90}$/.test(b.id || "") && typeof b.t === "string" && b.t.length < 60, "notFound"); const r = await store.get("rec/" + b.id); if (!r || !r.vt || !same(sha(b.t), r.vt)) throw new Bad("notFound", 404); if (r.status === "unverified") { r.mail = today(); await safe.note(r, "verified"); await arrive(r); } return { ok: true, title: r.title }; }
  // Something about the page itself changed: what a hijacker or a patient scammer would touch first.
  const sameTown = d => (listed || []).some(x => x[3] === d.country && norm(x[2]) === norm(d.city) && norm(x[1]) === norm(d.name));

  // Posts in the name of a business or an association already on the site, by someone who does not run it.
  async function poses(r) { const d = r.draft || {}, nm = r.kind === "business" || r.kind === "organization" ? d.name : r.kind === "job" ? d.employer : d.org, q = tight(nm || ""); if (!safe || q.length < 6) return []; const digits = s => String(s || "").replace(/\D/g, "").slice(-9), c = d.contact || {}, mine = [c.phone, c.whatsapp].map(digits).filter(Boolean), me = await safe.person(r.priv.owner_email);
    const pubs = await all("pub/"), l = [...(listed || []).filter(x => x[3] === d.country).map(x => ({ id: x[0], n: x[1], p: x[4], city: x[2] })), ...pubs.filter(x => ["biz", "org"].includes(x.kind) && x.country === d.country).map(x => ({ id: x.id, n: x.name, p: (x.contact || {}).phone, city: x.city })), ...(namesOf ? (await namesOf(d.country).catch(() => [])).map(x => ({ id: x.id, n: x.name, p: x.phone, city: x.city })) : [])];
    const hit = l.filter(x => { const t = tight(x.n || ""); return t === q || q.length > 9 && near(t, q, 1); }); if (!hit.length) return []; const own = async id => { for (const r2 of [...pubs.filter(x => x.kind === "claimed" && x.id === id).map(x => x.claim), id]) { const y = await store.get("rec/" + r2); if (y && y.priv && await safe.person(y.priv.owner_email) === me) return true; } return false; }; for (const h of hit) if (await own(h.id)) return [];
    const phoneOk = hit.some(h => h.p && mine.includes(digits(h.p))); if (phoneOk) return []; const o = [[r.kind === "business" || r.kind === "organization" ? "likeKnown" : "usesName", 22]]; if (mine.length && hit.some(h => h.p)) o.push(["notTheirPhone", 20]); return o; }

  async function submit(b, cx = {}) {
    const kind = str(b, "kind", 20), d = b.fields || {}, lang = /^[a-z]{2}$/.test(d.lang || "") ? d.lang : "en";
    if (d["bot-field"]) return { ok: true }; const who = safe ? await safe.gate(kind, d, cx.ip) : "";
    const key = rnd(18), r = { kind, lang, key: sha(key), created: clock().toISOString(), status: "pending", priv: {}, ...(/^[a-z0-9]{3,16}$/.test(b.via || "") ? { via: b.via } : {}) };
    if (kind === "alert" || kind === "digest") {
      need(d.consent === "yes", "consent"); const email = mail(d, "owner_email"); need(email, "owner_email");
      if (kind === "digest") need(/^[A-Z]{2}$/.test(d.country || "") && str(d, "city"), "city");
      const id = kind + "-" + rnd(9).toLowerCase().replace(/[^a-z0-9]/g, "x");
      const f = {}; for (const k of ["keyword","country","city","industry","jobtype","experience","langs","pay_min","pay_per"]) if (str(d, k, 80)) f[k] = str(d, k, 80);
      await store.set("sub/" + id, { id, kind, lang, email, f, token: rnd(18), on: r.created, confirmed: false, consent: str(d, "consent_version", 60) });
      return { ok: true };
    }
    for (const k of PRIV) if (str(d, k, 1500)) r.priv[k] = str(d, k, 1500);
    if (kind !== "correction") need(d.consent === "yes", "consent");
    r.priv.owner_email = mail(d, "owner_email"); need(r.priv.owner_email, "owner_email");
    if (POSTS.includes(kind)) { r.draft = publicFields(kind, d, lang, today()); r.id = (slug(r.draft.name).slice(0, 40) + "-" + slug(r.draft.city).slice(0, 20)).replace(/^-+|-+$/g, "") + "-" + randomBytes(3).toString("hex"); r.title = r.draft.name; }
    else if (kind === "claim") { const found = known[d.listing_id] ? null : await findBiz(d.listing_id); need(known[d.listing_id] || found || await store.get("pub/" + d.listing_id), "listing_id"); r.target = d.listing_id; r.draft = publicFields("claim", d, lang, today()); r.id = "claim-" + randomBytes(6).toString("hex"); r.title = (known[r.target] || [])[0] || (found && found.name) || r.target; }
    else if (kind === "reply") { const a = await store.get("pub/" + str(d, "ask_id", 90)); need(a && a.kind === "ask", "ask_id"); r.target = a.id; r.id = "reply-" + randomBytes(6).toString("hex"); r.title = a.name; r.draft = { name: str(d, "owner_name", 80), msg: str(d, "desc", 1500), biz: known[d.biz] ? d.biz : undefined }; need(r.draft.name, "owner_name"); need(r.draft.msg, "desc"); need(!BAD.test(norm(r.draft.msg)), "r_blocked"); }
    else if (kind === "correction") { r.id = "fix-" + randomBytes(6).toString("hex"); r.title = str(d, "profile", 200); need(r.title && r.priv.details, "details"); }
    else throw new Bad("kind");
    if (who) { r.who = who; r.whoOn = today(); } const x = { t: b.ticket }; if (safe && ["business", "organization", "job", "offer", "notice", "event"].includes(kind)) x.more = await poses(r); if (safe && kind === "business") x.exists = sameTown(r.draft); if (safe && kind === "claim") { x.file = await fileOf(r.target); x.taken = (await ownersOf(r.target)).length > 0; }
    const wait = await receive(r, x); return { ok: true, id: r.id, key, ...(wait ? { verify: true } : {}) };
  }

  // What the site already knew about a business before anyone claimed it: the number to call is that one, never the one in the request.
  async function fileOf(id) { const k = (listed || []).find(x => x[0] === id), y = k ? { phone: k[4], website: k[6] } : await findBiz(id) || await store.get("pub/" + id); return y ? { phone: y.phone || (y.contact || {}).phone, website: y.website || (y.contact || {}).website } : null; }
  const ownersOf = async id => (await all("pub/claim/")).filter(x => x.id === id);
  async function appeal(b) { const r = await rec(b.id, b.key); need(["rejected", "removed"].includes(r.status) || r.status === "live" && r.note, "kind"); need(!r.appeal || r.appeal.no && r.appeal.on < r.done, "tooMany"); const msg = str(b, "msg", 1000); need(msg.length > 9, "msg"); r.appeal = { msg, on: clock().toISOString() }; await store.set("rec/" + r.id, r); await enqueue(r); return { ok: true }; }

  async function stats(id) {
    const from = new Date(clock() - 30 * 864e5).toISOString().slice(0, 10), o = { days30: {}, total: {} };
    for (const k of await store.list(`ev/${id}/`)) { const [, , day, t] = k.split("/"); o.total[t] = (o.total[t] || 0) + 1; if (day >= from) o.days30[t] = (o.days30[t] || 0) + 1; }
    return o;
  }
  async function mine(b) {
    const r = await rec(b.id, b.key), page = r.kind === "claim" ? r.target : r.id;
    const out = { id: r.id, kind: r.kind, status: r.status, title: r.title, target: r.target, page, pub: r.pub, draft: r.draft, note: r.note, mail: !!r.mail, appeal: r.appeal, can: ["rejected", "removed"].includes(r.status) && (!r.appeal || !!r.appeal.no && r.appeal.on < r.done), pics: await looks(r), lang: r.lang, created: r.created };
    if (r.status === "live" || r.pub) out.stats = await stats(page);
    if (r.kind === "event" && r.pub && r.pub.rsvp && r.status === "live") { out.going = await rsvp.list(r.id); out.shut = !!r.pub.shut; }
    if (r.kind === "request") out.replies = (await all(`reply/${r.id}/`)).map(({ name, msg, on, email, biz }) => ({ name, msg, on, email, biz }));
    return out;
  }
  async function edit(b) {
    const r = await rec(b.id, b.key); need([...POSTS, "claim"].includes(r.kind), "kind");
    const now = r.draft || r.pub || {}, next = publicFields(r.kind, b.fields || {}, r.lang, today());
    if (next.desc && now.desc) next.desc = { ...next.desc };
    for (const k of ["logo", "photos", "id", "shut"]) if (now[k]) next[k] = now[k];
    need(r.status !== "removed", "removed"); r.draft = next; r.title = next.name || r.title; delete r.note; if (safe) { need(await safe.count("e", r.id, 20), "tooMany"); r.safe = await safe.check(r, { edit: true, file: r.kind === "claim" ? await fileOf(r.target) : null }); }
    if (r.status !== "live" && r.status !== "unverified") r.status = r.safe && r.safe.level === "hold" ? "held" : "pending"; await store.set("rec/" + r.id, r); if (r.status !== "unverified") await enqueue(r); return { ok: true };
  }
  const forgetImages = async (...lists) => { for (const i of new Set(lists.flat().filter(Boolean))) await Promise.all([store.del("img/" + i), store.del("pic/" + i)]); };
  // A picture nobody approved opens only with its own key, given to its sender and to the Desk.
  const looks = async r => Object.fromEntries((await Promise.all([...new Set([...imgs(r.draft), ...imgs(r.pub)])].map(async i => [i, ((await store.get("pic/" + i)) || {}).k]))).filter(x => x[1])), seen = async p => { for (const i of imgs(p)) { const q = await store.get("pic/" + i); if (q && q.k) await store.set("pic/" + i, { on: today(), h: q.h }); } };
  async function mayShow(i, k) { const q = await store.get("pic/" + i); return !q || !q.k || (typeof k === "string" && k.length < 60 && same(k, q.k)); }
  const imgs = p => p ? [p.logo, ...(p.photos || [])] : [];
  async function image(b) {
    const r = await rec(b.id, b.key); need(["business", "claim", "organization"].includes(r.kind), "kind"); need(r.status !== "removed", "removed"); if (safe && !b.remove) await safe.open4("pictures");
    r.draft = r.draft || { ...(r.pub || {}) };
    if (b.remove) { if (r.draft.logo === b.remove) delete r.draft.logo; r.draft.photos = (r.draft.photos || []).filter(i => i !== b.remove); if (!imgs(r.pub).includes(b.remove)) await store.del("img/" + b.remove); }
    else {
      need(b.rights === true, "rights"); const buf = Buffer.from(String(b.data || ""), "base64"); need(buf.length > 100 && buf.length < 900000, "size");
      const pic = bare(buf); need(pic && pic.w <= 6000 && pic.h <= 6000, "type"); need(!safe || await safe.count("i", r.id, 30), "tooMany");
      const i = randomBytes(12).toString("hex"), h = sha(pic.data.toString("latin1")), was = safe ? await safe.picture(r, h) : ""; need(was !== "bad", "type"); if (was === "other" && r.safe && !r.safe.flags.includes("samePicture")) { r.safe.flags.push("samePicture"); r.safe.score += 25; if (r.safe.level === "ok") r.safe.level = "look"; }
      if (b.slot === "logo") { const old = r.draft.logo; r.draft.logo = i; if (old && !imgs(r.pub).includes(old)) await store.del("img/" + old); }
      else { need((r.draft.photos || []).length < 6, "tooMany"); r.draft.photos = [...(r.draft.photos || []), i]; }
      await store.setBin("img/" + i, pic.data, pic.type); await store.set("pic/" + i, { k: rnd(15), on: today(), h });
    }
    if (["rejected"].includes(r.status)) r.status = "pending";
    await store.set("rec/" + r.id, trim(r)); if (r.status !== "unverified") await enqueue(r); return { ok: true, draft: r.draft, pics: await looks(r) };
  }
  async function erase(r) {
    await Promise.all([store.del("rec/" + r.id), store.del("queue/" + r.id), store.del("pub/" + (r.kind === "claim" ? "claim/" : "") + r.id), r.kind === "reply" ? store.del(`reply/${r.target}/${r.id}`) : null]);
    if (r.kind === "request") for (const k of await store.list(`reply/${r.id}/`)) await store.del(k);
    await forgetImages(imgs(r.pub), imgs(r.draft)); if (r.kind === "event") await rsvp.drop(r.id, r.title, (r.pub || {}).date || "");
  }
  // The organiser closes or reopens the replies, or takes one name off his list. Needs his private link and a page that is online.
  async function guests(b) { const r = await rec(b.id, b.key); need(r.kind === "event" && r.status === "live" && r.pub && r.pub.rsvp, "kind"); if (b.do === "out") await rsvp.out(r.id, b.g); else { need(["shut", "open"].includes(b.do), "action"); const p = await store.get("pub/" + r.id); need(p, "notFound"); for (const x of [p, r.pub, r.draft].filter(Boolean)) if (b.do === "shut") x.shut = 1; else delete x.shut; await store.set("pub/" + r.id, p); await store.set("rec/" + r.id, r); } return { ok: true, going: await rsvp.list(r.id), shut: !!r.pub.shut }; }
  async function remove(b) { await erase(await rec(b.id, b.key)); return { ok: true }; }

  // What the public site shows: approved items only, no private field.
  async function live() {
    const t = today(), off = safe ? await safe.hidden() : ((await store.get("sfcfg")) || {}).off || [], items = (await all("pub/")).filter(x => !(x.expires && x.expires < t) && !(x.date && x.date < (x.kind === "event" ? new Date(+clock() - 6 * 36e5).toISOString().slice(0, 10) : t)) && !off.includes(x.id)).map(({ how, ver, ...x }) => ver && ver.until >= t ? { ...x, ver: ver.on } : x);
    const replies = await Promise.all(items.filter(x => x.kind === "ask").map(async x => [x.id, (await all(`reply/${x.id}/`)).sort((a, b) => a.on < b.on ? -1 : 1).map(({ name, msg, on, biz }) => ({ name, msg, on, biz }))]));
    const m = Object.fromEntries(replies);
    return { items: items.map(x => x.kind === "ask" ? { ...x, replies: m[x.id] } : x), ...(off.length ? { off } : {}) };
  }
  async function hit(b, cx = {}) { need(HITS.includes(b.t) && /^[a-z0-9-]{3,90}$/.test(b.id || ""), "hit"); if (known[b.id] || await store.get("pub/" + b.id) || await findBiz(b.id)) await store.set(`ev/${b.id}/${today()}/${b.t}/${safe && cx.ip ? (await safe.mark("hit", today(), cx.ip, cx.ua || "")).slice(0, 12) : rnd(6)}`, 1); return { ok: true }; }

  // The founder's Desk. Closed until MAN_ADMIN_KEY (12+ characters) is set in Netlify.
  function guard(given) { const k = env.MAN_ADMIN_KEY || ""; if (k.length < 12) throw new Bad("deskNotSet", 503); if (!given || !same(given, k)) throw new Bad("deskKey", 401); }
  const desk = async (given, b) => { guard(given); return act(b); };
  async function act(b) {
    if (b.action === "list") {
      const q = await store.list("queue/"), waiting = (await Promise.all(q.map(k => store.get("rec/" + k.slice(6))))).filter(Boolean); for (const r of waiting) { delete r.key; delete r.vt; delete r.who; r.pics = await looks(r); if (safe) r.by = await safe.about(r.priv.owner_email); if (r.kind === "claim") { r.file = await fileOf(r.target); r.owners = (await ownersOf(r.target)).filter(x => x.claim !== r.id).length; } } for (const r of waiting) if (safe) Object.assign(r, safe.lane(r, r.by)); const held = r => r.status === "held" || r.appeal && !r.appeal.no ? 0 : 1; waiting.sort((a, b2) => held(a) - held(b2) || (b2.risk || 0) - (a.risk || 0) || (a.created < b2.created ? -1 : 1));
      const subs = await all("sub/"), pubs = await all("pub/");
      return { waiting, live: (await Promise.all(pubs.map(async x => x.rsvp ? { ...x, nGo: (await rsvp.list(x.id)).length } : x))).map(x => ({ ...(x.rsvp ? { going: x.nGo } : {}), id: x.claim || x.id, page: x.id, name: x.name || (known[x.id] || [])[0], kind: x.kind, city: x.city, on: x.screened_on, ver: x.ver, how: x.how, biz: ["claimed", "biz"].includes(x.kind) })).concat((await all("reply/")).map(x => ({ id: x.id, name: x.name + ": " + x.msg.slice(0, 60), kind: "reply", on: x.on }))), subs: { alert: subs.filter(s => s.kind === "alert").length, digest: subs.filter(s => s.kind === "digest").length }, email: !!(env.RESEND_API_KEY && env.MAIL_FROM && env.MAIL_POSTAL), ...(alertStats ? { al: await alertStats() } : {}) };
    }
    // Several at once: only those the server itself finds quick, looked at again at this moment.
    if (b.action === "approvemany") { need(safe && Array.isArray(b.ids), "action"); const done = [], left = []; for (const id of b.ids.slice(0, 40)) { const r = /^[a-z0-9-]{3,90}$/.test(id) && await store.get("rec/" + id), on = r && await store.get("queue/" + id); if (on) r.pics = await looks(r); if (!on || safe.lane(r, await safe.about(r.priv.owner_email)).lane !== "quick") { left.push(id); continue; } delete r.pics; await publish(r, "desk"); done.push(id); } return { ok: true, done, left }; }
    need(/^[a-z0-9-]{3,90}$/.test(b.id || ""), "notFound"); const r = await store.get("rec/" + b.id); if (!r) throw new Bad("notFound", 404);
    if (b.action === "approve") {
      if (r.kind === "correction") { await erase(r); return { ok: true }; }
      // A second, deliberate yes: quarantined content, or an email address nobody proved.
      const open = safe && (r.status === "held" || r.safe && r.safe.level === "hold" || safe.ready && !r.mail && r.kind !== "claim" || safe.ready && !r.mail); need(!open || b.sure === true, "needSure");
      if (safe && (r.safe || {}).flags?.includes("regulated") && !r.reg) { need(b.reg === true || [].concat(b.how || []).includes("register"), "needReg"); r.reg = today(); }
      if (safe && r.kind === "claim" && !(r.how || []).length) { const how = (Array.isArray(b.how) ? b.how : []).filter(h => HOW.includes(h)); need(how.length, "needHow"); r.how = how; r.howOn = today(); }
      if (r.kind === "claim") { const o = (await ownersOf(r.target)).filter(x => x.claim !== r.id); need(!o.length || b.over === true, "needOver"); for (const x of o) { const y = await store.get("rec/" + x.claim); if (y) await takeDown(y, "replaced"); } }
      return publish(r, "desk"); }
    if (b.action === "remove") { need(r.kind !== "correction", "kind"); r.note = str(b, "note", 500) || undefined; await takeDown(r, "removed"); if (safe) { await safe.note(r, "off"); await safe.say(r, "o", r.note, back(r)); if (b.bad === true) { await safe.block(r); await safe.phones(r, true); } } return { ok: true }; }
    if (b.action === "purge") { await erase(r); return { ok: true }; }
    if (b.action === "restore") { need(["removed", "held", "rejected"].includes(r.status) && (r.pub || r.draft), "kind"); if (safe) await safe.phones(r, false); return publish(r, "desk"); }
    if (b.action === "appealno") { need(r.appeal, "kind"); r.appeal.no = today(); r.appeal.why = str(b, "note", 500); if (r.appeal.why) r.note = r.appeal.why; await store.set("rec/" + r.id, r); await store.del("queue/" + r.id); if (safe) await safe.say(r, "n", r.note); return { ok: true }; }
    // The badge: two separate checks, one year, never for money. It falls when the name or a contact changes.
    if (b.action === "verify") { const k = r.kind === "claim" ? "pub/claim/" + r.id : "pub/" + r.id, p = await store.get(k), how = [...new Set((Array.isArray(b.how) ? b.how : []).filter(h => HOW.includes(h)))]; need(p && ["business", "claim"].includes(r.kind), "kind"); need(how.length >= 2, "needTwo"); need(!(r.safe || {}).flags?.includes("regulated") || how.includes("register"), "needReg"); p.how = how; p.ver = { on: today(), until: new Date(+clock() + 365 * 864e5).toISOString().slice(0, 10) }; await store.set(k, p); return { ok: true, until: p.ver.until }; }
    if (b.action === "unverify") { const k = r.kind === "claim" ? "pub/claim/" + r.id : "pub/" + r.id, p = await store.get(k); need(p && p.ver, "kind"); delete p.ver; await store.set(k, p); return { ok: true }; }
    if (b.action === "reject") { r.note = str(b, "note", 500); r.done = clock().toISOString(); if (!r.pub) r.status = "rejected"; else delete r.draft; await store.set("rec/" + r.id, trim(r)); await store.del("queue/" + r.id); if (safe) { await safe.note(r, "no"); if (b.bad === true) { await safe.block(r); await safe.phones(r, true); } await safe.say(r, "n", r.note, back(r)); } return { ok: true }; }
    throw new Bad("action");
  }
  // The private link cannot be written again (only its mark is kept), so the message says where to find it.
  const back = () => null;
  // Off the site everywhere at once: lists, search, alerts and shared pages all read the public copy.
  async function takeDown(r, why) { await Promise.all([store.del("pub/" + (r.kind === "claim" ? "claim/" : "") + r.id), store.del("queue/" + r.id), r.kind === "reply" ? store.del(`reply/${r.target}/${r.id}`) : null]); for (const i of imgs(r.pub)) { const q = await store.get("pic/" + i) || {}; await store.set("pic/" + i, { k: rnd(15), on: today(), h: q.h }); } r.status = "removed"; r.why = why; r.done = clock().toISOString(); r.pub = r.pub || r.draft; await store.set("rec/" + r.id, trim(r)); if (r.kind === "event" && why !== "reports") await rsvp.drop(r.id, r.title, (r.pub || {}).date || ""); }
  // Reports from several people: hidden first, looked at next.
  async function hold(id) { const r = await store.get("rec/" + id); if (!r || !r.pub || r.status !== "live") return false; await takeDown(r, "reports"); r.status = "held"; r.draft = r.draft || r.pub; await store.set("rec/" + r.id, r); await enqueue(r); return true; }
  async function publish(r, by) { const t = today();
      if (r.kind === "reply") { await store.set(`reply/${r.target}/${r.id}`, trim({ ...r.draft, id: r.id, on: t, email: r.priv.owner_email })); r.pub = r.draft || r.pub; delete r.draft; }
      else {
        const was = r.pub, k = r.kind === "claim" ? "pub/claim/" + r.id : "pub/" + r.id, now = await store.get(k), old = imgs(r.pub); r.pub = { ...(r.draft || r.pub) }; delete r.draft; const firm = p => JSON.stringify([p.name, p.contact, p.address]), keep = now && now.ver && was && firm(was) === firm(r.pub) ? { ver: now.ver, how: now.how } : {};
        const p = { ...r.pub, ...keep, screened_on: t, consent_on: r.created.slice(0, 10) }; await seen(r.pub);
        if (r.kind === "claim") await store.set("pub/claim/" + r.id, { ...p, kind: "claimed", id: r.target, claim: r.id }); else await store.set("pub/" + r.id, { ...p, id: r.id });
        await forgetImages(old.filter(i => i && !imgs(r.pub).includes(i))); if (r.kind === "event" && now && was && ["date", "time", "venue"].some(f => was[f] !== r.pub[f])) await rsvp.moved(r.id, r.pub);
      }
      const first = r.status !== "live"; r.status = "live"; r.done = clock().toISOString(); if (by === "trusted") r.auto = 1; delete r.note; delete r.why; if (r.appeal) r.appeal.no = t; await store.set("rec/" + r.id, r); await store.del("queue/" + r.id); if (safe) { if (first && by !== "back") await safe.note(r, "ok"); if (by === "trusted") await safe.log("published without waiting (trusted)", r.id, r.title, "site"); } if (safe && by !== "back") await safe.say(r, "l", "", [safe.T(r.lang).lA, `${env.SITE || ""}/b/${r.kind === "claim" ? r.target : r.kind === "reply" ? r.target : r.id}`]); await notify("approved", r); return { ok: true };
  }
  // A suspended person: everything he published leaves with him. His private links still open, so he can ask for a second look.
  async function downAll(mark, note) { let n = 0; for (const r of await all("rec/")) if (r.priv && r.priv.owner_email && await safe.person(r.priv.owner_email) === mark && r.status !== "removed" && r.kind !== "correction") { if (note) r.note = str({ note }, "note", 500); r.by4 = r.status; await takeDown(r, "suspended"); await safe.phones(r, true); n++; } return n; }
  // The end of a suspension brings back what was public before it; what was waiting waits again.
  async function upAll(mark) { let n = 0; for (const r of await all("rec/")) if (r.why === "suspended" && r.priv && await safe.person(r.priv.owner_email) === mark) { await safe.phones(r, false); const live = r.by4 === "live"; delete r.by4; if (live) { await publish(r, "back"); n++; } else { delete r.why; delete r.note; r.draft = r.draft || r.pub; delete r.pub; r.status = "pending"; await store.set("rec/" + r.id, trim(r)); await enqueue(r); } } return n; }
  // What trusted people published alone in the last 30 days, so that it is still seen by a person.
  const autos = async () => (await all("rec/")).filter(r => r.auto && r.status === "live" && r.done > new Date(+clock() - 30 * 864e5).toISOString()).sort((a, b) => a.done < b.done ? 1 : -1).slice(0, 40).map(r => ({ id: r.id, page: r.kind === "reply" ? r.target : r.id, title: r.title, kind: r.kind, on: r.done.slice(0, 10) }));
  const badges = async () => (await all("pub/")).filter(p => p.how && ["claimed", "biz"].includes(p.kind) || p.kind === "claimed").map(p => ({ id: p.claim || p.id, page: p.id, name: p.name || (known[p.id] || [])[0], how: p.how, ver: p.ver })).sort((a, b) => ((a.ver || {}).until || "9").localeCompare((b.ver || {}).until || "9"));
  // Every hour: confirmation links that could not leave, and what is kept too long.
  async function tick() { let sent = 0, gone = 0; const guests = await rsvp.tick().catch(e => e.message); const d = n => new Date(+clock() - n * 864e5).toISOString().slice(0, 10); for (const k of await store.list("rec/")) { const r = await store.get(k); if (!r) continue; const on = (r.done || r.created || "").slice(0, 10);
      if (r.status === "unverified" && on < d(7) || ["rejected", "removed"].includes(r.status) && on < d(90) && !(r.appeal && !r.appeal.no)) { await erase(r); gone++; continue; }
      if (safe && safe.ready && r.late && r.status === "unverified" && sent < 20) { const t = rnd(18); r.vt = sha(t); if (await verifyLink(r, t)) { delete r.late; await store.set(k, r); sent++; } }
      if (r.who && (r.whoOn || "") < d(30)) { delete r.who; delete r.whoOn; await store.set(k, r); } } return { sent, gone, guests }; }
  return { rsvp, guests, stat4: alertStats, guard, verify, appeal, hold, tick, mayShow, act, badges, downAll, upAll, autos, submit, mine, edit, image, remove, live, hit, desk, stats, all, today };
}
