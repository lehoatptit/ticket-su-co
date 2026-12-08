# SunIvy Ticket Management System

Web nội bộ để lưu thông tin ticket sự cố, tìm kiếm, lọc, và **import / export Excel đúng theo template "Thống kê case sự cố"**.

## Tính năng

### Mới: khách hàng, liên kết dữ liệu, sẵn sàng production
- **3 menu quản lý:** *Yêu cầu hỗ trợ KH* (trước là Sự cố Production), *Lỗi hãng & UCX* (2 tab), *Khách hàng*.
- **Danh mục khách hàng** là dữ liệu gốc: mọi ticket tham chiếu khách hàng bằng khoá ngoại. Đổi tên / mã khách hàng là cập nhật ở mọi danh sách, dashboard, file Excel. Không xoá được khách hàng còn ticket, trừ khi chuyển toàn bộ ticket sang khách hàng khác. Dữ liệu cũ được gán cho BIDV.
- **Liên kết lỗi hãng / UCX với yêu cầu hỗ trợ** (chỉ chọn được yêu cầu của cùng khách hàng). Mở yêu cầu thấy danh sách lỗi liên kết, tạo lỗi liên kết bằng 1 nút. Đổi khách hàng của yêu cầu thì lỗi liên kết đi theo; xoá yêu cầu thì liên kết tự gỡ.
- **Đồng bộ tự động:** mọi màn hình, mọi tab và mọi người dùng tự cập nhật khi dữ liệu hoặc cấu hình thay đổi (kiểm tra mỗi 8 giây và ngay khi quay lại tab). Hai người cùng sửa 1 ticket: người lưu sau được báo và tải bản mới, không ghi đè mất dữ liệu.
- **Tổng quan:** lời chào theo buổi, đồng hồ thời gian thực, lọc theo khách hàng và kỳ.
- **Excel** có thêm cột *Khách hàng*; import nhận khách hàng theo tên / mã, chưa có thì tự thêm vào danh mục.
- **Production:** server waitress (Windows / Linux) hoặc gunicorn (Docker), SQLite WAL + khoá ngoại, chống CSRF, header bảo mật, cookie Secure khi chạy HTTPS, chặn dò mật khẩu, `/healthz` cho giám sát, sao lưu database online (menu *Người dùng* → *Sao lưu dữ liệu*).

### Bản trước
- **Đăng nhập theo tài khoản, phân quyền:** *Quản trị viên* (toàn quyền, cài đặt SLA, cấu hình template, quản lý người dùng) và *Nhân viên* (xem, thêm, sửa, xoá ticket, import thêm mới, xuất Excel). Lần chạy đầu tạo sẵn tài khoản **`admin` / `admin@123`**, hệ thống bắt đổi mật khẩu ở lần đăng nhập đầu. Mỗi ticket ghi người tạo / người sửa.
- **Dashboard monitor** (trang chính sau khi đăng nhập): số ticket theo loại yêu cầu (Hỗ trợ, Xử lý sự cố, Bảo trì nâng cấp), trạng thái xử lý (Mới tiếp nhận, Đang xử lý, Đã hoàn thành), tỷ lệ và số case đạt / không đạt SLA, SLA theo cấp độ và theo tiêu chí, số ticket theo tháng, thời gian xử lý trung bình, các case vi phạm SLA. Chọn kỳ: 30 ngày, quý này, năm nay, tất cả. Tự làm mới mỗi 60 giây. Bấm vào biểu đồ để mở danh sách đã lọc sẵn.
- **Tổng thời gian xử lý (phút) = Thời gian hoàn thành − Thời gian tiếp nhận**, tự tính, hiển thị kèm quy đổi ngày / giờ / phút (VD `1.539 phút · 1 ngày 1 giờ 39 phút`). Excel xuất ra là số phút.
- **Cột "Loại yêu cầu"** (Hỗ trợ / Xử lý sự cố / Bảo trì nâng cấp) trong form, bộ lọc và file Excel (có danh sách chọn). Dữ liệu cũ chưa có loại được gán "Xử lý sự cố".
- **Ngưỡng SLA do admin cài đặt** (menu *Ngưỡng SLA*): đặt phản hồi, workaround, khắc phục theo phút / giờ / ngày, chọn chỉ tính ngày làm việc. Xem trước số case đạt / không đạt trước khi lưu, lưu xong tự tính lại toàn bộ ticket.
- **Cấu hình template** (menu *Quản trị*): thêm cột mới (chữ, đoạn văn, danh sách chọn, ngày giờ, số, số phút…), đổi tên cột / tiêu đề Excel, kéo thả đổi thứ tự, ẩn cột, bật tắt hiện trên danh sách, bộ lọc, bắt buộc nhập. Xem trước dòng tiêu đề Excel. Form nhập liệu, import và export Excel tự theo cấu hình. Ẩn hoặc xoá cột không làm mất dữ liệu đã nhập.

### Tính năng chung

- **3 loại ticket, đúng 3 sheet của template:**
  - *Sự cố Production* (sheet `BIDV Production-2026`): 19 cột, từ Cấu phần đến Kết quả sau khi xử lý.
  - *Lỗi hãng* (sheet `Lỗi hãng`): Ticket ID, mức độ, phạm vi, cấu phần, tiến độ, PIC, trạng thái…
  - *Lỗi UCX* (sheet `Lỗi UCX`).
- **Form nhập liệu** chia theo nhóm, có gợi ý giá trị đã nhập trước đó, chọn ngày giờ từ lịch hoặc bấm "hiện tại".
- **Tự tính cho sự cố Production:** % *SLA phản hồi / workaround / hoàn thành khắc phục* theo bảng SLA (Blocker, Critical, Major, Minor). Bạn vẫn sửa tay được.
- **Danh sách và bộ lọc:**
  - Mỗi bộ lọc (trạng thái, mức độ, cấu phần, PIC…) chọn được nhiều giá trị, có ô tìm giá trị, nút "Chỉ chọn", "Đảo chọn", và số ticket của từng giá trị. Số này tự tính lại theo các bộ lọc khác đang bật.
  - Lọc thời gian: chọn cột ngày giờ cần lọc, bấm mốc nhanh (hôm nay, 7 ngày, tháng này, quý này…) hoặc gõ khoảng tuỳ chọn.
  - Điều kiện đặc biệt: không đạt SLA, chưa có PIC, Blocker / Critical, ngày giờ chưa chuẩn.
  - Tìm kiếm nâng cao (không cần dấu): `pic:thu`, `trangthai:"on hold"`, `-warning` (loại trừ), `"cụm từ"`, `pic:` (dòng chưa có PIC).
  - Chế độ xem có sẵn (Đang mở, Chưa có PIC, Không đạt SLA…) và lưu bộ lọc riêng. Web nhớ bộ lọc lần dùng trước.
  - Sắp xếp theo cột, phân trang, chọn nhiều dòng để xoá hoặc xuất.
- **Ngày giờ chuẩn `dd/mm/yyyy hh:mm:ss`** trên web, trong dữ liệu và trong file Excel xuất ra. Ô nhập hiểu cách gõ tắt như `8/10 14h05`, `hôm nay 9h`, `hqua`, `bây giờ`, `08102026 0840`.
- **Tổng quan:** số ticket đang mở, tỷ lệ đạt SLA, biểu đồ theo trạng thái và cấu phần, nhật ký hoạt động.
- **Import Excel:** nhận cột theo tên tiêu đề, đọc ngày kiểu dd/mm/yyyy, tự bỏ qua dòng trùng. Có thể chọn *thêm vào* hoặc *thay thế toàn bộ*.
- **Export Excel:** dùng lại chính file template (tiêu đề, màu, độ rộng cột, danh sách chọn, sheet SLA), STT tự đánh lại.
  - Nút **Xuất Excel** trong mỗi danh sách xuất đúng các dòng đang lọc, theo thứ tự đang sắp xếp.
  - Nút **Xuất toàn bộ Excel** (thanh bên) xuất cả file gồm mọi sheet.
- **Giao diện:** font Inter tiếng Việt (đóng gói sẵn, chạy offline), chế độ sáng / tối, thu gọn menu, hiệu ứng chuyển trang, số liệu chạy, biểu đồ, thông báo.
- **Kanban** cho *Lỗi hãng* và *Lỗi UCX*: kéo thả thẻ để đổi trạng thái. Khi kéo sang "Đã xử lý", thời gian đóng lỗi được tự điền.
- **Phím tắt:** `Ctrl+K` tìm nhanh mọi ticket hoặc trang, `N` thêm mới, `/` tìm trong danh sách, `Ctrl+S` lưu, `Esc` đóng.
- Dữ liệu lưu trong SQLite (`data/tickets.db`), không cần cài database.

## Cài đặt trên máy chủ Rocky Linux 9

Xem **[docs/HUONG_DAN_CAI_DAT_ROCKY9.md](docs/HUONG_DAN_CAI_DAT_ROCKY9.md)** (thư mục cài đặt `/app/ticketsystem`, systemd, nginx, SELinux, tường lửa, HTTPS, sao lưu tự động). Cài nhanh:

```bash
sudo git clone https://github.com/lehoatptit/ticket-su-co.git /app/ticketsystem   # Username: lehoatptit, Password: token GitHub (bước 2)
sudo bash /app/ticketsystem/deploy/install.sh
sudo DOMAIN=ticket.sunivy.com bash /app/ticketsystem/deploy/ssl-internal-ca.sh   # HTTPS bằng CA nội bộ, rồi cài CA gốc lên máy trạm
```

## Chạy thử trên máy cá nhân

Cần **Python 3.9 trở lên** (https://www.python.org/downloads/).

**Windows:** bấm đúp `run.bat`. Lần đầu script tự cài thư viện, sau đó tự mở http://localhost:5000

**macOS / Linux:**
```bash
./run.sh
```

**Chạy thủ công:**
```bash
pip install -r requirements.txt
python app.py
```

Sau khi mở web, vào **Import Excel** và tải file *Thống kê case sự cố* lên để nạp dữ liệu sẵn có.

### Chạy bằng Docker (cho server dùng chung)
```bash
docker build -t ticket-app .
docker run -d -p 5000:5000 -v ticket-data:/data -e ADMIN_PASSWORD=MatKhauManh@2026 ticket-app
```

## Cấu hình (biến môi trường)

| Biến | Ý nghĩa | Mặc định |
|---|---|---|
| `ADMIN_PASSWORD` | Mật khẩu của tài khoản `admin` tạo ở **lần chạy đầu tiên** | `admin@123` (bắt đổi khi đăng nhập) |
| `PORT` | Cổng web | 5000 |
| `COOKIE_SECURE` | Đặt `1` khi chạy sau HTTPS | 0 |
| `BEHIND_PROXY` | Đặt `1` khi chạy sau nginx / reverse proxy | 0 |
| `THREADS` | Số luồng xử lý của waitress | 8 |
| `DATA_DIR` | Thư mục chứa database | `./data` |

Ví dụ trên Windows: `set ADMIN_PASSWORD=MatKhauManh@2026` rồi chạy `run.bat`. Quên mật khẩu admin: dùng một tài khoản quản trị khác để đặt lại, hoặc xoá bảng `users` trong `data/tickets.db` để hệ thống tạo lại admin mặc định.

## Sao lưu

- Cách nhanh nhất: bấm **Xuất toàn bộ Excel**.
- Hoặc copy file `data/tickets.db`.

## Tuỳ chỉnh

- **Thêm cột, đổi tên, danh sách chọn, thứ tự cột:** dùng menu *Cấu hình template* trên web (không cần sửa code).
- **Ngưỡng SLA:** menu *Ngưỡng SLA*.
- **Đổi mẫu Excel xuất ra:** thay `template/template.xlsx`. Giữ dòng 1 là tiêu đề. Dòng 2 để trống nhưng giữ định dạng, vì định dạng của dòng này được dùng cho mọi dòng dữ liệu.

## Cấu trúc

```
app.py          API + server (Flask), đăng nhập, phân quyền
config.py       Cấu hình cột template + ngưỡng SLA (lưu trong database), tự tính thời gian & SLA
schema.py       Định nghĩa các loại ticket / cột / bảng SLA
excel_io.py     Import / export Excel theo template
template/       File template Excel (đã xoá dữ liệu)
static/         Giao diện (HTML/CSS/JS thuần, không cần build, chạy offline)
data/           Database SQLite (tự tạo)
```
