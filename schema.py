"""Định nghĩa các loại ticket, bám đúng theo các sheet trong file template Excel.

Mỗi loại ticket ứng với 1 sheet. Thứ tự `fields` = thứ tự cột trong sheet (sau cột STT).
"""

STATUS_OPTIONS = ["Đã xử lý", "Đang xử lý", "Chưa xử lý", "Đang kiểm tra verify trên UAT",
                  "On hold", "Không phải lỗi ht"]
CLOSED_STATUSES = ["Đã xử lý", "Không phải lỗi ht"]
LEVEL_OPTIONS = ["Blocker", "Critical", "Major", "Minor"]
REQ_TYPES = ["Hỗ trợ", "Xử lý sự cố", "Bảo trì nâng cấp"]
# Trạng thái của ticket Production được suy ra từ thời gian (không phải cột trong Excel)
PROD_STATUSES = ["Mới tiếp nhận", "Đang xử lý", "Đã hoàn thành"]

# Bảng SLA (sheet "SLA"), dùng cho hiển thị và tự tính % SLA.
# Đơn vị: phút; *_wd = số ngày làm việc.
SLA = [
    {"level": "Blocker", "label": "Blocker (sự cố khẩn cấp)", "response": "≤ 30 phút", "workaround": "≤ 2 giờ",
     "fix": "≤ 2 ngày LV", "support": "Cán bộ của VIDACO onsite hỗ trợ tại chỗ, hãng remote xử lý ngày tại thời điểm hỗ trợ.",
     "response_min": 30, "workaround_min": 120, "fix_wd": 2,
     "desc": "Lỗi khẩn cấp, gây ảnh hưởng tới gián đoạn hoạt động của người dùng hoặc của chương trình."},
    {"level": "Critical", "label": "Critical (sự cố lớn)", "response": "≤ 30 phút", "workaround": "≤ 8 giờ",
     "fix": "≤ 3 ngày LV", "support": "Cán bộ của VIDACO onsite hỗ trợ tại chỗ, hãng remote xử lý ngày tại thời điểm hỗ trợ.",
     "response_min": 30, "workaround_min": 480, "fix_wd": 3,
     "desc": "Chức năng quan trọng bị lỗi, không có phương án xử lý tạm thời, ảnh hưởng nhiều người dùng hoặc nghiệp vụ thường xuyên phải sử dụng nhưng chưa đến mức sự cố gây block luồng của chương trình."},
    {"level": "Major", "label": "Major (sự cố trung bình)", "response": "≤ 2 giờ", "workaround": "≤ 24 giờ",
     "fix": "≤ 5 ngày LV", "support": "Cán bộ của VIDACO và hãng remote xử lý từ xa",
     "response_min": 120, "workaround_min": 1440, "fix_wd": 5,
     "desc": "Chức năng thông thường bị lỗi, không có phương án xử lý tạm thời, hoặc chỉ ảnh hưởng một vài người dùng."},
    {"level": "Minor", "label": "Minor (sự cố thường)", "response": "≤ 1 ngày", "workaround": "≤ 48 giờ",
     "fix": "≤ 10 ngày LV", "support": "Cán bộ của VIDACO và hãng remote xử lý từ xa",
     "response_min": 1440, "workaround_min": 2880, "fix_wd": 10,
     "desc": "Lỗi nhỏ, UI, hiển thị, không làm ảnh hưởng tới người dùng"},
]

# type: text | textarea | combo (gợi ý, cho nhập tự do) | select | datetime | date | duration | percent
SHEETS = {
    "prod": {
        "label": "Yêu cầu hỗ trợ khách hàng",
        "short": "Yêu cầu hỗ trợ",
        "sheet": "BIDV Production-2026",
        "icon": "server",
        "title_field": "description",
        "date_field": "received_at",
        "level_field": "level",
        "list_columns": ["_customer", "req_type", "_status", "component", "description", "party", "received_at", "finished_at",
                         "total_time", "level", "sla_response", "sla_workaround", "sla_fix"],
        "filters": ["req_type", "_status", "component", "party", "level", "channel"],
        "fields": [
            {"key": "req_type", "label": "Loại yêu cầu", "type": "select", "options": REQ_TYPES, "group": "Thông tin sự cố",
             "header": "Loại yêu cầu", "insert_after": 0, "width": 18},
            {"key": "component", "label": "Cấu phần", "type": "combo", "options": ["TTF", "AVAYA", "UCX"], "group": "Thông tin sự cố"},
            {"key": "server", "label": "Tên server", "type": "combo", "options": [], "group": "Thông tin sự cố"},
            {"key": "description", "label": "Mô tả sự cố", "type": "textarea", "required": True, "group": "Thông tin sự cố", "wide": True},
            {"key": "cause", "label": "Nguyên nhân", "type": "textarea", "group": "Thông tin sự cố", "wide": True},
            {"key": "party", "label": "Bên phát sinh lỗi", "type": "combo", "options": ["TTF", "AVAYA", "UCX", "VIETTEL", "BIDV"], "group": "Thông tin sự cố"},
            {"key": "received_at", "label": "Thời gian tiếp nhận sự cố", "type": "datetime", "group": "Thời gian xử lý"},
            {"key": "started_at", "label": "Thời gian bắt đầu xử lý sự cố", "type": "datetime", "group": "Thời gian xử lý"},
            {"key": "workaround_time", "label": "Thời gian xử lý work around", "type": "duration", "group": "Thời gian xử lý", "hint": "VD: 22 phút, 2 giờ"},
            {"key": "finished_at", "label": "Thời gian hoàn thành xử lý sự cố", "type": "datetime", "group": "Thời gian xử lý"},
            {"key": "total_time", "label": "Tổng thời gian xử lý (phút)", "type": "minutes", "auto": True, "group": "Thời gian xử lý",
             "header": "Tổng thời gian xử lý (phút)\n= Hoàn thành − Tiếp nhận", "hint": "Tự tính = Thời gian hoàn thành − Thời gian tiếp nhận"},
            {"key": "downtime", "label": "Tổng thời gian hệ thống không hoạt động / hoạt động 1 phần (nếu có)", "type": "textarea", "group": "Thời gian xử lý", "wide": True},
            {"key": "level", "label": "Phân loại cấp độ hỗ trợ", "type": "select", "options": LEVEL_OPTIONS, "group": "SLA"},
            {"key": "sla_response", "label": "SLA phản hồi", "type": "percent", "auto": True, "group": "SLA"},
            {"key": "sla_workaround", "label": "SLA workaround", "type": "percent", "auto": True, "group": "SLA"},
            {"key": "sla_fix", "label": "SLA hoàn thành khắc phục", "type": "percent", "auto": True, "group": "SLA"},
            {"key": "reporter", "label": "Cán bộ BIDV gửi thông tin sự cố", "type": "textarea", "group": "Liên hệ & kết quả", "hint": "Mỗi email một dòng"},
            {"key": "channel", "label": "Kênh tiếp nhận và phản hồi", "type": "combo", "options": ["Zalo", "Email", "Zalo + Email", "Điện thoại"], "group": "Liên hệ & kết quả"},
            {"key": "solution", "label": "Phương án đã xử lý / khắc phục sự cố", "type": "textarea", "group": "Liên hệ & kết quả", "wide": True},
            {"key": "result", "label": "Kết quả sau khi xử lý", "type": "textarea", "group": "Liên hệ & kết quả", "wide": True},
        ],
    },
    "vendor": {
        "label": "Lỗi hãng",
        "short": "Lỗi hãng",
        "sheet": "Lỗi hãng ",
        "icon": "box",
        "title_field": "title",
        "date_field": "notified_at",
        "level_field": "severity",
        "status_field": "status",
        "unique_field": "ticket_id",
        "list_columns": ["ticket_id", "severity", "component", "title", "detail", "latest_update", "pic", "notified_at", "status"],
        "filters": ["status", "severity", "component", "scope", "pic"],
        "fields": [
            {"key": "ticket_id", "label": "Ticket ID", "type": "text", "group": "Thông tin lỗi", "hint": "VD: BIDV-T157"},
            {"key": "severity", "label": "Mức độ nghiêm trọng", "type": "select", "options": ["Blocker", "Critical", "Major", "Minor", "Warning"], "group": "Thông tin lỗi"},
            {"key": "scope", "label": "Phạm vi ảnh hưởng", "type": "combo", "options": ["Một số lượng nhỏ Agent", "Toàn hệ thống"], "group": "Thông tin lỗi"},
            {"key": "component", "label": "Cấu phần", "type": "combo", "options": ["Voice", "Email", "Chat", "Social", "OCM Report", "TDM Report", "TDF Report", "Agentdesktop"], "group": "Thông tin lỗi"},
            {"key": "title", "label": "Tiêu đề lỗi", "type": "text", "group": "Thông tin lỗi", "wide": True},
            {"key": "detail", "label": "Mô tả chi tiết về lỗi", "type": "textarea", "required": True, "group": "Thông tin lỗi", "wide": True},
            {"key": "prev_update", "label": "Thông tin xử lý đã cập nhật trước đó", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
            {"key": "latest_update", "label": "Thông tin xử lý đã cập nhật mới nhất", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
            {"key": "pic", "label": "PIC (Nhân sự xử lý)", "type": "combo", "options": [], "group": "Tiến độ xử lý"},
            {"key": "notified_at", "label": "Thời gian BIDV thông báo lỗi", "type": "datetime", "group": "Tiến độ xử lý"},
            {"key": "closed_at", "label": "Thời gian đóng lỗi", "type": "datetime", "group": "Tiến độ xử lý"},
            {"key": "status", "label": "Trạng thái", "type": "select", "options": STATUS_OPTIONS, "group": "Tiến độ xử lý"},
            {"key": "note", "label": "Note", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
        ],
    },
    "ucx": {
        "label": "Lỗi UCX",
        "short": "Lỗi UCX",
        "sheet": "Lỗi UCX",
        "icon": "layers",
        "title_field": "detail",
        "date_field": "notified_at",
        "status_field": "status",
        "list_columns": ["module", "detail", "latest_update", "pic", "notified_at", "closed_at", "status"],
        "filters": ["status", "module", "pic"],
        "fields": [
            {"key": "module", "label": "Phân hệ", "type": "combo", "options": ["Ticketing", "Quản lý tuân thủ"], "group": "Thông tin lỗi"},
            {"key": "detail", "label": "Mô tả chi tiết về lỗi", "type": "textarea", "required": True, "group": "Thông tin lỗi", "wide": True},
            {"key": "prev_update", "label": "Thông tin xử lý đã cập nhật trước đó", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
            {"key": "latest_update", "label": "Thông tin xử lý đã cập nhật mới nhất", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
            {"key": "pic", "label": "PIC (Nhân sự xử lý)", "type": "combo", "options": [], "group": "Tiến độ xử lý"},
            {"key": "notified_at", "label": "Thời gian BIDV thông báo lỗi", "type": "datetime", "group": "Tiến độ xử lý"},
            {"key": "closed_at", "label": "Thời gian đóng lỗi", "type": "datetime", "group": "Tiến độ xử lý"},
            {"key": "status", "label": "Trạng thái", "type": "select", "options": STATUS_OPTIONS, "group": "Tiến độ xử lý"},
            {"key": "note", "label": "Note", "type": "textarea", "group": "Tiến độ xử lý", "wide": True},
        ],
    },
}


def field_keys(kind):
    return [f["key"] for f in SHEETS[kind]["fields"]]
