# Importing researched articles (any city or country)

Every researched batch uses the same format, so new cities need **no design or code changes**.

## 1. Add the collection
```
content/collections/<collection-id>/      e.g. paris-founding-v1, london-founding-v1
  articles.json        the source of truth (format below)
  source-register.csv  optional deduplicated source index
  en/  fr/             optional human-readable copies
  README.md            the research brief / START_HERE
```
`articles.json` = `{collection, version, source_checked_at, status:"draft_only", articles:[...]}`;
each article follows `content/schema/article.schema.json` (same fields as the Montréal batch):
stable `id`, `slug`, `content_type`, `category`, `country` (ISO-2), optional `province`/`city`,
`status:"draft"`, `source_checked_at`, `review_interval_days`, `review_priority`,
`author_display:null`, optional `photo_asset` (must already be an approved photo in
`prototype/assets/photos`, else `null` = text-only), `translations.en|fr` {title, excerpt,
body_markdown, disclaimer, reading_minutes} and `sources[]` {organization, label_en, label_fr,
url (https), source_language, accessed_on}. Bodies use `## headings`, `- lists`, `**bold**`
and `[n]` references to source n.

## 2. Validate and generate
```
python3 tools/content_import.py validate   # rejects missing locales, bad refs, non-https or
                                           # unapproved photos, invented bylines, non-draft status
python3 tools/content_import.py sql        # writes supabase/seed/content/<collection-id>.sql
```
Run the SQL with the Supabase service role. It is idempotent (stable ids; safe to re-run) and
every locale lands as **submitted = in editorial review**. Re-importing changed text never
overwrites a revision under review or the live text; it queues a new revision instead. Sources
are kept per collection version (history).

## 3. Review and publish (unchanged workflow)
Editors review each locale separately: submitted → under review → approved → published, with
the audit trail. Published guides show sources, the source-check date, disclaimer, related
guides and a "Report an error" form that feeds the review queue.

## 4. Preview
`python3 prototype/build.py --staging` builds `prototype/dist-staging/` (private preview,
includes drafts, marked "In review"). `python3 prototype/build.py` builds the production site,
which never contains drafts. Tests: `prototype/tests/test_staging.py`, `supabase/tests/run_tests.sh`.

## 5. Geography and scale (hundreds of guides)
- **Scope.** Every article applies at one level: `city`, `subnational` (province/state),
  `national`, `regional` (several countries or a continent) or `global`. It is derived from the
  location fields, or stated in the collection's `geo.json` (keyed by slug, with a reason) when a
  guide is filed under a service city but covers a whole province or country. The validator and
  the database (migration 0004) reject a scope that does not match the location fields.
- **One place, one piece of research.** `validate` compares every article with every other one
  (6-word shingles, per language). A guide that largely repeats another place's guide with the
  names swapped is rejected. Coverage grows only by researching each destination separately;
  never re-tag an article's location to balance the front page.
- **Front page.** Nothing is wired to a place. By default the lead is a multi-country or
  worldwide guide, no city appears more than twice and no country more than three times while
  other suitable articles exist, and the top block spans at least three continents. Order among
  equals rotates daily (`?seed=N` pins it). Choosing a destination (route form, "Start with",
  region buttons) re-filters every section; broader guides are labelled as such, and a place
  with no research says so honestly and asks for contributors.
- **Related reading** (computed at build time across all collections): geography (city >
  province/country > shared countries > continent, plus broader guides that apply there),
  category and subject words; at most two from one city, and one same-topic guide from another
  place when one exists.
- **Page weight.** The page carries a light index (titles, excerpts, places, scope). Each
  article's text, disclaimer and sources are written to `content/<slug>.json` and load when the
  article opens; topic lists page in steps of 12. With Supabase live, the same split maps to the
  `published_content` view (indexed by country and scope) and full-text search moves server-side.

## 6. Per-collection editorial files
- `geo.json` (slug -> `geo_scope`, optional `province` as an ISO 3166-2 code, optional
  `audience` {en, fr}, and a `reason`). Package scope suggestions are mapped here, never written
  into the delivered `articles.json`.
- `photos.json` (slug -> `photo_asset`, `reason`): only licensed photos from the approved bank
  whose place matches the article. Anything else stays text-led.
- Approvals: `python3 tools/review_desk.py` builds the founder's Review Desk of drafts;
  `python3 tools/approve.py APPROVE: id1, id2` records approval; production builds include only
  approved articles.
- Research backlog topics (docs/editorial/) are never imported.

## 7. Expansion toolkit
- Templates and required sections: `content/templates/README.md` (opt in per collection with
  `"template_version": 2`).
- Starter-pack topic per article is derived from category and title; state `pack_topic` in
  articles.json to override. Hubs (`#place/XX`) show coverage per destination.
- `python3 tools/content_import.py overlaps` before each import: resolve or justify overlaps.
- `python3 tools/photo_intake.py` to add photos (local photos only illustrate their own place).
- Approvals: `tools/approve.py` (records who, when, how); add `verified_on` only after an editor
  has checked the sources page by page.

New categories: add the key to `CATEGORIES` in `tools/content_import.py` and a `cat_<key>`
label (EN/FR) in `prototype/src/app.template.js`.
