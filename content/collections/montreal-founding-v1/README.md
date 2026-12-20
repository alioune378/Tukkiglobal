# ADUNYAA — Montréal founding content (v1.0)
Research date: 20 December 2026. **Real researched editorial drafts, not sample content and not yet human-approved.**

## What is included
- 9 substantive practical guides, each in English and French (18 Markdown articles).
- `articles.json`: source-of-truth data with bilingual titles, summaries, bodies, sources, dates, geographic tags, risk/priority and image suggestions.
- `en/`, `fr/`: human-readable versions.
- `source-register.csv`: deduplicated official source index.
- `START_HERE_CLAUDE.md`: integration and review instructions.

## Import instructions for Claude
1. Inspect the existing ADUNYAA project and current articles schema, locale behavior, permissions and moderation workflows. Take a backup or create a branch. Do not recreate the site, change branding, or replace database tables.
2. Import the nine canonical articles from `articles.json` into existing article/revision records. Each article has one stable identity and two locale versions; adapt the field names and category taxonomy to the real data model. Treat `status: draft` as a request for the existing editorial draft/review state, not a schema enum to invent. If the system cannot import both locales in one record, link the records through its existing translation mechanism. Make the import idempotent using the stable IDs.
3. Remove/disable dummy article cards **only in private staging** when these new drafts are ready for the existing preview workflow; do not delete unrelated tests, real records or approved data. Do not promote drafts to public merely to fill the front page. Keep sample directory listings hidden from production.
4. In article views, render the body with numbered source references as links or anchors to a clearly visible localized source section. Each source must show the publisher and descriptive label with the exact supplied URL; for cross-language pages show the source language. Do not replace official URLs with guessed translations. Show the actual last source-check date (2026-12-20), separately from the eventual publication and update dates.
5. Use ADUNYAA's existing approved photography assets only where `photo_asset` is set. Use the source photo's genuine credit and a discreet "Illustrative photo / Photo d’illustration" label. The airport photo is a general illustration, not a photo of Montréal-Trudeau. If a photo is missing or unsuitable, keep the article text-only; do not use misleading stock images, generate portraits, or manufacture contributor identities.
6. Queue all articles for human review. For high-priority content on immigration, banking, health coverage, driving, housing, education and business/taxes, have the reviewer reconfirm eligibility, applicability, conditions, and links against current official pages before approval. The sources have been researched and read, but no expert/human editorial sign-off has been given. Show "ADUNYAA Editorial" only if ADUNYAA authorizes that group byline and has taken responsibility for the reviewed copy; never fabricate a person. An optional disclosure can state the guide was AI-assisted and reviewed by the editorial team once that review occurs.
7. Add the localized general-information disclaimer at the end of each article. Maintain source history for substantive changes. Record the actual reviewer, approval time and revision. Use the proposed review interval as an editorial reminder, not an assertion that rules remain unchanged. Allow reporting an error and route corrections into review, never straight to publication.
8. On the homepage prioritize the 30-day guide; feature banking, transportation, apartment search, diploma recognition, school enrollment, business and job-search guides in appropriate categories. Link related guides after publication and only expose the Montréal hub when approved content exists. Do not create empty cities, paid trust badges, fake comments or traffic figures.
9. Validate mobile and desktop, EN/FR switching, source links, accents, article rendering, category and location filters, access permissions, preview vs public states, and imported count (9 canonical guides, 18 locale versions). No production deployment without the owner's approval.

## Editorial workflow for subsequent cities
Research by topic and destination using first-party sources; compare jurisdiction-specific requirements and avoid assuming every newcomer has the same status. Write original step-by-step explanations instead of republishing official prose. Include official actions, source links, date checked and exceptions. A human editor approves each locale and publishes using the existing workflow. Direct corrections or expired content back to review.

## Content limitations
- This is a first Montréal/Québec launch batch, not general guidance for all of Canada. Some federal rules apply nationwide, but school, health, transit, tenancy and driving details are jurisdiction-specific.
- Fees, program eligibility, processing times, schedules and business rules can change. The articles intentionally avoid most fixed price/deadline figures and link to current schedules.
- Sources are English or French official pages; the language of each is recorded. No guessed equivalent-language URLs.
- Three articles (banking, car, housing), plus school enrollment, have no specified matching image. Text-only is acceptable until a suitable approved image is available.
- The content is original paraphrase, AI-assisted research, not an official government publication, endorsement or individualized professional advice. No contributors, personal stories, reviews or businesses have been invented.
