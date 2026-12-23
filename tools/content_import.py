"""My African Network editorial content importer.

One format for every city/country: content/collections/<collection-id>/articles.json
(see content/schema/article.schema.json and docs/CONTENT_IMPORT.md).

    python3 tools/content_import.py validate            # check every collection
    python3 tools/content_import.py sql                 # write supabase/seed/content/<id>.sql
    python3 tools/content_import.py overlaps            # report guides that may cover the same ground
    (prototype/build.py --staging uses frontend_articles() for the private preview)

Rules enforced here (failures stop the import):
  * stable unique ids and slugs; both locales (en, fr) with title, excerpt, body, disclaimer
  * every [n] reference in a body points to an existing source; every source has an https URL,
    organization, EN/FR labels, source_language and accessed_on date
  * status must be "draft": imports always enter editorial review, never publication
  * author_display must be null unless the editors have authorised a byline (no invented people)
  * photo_asset must be null or an approved photo already in prototype/assets/photos
"""
import json, math, pathlib, re, sys, datetime, urllib.parse

ROOT = pathlib.Path(__file__).resolve().parent.parent
COLLECTIONS = ROOT / "content" / "collections"
PHOTOS = ROOT / "prototype" / "assets" / "photos"
MANIFEST = {pathlib.Path(r["file"]).name: r for r in json.loads((ROOT / "docs" / "photo-rights" / "photo-manifest.json").read_text(encoding="utf-8"))}
LOCALES = ("en", "fr")
_seed = (ROOT / "supabase" / "seed" / "0001_reference_data.sql").read_text(encoding="utf-8")
CONTINENT = {m[0]: m[3] for m in re.findall(r"\('([A-Z]{2})','([^']*)','([^']*)','([^']*)'(?:,(?:true|false))?\)", _seed)}
AFRICA_ISO = {k for k, v in CONTINENT.items() if v == "Africa"}
CATEGORIES = {  # topic -> default platform section (an article's own "section" field wins)
    "mobility": "mobility", "money": "info", "transport": "info", "housing": "info",
    "education": "info", "health": "info", "careers": "careers", "business": "business",
    "return": "return", "community": "community", "stories": "stories", "interviews": "stories",
    "culture": "info", "play": "play", "info": "info",
}
SECTIONS = {"info", "mobility", "business", "careers", "return", "community", "stories", "play"}
PRIORITY = {"high": "high", "standard": "standard", "normal": "standard", "low": "low"}
REQUIRED = ["id", "slug", "content_type", "category", "country", "status", "source_checked_at",
            "review_interval_days", "review_priority", "translations", "sources"]
# package type -> database content_type enum (curated external stories are articles, not first-person stories)
CONTENT_TYPES = {"guide": "guide", "article": "article", "interview": "interview",
                 "personal_story": "personal_story", "community_info": "community_info",
                 "story": "article", "culture": "article", "watch": "video", "resource": "community_info"}


def section_of(a):
    return (a.get("section") or CATEGORIES[a["category"]]).lower()


class ImportError_(Exception):
    pass


def load_collections(include_superseded=False):
    """Collections replaced by a newer one (file SUPERSEDED_BY) are skipped for display; their
    stable ids live on in the newer collection, and the database keeps their history."""
    out = []
    for d in sorted(p for p in COLLECTIONS.iterdir() if p.is_dir()):
        if (d / "SUPERSEDED_BY").exists() and not include_superseded:
            continue
        data = json.loads((d / "articles.json").read_text(encoding="utf-8"))
        data["_dir"] = d.name
        geo = d / "geo.json"
        if geo.exists():
            scopes = json.loads(geo.read_text(encoding="utf-8"))["scopes"]
            unknown = set(scopes) - {a["slug"] for a in data["articles"]}
            if unknown:
                raise ImportError_(f"{d.name}/geo.json: unknown article ids {sorted(unknown)}")
            for a in data["articles"]:
                g = scopes.get(a["slug"])
                if not g:
                    continue
                if not a.get("geo_scope"):
                    a["geo_scope"] = g["geo_scope"]
                if g.get("province"):      # canonical ISO 3166-2 subdivision code, same jurisdiction
                    a["province"] = g["province"]
                if g.get("audience"):      # who the article is for, EN + FR
                    a["audience"] = g["audience"]
        media = d / "photos.json"
        if media.exists():
            chosen = json.loads(media.read_text(encoding="utf-8"))["photos"]
            unknown = set(chosen) - {a["slug"] for a in data["articles"]}
            if unknown:
                raise ImportError_(f"{d.name}/photos.json: unknown article slugs {sorted(unknown)}")
            for a in data["articles"]:
                if a["slug"] in chosen and not a.get("photo_asset"):
                    a["photo_asset"] = chosen[a["slug"]]["photo_asset"]
        out.append(data)
    return out


GEO_SCOPES = ("city", "subnational", "national", "regional", "global")


def scope_of(a):
    """Where an article applies: city, subnational (province/state), national, regional (several
    countries or a continent) or global. Stated explicitly (geo_scope) or derived from location fields."""
    if a.get("geo_scope"):
        return a["geo_scope"]
    if a.get("city"):
        return "city"
    if a.get("province"):
        return "subnational"
    if a.get("country"):
        return "national"
    return "global" if (a.get("region") or "").lower() == "global" else "regional"


TEMPLATES = ROOT / "content" / "templates"


def template_sections(name):
    """Required (EN, FR) headings from content/templates/<name>.md."""
    rows = re.findall(r"^## (.+?)\s*\|\s*## (.+)$", (TEMPLATES / f"{name}.md").read_text(encoding="utf-8"), re.M)
    return [(e.strip(), f.strip()) for e, f in rows]


TEMPLATE_OF = {"guide": "practical-guide", "business": "business-guide", "curated": "curated-story",
               "interview": "original-interview", "play": "play-pick"}
TEMPLATE_FIELDS = {"curated": ("source_credit", "original_reporting_by", "external_original_published_at"),
                   "interview": ("interview_date", "consent_recorded"),
                   "play": ("external_watch_url", "playback_mode", "source_credit")}


def validate_template(a, tag):
    """Structure required from template_version 2 collections onwards."""
    errs, f = [], article_format(a)
    name = TEMPLATE_OF.get(f)
    if not name:
        return errs
    for k in TEMPLATE_FIELDS.get(f, ()):
        if not a.get(k):
            errs.append(f"{tag}: {f} needs '{k}'")
    if f == "interview" and a.get("consent_recorded") is not True:
        errs.append(f"{tag}: original interview needs consent_recorded: true")
    if f == "play" and a.get("playback_mode") != "external_link":
        errs.append(f"{tag}: Play picks link out only (playback_mode external_link)")
    for i, loc in enumerate(LOCALES):
        body = a["translations"][loc]["body_markdown"]
        heads = {h.strip() for h in re.findall(r"^## (.+)$", body, re.M)}
        missing = [pair[i] for pair in template_sections(name) if pair[i] not in heads]
        if missing:
            errs.append(f"{tag}/{loc}: missing template sections {missing}")
        if f in ("guide", "business") and len(re.findall(r"\w+", body)) < 600:
            errs.append(f"{tag}/{loc}: comprehensive guides need at least 600 words")
    return errs


def validate(collection):
    errors, seen = [], set()
    cid = collection["_dir"]
    templated = int(collection.get("template_version") or 1) >= 2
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
        if section_of(a) not in SECTIONS:
            errors.append(f"{tag}: unknown section {a.get('section')}")
        if a["review_priority"] not in PRIORITY:
            errors.append(f"{tag}: unknown review_priority {a['review_priority']}")
        if a.get("embed_authorized"):
            errors.append(f"{tag}: embeds are not authorised (external links only)")
        if a.get("external_watch_url") and not str(a["external_watch_url"]).startswith("https://"):
            errors.append(f"{tag}: external_watch_url must be https")
        if a["content_type"] in ("story", "watch") and not a.get("source_credit"):
            errors.append(f"{tag}: curated stories and Play items need source_credit (original attribution)")
        if a["content_type"] not in CONTENT_TYPES:
            errors.append(f"{tag}: unknown content_type {a['content_type']}")
        if a["country"] is not None and not re.fullmatch(r"[A-Z]{2}", a["country"]):
            errors.append(f"{tag}: country must be ISO-2 or null (multi-country)")
        datetime.date.fromisoformat(a["source_checked_at"])
        if a.get("province") and not re.fullmatch(r"[A-Z0-9]{1,3}", a["province"]):
            errors.append(f"{tag}: province must be an ISO 3166-2 subdivision code (e.g. QC, NY, ENG, IDF); map it in geo.json")
        if a.get("audience") and not all(a["audience"].get(l) for l in LOCALES):
            errors.append(f"{tag}: audience note needs EN and FR")
        sc = scope_of(a)
        if sc not in GEO_SCOPES:
            errors.append(f"{tag}: geo_scope must be one of {GEO_SCOPES}")
        elif (sc == "city" and not a.get("city")) or (sc == "subnational" and not (a.get("province") and a.get("country"))) \
                or (sc == "national" and not a.get("country")) or (sc == "regional" and not (a.get("region") or a.get("related_countries"))):
            errors.append(f"{tag}: geo_scope '{sc}' does not match its location fields")
        if a.get("photo_asset") and not (PHOTOS / a["photo_asset"]).exists():
            errors.append(f"{tag}: photo_asset {a['photo_asset']} is not an approved photo")
        ph = MANIFEST.get(a.get("photo_asset") or "")
        if a.get("photo_asset") and not ph:
            errors.append(f"{tag}: photo_asset {a['photo_asset']} has no rights record in docs/photo-rights/photo-manifest.json")
        elif ph and ph.get("kind") == "local":
            # a photo of a real place may only illustrate that place
            if ph.get("country") != a.get("country") or (a.get("city") and ph.get("city") and ph["city"] != a["city"]):
                errors.append(f"{tag}: photo {a['photo_asset']} was taken in {ph.get('city')}, {ph.get('country')}; it cannot illustrate {a.get('city') or a.get('country')}")
        n = len(a["sources"])
        if n == 0:
            errors.append(f"{tag}: no sources")
        for i, s in enumerate(a["sources"], 1):
            for k in ("organization", "label_en", "label_fr", "url", "source_language", "accessed_on"):
                if not s.get(k):
                    errors.append(f"{tag}: source {i} missing {k}")
            if not str(s.get("url", "")).startswith("https://"):
                errors.append(f"{tag}: source {i} url must be https")
            if not re.fullmatch(r"[a-z]{2}", str(s.get("source_language", ""))):
                errors.append(f"{tag}: source {i} language must be a 2-letter code")
        if templated:
            errors += validate_template(a, tag)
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


_STOP = set("""about after also among and any are before being between both but can cover covers does each every first for
from has have here how into its just make more most must need needs not only other over own same should some such than that
the their them then there these they this those through under until upon what when where which while who will with within
without your you yours what's where's""".split())


def _subject(a):
    """Subject words: lowercase words of the English title and excerpt. Capitalised words (places,
    names, institutions) are left out so geography is not counted twice."""
    t = a["translations"]["en"]
    words = re.findall(r"[A-Za-zÀ-ÿ’'-]+", t["title"] + " " + t["excerpt"])
    return {w.strip("’'-") for w in words if w[:1].islower() and len(w) > 3 and w not in _STOP}


def _shingles(text, n=6):
    w = re.findall(r"\w+", re.sub(r"\[\d+\]", " ", text.lower()))
    return {" ".join(w[i:i + n]) for i in range(max(0, len(w) - n + 1))}


def validate_corpus(collections, threshold=0.5):
    """Checks across all collections. Guides for different places must be researched separately:
    an article whose text largely repeats another one (e.g. a city guide copied with names swapped)
    is rejected, as are duplicate ids and slugs."""
    arts = [a for c in collections for a in c["articles"]]
    errors, ids, slugs = [], {}, {}
    for a in arts:
        if a["id"] in ids:
            errors.append(f"duplicate id across collections: {a['id']}")
        if a["slug"] in slugs:
            errors.append(f"duplicate slug across collections: {a['slug']}")
        ids[a["id"]] = slugs[a["slug"]] = a
    for loc in LOCALES:
        sh = [(a, _shingles(a["translations"][loc]["body_markdown"])) for a in arts]
        for i in range(len(sh)):
            for j in range(i + 1, len(sh)):
                x, y = sh[i][1], sh[j][1]
                if x and y and len(x & y) / min(len(x), len(y)) >= threshold:
                    errors.append(f"{sh[i][0]['id']} and {sh[j][0]['id']} ({loc}): texts overlap too much; each place needs its own research")
    if errors:
        raise ImportError_("\n".join(errors))
    return True


_CONT_OVERRIDE = {"TR": "Europe", "AE": "Middle East"}   # how the site groups these destinations


def _continent(iso, region):
    return _CONT_OVERRIDE.get(iso) or CONTINENT.get(iso) or region


def related_for(article, articles, k=3):
    """Related reading, scored on geography (same city > same province/country > shared countries >
    same continent; broader guides that apply there count too), on category and on subject (shared
    lowercase title/excerpt words). The picks are spread: at most two from the same city unless nothing
    else fits (at most two from one city), and when another place has a guide on the same topic one slot goes to it."""
    a = article
    a_sub, a_cont = _subject(a), _continent(a["country"], a.get("region"))
    a_countries = {a["country"], *(a.get("related_countries") or [])} - {None}

    def geo(b):
        if a.get("city") and b.get("city") == a["city"] and scope_of(b) == "city":
            return 4
        if a.get("province") and b.get("province") == a["province"] and b["country"] == a["country"] and scope_of(b) in ("subnational", "city"):
            return 3
        if b["country"] and b["country"] == a["country"]:
            return 3
        if a_countries & ({b["country"], *(b.get("related_countries") or [])} - {None}):
            return 2
        b_cont = _continent(b["country"], b.get("region"))
        if scope_of(b) in ("regional", "global") and (scope_of(b) == "global" or b_cont == a_cont):
            return 1.5
        return 1 if b_cont and b_cont == a_cont else 0

    def topic(b):
        bs = _subject(b)
        j = len(a_sub & bs) / len(a_sub | bs) if (a_sub | bs) else 0
        return (b["category"] == a["category"]) * 3 + (section_of(b) == section_of(a)) * 1 + min(3, j * 8)

    others = [b for b in articles if b["id"] != a["id"]]
    scored = sorted(others, key=lambda b: (-(1.5 * geo(b) + topic(b)), b["id"]))
    picks = []
    for b in scored:
        if len(picks) == k:
            break
        if b.get("city") and sum(p.get("city") == b["city"] for p in picks) >= 2:
            continue
        picks.append(b)
    for b in scored:  # fill up if the city rule left gaps
        if len(picks) == k:
            break
        if b not in picks:
            picks.append(b)
    elsewhere = [b for b in scored if b["category"] == a["category"] and b["country"] != a["country"]]
    if elsewhere and not any(p["category"] == a["category"] and p["country"] != a["country"] for p in picks):
        picks[-1] = elsewhere[0]
    return [b["slug"] for b in picks]


APPROVALS = pathlib.Path(__file__).resolve().parent.parent / "content" / "approvals.json"


def load_approvals():
    if not APPROVALS.exists():
        return {}
    return {x["id"]: x for x in json.loads(APPROVALS.read_text(encoding="utf-8"))["approved"]}


# Destination starter pack: the practical topics every destination hub tracks.
PACK = ("settling", "banking", "housing", "transport", "driving", "health", "education", "work",
        "business", "community", "government", "culture")
_DRIVING = {"car", "cars", "vehicle", "vehicles", "driving", "driver", "licence", "license"}
_HEALTH = {"health", "healthcare", "insurance", "doctor", "hospital", "clinic", "medical"}
_BANK = {"bank", "banking", "account", "credit", "payments", "payment"}


def pack_topic(a):
    """Starter-pack topic of an article (stated as 'pack_topic', or derived from category and title)."""
    if a.get("pack_topic"):
        return a["pack_topic"]
    words = set(re.findall(r"[a-z]+", (a["translations"]["en"]["title"] + " " + a["translations"]["en"]["excerpt"]).lower()))
    cat = a["category"]
    if cat == "transport":
        return "driving" if words & _DRIVING else "transport"
    if cat in ("money",):
        return "banking" if words & _BANK else None
    if cat == "info":
        return "health" if (words & _HEALTH) or "gp" in words else "government"
    return {"mobility": "settling", "housing": "housing", "education": "education", "careers": "work",
            "business": "business", "community": "community", "culture": "culture"}.get(cat)


def article_format(a):
    """How the article was made, shown to readers: practical / business guide researched by My African Network,
    curated summary of someone else's reporting, original My African Network interview, Play pick, or explainer."""
    if a.get("original_interview"):
        return "interview"
    if a["content_type"] == "watch" or section_of(a) == "play":
        return "play"
    if a["content_type"] == "story":
        return "curated"
    if a["content_type"] == "culture":
        return "explainer"
    if a["content_type"] == "resource":
        return "resource"
    return "business" if section_of(a) == "business" else "guide"


def overlaps(collections, threshold=0.25):
    """Editorial report (not a blocker): guides for the same country and starter-pack topic whose
    subjects overlap, so editors can merge, differentiate or keep both on purpose."""
    arts = [a for c in collections for a in c["articles"]]
    out = []
    for i, a in enumerate(arts):
        for b in arts[i + 1:]:
            if a["country"] and a["country"] == b["country"] and pack_topic(a) and pack_topic(a) == pack_topic(b):
                sa, sb = _subject(a), _subject(b)
                j = len(sa & sb) / len(sa | sb) if (sa | sb) else 0
                same_place = (a.get("city") or None) == (b.get("city") or None) or not a.get("city") or not b.get("city")
                if j >= threshold or (same_place and scope_of(a) == scope_of(b) and j >= 0.1):
                    out.append((round(j, 2), a["slug"], b["slug"], a["country"], pack_topic(a)))
    return sorted(out, reverse=True)


WORDS_PER_MINUTE = 220


def reading_minutes(markdown):
    """Reading time computed from the article itself (words / 220 per minute, at least 1)."""
    text = re.sub(r"\[\d+\]|[#*_>`-]", " ", markdown)
    return max(1, math.ceil(len(re.findall(r"\w+", text)) / WORDS_PER_MINUTE))


def load_resource_approvals():
    if not APPROVALS.exists():
        return {}
    return {x["id"]: x for x in json.loads(APPROVALS.read_text(encoding="utf-8")).get("resources", [])}


def frontend_articles(collections, include=None):
    """include: optional filter (production passes 'approved only'); related reading is then
    computed among the included articles only, so a public page never links to a draft."""
    approvals = load_approvals()
    corpus = [a for c in collections for a in c["articles"] if include is None or include(a)]
    out = []
    for c in collections:
        arts = c["articles"]
        for a in arts:
            if include is not None and not include(a):
                continue
            out.append({
                "id": a["id"], "slug": a["slug"], "type": a["content_type"], "category": a["category"],
                "section": section_of(a), "region": a.get("region"), "relatedCountries": a.get("related_countries") or [],
                "credit": a.get("source_credit"), "originalInterview": bool(a.get("original_interview")),
                "reportedBy": a.get("original_reporting_by"), "reportedOn": a.get("external_original_published_at"),
                "audience": a.get("audience"),
                "watchUrl": a.get("external_watch_url"), "priority": PRIORITY[a["review_priority"]],
                "country": a["country"], "province": a.get("province"), "city": a.get("city"),
                "scope": scope_of(a), "subject": sorted(_subject(a)), "pack": pack_topic(a), "format": article_format(a),
                "verifiedOn": approvals[a["id"]].get("verified_on") if a["id"] in approvals else None,
                "status": "published" if a["id"] in approvals else "in_review", "checked": a["source_checked_at"],
                "published": approvals[a["id"]]["approved_on"] if a["id"] in approvals else a.get("publication_date"),
                "approvedBy": approvals[a["id"]]["approved_by"] if a["id"] in approvals else None,
                "photo": (pathlib.Path(a["photo_asset"]).stem if a.get("photo_asset") else None),
                "photoNote": a.get("photo_note"),
                "related": related_for(a, corpus),
                "sources": [{k: s[k] for k in ("organization", "label_en", "label_fr", "url", "source_language", "accessed_on")} for s in a["sources"]],
                "t": {loc: {"title": a["translations"][loc]["title"], "excerpt": a["translations"][loc]["excerpt"],
                            "body": a["translations"][loc]["body_markdown"], "disclaimer": a["translations"][loc]["disclaimer"],
                            "minutes": reading_minutes(a["translations"][loc]["body_markdown"])} for loc in LOCALES},
                "collection": c["_dir"],
            })
    return out


def load_resources(collection):
    p = COLLECTIONS / collection["_dir"] / "public_resources.json"
    if not p.exists():
        return []
    res = json.loads(p.read_text(encoding="utf-8"))["resources"]
    errs = []
    for x in res:
        for k in ("id", "organization", "title_en", "title_fr", "url", "category", "source_checked_at"):
            if not x.get(k):
                errs.append(f"resource {x.get('id')}: missing {k}")
        if not str(x.get("url", "")).startswith("https://"):
            errs.append(f"resource {x['id']}: url must be https")
        if x.get("commercial_listing") or x.get("screened_business") or x.get("sponsored"):
            errs.append(f"resource {x['id']}: public resources can never be listings, screened businesses or sponsors")
    if errs:
        raise ImportError_("\n".join(errs))
    return res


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
            args = [a["id"], loc, CONTENT_TYPES[a["content_type"]], section_of(a), a["category"], a["country"],
                    a.get("province"), a.get("city"), t["title"], t["excerpt"], t["body_markdown"], t["disclaimer"],
                    media, a["source_checked_at"], a["review_interval_days"], PRIORITY[a["review_priority"]],
                    reading_minutes(t["body_markdown"]), collection["_dir"]]
            lines.append("select public.import_editorial_revision(" + ", ".join(_lit(x) for x in args) + ");")
        if any(a.get(k) is not None for k in ("source_credit", "external_watch_url", "related_countries", "original_interview")):
            rc = a.get("related_countries")
            arr = "null" if not rc else "array[" + ", ".join(_lit(c) for c in rc) + "]::char(2)[]"
            lines.append("select public.import_editorial_metadata(" + ", ".join([_lit(a["id"]), _lit(a.get("source_credit")), _lit(a.get("external_watch_url")),
                         _lit(a.get("playback_mode")), "true" if a.get("original_interview") else "false", arr]) + ");")
        lines.append("select public.import_geo_scope(" + ", ".join([_lit(a["id"]), _lit(scope_of(a)), _lit(a.get("region"))]) + ");")
        for i, s in enumerate(a["sources"], 1):
            vals = [a["id"], ver, i, s["organization"], s["label_en"], s["label_fr"], s["url"], s["source_language"], s["accessed_on"]]
            lines.append("insert into public.content_sources (content_external_id, collection_version, position, organization, label_en, label_fr, url, source_language, accessed_on) values ("
                         + ", ".join(_lit(x) for x in vals) + ") on conflict (content_external_id, collection_version, position) do nothing;")
    for x in load_resources(collection):
        vals = [x["id"], x["organization"], x["title_en"], x["title_fr"], x["url"], x.get("country"), x.get("city"),
                x["category"], x.get("related_article_slug"), x["source_checked_at"], collection["_dir"]]
        lines.append("insert into public.public_resources (external_id, organization, title_en, title_fr, url, country_iso2, city_name, category, related_article_slug, source_checked_at, import_collection) values ("
                     + ", ".join(_lit(v) for v in vals) + ") on conflict (external_id) do nothing;")
    lines.append("commit;")
    return "\n".join(lines) + "\n"


def main(argv):
    cmd = argv[1] if len(argv) > 1 else "validate"
    cols = load_collections()
    for c in cols:
        validate(c)
    validate_corpus(cols)
    for c in cols:
        n = len(c["articles"])
        load_resources(c)
        print(f"ok  {c['_dir']}: {n} articles, {n * len(LOCALES)} locale versions, {sum(len(a['sources']) for a in c['articles'])} source citations")
    if cmd == "overlaps":
        rows = overlaps(cols)
        print(f"{len(rows)} possible overlaps (same country + starter-pack topic):")
        for j, x, y, c, t in rows:
            print(f"  {c} {t:<11} subject overlap {j:.2f}  {x}  <->  {y}")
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
