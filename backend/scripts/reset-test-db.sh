#!/usr/bin/env bash
set -euo pipefail
: "${DB_URL:?Set DB_URL to a local PostgreSQL test database}"
: "${DB_USERNAME:?Set DB_USERNAME}"
: "${DB_PASSWORD:?Set DB_PASSWORD}"
case "$DB_URL" in
  jdbc:postgresql://localhost:*/*_test|jdbc:postgresql://127.0.0.1:*/*_test) ;;
  *) echo 'Refusing reset: DB_URL must point to a local database ending in _test' >&2; exit 1 ;;
esac
connection="${DB_URL#jdbc:}"
PGPASSWORD="$DB_PASSWORD" psql "$connection" -U "$DB_USERNAME" -v ON_ERROR_STOP=1 -c 'DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
