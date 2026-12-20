# ADUNYAA — Development changelog
(Formerly TUKKI GLOBAL. Entries below 2026-12-20 use the old name and are kept as history.)

## 2026-12-20 — Rebrand to ADUNYAA (branch `rebrand/adunyaa`, not merged, not deployed)

Founder selected ADUNYAA Version 01; brand kit V1.0 is authoritative.

### Changed
- `brand/`: ADUNYAA SVG + Web assets copied byte-for-byte from the kit (checksums verified);
  old TUKKI GLOBAL assets moved to `brand/archive/` (no longer referenced by the UI).
- Header uses `01_ADUNYAA_Primary.svg` (44 px tall desktop, 38 px mobile = 142/122 px wide,
  above the 120 px brand minimum); footer uses `02_ADUNYAA_Reverse.svg`. Single wordmark
  replaces the old desktop/compact pair.
- Favicon (`favicon.svg` inline + `favicon.ico`), `apple-touch-icon.png`, PWA
  `manifest.webmanifest` with 192/512 icons, `theme-color`, description and Open Graph tags.
- All visible EN/FR strings, page titles, aria-labels and metadata: TUKKI / TUKKI GLOBAL →
  ADUNYAA. Editorial promise unchanged; the proposed line "Our world. Our stories." is NOT used
  until approved.
- Language preference key `tukki.lang` → `adunyaa.lang` (old key still read, so saved
  choices survive).
- Comment headers in migration/seed renamed (no schema change); local test database renamed.
- Fix found during testing: section headings could overflow by 2 px at 375 px wide; they now wrap.

### Unchanged
Database schema, RLS, workflows, roles, launch markets (FR, GB, CA, US), test-fixture
labelling, Dalal Technologies credit, layout and features.

### Test results (actual)
- Prototype: 81 passed, 0 failed (`python3 prototype/tests/test_prototype.py`) at 1440, 820,
  390 and 375 px, EN and FR. First run: 80/1 (375 px overflow) — fixed and re-run.
- Database: 45 passed, 0 failed (`supabase/tests/run_tests.sh`).

### Deliberate exceptions (old name kept)
- GitHub repo `alioune378/Tukkiglobal` and Netlify project `tukkiglobal` — renaming needs approval.
- Fallback read of `tukki.lang`; archived assets; historical changelog entries.

### Not present yet (nothing to rebrand)
Dashboards, contributor/editor/admin screens, policy pages and real auth screens are not built
yet (Milestones A–D); the sign-in dialog shell is rebranded.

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
