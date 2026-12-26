# My African Network — Development changelog
(Formerly ADUNYAA and TUKKI GLOBAL. Older entries use the names of their time and are kept as history.)


## 25 December 2026, late night: faster directory rebuild

- Putting the US directory together took 10 to 12 seconds, so the listing check passed Netlify's 15 seconds and was started again up to three times. Each name is now prepared once: same result, about six times faster (measured on 15,000 records). What does not fit in a run waits for the next one.

## 25 December 2026, night: replies to events (pilot cities)

- Approved by the founder. An organizer in Columbus (US) or Montréal can let people say "I'm coming" on the event page, with a number of places if he wants. Off unless he ticks the box.
- Kept: name, email, date, language, and the mark of the guest's private link. Seen by the organizer only, through his private link. The Desk and moderators see a number.
- Erased by the hourly job when the event's day is over (Columbus and Montréal time), at once when it is cancelled or removed. Never in the safety copies. An event hidden after reports keeps its list, closed to everyone, until a decision or its date.
- Guests take their name off from the event page, or from the link in the email when emails are on. Told by email when the event moves or is cancelled (emails on, 60 guests at most).
- Limits: 12 replies a day per connection and per address, 500 places. Switch "Replies to events" at `#trust`.
- An event now stays on the site through its last evening (it left at 7 pm Eastern, midnight UTC).
- Code `netlify/lib/rsvp.mjs`, `prototype/src/v2/going.js`; tests `test_rsvp.mjs` (42, in the gate), `test_rsvp.py` (21).

## 25 December 2026, evening: embassies and consulates

- New page `/en/embassies/us/<city>` and `/ca/<city>` in eight languages: the African embassies and consulates in the United States and Canada, one tap to call, write, open the website or find the way. In the menu, Explore, the search box and My Space ("Your embassy").
- Sources, read by the server (`netlify/lib/missions.mjs`, function `missions`, four times an hour until all are read): US State Department for the US, Government of Québec protocol directory for Ottawa and Québec. Every page again after 7 days. An unreadable page changes nothing, an office unread for 60 days disappears, names of diplomats are never kept.
- Washington street addresses come from the Congressional Directory of October 2022, only where the phone is still the same, and the page says so.
- The State Department page refuses our server (403), and we do not work around it: eleven countries were read by hand on 26 December, the others show the Washington embassy of the Canadian list or a link to the official page. `/api/embassies` says what fails.
- Not covered: consulates in the other Canadian provinces (link to the federal list) and other countries.
- Tests: `test_missions.mjs` (24, part of the gate), `test_embassies.py` (21).

- Hourly watch corrected: it called the front page changed at every look, because Netlify rewrites form tags. It now compares scripts, links, frames, handlers and words, names the part that differs, and checks the application file every six hours. Eight kinds of tampering tested.

## 25 December 2026: notifications, listing checks, cost warnings
- Browser notifications in My Alerts: asked only by a tap, by city, country and subject, at once, daily or weekly, silent from 21:00 to 8:00, four a day at most, stopped in one tap. Encrypted for one browser, sent through the browser makers' free services. Works without email.
- The founder can receive urgent warnings on his own device.
- Listing checks twice an hour: websites that stopped answering, addresses for sale or taken over, impossible phone numbers, another phone on the business's own site, closures, doubles, broken links in the guides. Machines remove only dead links and impossible numbers; the rest waits at the Desk.
- Hosting: warnings at 50, 75 and 90 percent; listing checks pause at 75, discovery and translation at 90, all imports at 100. Essentials never pause.

## 25 December 2026: second layer of protection
- Screening in eight languages, plus frauds without obvious words, regulated professions, borrowed business names, linked accounts.
- Moderators with their own sign-in and few rights. The first administrator set-up needs a second word (`MAN_SETUP_CODE`).
- Organised reports count as one voice. Repeated ownership requests are limited and remembered. Pictures are opened and checked.
- Risk order at the Desk, one tap for posts of known people, trust lost after one removal, new contact details of a trusted person wait.
- Switch for each part of the site. A suspension can be undone.
- Hourly watch with cost estimate and automatic brake. Weekly rehearsal of the way back, return from a kept file, undo.
- Tests before every publication (`prototype/tests/gate.mjs`). The live site shows when they last ran: `/checked.json`.
- Weekly summary for the founder at the top of the Desk: visits, returns, owners, unanswered searches, silent sources, decisions waiting.

## 2026-12-25 — Trust, safety and security

- **Sign-in at the Desk:** passphrase, then a 6-digit code (TOTP). Session in an HttpOnly, Secure, SameSite=Strict cookie, 2 idle hours, 12 at most. Six wrong tries: 15 minutes. Eight recovery codes. A new `MAN_ADMIN_KEY` ends every session and starts a new phone set-up. Private downloads ask for a new code. The `x-desk-key` header is gone.
- **Before a post reaches the Desk:** daily limits per device and per email, honeypot, form ticket, rule-based screening in English and French (`netlify/lib/screen.mjs`), copies of earlier or refused texts, phone numbers of removed frauds, email confirmation as soon as emails are on. Serious content waits in quarantine and needs a deliberate second yes.
- **Reports** on every page, weighted, one per person; three people about money or danger hide a member's page until someone looks. Never a business of the directory, never a page already found honest. **Second looks** on every refusal or removal.
- **Businesses:** a claim needs a named check; a second claimant is quarantined; the "Verified business" badge needs two different checks, lasts one year, falls when the name or a contact changes, and is never linked to payment.
- **Trust and Safety page** (`#trust`): quarantine, reports, people, badges, stop switch, own blocked words, sessions, history.
- **Safety Center** (`/en/safety`) in eight languages, official reporting addresses, `/.well-known/security.txt`.
- **Pictures:** place data and hidden files removed on the server; unapproved ones cannot be opened by link.
- **Headers** on every answer (`netlify/lib/headers.mjs`): content policy without inline code, HSTS, no framing.
- **Official sources:** hijacked or suddenly emptied sources keep their last good reading.
- **Less private data:** the form service only hears that something arrived. Visits and clicks are counted once a day per device with a scrambled mark. Refused and removed posts are erased after 90 days.
- Tests: `test_safety.mjs` (154), `test_safety.py` (41). Procedures: `docs/SECURITY.md`.

## 2026-12-25 — Days of one country or community

- National days of 53 countries, with bunting in the flag's colours, plus the Grand Magal of Touba (Senegal), Timkat and Meskel (Ethiopia, Eritrea), Adwa (Ethiopia), Yennayer (Algeria 12 January, Morocco 14 January), the Vodun festival (Benin, second Friday of January by the law of 30 July 2024, and its eve) and Heritage Day (South Africa).
- Shown only to a visitor who chose that country in My space. The choice stays on the device. Language, city and name are never used to guess.
- National days: `prototype/holidays.py`, Swedish Foreign Ministry list compared with Wikipedia. Algeria, Morocco and Tanzania keep both days. Ethiopia has Adwa instead of 28 May.
- Marketing page: list of the coming country days, move (Magal) or skip, ready text and picture for the next one.

## 2026-12-25 — Marketing manager

- Private page `#marketing`, behind the Desk passphrase (`prototype/src/v2/marketing.js`, `netlify/lib/marketing.mjs`). English and French. The 90-day plan itself is sent by the server only after the passphrase.
- Launch gates checked automatically. The 90 days start by themselves when the hourly function first runs on the site's own domain. Real figures against the plan, advice computed from them.
- Ambassadors with a personal link (`?via=code`, remembered 30 days on the device), message and flyer with QR code. Businesses to contact by launch city, one personal message each, "no" is final. Posts and pictures written from what is on the site. Video scripts. Holidays can be moved a day or skipped.
- Nothing is sent or published automatically. No paid service.
- Visits: each device says once a day that it came, first time or not, and by which community link. Rolled into daily totals; the privacy page says so in eight languages.
- Fixed: lights over the "Looking at" line; white logo on white on printed posters.

## 2026-12-25 — Holidays

- The site dresses itself for eleven feasts and undresses alone: Christmas, New Year, Ethiopian/Eritrean/Coptic Christmas, Ramadan, Eid al-Fitr, Easter, Orthodox Easter, Africa Day, Eid al-Adha, Mawlid, Enkutatash. Greeting line and hanging band on every page, band above the footer, first picture of the slideshow. Eight languages. Visitors can hide it; it returns for the next feast.
- Dates: `prototype/holidays.py`, worked out until 2031 at build time. Muslim feasts follow the Umm al-Qura forecast; the moon can move them a day.
- Pictures are drawings in the brand's colours (`prototype/holiday_art.py`). A photograph takes the place of one by replacing `h-<name>-1600.webp` and `-960.webp`.
- Everyone sees the same greeting. Nothing is asked or guessed about religion.

## 2026-12-25 — Real addresses, terms and community rules, safety copies

- **Addresses.** Every public page has its own: `/en/jobs/us/columbus`, `/fr/guides/settle-paris`, `/de/businesses/grocery/gb/london`. Language, page, category and city are all in it, so a shared link opens exactly as shared. One table, `prototype/src/v2/routes.js`, serves the page and the server (the build copies it to `netlify/lib/routes.mjs`). Inside the application pages are still written `#find/grocery`; `address.js` turns them into addresses. Every earlier `#` link and `/b/<id>` still works.
- **Never in an address sent to a server:** private keys (manage, alert links), search words, the Desk, forms. Those pages stay behind `#`.
- **Answered as real pages** by `netlify/functions/page.mjs` (`netlify/lib/page.mjs`): title, description, first content, canonical, eight languages (two for guides), structured data, 404 for what does not exist. Kept an hour near visitors, so most visits start no function.
- **Still closed to search engines.** One switch: `content/site.json`, `open_to_search`. Opening it removes `noindex`, starts `/sitemap.xml`, and keeps empty lists and unconfirmed discovered businesses out of search results.
- **Terms of use and community rules**, twelve points each, eight languages (`legal.js`, date in `LAW_DATE`), in the footer of every page and before the send button of every form. Not reviewed by a lawyer.
- **Safety copies** (`netlify/lib/backup.mjs`, daily 03:41 UTC): posts, private records, alerts, pictures, Desk decisions and translations go to a second store, 14 days, read back and compared after writing. At the Desk: copy now, download, bring back what is missing. A restore never overwrites and never revives what was deleted on purpose. The copies are in the same Netlify account: download one now and then.
- Privacy page: two additions (city in the address, safety copies).
- Fixed on the way: a reply or claim link opened directly now shows its form; the jobs page no longer waits for ever when the official feed is down.
- Tests: `test_address.py` (191), `test_open.mjs`, `test_backup.mjs`.

## 2026-12-25 — My Alerts

- One feature replaces the job-alert form, the weekly-email form and their two Netlify forms. Earlier subscriptions are carried over by the hourly job (`adopt`). "Follow this search" stays on the device as before.
- Page `#alerts` (choose, confirm, change, pause, delete, private link) in eight languages; buttons on jobs, businesses, opportunities, community, needs, updates, weekly, home, menu, My space.
- Engine `netlify/lib/alerts.mjs`: eleven subjects, town + distance, region, country, abroad (scholarships, training, grants, contracts only), keywords, job details. Pool = Intelligence Engine + Business Discovery Engine + what members publish. Local, regional, nationwide and international are separate sections of each message. Nothing expired, nothing twice; a changed deadline, date, place or pay counts as an update.
- Frequencies: immediate (hourly job at :26, four messages a day at most), daily and weekly in the reader's morning. One message groups every alert that is due.
- Privacy: no account; double opt-in; the confirmation code exists only in the email; the page shows a masked address; one profile per address; unsubscribe key separate from the private link; one-click unsubscribe headers (RFC 8058); unconfirmed addresses deleted after 14 days (180 while emails are off); deletion is immediate.
- Hard limits before every send: 95 a day and 2,900 a month (`MAIL_DAY`, `MAIL_MONTH`), 15 kept for confirmations. What does not fit waits for the next run.
- **Off until three variables exist in Netlify: `RESEND_API_KEY`, `MAIL_FROM`, `MAIL_POSTAL`** (a postal address is required by law in subscription emails: CAN-SPAM, CASL). Until then alerts are kept, the page says so and shows today's matches.
- More ways out (browser, app): add a function to `CHANNELS` in `alerts.mjs` and its name to `profile.ch`.
- Not there: a source of homes to rent. The housing alert says so.
- Tests: `test_alerts.mjs` (engine, 70 checks), `test_alerts.py` (whole journey in a browser with a pretend email service: `MAIL=1`, `/outbox`, `/tick?h=`).

## 2026-12-24 — Homepage pictures that change; local and nationwide separated

- Hero: seven pictures a week, one per theme (connection, employment, business, new beginnings, family, health and professional services, belonging), crossfade every 8.5 s, another opening picture each day. Chosen in the page from the date: no service, no schedule, no cost. Slogan, gold line, search and layout never move.
- Library: `content/hero-library.json` + `prototype/assets/photos/hero` (35 pictures, two sizes). Add a picture = two files and one row; the build checks both. `countries` limits pictures with a flag, a landmark or a typical street to those countries; `seasons` keeps summer trees out of winter. Every theme always has a neutral picture.
- Weight: one picture at first, the next only when needed. Pause button; reduced motion or data saving = one still picture; hidden tab = no change.
- The pictures are AI-generated illustrations supplied by the founder. The footer says so in eight languages. Real photographs can replace them one by one.
- Home and "Today": what belongs to the visitor's town and what applies to the whole country are two sections; every item without a town says "Nationwide". Nothing local = the page says it.
- Community page: a neighborhood meeting (same library) replaces the musicians.
- Tests: `prototype/tests/test_hero.py`.

## 2026-12-24 — New design (approved by the founder)

- Look: deep forest green #0B3D2C, warm gold #C9A227, off-white #F8F5F0, sage #E8F0EB, charcoal #1A1A1A, terracotta #C45C26 (large dates only; #9A4318 for small text). Outfit for titles, Instrument Sans for text (both SIL OFL, self-hosted). No rounded boxes, no shadows. Text on gold is always charcoal.
- Signature: the gold line and dots of the logo shape the hero photo, link the four journeys and mark their steps (`prototype/src/v2/design.js`).
- Slogan: "Connect. Grow. Thrive." in the eight languages. Reverse logo on the green bar, same artwork, web palette.
- Home: search (what, where), "What brings you here today?" with four journeys of five steps (every step opens an existing page), coming up and jobs, today's list, categories, businesses, community, guides, good to know (emergency number, official help, currency), free listing.
- Navigation: Businesses, Jobs, Opportunities, Living abroad, Community; on phones Home, Explore, Jobs, Community, Menu. One language button.
- Styles: `index.html` keeps the structure, `design.css` holds the design. Nothing changed in search, directory, feeds, translation or server functions, apart from the colours of emails and small server pages.
- Photos `home-*.webp` are crops of licensed photos already listed in `docs/photo-rights`. City photos exist for Paris, Montréal and New York only; other cities show people, never another city.
- Tests: `prototype/tests/test_design.py` (journeys, menu, header in eight languages from 320 to 1501 px, contrast).

## 24 December 2026 — Eight languages, any town in the world

- Spanish, Portuguese, Italian, German, Dutch and Arabic (right to left) beside English and French; one text file per language, see `docs/LANGUAGES.md`.
- Search understands the eight languages, whatever the language of the page. Dates, countries, distances and phone numbers follow local habits. Original texts are labelled; free translation on the visitor's device.
- Any town, region or postal code (GeoNames, CC BY 4.0, 237,941 places). A town nobody has read yet is read from Overture when a visitor asks, inside a 10-hour monthly processing cap. A missing name is looked up in Overture, then once in OpenStreetMap's Nominatim.
- Desk: share of searches that found something, languages used and asked for.

## 24 December 2026: Business Discovery Engine
- Why businesses were missing: the directory was a single import of 536 listings, with none in Cleveland or Laval, and name search had no tolerance for typos.
- `netlify/functions/discover.mjs` runs every 10 minutes and stops at once when nothing is due. Logic in `netlify/lib/biz.mjs`; sources: Overture Maps (city by city),
  OpenStreetMap (one polite request per run), and 12 official registers. Each source is recorded with its licence and shown on `#data`.
- One card per business: duplicates are merged across sources and with the first 536. "Found in open data, not confirmed by the owner" until the owner claims it.
  Weak names, low confidence and possible home addresses wait for a second source or for the Desk.
- Search: partial names, typos, other names, both languages, nearby cities; missing names are counted and steer the next cities to read.
- Free "Suggest a missing business" (`#suggest`) and free claim and update. External map links are shown apart, marked as outside the site.
- Raise `RV` in `biz.mjs` when naming rules change: every area is read again. Limits: Overpass 1 request per run; no paid API; no key.
- Not automated: African business associations (no open lists found with reuse rights), Ohio cities (no city licence register), Laval (no open register found).
- Information: jobs from employers' own Lever feeds (`EMPLOYERS` in `sources.mjs`); official links for housing, family help and training (`HELP` in `network.js`).
- GitHub Actions is not used: Netlify's scheduled functions are enough.

## 24 December 2026: outside search, usage limits, coverage
- When we have nothing, approved outside sources are searched and shown apart, with direct links.
- Followed searches (kept on the device), saved official items, honest wording while emails are off.
- Desk: providers, calls and limits, coverage by city, ranked gaps with the next step.
- New source: Teaching Vacancies (GOV.UK).

## 2026-12-24 — Quality milestone
- Engine rules 4: tighter relevance per source, caps, 7-day staleness limit, undated grants older than 180 days dropped, 20-second limit per source.
- Every source every 6 hours; hourly heartbeat retries a source that failed. Each run stores read, new, not relevant, rejected, expired, duplicate, archived and failed counts.
- `/api/health`: last runs, who started them, and each source's last success. No errors or keys.
- Investment offers wait for approval at the Desk. Closed, expired and withdrawn items are archived with the reason.
- New sources: CanadaBuys (EN/FR), UK Contracts Finder, Montréal newcomer activities. New categories: studies, newcomer help.
- Today's opportunities on the home page and `#today`; official announcements and our own guides are labelled differently.
- Automatic EN/FR translation through Netlify's AI Gateway (`AUTO_TRANSLATE=on`; delete it to stop). At most 250 calls a month, numbers must match the original, labelled as automatic, redone when the original changes.
- Job search covers employer posts and official jobs together, filters while typing, and says plainly when nothing matches.
- Desk: run history, approvals, coverage by city and category, archive, what each unconnected source needs. See docs/SOURCE_PLAN.md.

## 2026-12-23 — Intelligence engine: official information, updated automatically

- `netlify/lib/sources.mjs` = trusted source registry (one entry per source: terms, method, frequency, allowed link hosts).
  `netlify/lib/intel.mjs` = fetch (12 s limit, 3 tries) → validate → plain text → deduplicate → store → expire. `sync.mjs` runs every
  6 hours; a visit also starts a run if the last one is over 7 hours old. Items not confirmed for 14 days stop being shown.
- 10 sources without a key: IRCC (headlines only, by its terms), GOV.UK visas, GOV.UK business finance, US Federal Register (USCIS),
  Service-Public (France), Grants.gov, NYC Jobs, Paris events, Montréal events, World Bank tenders in Africa.
- Not connected, listed at the Desk with the reason: USAJOBS, France Travail, UK apprenticeships, Job Bank, African Union, scholarships.
- "Ask My African Network": questions in EN/FR over directory, guides and official items; states what it found or that it has nothing.
  Rule-based, no AI answers. Optional AI translation (`ANTHROPIC_API_KEY`), dropped if any number changes.
- Desk: source status, update, pause, hide, unmet demand (needs and cities, no identity, 180 days).
- Supabase evaluated: not needed yet. Each source is one record written by one job. Revisit for accounts or heavy traffic.
- Tests: `test_intel.mjs` with fixtures in the shape of each source.

## 2026-12-23 — Community platform: server functions, search, replies, dashboards

- First server functions (`netlify/functions`, logic in `netlify/lib/core.mjs`), data in Netlify Blobs store `my-african-network`,
  one record per key. Nothing is public before approval at the Desk (`#desk`, passphrase in `MAN_ADMIN_KEY`).
  Netlify Forms still receive a copy, as notification and fallback.
- Search reads the need, city and language in a sentence (EN/FR), across businesses, jobs, spaces, events and organizations.
- Community requests with public replies; the replier's email goes only to the person who asked.
- Private dashboard link for each submission: edits, logo and photos, 30-day counts, removal. No accounts.
- New: local offers, announcements, weekly page per city, founding program page (free through 2027), privacy page,
  short links `/b/<id>` with link previews, QR codes and window signs. Fundraising events can be announced; no donations handled.
- Job alerts and weekly emails are written (`netlify/lib/mailer.mjs`) but off until `RESEND_API_KEY` and `MAIL_FROM` are set.
- Tests: `test_network.py` (site + server), `test_mailer.mjs`, `test_v2.py`.

## 2026-12-22 — Redesign v3 (founder brief): jobs, business network, community

- Home: "Your African community. Wherever you are.", four main actions, businesses, work, community, settling in.
- Business cards with branded initials, call / website / directions / save. One neutral label: "Public listing". The page of
  each unclaimed business still says the owner has not confirmed the details.
- Jobs: filters by city, industry, type, experience, language and pay; job alerts (Netlify form `partner-alert`); posting
  open in every city; "Hire" button on each business page. Jobs carry `industry`, `experience`, optional `pay_min`/`pay_per`.
- Opportunities and community requests open, all moderated (`partner-opportunity`, `partner-request`, `partner-reply`).
  Published ones go in `content/listings/community.json` through `tools/listing_from_submission.py`; emails never do.
- City picker with suggestions; looking at another city keeps the preferred one.
- DM Sans, rounded cards, no all-caps labels, no banner, photographs from the licensed set. V1 address unchanged.
- Alerts and replies are sent by a person: there is no automatic email yet.
- Official resource links opened again: douanes-senegal.com redirects to an unrelated site, so it is paused like apme.cm.
- Directory audit: no duplicates (same name or building = separate branches or neighbors).

## 2026-12-22 — Fixes from the founder's screen recording

- First paint no longer flashes the internal "V2 PREVIEW" banner; it shows BETA and a loading line.
- iPhone: date and time boxes no longer push the page sideways.
- Contracts, spaces, scholarships and other closed sections say "Not open yet" and point to what is open. No dead forms.
- Categories with nothing in them are hidden; the rest are sorted by count. "Travel" is now "Shipping & travel".
- Official resources and guides now match the section (Immigration no longer lists company registration offices).
- apme.cm (Cameroon) links paused: the site carries an injected gambling link. The guide text is unchanged.

## 2026-12-22 — Founder's 500-row directory published as "Unconfirmed"

- Founder decision: publish now, owners confirm later. 487 rows live in `content/listings/seed-directory.json`, each
  marked "Unconfirmed" / "À confirmer", with a call-before-you-go notice and the claim button. 536 listings in total.
- Left out: 11 already live, 1 duplicate (Ria counter inside Africa Supermarket), 1 money-transfer business (blocked category).
- Not shown until checked: website links (one site in the first sheet had become a casino), opening hours, logos, photos.
- Accounting, insurance and wellness entries warn that no licence was checked. One apartment address is reduced to the borough.
- Directory: city filter, 30 at a time with "Show more", name matches first in search.

## 2026-12-22 — Claim your business, initials badges, directory importer

- "Claim this business" on every public listing (Netlify form `partner-claim`). The founder confirms control through the
  business's own public phone or email before anything changes. No accounts yet: owners cannot edit pages themselves.
- Green-and-gold initials badge on business listings until an owner supplies a logo.
- `tools/import_directory.py`: reads the 500-row directory workbook, flags duplicates and rows needing care, writes a
  private review queue outside this public repository, and publishes only rows marked "publish" with a check date.
  None of the 500 rows is published yet.

## 2026-12-22 — 13 more public listings (founder's directory, version 2)

- Now 49 public listings in 14 metro areas. First ones in Paris; first beauty and fashion listings.
- Corrected against the businesses' own pages: YEMA is a store in Tiburon, CA (sheet: New York); Makina Cafe now has a
  restaurant in Sunnyside; Tsion Cafe takes advance bookings only, so its street address is left off; AFD44's trade
  delivery covers Loire-Atlantique only.
- Held: Harlem African Market, Inc. (same address as Farida; visitors report not finding it), Diaby African Hair Braiding
  (two different addresses), Gebeya (no New York location found), Speechless Hair Styles (now trades under another
  name, with a different phone).
- No street address published for Da Estol Creative (appointment only; its site gives the area).

## 2026-12-22 — First 36 public listings (founder's directory spreadsheet)

- `content/listings/public-directory.json`: 36 restaurants and groceries in 13 metro areas (US, Canada, UK), checked
  against each business's own website or public records. New status `public`, shown as "Public listing" / "Fiche
  publique", counted apart from screened listings. The owner has not joined or consented, and every page says so and
  links to the correction/removal form. The validator refuses screening or consent dates on these entries.
- Not published from the sheet: Moi Moi (reported closed), Cafe Songhai (site down, not confirmed open), Tropical African
  Market (address now trades as another shop), Golden Star (Chinese restaurant; its web address is now a betting site),
  Kaieteur Kitchen (Guyanese, outside the sheet's Sub-Saharan scope), Open Crumb (renamed Suya and Spice, listed once).
- Directory wording updated: it no longer says that only screened businesses are listed.

## 2026-12-22 — Renamed My African Network (founder decision)

- Name, approved green-and-gold Africa logo (kit in `brand/`), palette (#103B32, #C99B49, #F8F6F0, #101010),
  favicon, app icons, manifest, titles, descriptions and link-preview card, in English and French. The name stays
  in English in both languages. "My ADUNYAA" is now "My space" / "Mon espace".
- Slogan: "Connect. Work. Belong." / "Créer des liens. Travailler. Trouver sa place."
- Article texts and SQL seeds: only the name changed. Consent wording names the new brand, so its version is
  `pilot-2026-12-22` / `jobs-2026-12-22`; earlier submissions keep the version they agreed to.
- Unchanged on purpose: article ids (`adunyaa-…`), page addresses, form names and fields, visitors' saved data
  (`adunyaa.*` keys), database migrations, approvals, listings, noindex, no-fundraising rule.
- Domain not configured. When myafricannetwork.com is registered, connect it in Netlify and change `SITE_URL`
  in `prototype/build.py`.
- Previous identity: `brand/archive/adunyaa/`.

## 2026-12-21 — Jobs pilot: screened job board in six cities

- Founder decision: jobs first, as a screened job board (not a candidate database). Employers post
  through a free bilingual form (Netlify form `partner-job`) for New York, Houston, Montréal, Laval,
  Paris and London. Every posting waits privately until the founder approves it.
- Required: job title, business name, type, city, real pay (amount or range and period), tasks,
  at least one public way to apply, an end date (60 days max), and three pledges: real paid job
  under local law; candidates never pay; selection on skills only, languages listed only when the
  work needs them. Origin/nationality/religion/sex/age restrictions and candidate fees are refused
  by the form and by the validator; a person still reviews every posting.
- No job-seeker profiles or CVs are stored. Candidates contact the employer directly; ADUNYAA never
  asks for immigration or work-permit status. Employer contact person and registration number stay
  in Netlify; `tools/listing_from_submission.py` publishes public fields only to
  `content/listings/jobs-pilot.json`.
- Jobs appear on Home, Find work, Opportunities › Jobs and in search (by city, title or language),
  each with a job page (pay, languages needed, end date, apply buttons, never-pay warning) and
  disappear automatically after the end date.

## 2026-12-20 — Founding-partner forms (Netlify Forms) and events

- Live bilingual forms for businesses (incl. professional services), organizations (incl. places of
  worship, student and professional associations) and events, cities limited to Montréal/Laval;
  plus a correction/removal form. Posted to Netlify Forms: submissions wait privately in the
  founder's Netlify account. Opportunities and community requests stay closed for now.
- Private fields (owner, role, phone, email, NEQ/registration, how they heard) and the consent
  record stay in Netlify. `tools/listing_from_submission.py` publishes an approved submission with
  public fields only (address only if the owner ticked "show"). Real estate and health services are
  not offered in the pilot form; construction and professional services need a licence number.
- Screened events (upcoming only) appear under Community and on Home, with their own page.

## 2026-12-20 — Montréal/Laval pilot: screened listings by hand

- `content/listings/*.json` (public fields only; the repository is public) + `tools/listings.py`
  validator: refuses private fields, regulated categories without a licence number, non-https
  links, non-international phone numbers, future dates and blocked categories.
- V2 shows screened listings with real counts in Home, Explore, Find, Community and search, and a
  shareable profile page `#biz/<id>`; contact buttons open a message starting "Hi, I found you on
  ADUNYAA" so owners can count contacts. Pilot kit (outreach, intake, consent, screening, tracker)
  kept in the founder's ADUNYAA documents.

## 2026-12-20 — Fundraising removed (founder decision)

- No donation fields, fundraising event type or donation campaigns anywhere on ADUNYAA; organization
  form states that ADUNYAA does not host fundraising.

## 2026-12-20 — ADUNYAA V2 live (founder approval)

- adunyaa.netlify.app now serves V2: needs-first home (place, universal search, 12 needs),
  Explore, local directory, Opportunities, Community & events, Play, My ADUNYAA, guide reader.
- Live mode: no illustrative examples, no review tools, submission forms visible but closed
  ("Submissions open soon"; nothing sent or stored) until accounts and screening (Milestone B).
- Addresses from the previous site keep working (#guide/<slug> unchanged; #place/XX → Explore for
  that country; #contribute-page → Add to ADUNYAA).
- Previous editorial site kept: `python3 prototype/build.py --v1` (prototype/dist-v1) for tests and
  rollback. Default build = V2 live; `--v2` = private preview with examples and journeys.
- Still hidden from search engines (noindex), by founder decision.

## 2026-12-20 — Platform ready for editorial expansion (no redesign, no new content)

- Header: fixed "France · UK · North America" replaced by "All destinations", which follows the
  chosen destination and links to its hub.
- Destination hubs `#place/XX`, generated from data for any country: 12-topic starter pack
  (settling, banking, housing, transport, driving, health, education, work, business, community,
  government, culture) with honest "Not researched yet" gaps, coverage bar, city guides, broader
  guides that also apply, stories/culture/Play, official resources. Linked from the destination
  bar, the header and each article's place.
- Formats shown on every article: practical guide / business guide researched by ADUNYAA,
  curated summary of another publication's reporting, ADUNYAA interview, Play selection,
  explainer, resource guide. Contents list for articles with 3+ sections.
- Approval line now reads "Approved by … on {date}" and appears only for articles with an
  approval record; each record states how the approval was given. "Sources researched" date
  kept separate; "Sources verified by an editor" appears only when recorded (`verified_on`).
- Reading time computed from each article (220 words/min, rounded up).
- Templates (`content/templates/`) for practical guides, business guides, curated stories,
  original interviews and Play; enforced for collections with `template_version: 2`
  (required EN/FR sections, fields, 600-word minimum for comprehensive guides).
- Photos: manifest records kind (local / illustrative) and place; local photos are labelled
  "Photo taken in {city}, {country}" and the importer refuses them on articles about other places.
  `tools/photo_intake.py` adds a licensed photo with its rights record.
- `content_import.py overlaps` reports guides covering the same ground (first finding: two Madrid
  padrón guides).
- 17 official resources approved by the founder; "In review" label removed.

## 2026-12-20 — Global Content Expansion, batch 01 (45 articles, in editorial review)

- Imported `content/collections/global-expansion-batch-01` as delivered: 45 new canonical articles,
  90 EN/FR versions, 56 source citations. Library: 92 canonical articles / 184 language versions.
  Founding 47 untouched (texts, revisions, approvals); no duplicate ids, slugs or texts.
- Geography: package scopes mapped in the collection's `geo.json` (city / province / nationwide /
  multi-country / worldwide -> city / subnational / national / regional / global). Province names
  normalised to ISO 3166-2 codes (IDF, ENG, MD, GD, DU, BRU; NY, ON unchanged), same jurisdiction.
  Audience notes (Kenyan passport, Erasmus Mundus) shown on the article in EN and FR.
- Reference data: Belgium, Germany, Portugal added (Europe, not priority destinations); shown in
  the destination list and under Europe in "Explore by region".
- Photos: only place-matching licensed photos: Paris photo on the Paris transport guide, NYC photo
  on the NYC schools guide. All other new articles are text-led (no stand-in photos for people,
  kente, Gifaataa or other places).
- Reported stories show the original publisher, journalist and original publication date.
- Production now carries approved articles only (`SHOW_IN_REVIEW_LIVE = False`): drafts are not
  in the public page, search, filters, related links or article files. All 92 are in the private
  staging preview; the 45 drafts are in the Review Desk (`tools/review_desk.py`) and go live only
  through `tools/approve.py` after founder approval.
- Database: `global-expansion-batch-01.sql` (idempotent, all locales `submitted`); tests
  `50_batch01.sql` (library size, review status, founding revisions unchanged vs a snapshot,
  drafts invisible to anon and the public view, sources, scopes, new countries).
- Editorial pipeline and the 58-topic research backlog kept in `docs/editorial/` only; nothing
  from the backlog is in the content tables or the site.

## 2026-12-20 — Geography: neutral front page, destination filters, scope levels, scale

### Audit (before)
- Front page hard-wired to specific articles: lead, big guide card and business feature were all
  Montréal/Québec. Canada had 14 of 47 articles, Montréal 9; only Montréal articles had photos.
- Destination and region filters only filled a small results list; sections never changed.
- No notion of scope: national procedures filed under capital cities, a Canada-wide guide filed
  under Montréal. Related reading ignored subject. Every article's full text shipped in the page.

### Changed
- Front page picks by rule, not by slug: neutral lead (multi-country or worldwide guide), spread
  across continents/countries/cities, max 2 per city and 3 per country, daily rotation.
- Destinations (route form, "Start with", region list) drive every section: lead, side column,
  guides, business, stories, Play and official resources; bar with count and "Show everything";
  honest empty state for places without research; article counts on destination buttons.
- Scope labels on every card and article (City guide / Province-wide / Nationwide /
  Multi-country / Worldwide). 8 scope corrections in `global-founding-v2/geo.json`, each with a
  reason; no location field changed, no article text changed.
- Related reading: geography + category + subject, with same-topic-elsewhere slot.
- Scale: article text split into `content/<slug>.json` (page script 277 KB → 136 KB);
  topic lists paginate; duplicate/clone detection across collections; migration 0004 adds
  `geo_scope`/`region`, consistency check, indexes and the import step (service role only).
- Unchanged: visual identity, typography, editorial workflow, approvals, business screening.
- Known limit: photos exist only for Montréal-filed articles; place-appropriate photography is
  needed for other destinations (no generic photo is re-labelled as another place).

## 2026-12-20 — Global Founding Content v2.0 (branch `content/global-founding-v2`, private preview; not deployed)

### Imported (all into editorial review; nothing approved or published)
- 47 articles x EN/FR = 94 locale versions (38 new + the 9 Montréal ids, which were identical
  and therefore created no new revisions), 111 source citations / 105 distinct URLs, 17 public
  institutional resources, contribute-page and business/advertising copy.
- `montreal-founding-v1` marked SUPERSEDED_BY global-founding-v2 (history kept in the database).

### Added
- Migration 0003: attribution / external link / playback mode / related countries on content
  items; `public_resources` table (separate from businesses; public only after editor approval);
  `current_sources` view (latest cited sources; older versions kept as history).
- Importer: package types story/culture/watch/resource, sections, "normal" priority, any
  2-letter source language (es, it, tr), multi-country articles, embed ban, attribution required
  for curated stories and Play items.
- Front page (preview): mixed lead + side picks across countries; practical guides with section
  filters (25); Stories, interviews & culture (7, text-only); Business & directory (explainers,
  empty directory with founder copy, no listings); Play (4 text tiles linking to NFB / UNESCO,
  "View on original site", no embeds or images); Official resources (17, grouped by country,
  labelled "public institution", not in the directory); region links filter by AU region.
- Article page: "Curated from an external source" box with original credit and "Read the
  original" for stories/interviews; "View on original site" + provider-availability note for Play;
  source-language notes for any language.
- Contribution page (`#contribute-page`) with the founder's copy and the 9 listed fields
  (prototype: nothing sent).

### Test results (actual)
- Preview: 122 passed (all 47 articles x EN/FR, filters, region, search, Play links, resources,
  empty directory, contribute page). Layout regression: 116 passed. Database: 45 + 27 + 20 passed.
- Fixed during testing: an ambiguous test selector, the link checker not knowing the new
  contribute route, and a regression where picking a destination cleared "I am from".

## 2026-12-20 — Montréal guides shown on the live site (founder decision)

- Founder instruction: push the Montréal guides live. `SHOW_IN_REVIEW_LIVE = True` in
  `prototype/build.py` includes them in the production build. Every guide still displays
  "In editorial review — not published"; database status stays `submitted` until an editor
  approves each locale. Set the flag to False to show only approved content again.
- Layout regression tests now run on a sample-content build (`build.py --samples`).
- Tests: layout 116 passed; guides 40 passed; database 72 passed.

## 2026-12-20 — Montréal founding guides imported (private staging only, all in editorial review)

### Added
- `content/collections/montreal-founding-v1/`: the founder's researched collection, unchanged
  (9 guides x EN/FR = 18 locale versions, 43 source citations, checked 2026-12-20).
- Reusable pipeline for any city/country: `content/schema/article.schema.json`,
  `tools/content_import.py` (validate + SQL generation), `docs/CONTENT_IMPORT.md`.
- `supabase/migrations/0002_editorial_import.sql`: per-locale items linked by stable id,
  import origin with no invented author, source-check date / review interval / priority,
  `content_sources` (versioned history), `content_corrections` (reader reports → review queue),
  service-role-only `import_editorial_revision()` (idempotent; never overwrites text under
  review or live text), `report_correction()`, richer `published_content` view.
- `supabase/seed/content/montreal-founding-v1.sql` (generated).
- Guide page (`#guide/<slug>`): "In editorial review — not published" banner, category and
  location, "Researched from official sources · no individual author", source-check date shown
  separately from publication date, captioned illustrative photo (or text-only), numbered
  references that jump to an "Official sources" list with publisher, label, exact URL,
  source-language note and access date, disclaimer, "Report an error", 3 related guides.
- Front page (staging): 30-day guide as lead; banking/transit beside it; diploma, housing,
  school, job, car in Guides with topic filter chips; small-business guide in Business;
  sample stories hidden. Route finder and search now return matching guides.
- `prototype/build.py --staging` → `prototype/dist-staging/` (git-ignored). The production build
  ships an empty article list, so drafts can't reach the public site.

### Test results (actual)
- Staging: 40 passed, 0 failed (all 9 guides x EN/FR: titles, exact source URLs, references,
  check date, disclaimer, banner, related, no invented author, photo rule; filters; search;
  production build contains no draft text). First full run passed after fixing two display bugs
  found on screenshots (source-language notes borrowed the language-toggle border; heading spacing).
- Production regression: 116 passed, 0 failed. Database: 45 + 27 (new import/review tests) passed.

### Not done (needs founder decision)
- Nothing published or deployed. Editors must review each locale before publication.
- Photo for the transit guide is the general airport photo, captioned as not Montréal-Trudeau.

## 2026-12-20 — Final visual refinements

### Changed
- White is now the main background; ivory only for the search module, contributor band,
  in-article key box and ad placeholders.
- Search module compacted (desktop 340 → ~165 px; mobile ~160 px): two selects side by side,
  topic + Explore on one row; the page title is kept for screen readers only.
- Mobile order: featured story (photo + headline above the fold) → search → secondary stories.
- Headline scale: lead 42/800 → secondary 19–26 → list rows 17; tighter kickers.
- Header: menu icon (opens a section drawer with sections, take part, policies, sign-in) and
  search icon (opens a search panel that answers honestly while nothing is published).
  On phones the sign-in icon moves into the menu to keep the 120 px minimum logo width.
- Country table replaced by "Explore by region": Launch markets, Europe, Middle East & Asia,
  From Africa (North/West/Central/East/Southern).
- Images: consistent 16:10 / 16:9 / 3:2 ratios, square thumbnails on phones; credits are now
  small, right-aligned, single-line under each photo.
- Right column on desktop gains a "Sections" index.
- Unfilled ad placements are hidden on the production site (adunyaa.netlify.app / adunyaa.com).
  Previews still show them; `?ads=show` / `?ads=hide` force either view.

### Test results (actual)
- Prototype: 116 passed, 0 failed. One test needed fixing: pressing Escape in a search field
  clears it before closing the panel (normal browser behaviour), so the test uses the close button.
- Database: unchanged, 45 passed.

## 2026-12-20 — Editorial redesign + licensed photography (branch `photos/editorial`, private staging only)

Founder briefs: "ADUNYAA website photography package" and "Editorial design refinement".

### Added
- 14 licensed illustrative photos (Pexels/Unsplash) from the founder's package in
  `prototype/assets/photos/` — original 1600 px WebP + 800 px versions for `srcset`.
  Only photos actually used are in the repo. Full rights record kept in
  `docs/photo-rights/photo-manifest.json|csv` (photographer, source page, licence, alt text).
- Every photo shows "Illustrative photo · photographer / source" (FR: "Photo d’illustration"),
  bilingual alt text, manifest focal point; a Photo credits section links each source and licence.
- Source Sans 3 self-hosted (subset, 58 KB variable WOFF, OFL licence included) for headlines,
  navigation, buttons and metadata. Source Serif 4 for article body via Google Fonts
  (not available locally to self-host yet).
- Sample article page (`#article`): headline, standfirst, placeholder byline
  ("Contributor name"), date-after-approval note, captioned photo with credit, Source Serif 4
  body at 18–19 px, in-article labelled ad, sample disclaimer.
- Labelled advertising spaces: front-page MPU, leaderboard between sections, business-section MPU,
  in-article slot. All say "Advertisement / Publicité — Ad space available"; no fake advertisers.
- ADUNYAA Play preview band in a restrained dark theme ("Nothing streams yet").

### Changed
- Front page restructured like a news site: secondary stories | lead story | route finder + ad;
  then guides (one large + list), stories (three columns with dividers), businesses
  (editorial + directory + ad), Play, destinations, contribute, trust explanation, credits.
- Minimal radii (2 px), thin rules, section heads with a heavy top rule; no shadows/gradients.
- Mobile: route finder, then lead story, then compact list rows with square thumbnails;
  bottom bar now Front page · Guides · Businesses · Play · Contribute.
- Page JavaScript moved into `app.js` (built from `src/app.template.js`).
- Tests now run against a local web server (needed for self-hosted fonts).

### Rules respected
- Business listings show a neutral "Photo from the business after screening" tile, never stock
  photos. The Douala photo on the return story says it does not show the story's subject.
- No invented articles, people, businesses, dates or figures; all items still labelled TEST.
- Brand, colours, EN/FR, database, workflows and access rules unchanged.

### Test results (actual)
- Prototype: 100 passed, 0 failed (1440, 820, 390, 375 px; EN + FR; front page + article).
  During the work 2 failures were fixed: an outdated test selector, and a test that assumed the
  lead photo is first in page order.
- Database: 45 passed, 0 failed.
- Mobile first view (390 px, 3x screen): 15 requests, ~1.0 MB (0.87 MB images).

### Open
- Google Fonts is blocked in this build environment, so screenshots show a fallback serif for
  article text; the live page loads Source Serif 4. Self-hosting it is recommended for GDPR.
- Not yet merged or deployed. GitHub repo is public: the photos and rights record would become
  publicly visible there once pushed.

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
