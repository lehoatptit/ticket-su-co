#!/usr/bin/env bash
# Cài đặt / cập nhật SunIvy Ticket Management System trên Rocky Linux 9.
# Chạy bằng root, SAU KHI đã clone code vào /app/ticketsystem:
#     sudo bash /app/ticketsystem/deploy/install.sh            # có nginx (khuyến nghị)
#     sudo NO_NGINX=1 bash /app/ticketsystem/deploy/install.sh # chạy thẳng cổng 5000
set -euo pipefail
APP=/app/ticketsystem
ENV_DIR=/etc/ticketsystem
PY=python3.11
[ "$(id -u)" = 0 ] || { echo "Hãy chạy bằng root (sudo)"; exit 1; }
[ -f "$APP/app.py" ] || { echo "Không thấy $APP/app.py – hãy clone code vào $APP trước"; exit 1; }

echo "==> 1. Cài gói hệ thống"
dnf install -y $PY $PY-pip sqlite policycoreutils-python-utils
[ "${NO_NGINX:-0}" = 1 ] || dnf install -y nginx

echo "==> 2. Tạo user chạy dịch vụ (không đăng nhập được)"
id ticket &>/dev/null || useradd --system --home-dir "$APP" --shell /sbin/nologin ticket

echo "==> 3. Môi trường Python"
[ -x "$APP/venv/bin/python" ] || $PY -m venv "$APP/venv"
"$APP/venv/bin/pip" install --upgrade pip -q
"$APP/venv/bin/pip" install -r "$APP/requirements.txt" "gunicorn==27.0.1" -q

echo "==> 4. Thư mục dữ liệu, sao lưu, file cấu hình"
mkdir -p "$APP/data" "$APP/backups" "$ENV_DIR"
chown -R ticket:ticket "$APP/data" "$APP/backups"
chmod 750 "$APP/data" "$APP/backups"
chmod +x "$APP/deploy/backup.sh"
if [ ! -f "$ENV_DIR/ticketsystem.env" ]; then
  cp "$APP/deploy/ticketsystem.env.example" "$ENV_DIR/ticketsystem.env"
  PW="$(tr -dc 'A-Za-z0-9' </dev/urandom | head -c 12)@Si"
  sed -i "s/^ADMIN_PASSWORD=.*/ADMIN_PASSWORD=$PW/" "$ENV_DIR/ticketsystem.env"
  if [ "${NO_NGINX:-0}" = 1 ]; then
    sed -i "s/^BIND=.*/BIND=0.0.0.0:5000/; s/^BEHIND_PROXY=.*/BEHIND_PROXY=0/" "$ENV_DIR/ticketsystem.env"
  fi
  echo "    Mật khẩu admin lần đầu: $PW   (lưu lại! có trong $ENV_DIR/ticketsystem.env)"
fi
chmod 600 "$ENV_DIR/ticketsystem.env"

echo "==> 5. SELinux"
if command -v getenforce &>/dev/null && [ "$(getenforce)" != Disabled ]; then
  semanage fcontext -a -t bin_t "$APP/venv/bin(/.*)?" 2>/dev/null || semanage fcontext -m -t bin_t "$APP/venv/bin(/.*)?"
  restorecon -R "$APP/venv/bin"
  [ "${NO_NGINX:-0}" = 1 ] || setsebool -P httpd_can_network_connect 1
fi

echo "==> 6. Dịch vụ systemd"
cp "$APP/deploy/ticketsystem.service" "$APP/deploy/ticketsystem-backup.service" "$APP/deploy/ticketsystem-backup.timer" /etc/systemd/system/
systemctl daemon-reload
systemctl enable --now ticketsystem.service ticketsystem-backup.timer
systemctl restart ticketsystem.service

echo "==> 7. Nginx & tường lửa"
if [ "${NO_NGINX:-0}" = 1 ]; then
  firewall-cmd --permanent --add-port=5000/tcp && firewall-cmd --reload || true
else
  [ -f /etc/nginx/conf.d/ticketsystem.conf ] || cp "$APP/deploy/nginx-ticketsystem.conf" /etc/nginx/conf.d/ticketsystem.conf
  nginx -t
  systemctl enable --now nginx
  systemctl reload nginx
  firewall-cmd --permanent --add-service=http --add-service=https && firewall-cmd --reload || true
fi

sleep 3
if curl -fsS "http://127.0.0.1:$(grep -oP '^BIND=.*:\K\d+' "$ENV_DIR/ticketsystem.env")/healthz" >/dev/null; then
  echo "==> XONG. Mở trình duyệt: http://$(hostname -I | awk '{print $1}')$([ "${NO_NGINX:-0}" = 1 ] && echo :5000)"
else
  echo "!! Web chưa chạy, xem log: journalctl -u ticketsystem -n 50 --no-pager"; exit 1
fi
