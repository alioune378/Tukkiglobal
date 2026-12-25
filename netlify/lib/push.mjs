// Browser notifications, sent straight to the browser makers' own free services. No provider in between, no key to buy.
// The text is encrypted for one browser (RFC 8291), so the service that carries it cannot read it. Store: vapid our signing key, made once and kept private.
import { createCipheriv, createECDH, createPrivateKey, generateKeyPairSync, hkdfSync, randomBytes, sign } from "node:crypto";
const b64 = b => Buffer.from(b).toString("base64url"), un = s => Buffer.from(String(s || ""), "base64url");
// Only the services browsers really use: an address given by a page can never make this server call anything else.
const HOSTS = /^(fcm\.googleapis\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
export function cleanSub(s) { try { const u = new URL(s.endpoint), k = un((s.keys || {}).p256dh), a = un((s.keys || {}).auth); if (u.protocol !== "https:" || u.port || u.username || !HOSTS.test(u.hostname) || u.href.length > 700 || k.length !== 65 || k[0] !== 4 || a.length !== 16) return null; return { endpoint: u.href, keys: { p256dh: b64(k), auth: b64(a) } }; } catch { return null; } }
export function seal(sub, text, salt = randomBytes(16), key = null) {
  const me = createECDH("prime256v1"); if (key) me.setPrivateKey(key); else me.generateKeys(); const pub = me.getPublicKey(), ua = un(sub.keys.p256dh), H = (ikm, s, info, n) => Buffer.from(hkdfSync("sha256", ikm, s, info, n));
  const ikm = H(me.computeSecret(ua), un(sub.keys.auth), Buffer.concat([Buffer.from("WebPush: info\0"), ua, pub]), 32), cek = H(ikm, salt, Buffer.from("Content-Encoding: aes128gcm\0"), 16), iv = H(ikm, salt, Buffer.from("Content-Encoding: nonce\0"), 12);
  const c = createCipheriv("aes-128-gcm", cek, iv), body = Buffer.concat([c.update(Buffer.concat([Buffer.from(text), Buffer.from([2])])), c.final(), c.getAuthTag()]), head = Buffer.alloc(21); salt.copy(head, 0); head.writeUInt32BE(4096, 16); head[20] = 65; return Buffer.concat([head, pub, body]); }

export function makePush({ store, site = "", clock = () => new Date(), fetch: f = fetch }) {
  let own = null;
  async function keys() { if (own) return own; own = await store.get("vapid"); if (!own) { const { privateKey } = generateKeyPairSync("ec", { namedCurve: "prime256v1" }), j = privateKey.export({ format: "jwk" }); own = { d: j.d, x: j.x, y: j.y }; await store.set("vapid", own); own = await store.get("vapid"); } return own; }
  const pub = async () => { const k = await keys(); return b64(Buffer.concat([Buffer.from([4]), un(k.x), un(k.y)])); };
  async function auth(endpoint) { const k = await keys(), h = b64(JSON.stringify({ typ: "JWT", alg: "ES256" })), c = b64(JSON.stringify({ aud: new URL(endpoint).origin, exp: Math.floor(+clock() / 1000) + 12 * 3600, sub: /^https:/.test(site) ? site : "https://adunyaa.netlify.app" })), s = sign("sha256", Buffer.from(h + "." + c), { key: createPrivateKey({ key: { kty: "EC", crv: "P-256", ...k }, format: "jwk" }), dsaEncoding: "ieee-p1363" }); return `vapid t=${h}.${c}.${b64(s)}, k=${await pub()}`; }
  // {ok} left · {gone} the reader removed it or changed browser: forget this address · {err} try later
  async function send(sub, msg, ttl = 86400) { const s = cleanSub(sub); if (!s) return { gone: true }; try { const r = await f(s.endpoint, { method: "POST", redirect: "error", signal: AbortSignal.timeout(6000), headers: { ttl: String(ttl), urgency: "normal", "content-encoding": "aes128gcm", "content-type": "application/octet-stream", authorization: await auth(s.endpoint) }, body: seal(s, JSON.stringify(msg)) }); if (r.status === 404 || r.status === 410) return { gone: true }; return r.ok || r.status === 201 ? { ok: true } : { err: "HTTP " + r.status }; } catch (e) { return { err: e.name }; } }
  return { pub, send };
}
