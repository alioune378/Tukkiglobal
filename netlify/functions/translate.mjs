import { makeIntel } from "../lib/intel.mjs"; import { blobStore, env } from "../lib/store.mjs";
export default async (req, context) => { console.log(JSON.stringify(await makeIntel({ store: blobStore(), env: env(), site: context.site.url }).translate())); };
export const config = { schedule: "7,22,37,52 * * * *" };   // makes no call when nothing is new, when switched off, or past the monthly cap
