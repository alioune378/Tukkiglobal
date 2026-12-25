// Safety copies. Once a day everything only people can give us (posts, owners' pages, alerts, decisions made at the Desk) is copied to a second
// store. What the engines read again by themselves is not copied. A copy lives 14 days, so what someone deletes is gone everywhere after 14 days.
// Second store: d/<day> one file {at, n, sum, rows: [[key, value]]} · img/<id> pictures, once each · last what happened
// Main store: gone/<key> a deletion made on purpose. A restore brings back what vanished, never what was deleted.
import { createHash } from "node:crypto";
export const KEEP = 14, PRE = ["pub/", "rec/", "reply/", "queue/", "al/", "aps/", "alx/", "alp/", "sub/", "sg/", "bzx/", "tr/", "cb/", "md/", "wk/", "bi/", "bt/", "rp/", "rr/", "ro/", "lg/", "pic/"], ONE = ["intelcfg", "bzcfg", "mk", "vis", "sfcfg", "sfkey", "vapid", "fps"];
const mine = k => PRE.some(p => k.startsWith(p)) || k.startsWith("img/"), sum = rows => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
// Every deletion of something people gave us leaves its key and the day, nothing else.
export const marked = (s, clock = () => new Date()) => ({ ...s, raw: s.del, del: async k => { if (mine(k)) await s.set("gone/" + k, clock().toISOString().slice(0, 10)); return s.del(k); } });
export function makeBackup({ store, copies, clock = () => new Date() }) {
  const day = (n = 0) => new Date(+clock() - n * 864e5).toISOString().slice(0, 10), many = async (l, f, n = 25) => { const o = []; for (let i = 0; i < l.length; i += n) o.push(...await Promise.all(l.slice(i, i + n).map(f))); return o; };
  const days = async () => (await copies.list("d/")).map(k => k.slice(2)).sort().reverse();
  async function run() {
    const at = clock().toISOString(), was = await copies.get("last") || {}; try {
      const keys = [...(await Promise.all(PRE.map(p => store.list(p)))).flat(), ...ONE].sort(), rows = (await many(keys, async k => [k, await store.get(k)])).filter(r => r[1] !== null && r[1] !== undefined), pics = await store.list("img/"), have = new Set(await copies.list("img/"));
      const file = { at, n: rows.length, sum: sum(rows), rows, pics }; await copies.set("d/" + day(), file); const back = await copies.get("d/" + day()); if (!back || back.n !== rows.length || sum(back.rows) !== file.sum) throw new Error("the copy reads differently");
      await many(pics.filter(k => !have.has(k)), async k => { const p = await store.getBin(k); if (p) await copies.setBin(k, p.data, p.type); }, 6);
      for (const d of await days()) if (d <= day(KEEP)) await copies.del("d/" + d); for (const k of await store.list("gone/")) if ((await store.get(k) || "") <= day(KEEP)) await store.del(k);
      const used = new Set((await many(await days(), async d => (await copies.get("d/" + d) || {}).pics || [], 4)).flat()); for (const k of await copies.list("img/")) if (!used.has(k)) await copies.del(k);
      // Half of the records gone in one day is a mistake until someone looks.
      const last = { at, ok: true, n: rows.length, pics: pics.length, drop: was.ok && was.n > 20 && rows.length < was.n / 2 ? was.n : 0 }; await copies.set("last", last); return last;
    } catch (e) { console.error("copy", e.message); const last = { ...was, ok: false, tried: at, err: String(e.message).slice(0, 80) }; await copies.set("last", last).catch(() => {}); return last; } }
  const status = async () => { const u = await copies.get("undo"); return { last: await copies.get("last"), days: await days(), drill: await copies.get("drill"), got: await copies.get("got"), undo: u && +clock() - Date.parse(u.at) < 2 * 864e5 ? { at: u.at, n: u.l.length } : null }; };
  const read = async d => { const f = /^\d{4}-\d\d-\d\d$/.test(d || "") && await copies.get("d/" + d); if (!f || sum(f.rows) !== f.sum) throw Object.assign(new Error("notFound"), { status: 404 }); return f; };
  // Only what is missing now and was not deleted on purpose. Nothing that exists is ever overwritten.
  async function restore(d) { return bring(await read(d)); }
  // From a file the founder kept himself: the way back if the whole hosting account is lost. The sum inside must fit, and only our own kinds of records enter.
  async function fromFile(f) { if (!f || !Array.isArray(f.rows) || f.rows.length > 2e5 || sum(f.rows) !== f.sum || f.rows.some(x => !Array.isArray(x) || typeof x[0] !== "string" || !(mine(x[0]) || ONE.includes(x[0])) || x[0].includes("..") || x[0].length > 200)) throw Object.assign(new Error("file"), { status: 422 }); return bring(f); }
  // Undo: what the last restore brought back goes away again, unless someone changed it since.
  async function undo() { const u = await copies.get("undo"); if (!u || +clock() - Date.parse(u.at) > 2 * 864e5) throw Object.assign(new Error("notFound"), { status: 404 }); let n = 0; const f = Object.fromEntries(u.l); for (const k of Object.keys(f)) { const v = await store.get(k); if (v !== null && sum(v) === f[k]) { await (store.raw || store.del)(k); n++; } } await copies.del("undo"); return { undone: n }; }
  // The rehearsal: the latest copy is opened in an empty house and compared with what it should hold. Nothing of the real site is touched.
  async function drill() { const at = clock().toISOString(), t0 = Date.now(); try { const d = (await days())[0]; if (!d) throw new Error("no copy yet"); const f = await read(d), m = new Map(), p = new Map(), room = { get: async k => m.has(k) ? JSON.parse(m.get(k)) : null, set: async (k, v) => void m.set(k, JSON.stringify(v)), list: async q => [...m.keys(), ...p.keys()].filter(k => k.startsWith(q)), setBin: async (k, x, type) => void p.set(k, { type, n: x.byteLength ?? x.length }) };
      const mate = makeBackup({ store: room, copies: { get: copies.get, list: copies.list, getBin: copies.getBin, set: async () => {}, del: async () => {} }, clock }), some = { ...f, pics: (f.pics || []).slice(0, 25) }, r = await mate.bring(some); const pubs = f.rows.filter(x => x[0].startsWith("pub/")), lost = f.rows.filter(([k, v]) => m.get(k) !== JSON.stringify(v)).length; if (r.back !== f.rows.length + some.pics.length || lost) throw new Error(`${f.rows.length + some.pics.length - r.back + lost} records did not come back`); if (pubs.some(([, v]) => !v || !v.id)) throw new Error("a page without its name"); if ([...p.values()].some(x => !x.n)) throw new Error("an empty picture");
      const o = { at, ok: true, day: d, n: f.rows.length, pages: pubs.length, pics: some.pics.length, ms: Date.now() - t0 }; await copies.set("drill", o); return o; } catch (e) { const o = { at, ok: false, err: String(e.message).slice(0, 80) }; await copies.set("drill", o).catch(() => {}); return o; } }
  async function bring(f) { const back = [], r = { back: 0, kept: 0, deleted: 0 }; await many(f.rows, async ([k, v]) => { if (await store.get(k) !== null) { r.kept++; return; } if (await store.get("gone/" + k)) { r.deleted++; return; } await store.set(k, v); back.push([k, sum(v)]); r.back++; }); if (back.length) await copies.set("undo", { at: clock().toISOString(), l: back });
    const now = new Set(await store.list("img/")); await many((f.pics || []).filter(k => !now.has(k)), async k => { if (await store.get("gone/" + k)) return; const p = await copies.getBin(k); if (p) { await store.setBin(k, p.data, p.type); r.back++; } }, 6); return r; }
  const desk = async b => b.action === "copynow" ? run() : b.action === "copyget" ? (await copies.set("got", clock().toISOString()), read(b.day)) : b.action === "copydrill" ? drill() : b.action === "copyfile" ? fromFile(b.file) : b.action === "copyundo" ? undo() : b.action === "copyback" ? restore(b.day) : status();
  return { drill, bring, fromFile, undo, run, status, read, restore, desk };
}
