#!/usr/bin/env python3
"""Import the founder's directory workbook: load, check, queue for review, publish approved rows only.

The repository is public, so unreviewed rows never go into it. The review queue is written to a private
CSV outside the repository; only rows a person marked "publish" reach content/listings/public-directory.json.

  python3 tools/import_directory.py queue   Directory.xlsx /private/queue.csv
  python3 tools/import_directory.py seed    /private/queue.csv 2026-12-22   (every new row, as "unconfirmed")
  python3 tools/import_directory.py publish /private/queue.csv        (then: python3 tools/listings.py)

In the queue, fill: decision = publish | hold | reject, checked_on = YYYY-MM-DD, website_ok = yes when the
site was opened and is really this business. Rows are matched on business_id: running it again updates, never
duplicates. Logo and photo candidates, ownership guesses and ratings are never published.
"""
import collections, csv, datetime, json, pathlib, re, sys, unicodedata

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "content/listings/public-directory.json"
CATS = {"Restaurants & catering": "restaurant", "Groceries & markets": "grocery", "Beauty & hair": "beauty",
        "Fashion & retail": "fashion", "Shipping & travel": "travel", "Health & wellness": "health",
        "Professional & other services": "pro"}
METRO = {"Washington DC": "Washington", "Montreal": "Montréal", "Dallas-Fort Worth": "Dallas", "Minneapolis–St. Paul": "Minneapolis"}
DESC = {"restaurant": ("African food: restaurant or caterer.", "Cuisine africaine : restaurant ou traiteur."),
        "grocery": ("African grocery store.", "Épicerie africaine."),
        "beauty": ("African and Afro hair and beauty.", "Coiffure et beauté africaines et afro."),
        "fashion": ("African fashion, fabrics or gifts.", "Mode, tissus ou cadeaux africains."),
        "travel": ("Shipping and travel services to Africa.", "Expédition et voyages vers l’Afrique."),
        "other": ("Business serving African communities.", "Entreprise au service des communautés africaines.")}
AFRICAN = re.compile(r"afr|nigeri|ghan|s[eé]n[eé]gal|ethiop|[eé]thiopi|eritre|[eé]rythr|somali|congo|camer|ivoir|mali\b|togo|b[eé]nin|kenya|naija|lagos|accra|kumasi|habesha|injera|jollof|suya|guin|gambi|liberia|sierra", re.I)
RISKY = re.compile(r"immigra|visa\b|money transfer|loan|insurance|tax |tax$|auto auction|invest", re.I)
OUT = ["priority", "flags", "decision", "checked_on", "website_ok", "notes", "business_id", "business_name", "metro", "country_code",
       "cat", "address", "phone", "email", "website_url", "instagram_url", "facebook_url", "services", "opening_hours", "source_type", "source_url", "map_url"]


def norm(s): return re.sub(r"\W+", "", unicodedata.normalize("NFKD", s or "").encode("ascii", "ignore").decode().lower())
def digits(s): return re.sub(r"\D", "", s or "")[-9:]


def queue(book, out):
    import openpyxl
    out = pathlib.Path(out).resolve()
    if ROOT in out.parents:
        raise SystemExit("write the queue outside the repository: the repository is public")
    rows = openpyxl.load_workbook(book, read_only=True, data_only=True)["Directory"].iter_rows(values_only=True)
    head = next(rows)
    recs = [dict(zip(head, r)) for r in rows if r and r[0]]
    if len({r["business_id"] for r in recs}) != len(recs):
        raise SystemExit("duplicate business_id in the workbook")
    live = json.loads(PUBLIC.read_text(encoding="utf-8"))["listings"]
    res = []
    for r in recs:
        f, name, addr, tel = [], norm(r["business_name"]), norm(r["address"]), digits(r["phone"])
        for x in live:
            tels = {digits(x["contact"].get(k)) for k in ("phone", "whatsapp")} - {""}
            a = norm(x.get("address"))
            if x.get("source_id") == r["business_id"] or tel and tel in tels or a and a[:12] in addr or not a and norm(x["name"])[:14] == name[:14] and METRO.get(r["metro"], r["metro"]) == x["city"]:
                f.append("already live or same shop: " + x["id"])
                break
        cat = CATS.get(r["category"], "other")
        if cat in ("health", "pro"): f.append("regulated category: licence needed, or correct the category")
        if RISKY.search(f'{r["business_name"]} {r["services"]}'): f.append("service type to check (immigration, tax, insurance, money)")
        if r["source_type"] == "Local listing / map lookup": f.append("only source is a Google Maps lookup")
        if not AFRICAN.search(f'{r["business_name"]} {r["services"]}'): f.append("no African link visible in name or services")
        if r["website_url"] and re.search(r"/(privacy|policies|terms|contact|about)", r["website_url"], re.I): f.append("website link is an inner page")
        dup, reg = any("already" in x for x in f), any("regulated" in x or "service type" in x for x in f)
        pr = "D already live" if dup else "C extra care" if reg or len(f) > 1 else "A website to open" if r["source_type"] == "Matched business website" else "B needs a second source"
        res.append({**r, "priority": pr, "flags": "; ".join(f), "decision": "", "checked_on": "", "website_ok": "", "notes": "", "cat": cat})
    res.sort(key=lambda r: (r["priority"], r["metro"], r["business_name"]))
    with open(out, "w", newline="", encoding="utf-8-sig") as fh:
        w = csv.DictWriter(fh, OUT, extrasaction="ignore"); w.writeheader(); w.writerows(res)
    print(len(res), "rows queued, 0 published"); print(dict(collections.Counter(r["priority"] for r in res)))
    print(dict(collections.Counter(x.split(":")[0] for r in res for x in r["flags"].split("; ") if x)))


# Fixes read off the rows themselves: the workbook's category did not match the listed services.
RECAT = {"MAN-BIZ-0331": "beauty", "MAN-BIZ-0483": "grocery", "MAN-BIZ-0237": "grocery", "MAN-BIZ-0023": "beauty",
         "MAN-BIZ-0106": "other", "MAN-BIZ-0107": "beauty", "MAN-BIZ-0108": "other", "MAN-BIZ-0066": "other",
         "MAN-BIZ-0175": "other", "MAN-BIZ-0122": "pro"}
HOLD = {"MAN-BIZ-0338": "same shop as Africa Supermarket (0327)", "MAN-BIZ-0337": "money transfer: not listed on the site in this phase"}
NO_STREET = {"MAN-BIZ-0104": "Bronx, NY"}   # an apartment number: likely a home
TAGS = {"African goods store": ("African goods", "Produits africains"), "African restaurant": ("African food", "Cuisine africaine"),
        "West African restaurant": ("West African food", "Cuisine ouest-africaine"), "East African restaurant": ("East African food", "Cuisine est-africaine"),
        "Ethiopian restaurant": ("Ethiopian food", "Cuisine éthiopienne"), "Eritrean restaurant": ("Eritrean food", "Cuisine érythréenne"),
        "South African restaurant": ("South African food", "Cuisine sud-africaine"), "Caribbean restaurant": ("Caribbean food", "Cuisine caribéenne"),
        "Caterer": ("Catering", "Traiteur"), "Catering food and drink supplier": ("Catering", "Traiteur"), "Takeout Restaurant": ("Takeout", "À emporter"),
        "Halal restaurant": ("Halal food", "Cuisine halal"), "Vegetarian restaurant": ("Vegetarian options", "Options végétariennes"), "Vegan restaurant": ("Vegan options", "Options véganes"),
        "Grocery store": ("Groceries", "Épicerie"), "Supermarket": ("Groceries", "Épicerie"), "Butcher shop": ("Butcher", "Boucherie"), "Frozen food store": ("Frozen food", "Produits surgelés"),
        "Spice store": ("Spices", "Épices"), "Seafood market": ("Fish and seafood", "Poissons et fruits de mer"), "Bakery": ("Bakery", "Boulangerie"),
        "Hair salon": ("Hair salon", "Salon de coiffure"), "Hairdresser": ("Hair salon", "Salon de coiffure"), "Hair extension technician": ("Hair extensions", "Extensions capillaires"),
        "Hair extensions supplier": ("Hair extensions", "Extensions capillaires"), "Beauty salon": ("Beauty salon", "Salon de beauté"), "Beauty supply store": ("Beauty products", "Produits de beauté"),
        "Cosmetics store": ("Beauty products", "Produits de beauté"), "Wig shop": ("Wigs", "Perruques"), "Loctician service": ("Locs", "Locks"), "Make-up artist": ("Make-up", "Maquillage"),
        "Barber shop": ("Barber", "Barbier"), "Nail salon": ("Nails", "Manucure"), "Clothing store": ("Clothing", "Vêtements"), "Boutique": ("Clothing", "Vêtements"),
        "Fabric store": ("Fabrics", "Tissus"), "Fabric wholesaler": ("Fabrics", "Tissus"), "Tailor": ("Tailoring", "Couture"), "Custom tailor": ("Tailoring", "Couture"),
        "Clothing alteration service": ("Alterations", "Retouches"), "Jewelry store": ("Jewelry", "Bijoux"), "Gift shop": ("Gifts", "Cadeaux"), "Art gallery": ("Art", "Art"),
        "Book store": ("Books", "Livres"), "Shipping service": ("Shipping", "Expédition"), "Freight forwarding service": ("Freight", "Fret"), "Logistics service": ("Logistics", "Logistique"),
        "Vehicle shipping agent": ("Vehicle shipping", "Expédition de véhicules"), "Travel agency": ("Travel agency", "Agence de voyages"), "Event planner": ("Event planning", "Organisation d’événements"),
        "Wedding planner": ("Wedding planning", "Organisation de mariages"), "Event venue": ("Event space", "Salle d’événements"), "Accounting firm": ("Accounting", "Comptabilité"),
        "Accountant": ("Accounting", "Comptabilité"), "Tax preparation service": ("Tax preparation", "Déclarations de revenus"), "Tax preparation": ("Tax preparation", "Déclarations de revenus"),
        "Tax consultant": ("Tax preparation", "Déclarations de revenus"), "Bookkeeping service": ("Bookkeeping", "Tenue de livres"), "Insurance agency": ("Insurance agency", "Agence d’assurance"),
        "Massage therapist": ("Massage", "Massage"), "Doula": ("Doula", "Doula")}
SEED_DESC = {"restaurant": ("African restaurant.", "Restaurant africain."), "caterer": ("African food and catering.", "Cuisine africaine et traiteur."),
             "grocery": ("African groceries and goods.", "Épicerie et produits africains."), "beauty": ("African and Afro hair or beauty.", "Coiffure ou beauté africaine et afro."),
             "fashion": ("African clothing, fabrics or gifts.", "Vêtements, tissus ou cadeaux africains."), "travel": ("Shipping, freight or travel service.", "Service d’expédition, de fret ou de voyage."),
             "pro": ("Professional service for African communities.", "Service professionnel pour les communautés africaines."), "health": ("Wellness service for African communities.", "Service de bien-être pour les communautés africaines."),
             "other": ("Business serving African communities.", "Entreprise au service des communautés africaines.")}
SEED = ROOT / "content/listings/seed-directory.json"


def seed(src, day):
    """Publish every new row as "unconfirmed" (founder's decision, 22 Dec 2026). Owners confirm or remove later."""
    datetime.date.fromisoformat(day); out, ids, held = [], {x["id"] for x in json.loads(PUBLIC.read_text(encoding="utf-8"))["listings"]}, collections.Counter()
    for r in sorted(csv.DictReader(open(src, encoding="utf-8-sig")), key=lambda r: r["business_id"]):
        b = r["business_id"]
        if r["priority"].startswith("D"): held["already live"] += 1; continue
        if b in HOLD: held[HOLD[b]] += 1; continue
        name = re.sub(r"\s+", " ", re.sub(r"[\u2600-\u27bf\U0001f000-\U0001faff\ufe0f]", "", r["business_name"])).strip()
        city, cat = METRO.get(r["metro"], r["metro"]), RECAT.get(b, r["cat"])
        base = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", f"{name} {city}").encode("ascii", "ignore").decode().lower()).strip("-")[:55].strip("-")
        lid = base if base not in ids else f"{base}-{b[-4:]}"; ids.add(lid)
        tags = [t.strip() for t in (r["services"] or "").split(";")]; sv = list(dict.fromkeys(TAGS[t] for t in tags if t in TAGS))[:6]
        kind = "caterer" if cat == "restaurant" and any("Cater" in t for t in tags) and not any("estaurant" in t for t in tags) else cat
        c, tel = {}, re.sub(r"[^\d+]", "", r["phone"])
        if r["country_code"] in ("US", "CA") and re.fullmatch(r"1?\d{10}", tel): tel = "+1" + tel[-10:]
        if re.fullmatch(r"\+\d{8,15}", tel): c["phone"] = tel
        if re.fullmatch(r"[^@\s]+@[^@\s]+\.[a-z]{2,}", r["email"]): c["email"] = r["email"]
        if r["instagram_url"].startswith("https://www.instagram.com/"): c["instagram"] = r["instagram_url"]
        x = {"id": lid, "source_id": b, "kind": "biz", "status": "unconfirmed", "cat": cat, "name": name, "desc": dict(zip(("en", "fr"), SEED_DESC[kind])),
             "services": {"en": [t[0] for t in sv], "fr": [t[1] for t in sv]}, "country": r["country_code"], "city": city,
             "area": NO_STREET.get(b, r["metro"]), "address": r["address"], "contact": c, "added_on": day}
        if b in NO_STREET: del x["address"]
        out.append(x)
    note = "UNCONFIRMED LISTINGS: founder's 500-row directory, published at his decision before checking. Never add checked_on, screened_on or consent_on here: move a checked entry to public-directory.json and a claimed one to a screened file. Removal on request within 7 days."
    SEED.write_text(json.dumps({"note": note, "listings": out}, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(len(out), "unconfirmed listings written; left out:", dict(held))


def publish(src):
    doc = json.loads(PUBLIC.read_text(encoding="utf-8")); live = doc["listings"]; n = 0
    for r in csv.DictReader(open(src, encoding="utf-8-sig")):
        if r["decision"].strip().lower() != "publish": continue
        datetime.date.fromisoformat(r["checked_on"])
        if r["priority"].startswith("D"): raise SystemExit(f'{r["business_id"]}: already live, not published twice')
        city = METRO.get(r["metro"], r["metro"]); cat = r["cat"]
        lid = re.sub(r"[^a-z0-9]+", "-", unicodedata.normalize("NFKD", f'{r["business_name"]} {city}').encode("ascii", "ignore").decode().lower()).strip("-")[:60].strip("-")
        c = {}
        tel = re.sub(r"[^\d+]", "", r["phone"])
        if r["country_code"] in ("US", "CA") and re.fullmatch(r"1?\d{10}", tel): tel = "+1" + tel[-10:]
        if re.fullmatch(r"\+\d{8,15}", tel): c["phone"] = tel
        if r["email"]: c["email"] = r["email"].strip()
        if r["website_ok"].strip().lower() == "yes" and r["website_url"].startswith("https://"): c["website"] = r["website_url"]
        d = DESC.get(cat, DESC["other"])
        x = {"id": lid, "source_id": r["business_id"], "kind": "biz", "status": "public", "cat": cat, "name": r["business_name"].strip(),
             "desc": {"en": d[0], "fr": d[1]}, "services": {"en": [], "fr": []}, "country": r["country_code"], "city": city, "area": r["metro"],
             "address": r["address"], "contact": c, "checked_on": r["checked_on"]}
        i = next((i for i, y in enumerate(live) if y.get("source_id") == r["business_id"]), None)
        if i is None: live.append(x)
        else: x["id"] = live[i]["id"]; live[i] = x
        n += 1
    PUBLIC.write_text(json.dumps(doc, ensure_ascii=False, indent=1) + "\n", encoding="utf-8"); print(n, "approved rows written")


if __name__ == "__main__":
    a = sys.argv[1:]
    if len(a) == 3 and a[0] == "queue": queue(a[1], a[2])
    elif len(a) == 3 and a[0] == "seed": seed(a[1], a[2])
    elif len(a) == 2 and a[0] == "publish": publish(a[1])
    else: raise SystemExit(__doc__)
