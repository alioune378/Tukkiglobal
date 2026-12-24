import { makeCore } from "../lib/core.mjs";
import { makeIntel } from "../lib/intel.mjs";
import { makeMailer } from "../lib/mailer.mjs";
import { blobStore, env } from "../lib/store.mjs";
import known from "../lib/known.json" with { type: "json" };
export default async (req, context) => { const store = blobStore(), v = env(); console.log(JSON.stringify(await makeMailer({ env: v, site: context.site.url }).run(makeCore({ store, env: v, known }), store, new Date(), makeIntel({ store, env: v })))); };
export const config = { schedule: "0 13 * * *" };   // 8:00 in Montréal and Columbus in winter
