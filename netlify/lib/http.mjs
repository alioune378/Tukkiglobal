// Turns requests into calls to core.mjs. Shared by the Netlify functions and the local test server.
import TXT from "./alerts-text.json" with { type: "json" };
const J = (o, status = 200, h = {}) => new Response(JSON.stringify(o), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex", ...h } });
const e = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const page = (title, body, status = 200, lang = "en") => new Response(`<!doctype html><html lang="${lang}" dir="${lang === "ar" ? "rtl" : "ltr"}"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${e(title)}</title><body style="font:18px/1.5 system-ui;max-width:34em;margin:12vh auto;padding:0 20px;color:#0B3D2C"><h1 style="font-size:26px">My African Network</h1>${body}</body></html>`, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });

export async function handle(req, core, { store, geo, intel, biz, places, later, alerts, copies, mkt, ip } = {}) {
  const url = new URL(req.url), path = url.pathname.replace(/^\/api\//, "");
  try {
    if (req.method === "GET") {
      if (path === "live") return J({ ...await core.live(), ...(mkt ? { hol: await mkt.feasts() } : {}) }, 200, { "cache-control": "public, max-age=0, must-revalidate", "netlify-cdn-cache-control": "public, s-maxage=30, stale-while-revalidate=120" });
      if (path === "intel") { if (later && await intel.stale()) later(intel.runDue(false, "visit")); const d = await intel.publicData(); return J(d, 200, { "cache-control": "public, max-age=60", "netlify-cdn-cache-control": d.items.length ? "public, s-maxage=300, stale-while-revalidate=600" : "no-store" }); }
      if (path === "ext") { const g = k => url.searchParams.get(k) || "", d = await intel.search({ c: g("c"), q: g("q"), city: g("city"), cc: g("cc"), lang: g("lang") }); return J(d, 200, d.items.length ? { "cache-control": "public, max-age=300", "netlify-cdn-cache-control": "public, s-maxage=600", "netlify-vary": "query" } : {}); }
      if (path === "biz") { const id = url.searchParams.get("id"), cc = (url.searchParams.get("cc") || "").toUpperCase(); if (id) { const x = await biz.byId(id); return x ? J(x, 200, { "netlify-cdn-cache-control": "public, s-maxage=300", "netlify-vary": "query" }) : J({ error: "notFound" }, 404); } const d = await biz.pub(cc === "ALL" ? "all" : cc); return J(d, 200, { "cache-control": "public, max-age=300", "netlify-cdn-cache-control": "public, s-maxage=600, stale-while-revalidate=3600", "netlify-vary": "query=cc|v" }); }
      if (path === "biz-health") return J(await biz.health());
      if (path === "health") return J(await intel.health());
      const P = k => (url.searchParams.get(k) || "").slice(0, 120), CD = { "cache-control": "public, max-age=3600", "netlify-cdn-cache-control": "public, s-maxage=86400", "netlify-vary": "query" };
      if (path === "geo") { const l = await places.find(P("q"), P("cc").toUpperCase()); return J({ items: l }, 200, l.length ? CD : {}); }
      if (path === "geo-text") { const x = await places.inText(P("q"), P("cc").toUpperCase()); return J({ place: x }, 200, x ? CD : {}); }
      if (path === "useful") { const l = await biz.useful(P("cc").toUpperCase(), P("k")); return J({ items: l }, 200, l.length ? { "cache-control": "public, max-age=600", "netlify-cdn-cache-control": "public, s-maxage=1800", "netlify-vary": "query" } : {}); }
      if (path === "where") { const c = geo?.city || "", cc = geo?.country?.code || "", l = c && places ? await places.find(c, cc, 6).catch(() => []) : [], g = geo?.latitude, x = l.filter(p => p.country === cc && !p.adm).sort((a, b) => g ? Math.hypot(a.lat - g, a.lon - geo.longitude) - Math.hypot(b.lat - g, b.lon - geo.longitude) : 0)[0]; return J({ city: c, country: cc, place: x || null }); }
      if (path.startsWith("img/")) { const id = path.slice(4); const f = /^[a-f0-9]{24}$/.test(id) && await store.getBin("img/" + id); if (!f) return new Response("Not found", { status: 404 }); return new Response(f.data, { headers: { "content-type": f.type, "x-content-type-options": "nosniff", "content-security-policy": "default-src 'none'", "cache-control": "public, max-age=3600", "x-robots-tag": "noindex" } }); }
      if (path === "unsub") { const a = url.searchParams.get("a") || "", p = await alerts.unsub(url.searchParams.get("i"), url.searchParams.get("k"), a), T = TXT[p.lang]; return page("My African Network", `<p>${e(a ? T.askOne : T.askAll)}</p><form method="post"><button style="font:inherit;font-weight:600;padding:12px 22px;border:0;background:#C9A227;color:#1A1A1A">${e(a ? T.stopOne : T.stopAll)}</button></form>`, 200, p.lang); }
      return J({ error: "notFound" }, 404);
    }
    if (req.method !== "POST") return J({ error: "method" }, 405);
    if (path === "unsub") { const p = await alerts.unsub(url.searchParams.get("i"), url.searchParams.get("k"), url.searchParams.get("a") || "", true), T = TXT[p.lang]; return page("My African Network", `<p>${e(T.stopped)}</p><p><a href="/#alerts" style="color:#0B3D2C">My African Network</a></p>`, 200, p.lang); }
    const origin = req.headers.get("origin"); if (origin && new URL(origin).host !== url.host) return J({ error: "origin" }, 403);
    const raw = await req.text(); if (raw.length > 1300000) return J({ error: "size" }, 413);
    let b; try { b = JSON.parse(raw); } catch { return J({ error: "json" }, 400); } if (!b || typeof b !== "object") return J({ error: "json" }, 400);
    if (path === "desk") { const k = req.headers.get("x-desk-key"); if (["engine", "sync", "pause", "hide", "allow", "limit"].includes(b.action)) { core.guard(k); return J(await intel.desk(b)); } if (/^mk/.test(b.action || "")) { core.guard(k); return J(await mkt.desk(b)); } if (/^cop(y|ies)/.test(b.action || "")) { core.guard(k); return J(await copies.desk(b)); } if (/^(biz|sg)/.test(b.action || "")) { core.guard(k); return J(await biz.desk(b)); } return J(await core.desk(k, b)); }
    const fn = { submit: core.submit, mine: core.mine, edit: core.edit, image: core.image, remove: core.remove, hit: core.hit, ask: b => intel.ask(b), suggest: b => biz.suggest(b), explore: b => biz.explore(b), lookup: b => biz.lookup(b), ...(mkt ? { visit: mkt.visit } : {}), ...(alerts ? { "alerts/new": b => alerts.create(b, ip), "alerts/confirm": alerts.confirm, "alerts/get": alerts.get, "alerts/save": alerts.save, "alerts/drop": alerts.drop, "alerts/link": alerts.link, "alerts/preview": alerts.preview } : {}) }[path];
    return fn ? J(await fn(b)) : J({ error: "notFound" }, 404);
  } catch (err) { if (err.status) return J({ error: err.message }, err.status); console.error(err); return J({ error: "server" }, 500); }
}

// /b/<id>: short address for WhatsApp, social media and QR codes. Gives a proper link preview, then opens the profile.
export async function share(req, core, { store, known, site, biz }) {
  const url = new URL(req.url), id = decodeURIComponent(url.pathname.split("/")[2] || ""); if (!/^[a-z0-9-]{3,90}$/.test(id)) return Response.redirect(url.origin + "/", 302);
  const x = await store.get("pub/" + id), y = known[id] || x ? null : biz && await biz.byId(id), k = known[id] || (y && [y.name, y.city, ""]); if (!x && !k) return Response.redirect(url.origin + "/", 302);
  const [name, city, desc] = x ? [x.name, x.city, Object.values(x.desc || {})[0]] : k;
  if (url.searchParams.get("s") === "qr") await core.hit({ id, t: "qr" }).catch(() => {});
  const to = "/business/" + id, d = [desc, city].filter(Boolean).join(" · ").slice(0, 180);
  return new Response(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${e(name)} · My African Network</title><meta property="og:title" content="${e(name)}"><meta property="og:description" content="${e(d)}"><meta property="og:site_name" content="My African Network"><meta property="og:type" content="website"><meta property="og:image" content="${url.origin}${x && x.logo ? "/api/img/" + x.logo : "/social-card.png"}"><meta http-equiv="refresh" content="0;url=${to}"></head><body style="font:18px system-ui;padding:15vh 20px;text-align:center"><a href="${to}">${e(name)}</a></body></html>`, { headers: { "content-type": "text/html; charset=utf-8", "x-robots-tag": "noindex", "cache-control": "no-store" } });
}
