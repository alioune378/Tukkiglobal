// Email alerts and the weekly digest. Does nothing until RESEND_API_KEY and MAIL_FROM exist in Netlify.
// Every address is confirmed by its owner first, and every message carries an unsubscribe link.
import { norm } from "./core.mjs";
const e = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), PER = { hour: 2000, month: 12, year: 1 };
export const jobFits = (j, f) => { const t = norm([j.name, j.employer, JSON.stringify(j.desc), j.langs_req, j.langs_plus].join(" "));
  return (!f.keyword || norm(f.keyword).split(/\s+/).every(w => t.includes(w))) && (!f.country || j.country === f.country) && (!f.city || norm(j.city) === norm(f.city)) && (!f.industry || j.industry === f.industry) && (!f.jobtype || j.jobtype === f.jobtype) && (!f.experience || j.experience === f.experience)
    && (!f.langs || norm(f.langs).split(/[^a-z]+/).filter(Boolean).some(w => norm((j.langs_req || "") + " " + (j.langs_plus || "")).includes(w))) && (!+f.pay_min || !f.pay_per || (j.pay_min && j.pay_min * PER[j.pay_per] >= +f.pay_min * PER[f.pay_per])); };

// Official jobs use other field names: same alert, same rules.
const asJob = x => { const m = /([\d,.]+)(?:–\D*([\d,.]+))? \/ (hour|year)/.exec(x.pay || ""); return { name: [x.t.en && x.t.en.title, x.t.fr && x.t.fr.title].join(" "), employer: x.org, desc: [x.t.en && x.t.en.sum, x.t.fr && x.t.fr.sum].join(" "), langs_req: x.langs, country: x.country, city: x.city, industry: x.ind, jobtype: x.jt, pay_min: m && +(m[2] || m[1]).replace(/,/g, ""), pay_per: m && m[3] }; };
export const officialFits = (x, f) => jobFits(asJob(x), { ...f, experience: "" }) && (!f.experience || !x.lvl || (x.lvl === "entry") === ["none", "some"].includes(f.experience)) && (!f.keyword || norm(f.keyword).split(/\s+/).some(w => norm(asJob(x).name).includes(w)));

export function makeMailer({ env, site, fetch: f = fetch }) {
  const on = !!(env.RESEND_API_KEY && env.MAIL_FROM);
  async function send(to, subject, html, stop) { if (!on) return false;
    const r = await f("https://api.resend.com/emails", { method: "POST", headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json" }, body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html: `<div style="font:16px/1.5 Arial,sans-serif;color:#101010;max-width:560px">${html}</div>`, ...(stop ? { headers: { "List-Unsubscribe": `<${stop}>` } } : {}) }) });
    if (!r.ok) console.error("mail", r.status); return r.ok; }
  const notify = async (what, r) => { const to = r.priv && r.priv.owner_email; if (!on || !to || r.kind === "reply") return; const fr = r.lang === "fr", id = r.kind === "claim" ? r.target : r.id;
    await send(to, fr ? "Votre publication est en ligne" : "You are live on My African Network", `<p>${fr ? "C’est en ligne :" : "It is live:"} <a href="${site}/b/${id}">${e(r.title)}</a></p>`).catch(console.error); };
  const row = x => `<li style="margin:8px 0"><a href="${site}/b/${x.id}" style="color:#0B3D2C;font-weight:bold">${e(x.name)}</a><br>${e([x.employer || x.org || x.first, x.pay, x.date, x.city].filter(Boolean).join(" · "))}</li>`;
  async function run(core, store, now, intel) {
    if (!on) return { sent: 0, off: true }; let sent = 0; const items = (await core.live()).items, news = intel ? await intel.items() : [], day = now.toISOString().slice(0, 10), week = new Date(now - 7 * 864e5).toISOString().slice(0, 10), soon = new Date(+now + 14 * 864e5).toISOString().slice(0, 10);
    for (const s of await core.all("sub/")) { try {
      const fr = s.lang === "fr", q = `?i=${s.id}&k=${s.token}`, stop = `${site}/api/stop${q}`, foot = `<p style="font-size:13px;color:#5a5d5a"><a href="${stop}">${fr ? "Me désabonner" : "Unsubscribe"}</a></p>`;
      if (!s.confirmed) { if (!s.asked && await send(s.email, fr ? "Confirmez votre abonnement" : "Please confirm your subscription", `<p>${fr ? "Vous avez demandé des messages de My African Network. Confirmez votre adresse :" : "You asked for messages from My African Network. Confirm your address:"}</p><p><a href="${site}/api/confirm${q}">${fr ? "Confirmer" : "Confirm"}</a></p><p>${fr ? "Si ce n’est pas vous, ignorez ce message." : "If this was not you, ignore this message."}</p>`)) { s.asked = day; await store.set("sub/" + s.id, s); sent++; } continue; }
      let l = [];
      if (s.kind === "alert") l = items.filter(x => x.kind === "job" && x.screened_on >= (s.last || s.on.slice(0, 10)) && !(s.seen || []).includes(x.id) && jobFits(x, s.f));
      else if (now.getUTCDay() === 5 && s.last !== day) l = items.filter(x => x.country === s.f.country && norm(x.city) === norm(s.f.city) && x.kind !== "claimed" && (x.kind === "event" ? x.date <= soon : x.screened_on >= week));
      const inf = s.kind === "alert" ? news.filter(x => x.cat === "jobs" && x.first >= (s.last || s.on.slice(0, 10)) && !(s.seen || []).includes(x.id) && officialFits(x, s.f)).slice(0, 12) : s.kind === "digest" && now.getUTCDay() === 5 && s.last !== day ? news.filter(x => x.country === s.f.country && (!x.city || norm(x.city) === norm(s.f.city)) && (x.first >= week || (x.deadline && x.deadline <= soon) || (x.date && x.date <= soon))).slice(0, 12) : [];
      const il = inf.map(x => { const t = x.t[s.lang] || x.t.en || x.t.fr; return `<li style="margin:8px 0"><a href="${e(t.url || x.url)}" style="color:#0B3D2C;font-weight:bold">${e(t.title)}</a><br>${e([x.org, x.city, x.date, x.deadline && (fr ? "date limite " : "deadline ") + x.deadline].filter(Boolean).join(" · "))}</li>`; }).join("");
      if ((l.length || il) && await send(s.email, s.kind === "alert" ? (fr ? "Nouveaux emplois pour vous" : "New jobs for you") : `My African Network Weekly · ${s.f.city}`, `<ul style="padding-left:18px">${l.slice(0, 20).map(row).join("")}</ul>${il ? `<h3>${fr ? "Sources officielles" : "From official sources"}</h3><ul style="padding-left:18px">${il}</ul>` : ""}${foot}`, stop)) { s.last = day; if (s.kind === "alert") s.seen = [...(s.seen || []), ...l.map(x => x.id), ...inf.map(x => x.id)].slice(-300); await store.set("sub/" + s.id, s); sent++; }
    } catch (err) { console.error("mail", err.message); } }
    return { sent };
  }
  return { on, send, notify, run };
}
