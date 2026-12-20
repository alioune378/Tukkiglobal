# TUKKI GLOBAL

Connecting Africa and its diaspora. · Connecter l’Afrique et sa diaspora.

**Status: Milestone Zero — private. Do not deploy publicly without the founder’s approval.**

- Architecture and prerequisites: `docs/ARCHITECTURE.md`
- Changelog and test results: `docs/CHANGELOG.md`

## Run the tests
```bash
supabase/tests/run_tests.sh                 # needs PostgreSQL 16 binaries
python3 prototype/build.py                  # builds prototype/dist/index.html
python3 prototype/tests/test_prototype.py   # needs Playwright + Chromium
```
