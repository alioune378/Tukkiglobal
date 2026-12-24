// What each outside service really costs us: calls counted per calendar month and per day, before each call, so failures count too.
// use/<id> {mo, n, day, dn, bad, last, ok, err, first, prev}. Storage has no atomic add, so two calls at the same instant can count as one.
export function makeMeter({ store, clock = () => new Date() }) {
  const day = () => clock().toISOString().slice(0, 10);
  const read = async id => { const u = await store.get("use/" + id) || {}, d = day(), mo = d.slice(0, 7), o = u.mo === mo ? { ...u } : { mo, n: 0, bad: 0, first: u.first, ok: u.ok, prev: u.mo ? { mo: u.mo, n: u.n } : undefined }; if (o.day !== d) { o.day = d; o.dn = 0; } return o; };
  const start = async (id, n = 1) => { const u = await read(id); u.n += n; u.dn += n; u.last = clock().toISOString(); u.first = u.first || day(); await store.set("use/" + id, u); };
  const end = async (id, err) => { const u = await read(id); if (err) { u.bad = (u.bad || 0) + 1; u.err = String(err).slice(0, 80); } else { u.ok = clock().toISOString(); delete u.err; } await store.set("use/" + id, u); };
  return { read, start, end };
}
