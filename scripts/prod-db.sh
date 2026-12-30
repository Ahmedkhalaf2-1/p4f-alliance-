#!/usr/bin/env bash
# Production database helper. Run from the project folder in your own Terminal:
#   bash scripts/prod-db.sh check     # connection, version, schema compatibility, row counts
#   bash scripts/prod-db.sh migrate   # apply pending Prisma migrations (never drops data)
#   bash scripts/prod-db.sh backup    # full backup of production into data/backups/
#   bash scripts/prod-db.sh import    # copy local content into an EMPTY production database
#   bash scripts/prod-db.sh counts    # local vs production row counts
#
# The connection string is read with hidden input (or from PROD_DATABASE_URL if already exported),
# is never printed, never written to disk and never passed on a command line.
# Reports go to data/backups/ (git-ignored). Needs Docker running (for the Postgres client tools).
set -euo pipefail
cd "$(dirname "$0")/.."

CMD="${1:-}"
OUT="data/backups"
mkdir -p "$OUT"
TS="$(date -u +%Y%m%dT%H%M%SZ)"
APP_TABLES=(SiteSettings Member Announcement Event EventGuide EventGuideSection GiftCode AllianceRanking NapAlliance NapRule PlayerOfWeek Achievement GalleryImage CommunityLink)

case "$CMD" in check|migrate|backup|import|counts) ;; *) sed -n '2,8p' "$0"; exit 1 ;; esac

# Optional: a private file holding only the URL (default ~/.p4f-prod-url, chmod 600). Never inside the repo.
URL_FILE="${PROD_DATABASE_URL_FILE:-$HOME/.p4f-prod-url}"
if [ -z "${PROD_DATABASE_URL:-}" ] && [ -f "$URL_FILE" ]; then
  PROD_DATABASE_URL="$(tr -d '\r\n' < "$URL_FILE")"
fi
if [ -z "${PROD_DATABASE_URL:-}" ]; then
  [ -t 0 ] || { echo "No URL: create $URL_FILE (see instructions) or run this in Terminal."; exit 1; }
  printf 'Paste the PRODUCTION database URL (input hidden), then Enter: '
  IFS= read -rs PROD_DATABASE_URL; echo
fi
[ -n "$PROD_DATABASE_URL" ] || { echo "No URL entered."; exit 1; }
[ "${P4F_ALLOW_TEST_TARGET:-}" = 1 ] || case "$PROD_DATABASE_URL" in *localhost*|*127.0.0.1*|*host.docker.internal*|*:5434*) echo "That looks like the LOCAL database. Use the production URL from Vercel."; exit 1 ;; esac
export PROD_DATABASE_URL PGURL="$PROD_DATABASE_URL"

docker info >/dev/null 2>&1 || { echo "Docker is not running. Start Docker Desktop and retry."; exit 1; }

# Postgres client in a container. The URL is handed over via the environment only.
pg() { local img="$1"; shift; docker run --rm -i -e PGURL -v "$PWD/$OUT:/backups" "$img" "$@"; }
LOCAL_IMG="postgres:17-alpine"
q() { pg "$LOCAL_IMG" sh -c 'psql "$PGURL" -v ON_ERROR_STOP=1 -At -F"|" -c "$0"' "$1"; }

MAJOR="$(q "show server_version_num" | cut -c1-2)"
IMG="postgres:${MAJOR}-alpine"   # pg_dump must be at least the server's major version
lq() { docker compose exec -T db psql -U p4f -d p4f -At -F'|' -c "$1"; }

counts_sql() {
  local s="" t
  for t in "${APP_TABLES[@]}"; do s+="select '$t', (select count(*) from \"$t\") union all "; done
  echo "${s% union all }"
}
# Count plus an md5 of every row's full contents, to prove the data itself is identical.
sums_sql() {
  local s="" t
  for t in "${APP_TABLES[@]}"; do s+="select '$t', count(*), coalesce(left(md5(string_agg(x::text, ',' order by x::text)),12),'-') from \"$t\" x union all "; done
  echo "${s% union all }"
}
table_list_sql="select table_name from information_schema.tables where table_schema='public' and table_type='BASE TABLE' order by 1"
cols_sql="select table_name||'.'||column_name||':'||data_type||':'||is_nullable from information_schema.columns where table_schema='public' order by 1"

prod_has_tables() { [ "$(q "select count(*) from information_schema.tables where table_schema='public' and table_name in ($(printf "'%s'," "${APP_TABLES[@]}" | sed 's/,$//'))")" = "${#APP_TABLES[@]}" ]; }

case "$CMD" in
check)
  R="$OUT/prod-check-$TS.txt"
  {
    echo "== Server"; q "select 'Postgres '||current_setting('server_version')||' · database '||current_database()"
    echo; echo "== Tables in production"; q "$table_list_sql"
    echo; echo "== Migrations: local folders vs applied in production"
    ls prisma/migrations | grep -v '\.toml$' | sort > "$OUT/.local-mig"
    if q "select 1 from information_schema.tables where table_name='_prisma_migrations'" | grep -q 1; then
      q "select migration_name from _prisma_migrations where finished_at is not null and rolled_back_at is null order by 1" > "$OUT/.prod-mig"
    else : > "$OUT/.prod-mig"; fi
    echo "pending (local, not applied): $(comm -23 "$OUT/.local-mig" "$OUT/.prod-mig" | tr '\n' ' ')"
    echo "unknown (in production only): $(comm -13 "$OUT/.local-mig" "$OUT/.prod-mig" | tr '\n' ' ')"
    echo; echo "== Column differences (< local only, > production only)"
    lq "$cols_sql" | grep -v '^_prisma' > "$OUT/.lc"; q "$cols_sql" | grep -v '^_prisma' > "$OUT/.pc" || true
    diff "$OUT/.lc" "$OUT/.pc" && echo "none: schemas are identical"
    echo; echo "== Row counts in production"
    if prod_has_tables; then q "$(counts_sql)"; else echo "app tables missing: run 'migrate' first"; fi
  } 2>&1 | tee "$R"
  rm -f "$OUT"/.local-mig "$OUT"/.prod-mig "$OUT"/.lc "$OUT"/.pc
  echo; echo "Saved: $R"
  ;;
migrate)
  echo "Applying pending migrations to production (prisma migrate deploy; it never drops data)…"
  DATABASE_URL="$PROD_DATABASE_URL" npx prisma migrate deploy 2>&1 | grep -v -i "postgres://\|postgresql://"
  ;;
backup)
  F="prod-backup-$TS.dump"
  echo "Backing up production with $IMG …"
  pg "$IMG" sh -c 'pg_dump "$PGURL" -Fc --no-owner --no-privileges -f "/backups/$0" && pg_restore --list "/backups/$0" | grep -c "TABLE DATA" | sed "s/^/table data entries: /"' "$F"
  echo "Saved: $OUT/$F ($(du -h "$OUT/$F" | cut -f1))"
  ;;
import)
  LOCAL_DUMP="$(ls -t "$OUT"/local-full-*.dump 2>/dev/null | head -1)"
  [ -n "$LOCAL_DUMP" ] || { echo "No local dump in $OUT. Ask Claude to export the local database."; exit 1; }
  RECENT="$(find "$OUT" -name 'prod-backup-*.dump' -mmin -120 | head -1)"
  [ -n "$RECENT" ] || { echo "Refusing: no production backup from the last 2 hours. Run: bash scripts/prod-db.sh backup"; exit 1; }
  prod_has_tables || { echo "Refusing: production tables are missing. Run: bash scripts/prod-db.sh migrate"; exit 1; }
  ls prisma/migrations | grep -v '\.toml$' | sort > "$OUT/.lm"
  q "select migration_name from _prisma_migrations where finished_at is not null and rolled_back_at is null order by 1" > "$OUT/.pm"
  if ! diff -q "$OUT/.lm" "$OUT/.pm" >/dev/null; then rm -f "$OUT"/.lm "$OUT"/.pm; echo "Refusing: production migrations differ from local. Run 'check' and 'migrate'."; exit 1; fi
  rm -f "$OUT"/.lm "$OUT"/.pm
  NONEMPTY="$(q "$(counts_sql)" | awk -F'|' '$2>0')"
  if [ -n "$NONEMPTY" ]; then
    echo "Refusing: production already has data (nothing was changed):"; echo "$NONEMPTY"
    echo "Send this list to Claude to decide how to merge."; exit 1
  fi
  echo "Production is empty and on the same schema. Importing $(basename "$LOCAL_DUMP") in one transaction…"
  B="$(basename "$LOCAL_DUMP")"
  pg "$IMG" sh -c 'pg_restore --list "/backups/$0" | grep "TABLE DATA" | grep -v _prisma_migrations > /tmp/list && pg_restore -d "$PGURL" --data-only --no-owner --no-privileges --single-transaction --exit-on-error -L /tmp/list "/backups/$0"' "$B"
  echo "Import committed."
  exec bash "$0" counts
  ;;
counts)
  R="$OUT/prod-counts-$TS.txt"
  {
    printf '%-20s %7s %7s  %-12s  %s\n' TABLE LOCAL PROD CHECKSUM MATCH
    lq "$(sums_sql)" > "$OUT/.l"; q "$(sums_sql)" > "$OUT/.p"
    join -t'|' <(sort "$OUT/.l") <(sort "$OUT/.p") | while IFS='|' read -r t a ah b bh; do
      printf '%-20s %7s %7s  %-12s  %s\n' "$t" "$a" "$b" "$ah" "$([ "$a" = "$b" ] && [ "$ah" = "$bh" ] && echo "yes" || echo "NO (prod $bh)")"; done
    rm -f "$OUT/.l" "$OUT/.p"
  } | tee "$R"
  echo; echo "Saved: $R"
  ;;
esac
