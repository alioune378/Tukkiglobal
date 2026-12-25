import { getStore } from "@netlify/blobs"; import { PROVIDERS } from "./ext.mjs"; import { marked } from "./backup.mjs";
// One record per key; strong reads, so an approval or a removal is effective at once.
export const blobStore = () => marked(open("my-african-network"));
// A second, separate store: only backup.mjs writes there.
export const copyStore = () => open("my-african-network-copies");
function open(name) {
  const s = getStore({ name, consistency: "strong" });
  return {
    get: k => s.get(k, { type: "json" }), set: (k, v) => s.setJSON(k, v), del: k => s.delete(k),
    list: async p => (await s.list({ prefix: p })).blobs.map(b => b.key),
    setBin: (k, buf, type) => s.set(k, new Blob([buf]), { metadata: { type } }),
    getBin: async k => { const r = await s.getWithMetadata(k, { type: "arrayBuffer" }); return r && { data: r.data, type: r.metadata.type }; }
  };
}
const KEYS = ["MAN_ADMIN_KEY", "MAN_SETUP_CODE", "RESEND_API_KEY", "MAIL_FROM", "MAIL_POSTAL", "MAIL_ADMIN", "MAIL_DAY", "MAIL_MONTH", "ANTHROPIC_API_KEY", "ANTHROPIC_BASE_URL", "AUTO_TRANSLATE", ...PROVIDERS.flatMap(p => [...p.env, p.licence]).filter(Boolean)];
export const env = () => Object.fromEntries(KEYS.map(k => [k, Netlify.env.get(k)]));
