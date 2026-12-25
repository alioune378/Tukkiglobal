import { halted } from "../lib/safety.mjs"; import { timed } from "../lib/watch.mjs";
import { makeGeo } from "../lib/geo.mjs"; import { makeBiz } from "../lib/biz.mjs"; import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs"; import listed from "../lib/listed.json" with { type: "json" };
export default async (req, context) => { const s0 = blobStore(); if (await halted(s0, "imports")) return console.log("stopped at the Trust and Safety page"); return timed(s0, "discover", go)(req, context); };
async function go(req, context) { const store = blobStore(), intel = makeIntel({ store, env: env(), site: context.site.url }); console.log(JSON.stringify(await makeBiz({ store, listed, geo: makeGeo({ store }), cells: async () => (await intel.demand()).cells }).run("schedule"))); }
export const config = { schedule: "*/10 * * * *" };   // short runs that continue where they stopped; when nothing is due it ends in under a second
