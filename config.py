"""Cấu hình chạy được chỉnh trên web: cột template (thêm/sửa/ẩn/sắp xếp) và ngưỡng SLA.

Lưu trong bảng `settings` của SQLite. Giá trị mặc định lấy từ schema.py + file template gốc.
"""
import copy
import json
import re
import unicodedata
from datetime import datetime, timedelta

from schema import SHEETS, SLA, PROD_STATUSES

FIELD_TYPES = {
    "text": "Chữ (1 dòng)", "textarea": "Đoạn văn", "select": "Danh sách chọn", "combo": "Chọn hoặc gõ",
    "datetime": "Ngày giờ", "number": "Số", "minutes": "Số phút", "duration": "Thời lượng", "percent": "Phần trăm",
}
# những thuộc tính admin được sửa cho cột có sẵn
BUILTIN_EDITABLE = ("label", "header", "width", "hidden", "in_list", "filter", "required", "options", "group", "wide")
# Cột "ảo": không nằm trong JSON dữ liệu của ticket.
#  - relation="customer": tham chiếu bảng khách hàng (khoá ngoại tickets.customer_id) – có xuất/nhập Excel theo tên khách hàng
#  - relation="link": lỗi hãng/UCX liên kết tới 1 yêu cầu hỗ trợ (tickets.link_id) – chỉ trên web
#  - _status: suy ra từ thời gian
_CUSTOMER = {"key": "_customer", "label": "Khách hàng", "type": "select", "options": [], "virtual": True, "relation": "customer",
             "required": True, "pos": 0, "width": 22, "hint": "Chọn trong danh mục Khách hàng. Đổi tên khách hàng sẽ cập nhật ở mọi nơi."}
_LINK = {"key": "_link", "label": "Yêu cầu hỗ trợ liên quan", "type": "select", "options": [], "virtual": True, "relation": "link",
         "pos": 1, "hint": "Liên kết lỗi này với yêu cầu hỗ trợ của khách hàng"}
VIRTUAL = {
    "prod": [dict(_CUSTOMER),
             {"key": "_status", "label": "Trạng thái xử lý", "type": "select", "options": PROD_STATUSES, "virtual": True, "pos": 2,
              "hint": "Tự suy ra: chưa bắt đầu → Mới tiếp nhận; đã bắt đầu → Đang xử lý; có thời gian hoàn thành → Đã hoàn thành"}],
    "vendor": [dict(_CUSTOMER), dict(_LINK)],
    "ucx": [dict(_CUSTOMER), dict(_LINK)],
}
TEMPLATE_INFO = {}   # {kind: {"headers": {col: text}, "widths": {col: w}}} – set bởi app khi khởi động


# ---------------------------------------------------------------- settings table
def get_setting(con, key, default=None):
    r = con.execute("SELECT value FROM settings WHERE key=?", (key,)).fetchone()
    return json.loads(r[0]) if r else default


def set_setting(con, key, value):
    con.execute("INSERT INTO settings(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
                (key, json.dumps(value, ensure_ascii=False)))


# ---------------------------------------------------------------- template / fields
def default_fields(kind):
    cfg = SHEETS[kind]
    info = TEMPLATE_INFO.get(kind, {"headers": {}, "widths": {}})
    out, col = [], 2
    for f in cfg["fields"]:
        f = copy.deepcopy(f)
        f["builtin"] = True
        if "insert_after" in f:          # cột mới thêm vào template (không có trong file gốc)
            f["src_col"] = None
        else:
            f["src_col"] = col
            f.setdefault("header", info["headers"].get(col) or f["label"])
            f.setdefault("width", info["widths"].get(col))
            col += 1
        f.pop("insert_after", None)
        f.setdefault("header", f["label"])
        f.setdefault("width", None)
        f["hidden"] = False
        f["in_list"] = f["key"] in cfg["list_columns"]
        f["filter"] = f["key"] in cfg.get("filters", [])
        f.setdefault("required", False)
        f.setdefault("options", [])
        out.append(f)
    first_group = out[0]["group"] if out else ""
    for v in VIRTUAL.get(kind, []):
        v = copy.deepcopy(v)
        pos = v.pop("pos", len(out))
        v = dict(v, builtin=True, src_col=None, header=v["label"], width=v.get("width"), hidden=False, group=first_group,
                 in_list=True, filter=True, required=bool(v.get("required")))
        out.insert(min(pos, len(out)), v)
    return out


def get_fields(con, kind):
    """Danh sách cột (kể cả cột ẩn & cột ảo) theo đúng thứ tự admin đã cấu hình."""
    defaults = default_fields(kind)
    by_key = {f["key"]: f for f in defaults}
    saved = get_setting(con, f"template:{kind}")
    if not saved:
        return defaults
    out, seen = [], set()
    for item in saved:
        k = item.get("key")
        if k in seen:
            continue
        if k in by_key:
            f = copy.deepcopy(by_key[k])
            for a in BUILTIN_EDITABLE:
                if a in item:
                    f[a] = item[a]
            out.append(f)
            seen.add(k)
        elif item.get("custom") and k:
            f = {"key": k, "label": item.get("label") or k, "header": item.get("header") or item.get("label") or k,
                 "type": item.get("type") if item.get("type") in FIELD_TYPES else "text", "options": item.get("options") or [],
                 "group": item.get("group") or "Thông tin bổ sung", "required": bool(item.get("required")),
                 "hidden": bool(item.get("hidden")), "in_list": bool(item.get("in_list")), "filter": bool(item.get("filter")),
                 "width": item.get("width"), "wide": bool(item.get("wide")), "hint": item.get("hint", ""),
                 "custom": True, "builtin": False, "src_col": None}
            out.append(f)
            seen.add(k)
    for i, f in enumerate(defaults):       # cột mặc định mới (sau khi nâng cấp phần mềm) chưa có trong cấu hình
        if f["key"] not in seen:
            out.insert(min(i, len(out)), copy.deepcopy(f))
    return out


def data_fields(fields):
    """Các cột lưu trong JSON dữ liệu ticket (bỏ cột ảo / quan hệ)."""
    return [f for f in fields if not f.get("virtual")]


def excel_fields(fields):
    """Các cột xuất / nhập Excel: cột dữ liệu không ẩn + cột Khách hàng."""
    return [f for f in fields if not f.get("hidden") and (not f.get("virtual") or f.get("relation") == "customer")]


def sanitize_template(kind, items):
    """Kiểm tra dữ liệu admin gửi lên trước khi lưu."""
    defaults = {f["key"]: f for f in default_fields(kind)}
    out, keys = [], set()
    for it in items:
        k = str(it.get("key") or "").strip()
        if not k or k in keys:
            continue
        clean = {"key": k}
        if k in defaults:
            for a in BUILTIN_EDITABLE:
                if a in it:
                    clean[a] = it[a]
        else:
            if not re.fullmatch(r"c_[a-z0-9_]{1,40}", k):
                continue
            clean.update(custom=True, label=str(it.get("label") or "").strip()[:120] or "Cột mới",
                         header=str(it.get("header") or it.get("label") or "").strip()[:200] or "Cột mới",
                         type=it.get("type") if it.get("type") in FIELD_TYPES else "text",
                         group=str(it.get("group") or "Thông tin bổ sung")[:60],
                         hint=str(it.get("hint") or "")[:200])
            for a in ("hidden", "in_list", "filter", "required", "wide"):
                clean[a] = bool(it.get(a))
            clean["options"] = it.get("options") or []
            clean["width"] = it.get("width")
        if "options" in clean:
            clean["options"] = [unicodedata.normalize("NFC", str(o)).strip() for o in clean["options"] if str(o).strip()][:100]
        if clean.get("width") not in (None, ""):
            try:
                clean["width"] = max(6, min(120, float(clean["width"])))
            except (TypeError, ValueError):
                clean["width"] = None
        for a in ("label", "header"):
            if a in clean:
                clean[a] = unicodedata.normalize("NFC", str(clean[a])).strip()[:200]
        out.append(clean)
        keys.add(k)
    return out


# ---------------------------------------------------------------- SLA
def default_sla():
    return [{"level": s["level"], "label": s["label"], "desc": s["desc"], "support": s["support"],
             "response_min": s["response_min"], "workaround_min": s["workaround_min"],
             "fix_min": s["fix_wd"] * 1440, "fix_business": True} for s in SLA]


def fmt_limit(minutes, business=False):
    if minutes is None or minutes == "":
        return "—"
    m = float(minutes)
    if business and m % 1440 == 0:
        return f"≤ {int(m // 1440)} ngày LV"
    if m % 1440 == 0 and m >= 1440:
        return f"≤ {int(m // 1440)} ngày"
    if m % 60 == 0 and m >= 60:
        return f"≤ {int(m // 60)} giờ"
    return f"≤ {int(m)} phút"


def get_sla(con):
    saved = get_setting(con, "sla") or []
    by_level = {s["level"]: s for s in saved}
    out = []
    for d in default_sla():
        s = dict(d, **{k: v for k, v in by_level.get(d["level"], {}).items() if k in d})
        s["response"] = fmt_limit(s["response_min"])
        s["workaround"] = fmt_limit(s["workaround_min"])
        s["fix"] = fmt_limit(s["fix_min"], s["fix_business"])
        out.append(s)
    return out


def sanitize_sla(items):
    out = []
    for d in default_sla():
        it = next((x for x in items if x.get("level") == d["level"]), {})
        s = {"level": d["level"]}
        for k in ("response_min", "workaround_min", "fix_min"):
            try:
                v = float(it.get(k, d[k]))
                s[k] = max(1, min(v, 525600))
            except (TypeError, ValueError):
                s[k] = d[k]
        s["fix_business"] = bool(it.get("fix_business", d["fix_business"]))
        for k in ("support", "desc"):
            if it.get(k):
                s[k] = str(it[k])[:400]
        out.append(s)
    return out


# ---------------------------------------------------------------- tính thời gian & SLA cho sự cố Production
def parse_duration(text):
    """'22 phút', '2 tiếng', '1 giờ 30 phút', '17 ngày', '99' (phút) -> số phút hoặc None"""
    if text is None:
        return None
    t = unicodedata.normalize("NFD", str(text).lower())
    t = "".join(ch for ch in t if unicodedata.category(ch) != "Mn").replace("đ", "d")
    total, hit = 0.0, False
    for num, unit in re.findall(r"(\d+(?:[.,]\d+)?)\s*(ngay|d\b|gio|tieng|h|phut|p\b|m\b|')?", t):
        v = float(num.replace(",", "."))
        if unit.startswith("ngay") or unit == "d":
            total += v * 1440
        elif unit.startswith("gio") or unit.startswith("tieng") or unit == "h":
            total += v * 60
        else:
            total += v
        hit = True
    return round(total) if hit else None


def working_minutes(a, b):
    """Số phút giữa a và b, không tính thứ 7 và chủ nhật."""
    if b <= a:
        return 0
    total, cur = 0.0, a
    while cur < b:
        nxt = datetime(cur.year, cur.month, cur.day) + timedelta(days=1)
        end = min(nxt, b)
        if cur.weekday() < 5:
            total += (end - cur).total_seconds() / 60
        cur = end
    return total


def compute_prod(data, sla_list, parse_dt):
    """Tự tính: Tổng thời gian xử lý (phút) = Hoàn thành − Tiếp nhận, và % SLA. Chỉ ghi đè khi tính được."""
    d = dict(data)
    rec, _ = parse_dt(d.get("received_at"))
    st, _ = parse_dt(d.get("started_at"))
    fin, _ = parse_dt(d.get("finished_at"))
    total = None
    if rec and fin and fin >= rec:
        total = round((fin - rec).total_seconds() / 60)
        d["total_time"] = str(total)
    elif d.get("total_time"):
        p = parse_duration(d["total_time"])   # dữ liệu cũ: "17 ngày", "99 phút"
        if p is not None:
            total = p
            d["total_time"] = str(p)
    s = next((x for x in sla_list if x["level"] == (d.get("level") or "").strip()), None)
    if s:
        if rec and st:
            d["sla_response"] = "100%" if (st - rec).total_seconds() / 60 <= s["response_min"] else "0%"
        wa = parse_duration(d.get("workaround_time"))
        if wa is not None:
            d["sla_workaround"] = "100%" if wa <= s["workaround_min"] else "0%"
        if rec and fin:
            used = working_minutes(rec, fin) if s["fix_business"] else (fin - rec).total_seconds() / 60
            d["sla_fix"] = "100%" if used <= s["fix_min"] else "0%"
        elif total is not None and not d.get("sla_fix"):
            d["sla_fix"] = "100%" if total <= s["fix_min"] else "0%"
    return d
