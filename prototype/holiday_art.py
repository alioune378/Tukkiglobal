"""Draws the holiday pictures of the homepage slideshow in the site's own colours: python3 prototype/holiday_art.py
Drawings, not photographs. A real photograph can take their place: see "holidays" in content/hero-library.json."""
import io, math, pathlib, random, sys
from PIL import Image
from playwright.sync_api import sync_playwright
OUT = pathlib.Path(__file__).resolve().parent / "assets/photos/hero"; W, H = 1600, 640
G, D, GO, IV, TE = "#0B3D2C", "#062419", "#E3B93C", "#F8F5F0", "#C45C26"
AF = [(.33,.03),(.52,.0),(.60,.07),(.76,.09),(.83,.22),(.92,.38),(1.0,.40),(.90,.55),(.80,.66),(.80,.78),(.70,.86),(.62,.98),(.52,1.0),(.45,.84),(.46,.70),(.40,.58),(.40,.49),(.20,.50),(.06,.42),(.0,.30),(.08,.16),(.20,.05)]
IN = [(.30,.22),(.50,.20),(.68,.24),(.24,.38),(.48,.38),(.72,.40),(.58,.55),(.66,.66),(.55,.80)]
def star(x, y, r, c=GO, n=8, k=.28, o=1): return f'<path fill="{c}" opacity="{o}" d="M' + "L".join(f"{x + (r if i % 2 == 0 else r * k) * math.sin(i * math.pi / n):.1f} {y - (r if i % 2 == 0 else r * k) * math.cos(i * math.pi / n):.1f}" for i in range(2 * n)) + 'Z"/>'
def glow(x, y, r, c, o=.5): i = f"g{abs(hash((x, y, r, c))) % 10**9}"; return f'<radialGradient id="{i}"><stop offset="0" stop-color="{c}" stop-opacity="{o}"/><stop offset="1" stop-color="{c}" stop-opacity="0"/></radialGradient><circle cx="{x}" cy="{y}" r="{r}" fill="url(#{i})"/>'
def africa(x, y, s, line=GO, lights=None, o=1):   # the logo's network, large, as a constellation
    P = [(x + a * s * .92, y + b * s) for a, b in AF]; I = [(x + a * s * .92, y + b * s) for a, b in IN]; r = f'<g opacity="{o}"><path d="M' + "L".join(f"{a:.0f} {b:.0f}" for a, b in P) + f'Z" fill="{line}" fill-opacity=".07" stroke="{line}" stroke-width="2.5" stroke-linejoin="round"/>'
    for i, p in enumerate(I): r += "".join(f'<path d="M{p[0]:.0f} {p[1]:.0f}L{q[0]:.0f} {q[1]:.0f}" stroke="{line}" stroke-width="1.4" opacity=".55"/>' for q in sorted(P + I, key=lambda q: (q[0] - p[0]) ** 2 + (q[1] - p[1]) ** 2)[1:4])
    for i, p in enumerate(P + I): c = lights[i % len(lights)] if lights else line; r += (glow(*p, 30, c, .55) if lights else "") + f'<circle cx="{p[0]:.0f}" cy="{p[1]:.0f}" r="{8 if lights else 6}" fill="{c}"/>'
    a, b = x + s * .97, y + s * .72; r += f'<path d="M{a:.0f} {b:.0f}l{s * .05:.0f} {-s * .06:.0f} {s * .01:.0f} {s * .05:.0f} {-s * .05:.0f} {s * .13:.0f} {-s * .03:.0f} {-s * .03:.0f}z" fill="{line}" fill-opacity=".25" stroke="{line}" stroke-width="2"/>'
    return r + "</g>"
def string(y0, sag, n, cols, kind="bulb", x0=-40, x1=W + 40):
    r, m = "", 5; w = (x1 - x0) / m
    for j in range(m):
        a = x0 + j * w; r += f'<path d="M{a:.0f} {y0}Q{a + w / 2:.0f} {y0 + sag * 2} {a + w:.0f} {y0}" fill="none" stroke="{GO}" stroke-width="2" opacity=".8"/>'
        for k in range(n): t = (k + .5) / n; x, y = a + w * t, y0 + 4 * sag * t * (1 - t); c = cols[(j * n + k) % len(cols)]; r += glow(x, y + 12, 34, c, .6) + f'<path d="M{x - 3:.0f} {y:.0f}h6v5h-6z" fill="{D}"/><ellipse cx="{x:.0f}" cy="{y + 14:.0f}" rx="7" ry="10" fill="{c}"/>'
    return r
def lantern(x, y0, y, s=1, c=GO): return f'<path d="M{x} {y0}V{y}" stroke="{GO}" stroke-width="2" opacity=".8"/><g transform="translate({x} {y}) scale({s})">{glow(0, 62, 120, c, .55)}<path d="M-8 0h16l10 16h-36z" fill="{GO}"/><path d="M-26 16h52l10 34-14 52h-44l-14-52z" fill="{c}" fill-opacity=".32" stroke="{GO}" stroke-width="3.500"/><path d="M0 16v86M-36 50h72M-13 16l-6 34 7 52M13 16l6 34-7 52" stroke="{GO}" stroke-width="2" fill="none"/><path d="M-24 102h48l-8 14h-32z" fill="{GO}"/><circle cy="60" r="10" fill="#FFF3C9"/></g>'
def moon(x, y, r, c=GO): return glow(x, y, r * 2.4, c, .35) + f'<path fill="{c}" d="M{x + r * .55} {y - r * .83}A{r} {r} 0 1 0 {x + r * .55} {y + r * .83}A{r * .8} {r * .8} 0 1 1 {x + r * .55} {y - r * .83}Z"/>'
def town(kind, c, win=None, seed=3):   # a quiet skyline: homes everywhere, towers of a church or a mosque
    R = random.Random(seed); r, x = "", -20
    while x < W + 40:
        w, h = R.randint(70, 130), R.randint(60, 150); r += f'<path d="M{x} {H}V{H - h}' + (f'l{w / 2} -{R.randint(26, 46)}l{w / 2} {0}' if False else f'L{x + w / 2} {H - h - R.randint(0, 40)}L{x + w} {H - h}') + f'V{H}Z" fill="{c}"/>'
        if win:
            for a in range(int(w // 34)):
                for b in range(int(h // 44)):
                    if R.random() < .62: r += f'<rect x="{x + 14 + a * 34}" y="{H - h + 18 + b * 42}" width="13" height="19" fill="{win}" opacity="{R.choice([.95, .8, .6])}"/>'
        x += w + R.randint(-8, 6)
    if kind == "mosque": r += "".join(f'<path fill="{c}" d="M{a} {H}V{H - 270}l11 -34 11 34V{H}Z"/><circle cx="{a + 11}" cy="{H - 312}" r="6" fill="{GO}"/>' for a in (560, 880)) + f'<path fill="{c}" d="M600 {H}V{H - 150}q-6 -84 126 -128q132 44 126 128V{H}Z"/>' + moon(726, H - 296, 13)
    if kind == "church": r += f'<path fill="{c}" d="M720 {H}V{H - 180}L765 {H - 290}L810 {H - 180}V{H}Z"/><path d="M765 {H - 322}v34M753 {H - 311}h24" stroke="{GO}" stroke-width="4"/>'
    return r
sky = lambda a, b, c=None: f'<linearGradient id="sky" x2="0" y2="1"><stop stop-color="{a}"/>{f"<stop offset=\'.62\' stop-color=\'{c}\'/>" if c else ""}<stop offset="1" stop-color="{b}"/></linearGradient><rect width="{W}" height="{H}" fill="url(#sky)"/>'
def dots(n, c, y=360, seed=1): R = random.Random(seed); return "".join(f'<circle cx="{R.randint(0, W)}" cy="{R.randint(0, y)}" r="{R.choice([1.2, 1.8, 2.6])}" fill="{c}" opacity="{R.choice([.4, .7, .95])}"/>' for _ in range(n))
def flower(x, y, r, c, m, n=8, o=1): return f'<g transform="translate({x} {y})" opacity="{o}">' + "".join(f'<ellipse rx="{r * .27:.1f}" ry="{r * .52:.1f}" cy="{-r * .55:.1f}" fill="{c}" transform="rotate({i * 360 / n + 9})"/>' for i in range(n)) + f'<circle r="{r * .27:.1f}" fill="{m}"/></g>'
def lily(x, y, s, a=0): return f'<g transform="translate({x} {y}) rotate({a}) scale({s})"><path d="M0 0C-6 60 4 130 0 260" stroke="#3E7D4E" stroke-width="7" fill="none"/><path d="M0 120C-50 100 -70 60 -76 20C-40 40 -10 70 0 120M2 170C50 150 74 110 80 70C44 88 12 120 2 170" fill="#4C8F5C"/><path d="M0 10C-24 -10 -40 -60 -64 -84C-34 -92 -14 -74 0 -40C14 -74 34 -92 64 -84C40 -60 24 -10 0 10Z" fill="#fff"/><path d="M0 6C-10 -30 -12 -70 0 -104C12 -70 10 -30 0 6Z" fill="#F6EFE0"/><path d="M0 -30V-72M-8 -32L-16 -66M8 -32L16 -66" stroke="{GO}" stroke-width="3.500"/></g>'
def cloth(y, h, seed=2):   # woven bands, in the spirit of strip cloth; no real pattern is copied
    R = random.Random(seed); C = [GO, TE, "#1D6B4F", IV, D]; r = ""
    for i in range(0, W // 80 + 1):
        x = i * 80; r += f'<rect x="{x}" y="{y}" width="80" height="{h}" fill="{C[i % 2 * 2]}"/>'
        for j in range(h // 40): k = (i + j) % 4; r += [f'<path d="M{x} {y + j * 40}h80l-40 40z" fill="{TE}"/>', f'<rect x="{x}" y="{y + j * 40 + 8}" width="80" height="10" fill="{D}"/><rect x="{x}" y="{y + j * 40 + 24}" width="80" height="8" fill="{IV}"/>', f'<path d="M{x + 40} {y + j * 40}l24 20-24 20-24-20z" fill="{IV}"/>', f'<rect x="{x + 12}" y="{y + j * 40}" width="12" height="40" fill="{TE}"/><rect x="{x + 56}" y="{y + j * 40}" width="12" height="40" fill="{D}"/>'][k]
    return r
burst = lambda x, y, r, c, n=18: glow(x, y, r * 1.4, c, .4) + "".join(f'<path d="M{x + r * .3 * math.cos(a):.0f} {y + r * .3 * math.sin(a):.0f}L{x + r * math.cos(a):.0f} {y + r * math.sin(a):.0f}" stroke="{c}" stroke-width="3" stroke-linecap="round"/><circle cx="{x + r * 1.12 * math.cos(a):.0f}" cy="{y + r * 1.12 * math.sin(a):.0f}" r="3.500" fill="{c}"/>' for a in [i * 2 * math.pi / n for i in range(n)])
L4 = [GO, "#F0723A", "#8FD6A8", "#FFF1C2"]; X, Y, S = 1010, 86, 380
ART = {
 "christmas": lambda: sky("#041d15", "#14543f", G) + dots(110, "#fff") + africa(X, Y + 20, S, lights=L4) + star(X + 178, Y - 4, 58) + glow(X + 178, Y - 4, 150, GO) + town("church", "#03160f", GO),
 "newyear": lambda: sky("#041d15", "#1a5c46", G) + dots(80, "#fff") + africa(X, Y + 30, S, o=.75) + burst(860, 170, 100, GO) + burst(1420, 150, 120, "#F0723A") + burst(1190, 120, 74, "#FFF1C2") + burst(620, 130, 70, "#8FD6A8") + burst(330, 190, 90, GO) + town("", "#03160f", GO, 5),
 "genna": lambda: sky("#0c1f3a", "#6b4a1c", "#1d3a4a") + dots(120, "#fff") + africa(X, Y + 20, S, o=.7) + star(X + 178, 120, 86, n=8, k=.35) + glow(X + 178, 120, 230, GO) + "".join(f'<rect x="{x}" y="{H - h}" width="12" height="{h}" fill="#FFF6DC"/><ellipse cx="{x + 6}" cy="{H - h - 14}" rx="7" ry="13" fill="{GO}"/>' + glow(x + 6, H - h - 14, 70, GO, .6) for x, h in [(60 + i * 74, 70 + (i * 37) % 60) for i in range(21)]),
 "ramadan": lambda: sky("#061b2b", "#1b5a4a", "#0b3340") + dots(130, "#fff") + africa(X - 40, Y + 40, S - 30, o=.5) + moon(1240, 150, 78) + town("mosque", "#04141a", GO, 7) + "".join(lantern(x, 0, y, s) for x, y, s in [(140, 90, 1), (370, 40, .8), (590, 120, 1.1), (850, 50, .9), (1480, 70, 1.1)]),
 "eidfitr": lambda: sky("#0B3D2C", "#C9A227", "#2c7355") + dots(60, "#fff", 260) + africa(X - 20, Y + 30, S - 10, "#FFF1C2", o=.7) + moon(1290, 150, 84, "#FFF1C2") + star(1330, 150, 24, "#FFF1C2", 5, .45) + town("mosque", "#0a3325", GO, 9),
 "eidadha": lambda: sky("#12506b", "#E7C779", "#6ea08c") + africa(X - 20, Y + 30, S - 10, IV, o=.75) + moon(1290, 140, 80, IV) + star(1330, 140, 22, IV, 5, .45) + town("mosque", "#0a3325", GO, 4) + "".join(lantern(x, 0, y, s) for x, y, s in [(200, 60, .9), (520, 100, 1), (820, 40, .8)]),
 "mawlid": lambda: sky("#0b2f22", "#3f8a63", "#13573f") + dots(90, "#fff") + africa(X - 20, Y + 30, S - 10, o=.6) + moon(1270, 150, 80) + town("mosque", "#05201a", GO, 12),
 "easter": lambda: sky("#F6D9A0", "#FDF6E3", "#FBE7BE") + glow(1180, 420, 520, "#fff", .95) + "".join(f'<path d="M1180 430L{1180 + 1500 * math.cos(a):.0f} {430 + 1500 * math.sin(a):.0f}" stroke="#fff" stroke-width="16" opacity=".35"/>' for a in [math.pi + i * math.pi / 14 for i in range(15)]) + africa(X, Y + 10, S, "#B8860B", o=.8) + "".join(lily(x, y, s, a) for x, y, s, a in [(120, 420, 1.2, -8), (290, 470, 1, 6), (470, 440, 1.1, -4), (680, 480, .95, 8), (900, 470, 1, -6), (1460, 450, 1.1, 8), (1560, 500, .9, -4)]),
 "fasika": lambda: sky("#7a3b12", "#F3D38A", "#D98A2B") + glow(1190, 330, 460, "#FFF1C2", .9) + africa(X, Y + 10, S, IV, o=.85) + "".join(f'<rect x="{x}" y="{H - h}" width="12" height="{h}" fill="#FFF6DC"/><ellipse cx="{x + 6}" cy="{H - h - 14}" rx="7" ry="13" fill="#fff"/>' + glow(x + 6, H - h - 14, 60, "#fff", .7) for x, h in [(40 + i * 88, 60 + (i * 41) % 60) for i in range(18)]) + "".join(flower(x, 600, 40, IV, GO, 6) for x in range(90, W, 220)),
 "nat": lambda: sky("#0B3D2C", "#2c7355", "#14543f") + dots(50, "#fff", 240) + glow(1190, 270, 420, GO, .4) + africa(X, 70, 400, lights=[GO, IV]) + "".join(f'<path d="M{x} {y}h58l-29 66z" fill="{c}" opacity=".95"/>' for x, y, c in [(-20 + i * 74, 150 + 60 * math.sin(math.pi * ((i % 11) / 11)), [GO, IV, TE, "#8FD6A8"][i % 4]) for i in range(12)]) + '<path d="M' + "L".join(f"{-20 + i * 74} {150 + 60 * math.sin(math.pi * ((i % 11) / 11)):.0f}" for i in range(12)) + f'" fill="none" stroke="{GO}" stroke-width="3"/>' + town("", "#062419", GO, 11),
 "magal": lambda: sky("#F2C879", "#FDF1D2", "#F8DEA6") + glow(720, 470, 420, "#fff", .9) + africa(X, Y - 10, S, "#8A6A12", o=.8) + town("mosque", "#1D6B4F", None, 15),
 "africaday": lambda: sky("#0B3D2C", "#14543f") + glow(1190, 270, 420, GO, .35) + africa(X, 40, 420, lights=[GO, "#F0723A", IV]) + cloth(520, 120),
 "enkutatash": lambda: sky("#8FC7DA", "#F7E9B6", "#CDE6DA") + africa(X, Y - 20, S, "#B8860B", o=.75) + f'<path d="M0 {H}V470Q400 400 800 460T1600 430V{H}Z" fill="#5E9A4E"/><path d="M0 {H}V540Q500 480 900 530T1600 510V{H}Z" fill="#3E7D3A"/>' + "".join(flower(R.randint(0, W), R.randint(470, 640), R.randint(22, 46), "#F6C21C", "#C45C26") for R in [random.Random(4)] for _ in range(90)),
}
if __name__ == "__main__":
    with sync_playwright() as pw:
        b = pw.chromium.launch(); p = b.new_page(viewport={"width": W, "height": H})
        for k, f in ART.items():
            if len(sys.argv) > 1 and k not in sys.argv[1:]: continue
            p.set_content(f'<style>body{{margin:0}}</style><svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}">{f()}</svg>'); i = Image.open(io.BytesIO(p.screenshot())).convert("RGB")
            i.save(OUT / f"h-{k}-1600.webp", quality=80, method=6); i.resize((960, 384), Image.LANCZOS).save(OUT / f"h-{k}-960.webp", quality=80, method=6)
        b.close()
