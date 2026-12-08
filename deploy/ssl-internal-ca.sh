#!/usr/bin/env bash
# HTTPS cho tên miền CHỈ CÓ TRÊN DNS NỘI BỘ (VD ticket.sunivy.com), không cần Internet.
# Tạo 1 CA gốc nội bộ (dùng lại ở các lần chạy sau), cấp chứng chỉ máy chủ có SAN,
# cấu hình nginx HTTPS. Máy trạm cài CA gốc 1 lần (GPO hoặc tay) là hết cảnh báo đỏ.
#
# Dùng (root):
#   DOMAIN=ticket.sunivy.com bash /app/ticketsystem/deploy/ssl-internal-ca.sh
# Tuỳ chọn:
#   SERVER_IP=10.0.0.5   IP đưa thêm vào chứng chỉ (mặc định: IP đầu tiên của máy)
#   EXTRA_NAMES="ticket,ticket.sunivy.local"  tên phụ (cách nhau dấu phẩy)
#   CA_NAME="SunIvy Internal Root CA"
#   NO_SYSTEM=1          chỉ sinh chứng chỉ, không đụng nginx/systemd (để thử)
# Chạy lại script = cấp lại chứng chỉ máy chủ mới với CÙNG CA gốc (máy trạm không phải cài lại).
set -euo pipefail
DOMAIN="${DOMAIN:?Thiếu DOMAIN, VD: DOMAIN=ticket.sunivy.com}"
CA_NAME="${CA_NAME:-SunIvy Internal Root CA}"
CA_DIR="${CA_DIR:-/etc/ticketsystem/ca}"
CERT="${CERT:-/etc/pki/tls/certs/$DOMAIN.fullchain.pem}"
KEY="${KEY:-/etc/pki/tls/private/$DOMAIN.key}"
PUB="${PUB:-/usr/share/nginx/html/sunivy-root-ca.crt}"
APP=/app/ticketsystem
DAYS=825                       # tối đa macOS/iOS chấp nhận cho CA tự tạo
SERVER_IP="${SERVER_IP:-$(hostname -I 2>/dev/null | awk '{print $1}')}"
[ "${NO_SYSTEM:-0}" = 1 ] || [ "$(id -u)" = 0 ] || { echo "Hãy chạy bằng root"; exit 1; }

SAN="DNS:$DOMAIN"
IFS=',' read -ra XS <<< "${EXTRA_NAMES:-}"
for n in "${XS[@]}"; do [ -n "$n" ] && SAN="$SAN,DNS:$n"; done
[ -n "$SERVER_IP" ] && SAN="$SAN,IP:$SERVER_IP"

mkdir -p "$CA_DIR" "$(dirname "$CERT")" "$(dirname "$KEY")" "$(dirname "$PUB")"
chmod 700 "$CA_DIR"

echo "==> 1. CA gốc nội bộ: $CA_DIR"
if [ ! -s "$CA_DIR/root-ca.key" ]; then
  umask 077
  openssl genrsa -out "$CA_DIR/root-ca.key" 4096 2>/dev/null
  umask 022
  openssl req -x509 -new -sha256 -days 3650 -key "$CA_DIR/root-ca.key" -out "$CA_DIR/root-ca.crt" \
    -subj "/C=VN/O=SunIvy/CN=$CA_NAME" \
    -addext "basicConstraints=critical,CA:TRUE,pathlen:0" \
    -addext "keyUsage=critical,keyCertSign,cRLSign" \
    -addext "subjectKeyIdentifier=hash"
  echo "   Đã tạo CA gốc mới (hạn 10 năm)."
else
  echo "   Dùng lại CA gốc đã có (máy trạm không cần cài lại)."
fi

echo "==> 2. Cấp chứng chỉ máy chủ cho: $SAN (hạn $DAYS ngày)"
umask 077
openssl genrsa -out "$KEY.new" 2048 2>/dev/null
umask 022
openssl req -new -key "$KEY.new" -subj "/C=VN/O=SunIvy/CN=$DOMAIN" -out "$CA_DIR/server.csr"
cat > "$CA_DIR/server.ext" <<EXT
basicConstraints=critical,CA:FALSE
keyUsage=critical,digitalSignature,keyEncipherment
extendedKeyUsage=serverAuth
subjectAltName=$SAN
subjectKeyIdentifier=hash
authorityKeyIdentifier=keyid
EXT
openssl x509 -req -sha256 -days $DAYS -in "$CA_DIR/server.csr" -CA "$CA_DIR/root-ca.crt" -CAkey "$CA_DIR/root-ca.key" \
  -CAcreateserial -extfile "$CA_DIR/server.ext" -out "$CA_DIR/server.crt" 2>/dev/null
openssl verify -CAfile "$CA_DIR/root-ca.crt" "$CA_DIR/server.crt" >/dev/null
cat "$CA_DIR/server.crt" "$CA_DIR/root-ca.crt" > "$CERT"
mv -f "$KEY.new" "$KEY"; chmod 600 "$KEY"
cp "$CA_DIR/root-ca.crt" "$PUB"; chmod 644 "$PUB"

if [ "${NO_SYSTEM:-0}" != 1 ]; then
  restorecon -v "$CERT" "$KEY" "$PUB" >/dev/null 2>&1 || true
  echo "==> 3. Cấu hình nginx HTTPS"
  sed "s/__DOMAIN__/$DOMAIN/g" "$APP/deploy/nginx-ticketsystem-ssl.conf" > /etc/nginx/conf.d/ticketsystem.conf
  nginx -t
  systemctl reload nginx
  firewall-cmd --permanent --add-service=http --add-service=https >/dev/null && firewall-cmd --reload >/dev/null || true
  echo "==> 4. Bật cookie bảo mật (chỉ gửi qua HTTPS)"
  sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=1/' /etc/ticketsystem/ticketsystem.env
  systemctl restart ticketsystem
fi

echo
echo "XONG. Chứng chỉ máy chủ hết hạn: $(openssl x509 -enddate -noout -in "$CA_DIR/server.crt" | cut -d= -f2)"
echo "      (trước hạn chạy lại script này; máy trạm KHÔNG phải cài lại CA)."
echo "Vân tay CA gốc (SHA-256) để đối chiếu khi cài trên máy trạm:"
openssl x509 -noout -fingerprint -sha256 -in "$CA_DIR/root-ca.crt" | cut -d= -f2
echo
echo "Máy trạm tải CA gốc tại:  http://$DOMAIN/sunivy-root-ca.crt   (hoặc file $CA_DIR/root-ca.crt)"
echo "Sau khi cài CA gốc, mở:   https://$DOMAIN"
echo "GIỮ KÍN $CA_DIR/root-ca.key và sao lưu nó (mất khoá = phải tạo CA mới, cài lại mọi máy)."
