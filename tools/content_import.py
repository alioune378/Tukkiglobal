"""ADUNYAA editorial content importer.

One format for every city/country: content/collections/<collection-id>/articles.json
(see content/schema/article.schema.json and docs/CONTENT_IMPORT.md).

    python3 tools/content_import.py validate            # check every collection
    python3 tools/content_import.py sql                 # write supabase/seed/content/<id>.sql
    (prototype/build.py --staging uses frontend_articles() for the private preview)

Rules enforced here (failures stop the import):
  * stable unique ids and slugs; both locales (en, fr) with title, excerpt, body, disclaimer
  * every [n] reference in a body points to an existing source; every source has an https URL,
    organization, EN/FR labels, source_language and accessed_on date
  * status must be "draft": imports always enter editorial review, never publication
  * author_display must be null unless the editors have authorised a byline (no invented people)
  * photo_asset must be null or an approved photo already in prototype/assets/photos
"""
import json, pathlib, re, sys, datetime, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
COLLECTIONS = ROOT / "content" / "collections"
PHOTOS = ROOT / "prototype" / "assets" / "photos"
LOCALES = ("en", "fr")
CATEGORIES = {  # topic -> platform section (sections table) ; labels live in the front end
    "mobility": "mobility", "money": "info", "transport": "info", "housing": "info",
    "education": "info", "health": "info", "careers": "careers", "business": "business",
    "return": "return", "community": "community", "stories": "stories",
}
REQUIRED = ["id", "slug", "content_type", "category", "country", "status", "source_checked_at",
            "review_interval_days", "review_priority", "translations", "sources"]
CONTENT_TYPES = {"guide": "guide", "article": "article", "interview": "interview",
                 "personal_story": "personal_story", "community_info": "community_info"}


class ImportError_(Exception):
    pass


def load_collections():
    out = []
    for d in sorted(p for p in COLLECTIONS.iterdir() if p.is_dir()):
        data = json.loads((d / "articles.json").read_text(encoding="utf-8"))
        data["_dir"] = d.name
        out.append(data)
    return out


def validate(collection):
    errors, seen = [], set()
    cid = collection["_dir"]
    if not collection.get("articles"):
        errors.append(f"{cid}: no articles")
    for a in collection.get("articles", []):
        tag = f"{cid}/{a.get('id', '?')}"
        for k in REQUIRED:
            if k not in a:
                errors.append(f"{tag}: missing {k}")
        if errors:
            continue
        if a["id"] in seen:
            errors.append(f"{tag}: duplicate id")
        seen.add(a["id"])
        if not re.fullmatch(r"[a-z0-9-]{3,120}", a["slug"]):
            errors.append(f"{tag}: bad slug")
        if a["status"] != "draft":
            errors.append(f"{tag}: status must be 'draft' (imports always go to editorial review)")
        if a.get("author_display"):
            errors.append(f"{tag}: author_display must be null until editors authorise a byline")
        if a["category"] not in CATEGORIES:
            errors.append(f"{tag}: unknown category {a['category']}")
        if a["content_type"] not in CONTENT_TYPES:
            errors.append(f"{tag}: unknown content_type {a['content_type']}")
        if not re.fullmatch(r"[A-Z]{2}", a["country"]):
            errors.append(f"{tag}: country must be ISO-2")
        datetime.date.fromisoformat(a["source_checked_at"])
        if a.get("photo_asset") and not (PHOTOS / a["photo_asset"]).exists():
            errors.append(f"{tag}: photo_asset {a['photo_asset']} is not an approved photo")
        n = len(a["sources"])
        if n == 0:
            errors.append(f"{tag}: no sources")
        for i, s in enumerate(a["sources"], 1):
            for k in ("organization", "label_en", "label_fr", "url", "source_language", "accessed_on"):
                if not s.get(k):
                    errors.append(f"{tag}: source {i} missing {k}")
            if not str(s.get("url", "")).startswith("https://"):
                errors.append(f"{tag}: source {i} url must be https")
            if s.get("source_language") not in LOCALES:
                errors.append(f"{tag}: source {i} language must be en/fr")
        for loc in LOCALES:
            t = a["translations"].get(loc)
            if not t:
                errors.append(f"{tag}: missing {loc} translation")
                continue
            for k in ("title", "excerpt", "body_markdown", "disclaimer"):
                if not (t.get(k) or "").strip():
                    errors.append(f"{tag}/{loc}: empty {k}")
            refs = {int(x) for x in re.findall(r"\[(\d+)\]", t.get("body_markdown", ""))}
            bad = sorted(r for r in refs if r < 1 or r > n)
            if bad:
                errors.append(f"{tag}/{loc}: references {bad} have no matching source")
    if errors:
        raise ImportError_("\n".join(errors))
    return True


def related_for(article, articles, k=3):
    """Same city first, then same country; same category ranks higher; keeps collection order."""
    def score(b):
        return ((b.get("city") == article.get("city")) * 4 + (b["country"] == article["country"]) * 2
                + (b["category"] == article["category"]) * 1)
    others = [b for b in articles if b["id"] != article["id"]]
    ranked = sorted(others, key=lambda b: (-score(b), articles.index(b)))
    return [b["slug"] for b in ranked[:k]]


def frontend_articles(collections):
    out = []
    for c in collections:
        arts = c["articles"]
        for a in arts:
            out.append({
                "id": a["id"], "slug": a["slug"], "type": a["content_type"], "category": a["category"],
                "country": a["country"], "province": a.get("province"), "city": a.get("city"),
                "status": "in_review", "checked": a["source_checked_at"], "published": a.get("publication_date"),
                "photo": (pathlib.Path(a["photo_asset"]).stem if a.get("photo_asset") else None),
                "photoNote": a.get("photo_note"),
                "related": related_for(a, arts),
                "sources": [{k: s[k] for k in ("organization", "label_en", "label_fr", "url", "source_language", "accessed_on")} for s in a["sources"]],
                "t": {loc: {"title": a["translations"][loc]["title"], "excerpt": a["translations"][loc]["excerpt"],
                            "body": a["translations"][loc]["body_markdown"], "disclaimer": a["translations"][loc]["disclaimer"],
                            "minutes": a["translations"][loc].get("reading_minutes")} for loc in LOCALES},
                "collection": c["_dir"],
            })
    return out


def _q(text):
    """Dollar-quote text safely for SQL."""
    tag = "adn"
    while f"${tag}$" in text:
        tag += "x"
    return f"${tag}${text}${tag}$"


def _lit(v):
    if v is None:
        return "null"
    if isinstance(v, (int, float)):
        return str(v)
    return _q(str(v))


def to_sql(collection):
    lines = [f"-- Generated by tools/content_import.py from content/collections/{collection['_dir']}/articles.json",
             f"-- Collection: {collection.get('collection')} v{collection.get('version')}. Idempotent: safe to run again.",
             "-- Every locale enters editorial review (status 'submitted'); nothing is published by this file.",
             "begin;"]
    ver = str(collection.get("version", "1"))
    for a in collection["articles"]:
        media = f"/photos/{pathlib.Path(a['photo_asset']).stem}.webp" if a.get("photo_asset") else None
        for loc in LOCALES:
            t = a["translations"][loc]
            args = [a["id"], loc, a["content_type"], CATEGORIES[a["category"]], a["category"], a["country"],
                    a.get("province"), a.get("city"), t["title"], t["excerpt"], t["body_markdown"], t["disclaimer"],
                    media, a["source_checked_at"], a["review_interval_days"], a["review_priority"],
                    t.get("reading_minutes"), collection["_dir"]]
            lines.append("select public.import_editorial_revision(" + ", ".join(_lit(x) for x in args) + ");")
        for i, s in enumerate(a["sources"], 1):
            vals = [a["id"], ver, i, s["organization"], s["label_en"], s["label_fr"], s["url"], s["source_language"], s["accessed_on"]]
            lines.append("insert into public.content_sources (content_external_id, collection_version, position, organization, label_en, label_fr, url, source_language, accessed_on) values ("
                         + ", ".join(_lit(x) for x in vals) + ") on conflict (content_external_id, collection_version, position) do nothing;")
    lines.append("commit;")
    return "\n".join(lines) + "\n"


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "validate"
    cols = load_collections()
    for c in cols:
        validate(c)
        n = len(c["articles"])
        print(f"ok  {c['_dir']}: {n} articles, {n * len(LOCALES)} locale versions, {sum(len(a['sources']) for a in c['articles'])} source citations")
    if cmd == "sql":
        out = ROOT / "supabase" / "seed" / "content"
        out.mkdir(parents=True, exist_ok=True)
        for c in cols:
            p = out / f"{c['_dir']}.sql"
            p.write_text(to_sql(c), encoding="utf-8")
            print(f"wrote {p.relative_to(ROOT)}")


if __name__ == "__main__":
    try:
        main(sys.argv)
    except ImportError_ as e:
        print("IMPORT REJECTED:\n" + str(e))
        sys.exit(1)
