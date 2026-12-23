# ADUNYAA — Implementation instructions for Claude

The founder, Pape Alioune Sène, has selected ADUNYAA Version 01 as the new identity replacing TUKKI and TUKKI GLOBAL. The attached production asset kit is authoritative for the logo and color palette. We are rebranding the existing private prototype, not starting the software project again.

## 1. Audit before changing
Inspect the existing private codebase, branches, shared navigation, theme tokens, localized dictionaries, metadata, icons, manifest, policy templates and tests. Make a dedicated rebrand branch or a clearly reversible commit. Preserve all existing functionality and data. Do not modify LËK production or migrate any database purely to rename a UI label.

## 2. Exact identity and asset mapping
- Visible brand name: ADUNYAA in prose; lowercase custom wordmark in artwork.
- Light header: SVG/01_ADUNYAA_Primary.svg.
- Dark footer or dark header: SVG/02_ADUNYAA_Reverse.svg.
- Standalone icon: SVG/05_ADUNYAA_Icon.svg.
- App/social avatar: SVG/09_ADUNYAA_App_Icon.svg or the provided PNG.
- Favicon: Web/favicon.svg and Web/favicon.ico, PNG sizes for fallbacks; Web/apple-touch-icon.png and manifest PNG icons (192, 512).
- Palette: charcoal #202321, terracotta #B6492F, warm ivory #F9F6F1, white #FFFFFF.
- Logo files are true outlined vectors; use them directly, not a retyped word or CSS approximation. Preserve aspect ratio, contrast and clear space.
- Existing editorial promise: Connecting Africa and its diaspora / Connecter l’Afrique et sa diaspora.
- Proposed optional marketing line: Our world. Our stories. / Notre monde. Nos histoires. Keep the existing promise in functional copy until the founder approves any slogan change.

## 3. Replace visible branding consistently
Replace TUKKI, TUKKI GLOBAL and TUKKI Africa in public-facing labels, EN/FR copy, header, mobile menu, footer, page titles/metadata, social preview if present, accessible logo names, auth screens, contributor/editor/business/admin UI, policy headings, sample labels and app manifest. Use ADUNYAA Info, Mobility, Business, Careers, Return, Community, Stories, Play and Ads where section labels are required; retain hidden/deferred sections. Preserve real user data, policy history, stable internal route IDs, safe database keys and existing access controls. Do not globally replace substrings inside identifiers, secrets, URLs, legal records or migrations without review. Remove old logo assets from active UI references, not from archival history. Keep the Dalal Technologies footer credit if already present.

## 4. Keep the product scope and trust model intact
One bilingual platform, global country taxonomy, proposed Montréal/Laval pilot and staged expansion. Content submission must require human approval; screened directory businesses are independent of sponsorship. Preserve the role matrix, security controls, private-only status and test-fixture labels. Do not make up articles, users, images, verification or metrics. The rebrand does not authorize additional feature development, full streaming or new services.

## 5. Improve the first impression while preserving milestones
Use the existing homepage layout and development progress. Make the logo properly sized on mobile and desktop. Continue the separately approved homepage refinement: concise introduction, early origin/destination search, functional content discovery and approved editorial photography as available. Prefer clear useful navigation over empty decorative categories.

## 6. Verify before handoff
Run actual build/type/lint/tests available in the repo. Check mobile 375px and 390px, tablet and desktop, EN and FR, light/dark artwork, sticky header/menu, auth and search behavior, favicon/manifest, screen-reader logo label, broken links, page titles, existing access controls and private fixture isolation. Search active UI strings for old branding; note deliberate archival/internal exceptions. Share desktop and mobile screenshots plus changed files, exact commands/results, failures and outstanding issues.

Do NOT purchase/register a domain, update public DNS, rename the live hosting project, modify production or publicly deploy without explicit founder approval. The founder saw a potentially available domain; that is not proof of ownership or trademark clearance. Keep implementation reversible and stop for founder review.
