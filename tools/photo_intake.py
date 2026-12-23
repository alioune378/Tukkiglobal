#!/usr/bin/env python3
"""Add a licensed photo to the My African Network photo bank, with its rights record.

  python3 tools/photo_intake.py IMAGE --id lisbon-tram --photographer "Name" \
      --source-url https://unsplash.com/photos/... --license "Unsplash License" \
      --license-url https://unsplash.com/license --alt-en "..." --alt-fr "..." \
      --kind local --country PT --city Lisbon [--position "50% 50%"]

--kind local         a real photo of that place (shown as "Photo taken in Lisbon, Portugal");
                     the importer only lets it illustrate articles about that country/city.
--kind illustrative  a general subject photo with no place claimed ("Illustrative photo").
Never add a generic portrait to stand in for a named person, or a photo of one culture or
place to illustrate another. Writes a 1600 px and an 800 px WebP and appends to
docs/photo-rights/photo-manifest.json. Refuses to overwrite an existing id.
"""
import argparse, json, pathlib, re, sys
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
BANK = ROOT / "prototype" / "assets" / "photos"
MANIFEST = ROOT / "docs" / "photo-rights" / "photo-manifest.json"

ap = argparse.ArgumentParser()
ap.add_argument("image")
for k in ("id", "photographer", "source-url", "license", "license-url", "alt-en", "alt-fr"):
    ap.add_argument("--" + k, required=True)
ap.add_argument("--kind", choices=("local", "illustrative"), required=True)
ap.add_argument("--country"); ap.add_argument("--city"); ap.add_argument("--position", default="50% 50%")
a = ap.parse_args()
if not re.fullmatch(r"[a-z0-9-]+", a.id):
    sys.exit("id: lowercase letters, digits and hyphens only")
if a.kind == "local" and not (a.country and re.fullmatch(r"[A-Z]{2}", a.country)):
    sys.exit("a local photo needs --country (ISO-2) and, ideally, --city")
if not a.source_url.startswith("https://") or not a.license_url.startswith("https://"):
    sys.exit("source and licence URLs must be https")
rows = json.loads(MANIFEST.read_text(encoding="utf-8"))
if any(pathlib.Path(r["file"]).stem == a.id for r in rows) or (BANK / f"{a.id}.webp").exists():
    sys.exit(f"{a.id} already exists; choose another id")
im = Image.open(a.image).convert("RGB")
big = im if im.width <= 1600 else im.resize((1600, round(1600 * im.height / im.width)), Image.LANCZOS)
big.save(BANK / f"{a.id}.webp", quality=80)
big.resize((800, round(800 * big.height / big.width)), Image.LANCZOS).save(BANK / f"{a.id}-800.webp", quality=80)
rows.append({"file": f"images/{a.id}.webp", "placement": f"{a.kind} · {a.city or ''} {a.country or ''}".strip(),
             "alt_en": a.alt_en, "alt_fr": a.alt_fr, "object_position": a.position, "photographer": a.photographer,
             "source_page": a.source_url, "license": a.license, "license_url": a.license_url,
             "width": big.width, "height": big.height, "kind": a.kind, "country": a.country, "city": a.city,
             "usage": "Editorial photo; do not imply depicted people or businesses are My African Network members, contributors, verified listings or sponsors."})
MANIFEST.write_text(json.dumps(rows, ensure_ascii=False, indent=2), encoding="utf-8")
print(f"added {a.id} ({big.width}x{big.height}, {a.kind}) — assign it in a collection's photos.json")
