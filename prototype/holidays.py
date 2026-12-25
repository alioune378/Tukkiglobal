"""Dates of the major holidays of African communities, worked out for the years ahead. Used by build.py.
Christian feasts: exact. Muslim feasts: Umm al-Qura calendar, the forecast most countries start from; the moon can move them by a day, so the
celebration lasts long enough to cover it, and the Desk can move it. Ethiopian and Coptic feasts: Julian calendar."""
import datetime as D, json, subprocess
def easter(y):   # Gregorian
    a, b, c = y % 19, y // 100, y % 100; d, e = divmod(b, 4); g = (8 * b + 13) // 25; h = (19 * a + b - d - g + 15) % 30; i, k = divmod(c, 4); l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 19 * l) // 433; n = (h + l - 7 * m + 90) // 25; return D.date(y, n, (h + l - 7 * m + 33 * n + 19) % 32)
def pascha(y): d = (19 * (y % 19) + 15) % 30; e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7; m, r = divmod(d + e + 114, 31); return D.date(y, m, r + 1) + D.timedelta(13)
def hijri(y0, y1):
    js = f"""const f=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{{day:"numeric",month:"numeric",timeZone:"UTC"}}),o=[];for(let d=Date.UTC({y0},0,1);d<Date.UTC({y1 + 1},0,1);d+=864e5){{const p=Object.fromEntries(f.formatToParts(d).map(x=>[x.type,x.value])),k=p.day+"/"+p.month;if(["1/9","1/10","10/12","12/3"].includes(k))o.push([k,new Date(d).toISOString().slice(0,10)])}}process.stdout.write(JSON.stringify(o))"""
    return [(k, D.date.fromisoformat(d)) for k, d in json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)]
def table(y0=2026, y1=2031):
    o, add = [], lambda i, a, b: o.append([i, a.isoformat(), b.isoformat()]); X = lambda n: D.timedelta(n)
    for y in range(y0, y1 + 1):
        add("christmas", D.date(y, 12, 24), D.date(y, 12, 26)); add("newyear", D.date(y, 12, 31), D.date(y + 1, 1, 2)); add("genna", D.date(y, 1, 6), D.date(y, 1, 8)); add("africaday", D.date(y, 5, 24), D.date(y, 5, 25))
        e, p = easter(y), pascha(y); add("easter", e - X(2), e + X(1)); add("fasika", p - X(1), p + X(1)) if p != e else None; n = D.date(y, 9, 12 if (y + 1) % 4 == 0 else 11); add("enkutatash", n, n + X(1))
    H = hijri(y0, y1 + 1); eid = [d for k, d in H if k == "1/10"]
    for k, d in H:
        if d.year > y1: continue
        if k == "1/9": add("ramadan", d, next(x for x in eid if x > d) - X(1))
        else: add({"1/10": "eidfitr", "10/12": "eidadha", "12/3": "mawlid"}[k], d, d + X(1 if k == "12/3" else 2))
    return sorted((x for x in o if x[2] >= "2026-12-20"), key=lambda x: x[1])
if __name__ == "__main__": print("\n".join(" ".join(x) for x in table()))
