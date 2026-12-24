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
assert(by("nycjobs")[0].langs.includes("French") && by("nycjobs")[0].deadline === "2027-02-16" && by("nycjobs")[0].pay === "$69,188 / year"); assert.equal(by("nycjobs").length, 1);   // duplicate posting removed
assert.equal(by("worldbank")[0].country, "GH"); assert.equal(by("grantsgov").length, 1); assert.equal(by("mtlevents")[0].city, "Montréal"); assert.equal(by("fedreg").length, 1);
assert.equal(clean({ key: "a", cat: "immigration", country: "CA", url: "https://evil.example/x", t: { en: { title: "x" } } }, SOURCES[0], "2026-12-24"), null);   // link outside the source refused
assert.equal(plain("&lt;script&gt;alert(1)&lt;/script&gt;<b>Hi</b> &amp; you"), "Hi & you");
down = "grants.gov"; assert.equal((await I.runSource("grantsgov")).ok, false); l = await I.items(); assert.equal(by("grantsgov").length, 1);   // outage keeps the last good data
assert.equal(seen.filter(u => u.includes("grants.gov")).length, 4 + 3);                                      // three tries
now = new Date("2027-01-02T12:00:00Z"); down = ""; await I.runDue(); now = new Date("2027-03-01T12:00:00Z"); l = await I.items(); assert.equal(l.length, 0);   // not confirmed for 14 days → nothing shown
now = new Date("2026-12-24T18:00:00Z"); m.delete("synclock"); await I.runDue(true); l = await I.items();
await I.desk({ action: "hide", id: by("ukvi")[0].id }); await I.desk({ action: "pause", id: "worldbank" }); l = await I.items(); assert.equal(by("worldbank").length + by("ukvi").length, 0);
for (let i = 0; i < 4; i++) await I.ask({ k: "childcare", c: "Montréal", n: 0 }); await I.ask({ k: "moussa diop", c: "Paris", n: 0, w: 1 }); await I.ask({ k: "me@x.com 514", c: "Paris", n: 0 });
const d = await I.demand(); assert.deepEqual(d.unmet, [{ q: "childcare", c: "montreal", n: 4, miss: 4 }]);   // rare free words and contact details never appear
const core = makeCore({ store, env: {} }); assert.throws(() => core.guard("x"), /deskNotSet/);
const T = makeIntel({ store, env: { ANTHROPIC_API_KEY: "k" }, clock: () => now, fetch: async (u, o) => { const b = JSON.parse(o.body), a = JSON.parse(b.messages[0].content); return { ok: true, json: async () => ({ usage: { input_tokens: 9, output_tokens: 9 }, content: [{ text: JSON.stringify(a.map((x, i) => ({ i: x.i, title: (i ? "T " : "9999 ") + x.title, summary: x.summary }))) }] }) }; } });
assert.deepEqual(await makeIntel({ store }).translate(), { off: true }); const tr = await T.translate(); assert(tr.done > 0 && tr.dropped === 1);   // changed number → thrown away
assert((await T.items()).some(x => x.auto)); console.log("intel ok");
