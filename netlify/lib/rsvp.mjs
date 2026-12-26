// "I'm coming": replies to an event, in the two pilot cities only, when the organiser asked for it.
// Store: rs/<event>/<reply> {n name, e email, k mark of the private link, on, l language}. Nothing else is asked and nothing else is kept.
// Who sees them: the organiser, through his private link. Not the public, not the Desk, not the moderators (they see a number).
// How long: until the event's day is over in Columbus and Montréal (the same clock). Erased at once when the event is cancelled or removed.
// Never in the safety copies (backup.mjs does not list rs/), so erased here is erased everywhere on our side.
import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
const PILOT = [["US", "columbus"], ["CA", "montreal"]], MAX = 500, sha = s => createHash("sha256").update(String(s)).digest("hex"), rnd = n => randomBytes(n).toString("base64url"), same = (a, b) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
const flat = s => String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(), fail = (c, s = 422) => Object.assign(new Error(c), { status: s }), ID = /^[a-z0-9-]{3,90}$/, RID = /^[a-f0-9]{16}$/;
export const inPilot = x => PILOT.some(([c, n]) => c === x.country && n === flat(x.city));
export const wish = (d, x) => ["yes", "1"].includes(String(d.rsvp ?? "")) && inPilot(x) ? { rsvp: 1, places: +d.places > 0 ? Math.min(MAX, Math.floor(+d.places)) || undefined : undefined } : {};
const local = d => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Toronto", year: "numeric", month: "2-digit", day: "2-digit" }).format(d);

export function makeRsvp({ store, clock = () => new Date(), safe = null, site = "" }) {
  const day = () => local(clock()), key = (ev, id) => `rs/${ev}/${id}`, rows = async ev => (await Promise.all((await store.list(`rs/${ev}/`)).map(async k => { const v = await store.get(k); return v && { id: k.split("/")[2], ...v }; }))).filter(Boolean).sort((a, b) => a.on < b.on ? -1 : 1), heads = l => new Set(l.map(x => flat(x.e))).size;
  const event = async id => { const x = ID.test(id || "") && await store.get("pub/" + id); if (!x || x.kind !== "event" || !x.rsvp || !inPilot(x) || x.date < day() || safe && (await safe.hidden()).includes(id)) throw fail("notFound", 404); return x; };
  const room = (x, n) => n < (x.places || MAX), stopped = async () => !!safe && await safe.stopped("rsvp");
  async function state(id) { const x = await event(id); return { open: !x.shut && !await stopped(), full: !room(x, heads(await rows(id))) }; }
  async function join(b, ip) {
    if (b["bot-field"]) return { ok: true }; if (safe) await safe.open4("rsvp"); const x = await event(b.ev); if (x.shut) throw fail("closed", 503); if (b.consent !== "yes") throw fail("consent");
    const n = String(b.name ?? "").replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g, " ").replace(/\s+/g, " ").trim(), e = String(b.email ?? "").trim(), l = /^[a-z]{2}$/.test(b.lang || "") ? b.lang : "en";
    if (n.length < 2 || n.length > 60 || /[<>@/\\]|www\.|\.(com|net|org)\b|\d{4}/i.test(n)) throw fail("name"); if (e.length > 160 || !/^[^@\s<>"]+@[^@\s<>"]+\.[a-z]{2,}$/i.test(e)) throw fail("email");
    if (safe) { const m = await safe.person(e), p = await store.get("cb/" + m); if (p && p.sus) throw fail("suspended", 403); if (!await safe.count("g", await safe.who(ip), 12) || !await safe.count("gm", m, 12)) throw fail("tooMany", 429); }
    const was = await rows(b.ev), known = was.some(y => flat(y.e) === flat(e)); if (!known && !room(x, heads(was))) throw fail("noRoom", 409);
    // The same address twice is accepted without a word (it counts once): the answer never tells a stranger who is on the list.
    const id = randomBytes(8).toString("hex"), k = rnd(15); if (was.length >= MAX * 2) throw fail("noRoom", 409); await store.set(key(b.ev, id), { n, e, k: sha(k), on: clock().toISOString(), l });
    if (safe && safe.ready && await safe.count("v", await safe.person(e), safe.LIMIT.mail)) await safe.say({ priv: { owner_email: e }, lang: l, title: x.name }, "g", "", [safe.T(l).gA, `${site}/${l}/#going/${b.ev}/${id}/${k}`]).catch(() => {});
    return { ok: true, id, key: k };
  }
  async function leave(b) { const r = ID.test(b.ev || "") && RID.test(b.id || "") && typeof b.key === "string" && b.key.length < 60 && await store.get(key(b.ev, b.id)); if (!r || !same(sha(b.key), r.k)) throw fail("notFound", 404); await store.del(key(b.ev, b.id)); return { ok: true }; }
  // For the organiser. The same address appears once.
  async function list(ev) { const seen = new Set(), l = (await rows(ev)).filter(x => !seen.has(flat(x.e)) && seen.add(flat(x.e))); return l.map(({ id, n, e, on }) => ({ id, n, e, on: on.slice(0, 10) })); }
  async function out(ev, id) { const r = RID.test(id || "") && await store.get(key(ev, id)); if (!r) throw fail("notFound", 404); for (const x of await rows(ev)) if (flat(x.e) === flat(r.e)) await store.del(key(ev, x.id)); }
  async function tell(ev, title, what, note, btn) { if (!safe || !safe.ready) return 0; const seen = new Set(), l = (await rows(ev)).filter(x => !seen.has(flat(x.e)) && seen.add(flat(x.e))).slice(0, 60); await Promise.all(l.map(x => safe.say({ priv: { owner_email: x.e }, lang: x.l, title }, what, note, btn && btn(x)).catch(() => {}))); return l.length; }
  const wipe = async ev => { const l = await store.list(`rs/${ev}/`); await Promise.all(l.map(k => store.del(k))); return l.length; };
  // Cancelled or removed: the guests are told when emails are on, then forgotten.
  async function drop(ev, title, date) { if (date >= day()) await tell(ev, title, "w"); return wipe(ev); }
  const moved = (ev, x) => tell(ev, x.name, "c", [x.date, x.time, x.venue].filter(Boolean).join(" · "), y => [safe.T(y.l).lA, `${site}/b/${ev}`]);
  // Every hour. An event hidden after reports keeps its replies until its day is over: it may come back.
  async function tick() { let gone = 0; for (const ev of new Set((await store.list("rs/")).map(k => k.split("/")[1]))) { const p = await store.get("pub/" + ev), r = p ? null : await store.get("rec/" + ev), x = p || r && r.status !== "removed" && (r.pub || r.draft); if (!x || !(x.date >= day()) || !x.rsvp) gone += await wipe(ev); } return gone; }
  return { state, join, leave, list, out, drop, moved, tick, event };
}
