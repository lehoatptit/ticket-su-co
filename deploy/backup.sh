#!/usr/bin/env bash
# Sao lưu database SunIvy Ticket (an toàn khi web đang chạy) và giữ lại KEEP_DAYS ngày gần nhất.
set -euo pipefail
DATA_DIR="${DATA_DIR:-/app/ticketsystem/data}"
BACKUP_DIR="${BACKUP_DIR:-/app/ticketsystem/backups}"
KEEP_DAYS="${KEEP_DAYS:-30}"
STAMP="$(date +%Y%m%d_%H%M%S)"
mkdir -p "$BACKUP_DIR"
OUT="$BACKUP_DIR/tickets_${STAMP}.db"
sqlite3 "$DATA_DIR/tickets.db" ".backup '$OUT'"
sqlite3 "$OUT" "PRAGMA integrity_check;" | grep -q '^ok$' || { echo "Bản sao lưu lỗi: $OUT" >&2; exit 1; }
gzip -9 "$OUT"
find "$BACKUP_DIR" -name 'tickets_*.db.gz' -type f -mtime +"$KEEP_DAYS" -delete
echo "Đã sao lưu: $OUT.gz"
