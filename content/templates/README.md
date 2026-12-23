# My African Network editorial templates

Each format has its own structure, shown to readers by a line under the headline
("Practical guide researched by My African Network…", "Curated summary of reporting by another
publication", "My African Network interview"…). New collections opt in with `"template_version": 2` at the
top of `articles.json`; the importer then enforces the required sections (both languages) and
fields below. Earlier collections are not affected.

| Format | content_type / section | Required |
|---|---|---|
| Practical guide | `guide`, any section except business | sections of `practical-guide.md`; at least 600 words per language |
| Business guide | `guide`, section `Business` | sections of `business-guide.md`; at least 600 words per language |
| Curated story | `story` | `source_credit`, `original_reporting_by`, `external_original_published_at`; sections of `curated-story.md` |
| Original interview | `story` + `original_interview: true` | `interview_date`, `consent_recorded: true`; sections of `original-interview.md` |
| Play pick | `watch`, section `Play` | `external_watch_url`, `playback_mode: external_link`, `source_credit`; no embeds |

Costs and processing times: write only what an official source states, cite it, and say so when
no official figure exists. Every guide is researched for its own place; the importer rejects
texts that repeat another place's guide.
