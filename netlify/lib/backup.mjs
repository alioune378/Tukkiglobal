// Safety copies. Once a day everything only people can give us (posts, owners' pages, alerts, decisions made at the Desk) is copied to a second
// store. What the engines read again by themselves is not copied. A copy lives 14 days, so what someone deletes is gone everywhere after 14 days.
// Second store: d/<day> one file {at, n, sum, rows: [[key, value]]} · img/<id> pictures, once each · last what happened
// Main store: gone/<key> a deletion made on purpose. A restore brings back what vanished, never what was deleted.
import { createHash } from "node:crypto";
export const KEEP = 14, PRE = ["pub/", "rec/", "reply/", "queue/", "al/", "alx/", "alp/", "sub/", "sg/", "bzx/", "tr/", "cb/", "bt/", "rp/", "rr/", "ro/", "lg/", "pic/"], ONE = ["intelcfg", "bzcfg", "mk", "vis", "sfcfg", "sfkey", "fps"];
const mine = k => PRE.some(p => k.startsWith(p)) || k.startsWith("img/"), sum = rows => createHash("sha256").update(JSON.stringify(rows)).digest("hex");
// Every deletion of something people gave us leaves its key and the day, nothing else.
export const marked = (s, clock = () => new Date()) => ({ ...s, del: async k => { if (mine(k)) await s.set("gone/" + k, clock().toISOString().slice(0, 10)); return s.del(k); } });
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
  const status = async () => ({ last: await copies.get("last"), days: await days() });
  const read = async d => { const f = /^\d{4}-\d\d-\d\d$/.test(d || "") && await copies.get("d/" + d); if (!f || sum(f.rows) !== f.sum) throw Object.assign(new Error("notFound"), { status: 404 }); return f; };
  // Only what is missing now and was not deleted on purpose. Nothing that exists is ever overwritten.
  async function restore(d) { const f = await read(d), r = { back: 0, kept: 0, deleted: 0 }; await many(f.rows, async ([k, v]) => { if (await store.get(k) !== null) { r.kept++; return; } if (await store.get("gone/" + k)) { r.deleted++; return; } await store.set(k, v); r.back++; });
    const now = new Set(await store.list("img/")); await many((f.pics || []).filter(k => !now.has(k)), async k => { if (await store.get("gone/" + k)) return; const p = await copies.getBin(k); if (p) { await store.setBin(k, p.data, p.type); r.back++; } }, 6); return r; }
  const desk = async b => b.action === "copynow" ? run() : b.action === "copyget" ? read(b.day) : b.action === "copyback" ? restore(b.day) : status();
  return { run, status, read, restore, desk };
}
