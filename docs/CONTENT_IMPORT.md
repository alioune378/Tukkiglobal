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

New categories: add the key to `CATEGORIES` in `tools/content_import.py` and a `cat_<key>`
label (EN/FR) in `prototype/src/app.template.js`.
