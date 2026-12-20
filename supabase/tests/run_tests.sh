#!/usr/bin/env bash
# Spins up a throwaway local PostgreSQL 16, applies shim + migration + seed, runs tests.
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"; ROOT="$HERE/.."
PGBIN=/usr/lib/postgresql/16/bin; DATA=$(mktemp -d); PORT=55432
chown postgres "$DATA"
su postgres -c "$PGBIN/initdb -D $DATA -A trust -U postgres" >/dev/null
su postgres -c "$PGBIN/pg_ctl -D $DATA -o '-p $PORT -k /tmp' -l $DATA/log start -w" >/dev/null
trap 'su postgres -c "$PGBIN/pg_ctl -D $DATA stop -m fast" >/dev/null; rm -rf $DATA' EXIT
P="psql -h /tmp -p $PORT -U postgres -v ON_ERROR_STOP=1 -q"
$P -c "create database adunyaa"
$P -d adunyaa -f "$HERE/00_supabase_shim.sql"
for m in "$ROOT"/migrations/*.sql; do $P -d adunyaa -f "$m"; done
$P -d adunyaa -f "$ROOT/seed/0001_reference_data.sql"
$P -d adunyaa -f "$HERE/10_workflow_and_rls.sql"
# Editorial imports, in the order they happened; each applied twice to prove idempotency.
# 1) Montréal v1, then its tests  2) Global v2 (re-imports the 9 Montréal ids), then its tests.
C="$ROOT/seed/content"
for i in 1 2; do $P -d adunyaa -f "$C/montreal-founding-v1.sql" >/dev/null; done
for i in 1 2; do $P -d adunyaa -f "$C/global-founding-v2.sql" >/dev/null; done
$P -d adunyaa -f "$HERE/20_editorial_import.sql"
$P -d adunyaa -f "$HERE/30_global_import.sql"
$P -d adunyaa -f "$HERE/40_geography.sql"
# 3) Batch 01 (45 new articles), applied twice; founding revisions snapshotted first to prove nothing changes.
$P -d adunyaa -c "create table public._before_batch01 as select r.id, r.status, r.content_id from content_revisions r join content_items i on i.id = r.content_id where i.import_collection in ('global-founding-v2','montreal-founding-v1')"
for i in 1 2; do $P -d adunyaa -f "$C/global-expansion-batch-01.sql" >/dev/null; done
$P -d adunyaa -f "$HERE/50_batch01.sql"
