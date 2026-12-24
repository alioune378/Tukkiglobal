// Local copy of the live site with its server functions and an in-memory store. node prototype/tests/dev_server.mjs [port]
import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { makeCore } from "../../netlify/lib/core.mjs"; import { handle, share } from "../../netlify/lib/http.mjs";
const root = path.resolve(import.meta.dirname, "../dist"), known = JSON.parse(fs.readFileSync(path.resolve(import.meta.dirname, "../../netlify/lib/known.json"))), m = new Map(), bin = new Map();
export const memory = () => ({ m, get: async k => m.has(k) ? JSON.parse(m.get(k)) : null, set: async (k, v) => void m.set(k, JSON.stringify(v)), del: async k => void (m.delete(k), bin.delete(k)), list: async p => [...m.keys(), ...bin.keys()].filter(k => k.startsWith(p)), setBin: async (k, data, type) => void bin.set(k, { data, type }), getBin: async k => bin.get(k) || null });
const store = memory(), core = makeCore({ store, env: { MAN_ADMIN_KEY: "test-passphrase-1" }, known });
const { makeIntel } = await import("../../netlify/lib/intel.mjs"), { mock } = await import("./fixtures/sources.mjs"); const intel = makeIntel({ store, env: { USAJOBS_KEY: "test", USAJOBS_EMAIL: "t@example.com" }, fetch: mock, clock: () => new Date("2026-12-24T12:00:00Z"), wait: async () => {} }); await intel.runDue();
const T = { ".html": "text/html", ".js": "text/javascript", ".json": "application/json", ".svg": "image/svg+xml", ".webp": "image/webp", ".png": "image/png", ".woff": "font/woff" };
http.createServer(async (q, s) => { const u = "http://" + q.headers.host + q.url, p = new URL(u).pathname; let r;
  if (p.startsWith("/api/") || p.startsWith("/b/")) { const c = []; for await (const x of q) c.push(x); const req = new Request(u, { method: q.method, headers: q.headers, body: c.length ? Buffer.concat(c) : undefined }); r = await (p.startsWith("/api/") ? handle(req, core, { store, geo: { city: "Columbus", country: { code: "US" } }, intel, later: p => p }) : share(req, core, { store, known })); s.writeHead(r.status, Object.fromEntries(r.headers)); return s.end(Buffer.from(await r.arrayBuffer())); }
  if (q.method === "POST") { s.writeHead(200); return s.end(); }
  const f = path.join(root, p === "/" ? "index.html" : path.normalize(p)); if (!f.startsWith(root) || !fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.writeHead(200, { "content-type": T[path.extname(f)] || "application/octet-stream" }); fs.createReadStream(f).pipe(s);
}).listen(+process.argv[2] || 8899);
