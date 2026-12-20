# ADUNYAA — Global Content Expansion, batch 01
Research date: 20 December 2026. **45 new canonical drafts, 90 complete EN/FR versions, 56 distinct official or institutional source URLs.** Incremental import, no duplicates of the original 47 articles. If all original records are still present, the combined library is 92 original articles / 184 locale versions, representing 29 distinct primary country codes plus multi-country content. No new Montréal-specific guides.

## Claude handoff
This batch follows the existing founding collection's JSON schema and adds scope suggestions for the geography work you just completed. Do not replace the founding 47 or alter their approvals, revisions or articles. Work against the current repo/schema before any import, use a private review/staging workflow, and deploy only after authorized human approval. The package contains no fake users, advertisers, events, directory listings, approvals, human authors or publish dates.

1. Import `articles.json` idempotently by stable ID and slug. The existing 47 are not included. Resolve every new country code against the current location taxonomy; add supported country metadata if missing, not placeholder records.
2. Match the live implementation's `scope` enum and `geo.json` layout. The supplied `geo_scope_suggestions.json` is merge input, not a replacement of existing config. Scope suggestions are city, province, nationwide, multi-country, worldwide; map these to actual enum names. Preserve old geography overrides. Province values outside Canada/US are readable suggestions; normalize to the actual canonical IDs without narrowing jurisdiction. Nationwide items have null city. Do not falsely assign country-wide guides to a capital. For Kenya passport and cross-border stories, respect scope, related_countries and audience notes. The Kenyan passport article is for Kenyan citizens abroad; worldwide does not mean every nationality is eligible.
3. Follow Claude's per-article text architecture: import one canonical record plus EN/FR text, generate files using the current build script, and retain lazy loading and duplicate protection. Use section mapping and topic categories from the package; map any unsupported category to an existing meaningful tag without creating empty navigation.
4. Every article remains draft. Human reviewer must inspect each source in its full current context, verify exact legal/health/financial procedures, and compare both languages. Sources were retrieved via indexed official pages and extracts on the research date; not all were opened in a live browser or checked end-to-end. **Research date is not human verification, approval, or publication date.** Record actual verification and publication dates only after the event. Review high-risk topics at least every 30 days or sooner after changes; normal topics every 90 days. France student housing assistance and US Marketplace changes need prompt review because they refer to date-specific government changes. Check current rules in every guide at publication.
5. Render each numbered citation [1], [2], etc. to the correct source entry, with publisher, language, exact URL and research date. For Play, external link ONLY (use existing external_watch_url/playback_mode field). Do not extract, host, embed or promise availability of third-party media, or copy posters. Check playback/access at publication. For reported stories, attribute the original journalist, publisher and reporting date; never claim these are ADUNYAA interviews or verify present-day roles without fresh evidence.
6. Preserve the geographically neutral default homepage, country/region filters spanning *all* sections, and related article limits. Do not manufacture photo priority. No new photos are provided or assigned; select only matching region/subject photos with rights and genuine credits from the approved bank. For example never use a Montréal city photo for Toronto or a generic portrait as Mariam Koné or Bob Kamwanya. Do not show a photo of a different culture as Ghanaian kente or Ethiopian Gifaataa. Text-led cards are acceptable. Distinguish general illustrative photography from real local imagery.
7. Validate article slugs, EN/FR pairing, UTF-8, source anchors, content deduplication and geographic tags; test all relevant country filters on mobile and desktop. Ensure drafts do not appear in public search, feeds, sitemap, related links or index. Verify existing tests, including the 131 site and 99 database checks where still applicable. Do not silently reset old review history. Preview in private staging first.
8. Keep this package noncommercial: no sponsored or verified business profiles, claims of endorsement or fake advertisers.

## Package structure
- articles.json — the 45 new canonical records (incremental)
- geo_scope_suggestions.json — mapping input for geography, not a production config replacement
- en/ and fr/ — all 90 complete human-readable Markdown drafts
- content-index.csv — review, title, scope and category inventory
- source-register.csv — exact source links and associated article slugs (research inventory, not continuous monitoring)
- country-coverage.csv — original package and new package totals (file-based, not a live site audit)
- EDITORIAL_PIPELINE.md — lean recurring research workflow and review rules
- NEXT_58_RESEARCH_BACKLOG.md — topics to research next; **not articles and never seed into the public content table**
- QA_REPORT.txt — static package validation

## New articles by site section
| Section | Batch 01 | Combined if founding collection retained |
|---|---:|---:|
| Business | 4 | 15 |
| Careers | 12 | 17 |
| Community | 2 | 4 |
| Info | 10 | 16 |
| Mobility | 12 | 25 |
| Play | 2 | 6 |
| Return | 1 | 3 |
| Stories | 2 | 6 |

## Content scope and next milestone
The 150-article collection is a phased editorial target. After this package, 58 additional original articles remain to research and write. These are drafts, not 92 live approved articles. Some countries have only one new guide or one cultural piece, so country coverage does not imply completeness. Sources are indexed extracts and links; no independently interviewed contributor or rights-cleared new image is claimed.
