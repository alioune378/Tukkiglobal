import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs";
export default async (req, context) => { console.log(JSON.stringify(await makeIntel({ store: blobStore(), env: env(), site: context.site.url }).runDue())); };
export const config = { schedule: "11 */6 * * *" };   // every 6 hours; each source decides if it is due
