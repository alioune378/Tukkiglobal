"""Dates of the major holidays of African communities, worked out for the years ahead. Used by build.py.
Christian feasts: exact. Muslim feasts: Umm al-Qura calendar, the forecast most countries start from; the moon can move them by a day, so the
celebration lasts long enough to cover it, and the Desk can move it. Ethiopian and Coptic feasts: Julian calendar.
Days of one country or community are shown only to a visitor who chose that country in My space.
National days: Swedish Foreign Ministry list (June 2024), compared with Wikipedia. Where the two differ, both days are kept (Morocco, Tanzania, Algeria).
Ethiopia: Adwa rather than 28 May, a date that divides."""
import datetime as D, json, subprocess
def easter(y):   # Gregorian
    a, b, c = y % 19, y // 100, y % 100; d, e = divmod(b, 4); g = (8 * b + 13) // 25; h = (19 * a + b - d - g + 15) % 30; i, k = divmod(c, 4); l = (32 + 2 * e + 2 * i - h - k) % 7; m = (a + 11 * h + 19 * l) // 433; n = (h + l - 7 * m + 90) // 25; return D.date(y, n, (h + l - 7 * m + 33 * n + 19) % 32)
def pascha(y): d = (19 * (y % 19) + 15) % 30; e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7; m, r = divmod(d + e + 114, 31); return D.date(y, m, r + 1) + D.timedelta(13)
def hijri(y0, y1):
    js = f"""const f=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{{day:"numeric",month:"numeric",timeZone:"UTC"}}),o=[];for(let d=Date.UTC({y0},0,1);d<Date.UTC({y1 + 1},0,1);d+=864e5){{const p=Object.fromEntries(f.formatToParts(d).map(x=>[x.type,x.value])),k=p.day+"/"+p.month;if(["1/9","1/10","10/12","12/3","18/2"].includes(k))o.push([k,new Date(d).toISOString().slice(0,10)])}}process.stdout.write(JSON.stringify(o))"""
    return [(k, D.date.fromisoformat(d)) for k, d in json.loads(subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True).stdout)]
NATIONAL = {c: d.split() for c, d in (x.split("=") for x in """DZ=07-05 11-01,AO=11-11,BJ=08-01,BW=09-30,BF=12-11,BI=07-01,CV=07-05,CM=05-20,CF=12-01,TD=08-11,KM=07-06,CG=08-15,CD=06-30,CI=08-07,DJ=06-27,EG=07-23,GQ=10-12,ER=05-24,SZ=09-06,GA=08-17,GM=02-18,GH=03-06,GN=10-02,GW=09-24,KE=12-12,LS=10-04,LR=07-26,LY=12-24,MG=06-26,MW=07-06,ML=09-22,MR=11-28,MU=03-12,MA=07-30 11-18,MZ=06-25,NA=03-21,NE=12-18,NG=10-01,RW=07-01,ST=07-12,SN=04-04,SC=06-29,SL=04-27,SO=07-01,ZA=04-27,SS=07-09,SD=01-01,TZ=04-26 12-09,TG=04-27,TN=03-20,UG=10-09,ZM=10-24,ZW=04-18""".split(","))}
LOCAL = {"magal": "SN", "timkat": "ET ER", "meskel": "ET ER", "adwa": "ET", "yennayer": "DZ", "yennayerma": "MA", "vodun": "BJ", "heritage": "ZA"}
def table(y0=2026, y1=2031):
    o, add = [], lambda i, a, b: o.append([i.replace("yennayerma", "yennayer"), a.isoformat(), b.isoformat()] + ([LOCAL[i]] if i in LOCAL else [])); X = lambda n: D.timedelta(n)
    for y in range(y0, y1 + 1):
        add("christmas", D.date(y, 12, 24), D.date(y, 12, 26)); add("newyear", D.date(y, 12, 31), D.date(y + 1, 1, 2)); add("genna", D.date(y, 1, 6), D.date(y, 1, 8)); add("africaday", D.date(y, 5, 24), D.date(y, 5, 25))
        e, p = easter(y), pascha(y); add("easter", e - X(2), e + X(1)); add("fasika", p - X(1), p + X(1)) if p != e else None; n = D.date(y, 9, 12 if (y + 1) % 4 == 0 else 11); add("enkutatash", n, n + X(1)); add("meskel", n + X(16), n + X(16)); add("timkat", *[D.date(y - 1, 9, 12 if y % 4 == 0 else 11) + X(130)] * 2); add("adwa", *[D.date(y, 3, 2)] * 2)
        add("yennayer", *[D.date(y, 1, 12)] * 2); add("yennayerma", *[D.date(y, 1, 14)] * 2); add("heritage", *[D.date(y, 9, 24)] * 2); f = D.date(y, 1, 8) + X((4 - D.date(y, 1, 8).weekday()) % 7); add("vodun", f - X(1), f)   # Benin, law of 30 July 2024: second Friday of January, and its eve
    H = hijri(y0, y1 + 1); eid = [d for k, d in H if k == "1/10"]
    for k, d in H:
        if d.year > y1: continue
        if k == "1/9": add("ramadan", d, next(x for x in eid if x > d) - X(1))
        else: add({"1/10": "eidfitr", "10/12": "eidadha", "12/3": "mawlid", "18/2": "magal"}[k], d, d + X(1 if k in ("12/3", "18/2") else 2))
    return sorted((x for x in o if x[2] >= "2026-12-20"), key=lambda x: x[1])
if __name__ == "__main__": print("\n".join(" ".join(x) for x in table()))
