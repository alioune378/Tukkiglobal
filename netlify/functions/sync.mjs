import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs";
export default async (req, context) => { console.log(JSON.stringify(await makeIntel({ store: blobStore(), env: env(), site: context.site.url }).runDue(false, "schedule"))); };
export const config = { schedule: "11 * * * *" };   // hourly heartbeat: each source is read every 6 hours, and one that failed is tried again within the hour
