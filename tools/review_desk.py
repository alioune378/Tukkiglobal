#!/usr/bin/env python3
"""Builds the founder's Review Desk: one private page with every article still awaiting approval
(full EN/FR text, sources, audience notes, credits) and a checkbox per article. 'Copy my approvals'
produces the line that tools/approve.py takes.   python3 tools/review_desk.py [out.html]"""
import json, pathlib, sys
ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import content_import as ci

cols = ci.load_collections()
approved = set(ci.load_approvals())
arts = [a for a in ci.frontend_articles(cols) if a["id"] not in approved]
label = {c["_dir"]: c["_dir"].replace("global-", "").replace("-", " ") for c in cols}
data = [{"id": a["id"], "sec": a["section"], "cat": a["category"], "batch": label[a["collection"]],
         "where": ", ".join(x for x in [a["city"], a["province"], a["country"]] if x) + f" ({a['scope']})",
         "credit": a["credit"], "rep": a["reportedOn"], "aud": a["audience"], "watch": a["watchUrl"],
         "en": a["t"]["en"], "fr": a["t"]["fr"], "src": a["sources"]} for a in arts]
tpl = (ROOT / "tools/review_desk/template.html").read_text(encoding="utf-8")
out = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ROOT / "prototype/review-desk.html")
out.write_text(tpl.replace("__DATA__", json.dumps(data, ensure_ascii=False).replace("</", "<\\/")), encoding="utf-8")
print(f"{len(data)} articles awaiting approval -> {out}")
