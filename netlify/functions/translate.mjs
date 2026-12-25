import { halted } from "../lib/safety.mjs"; import { timed } from "../lib/watch.mjs";
import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs";
export default async (req, context) => { const s0 = blobStore(); if (await halted(s0, "translate")) return console.log("stopped at the Trust and Safety page"); return timed(s0, "translate", go)(req, context); };
async function go(req, context) { console.log(JSON.stringify(await makeIntel({ store: blobStore(), env: env(), site: context.site.url }).translate())); }
export const config = { schedule: "7,22,37,52 * * * *" };   // makes no call when nothing is new, when switched off, or past the monthly cap
