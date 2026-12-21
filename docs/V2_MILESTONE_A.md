# ADUNYAA V2 — Milestone A: audit and private prototype

Branch `v2` · build `python3 prototype/build.py --v2` → `prototype/dist-v2` · tests `prototype/tests/test_v2.py`.
The live site (`main`, adunyaa.netlify.app) is unchanged. Nothing in V2 is deployed publicly.

## 1. What is reused as is
| Asset | Where | V2 use |
|---|---|---|
| Logo, Source Sans 3, terracotta/charcoal palette, square editorial style | `brand/`, `prototype/assets` | Same identity, new information architecture |
| 92 approved EN/FR articles, sources, research dates, approval records | `content/`, `content/approvals.json` | Guides inside every need, place and search result |
| Geography: scope levels, ISO subdivisions, continents, destination logic | `tools/content_import.py`, migration 0004 | "Your city" selector, Explore, local filtering |
| Starter-pack topics, article formats, per-article content files | `content_import.py`, build | Need pages, Explore coverage, lazy article loading |
| 17 approved official resources | `public_resources.json` | Shown by place and need |
| `businesses` table, `screen_business()`, owner re-screening on edit, `screening_status` | migration 0001 | Business directory (no change to the screening rule) |
| `campaign_requests`, disclosure labels, `ad_events`, payment reconciliation | migration 0001 | Sponsored placement later; labelled, never ranking |
| Roles, RLS, SECURITY DEFINER transitions, `workflow_events` audit log | migrations 0001–0004 | Same pattern for every new listing type |
| Editorial review, approvals tool, Review Desk, draft privacy | `tools/` | Unchanged; content approval stays separate from listing screening |

## 2. What changes
- **Homepage**: from front-page journalism to needs-first: place, universal search, 12 need tiles
  (New here, Immigration, Housing, Money & banking, Study, Find work, Start a business, Find a
  business, Community & faith, Events, Culture & Play, Back home in Africa), then "Start here in
  {city}", local directory, opportunities, community & events, stories & Play, official resources.
- **Navigation**: Home · Explore · Opportunities · Community · My ADUNYAA (bottom tabs on phones;
  top bar on desktop, plus Play). The newspaper section nav and topic strip are retired in V2.
- **Place**: one "Your city" selector (country + optional city) drives every screen.
- **Personalization (My ADUNYAA)**: optional origin, destination, city, life situation; reorders
  need tiles and the starter list; saved items; my submissions. No account needed; on-device only
  in the preview.
- **Search**: one box across guides, listings, organizations, opportunities, events, Play and
  official resources, with type labels; understands needs ("braids", "mosquée", "contractor") and
  places ("Laval"); paid placement never affects order.
- **Submissions**: business, organization, event, opportunity and community-request forms with
  required fields, private contact, consent, regulated-category licence check, fundraising
  restricted to the organization's own donation page, blocked categories (visas, loans, investment
  returns, money transfer), non-discrimination pledge, mandatory expiry for opportunities/requests.
- **Article reader**: same sources, research date, change notice and approval line as the live site.

## 3. Database changes (proposed migration 0005, Milestone B)
All new tables: RLS on, writes only through SECURITY DEFINER functions, every status change logged in
`workflow_events`, contact details private by default, `is_fixture` for test rows.
- `organizations` (owner, type: student/professional/cultural/worship/charity/support/education,
  description, country/city/area, public links, `donation_url` (https, own domain), screening
  status, `risk_tier`).
- `businesses` additions: `services text[]`, `service_area`, `languages text[]`, `opening_hours jsonb`
  (only when confirmed), `licence_number` + `licence_checked_at` (required for regulated categories),
  `slug` for shareable URLs, `risk_tier`.
- `listing_media` (business/organization photos and logos: owner-supplied, rights attestation,
  moderation status).
- `opportunities` (type, title, description, place/scope, `expires_on` NOT NULL, apply method,
  pay/terms, `non_discrimination_attested`, status: pending/approved/rejected/expired/archived).
- `events` (organizer org, type, starts_at, ends_at, venue/online, price text, link; auto-expire
  after end).
- `community_requests` (need, category, place, expires_on; responses go through ADUNYAA).
- `inquiries` (listing, sender name/email private to the listing owner, message, created_at) and
  `listing_stats` (daily counts: views, search appearances, website clicks, contact clicks,
  inquiries; aggregated, no personal data).
- `reports` (any item, reason, reporter optional, moderator outcome).
- `user_preferences` (origin, destination, city, situation, interests; owner-only RLS) and
  `saved_items` (owner-only).
- `sponsorships` (link to `campaign_requests`; disclosure label mandatory; excluded from organic
  ranking by construction).
- Search: `search_index` view (UNION of published content, approved listings, organizations,
  current opportunities and events) with tsvector EN/FR and place columns.

## 4. Risks and limitations
- **Empty marketplace**: there are no real listings yet; the preview shows honest empty states and,
  optionally, flagged illustrative examples with generic names. Real value needs the founding
  partners recruited in parallel (20 businesses, 10 associations…).
- **Trust and fraud**: immigration services, finance, property, health and fundraising need stronger
  review. Phase 1 blocks visa/loan/investment/money-transfer listings and residential rentals
  (compliance review first).
- **Privacy and law**: inquiries and reports hold personal data → retention policy, consent text,
  privacy notice and terms are needed before going live (Québec Law 25, GDPR for France/UK users,
  US state laws). Non-discrimination rules apply to housing and employment.
- **Moderation load**: every listing is screened by a person; capacity limits launch speed.
- **Accounts**: owner management, uploads and following need Supabase Auth (Milestone B).
- **Content depth**: guides average ~160 words; comprehensive guides follow the new templates.
- **Founder-linked businesses** can test workflows but are not proof of demand.

## 5. Homepage and navigation (prototype)
See the private preview: "The 4 journeys" in the top ribbon walks through
1. a newcomer from Senegal arriving in Montréal,
2. a student from Cameroon starting in Paris,
3. a consumer searching "braids Laval",
4. a business owner and an association submitting a profile, event and opportunity.

## Next (Milestone B, after founder approval)
Migration 0005 + tests, Supabase project (needs approval: cost), accounts for owners, submission →
moderation queue → publication, real search index, shareable listing pages, pilot onboarding in
Montréal/Laval, selected US markets and Dakar.
