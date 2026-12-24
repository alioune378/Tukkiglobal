// Reads single map squares of the Overture Maps "places" archive (PMTiles v3, vector tiles) over plain HTTP ranges. No library needed.
import { gunzipSync } from "node:zlib";
const varint = (b, o) => { let r = 0, m = 1, x; do { x = b[o.p++]; r += (x & 127) * m; m *= 128; } while (x & 128); return r; };
export function readDir(buf) { const b = gunzipSync(buf), o = { p: 0 }, n = varint(b, o), e = Array.from({ length: n }, () => ({})); let id = 0; for (const x of e) x.id = id += varint(b, o); for (const x of e) x.run = varint(b, o); for (const x of e) x.len = varint(b, o); e.forEach((x, i) => { const v = varint(b, o); x.off = v === 0 && i ? e[i - 1].off + e[i - 1].len : v - 1; }); return e; }
export function tileId(z, x, y) { let acc = 0; for (let i = 0; i < z; i++) acc += 4 ** i; let d = 0, s = 2 ** (z - 1); while (s >= 1) { const rx = (x & s) > 0 ? 1 : 0, ry = (y & s) > 0 ? 1 : 0; d += s * s * ((3 * rx) ^ ry); if (ry === 0) { if (rx === 1) { x = s - 1 - (x & (s - 1)); y = s - 1 - (y & (s - 1)); } else { x &= s - 1; y &= s - 1; } [x, y] = [y, x]; } else { x &= s - 1; y &= s - 1; } s /= 2; } return acc + d; }
export const lonX = (lon, z = 14) => (lon + 180) / 360 * 2 ** z, latY = (lat, z = 14) => (1 - Math.asinh(Math.tan(lat * Math.PI / 180)) / Math.PI) / 2 * 2 ** z;
const find = (e, id) => { let a = 0, b = e.length - 1, r = -1; while (a <= b) { const m = (a + b) >> 1; if (e[m].id <= id) { r = m; a = m + 1; } else b = m - 1; } return r < 0 ? null : e[r]; };

// Vector tile → plain objects, only for features whose name or category passes `keep`.
export function readTile(buf, keep, tx, ty) {
  const b = buf[0] === 0x1f ? gunzipSync(buf) : buf, out = [], o = { p: 0 }, td = new TextDecoder();
  while (o.p < b.length) { const k = varint(b, o); if (k >> 3 !== 3 || (k & 7) !== 2) { skip(b, o, k & 7); continue; } const end = varint(b, o) + o.p, keys = [], vals = [], feats = []; let extent = 4096;
    while (o.p < end) { const t = varint(b, o), f = t >> 3; if (f === 2) { const l = varint(b, o); feats.push([o.p, o.p + l]); o.p += l; } else if (f === 3) { const l = varint(b, o); keys.push(td.decode(b.subarray(o.p, o.p + l))); o.p += l; } else if (f === 4) { const l = varint(b, o); vals.push([o.p, o.p + l]); o.p += l; } else if (f === 5) extent = varint(b, o); else skip(b, o, t & 7); }
    const cache = [], val = i => { if (cache[i] !== undefined) return cache[i]; const q = { p: vals[i][0] }, t = varint(b, q), f = t >> 3; let v = null; if (f === 1) { const l = varint(b, q); v = td.decode(b.subarray(q.p, q.p + l)); } else if (f === 2) v = b.readFloatLE(q.p); else if (f === 3) v = b.readDoubleLE(q.p); else if (f === 7) v = !!varint(b, q); else v = varint(b, q); return cache[i] = v; };
    const K = n => keys.indexOf(n), kn = K("@name"), kn2 = K("names"), kt = K("taxonomy"), kb = K("basic_category");
    for (const [a, z] of feats) { const q = { p: a }; let tags = [], geo; while (q.p < z) { const t = varint(b, q), f = t >> 3; if (f === 2 || f === 4) { const e = varint(b, q) + q.p, l = []; while (q.p < e) l.push(varint(b, q)); if (f === 2) tags = l; else geo = l; } else skip(b, q, t & 7); }
      const g = n => { if (n < 0) return; for (let i = 0; i < tags.length; i += 2) if (tags[i] === n) return val(tags[i + 1]); }; if (!keep(String(g(kn) ?? g(kn2) ?? ""), String(g(kt) ?? "") + " " + String(g(kb) ?? ""))) continue;
      const r = {}; for (let i = 0; i < tags.length; i += 2) { let v = val(tags[i + 1]); if (typeof v === "string" && /^[[{]/.test(v)) try { v = JSON.parse(v); } catch {} r[keys[tags[i]]] = v; }
      if (geo && geo.length > 2) { const zz = n => n % 2 ? -(n + 1) / 2 : n / 2, X = (tx + zz(geo[1]) / extent) / 16384, Y = (ty + zz(geo[2]) / extent) / 16384; r.lon = X * 360 - 180; r.lat = Math.atan(Math.sinh(Math.PI * (1 - 2 * Y))) * 180 / Math.PI; }
      out.push(r); } }
  return out;
}
function skip(b, o, w) { if (w === 0) varint(b, o); else if (w === 1) o.p += 8; else if (w === 5) o.p += 4; else { const l = varint(b, o); o.p += l; } }

export function archive(url, fetch) {
  const range = async (a, n) => { const r = await fetch(url, { headers: { range: `bytes=${a}-${a + n - 1}` }, signal: AbortSignal.timeout(12000) }); if (r.status !== 206) throw new Error("HTTP " + r.status); return Buffer.from(await r.arrayBuffer()); };
  let head; const leaf = new Map();
  const open = async () => { const h = await range(0, 16384); if (h.subarray(0, 7).toString() !== "PMTiles") throw new Error("unreadable answer"); const n = i => Number(h.readBigUInt64LE(i)); head = { root: readDir(h.subarray(n(8), n(8) + n(16))), leafs: n(40), data: n(56) }; };
  // Squares wanted → [x, y, offset, length], sorted by place in the file so neighbours travel together.
  async function locate(xy) { if (!head) await open(); const ids = xy.map(([x, y]) => [x, y, tileId(14, x, y)]), need = new Map(); for (const t of ids) { const e = find(head.root, t[2]); t.e = e; if (e && !e.run) need.set(e.off, e); }
    await Promise.all([...need.values()].filter(e => !leaf.has(e.off)).map(async e => leaf.set(e.off, readDir(await range(head.leafs + e.off, e.len)))));
    return ids.map(t => { let e = t.e; if (e && !e.run) e = find(leaf.get(e.off), t[2]); return e && e.run && t[2] < e.id + e.run ? [t[0], t[1], e.off, e.len] : null; }).filter(Boolean).sort((a, b) => a[2] - b[2]); }
  // Several squares per request (gaps under 40 KB are cheaper than another request).
  function groups(l, max = 3e6) { const g = []; for (const t of l) { const c = g[g.length - 1]; if (c && t[2] - c.end < 40000 && t[2] + t[3] - c.at < max) { c.t.push(t); c.end = t[2] + t[3]; } else g.push({ at: t[2], end: t[2] + t[3], t: [t] }); } return g; }
  const read = async (g, keep) => { const b = await range(head.data + g.at, g.end - g.at); return g.t.flatMap(([x, y, off, len]) => readTile(b.subarray(off - g.at, off - g.at + len), keep, x, y)); };
  return { locate, groups, read };
}
