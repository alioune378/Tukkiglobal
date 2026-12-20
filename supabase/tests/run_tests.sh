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
# Editorial imports: apply every generated collection twice to prove idempotency
for c in "$ROOT"/seed/content/*.sql; do $P -d adunyaa -f "$c" >/dev/null; $P -d adunyaa -f "$c" >/dev/null; done
$P -d adunyaa -f "$HERE/20_editorial_import.sql"
