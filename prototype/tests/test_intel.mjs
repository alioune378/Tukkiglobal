// Intelligence engine with recorded-shape answers from each source: node prototype/tests/test_intel.mjs
import assert from "node:assert"; import { makeIntel, clean, plain } from "../../netlify/lib/intel.mjs"; import { SOURCES } from "../../netlify/lib/sources.mjs"; import { makeCore } from "../../netlify/lib/core.mjs";
import { mock } from "./fixtures/sources.mjs";
const m = new Map(), store = { get: async k => m.has(k) ? JSON.parse(m.get(k)) : null, set: async (k, v) => void m.set(k, JSON.stringify(v)), del: async k => void m.delete(k), list: async p => [...m.keys()].filter(k => k.startsWith(p)) };
let now = new Date("2026-12-24T12:00:00Z"), down = ""; const seen = [], f = async (u, o) => { seen.push(u); if (down && u.includes(down)) return { ok: false, status: 503 }; return mock(u, o); };
const I = makeIntel({ store, clock: () => now, fetch: f, wait: async () => {} });
assert.equal(await I.stale(), true); const r = await I.runDue(); assert.deepEqual([r.ran, r.failed], [SOURCES.length, 0], JSON.stringify([...m].filter(x => x[0].startsWith("synclog")).map(x => x[1])));
let l = await I.items(); const by = s => l.filter(x => x.src === s); for (const s of SOURCES) assert(by(s.id).length, s.id + " gave nothing"); assert.equal(await I.stale(), false);
assert(!l.some(x => (x.deadline && x.deadline < "2026-12-24") || /<|&\w+;/.test(JSON.stringify(x.t)))); assert(l.every(x => x.url.startsWith("https://") && x.chk === "2026-12-24"));
assert.equal(by("ircc")[0].t.fr.title, "Déclaration"); assert(!by("ircc")[0].t.en.sum);                        // headline only
assert(by("nycjobs")[0].langs.includes("French") && by("nycjobs")[0].deadline === "2027-02-16" && by("nycjobs")[0].pay === "$69,188 / year"); assert.equal(by("nycjobs").length, 2); { const d = by("nycjobs")[1]; assert.deepEqual([d.t.en.title, d.ind, d.jt, d.lvl], ["Mobile Outreach Driver", "logistics", "parttime", "entry"]); }   // duplicate posting removed
assert.equal(by("worldbank")[0].country, "GH"); assert.equal(by("grantsgov").length, 1); assert.equal(by("mtlevents")[0].city, "Montréal"); assert.equal(by("fedreg").length, 1);
assert.equal(clean({ key: "a", cat: "immigration", country: "CA", url: "https://evil.example/x", t: { en: { title: "x" } } }, SOURCES[0], "2026-12-24"), null);   // link outside the source refused
assert.equal(plain("&lt;script&gt;alert(1)&lt;/script&gt;<b>Hi</b> &amp; you"), "Hi & you");
down = "grants.gov"; assert.equal((await I.runSource("grantsgov")).ok, false); l = await I.items(); assert.equal(by("grantsgov").length, 1);   // outage keeps the last good data
assert.equal(seen.filter(u => u.includes("grants.gov")).length, 8 + 16);   // eight questions, each tried twice
now = new Date("2027-01-02T12:00:00Z"); down = ""; await I.runDue(); now = new Date("2027-03-01T12:00:00Z"); l = await I.items(); assert.equal(l.length, 0);   // not confirmed for 14 days → nothing shown
now = new Date("2026-12-24T18:00:00Z"); m.delete("synclock"); await I.runDue(true); l = await I.items();
await I.desk({ action: "hide", id: by("ukvi")[0].id }); await I.desk({ action: "pause", id: "worldbank" }); l = await I.items(); assert.equal(by("worldbank").length + by("ukvi").length, 0);
for (let i = 0; i < 4; i++) await I.ask({ k: "childcare", c: "Montréal", n: 0 }); await I.ask({ k: "moussa diop", c: "Paris", n: 0, w: 1 }); await I.ask({ k: "me@x.com 514", c: "Paris", n: 0 });
const d = await I.demand(); assert.deepEqual(d.unmet, [{ q: "childcare", c: "montreal", n: 4, miss: 4 }]);   // rare free words and contact details never appear
const core = makeCore({ store, env: {} }); assert.throws(() => core.guard("x"), /deskNotSet/);
const T = makeIntel({ store, env: { ANTHROPIC_API_KEY: "k" }, clock: () => now, fetch: async (u, o) => { const b = JSON.parse(o.body), a = JSON.parse(b.messages[0].content); return { ok: true, json: async () => ({ usage: { input_tokens: 9, output_tokens: 9 }, content: [{ text: JSON.stringify(a.map((x, i) => ({ i: x.i, title: (i ? "T " : "9999 ") + x.title, summary: x.summary }))) }] }) }; } });
assert.deepEqual(await makeIntel({ store }).translate(), { off: true }); const tr = await T.translate(); assert(tr.done > 0 && tr.dropped === 1);   // changed number → thrown away
assert((await T.items()).some(x => x.auto));
for (let i = 0; i < 6; i++) await T.translate(); const n1 = (await store.get("aiuse")).calls; await T.translate(); assert.equal((await store.get("aiuse")).calls, n1);   // refused items are tried twice, then left: no endless calls
{ const k = (await T.items()).find(x => x.auto), d = await store.get("intel/" + k.src), y = d.items.find(x => x.id === k.id); (y.t.en || y.t.fr).title += " (amended)"; await store.set("intel/" + k.src, d); assert(!(await T.items()).find(x => x.id === k.id).auto); }   // an edited original drops its old translation
await store.set("aiuse", { mo: now.toISOString().slice(0, 7), calls: 250, in: 0, out: 0 }); assert.deepEqual(await T.translate(), { cap: true });
{ const h = await T.health(); assert(h.translation.bilingual > 0 && h.translation.calls === 250); }
// quality rules
{ const g = async (u, o) => u.includes("grants.gov") ? { ok: true, json: async () => ({ data: { oppHits: [["1", "Celebrating U.S. - Morocco relations", "U.S. Mission to Morocco", "02/16/2027"], ["2", "Kirschstein NRSA Individual Predoctoral Fellowship", "NIH", "05/07/2028"], ["3", "Graduate Fellowship Pilot", "DOE", "01/12/2027"], ["4", "Postdoctoral Fellowships", "NSF", "10/07/2076"], ["5", "Art exchange", "U.S. Mission to Japan", "02/16/2027"]].map(([id, title, agencyName, closeDate]) => ({ id, title, agencyName, openDate: "12/20/2026", closeDate })) } }) } : mock(u, o);
  const M = new Map(), st = { get: async k => M.get(k) || null, set: async (k, v) => void M.set(k, v), del: async () => {}, list: async () => [] }, G = makeIntel({ store: st, clock: () => new Date("2026-12-24T12:00:00Z"), fetch: g, wait: async () => {} }); await G.runSource("grantsgov");
  assert.deepEqual((await G.items()).map(x => [x.id, x.cat, x.country]), [["grantsgov-1", "grants", "MA"], ["grantsgov-3", "education", "US"]]); }
{ const M = new Map(), st = { get: async k => M.has(k) ? JSON.parse(M.get(k)) : null, set: async (k, v) => void M.set(k, JSON.stringify(v)), del: async k => void M.delete(k), list: async p => [...M.keys()].filter(k => k.startsWith(p)) }; let t = new Date("2026-12-24T12:00:00Z"); const mk = () => makeIntel({ store: st, clock: () => t, fetch: mock, wait: async () => {} }), E = mk();
  const run = await E.runDue(false, "schedule"), all = await E.items(), of = s => all.filter(x => x.src === s);
  assert.deepEqual([run.by, run.ran, run.failed], ["schedule", SOURCES.length, 0]); assert(run.read > run.n && run.off > 0 && run.dup > 0, JSON.stringify(run));
  assert.deepEqual(of("canadabuys").map(x => [x.t.en.title, x.t.fr.title, x.deadline]), [['Catering, "hot meals"', "Traiteur", "2027-01-15"]]);   // quotes, line breaks, off-topic and closed tenders
  assert.equal(of("canadabuys")[0].url, "https://canadabuys.canada.ca/en/tender-opportunities?search_filter=cb-1"); assert.equal(makeIntel({ store: st, env: { ANTHROPIC_API_KEY: "x", ANTHROPIC_BASE_URL: "https://g" } }).translate !== 0 && (await makeIntel({ store: st, env: { ANTHROPIC_API_KEY: "x", ANTHROPIC_BASE_URL: "https://g" } }).translate()).off, true); assert.equal(of("ukcontracts").length, 1); assert.equal(of("ukcontracts")[0].value, "£90,000"); assert.equal(of("mtlnew").length, 1); assert.equal(of("mtlnew")[0].date, "2027-01-12");   // next session only
  assert(!all.some(x => /Co-Investment/.test(x.t.en && x.t.en.title))); const h = await E.held(); assert.equal(h.length, 1);                      // investment offer waits
  const E2 = mk(); await E2.desk({ action: "allow", id: h[0].id }); assert((await mk().items()).some(x => x.id === h[0].id)); await E2.desk({ action: "hide", id: h[0].id });
  t = new Date("2026-12-24T18:11:00Z"); const r2 = await mk().runDue(false, "schedule"); assert.equal(r2.ran, SOURCES.length); assert.equal(r2.added, 0); assert(!(await mk().items()).some(x => x.id === h[0].id));   // decisions survive a new deploy and a new sync
  t = new Date("2026-12-24T19:11:00Z"); assert.equal((await mk().runDue(false, "schedule")).ran, 0);                                         // nothing due: heartbeat only
  t = new Date("2027-01-16T12:00:00Z"); await mk().runDue(false, "schedule"); const d2 = await mk().desk({ action: "engine" }); assert(d2.archived.some(x => x.src !== 0 && /Catering/.test(x.title) && x.why === "expired")); assert(d2.sources.every(s => s.lastOk));
  const he = await mk().health(); assert(he.lastScheduled && he.sources.length === SOURCES.length && !/err|key/i.test(Object.keys(he.sources[0]).join()));
  t = new Date("2026-12-24T12:00:00Z"); assert.equal(clean({ key: "1", cat: "grants", country: "US", pub: "2026-05-01", url: "https://www.grants.gov/x", t: { en: { title: "Old grant" } } }, SOURCES.find(s => s.id === "grantsgov"), "2026-12-24"), null); }   // old, no closing date
console.log("intel ok");
