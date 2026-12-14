#!/usr/bin/env bash
set -euo pipefail

# From repo root: bash supabase/backups/import-after-db-reset.sh
# Or: cd /opt/sites/ugcc-almaty && bash supabase/backups/import-after-db-reset.sh

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
DB_URL="${DATABASE_URL:-postgresql://postgres:postgres@127.0.0.1:54322/postgres}"

psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$ROOT/supabase/backups/preload-data.sql"
psql "$DB_URL" -v ON_ERROR_STOP=1 -f "$ROOT/supabase/backups/data.sql"

echo "Import finished."
