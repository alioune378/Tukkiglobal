import { makeCore } from "../lib/core.mjs";
import { handle } from "../lib/http.mjs";
import { makeIntel } from "../lib/intel.mjs";
import { makeMailer } from "../lib/mailer.mjs";
import { blobStore, env } from "../lib/store.mjs";
import known from "../lib/known.json" with { type: "json" };
export default async (req, context) => { const store = blobStore(), v = env(), site = context.site.url || new URL(req.url).origin, mailer = makeMailer({ env: v, site });
  return handle(req, makeCore({ store, env: v, known, notify: mailer.notify }), { store, geo: context.geo, intel: makeIntel({ store, env: v, site }), later: p => context.waitUntil(p.catch(console.error)) }); };
export const config = { path: "/api/*", excludedPath: "/api/desk", rateLimit: { windowLimit: 120, windowSize: 60, aggregateBy: ["ip", "domain"] } };
