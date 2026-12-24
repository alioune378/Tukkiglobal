#!/usr/bin/env python3
"""Screened directory listings (pilot: added by hand after screening).

  python3 tools/listings.py            # validate content/listings/*.json

Each listing holds PUBLIC fields only (the repository is public): name, category, description,
services, city/area, optional address, languages, public contacts, optional hours, plus the
screening date and the consent date. Private data (owner, NEQ, private phone/email, consent
messages) is refused here and stays in the founder's records.
"""
import json, pathlib, re, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
DIR = ROOT / "content" / "listings"
BIZ_CATS = {"grocery", "restaurant", "beauty", "fashion", "pro", "construction", "realestate", "travel", "health", "training", "tech", "other"}
ORG_TYPES = {"student", "professional", "cultural", "worship", "charity", "support", "education"}
EV_TYPES = {"cultural", "networking", "religious", "education", "family", "fundraiser"}
REGULATED = {"realestate", "health", "construction", "pro"}
ALLOWED = {"first", "apply", "elig", "comp", "industry", "experience", "pay_min", "pay_per", "source_id", "added_on", "id", "kind", "cat", "type", "name", "desc", "services", "country", "city", "area", "address", "langs", "contact",
           "hours", "licence", "screened_on", "consent_on", "founder_related", "date", "time", "venue", "org", "price", "link",
           "status", "checked_on", "employer", "jobtype", "pay", "schedule", "langs_req", "langs_plus", "expires"}
CONTACT = {"whatsapp", "phone", "email", "website", "instagram", "facebook", "link"}
INDUSTRIES = {"food", "retail", "beauty", "care", "logistics", "trades", "office", "tech", "education", "clean", "other"}
EXPERIENCE = {"none", "some", "mid", "senior"}
OPPS = {"contract", "space", "partnership", "supplier", "scholarship", "mentorship", "training"}
ASKS = {"recommend", "connect", "service", "mentor", "business", "other"}
JOB_TYPES = {"fulltime", "parttime", "temporary", "contract"}
JOB_CITIES = {("New York", "US"), ("Houston", "US"), ("Montréal", "CA"), ("Laval", "CA"), ("Paris", "FR"), ("London", "GB")}
JOB_BLOCKED = re.compile(r"\b(only|uniquement|seulement)\b.{0,25}\b(senegal|sénégal|african|africain|muslim|musulman|christian|chrétien|nationals?|citizens?|men|women|hommes|femmes)|nationalit[yé]|application fee|frais (d.inscription|de dossier|de candidature)|pay to apply|deposit", re.I)
PRIVATE_HINT = re.compile(r"owner|neq|private|personal|consent_text|notes", re.I)
BLOCKED_WORDS = re.compile(r"\b(visa|immigration consult|loan|prêt|crédit rapide|invest(ment|issement)|transfert d.argent|money transfer|donat(e|ion|ing)|collecte de fonds|fundrais)", re.I)


def load(path=None):
    files = [pathlib.Path(path)] if path else sorted(DIR.glob("*.json"))
    out = []
    for f in files:
        out += json.loads(f.read_text(encoding="utf-8"))["listings"]
    return out


def validate(listings):
    errs, ids = [], set()
    today = datetime.date.today() + datetime.timedelta(days=1)   # submissions are stamped in UTC
    for x in listings:
        tag = x.get("id", "?")
        for k in x:
            if k not in ALLOWED or PRIVATE_HINT.search(k):
                errs.append(f"{tag}: field '{k}' not allowed (public fields only; private data stays out of the repository)")
        if not re.fullmatch(r"[a-z0-9-]{3,60}", tag):
            errs.append(f"{tag}: id must be a lowercase slug")
        if tag in ids:
            errs.append(f"{tag}: duplicate id")
        ids.add(tag)
        if x.get("kind") not in ("biz", "org", "event", "job", "opp", "ask"):
            errs.append(f"{tag}: kind must be biz, org, event, job, opp or ask")
        if x.get("kind") == "job":
            if x.get("jobtype") not in JOB_TYPES:
                errs.append(f"{tag}: unknown job type {x.get('jobtype')}")
            for k in ("employer", "pay", "expires"):
                if not x.get(k):
                    errs.append(f"{tag}: job needs '{k}'")
            if x.get("industry") not in INDUSTRIES or x.get("experience") not in EXPERIENCE:
                errs.append(f"{tag}: job needs a known industry and experience level")
            if x.get("pay_min") is not None and (not isinstance(x["pay_min"], (int, float)) or x.get("pay_per") not in ("hour", "month", "year")):
                errs.append(f"{tag}: pay_min is a number with pay_per hour, month or year")
            try:
                if (datetime.date.fromisoformat(x.get("expires", "")) - datetime.date.fromisoformat(x.get("screened_on", ""))).days > 61:
                    errs.append(f"{tag}: a job posting runs 60 days at most")
            except ValueError:
                errs.append(f"{tag}: expires must be YYYY-MM-DD")
            if JOB_BLOCKED.search(json.dumps([x.get("name"), x.get("desc"), x.get("langs_req"), x.get("langs_plus")], ensure_ascii=False)):
                errs.append(f"{tag}: discriminatory restriction or candidate fee: not allowed")
        if x.get("kind") == "opp" and (x.get("type") not in OPPS or not x.get("expires") or not x.get("apply")):
            errs.append(f"{tag}: an opportunity needs a known type, an end date and a way to apply")
        if x.get("kind") == "ask":
            if x.get("type") not in ASKS or not x.get("first") or x.get("contact"):
                errs.append(f"{tag}: a community request needs a type and a first name, and never carries a contact")
        if x.get("kind") == "event":
            if x.get("type") not in EV_TYPES:
                errs.append(f"{tag}: unknown event type {x.get('type')}")
            for k in ("date", "venue", "org"):
                if not x.get(k):
                    errs.append(f"{tag}: event needs '{k}'")
            if x.get("link") and not str(x["link"]).startswith("https://"):
                errs.append(f"{tag}: link must be https")
        if x.get("kind") == "biz" and x.get("cat") not in BIZ_CATS:
            errs.append(f"{tag}: unknown category {x.get('cat')}")
        if x.get("kind") == "org" and x.get("type") not in ORG_TYPES:
            errs.append(f"{tag}: unknown organization type {x.get('type')}")
        if x.get("cat") in REGULATED and not x.get("licence") and x.get("status") != "unconfirmed":
            errs.append(f"{tag}: regulated category needs the public licence or registration number")
        # status "public": added from public information; the owner has not joined. It must never look
        # screened or consented, and needs a way to reach or find the business.
        # status "unconfirmed": published at the founder's decision (22 Dec 2026) before anyone checked it. It carries
        # added_on, never checked_on, and no website link until someone has opened the site.
        raw = x.get("status") == "unconfirmed"
        public = raw or x.get("status") == "public"
        when = "added_on" if raw else "checked_on"
        if raw and (x.get("checked_on") or (x.get("contact") or {}).get("website")):
            errs.append(f"{tag}: an unconfirmed listing has no checked_on and no unopened website link")
        if x.get("status") not in (None, "public", "unconfirmed"):
            errs.append(f"{tag}: unknown status {x.get('status')}")
        if public and (x.get("kind") != "biz" or x.get("screened_on") or x.get("consent_on")):
            errs.append(f"{tag}: a public listing is a business and cannot carry screening or consent dates")
        for k in ("name", "country", "city") + ((when,) if public else ("screened_on", "consent_on")) + (("langs",) if x.get("kind") in ("biz", "org") and not public else ()):
            if not x.get(k):
                errs.append(f"{tag}: '{k}' is required")
        if not isinstance(x.get("desc"), dict) or not any(x["desc"].get(l) for l in ("en", "fr")):
            errs.append(f"{tag}: desc needs en and/or fr")
        c = x.get("contact") or {}
        if x.get("kind") not in ("event", "opp", "ask") and not any(c.get(k) for k in CONTACT) and not (public and x.get("address")):
            errs.append(f"{tag}: at least one public contact")
        for k, v in c.items():
            if k not in CONTACT:
                errs.append(f"{tag}: contact '{k}' not allowed")
            elif k in ("website", "instagram", "facebook", "link") and not str(v).startswith("https://"):
                errs.append(f"{tag}: {k} must be an https link")
            elif k in ("whatsapp", "phone") and not re.fullmatch(r"\+\d{8,15}", str(v)):
                errs.append(f"{tag}: {k} must be in international format, e.g. +15145551234")
            elif k == "email" and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", str(v)):
                errs.append(f"{tag}: email looks wrong")
        for k in ((when,) if public else ("screened_on", "consent_on")):
            try:
                if datetime.date.fromisoformat(x.get(k, "")) > today:
                    errs.append(f"{tag}: {k} is in the future")
            except ValueError:
                errs.append(f"{tag}: {k} must be YYYY-MM-DD")
        text = json.dumps([x.get("name"), x.get("desc"), x.get("services")], ensure_ascii=False)
        if BLOCKED_WORDS.search(text):
            errs.append(f"{tag}: blocked category in this phase (visas, loans, investments, money transfer, fundraising)")
    if errs:
        raise SystemExit("\n".join(errs))
    return listings


if __name__ == "__main__":
    ls = validate(load(sys.argv[1] if len(sys.argv) > 1 else None))
    pub = sum(x.get("status") == "public" for x in ls)
    raw = sum(x.get("status") == "unconfirmed" for x in ls)
    print(f"ok  {len(ls) - pub - raw} screened listings, {pub} public listings, {raw} unconfirmed listings")
