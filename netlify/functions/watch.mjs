// The hourly look: unusual activity, jobs, copies, costs, the front page (netlify/lib/watch.mjs). Look-alike web addresses once a week.
import { makeWatch, timed } from "../lib/watch.mjs"; import { makeSafety } from "../lib/safety.mjs"; import { makeMailer } from "../lib/mailer.mjs"; import { blobStore, copyStore, env } from "../lib/store.mjs";
export default (req, context) => timed(blobStore(), "watch", go)(req, context);
async function go(req, context) { const store = blobStore(), site = context.site.url, v = { ...env(), SITE: site }, safe = makeSafety({ store, env: v, site, send: makeMailer({ env: v, site }).send }), w = makeWatch({ store, copies: copyStore(), safe, env: v, site, deploy: context.deploy?.id });
  const o = await w.look(); console.log(JSON.stringify({ watch: o.p.map(x => x.k + " " + x.d), cost: o.m.cost })); const d = await w.twins().catch(e => ({ err: e.message })); if (d.err) console.error("names", d.err); }
export const config = { schedule: "47 * * * *" };
