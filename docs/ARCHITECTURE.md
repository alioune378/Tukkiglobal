# My African Network (formerly ADUNYAA, TUKKI GLOBAL) — Architecture (Milestone Zero)

## Recommendation: greenfield
The LËK repository was not provided, so it could not be audited. Starting a new
repository is recommended regardless: the platform's core value (editorial workflow,
roles, screening, bilingual geography) lives in the database and server rules,
which have to be designed for it anyway. If access to LËK is given, it will be
reviewed read-only for small reusable pieces (UI components, i18n helpers,
deployment config). LËK production will not be touched.

## Stack (low recurring cost)
| Layer | Choice | Cost at MVP scale |
|---|---|---|
| Web app | Next.js (App Router) + TypeScript, server components, mobile-first CSS | free |
| Data, auth, storage | Supabase: PostgreSQL + row-level security, email magic-link auth, storage | free tier to start (needs your approval) |
| Search | PostgreSQL full-text search (built into migration 0001) | free |
| Hosting | Netlify (private previews, password-protected until launch) | free tier |
| Source control | GitHub, private repo | free |

No other paid services. No ad network, billing or payment processing.

## Security model (enforced in the database, not only in the UI)
- Clients can read only what row-level security allows. Anonymous visitors see
  published, non-fixture content and screened businesses only.
- Clients have **no UPDATE privilege on any status column**. Every status change
  goes through one function per workflow (`transition_revision`,
  `screen_business`, `review_campaign`, `reconcile_payment`) that checks role,
  allowed transition and conflicts of interest, then writes an audit event.
- Nobody approves their own work: editors cannot approve or publish their own
  content; reviewers cannot screen their own business or review/reconcile their
  own campaign.
- Editing published content creates a new revision. The live version stays
  public until the update is approved and published; the old one becomes
  `superseded`.
- Business screening never reads payment data. A campaign can only be approved
  for a business that passed screening.
- Ad measurement stores raw impression/click events only, accepted only for
  approved campaigns within their dates. No editable aggregate counters.
- Fixtures carry `is_fixture = true` and are excluded from every public query.

## Editorial workflow
```
draft → submitted → under_review → approved → published
                         ├→ revision_required → submitted (author correction)
                         └→ rejected (note required)
draft / submitted / revision_required → withdrawn (author or editor)
published → withdrawn (editor, note recorded)
published + edit → new draft revision (old stays live) → … → published (old = superseded)
```

## Roles
reader, contributor (both granted at signup), business_owner (granted when a
business is registered), editor, commercial_reviewer, admin (granted only by an
admin, audited).

## Geography
`countries` supports every ISO country; seeded with all 54 African countries and
the 9 priority destinations (CA, US, FR, GB, ES, IT, CN, AE, TR). Launch markets
(`is_launch_market`): France, United Kingdom, Canada, United States. `cities` is
ready for city-level hubs but not seeded yet. Content and businesses carry destination country/city,
and content can also carry an origin country (for "from X, living in Y" search).

## Sections
All 8 platform sections exist in the data model (`sections` table). Only Info,
Mobility, Business and Stories are enabled. Careers, Return, Community and Play
stay hidden until they have real content.

## Folder structure (target for Milestone A)
```
my-african-network/  (repo currently named Tukkiglobal)
  brand/                 approved logo kit, copied unchanged from 02_Approved_Final
  docs/                  ARCHITECTURE.md, CHANGELOG.md, DEPLOYMENT.md (Milestone A)
  supabase/
    migrations/          0001_foundation.sql …
    seed/                reference data only (no invented content)
    fixtures/            labelled test data, never loaded in production
    tests/               run_tests.sh — local Postgres security tests
  prototype/             Milestone Zero static prototype (design review only)
  app/                   Next.js app (Milestone A)
    app/[locale]/        en / fr routes: home, guides, search, businesses,
                         contribute, dashboard, admin, policies
    lib/supabase/        server + browser clients
    lib/i18n/            dictionaries en.json / fr.json
    components/
```

## Missing prerequisites (blocking Milestone A)
1. The three strategic documents named in the brief — only the brief and the logo
   kit were provided.
2. LËK repository access (optional now that greenfield is recommended).
3. Your approval to create: a private GitHub repo, a Supabase project (free
   tier), a Netlify site (free tier, private).
4. A sending address/domain for magic-link sign-in emails (Supabase's built-in
   sender is rate-limited and fine only for testing).
5. Who the first editor and commercial reviewer accounts belong to.
6. Policy texts (privacy, editorial, advertising) need legal review before launch;
   Launch markets mean GDPR (France), UK GDPR, PIPEDA/Quebec Law 25 (Canada) and US
   state privacy laws all need review.
