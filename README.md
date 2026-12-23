# My African Network

Connect. Work. Belong. · Créer des liens. Travailler. Trouver sa place.

_Formerly ADUNYAA and TUKKI GLOBAL (renamed 22 December 2026). The GitHub repo (Tukkiglobal), the Netlify project (adunyaa.netlify.app), internal article ids (`adunyaa-…`) and browser storage keys (`adunyaa.…`) keep their old names so that links, approvals and saved data keep working. myafricannetwork.com is not configured: registration first._

**Status: Milestone Zero — private. Do not deploy publicly without the founder’s approval.**

- Architecture and prerequisites: `docs/ARCHITECTURE.md`
- Changelog and test results: `docs/CHANGELOG.md`

## Run the tests
```bash
supabase/tests/run_tests.sh                 # needs PostgreSQL 16 binaries
python3 prototype/build.py                  # builds prototype/dist/index.html
python3 prototype/tests/test_prototype.py   # needs Playwright + Chromium
```
