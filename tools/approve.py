#!/usr/bin/env python3
"""Founder approval of editorial articles.

Usage:
  python3 tools/approve.py APPROVE: id1, id2, id3      # the line copied from the Review Desk
  python3 tools/approve.py --list                       # show what is approved / still in review
  python3 tools/approve.py --revoke id1                 # put an article back in review

Approvals are stored in content/approvals.json (who, when). Approved articles
lose the review line on the site and show "Reviewed and approved by …".
The same record becomes the reviewer step in the database workflow
(transition_revision 'approved' then 'published') once Supabase is live.
"""
import json, pathlib, re, sys, datetime

ROOT = pathlib.Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT / "tools"))
import content_import  # noqa: E402

REVIEWER = "Pape Alioune Sène"
FILE = ROOT / "content" / "approvals.json"


def load():
    if FILE.exists():
        return json.loads(FILE.read_text(encoding="utf-8"))
    return {"note": "Founder editorial approvals. Edited only through tools/approve.py.", "approved": []}


def save(d):
    d["approved"].sort(key=lambda x: x["id"])
    FILE.write_text(json.dumps(d, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def all_ids():
    return {a["id"]: a for c in content_import.load_collections() for a in c["articles"]}


def main(argv):
    arts = all_ids()
    d = load()
    have = {x["id"] for x in d["approved"]}
    if not argv or argv[0] == "--list":
        print(f"approved {len(have)} / {len(arts)}")
        for i, a in arts.items():
            print(("  ✓ " if i in have else "  · ") + a["translations"]["en"]["title"] + f"  [{i}]")
        return 0
    if argv[0] == "--revoke":
        ids = set(re.split(r"[\s,]+", " ".join(argv[1:]).strip()))
        d["approved"] = [x for x in d["approved"] if x["id"] not in ids]
        save(d)
        print(f"returned to review: {', '.join(sorted(ids))}")
        return 0
    text = " ".join(argv).replace("APPROVE:", " ")
    ids = [x for x in re.split(r"[\s,]+", text) if x]
    unknown = [i for i in ids if i not in arts]
    if unknown:
        print("unknown article ids (nothing changed):", ", ".join(unknown))
        return 1
    today = datetime.date.today().isoformat()
    added = [i for i in ids if i not in have]
    for i in added:
        d["approved"].append({"id": i, "approved_by": REVIEWER, "approved_on": today})
    save(d)
    print(f"approved {len(added)} new, {len(have) + len(added)} / {len(arts)} total")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
