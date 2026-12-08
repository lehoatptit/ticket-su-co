"""Import / export Excel theo đúng template (template/template.xlsx)."""
import io
import re
import unicodedata
from copy import copy
from datetime import datetime, date, time

import openpyxl
from openpyxl.worksheet.cell_range import CellRange
from openpyxl.utils import get_column_letter
from openpyxl.worksheet.datavalidation import DataValidation

from schema import SHEETS

TEMPLATE_PATH = None  # set by app
TEMPLATE_INFO = {}    # set by app (config.TEMPLATE_INFO)


# ---------------------------------------------------------------- helpers
def norm(s):
    s = "" if s is None else str(s)
    s = unicodedata.normalize("NFC", s).lower()
    s = re.sub(r"\([^)]*\)", " ", s)  # bỏ phần trong ngoặc, VD "(J-H)"
    s = re.sub(r"[^\w]+", " ", s)
    return re.sub(r"\s+", " ", s).strip()


DT_FORMAT = "%d/%m/%Y %H:%M:%S"          # định dạng chuẩn: dd/mm/yyyy hh:mm:ss
EXCEL_DT_FORMAT = "dd/mm/yyyy hh:mm:ss"

_T = r"(?:[\sT,]+(\d{1,2})[:hH.](\d{2})(?:[:.](\d{2}))?)?"
DT_PATTERNS = [
    (r"^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})" + _T + r"\s*$", "dmy"),
    (r"^(\d{1,2})[:hH.](\d{2})(?:[:.](\d{2}))?\s+(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$", "hmdmy"),
    (r"^(\d{4})-(\d{1,2})-(\d{1,2})" + _T + r"\s*$", "ymd"),
]


def parse_dt(text):
    """Đọc chuỗi ngày giờ kiểu Việt Nam (dd/mm/yyyy [hh:mm[:ss]]). Trả về (datetime, has_time) hoặc (None, False)."""
    if not text:
        return None, False
    s = str(text).strip()
    for pat, kind in DT_PATTERNS:
        m = re.match(pat, s)
        if not m:
            continue
        g = [int(x) if x is not None else None for x in m.groups()]
        try:
            if kind == "dmy":
                d, mo, y, hh, mi, ss = g
            elif kind == "hmdmy":
                hh, mi, ss, d, mo, y = g
            else:
                y, mo, d, hh, mi, ss = g
            return datetime(y, mo, d, hh or 0, mi or 0, ss or 0), hh is not None
        except ValueError:
            return None, False
    return None, False


def fmt_dt(dt, with_time=True):
    return dt.strftime(DT_FORMAT)


def normalize_dt_text(text):
    """Chuỗi ngày giờ hợp lệ -> dd/mm/yyyy hh:mm:ss. Nội dung khác (ghi chú, '19/11' thiếu năm…) giữ nguyên."""
    s = unicodedata.normalize("NFC", "" if text is None else str(text)).strip()
    dt, _ = parse_dt(s)
    return fmt_dt(dt) if dt else s


def sort_key_date(text):
    dt, _ = parse_dt(text)
    if dt:
        return dt.strftime("%Y%m%d%H%M")
    m = re.match(r"^(\d{1,2})/(\d{1,2})$", str(text or "").strip())  # "19/11" (không có năm)
    if m:
        return f"{datetime.now().year}{int(m.group(2)):02d}{int(m.group(1)):02d}0000"
    return ""


# ---------------------------------------------------------------- template info
def template_info():
    """Đọc file template gốc: header + độ rộng từng cột của mỗi sheet."""
    wb = openpyxl.load_workbook(TEMPLATE_PATH)
    out = {}
    for kind, cfg in SHEETS.items():
        ws = wb[cfg["sheet"]]
        headers = {c: ws.cell(1, c).value for c in range(1, ws.max_column + 1) if ws.cell(1, c).value}
        widths = {}
        for c in range(1, ws.max_column + 1):
            dim = ws.column_dimensions.get(get_column_letter(c))
            if dim is not None and dim.width:
                widths[c] = round(dim.width, 2)
        out[kind] = {"headers": headers, "widths": widths}
    return out


# ---------------------------------------------------------------- import
def cell_to_text(cell, field):
    v = cell.value
    if v is None:
        return ""
    ftype = field["type"]
    if isinstance(v, (datetime, date)):
        if not isinstance(v, datetime):
            v = datetime.combine(v, time())
        nf = (cell.number_format or "").lower().strip()
        # File gốc nhập theo kiểu dd/mm nhưng Excel lưu theo định dạng mm/dd
        # -> chữ hiển thị trên Excel mới là ý người nhập, nên đảo ngày/tháng.
        if nf.startswith("m") and v.day <= 12:
            v = v.replace(month=v.day, day=v.month)
        return fmt_dt(v)
    if ftype == "percent" and isinstance(v, (int, float)):
        return f"{round(v * 100)}%"
    if isinstance(v, float) and v.is_integer():
        return str(int(v))
    s = unicodedata.normalize("NFC", str(v))
    if ftype in ("datetime", "date"):
        return normalize_dt_text(s)
    return s.strip() if ftype not in ("textarea",) else s.rstrip()


def _match_sheet(wb, kind, fields):
    target = norm(SHEETS[kind]["sheet"])
    for ws in wb.worksheets:
        if norm(ws.title) == target:
            return ws
    want = {norm(f["header"]) for f in fields} | {norm(f["label"]) for f in fields}
    best, score = None, 0
    for ws in wb.worksheets:
        got = {norm(c.value) for c in ws[1] if c.value}
        sc = len(want & got)
        if sc > score:
            best, score = ws, sc
    return best if score >= max(3, len(fields) // 3) else None


def read_workbook(fileobj, fields_by_kind):
    """Đọc file Excel tải lên -> {kind: [dict(field->text), ...]}. Cột nhận theo tên tiêu đề."""
    wb = openpyxl.load_workbook(fileobj, data_only=True)
    result = {}
    for kind, fields in fields_by_kind.items():
        ws = _match_sheet(wb, kind, fields)
        if ws is None:
            continue
        info = TEMPLATE_INFO.get(kind, {"headers": {}})
        by_name = {}
        for f in fields:
            for h in (f.get("header"), f.get("label"), info["headers"].get(f.get("src_col"))):
                if h and norm(h) not in by_name:
                    by_name[norm(h)] = f
        colmap = {}
        for c in ws[1]:
            f = by_name.get(norm(c.value))
            if f and f["key"] not in [x["key"] for x in colmap.values()]:
                colmap[c.column] = f
        if len(colmap) < len(fields) // 3:      # không khớp tiêu đề: đọc theo vị trí cột của template gốc
            colmap = {f["src_col"]: f for f in fields if f.get("src_col")}
        rows = []
        for r in range(2, ws.max_row + 1):
            rec = {}
            for col, f in colmap.items():
                rec[f["key"]] = cell_to_text(ws.cell(r, col), f)
            if any(v for v in rec.values()):
                rows.append(rec)
        result[kind] = rows
    return result


# ---------------------------------------------------------------- export
def _text_to_cell_value(text, field):
    if text in (None, ""):
        return None, None
    t = field["type"]
    if t in ("datetime", "date"):
        dt, _ = parse_dt(text)
        if dt:
            return dt, EXCEL_DT_FORMAT
        return str(text), None
    if t == "percent":
        m = re.fullmatch(r"\s*(\d+(?:[.,]\d+)?)\s*%?\s*", str(text))
        if m:
            return float(m.group(1).replace(",", ".")) / 100, "0%"
        return str(text), None
    if t in ("minutes", "number"):
        m = re.fullmatch(r"\s*-?\d+(?:[.,]\d+)?\s*", str(text))
        if m:
            v = float(str(text).replace(",", "."))
            return (int(v) if v.is_integer() else v), ("#,##0" if t == "minutes" else None)
        return str(text), None
    if re.fullmatch(r"\d+", str(text)) and t not in ("text", "combo", "select") and len(str(text)) < 10:
        return int(text), None
    return str(text), None


def _style_of(cell):
    return (copy(cell.font), copy(cell.fill), copy(cell.border), copy(cell.alignment), cell.number_format, copy(cell.protection))


def _apply(cell, st):
    font, fill, border, align, numfmt, prot = st
    cell.font, cell.fill, cell.border, cell.alignment, cell.protection = copy(font), copy(fill), copy(border), copy(align), copy(prot)
    cell.number_format = numfmt


def build_workbook(data_by_kind, fields_by_kind, only_kinds=None):
    """Dựng file Excel theo cấu hình cột hiện tại (giữ nguyên kiểu dáng của template gốc).

    data_by_kind: {kind: [record]}; fields_by_kind: {kind: [field (không gồm cột ẩn/ảo)]}
    """
    wb = openpyxl.load_workbook(TEMPLATE_PATH)
    for kind, cfg in SHEETS.items():
        ws = wb[cfg["sheet"]]
        if only_kinds and kind not in only_kinds:
            wb.remove(ws)
            continue
        fields = fields_by_kind[kind]
        # 1) lấy kiểu dáng gốc: tiêu đề (A1) + dòng dữ liệu mẫu (dòng 2) của từng cột
        head_style = _style_of(ws.cell(1, 2))
        stt_head, stt_body = _style_of(ws.cell(1, 1)), _style_of(ws.cell(2, 1))
        body_by_col = {c: _style_of(ws.cell(2, c)) for c in range(1, ws.max_column + 1)}
        plain_body = _style_of(ws.cell(2, 4))
        old_widths = {c: ws.column_dimensions[get_column_letter(c)].width for c in range(1, ws.max_column + 1)}
        # 2) xoá nội dung cũ
        ws.delete_rows(1, ws.max_row + 1)
        ws.data_validations.dataValidation = []
        for k in list(ws.column_dimensions.keys()):
            del ws.column_dimensions[k]
        # 3) tiêu đề
        ws.cell(1, 1, "STT")
        _apply(ws.cell(1, 1), stt_head)
        ws.column_dimensions["A"].width = old_widths.get(1) or 6
        for i, f in enumerate(fields, start=2):
            cell = ws.cell(1, i, f.get("header") or f["label"])
            _apply(cell, head_style)
            w = f.get("width") or (old_widths.get(f.get("src_col")) if f.get("src_col") else None) or (40 if f["type"] == "textarea" else 18)
            ws.column_dimensions[get_column_letter(i)].width = w
        # 4) dữ liệu
        rows = data_by_kind.get(kind, [])
        for r, rec in enumerate(rows, start=2):
            c0 = ws.cell(r, 1, r - 1)
            _apply(c0, stt_body)
            for i, f in enumerate(fields, start=2):
                val, nf = _text_to_cell_value(rec.get(f["key"], ""), f)
                cell = ws.cell(r, i)
                _apply(cell, body_by_col.get(f.get("src_col")) if f.get("src_col") else plain_body)
                if nf:
                    cell.number_format = nf
                cell.value = val
        # 5) danh sách chọn (data validation) cho cột kiểu chọn
        last = max(len(rows) + 1, 30) + 50
        for i, f in enumerate(fields, start=2):
            opts = [str(o).replace(",", " ").replace('"', "'") for o in (f.get("options") or [])]
            if f["type"] in ("select", "combo") and opts:
                formula = '"' + ",".join(opts) + '"'
                if len(formula) <= 255:
                    dv = DataValidation(type="list", formula1=formula, allow_blank=True,
                                        showErrorMessage=(f["type"] == "select"))
                    col = get_column_letter(i)
                    dv.add(f"{col}2:{col}{last}")
                    ws.add_data_validation(dv)
        ws.freeze_panes = "B2"
        ws.auto_filter.ref = f"A1:{get_column_letter(len(fields) + 1)}{max(len(rows) + 1, 1)}"
    if not wb.views:
        from openpyxl.workbook.views import BookView
        wb.views.append(BookView())
    active = 0
    if only_kinds:
        names = [SHEETS[k]["sheet"] for k in only_kinds]
        active = next((i for i, ws in enumerate(wb.worksheets) if ws.title in names), 0)
    wb.active = active
    wb.views[0].activeTab = active
    for ws in wb.worksheets:
        ws.sheet_view.tabSelected = (ws == wb.active)
    buf = io.BytesIO()
    wb.save(buf)
    return buf.getvalue()
