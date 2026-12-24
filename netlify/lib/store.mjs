import { getStore } from "@netlify/blobs";
// One record per key; strong reads, so an approval or a removal is effective at once.
export function blobStore() {
  const s = getStore({ name: "my-african-network", consistency: "strong" });
  return {
    get: k => s.get(k, { type: "json" }), set: (k, v) => s.setJSON(k, v), del: k => s.delete(k),
    list: async p => (await s.list({ prefix: p })).blobs.map(b => b.key),
    setBin: (k, buf, type) => s.set(k, new Blob([buf]), { metadata: { type } }),
    getBin: async k => { const r = await s.getWithMetadata(k, { type: "arrayBuffer" }); return r && { data: r.data, type: r.metadata.type }; }
  };
}
export const env = () => ({ MAN_ADMIN_KEY: Netlify.env.get("MAN_ADMIN_KEY"), RESEND_API_KEY: Netlify.env.get("RESEND_API_KEY"), MAIL_FROM: Netlify.env.get("MAIL_FROM"), ANTHROPIC_API_KEY: Netlify.env.get("ANTHROPIC_API_KEY"), ANTHROPIC_BASE_URL: Netlify.env.get("ANTHROPIC_BASE_URL"), AUTO_TRANSLATE: Netlify.env.get("AUTO_TRANSLATE") });
