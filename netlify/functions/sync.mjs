import { halted } from "../lib/safety.mjs"; import { timed } from "../lib/watch.mjs";
import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs";
export default async (req, context) => { const s0 = blobStore(); if (await halted(s0, "imports")) return console.log("stopped at the Trust and Safety page"); return timed(s0, "sync", go)(req, context); };
async function go(req, context) { console.log(JSON.stringify(await makeIntel({ store: blobStore(), env: env(), site: context.site.url }).runDue(false, "schedule"))); }
export const config = { schedule: "11 * * * *" };   // hourly heartbeat: each source is read every 6 hours, and one that failed is tried again within the hour
