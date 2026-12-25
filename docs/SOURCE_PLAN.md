# Source expansion plan (24 Dec 2026)

Rule: a source goes live only when its terms allow reuse, its answers carry dates, and its items link to the official page.
Quality first: each source has its own relevance filter and a cap. Investment offers always wait at the Desk.

| Area | Live now | Next, in order | Who acts |
|---|---|---|---|
| Scholarships, university funding | Grants.gov fellowships and US embassy exchange calls; French study notices (Service-Public) | AUF calls (permission or feed) · university offices posting their own calls · Commonwealth commission with a person checking each opening | Pape: permission emails, partnerships |
| Private jobs | none; employers can post | Adzuna (key, then commercial agreement) · Arbeitnow (monthly fee) · France Travail (approval) · Job Bank Canada (Business Number) · ReliefWeb (name approval) | Pape: accounts; then a short build each |
| Public jobs | City of New York | USAJOBS (free key) | Pape: key |
| Certification and training | Montréal newcomer workshops (language, job search, business) | UK apprenticeships (free key) · ReliefWeb training | Pape: key, approval |
| Small-business grants | Grants.gov, GOV.UK | more city and provincial programs, one by one | Build |
| Public contracts | CanadaBuys (EN/FR), UK Contracts Finder (small-business notices), World Bank in Africa | SAM.gov (key) · African Development Bank (written permission) | Pape: key, permission |
| Cultural and community events | Paris, Montréal | Toronto (one 267 MB file: needs a heavier worker) · New York | Build |
| Embassies and consulates | US missions in Africa, through Grants.gov | African embassies posting free community notices | Pape: outreach |
| Newcomer programs | Montréal | Ontario, British Columbia and Nova Scotia open directories, after checking that they are current | Build |
| Investment in Africa | World Bank tenders | African Development Bank · national agencies, each reviewed | Pape: permission |

Not usable: feeds without reuse terms, private scholarship aggregators, and sites that refuse automated access.

## Outside search, providers and costs (24 December 2026)

Used only when our own database has no answer. Code: `netlify/lib/ext.mjs`. Limits, status and use: the Desk.
A provider without its keys is off. Keys go in Netlify > Project configuration > Environment variables, never in chat, code or GitHub.
Adapters that need a key were tested with sample answers only. The first real answers must be checked once a key exists.

| Provider | Covers | Commercial use | Cost | Netlify variables | State |
|---|---|---|---|---|---|
| USAJOBS | US federal jobs | Allowed; credit, no seals, no implied endorsement | Free | USAJOBS_KEY, USAJOBS_EMAIL | Built, needs key |
| France Travail | France, public and private jobs | Free account and licence contract | Free | FRANCETRAVAIL_ID, FRANCETRAVAIL_SECRET | Built, needs account |
| Jooble | Private jobs, 60+ countries | Made for websites showing results; key on request | Free, call limit per key | JOOBLE_KEY | Built, needs key |
| Adzuna | Private jobs, US, CA, UK, FR and others | 14-day evaluation, then a licence; "Jobs by Adzuna" shown | Price on request | ADZUNA_APP_ID, ADZUNA_APP_KEY, then ADZUNA_LICENSED=yes | Built; switches itself off after 14 days without a licence |
| Job Bank Canada | Canada | Canadian Business Number, established site for Canadians, free access without account, direct link back | None stated | none yet | Not built: feed format is given after approval |
| CareerOneStop / National Labor Exchange | US private employers | Credit required; access requested from NLx | Free | none yet | Not built: documentation could not be read |
| NHS Jobs | UK health | Ask permission first | Unknown | none | Not built |
| Careerjet | Many countries | Needs each visitor's IP address and browser details | Free | none | Not built: privacy decision |
| Ticketmaster | Events | Terms limit earning money from the data | Free key, 5,000 calls a day | none | Not built: ask first |
| Arbeitnow | Europe | Agreed monthly fee | Paid, on request | none | Not built |
| Resend | Email alerts | Normal commercial service | Free to 3,000 emails a month (100 a day), then $20 a month for 50,000 | RESEND_API_KEY, MAIL_FROM, MAIL_POSTAL | Built, needs account and domain |

On now, free, no key: NYC Jobs, Paris and Montréal events, Grants.gov, GOV.UK (outside search), and Teaching Vacancies (14th feed: school support jobs in England).
Limits: every provider has a monthly limit and a daily limit of a tenth of it. Calls are counted before they are made. Answers are remembered for six hours (Adzuna: one hour).
The UK "Find a job" service (findajob.dwp.gov.uk) showed "This site is now closed" on 23 December 2026, so it is not linked.
Email alerts match what the site itself holds (official sources, discovered businesses, members’ posts). They do not search outside providers: check each licence before adding that.

## Employer feeds (24 December 2026)
Lever: published postings are documented as public and open to third parties. One line per employer in `EMPLOYERS`; only everyday jobs, under 180 days old, with a real city. Facts and link only.
Greenhouse, Workable, SmartRecruiters: no key needed, but the content belongs to each employer. Get a one-line written yes first, then add.
Not used on purpose: boards of visa or recruitment agencies, survey or data-collection gigs, and boards whose postings are years old.
