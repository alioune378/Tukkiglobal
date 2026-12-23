#!/usr/bin/env python3
"""Publish an APPROVED founding-partner submission (Netlify Forms) as a public profile.

  python3 tools/listing_from_submission.py SUBMISSION.json [--founder-related] [--id slug]

SUBMISSION.json = one submission as Netlify returns it ({"id", "created_at", "form_name", "data": {...}}).
Also handles job postings (partner-job → content/listings/jobs-pilot.json).
Run only after the founder has screened and approved it. Copies PUBLIC fields only into
content/listings/montreal-laval-pilot.json: private fields (owner name, role, phone, email, NEQ,
registration, how they heard, consent record) stay in Netlify and never enter the repository.
The address is copied only if the owner ticked "show this address". Validates before writing.
"""
import argparse, datetime, json, pathlib, re, sys, unicodedata
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import listings as L

FILE = ROOT / "content" / "listings" / "montreal-laval-pilot.json"
KIND = {"partner-business": "biz", "partner-organization": "org", "partner-event": "event", "partner-job": "job", "partner-opportunity": "opp", "partner-request": "ask"}
COMMUNITY_FILE = ROOT / "content" / "listings" / "community.json"
JOBS_FILE = ROOT / "content" / "listings" / "jobs-pilot.json"

ap = argparse.ArgumentParser()
ap.add_argument("submission"); ap.add_argument("--founder-related", action="store_true"); ap.add_argument("--id")
a = ap.parse_args()
sub = json.loads(pathlib.Path(a.submission).read_text(encoding="utf-8"))
form = sub.get("form_name") or sub.get("data", {}).get("form-name")
d = sub["data"]
if form not in KIND:
    sys.exit(f"not a partner profile form: {form}")
if d.get("consent") != "yes":
    sys.exit("no consent in this submission: cannot publish")
kind, lang = KIND[form], d.get("lang", "fr")
clean = lambda v: (v or "").strip()
ascii_slug = lambda v: re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFD", clean(v).lower()).encode("ascii", "ignore").decode()).strip("-")
slug = a.id or (ascii_slug(d["name"])[:50] if ascii_slug(d.get("city")) in ascii_slug(d["name"]) else ascii_slug(d["name"])[:44] + "-" + ascii_slug(d.get("city")))
if form == "partner-job" and not a.id:
    slug = (ascii_slug(d.get("employer"))[:22] + "-" + ascii_slug(d["name"])[:22] + "-" + ascii_slug(d.get("city"))).strip("-")
lines = lambda v: [x.strip() for x in re.split(r"[,;\n]", clean(v)) if x.strip()][:8]
phone = lambda v: re.sub(r"[\s().-]", "", clean(v)) or None
x = {"id": slug, "kind": kind, "name": clean(d["name"]), "desc": {lang: clean(d["desc"])}, "country": d.get("country", "CA"), "city": clean(d["city"])}
if kind == "biz":
    x["cat"] = d["category"]
    if lines(d.get("services")): x["services"] = {lang: lines(d.get("services"))}
    if clean(d.get("licence")): x["licence"] = clean(d["licence"])
    if clean(d.get("hours")): x["hours"] = {lang: clean(d["hours"])}
if kind == "org":
    x["type"] = d["type"]
    if lines(d.get("activities")): x["services"] = {lang: lines(d.get("activities"))}
if kind == "job":
    x["country"] = d.get("country") or ""
    x.update({"employer": clean(d["employer"]), "jobtype": d["jobtype"], "pay": clean(d["pay"]), "expires": d["expiry"]})
    x.update({"industry": d.get("industry"), "experience": d.get("experience")})
    if clean(d.get("pay_min")) and d.get("pay_per"): x.update({"pay_min": float(d["pay_min"]), "pay_per": d["pay_per"]})
    for k in ("schedule", "langs_req", "langs_plus"):
        if clean(d.get(k)): x[k] = clean(d[k])
if kind == "opp":
    x.update({"type": d["type"], "expires": d["expiry"], "apply": clean(d["apply"])})
    for k in ("elig", "comp"):
        if clean(d.get(k)): x[k] = clean(d[k])
if kind == "ask":
    x.update({"type": d["type"], "first": clean(d["first"]).split(" ")[0]})   # the email stays in Netlify
if kind == "event":
    x.update({"type": d["type"], "date": d["date"], "venue": clean(d["venue"]), "org": clean(d["org"])})
    for k in ("time", "price", "link"):
        if clean(d.get(k)): x[k] = clean(d[k])
if clean(d.get("area")): x["area"] = clean(d["area"])
if clean(d.get("address")) and d.get("address_public") == "yes": x["address"] = clean(d["address"])
if clean(d.get("langs")): x["langs"] = clean(d["langs"])
contact = {k: v for k, v in {"whatsapp": phone(d.get("whatsapp")), "phone": phone(d.get("phone")), "email": clean(d.get("email_public")) or None,
           "website": clean(d.get("website")) or None, "instagram": clean(d.get("instagram")) or None, "facebook": clean(d.get("facebook")) or None,
           "link": (clean(d.get("link")) or None) if kind == "job" else None}.items() if v}
if contact: x["contact"] = contact
x.update({"screened_on": max(datetime.date.today().isoformat(), sub["created_at"][:10]), "consent_on": sub["created_at"][:10], "founder_related": a.founder_related})
if kind == "job":
    FILE = JOBS_FILE
    if not FILE.exists(): FILE.write_text(json.dumps({"note": "Screened job postings. PUBLIC FIELDS ONLY: employer contact person, registration number and consent records stay in Netlify.", "listings": []}, indent=2) + "\n", encoding="utf-8")
if kind in ("opp", "ask"):
    FILE = COMMUNITY_FILE
    if not FILE.exists(): FILE.write_text(json.dumps({"note": "Reviewed opportunities and community requests. PUBLIC FIELDS ONLY: emails and full names stay in Netlify.", "listings": []}, indent=2) + "\n", encoding="utf-8")
store = json.loads(FILE.read_text(encoding="utf-8"))
if any(l["id"] == x["id"] for l in L.load()):
    sys.exit(f"{x['id']} already published (use --id to choose another, or edit the file)")
L.validate(L.load() + [x])
store["listings"].append(x)
FILE.write_text(json.dumps(store, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f"published {x['id']} ({kind}); private fields left in Netlify")
