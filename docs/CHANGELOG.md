# TUKKI GLOBAL — Development changelog

## 2026-12-19 — Launch markets + hosting setup

### Changed (founder decision)
- Launch markets are now France, United Kingdom, Canada and United States (replacing the
  Montréal/Laval-only pilot). New `countries.is_launch_market` flag; Montréal/Laval city
  seed removed (`cities` stays ready for city hubs later).
- Homepage: topic strip, destination search group, quick picks and destination tiles now
  lead with the four launch markets. Test business cards moved to Paris/London/New York.
- Added `netlify.toml` (publishes `prototype/dist`, noindex and security headers) and `.gitignore`.

### Test results (actual)
- Prototype: 56 passed, 0 failed. Database: 45 passed, 0 failed.

## 2026-12-19 — Homepage revision 2 (private, not deployed)

Founder feedback: homepage felt like a landing page, not a media/community destination.

### Changed
- Hero cut to one headline + tagline; origin → destination search moved directly under it
  (starts at 304 px on a 390 px phone; featured content starts in the first desktop screen).
- New featured block (lead story + three secondary items), photo-led guide rail, dark
  stories band, business cards (screened badge, sponsored disclosure example, free-listing
  card), destination tiles, contributor formats block.
- Editorial-process explanation moved to the bottom and condensed.
- Mobile: bottom tab bar (Explore, Guides, Businesses, Contribute), swipeable card rails,
  topic strip, tighter spacing; "Contribute" header button hidden on phones (tab bar has it).
- All placeholder titles reworded as obvious samples and tagged TEST; every image area is a
  labelled photo slot ("approved image needed"). No real articles, businesses or figures.
- Database schema, governance rules and MVP scope unchanged.

### Test results (actual)
- Prototype: 54 passed, 0 failed (Chromium, 1440/820/390 px, EN and FR). During the work 3
  checks failed (quick-pick chips under the 36 px touch target) and were fixed; visual review
  also caught a crowded FR mobile header, an overlapping prototype ribbon and rail cards
  touching the screen edge — fixed.
- Database: unchanged, 45 passed, 0 failed.

### Open
- Approved editorial photography is needed before the prototype can show real imagery.

## 2026-12-19 — Milestone Zero (private, not deployed)

### Added
- `brand/` — approved SVG and web icon files copied byte-for-byte from
  `02_Approved_Final` (checksums verified). No logo redrawn or recolored.
- `supabase/migrations/0001_foundation.sql` — schema, roles, editorial workflow,
  business screening, campaigns, manual payment reconciliation, raw ad events,
  audit trail, full-text search, row-level security.
- `supabase/seed/0001_reference_data.sql` — 54 African countries, 9 priority
  destinations, Montréal/Laval pilot, 8 sections (4 enabled).
- `supabase/tests/` — throwaway local PostgreSQL 16 + Supabase auth shim; 45
  security and workflow tests.
- `prototype/` — static bilingual (EN/FR) homepage with approved logos, route
  finder, section filters, sign-in dialog shell; build script; 46 browser tests.
- `docs/ARCHITECTURE.md`.

### Test results (actual)
- Database: 45 passed, 0 failed (`supabase/tests/run_tests.sh`).
- Prototype: 46 passed, 0 failed (`python3 prototype/tests/test_prototype.py`),
  Chromium at 1440, 820 and 390 px. First run had 7 failures (logo under 128 px
  minimum, EN/FR toggle too small to tap, mobile header 10 px too wide, one
  faulty test) — all fixed and re-run.

### Known limitations
- Prototype sign-in is a non-functional shell: no account is created, no email
  sent. Real auth arrives with Supabase in Milestone A.
- Route search in the prototype does not query anything; it says no guides are
  published yet.
- Database tests use a local stand-in for Supabase's `auth` schema, not a real
  Supabase project. Must be re-run against Supabase in Milestone A.
- Next.js app not scaffolded: package installs are blocked in this build
  environment. Will be done once the GitHub/Supabase setup is approved.
- Policy pages not written (need approval and legal review).
- Not yet tested with a screen reader or on real phones.
- Footer carries a "Built by Dalal Technologies" credit; remove if not wanted.
