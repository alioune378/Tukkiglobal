// My African Network server logic, independent of Netlify so it can be tested with an in-memory store.
// Rule: nothing a visitor sends is public until the founder approves it at the Desk.
// Storage keys: rec/<id> full record (private) · pub/<id> public copy · queue/<id> waiting for review ·
// reply/<ask>/<id> approved replies · sub/<id> alert and weekly subscriptions · img/<id> pictures · ev/<listing>/<day>/<type>/<x> one contact or view
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";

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
  else if (kind === "event") { base(); const day = str(d, "date", 10); need(isDay(day) && day >= today, "date"); Object.assign(x, { kind: "event", type: pick(d, "type", EV_TYPES), date: day, time: str(d, "time", 5), venue: str(d, "venue", 160), org: str(d, "org", 120), price: str(d, "price", 80), link: https(d, "link") }); need(x.venue, "venue"); need(x.org, "org"); }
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

export function makeCore({ store, env = {}, clock = () => new Date(), known = {}, notify = async () => {}, findBiz = async () => null }) {
  const today = () => clock().toISOString().slice(0, 10);
  const all = async prefix => (await Promise.all((await store.list(prefix)).map(k => store.get(k)))).filter(Boolean);
  const rec = async (id, key) => { need(/^[a-z0-9-]{3,90}$/.test(id || "") && typeof key === "string" && key.length < 80, "notFound"); const r = await store.get("rec/" + id); if (!r || !same(sha(key), r.key)) throw new Bad("notFound", 404); return r; };
  const enqueue = r => store.set("queue/" + r.id, { on: clock().toISOString() });

  async function submit(b) {
    const kind = str(b, "kind", 20), d = b.fields || {}, lang = /^[a-z]{2}$/.test(d.lang || "") ? d.lang : "en";
    if (d["bot-field"]) return { ok: true };
    const key = rnd(18), r = { kind, lang, key: sha(key), created: clock().toISOString(), status: "pending", priv: {} };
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
    await store.set("rec/" + r.id, r); await enqueue(r);
    return { ok: true, id: r.id, key };
  }

  async function stats(id) {
    const from = new Date(clock() - 30 * 864e5).toISOString().slice(0, 10), o = { days30: {}, total: {} };
    for (const k of await store.list(`ev/${id}/`)) { const [, , day, t] = k.split("/"); o.total[t] = (o.total[t] || 0) + 1; if (day >= from) o.days30[t] = (o.days30[t] || 0) + 1; }
    return o;
  }
  async function mine(b) {
    const r = await rec(b.id, b.key), page = r.kind === "claim" ? r.target : r.id;
    const out = { id: r.id, kind: r.kind, status: r.status, title: r.title, target: r.target, page, pub: r.pub, draft: r.draft, note: r.note, lang: r.lang, created: r.created };
    if (r.status === "live" || r.pub) out.stats = await stats(page);
    if (r.kind === "request") out.replies = (await all(`reply/${r.id}/`)).map(({ name, msg, on, email, biz }) => ({ name, msg, on, email, biz }));
    return out;
  }
  async function edit(b) {
    const r = await rec(b.id, b.key); need([...POSTS, "claim"].includes(r.kind), "kind");
    const now = r.draft || r.pub || {}, next = publicFields(r.kind, b.fields || {}, r.lang, today());
    if (next.desc && now.desc) next.desc = { ...next.desc };
    for (const k of ["logo", "photos", "id"]) if (now[k]) next[k] = now[k];
    r.draft = next; r.title = next.name || r.title; if (r.status !== "live") r.status = "pending"; delete r.note;
    await store.set("rec/" + r.id, r); await enqueue(r); return { ok: true };
  }
  const forgetImages = async (...lists) => { for (const i of new Set(lists.flat().filter(Boolean))) await store.del("img/" + i); };
  const imgs = p => p ? [p.logo, ...(p.photos || [])] : [];
  async function image(b) {
    const r = await rec(b.id, b.key); need(["business", "claim", "organization"].includes(r.kind), "kind");
    r.draft = r.draft || { ...(r.pub || {}) };
    if (b.remove) { if (r.draft.logo === b.remove) delete r.draft.logo; r.draft.photos = (r.draft.photos || []).filter(i => i !== b.remove); if (!imgs(r.pub).includes(b.remove)) await store.del("img/" + b.remove); }
    else {
      need(b.rights === true, "rights"); const buf = Buffer.from(String(b.data || ""), "base64"); need(buf.length > 100 && buf.length < 900000, "size");
      const type = buf[0] === 0xff && buf[1] === 0xd8 ? "image/jpeg" : buf.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) ? "image/png" : null; need(type, "type");
      const i = randomBytes(12).toString("hex");
      if (b.slot === "logo") { const old = r.draft.logo; r.draft.logo = i; if (old && !imgs(r.pub).includes(old)) await store.del("img/" + old); }
      else { need((r.draft.photos || []).length < 6, "tooMany"); r.draft.photos = [...(r.draft.photos || []), i]; }
      await store.setBin("img/" + i, buf, type);
    }
    if (r.status !== "live") r.status = "pending";
    await store.set("rec/" + r.id, trim(r)); await enqueue(r); return { ok: true, draft: r.draft };
  }
  async function erase(r) {
    await Promise.all([store.del("rec/" + r.id), store.del("queue/" + r.id), store.del("pub/" + (r.kind === "claim" ? "claim/" : "") + r.id), r.kind === "reply" ? store.del(`reply/${r.target}/${r.id}`) : null]);
    if (r.kind === "request") for (const k of await store.list(`reply/${r.id}/`)) await store.del(k);
    await forgetImages(imgs(r.pub), imgs(r.draft));
  }
  async function remove(b) { await erase(await rec(b.id, b.key)); return { ok: true }; }

  // What the public site shows: approved items only, no private field.
  async function live() {
    const t = today(), items = (await all("pub/")).filter(x => !(x.expires && x.expires < t) && !(x.date && x.date < t));
    const replies = await Promise.all(items.filter(x => x.kind === "ask").map(async x => [x.id, (await all(`reply/${x.id}/`)).sort((a, b) => a.on < b.on ? -1 : 1).map(({ name, msg, on, biz }) => ({ name, msg, on, biz }))]));
    const m = Object.fromEntries(replies);
    return { items: items.map(x => x.kind === "ask" ? { ...x, replies: m[x.id] } : x) };
  }
  async function hit(b) { need(HITS.includes(b.t) && /^[a-z0-9-]{3,90}$/.test(b.id || ""), "hit"); if (known[b.id] || await store.get("pub/" + b.id) || await findBiz(b.id)) await store.set(`ev/${b.id}/${today()}/${b.t}/${rnd(6)}`, 1); return { ok: true }; }

  // The founder's Desk. Closed until MAN_ADMIN_KEY (12+ characters) is set in Netlify.
  function guard(given) { const k = env.MAN_ADMIN_KEY || ""; if (k.length < 12) throw new Bad("deskNotSet", 503); if (!given || !same(given, k)) throw new Bad("deskKey", 401); }
  async function desk(given, b) {
    guard(given);
    if (b.action === "list") {
      const q = await store.list("queue/"), waiting = (await Promise.all(q.map(k => store.get("rec/" + k.slice(6))))).filter(Boolean).map(({ key, ...r }) => r).sort((a, b2) => a.created < b2.created ? -1 : 1);
      const subs = await all("sub/"), pubs = await all("pub/");
      return { waiting, live: pubs.map(x => ({ id: x.claim || x.id, page: x.id, name: x.name || (known[x.id] || [])[0], kind: x.kind, city: x.city, on: x.screened_on })).concat((await all("reply/")).map(x => ({ id: x.id, name: x.name + ": " + x.msg.slice(0, 60), kind: "reply", on: x.on }))), subs: { alert: subs.filter(s => s.kind === "alert").length, digest: subs.filter(s => s.kind === "digest").length }, email: !!(env.RESEND_API_KEY && env.MAIL_FROM) };
    }
    need(/^[a-z0-9-]{3,90}$/.test(b.id || ""), "notFound"); const r = await store.get("rec/" + b.id); if (!r) throw new Bad("notFound", 404);
    if (b.action === "approve") {
      const t = today();
      if (r.kind === "correction") { await erase(r); return { ok: true }; }
      if (r.kind === "reply") { await store.set(`reply/${r.target}/${r.id}`, trim({ ...r.draft, id: r.id, on: t, email: r.priv.owner_email })); r.pub = r.draft; delete r.draft; }
      else {
        const old = imgs(r.pub); r.pub = { ...(r.draft || r.pub) }; delete r.draft;
        const p = { ...r.pub, screened_on: t, consent_on: r.created.slice(0, 10) };
        if (r.kind === "claim") await store.set("pub/claim/" + r.id, { ...p, kind: "claimed", id: r.target, claim: r.id }); else await store.set("pub/" + r.id, { ...p, id: r.id });
        await forgetImages(old.filter(i => i && !imgs(r.pub).includes(i)));
      }
      r.status = "live"; delete r.note; await store.set("rec/" + r.id, r); await store.del("queue/" + r.id); await notify("approved", r); return { ok: true };
    }
    if (b.action === "reject") { r.note = str(b, "note", 500); if (!r.pub) r.status = "rejected"; await store.set("rec/" + r.id, trim(r)); await store.del("queue/" + r.id); return { ok: true }; }
    if (b.action === "remove") { await erase(r); return { ok: true }; }
    throw new Bad("action");
  }
  async function subscription(id, token, act) { need(/^(alert|digest)-[a-z0-9]{3,20}$/.test(id || ""), "notFound"); const s = await store.get("sub/" + id); if (!s || !token || !same(token, s.token)) throw new Bad("notFound", 404); if (act === "stop") await store.del("sub/" + id); else if (act === "confirm") { s.confirmed = true; await store.set("sub/" + id, s); } return s; }
  return { guard, submit, mine, edit, image, remove, live, hit, desk, stats, subscription, all, today };
}
