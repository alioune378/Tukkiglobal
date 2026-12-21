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
EV_TYPES = {"cultural", "networking", "religious", "education", "family"}
REGULATED = {"realestate", "health", "construction", "pro"}
ALLOWED = {"id", "kind", "cat", "type", "name", "desc", "services", "country", "city", "area", "address", "langs", "contact",
           "hours", "licence", "screened_on", "consent_on", "founder_related", "date", "time", "venue", "org", "price", "link"}
CONTACT = {"whatsapp", "phone", "email", "website", "instagram", "facebook"}
PRIVATE_HINT = re.compile(r"owner|neq|private|personal|consent_text|notes", re.I)
BLOCKED_WORDS = re.compile(r"\b(visa|immigration consult|loan|prêt|crédit rapide|invest(ment|issement)|transfert d.argent|money transfer|donat|collecte de fonds|fundrais)", re.I)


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
        if x.get("kind") not in ("biz", "org", "event"):
            errs.append(f"{tag}: kind must be biz, org or event")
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
        if x.get("cat") in REGULATED and not x.get("licence"):
            errs.append(f"{tag}: regulated category needs the public licence or registration number")
        for k in ("name", "country", "city", "screened_on", "consent_on") + (("langs",) if x.get("kind") != "event" else ()):
            if not x.get(k):
                errs.append(f"{tag}: '{k}' is required")
        if not isinstance(x.get("desc"), dict) or not any(x["desc"].get(l) for l in ("en", "fr")):
            errs.append(f"{tag}: desc needs en and/or fr")
        c = x.get("contact") or {}
        if x.get("kind") != "event" and not any(c.get(k) for k in CONTACT):
            errs.append(f"{tag}: at least one public contact")
        for k, v in c.items():
            if k not in CONTACT:
                errs.append(f"{tag}: contact '{k}' not allowed")
            elif k in ("website", "instagram", "facebook") and not str(v).startswith("https://"):
                errs.append(f"{tag}: {k} must be an https link")
            elif k in ("whatsapp", "phone") and not re.fullmatch(r"\+\d{8,15}", str(v)):
                errs.append(f"{tag}: {k} must be in international format, e.g. +15145551234")
            elif k == "email" and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", str(v)):
                errs.append(f"{tag}: email looks wrong")
        for k in ("screened_on", "consent_on"):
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
    print(f"ok  {len(ls)} screened listings")
