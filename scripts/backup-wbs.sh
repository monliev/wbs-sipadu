#!/usr/bin/env bash
set -euo pipefail

# Automated backup for SIPADU / WBS (MySQL/MariaDB + uploads + optional GPG + rclone + Telegram)
# Usage:
#   /bin/bash scripts/backup-wbs.sh
#
# Optional env overrides (bisa disetel di .env.production atau cron):
#   BACKUP_DIR=/opt/wbs-backups
#   RETENTION_DAYS=14
#   BACKUP_ENCRYPTION_PASSPHRASE="passphrase-panjang-dan-unik"   # aktifkan enkripsi GPG AES-256
#   ENCRYPT_ONLY=true                                            # hapus versi plaintext jika dienkripsi
#   RCLONE_REMOTE="r2:wbs-backups"                               # Cloudflare R2 / GDrive / B2 via rclone
#   TELEGRAM_BOT_TOKEN="123456:ABC..."                           # kirim notifikasi status backup
#   TELEGRAM_CHAT_ID="987654321"
#   TELEGRAM_SEND_DB=false                                       # true = kirim dump DB (<45MB) ke Telegram (disarankan terenkripsi!)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
APP_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
BACKUP_DIR="${BACKUP_DIR:-/opt/wbs-backups}"
RETENTION_DAYS="${RETENTION_DAYS:-14}"
ENCRYPT_ONLY="${ENCRYPT_ONLY:-true}"
TELEGRAM_SEND_DB="${TELEGRAM_SEND_DB:-false}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
RUN_DIR="${BACKUP_DIR}/${TIMESTAMP}"
HOSTNAME_SHORT="$(hostname -s 2>/dev/null || echo 'vps')"

send_telegram_msg() {
  local text="$1"
  if [[ -n "${TELEGRAM_BOT_TOKEN:-}" && -n "${TELEGRAM_CHAT_ID:-}" ]]; then
    curl -fsS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage" \
      -d "chat_id=${TELEGRAM_CHAT_ID}" \
      --data-urlencode "text=${text}" >/dev/null || true
  fi
}

on_error() {
  local exit_code=$?
  echo "[ERROR] Backup gagal (exit ${exit_code}) pada baris ${BASH_LINENO[0]}" >&2
  send_telegram_msg "[GAGAL] Backup WBS (${HOSTNAME_SHORT}) gagal pada ${TIMESTAMP} (exit ${exit_code}). Cek log server."
  exit "${exit_code}"
}
trap on_error ERR

ENV_FILE=""
if [[ -f "${APP_DIR}/.env.production" ]]; then
  ENV_FILE="${APP_DIR}/.env.production"
elif [[ -f "${APP_DIR}/.env" ]]; then
  ENV_FILE="${APP_DIR}/.env"
fi

if [[ -z "${ENV_FILE}" ]]; then
  echo "[ERROR] File .env.production atau .env tidak ditemukan di ${APP_DIR}" >&2
  exit 1
fi

set -a
# shellcheck disable=SC1090
source "${ENV_FILE}"
set +a

# Parse DATABASE_URL if individual vars are not set
if [[ -n "${DATABASE_URL:-}" && -z "${DATABASE_NAME:-}" ]]; then
  parsed="$(node -e '
    const u = new URL(process.env.DATABASE_URL);
    console.log(JSON.stringify({
      host: u.hostname || "localhost",
      port: u.port || "3306",
      user: decodeURIComponent(u.username || ""),
      pass: decodeURIComponent(u.password || ""),
      db: u.pathname.replace(/^\//, "")
    }));
  ')"
  DATABASE_HOST="$(node -e "console.log(JSON.parse(process.argv[1]).host)" "${parsed}")"
  DATABASE_PORT="$(node -e "console.log(JSON.parse(process.argv[1]).port)" "${parsed}")"
  DATABASE_USER="$(node -e "console.log(JSON.parse(process.argv[1]).user)" "${parsed}")"
  DATABASE_PASSWORD="$(node -e "console.log(JSON.parse(process.argv[1]).pass)" "${parsed}")"
  DATABASE_NAME="$(node -e "console.log(JSON.parse(process.argv[1]).db)" "${parsed}")"
fi

DATABASE_HOST="${DATABASE_HOST:-localhost}"
DATABASE_PORT="${DATABASE_PORT:-3306}"

if [[ -z "${DATABASE_NAME:-}" || -z "${DATABASE_USER:-}" ]]; then
  echo "[ERROR] Konfigurasi database tidak lengkap (DATABASE_URL atau DATABASE_USER/DATABASE_NAME wajib ada)." >&2
  exit 1
fi

DUMP_BIN=""
if command -v mariadb-dump >/dev/null 2>&1; then
  DUMP_BIN="mariadb-dump"
elif command -v mysqldump >/dev/null 2>&1; then
  DUMP_BIN="mysqldump"
else
  echo "[ERROR] mariadb-dump atau mysqldump tidak ditemukan." >&2
  exit 1
fi

umask 077
mkdir -p "${RUN_DIR}"

echo "[INFO] Memulai backup SIPADU/WBS ke ${RUN_DIR}"

# 1. Database dump (compressed)
DB_FILE="${RUN_DIR}/db_${DATABASE_NAME}_${TIMESTAMP}.sql.gz"
MYSQL_PWD="${DATABASE_PASSWORD:-}" "${DUMP_BIN}" \
  --host="${DATABASE_HOST}" \
  --port="${DATABASE_PORT}" \
  --user="${DATABASE_USER}" \
  --single-transaction \
  --routines \
  --triggers \
  --quick \
  "${DATABASE_NAME}" | gzip -9 > "${DB_FILE}"

# 2. Uploads archive
UPLOAD_TAR="${RUN_DIR}/uploads_${TIMESTAMP}.tar.gz"
UPLOAD_SOURCES=()
if [[ -d "${APP_DIR}/uploads" ]]; then
  UPLOAD_SOURCES+=("uploads")
fi
if [[ -d "${APP_DIR}/public/uploads" ]]; then
  UPLOAD_SOURCES+=("public/uploads")
fi

if [[ "${#UPLOAD_SOURCES[@]}" -gt 0 ]]; then
  tar -czf "${UPLOAD_TAR}" -C "${APP_DIR}" "${UPLOAD_SOURCES[@]}"
fi

# 3. Optional symmetric encryption (GPG AES-256)
FINAL_DB_FILE="${DB_FILE}"
if [[ -n "${BACKUP_ENCRYPTION_PASSPHRASE:-}" ]]; then
  if command -v gpg >/dev/null 2>&1; then
    echo "[INFO] Mengenkripsi arsip backup dengan GPG AES-256..."
    for f in "${RUN_DIR}"/*.gz; do
      [[ -f "${f}" ]] || continue
      printf '%s' "${BACKUP_ENCRYPTION_PASSPHRASE}" | gpg --batch --yes --pinentry-mode loopback \
        --passphrase-fd 0 --symmetric --cipher-algo AES256 --output "${f}.gpg" "${f}"
      if [[ "${ENCRYPT_ONLY}" == "true" ]]; then
        rm -f "${f}"
      fi
    done
    if [[ -f "${DB_FILE}.gpg" ]]; then
      FINAL_DB_FILE="${DB_FILE}.gpg"
    fi
  else
    echo "[WARN] BACKUP_ENCRYPTION_PASSPHRASE disetel, tetapi gpg tidak ditemukan." >&2
  fi
fi

# 4. Checksums
(
  cd "${RUN_DIR}"
  if command -v sha256sum >/dev/null 2>&1; then
    sha256sum ./* > SHA256SUMS
  else
    shasum -a 256 ./* > SHA256SUMS
  fi
)

chmod 600 "${RUN_DIR}"/*

# 5. Optional offsite sync via rclone (Cloudflare R2 / Google Drive / Backblaze B2)
RCLONE_STATUS="tidak aktif"
if [[ -n "${RCLONE_REMOTE:-}" ]]; then
  if command -v rclone >/dev/null 2>&1; then
    echo "[INFO] Sinkronisasi offsite ke ${RCLONE_REMOTE}/${TIMESTAMP}"
    rclone copy "${RUN_DIR}" "${RCLONE_REMOTE}/${TIMESTAMP}"
    RCLONE_STATUS="terkirim ke ${RCLONE_REMOTE}/${TIMESTAMP}"
  else
    echo "[WARN] RCLONE_REMOTE disetel, tetapi binary rclone tidak ditemukan." >&2
    RCLONE_STATUS="gagal (rclone tidak ditemukan)"
  fi
fi

# 6. Optional Telegram DB file delivery (only if < 45MB)
if [[ "${TELEGRAM_SEND_DB}" == "true" && -n "${TELEGRAM_BOT_TOKEN:-}" && -n "${TELEGRAM_CHAT_ID:-}" && -f "${FINAL_DB_FILE}" ]]; then
  FILE_BYTES="$(wc -c < "${FINAL_DB_FILE}" | tr -d ' ')"
  if [[ "${FILE_BYTES}" -lt 47185920 ]]; then
    curl -fsS -X POST "https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendDocument" \
      -F "chat_id=${TELEGRAM_CHAT_ID}" \
      -F "document=@${FINAL_DB_FILE}" \
      -F "caption=DB Backup WBS (${HOSTNAME_SHORT}) ${TIMESTAMP}" >/dev/null || true
  else
    echo "[WARN] Ukuran DB backup >45MB, dilewati dari pengiriman Telegram." >&2
  fi
fi

# 7. Retention cleanup
find "${BACKUP_DIR}" -mindepth 1 -maxdepth 1 -type d -mtime +"${RETENTION_DAYS}" -exec rm -rf {} +

TOTAL_SIZE="$(du -sh "${RUN_DIR}" | awk '{print $1}')"
echo "[OK] Backup selesai: ${RUN_DIR} (${TOTAL_SIZE})"
send_telegram_msg "[OK] Backup WBS (${HOSTNAME_SHORT}) selesai ${TIMESTAMP}. Ukuran: ${TOTAL_SIZE}. Offsite: ${RCLONE_STATUS}."
