# ADUNYAA — full founding content collection, v2.0
Research date: 20 December 2026. AI-assisted, source-based editorial drafts. **Do not publish without human review.**

This integrated collection contains **47 canonical articles and 94 EN/FR versions** (38 new articles plus the 9 existing Montréal articles), 105 distinct source URLs, and 17 public institutional resource cards. The previous Montréal stable IDs and slugs are preserved. This is an initial international collection, not exhaustive coverage of all countries or demographic groups.

| Section | Articles | Locale versions |
|---|---:|---:|
| Business | 11 | 22 |
| Careers | 5 | 10 |
| Community | 2 | 4 |
| Info | 6 | 12 |
| Mobility | 13 | 26 |
| Play | 4 | 8 |
| Return | 2 | 4 |
| Stories | 4 | 8 |

## File map
- articles.json — canonical import set; one stable identity per article with en and fr translations.
- en/ and fr/ — human-readable Markdown for review and fallback.
- source-register.csv — source URL and publisher index, with associated article slugs.
- content-index.csv — inventory with category, geography and review priority.
- public_resources.json — noncommercial public informational links; do not insert into the business profiles table.
- CONTRIBUTE_PAGE_EN_FR.md and BUSINESS_DIRECTORY_AND_ADS_EN_FR.md — proposed localized copy for existing pages, not fake records.

## Instructions
1. Audit the actual existing ADUNYAA repository, schema, category and location taxonomy, translations, access policies and moderation. Work on a private branch/staging; take a backup. Do not rebuild the app or overwrite the existing accepted brand, design, data or tests.
2. Import all articles idempotently by stable ID; if the nine Montréal articles already exist, preserve their existing revision state and editorial history and do not reset approval. For new items, map the supplied draft flag to the actual draft workflow. Never silently overwrite approved content. Adapt source, type, translations, cities, and category to the current schema. Use `section` as a suggested mapping for Info, Mobility, Business, Careers, Return, Community, Stories, Play; additional category tags are not separate apps. No speculative schema migrations.
3. Keep all new content unpublished until the authorized human editor reviews it. Staff verifies official source links and exact eligibility, deadlines, tax and legal requirements in the applicable jurisdiction. Record the reviewer, timestamp and version; never invent human bylines or apply an automatic approval. Handle corrections through the same review and source-history workflow. Date of research is not a publication date.
4. Render inline source numbers as anchors to a visible list of localized links, including organization and source language; preserve exact URLs. Display date last checked, eventual publication date and content disclaimers. For documentary stories and external interviews, show explicit original attribution; never imply ADUNYAA conducted interviews. All summaries are original prose; link to the original report rather than reproducing it.
5. Play records are editorial selections pointing to official providers, not uploaded/hosted copies. Use a clear “View on original site / Voir sur le site officiel” action; check the live provider page for actual viewing availability and territory/access restrictions. Do not promise free playback. No embeds, posters, still images, media downloads or arbitrary iframe URLs unless separately authorized, recorded, and supported safely. Hide Play until approved content exists.
6. Use existing approved photographs only for matching themes. New records have no photo assigned because the prior pack doesn't necessarily match each place or subject. Do not use stock or AI portraits to represent named people, or misleading photographs of real events. Named stories should stay text-only until rights-cleared media are available. Keep genuine credits and labels.
7. Resource links are NOT partner, advertiser, verified or screened business profiles. Do not populate a directory with invented listings. Use the provided separate page copy and follow manual owner consent and screening. No fake testimonials, users, metrics, business approval, fees, or sponsor status. Do not launch ad campaigns.
8. Front page: select a diverse mix of approved guides, business/career explainers, stories, culture and Play; for staging, show new drafts only in private preview. Expose approved country hubs only when content exists. Preserve all supported African countries and diaspora destinations in the existing taxonomy; never invent local articles or events. Do not force a story about one place to represent an entire continent.
9. QA: verify EN/FR with accented characters and exact source links, content index counts, preview access and privacy, search and filters, visible source citations, no public draft leakage, no duplicate Montreal revisions, mobile layouts, external-link behavior and no fake directory records. Do not deploy publicly without owner's approval.

## Editorial capacity and limitations
- This batch offers 9 new broad arrival guides (Toronto, NYC, Paris, London, Madrid, Milan, Dubai, Istanbul, China nationwide); it does not yet contain a complete banking, housing, transport, and education guide for every city. Expand only when researched.
- Six African formalization guides cover Senegal, Côte d’Ivoire, Ghana, Nigeria, Kenya and Cameroon; return and cultural/story content broadens African coverage. Do not claim all African countries have complete content.
- No original ADUNYAA interviews or firsthand testimony are asserted. The original-interview/contributor queue is separate to collect authentic material with consent. The documentary stories and interview summaries are curated external sources.
- No dated local event listings, live news feed, or real commercial campaigns supplied; those depend on time-sensitive verification and owner consent. No invented businesses; business directory remains empty until screened profiles exist.
- Review suggestions: high-risk guides every 30 days or on reported changes; lower-risk culture/stories/links every 90 days, with separate playback and rights checks at publication.
- No image rights or endorsements are implied. General information only, not individualized legal, medical, immigration or financial advice.
