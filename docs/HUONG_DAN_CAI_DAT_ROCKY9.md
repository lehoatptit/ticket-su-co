# Hướng dẫn cài đặt SunIvy Ticket Management System trên Rocky Linux 9

Thư mục cài đặt: **`/app/ticketsystem`**

Mô hình triển khai khuyến nghị:

```
Người dùng ──► nginx (cổng 80/443) ──► gunicorn 127.0.0.1:8000 (systemd: ticketsystem) ──► SQLite /app/ticketsystem/data/tickets.db
                                                                       └── sao lưu tự động 01:30 hằng ngày ──► /app/ticketsystem/backups
```

| Thành phần | Vị trí |
|---|---|
| Code (git clone) | `/app/ticketsystem` |
| Môi trường Python | `/app/ticketsystem/venv` |
| Database | `/app/ticketsystem/data/tickets.db` |
| Bản sao lưu | `/app/ticketsystem/backups/tickets_YYYYMMDD_HHMMSS.db.gz` |
| Cấu hình (mật khẩu, cổng…) | `/etc/ticketsystem/ticketsystem.env` |
| Dịch vụ | `ticketsystem.service`, `ticketsystem-backup.timer` |
| Nginx | `/etc/nginx/conf.d/ticketsystem.conf` |

Yêu cầu máy chủ: Rocky Linux 9.x, 1 vCPU, 1 GB RAM, 5 GB ổ trống trở lên, có Internet để cài gói (hoặc repo nội bộ).

---

## Bước 1. Chuẩn bị máy chủ

```bash
sudo dnf update -y
sudo dnf install -y git
sudo timedatectl set-timezone Asia/Ho_Chi_Minh   # giờ trên web, SLA và sao lưu theo giờ Việt Nam
```

## Bước 2. Lấy code từ GitHub (repo riêng tư)

Repo: **https://github.com/lehoatptit/ticket-su-co** (private), nên máy chủ cần quyền đọc.

### Cách A – HTTPS + token (đơn giản, khuyến nghị)

1. Trên GitHub (tài khoản lehoatptit) mở **https://github.com/settings/personal-access-tokens/new** để tạo *Fine-grained token*:
   - *Token name*: `ticketsystem-server`, *Expiration*: tuỳ chọn (VD 1 năm).
   - *Repository access*: **Only select repositories** → chọn `ticket-su-co`.
   - *Permissions → Repository permissions → Contents*: **Read-only**.
   - Bấm **Generate token**, copy chuỗi `github_pat_...` (chỉ hiện 1 lần).
2. Trên máy chủ:

```bash
sudo mkdir -p /app
sudo git clone https://github.com/lehoatptit/ticket-su-co.git /app/ticketsystem
#   Username: lehoatptit
#   Password: dán token github_pat_... (không phải mật khẩu GitHub)
```

Để lần sau `git pull` không phải nhập lại token:

```bash
cd /app/ticketsystem && sudo git config credential.helper store
sudo git pull      # nhập token 1 lần, git lưu vào /root/.git-credentials (chỉ root đọc được)
```

> Nếu thư mục `/app/ticketsystem` đã tồn tại (VD đã `mkdir` trước), git clone vẫn chạy được khi thư mục **rỗng**. Nếu không rỗng: `sudo rmdir /app/ticketsystem` rồi clone lại.

### Cách B – Deploy key SSH (không hết hạn)

```bash
sudo ssh-keygen -t ed25519 -N "" -f /root/.ssh/ticketsystem_deploy -C "ticketsystem@$(hostname)"
sudo cat /root/.ssh/ticketsystem_deploy.pub
```

Copy dòng in ra, vào **https://github.com/lehoatptit/ticket-su-co/settings/keys/new** → dán vào ô *Key*, **không** tích *Allow write access* → **Add key**. Sau đó **bắt buộc** khai báo khoá cho SSH (thiếu bước này sẽ gặp lỗi `Could not resolve hostname github-ticketsystem`):

```bash
sudo tee -a /root/.ssh/config >/dev/null <<'CFG'
Host github-ticketsystem
    HostName github.com
    User git
    IdentityFile /root/.ssh/ticketsystem_deploy
    IdentitiesOnly yes
CFG
sudo chmod 600 /root/.ssh/config
sudo git clone git@github-ticketsystem:lehoatptit/ticket-su-co.git /app/ticketsystem
```

## Bước 3. Chạy script cài đặt (tự động)

```bash
sudo bash /app/ticketsystem/deploy/install.sh
```

Script sẽ:

1. Cài Python 3.11, SQLite, nginx, công cụ SELinux.
2. Tạo user hệ thống `ticket` (không đăng nhập được) để chạy web.
3. Tạo môi trường Python `venv`, cài thư viện và gunicorn.
4. Tạo thư mục `data`, `backups` và file cấu hình `/etc/ticketsystem/ticketsystem.env`. **Mật khẩu admin lần đầu được sinh ngẫu nhiên và in ra màn hình, hãy lưu lại.**
5. Cấu hình SELinux (cho phép chạy gunicorn trong `/app`, cho nginx chuyển tiếp vào ứng dụng).
6. Cài và bật dịch vụ `ticketsystem` cùng lịch sao lưu hằng ngày.
7. Cấu hình nginx, mở tường lửa cổng 80/443, kiểm tra web đã chạy.

Kết thúc sẽ có dòng `XONG. Mở trình duyệt: http://<IP máy chủ>`.

**Không muốn dùng nginx?** Chạy `sudo NO_NGINX=1 bash /app/ticketsystem/deploy/install.sh`. Web chạy thẳng ở cổng 5000 (`http://<IP>:5000`) và tường lửa mở cổng 5000.

## Bước 4. Đăng nhập lần đầu

1. Mở `http://<IP máy chủ>`.
2. Đăng nhập `admin` với mật khẩu script vừa in ra (xem lại: `sudo grep ADMIN_PASSWORD /etc/ticketsystem/ticketsystem.env`).
3. Vào **Người dùng** để tạo tài khoản cho nhân viên.
4. Vào **Khách hàng** để bổ sung thông tin khách hàng. Dữ liệu import từ file BIDV được gán cho khách hàng BIDV.
5. Vào **Import Excel** để nạp file *Thống kê case sự cố* hiện có.

> `ADMIN_PASSWORD` chỉ có tác dụng ở lần chạy đầu tiên. Sau đó đổi mật khẩu ngay trên web (biểu tượng chìa khoá ở góc dưới thanh bên).

---

## Cài đặt thủ công (nếu không dùng script)

<details>
<summary>Mở để xem từng lệnh</summary>

```bash
# gói hệ thống
sudo dnf install -y python3.11 python3.11-pip sqlite nginx policycoreutils-python-utils

# user chạy dịch vụ
sudo useradd --system --home-dir /app/ticketsystem --shell /sbin/nologin ticket

# Python
cd /app/ticketsystem
sudo python3.11 -m venv venv
sudo venv/bin/pip install -r requirements.txt "gunicorn==27.0.1"

# thư mục dữ liệu + cấu hình
sudo mkdir -p data backups /etc/ticketsystem
sudo chown -R ticket:ticket data backups && sudo chmod 750 data backups
sudo cp deploy/ticketsystem.env.example /etc/ticketsystem/ticketsystem.env
sudo chmod 600 /etc/ticketsystem/ticketsystem.env
sudo vi /etc/ticketsystem/ticketsystem.env        # đổi ADMIN_PASSWORD

# SELinux
sudo semanage fcontext -a -t bin_t "/app/ticketsystem/venv/bin(/.*)?"
sudo restorecon -R /app/ticketsystem/venv/bin
sudo setsebool -P httpd_can_network_connect 1

# systemd
sudo cp deploy/ticketsystem.service deploy/ticketsystem-backup.service deploy/ticketsystem-backup.timer /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now ticketsystem ticketsystem-backup.timer

# nginx + tường lửa
sudo cp deploy/nginx-ticketsystem.conf /etc/nginx/conf.d/ticketsystem.conf
sudo nginx -t && sudo systemctl enable --now nginx
sudo firewall-cmd --permanent --add-service=http --add-service=https && sudo firewall-cmd --reload
```
</details>

---

## Bật HTTPS cho ticket.sunivy.com (SSL miễn phí, không cảnh báo đỏ trong mạng LAN)

Dùng chứng chỉ **Let's Encrypt** (miễn phí, mọi trình duyệt tin cậy sẵn) xin bằng **xác thực DNS**: Let's Encrypt chỉ kiểm tra một bản ghi TXT trên DNS của `sunivy.com`, **không cần** mở máy chủ ra Internet. Chứng chỉ có hạn 90 ngày và được tự gia hạn.

> Không dùng chứng chỉ tự ký (self-signed): trình duyệt luôn cảnh báo đỏ, trừ khi cài tay vào từng máy.

### Bước S1. Cho các máy trong LAN tìm thấy ticket.sunivy.com

Chọn **một** trong hai cách:

- **Có DNS nội bộ** (Windows AD DNS, router, Pi-hole…): tạo bản ghi `A`: `ticket.sunivy.com → <IP LAN của máy chủ>` (VD `192.168.1.50`).
- **Không có DNS nội bộ**: trên trang quản lý DNS của `sunivy.com` (nơi mua tên miền / Cloudflare…), tạo bản ghi `A`: tên `ticket`, giá trị `<IP LAN của máy chủ>`. Máy nào trong LAN cũng phân giải được ngay, người ngoài có biết IP nội bộ cũng không truy cập được. (Nếu dùng Cloudflare: để *DNS only*, đám mây màu xám.)

Kiểm tra từ một máy tính trong LAN: `nslookup ticket.sunivy.com` phải ra IP máy chủ.

> Một số router có chức năng chặn tên miền public trỏ về IP nội bộ (DNS rebinding protection). Nếu `nslookup` không ra IP, thêm ngoại lệ `sunivy.com` trên router hoặc dùng cách DNS nội bộ.

### Bước S2. Xin chứng chỉ và bật HTTPS (1 lệnh)

**Nếu DNS của sunivy.com ở Cloudflare (tự gia hạn hoàn toàn):** tạo API token tại https://dash.cloudflare.com/profile/api-tokens → *Create Token* → mẫu **Edit zone DNS** → *Zone Resources*: `sunivy.com`. Lấy *Zone ID* ở trang Overview của sunivy.com. Rồi chạy:

```bash
sudo DOMAIN=ticket.sunivy.com DNS_API=dns_cf CF_Token='token_vua_tao' CF_Zone_ID='zone_id' \
     bash /app/ticketsystem/deploy/ssl.sh
```

**Nhà cung cấp DNS khác** có API (GoDaddy, AWS Route53, DigitalOcean, Azure, Google Cloud…): đổi `DNS_API` và biến tương ứng theo bảng https://github.com/acmesh-official/acme.sh/wiki/dnsapi. Ví dụ GoDaddy: `DNS_API=dns_gd GD_Key=... GD_Secret=...`.

**Nhà cung cấp không có API** (nhiều nhà đăng ký tên miền Việt Nam như Mắt Bão, PA, iNET…): dùng chế độ thủ công.

```bash
sudo DOMAIN=ticket.sunivy.com DNS_API=manual bash /app/ticketsystem/deploy/ssl.sh
```

Script in ra một bản ghi **TXT** (tên `_acme-challenge.ticket`, giá trị dạng `aBc123...`). Thêm bản ghi đó trên trang quản lý DNS, đợi 2–5 phút rồi bấm Enter. Chế độ này **không tự gia hạn**: cứ khoảng 60 ngày chạy lại lệnh trên (hoặc chuyển DNS của sunivy.com sang Cloudflare miễn phí để tự động hoàn toàn).

Script tự làm: cài `acme.sh`, xin chứng chỉ Let's Encrypt, cài vào `/etc/pki/tls`, cấu hình nginx HTTPS (http tự chuyển sang https), mở tường lửa 443, bật `COOKIE_SECURE=1`, khởi động lại dịch vụ.

### Bước S3. Kiểm tra

- Mở **https://ticket.sunivy.com** từ một máy trong LAN: có ổ khoá, không cảnh báo.
- Xem hạn chứng chỉ: `sudo /root/.acme.sh/acme.sh --list`
- Thử gia hạn: `sudo /root/.acme.sh/acme.sh --renew -d ticket.sunivy.com --ecc --force`

## Vận hành hằng ngày

| Việc | Lệnh |
|---|---|
| Xem trạng thái | `systemctl status ticketsystem` |
| Xem log trực tiếp | `journalctl -u ticketsystem -f` |
| Khởi động lại | `sudo systemctl restart ticketsystem` |
| Kiểm tra sống | `curl http://127.0.0.1:8000/healthz` |
| Xem lịch sao lưu | `systemctl list-timers ticketsystem-backup.timer` |

### Cập nhật phiên bản mới

```bash
cd /app/ticketsystem
sudo bash deploy/backup.sh                 # sao lưu trước khi cập nhật
sudo git pull
sudo venv/bin/pip install -r requirements.txt "gunicorn==27.0.1"
sudo systemctl restart ticketsystem
```

Database tự nâng cấp cấu trúc khi khởi động, không mất dữ liệu. Trình duyệt tự lấy giao diện mới, không cần xoá cache.

### Sao lưu

- **Tự động:** 01:30 hằng ngày, lưu ở `/app/ticketsystem/backups`, giữ 30 ngày gần nhất. Mỗi bản đều được kiểm tra toàn vẹn trước khi nén.
- **Thủ công:** `sudo -u ticket bash /app/ticketsystem/deploy/backup.sh`, hoặc trên web vào **Người dùng → Sao lưu dữ liệu**, hoặc **Xuất toàn bộ Excel**.
- **Nên** chép thư mục `backups` sang máy khác hoặc NAS, ví dụ thêm crontab: `rsync -a /app/ticketsystem/backups/ backup@nas:/ticket/`.

### Khôi phục từ bản sao lưu

```bash
sudo systemctl stop ticketsystem
cd /app/ticketsystem/data
sudo mv tickets.db tickets.db.truoc_khoi_phuc
sudo rm -f tickets.db-wal tickets.db-shm
sudo sh -c 'gunzip -c /app/ticketsystem/backups/tickets_20261208_013000.db.gz > tickets.db'   # chọn bản cần khôi phục
sudo chown ticket:ticket tickets.db
sudo systemctl start ticketsystem
```

### Quên mật khẩu admin

Nhờ một tài khoản quản trị khác vào **Người dùng → Đặt lại mật khẩu**. Nếu không còn admin nào:

```bash
sudo -u ticket /app/ticketsystem/venv/bin/python - <<'EOF'
import sqlite3; from werkzeug.security import generate_password_hash
con = sqlite3.connect("/app/ticketsystem/data/tickets.db")
con.execute("UPDATE users SET password_hash=?, must_change=1, active=1 WHERE username='admin'", (generate_password_hash("TamThoi@123"),))
con.commit(); print("Đã đặt mật khẩu admin = TamThoi@123")
EOF
```

---

## Xử lý sự cố thường gặp

| Hiện tượng | Cách kiểm tra / xử lý |
|---|---|
| Trình duyệt báo **502 Bad Gateway** | Web chưa chạy: `journalctl -u ticketsystem -n 50`. Nếu web chạy mà vẫn 502: `sudo setsebool -P httpd_can_network_connect 1` |
| Dịch vụ không khởi động, log có `Permission denied` | SELinux: `sudo ausearch -m avc -ts recent`, chạy lại `sudo restorecon -R /app/ticketsystem/venv/bin` |
| Máy khác không vào được | Tường lửa: `sudo firewall-cmd --list-all` phải có `http` (hoặc cổng 5000 nếu không dùng nginx) |
| Import file lớn báo lỗi 413 | Tăng `client_max_body_size` trong `/etc/nginx/conf.d/ticketsystem.conf`, `sudo systemctl reload nginx` |
| Giờ trên web lệch | `timedatectl`, đặt `Asia/Ho_Chi_Minh` rồi `sudo systemctl restart ticketsystem` |
| `database is locked` | Kiểm tra không có tiến trình khác mở `tickets.db` (VD đang mở bằng công cụ SQLite), rồi khởi động lại dịch vụ |

## Cấu hình trong `/etc/ticketsystem/ticketsystem.env`

| Biến | Ý nghĩa |
|---|---|
| `DATA_DIR` | Thư mục database |
| `BIND` | Địa chỉ gunicorn lắng nghe (`127.0.0.1:8000` khi có nginx) |
| `ADMIN_PASSWORD` | Mật khẩu admin ở lần chạy đầu |
| `BEHIND_PROXY` | `1` khi chạy sau nginx |
| `COOKIE_SECURE` | `1` khi đã bật HTTPS |

Sửa xong chạy `sudo systemctl restart ticketsystem`.
