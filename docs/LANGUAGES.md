# Languages

**Interface.** English and French live in the application. Every other language is one file in `prototype/src/i18n/` (`es`, `pt`, `it`, `de`, `nl`, `ar`): `key=text` lines after four settings, `_name`, `_locale` (dates, numbers, countries), `_dir` (`rtl` for right-to-left) and `_examples` (search examples). A missing key falls back to English.

**Add a language.** Copy a file, translate the texts, run `python3 prototype/build.py` (all three builds) and `python3 prototype/tests/test_i18n.py`. No code changes. Add its search words to `_search.txt`.

**Choice.** First visit: first browser language we have, with English and French one tap away. A tap keeps the choice on the device (`adunyaa.lang`). `?lang=es` opens a language. The place is never used.

**Search.** `_search.txt` turns words of each language into the words the one search engine knows; country names come from the browser, towns from GeoNames alternate names. Words that also exist in English or French (`WEAKW` in `i18n.js`) count only when the rest of the sentence shows the language. English and French searches are not touched.

**Content.** Always kept and shown as written, with its language named. "Translate" uses the browser's own on-device translator (Chrome and Edge on computers), costs nothing, sends nothing, is labelled automatic, keeps the original below. Where the browser has none, a link opens Google Translate; nothing is sent before the visitor taps it. The capped English/French server translation is unchanged and is not used for other languages. No paid service was added.

**Next languages.** The language menu lets visitors ask for one; the Desk shows the counts and the languages people search in. Rule: add when demand is real and a native speaker has read the file.

**Still English or French only.** Emails, the Desk, the 92 articles (English and French originals), official items.

The six files were written by Claude and have not been read by native speakers yet.

Emails of My Alerts have their own texts, one block per language, in `netlify/lib/alerts-text.json`.
