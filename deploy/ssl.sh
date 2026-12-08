#!/usr/bin/env bash
# Cấp chứng chỉ SSL miễn phí Let's Encrypt cho web nội bộ bằng xác thực DNS (DNS-01),
# tự gia hạn, cấu hình nginx HTTPS. Máy chủ KHÔNG cần mở ra Internet.
#
# Dùng (root):
#   DOMAIN=ticket.sunivy.com DNS_API=dns_cf CF_Token=xxxx CF_Zone_ID=yyyy bash /app/ticketsystem/deploy/ssl.sh
#   DOMAIN=ticket.sunivy.com DNS_API=manual bash /app/ticketsystem/deploy/ssl.sh      # tự thêm bản ghi TXT bằng tay
# Danh sách DNS_API của các nhà cung cấp: https://github.com/acmesh-official/acme.sh/wiki/dnsapi
set -euo pipefail
DOMAIN="${DOMAIN:?Thiếu DOMAIN, VD: DOMAIN=ticket.sunivy.com}"
DNS_API="${DNS_API:?Thiếu DNS_API, VD: dns_cf (Cloudflare) hoặc manual}"
EMAIL="${EMAIL:-admin@${DOMAIN#*.}}"
APP=/app/ticketsystem
ACME=/root/.acme.sh/acme.sh
CERT=/etc/pki/tls/certs/$DOMAIN.fullchain.pem
KEY=/etc/pki/tls/private/$DOMAIN.key
[ "$(id -u)" = 0 ] || { echo "Hãy chạy bằng root"; exit 1; }

echo "==> 1. Cài acme.sh (công cụ xin chứng chỉ Let's Encrypt)"
dnf install -y socat curl tar >/dev/null
[ -x "$ACME" ] || curl -fsSL https://get.acme.sh | sh -s email="$EMAIL"
"$ACME" --set-default-ca --server letsencrypt

echo "==> 2. Xin chứng chỉ cho $DOMAIN"
if [ "$DNS_API" = manual ]; then
  "$ACME" --issue -d "$DOMAIN" --dns --yes-I-know-dns-manual-mode-enough-go-ahead-please --keylength ec-256 || true
  echo
  echo "   ► Vào trang quản lý DNS của sunivy.com, thêm bản ghi TXT ở trên (tên _acme-challenge.${DOMAIN%%.*} …),"
  echo "     đợi 2-5 phút rồi bấm Enter để tiếp tục."
  read -r _
  "$ACME" --renew -d "$DOMAIN" --ecc --yes-I-know-dns-manual-mode-enough-go-ahead-please
else
  "$ACME" --issue -d "$DOMAIN" --dns "$DNS_API" --keylength ec-256 || [ $? = 2 ]   # 2 = chứng chỉ còn hạn, bỏ qua
fi

echo "==> 3. Cài chứng chỉ cho nginx (tự cài lại + reload nginx mỗi lần gia hạn)"
"$ACME" --install-cert -d "$DOMAIN" --ecc --fullchain-file "$CERT" --key-file "$KEY" --reloadcmd "systemctl reload nginx"
chmod 600 "$KEY"
restorecon -v "$CERT" "$KEY" 2>/dev/null || true

echo "==> 4. Cấu hình nginx HTTPS"
sed "s/__DOMAIN__/$DOMAIN/g" "$APP/deploy/nginx-ticketsystem-ssl.conf" > /etc/nginx/conf.d/ticketsystem.conf
nginx -t
systemctl reload nginx
firewall-cmd --permanent --add-service=http --add-service=https >/dev/null && firewall-cmd --reload >/dev/null || true

echo "==> 5. Bật cookie bảo mật (chỉ gửi qua HTTPS)"
sed -i 's/^COOKIE_SECURE=.*/COOKIE_SECURE=1/' /etc/ticketsystem/ticketsystem.env
systemctl restart ticketsystem

echo
echo "XONG. Chứng chỉ hết hạn: $(openssl x509 -enddate -noout -in "$CERT" | cut -d= -f2) – acme.sh tự gia hạn trước 30 ngày (crontab root)."
[ "$DNS_API" = manual ] && echo "LƯU Ý: chế độ manual KHÔNG tự gia hạn được, phải chạy lại script này mỗi ~60 ngày."
echo "Mở: https://$DOMAIN  (máy trong mạng LAN phải phân giải $DOMAIN về IP $(hostname -I | awk '{print $1}'))"
