// Alerts and weekly digest with a fake email service: node prototype/tests/test_mailer.mjs
import assert from "node:assert"; import { makeCore } from "../../netlify/lib/core.mjs"; import { makeMailer } from "../../netlify/lib/mailer.mjs";
const m = new Map(), store = { get: async k => m.has(k) ? JSON.parse(m.get(k)) : null, set: async (k, v) => void m.set(k, JSON.stringify(v)), del: async k => void m.delete(k), list: async p => [...m.keys()].filter(k => k.startsWith(p)) };
let now = new Date("2027-01-07T13:00:00Z"); const out = [], env = { MAN_ADMIN_KEY: "0123456789ab", RESEND_API_KEY: "x", MAIL_FROM: "a@b.co" }, core = makeCore({ store, env, clock: () => now }), f = async (u, o) => { out.push(JSON.parse(o.body)); return { ok: true }; }, run = () => makeMailer({ env, site: "https://s", fetch: f }).run(core, store, now);
assert.deepEqual(await makeMailer({ env: {}, site: "" }).run(core, store, now), { sent: 0, off: true });
const c = { consent: "yes", lang: "en", country: "US", city: "Houston" };
await core.submit({ kind: "alert", fields: { ...c, owner_email: "w@e.com", langs: "Wolof" } }); await core.submit({ kind: "digest", fields: { ...c, owner_email: "d@e.com" } });
const job = async (n, l) => { const r = await core.submit({ kind: "job", fields: { ...c, owner_email: "o@e.com", name: n, employer: "S", desc: "d", jobtype: "fulltime", industry: "retail", experience: "none", pay: "$20", expiry: "2027-02-01", phone: "+17135550000", langs_req: l } }); await core.desk(env.MAN_ADMIN_KEY, { action: "approve", id: r.id }); };
await job("Cashier", "Wolof"); await job("Cook", "Twi");
await run(); assert.equal(out.length, 2); assert(out.every(x => /confirm/i.test(x.subject)));   // only confirmations before consent is confirmed
await run(); assert.equal(out.length, 2);                                                        // and only once
for (const s of await core.all("sub/")) { await assert.rejects(core.subscription(s.id, "bad", "confirm")); await core.subscription(s.id, s.token, "confirm"); }
await run(); assert.equal(out.length, 3); assert(out[2].html.includes("Cashier") && !out[2].html.includes("Cook") && out[2].headers["List-Unsubscribe"]);
await run(); assert.equal(out.length, 3);
now = new Date("2027-01-08T13:00:00Z"); await run(); assert.equal(out.length, 4); assert(/Weekly/.test(out[3].subject) && out[3].html.includes("Cook"));
await run(); assert.equal(out.length, 4); 
{ const info = { id: "ukschools-c1", cat: "jobs", country: "US", city: "Houston", first: "2027-01-08", url: "https://x.gov/c1", org: "City", ind: "clean", jt: "parttime", pay: "$18–$20 / hour", t: { en: { title: "Cleaner", sum: "Night shift" } } }, intel = { items: async () => [info, { ...info, id: "n", t: { en: { title: "Nurse", sum: "cleaner uniforms" } } }] };
  await core.submit({ kind: "alert", fields: { ...c, owner_email: "k@e.com", keyword: "cleaner", jobtype: "parttime" } }); for (const s of await core.all("sub/")) if (!s.confirmed) { s.asked = "x"; await store.set("sub/" + s.id, s); await core.subscription(s.id, s.token, "confirm"); }
  const go = () => makeMailer({ env, site: "https://s", fetch: f }).run(core, store, new Date("2027-01-09T13:00:00Z"), intel), n = out.length; await go(); const mine = out.slice(n).filter(x => x.to[0] === "k@e.com"); assert.equal(mine.length, 1); assert(mine[0].html.includes("Cleaner") && !mine[0].html.includes("Nurse")); const n2 = out.length; await go(); assert.equal(out.slice(n2).filter(x => x.to[0] === "k@e.com").length, 0); }   // official jobs reach alerts once; the job title has to match
console.log("mailer ok");
