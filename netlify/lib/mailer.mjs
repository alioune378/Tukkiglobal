// The one door to the email service (Resend). Closed until RESEND_API_KEY, MAIL_FROM and MAIL_POSTAL exist in Netlify:
// the postal address is required by law in messages people subscribe to (CAN-SPAM in the US, CASL in Canada). Who gets what is decided in alerts.mjs.
import { norm } from "./core.mjs";
const e = s => String(s ?? "").replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`), PER = { hour: 2000, month: 12, year: 1 };
export const jobFits = (j, f) => { const t = norm([j.name, j.employer, JSON.stringify(j.desc), j.langs_req, j.langs_plus].join(" "));
  return (!f.keyword || norm(f.keyword).split(/\s+/).every(w => t.includes(w))) && (!f.country || j.country === f.country) && (!f.city || norm(j.city) === norm(f.city)) && (!f.industry || j.industry === f.industry) && (!f.jobtype || j.jobtype === f.jobtype) && (!f.experience || j.experience === f.experience)
    && (!f.langs || norm(f.langs).split(/[^a-z]+/).filter(Boolean).some(w => norm((j.langs_req || "") + " " + (j.langs_plus || "")).includes(w))) && (!+f.pay_min || !f.pay_per || (j.pay_min && j.pay_min * PER[j.pay_per] >= +f.pay_min * PER[f.pay_per])); };

// Official jobs use other field names: same alert, same rules.
const asJob = x => { const m = /([\d,.]+)(?:–\D*([\d,.]+))? \/ (hour|year)/.exec(x.pay || ""); return { name: [x.t.en && x.t.en.title, x.t.fr && x.t.fr.title].join(" "), employer: x.org, desc: [x.t.en && x.t.en.sum, x.t.fr && x.t.fr.sum].join(" "), langs_req: x.langs, country: x.country, city: x.city, industry: x.ind, jobtype: x.jt, pay_min: m && +(m[2] || m[1]).replace(/,/g, ""), pay_per: m && m[3] }; };
export const officialFits = (x, f) => jobFits(asJob(x), { ...f, experience: "" }) && (!f.experience || !x.lvl || (x.lvl === "entry") === ["none", "some"].includes(f.experience)) && (!f.keyword || norm(f.keyword).split(/\s+/).some(w => norm(asJob(x).name).includes(w)));

export const mailReady = env => !!(env.RESEND_API_KEY && env.MAIL_FROM && env.MAIL_POSTAL);
export function makeMailer({ env, site, fetch: f = fetch }) {
  const on = mailReady(env);
  // idem: the service refuses to send the same message twice within a day, even if our own note of it was lost.
  async function send({ to, subject, html, text, stop, idem }) { if (!on) return { ok: false };
    const post = x => x.replaceAll("{{POSTAL}}", x === html ? e(env.MAIL_POSTAL) : env.MAIL_POSTAL), r = await f("https://api.resend.com/emails", { method: "POST", signal: AbortSignal.timeout(8000), headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, "content-type": "application/json", ...(idem ? { "idempotency-key": idem } : {}) }, body: JSON.stringify({ from: env.MAIL_FROM, to: [to], subject, html: post(html), ...(text ? { text: post(text) } : {}), ...(stop ? { headers: { "List-Unsubscribe": `<${stop}>`, "List-Unsubscribe-Post": "List-Unsubscribe=One-Click" } } : {}) }) });
    if (!r.ok) console.error("mail", r.status); return { ok: r.ok, err: r.ok ? "" : "HTTP " + r.status }; }
  const notify = async (what, r) => { const to = r.priv && r.priv.owner_email; if (!on || !to || r.kind === "reply") return; const fr = r.lang === "fr", id = r.kind === "claim" ? r.target : r.id;
    await send({ to, subject: fr ? "Votre publication est en ligne" : "You are live on My African Network", html: `<div style="font:16px/1.5 Arial,sans-serif;color:#1a1a1a;max-width:560px"><p>${fr ? "C’est en ligne :" : "It is live:"} <a href="${site}/b/${id}">${e(r.title)}</a></p><p style="font-size:13px;color:#4B5550">My African Network, {{POSTAL}}</p></div>` }).catch(console.error); };
  return { on, send, notify };
}
