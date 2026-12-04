#!/usr/bin/env bash
set -euo pipefail
umask 077

# Daily compressed PostgreSQL 18 backup for Bondhu Care
# Suggested cron (02:30 UTC daily):
#   30 2 * * * /srv/bondhu-care/deploy/backup-postgres.sh >> /var/log/bondhu-care-backup.log 2>&1

ENV_FILE="${ENV_FILE:-/srv/bondhu-care/.env}"
BACKUP_DIR="${BACKUP_DIR:-/var/backups/bondhu-care}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"

if [[ ! -f "${ENV_FILE}" ]]; then
  echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] ERROR: missing env file ${ENV_FILE}" >&2
  exit 1
fi

DATABASE_URL="${DATABASE_URL:-$(grep -E '^DATABASE_URL=' "${ENV_FILE}" | tail -n 1 | cut -d '=' -f2- | sed -e 's/^"//' -e 's/"$//' -e "s/^'//" -e "s/'$//")}"

if [[ -z "${DATABASE_URL}" ]]; then
  echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] ERROR: DATABASE_URL is not set" >&2
  exit 1
fi

mkdir -p "${BACKUP_DIR}"
TIMESTAMP="$(date -u +"%Y%m%dT%H%M%SZ")"
OUT_FILE="${BACKUP_DIR}/bondhu-care-${TIMESTAMP}.dump"

echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] Starting PostgreSQL backup -> ${OUT_FILE}"
pg_dump --dbname="${DATABASE_URL}" --format=custom --compress=9 --no-owner --no-acl --file="${OUT_FILE}"

# Verify backup archive readability before deleting older snapshots
pg_restore --list "${OUT_FILE}" > /dev/null

# Optional off-site upload (requires aws CLI configured for R2 S3 endpoint):
# e.g. BACKUP_R2_S3_URI="s3://bondhu-care-backups" BACKUP_R2_ENDPOINT="https://<account>.r2.cloudflarestorage.com"
if [[ -n "${BACKUP_R2_S3_URI:-}" && -n "${BACKUP_R2_ENDPOINT:-}" ]] && command -v aws > /dev/null 2>&1; then
  aws s3 cp "${OUT_FILE}" "${BACKUP_R2_S3_URI%/}/$(basename "${OUT_FILE}")" --endpoint-url "${BACKUP_R2_ENDPOINT}"
  echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] Uploaded backup to ${BACKUP_R2_S3_URI}"
fi

find "${BACKUP_DIR}" -maxdepth 1 -type f -name 'bondhu-care-*.dump' -mtime +"${RETENTION_DAYS}" -delete
echo "[$(date -u +"%Y-%m-%dT%H:%M:%SZ")] Backup completed successfully"
