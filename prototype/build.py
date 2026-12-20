"""Builds prototype/dist/index.html from the template, the approved ADUNYAA logo SVGs
(copied unchanged from the ADUNYAA V1.0 brand kit) and the reference-data seed file.
Usage: python3 prototype/build.py"""
import base64, json, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
BRAND = ROOT / "brand" / "SVG"
WEB = ROOT / "brand" / "Web"

def svg(name):
    s = (BRAND / name).read_text(encoding="utf-8")
    s = re.sub(r"<\?xml[^>]*>\s*", "", s)
    # Size is controlled by CSS; artwork, viewBox and colours are untouched.
    s = re.sub(r'\s(width|height)="[^"]*"', "", s, count=2)
    s = s.replace('role="img"', 'focusable="false"')
    s = re.sub(r"<title>.*?</title>", "", s, flags=re.S)
    return s

seed = (ROOT / "supabase" / "seed" / "0001_reference_data.sql").read_text(encoding="utf-8")
rows = re.findall(r"\('([A-Z]{2})','([^']*)','([^']*)','([^']*)'(?:,(true|false))?\)", seed)
africa = [{"iso2": a, "en": b, "fr": c} for a, b, c, cont, _ in rows if cont == "Africa"]
launch = set(re.search(r"is_launch_market = true where iso2 in \(([^)]*)\)", seed).group(1).replace("'", "").split(","))
priority = [{"iso2": a, "en": b, "fr": c, "launch": a in launch} for a, b, c, cont, p in rows if p == "true"]
assert len(launch) == 4, launch
assert len(africa) == 54, len(africa)
assert len(priority) == 9, len(priority)

html = (ROOT / "prototype" / "src" / "index.template.html").read_text(encoding="utf-8")
subs = {
    "{{LOGO_PRIMARY}}": svg("01_ADUNYAA_Primary.svg"),
    "{{LOGO_REVERSE}}": svg("02_ADUNYAA_Reverse.svg"),
    "{{FAVICON_B64}}": base64.b64encode((WEB / "favicon.svg").read_bytes()).decode(),
    "{{AFRICA_JSON}}": json.dumps(africa, ensure_ascii=False),
    "{{PRIORITY_JSON}}": json.dumps(priority, ensure_ascii=False),
}
for k, v in subs.items():
    assert k in html, k
    html = html.replace(k, v)
assert "{{" not in html
out = ROOT / "prototype" / "dist" / "index.html"
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(html, encoding="utf-8")

# Favicon / app icons copied unchanged from the approved kit, plus a PWA manifest.
import shutil
for name in ["favicon.svg", "favicon.ico", "apple-touch-icon.png", "app-icon-192.png", "app-icon-512.png"]:
    shutil.copyfile(WEB / name, out.parent / name)
manifest = {
    "name": "ADUNYAA", "short_name": "ADUNYAA", "lang": "en",
    "description": "Connecting Africa and its diaspora.",
    "start_url": "./", "display": "standalone",
    "background_color": "#F9F6F1", "theme_color": "#202321",
    "icons": [
        {"src": "app-icon-192.png", "sizes": "192x192", "type": "image/png"},
        {"src": "app-icon-512.png", "sizes": "512x512", "type": "image/png"},
        {"src": "favicon.svg", "sizes": "any", "type": "image/svg+xml"},
    ],
}
(out.parent / "manifest.webmanifest").write_text(json.dumps(manifest, indent=2), encoding="utf-8")
print(f"built {out} ({len(html)//1024} KB), {len(africa)} African countries, {len(priority)} priority destinations")
