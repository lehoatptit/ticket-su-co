"""Web lưu trữ ticket / case sự cố - import & export Excel theo template.

Chạy:  python app.py   ->  mở http://localhost:5000
Tài khoản admin mặc định: admin / admin@123 (đổi ngay sau khi đăng nhập, hoặc đặt biến ADMIN_PASSWORD trước lần chạy đầu)
"""
import hashlib
import io
import json
import os
import re
import secrets
import sqlite3
import unicodedata
from datetime import datetime, timedelta
from functools import wraps

from flask import Flask, g, jsonify, request, send_file, send_from_directory, session, redirect, Response
from werkzeug.exceptions import HTTPException
from werkzeug.security import generate_password_hash, check_password_hash

import config
import excel_io
from schema import SHEETS, STATUS_OPTIONS, CLOSED_STATUSES, REQ_TYPES, PROD_STATUSES

BASE = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.environ.get("DATA_DIR", os.path.join(BASE, "data"))
DB_PATH = os.path.join(DATA_DIR, "tickets.db")
excel_io.TEMPLATE_PATH = os.environ.get("TEMPLATE_PATH", os.path.join(BASE, "template", "template.xlsx"))

os.makedirs(DATA_DIR, exist_ok=True)
app = Flask(__name__, static_folder="static", static_url_path="/static")
app.config["MAX_CONTENT_LENGTH"] = 30 * 1024 * 1024
app.config["SESSION_COOKIE_HTTPONLY"] = True
app.config["SESSION_COOKIE_SAMESITE"] = "Lax"
app.config["PERMANENT_SESSION_LIFETIME"] = timedelta(days=7)
app.config["SESSION_COOKIE_SECURE"] = os.environ.get("COOKIE_SECURE", "0") == "1"   # bật khi chạy sau HTTPS
app.config["SESSION_COOKIE_NAME"] = "tk_session"
if os.environ.get("BEHIND_PROXY", "0") == "1":                                         # chạy sau nginx / reverse proxy
    from werkzeug.middleware.proxy_fix import ProxyFix
    app.wsgi_app = ProxyFix(app.wsgi_app, x_for=1, x_proto=1, x_host=1)
app.json.sort_keys = False


def _secret_key():
    p = os.path.join(DATA_DIR, ".secret")
    if not os.path.exists(p):
        with open(p, "w") as f:
            f.write(secrets.token_hex(32))
    return open(p).read().strip()


app.secret_key = _secret_key()
config.TEMPLATE_INFO.update(excel_io.template_info())
excel_io.TEMPLATE_INFO = config.TEMPLATE_INFO


# ---------------------------------------------------------------- DB
def connect():
    con = sqlite3.connect(DB_PATH, timeout=15)
    con.row_factory = sqlite3.Row
    con.execute("PRAGMA foreign_keys = ON")      # bắt buộc toàn vẹn khoá ngoại (khách hàng, liên kết)
    con.execute("PRAGMA busy_timeout = 15000")
    return con


def db():
    if "db" not in g:
        g.db = connect()
    return g.db


@app.teardown_appcontext
def close_db(_):
    d = g.pop("db", None)
    if d:
        d.close()


def now():
    return datetime.now().strftime(excel_io.DT_FORMAT)


def nfc(v):
    return unicodedata.normalize("NFC", "" if v is None else str(v))


def fields_of(con, kind):
    """Cột lưu dữ liệu (theo cấu hình, gồm cả cột ẩn, bỏ cột ảo)."""
    return config.data_fields(config.get_fields(con, kind))


def clean(con, kind, payload, fields=None, sla=None):
    """Giữ đúng các trường theo cấu hình; chuẩn hoá Unicode (NFC), ngày giờ; tự tính thời gian xử lý & SLA."""
    fields = fields or fields_of(con, kind)
    out = {}
    for f in fields:
        v = nfc(payload.get(f["key"])).strip() if f["type"] not in ("textarea",) else nfc(payload.get(f["key"])).rstrip()
        if f["type"] in ("datetime", "date"):
            v = excel_io.normalize_dt_text(v)
        out[f["key"]] = v
    if kind == "prod":
        if "req_type" in out and not out["req_type"]:
            out["req_type"] = "Xử lý sự cố"
        out = config.compute_prod(out, sla if sla is not None else config.get_sla(con), excel_io.parse_dt)
    return out


def signature(kind, data, fields=None, customer_id=None):
    """Dấu vân tay để phát hiện trùng khi import: khách hàng + các cột đang xuất ra Excel (không ẩn)."""
    keys = [f["key"] for f in fields if not f.get("hidden") and not f.get("virtual")] if fields else list(data)
    items = sorted((k, str(data.get(k, "")).strip()) for k in keys if str(data.get(k, "")).strip())
    s = json.dumps([kind, customer_id] + items, ensure_ascii=False)
    return hashlib.sha1(s.encode()).hexdigest()


def row_to_dict(r):
    keys = r.keys()
    return {"id": r["id"], "kind": r["kind"], "data": json.loads(r["data"]), "created_at": r["created_at"],
            "updated_at": r["updated_at"], "created_by": r["created_by"] if "created_by" in keys else "",
            "updated_by": r["updated_by"] if "updated_by" in keys else "",
            "customer_id": r["customer_id"] if "customer_id" in keys else None,
            "link_id": r["link_id"] if "link_id" in keys else None,
            "version": r["version"] if "version" in keys else 1}


def me():
    return getattr(g, "user", None)


def who():
    u = me()
    return (u["full_name"] or u["username"]) if u else ""


def log(action, kind=None, ticket_id=None, detail=""):
    db().execute("INSERT INTO activity(at, action, kind, ticket_id, detail, user) VALUES (?,?,?,?,?,?)",
                 (now(), action, kind, ticket_id, detail[:300], who()))


def next_order(kind):
    r = db().execute("SELECT COALESCE(MAX(sort_order),0)+1 FROM tickets WHERE kind=?", (kind,)).fetchone()
    return r[0]


def _add_column(con, table, col, decl):
    cols = [r[1] for r in con.execute(f"PRAGMA table_info({table})")]
    if col not in cols:
        con.execute(f"ALTER TABLE {table} ADD COLUMN {col} {decl}")


def recompute_all(con, kinds=None):
    """Chuẩn hoá + tính lại toàn bộ (dùng khi khởi động, đổi SLA, đổi cấu hình cột)."""
    sla = config.get_sla(con)
    changed = 0
    for kind in (kinds or SHEETS):
        fields = fields_of(con, kind)
        for r in con.execute("SELECT id, data, signature, customer_id FROM tickets WHERE kind=?", (kind,)).fetchall():
            d = json.loads(r["data"])
            fixed = clean(con, kind, d, fields, sla)
            # giữ lại dữ liệu của cột đã xoá khỏi cấu hình (không mất dữ liệu nếu admin thêm lại)
            for k, v in d.items():
                if k not in fixed and v:
                    fixed[k] = v
            sig = signature(kind, fixed, fields, r["customer_id"])
            if fixed != d or sig != r["signature"]:
                con.execute("UPDATE tickets SET data=?, signature=? WHERE id=?",
                            (json.dumps(fixed, ensure_ascii=False), sig, r["id"]))
                changed += 1
    return changed


DATA_TRIGGERS = """
CREATE TRIGGER IF NOT EXISTS trg_t_ins AFTER INSERT ON tickets BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_t_upd AFTER UPDATE ON tickets BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_t_del AFTER DELETE ON tickets BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_c_ins AFTER INSERT ON customers BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_c_upd AFTER UPDATE ON customers BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_c_del AFTER DELETE ON customers BEGIN UPDATE rev SET data = data + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_s_ins AFTER INSERT ON settings BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_s_upd AFTER UPDATE ON settings BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_s_del AFTER DELETE ON settings BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_u_ins AFTER INSERT ON users BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_u_upd AFTER UPDATE OF full_name, role, active ON users BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
CREATE TRIGGER IF NOT EXISTS trg_u_del AFTER DELETE ON users BEGIN UPDATE rev SET cfg = cfg + 1 WHERE id = 1; END;
"""
DEFAULT_CUSTOMER = {"code": "BIDV", "name": "Ngân hàng TMCP Đầu tư và Phát triển Việt Nam", "short_name": "BIDV"}


def init_db():
    con = connect()
    con.execute("PRAGMA journal_mode = WAL")     # nhiều người đọc/ghi đồng thời ổn định hơn
    con.executescript("""
    CREATE TABLE IF NOT EXISTS tickets (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        kind TEXT NOT NULL,
        data TEXT NOT NULL,
        signature TEXT,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS ix_tickets_kind ON tickets(kind, sort_order);
    CREATE TABLE IF NOT EXISTS activity (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        at TEXT NOT NULL, action TEXT NOT NULL, kind TEXT, ticket_id INTEGER, detail TEXT
    );
    CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT NOT NULL UNIQUE COLLATE NOCASE,
        password_hash TEXT NOT NULL,
        full_name TEXT NOT NULL DEFAULT '',
        role TEXT NOT NULL DEFAULT 'user',
        active INTEGER NOT NULL DEFAULT 1,
        must_change INTEGER NOT NULL DEFAULT 0,
        created_at TEXT NOT NULL,
        last_login TEXT
    );
    CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        code TEXT NOT NULL UNIQUE COLLATE NOCASE,
        name TEXT NOT NULL UNIQUE COLLATE NOCASE,
        short_name TEXT NOT NULL DEFAULT '',
        contact_name TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        contract_no TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        active INTEGER NOT NULL DEFAULT 1,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        created_by TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS rev (id INTEGER PRIMARY KEY CHECK (id = 1), data INTEGER NOT NULL DEFAULT 0, cfg INTEGER NOT NULL DEFAULT 0);
    INSERT OR IGNORE INTO rev(id, data, cfg) VALUES (1, 0, 0);
    """)
    _add_column(con, "tickets", "customer_id", "INTEGER REFERENCES customers(id) ON DELETE RESTRICT")
    _add_column(con, "tickets", "link_id", "INTEGER REFERENCES tickets(id) ON DELETE SET NULL")
    _add_column(con, "tickets", "version", "INTEGER NOT NULL DEFAULT 1")
    con.executescript("""
    CREATE INDEX IF NOT EXISTS ix_tickets_customer ON tickets(customer_id);
    CREATE INDEX IF NOT EXISTS ix_tickets_link ON tickets(link_id);
    CREATE INDEX IF NOT EXISTS ix_activity_at ON activity(id DESC);
    """ + DATA_TRIGGERS)
    # dữ liệu cũ chưa có khách hàng -> gán khách hàng mặc định (BIDV, đúng theo template)
    if not con.execute("SELECT 1 FROM customers LIMIT 1").fetchone():
        con.execute("INSERT INTO customers(code,name,short_name,created_at,updated_at,created_by) VALUES (?,?,?,?,?,?)",
                    (DEFAULT_CUSTOMER["code"], DEFAULT_CUSTOMER["name"], DEFAULT_CUSTOMER["short_name"], now(), now(), "Hệ thống"))
    first = con.execute("SELECT id FROM customers ORDER BY id LIMIT 1").fetchone()[0]
    con.execute("UPDATE tickets SET customer_id=? WHERE customer_id IS NULL OR customer_id NOT IN (SELECT id FROM customers)", (first,))
    con.execute("UPDATE tickets SET link_id=NULL WHERE link_id IS NOT NULL AND link_id NOT IN (SELECT id FROM tickets WHERE kind='prod')")
    _add_column(con, "tickets", "created_by", "TEXT DEFAULT ''")
    _add_column(con, "tickets", "updated_by", "TEXT DEFAULT ''")
    _add_column(con, "activity", "user", "TEXT DEFAULT ''")
    if not con.execute("SELECT 1 FROM users LIMIT 1").fetchone():
        pw = os.environ.get("ADMIN_PASSWORD") or "admin@123"
        con.execute("INSERT OR IGNORE INTO users(username,password_hash,full_name,role,must_change,created_at) VALUES (?,?,?,?,?,?)",
                    ("admin", generate_password_hash(pw), "Quản trị viên", "admin",
                     0 if os.environ.get("ADMIN_PASSWORD") else 1, now()))
    recompute_all(con)
    for table, cols in (("tickets", ("created_at", "updated_at")), ("activity", ("at",))):
        for row in con.execute(f"SELECT id, {', '.join(cols)} FROM {table}").fetchall():
            new = [excel_io.normalize_dt_text(v) for v in tuple(row)[1:]]
            if list(tuple(row)[1:]) != new:
                con.execute(f"UPDATE {table} SET {', '.join(c + '=?' for c in cols)} WHERE id=?", (*new, row[0]))
    con.commit()
    con.close()


# ---------------------------------------------------------------- bảo mật chung
@app.before_request
def _csrf_guard():
    """Chống CSRF: mọi request thay đổi dữ liệu phải gửi kèm header X-Requested-With (trình duyệt khác site không tự gắn được)."""
    if request.method in ("POST", "PUT", "PATCH", "DELETE") and request.headers.get("X-Requested-With") != "fetch":
        return jsonify(error="Yêu cầu không hợp lệ (thiếu header bảo mật)"), 400


@app.after_request
def _security_headers(resp):
    h = resp.headers
    h.setdefault("X-Content-Type-Options", "nosniff")
    h.setdefault("X-Frame-Options", "DENY")
    h.setdefault("Referrer-Policy", "same-origin")
    h.setdefault("Permissions-Policy", "camera=(), microphone=(), geolocation=()")
    h.setdefault("Content-Security-Policy", "default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; "
                                            "script-src 'self' 'unsafe-inline'; font-src 'self'; frame-ancestors 'none'")
    if request.path.startswith("/api/"):
        h.setdefault("Cache-Control", "no-store")
    elif request.path.startswith("/static/"):
        h["Cache-Control"] = "public, max-age=31536000, immutable" if request.args.get("v") else "no-cache"
    return resp


@app.errorhandler(Exception)
def _errors(e):
    if isinstance(e, HTTPException):
        if request.path.startswith("/api/"):
            return jsonify(error=e.description), e.code
        return e
    app.logger.exception("Lỗi không mong muốn")
    if request.path.startswith("/api/"):
        return jsonify(error="Lỗi hệ thống, vui lòng thử lại hoặc liên hệ quản trị viên"), 500
    return Response("Lỗi hệ thống", 500)


@app.get("/healthz")
def healthz():
    try:
        connect().execute("SELECT 1").fetchone()
        return jsonify(status="ok", time=now())
    except Exception as e:  # noqa
        return jsonify(status="error", error=str(e)), 503


# ---------------------------------------------------------------- auth
def _load_user():
    uid = session.get("uid")
    if not uid:
        return None
    u = db().execute("SELECT * FROM users WHERE id=? AND active=1", (uid,)).fetchone()
    return dict(u) if u else None


def login_required(fn):
    @wraps(fn)
    def wrapper(*a, **kw):
        g.user = _load_user()
        if not g.user:
            if request.path.startswith("/api/"):
                return jsonify(error="Phiên đăng nhập đã hết, vui lòng đăng nhập lại"), 401
            return redirect("/login")
        return fn(*a, **kw)
    return wrapper


def admin_required(fn):
    @wraps(fn)
    @login_required
    def wrapper(*a, **kw):
        if g.user["role"] != "admin":
            return jsonify(error="Chỉ quản trị viên (admin) được thực hiện thao tác này"), 403
        return fn(*a, **kw)
    return wrapper


def public_user(u):
    return {k: u[k] for k in ("id", "username", "full_name", "role", "active", "must_change", "created_at", "last_login")}


_fails = {}


@app.route("/login", methods=["GET", "POST"])
def login():
    if request.method == "GET":
        if session.get("uid"):
            return redirect("/")
        return _html("login.html")
    body = request.get_json(silent=True) or request.form
    username = (body.get("username") or "").strip()
    ip = request.remote_addr or ""
    key = f"{ip}|{username.lower()}"
    n, until = _fails.get(key, (0, None))
    if until and datetime.now() < until:
        return jsonify(error="Đăng nhập sai quá nhiều lần, vui lòng thử lại sau 5 phút"), 429
    u = db().execute("SELECT * FROM users WHERE username=?", (username,)).fetchone()
    if not u or not check_password_hash(u["password_hash"], body.get("password") or ""):
        n += 1
        _fails[key] = (n, datetime.now() + timedelta(minutes=5) if n >= 5 else None)
        return jsonify(error="Tên đăng nhập hoặc mật khẩu không đúng"), 401
    if not u["active"]:
        return jsonify(error="Tài khoản đã bị khoá, liên hệ quản trị viên"), 403
    _fails.pop(key, None)
    session.clear()
    session.permanent = bool(body.get("remember"))
    session["uid"] = u["id"]
    db().execute("UPDATE users SET last_login=? WHERE id=?", (now(), u["id"]))
    db().commit()
    return jsonify(ok=True)


@app.route("/logout")
def logout():
    session.clear()
    return redirect("/login")


@app.get("/api/me")
@login_required
def api_me():
    return jsonify(public_user(g.user))


@app.post("/api/me/password")
@login_required
def api_me_password():
    b = request.get_json(force=True) or {}
    if not check_password_hash(g.user["password_hash"], b.get("old") or ""):
        return jsonify(error="Mật khẩu hiện tại không đúng"), 400
    new = b.get("new") or ""
    if len(new) < 6:
        return jsonify(error="Mật khẩu mới phải có ít nhất 6 ký tự"), 400
    db().execute("UPDATE users SET password_hash=?, must_change=0 WHERE id=?", (generate_password_hash(new), g.user["id"]))
    db().commit()
    return jsonify(ok=True)


@app.get("/api/users")
@admin_required
def api_users():
    rows = db().execute("SELECT * FROM users ORDER BY role, username").fetchall()
    return jsonify([public_user(dict(r)) for r in rows])


def _admins_left(exclude_id):
    return db().execute("SELECT COUNT(*) FROM users WHERE role='admin' AND active=1 AND id<>?", (exclude_id,)).fetchone()[0]


@app.post("/api/users")
@admin_required
def api_user_create():
    b = request.get_json(force=True) or {}
    username = (b.get("username") or "").strip()
    if not re.fullmatch(r"[A-Za-z0-9._@-]{3,40}", username):
        return jsonify(error="Tên đăng nhập 3–40 ký tự, chỉ gồm chữ không dấu, số và . _ @ -"), 400
    if len(b.get("password") or "") < 6:
        return jsonify(error="Mật khẩu phải có ít nhất 6 ký tự"), 400
    if db().execute("SELECT 1 FROM users WHERE username=?", (username,)).fetchone():
        return jsonify(error="Tên đăng nhập đã tồn tại"), 400
    role = "admin" if b.get("role") == "admin" else "user"
    db().execute("INSERT INTO users(username,password_hash,full_name,role,must_change,created_at) VALUES (?,?,?,?,1,?)",
                 (username, generate_password_hash(b["password"]), nfc(b.get("full_name")).strip()[:80], role, now()))
    log("Tạo người dùng", None, None, f"{username} ({role})")
    db().commit()
    return jsonify(ok=True), 201


@app.put("/api/users/<int:uid>")
@admin_required
def api_user_update(uid):
    u = db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not u:
        return jsonify(error="Không tìm thấy người dùng"), 404
    b = request.get_json(force=True) or {}
    role = b.get("role", u["role"])
    role = "admin" if role == "admin" else "user"
    active = 1 if b.get("active", u["active"]) else 0
    if u["role"] == "admin" and (role != "admin" or not active) and _admins_left(uid) == 0:
        return jsonify(error="Phải còn ít nhất 1 quản trị viên đang hoạt động"), 400
    db().execute("UPDATE users SET full_name=?, role=?, active=? WHERE id=?",
                 (nfc(b.get("full_name", u["full_name"])).strip()[:80], role, active, uid))
    if b.get("password"):
        if len(b["password"]) < 6:
            return jsonify(error="Mật khẩu phải có ít nhất 6 ký tự"), 400
        db().execute("UPDATE users SET password_hash=?, must_change=1 WHERE id=?", (generate_password_hash(b["password"]), uid))
    log("Cập nhật người dùng", None, None, u["username"])
    db().commit()
    return jsonify(ok=True)


@app.delete("/api/users/<int:uid>")
@admin_required
def api_user_delete(uid):
    u = db().execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
    if not u:
        return jsonify(error="Không tìm thấy người dùng"), 404
    if uid == g.user["id"]:
        return jsonify(error="Không thể xoá chính mình"), 400
    if u["role"] == "admin" and _admins_left(uid) == 0:
        return jsonify(error="Phải còn ít nhất 1 quản trị viên"), 400
    db().execute("DELETE FROM users WHERE id=?", (uid,))
    log("Xoá người dùng", None, None, u["username"])
    db().commit()
    return jsonify(ok=True)


# ---------------------------------------------------------------- pages
def _asset_version():
    h = hashlib.sha1()
    for n in ("app.js", "app.css"):
        h.update(str(os.path.getmtime(os.path.join(BASE, "static", n))).encode())
    return h.hexdigest()[:10]


def _html(name):
    """Trả trang HTML, gắn ?v=... vào js/css để trình duyệt luôn lấy bản mới sau khi nâng cấp."""
    with open(os.path.join(BASE, "static", name), encoding="utf-8") as f:
        html = f.read()
    v = _asset_version()
    html = html.replace("/static/app.js", f"/static/app.js?v={v}").replace("/static/app.css", f"/static/app.css?v={v}")
    resp = Response(html, mimetype="text/html")
    resp.headers["Cache-Control"] = "no-cache"
    return resp


@app.route("/")
@login_required
def index():
    return _html("index.html")


# ---------------------------------------------------------------- schema & settings
def schema_for(con):
    sheets = {}
    for kind, cfg in SHEETS.items():
        all_fields = config.get_fields(con, kind)
        visible = [f for f in all_fields if not f.get("hidden")]
        s = {k: v for k, v in cfg.items() if k not in ("fields", "list_columns", "filters")}
        s["fields"] = visible
        s["list_columns"] = [f["key"] for f in visible if f.get("in_list")]
        s["filters"] = [f["key"] for f in visible if f.get("filter")]
        sheets[kind] = s
    return sheets


@app.get("/api/schema")
@login_required
def api_schema():
    return jsonify(sheets=schema_for(db()), sla=config.get_sla(db()), statuses=STATUS_OPTIONS, closed=CLOSED_STATUSES,
                   req_types=REQ_TYPES, prod_statuses=PROD_STATUSES, field_types=config.FIELD_TYPES,
                   user=public_user(g.user))


@app.get("/api/settings/sla")
@login_required
def api_sla_get():
    return jsonify(sla=config.get_sla(db()), defaults=config.default_sla())


@app.put("/api/settings/sla")
@admin_required
def api_sla_put():
    items = (request.get_json(force=True) or {}).get("sla") or []
    config.set_setting(db(), "sla", config.sanitize_sla(items))
    n = recompute_all(db(), ["prod"])
    log("Cập nhật ngưỡng SLA", None, None, f"tính lại {n} ticket")
    db().commit()
    return jsonify(sla=config.get_sla(db()), recomputed=n)


@app.post("/api/settings/sla/reset")
@admin_required
def api_sla_reset():
    db().execute("DELETE FROM settings WHERE key='sla'")
    n = recompute_all(db(), ["prod"])
    log("Khôi phục SLA mặc định", None, None, f"tính lại {n} ticket")
    db().commit()
    return jsonify(sla=config.get_sla(db()), recomputed=n)


@app.get("/api/settings/template/<kind>")
@login_required
def api_tpl_get(kind):
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 404
    used = {}
    for (data,) in db().execute("SELECT data FROM tickets WHERE kind=?", (kind,)):
        for k, v in json.loads(data).items():
            if str(v).strip():
                used[k] = used.get(k, 0) + 1
    return jsonify(fields=config.get_fields(db(), kind), defaults=config.default_fields(kind), used=used,
                   field_types=config.FIELD_TYPES, sheet=SHEETS[kind]["sheet"])


@app.put("/api/settings/template/<kind>")
@admin_required
def api_tpl_put(kind):
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 404
    items = (request.get_json(force=True) or {}).get("fields") or []
    clean_items = config.sanitize_template(kind, items)
    keys = {i["key"] for i in clean_items}
    title = SHEETS[kind]["title_field"]
    if title not in keys:
        return jsonify(error="Không được xoá cột tiêu đề chính"), 400
    config.set_setting(db(), f"template:{kind}", clean_items)
    recompute_all(db(), [kind])
    log("Cập nhật template", kind, None, f"{len(clean_items)} cột")
    db().commit()
    return jsonify(fields=config.get_fields(db(), kind))


@app.post("/api/settings/template/<kind>/reset")
@admin_required
def api_tpl_reset(kind):
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 404
    db().execute("DELETE FROM settings WHERE key=?", (f"template:{kind}",))
    recompute_all(db(), [kind])
    log("Khôi phục template mặc định", kind, None, "")
    db().commit()
    return jsonify(fields=config.get_fields(db(), kind))


# ---------------------------------------------------------------- đồng bộ
@app.get("/api/rev")
@login_required
def api_rev():
    r = db().execute("SELECT data, cfg FROM rev WHERE id=1").fetchone()
    return jsonify(data=r["data"], cfg=r["cfg"])


# ---------------------------------------------------------------- khách hàng
CUST_FIELDS = ("code", "name", "short_name", "contact_name", "phone", "email", "address", "contract_no", "note")


def _cust_dict(r):
    return {k: r[k] for k in ("id",) + CUST_FIELDS + ("active", "created_at", "updated_at", "created_by")}


@app.get("/api/customers")
@login_required
def api_customers():
    rows = db().execute("SELECT * FROM customers ORDER BY active DESC, name COLLATE NOCASE").fetchall()
    counts = {}
    for r in db().execute("SELECT customer_id, kind, COUNT(*) n FROM tickets GROUP BY customer_id, kind"):
        counts.setdefault(r["customer_id"], {})[r["kind"]] = r["n"]
    return jsonify([dict(_cust_dict(r), counts=counts.get(r["id"], {})) for r in rows])


def _cust_payload(b, old=None):
    out = {}
    for k in CUST_FIELDS:
        v = nfc(b.get(k, old[k] if old else "")).strip()
        out[k] = v[:500] if k in ("note", "address") else v[:200]
    out["code"] = re.sub(r"\s+", "", out["code"]).upper()[:30]
    if not out["name"]:
        raise ValueError("Vui lòng nhập tên khách hàng")
    if not out["code"]:
        raise ValueError("Vui lòng nhập mã khách hàng")
    if out["email"] and not re.fullmatch(r"[^@\s]+@[^@\s]+\.[^@\s]+", out["email"]):
        raise ValueError("Email không hợp lệ")
    return out


def _cust_conflict(p, exclude=None):
    r = db().execute("SELECT code, name FROM customers WHERE (code=? OR name=?) AND id IS NOT ?", (p["code"], p["name"], exclude)).fetchone()
    if r:
        return "Mã khách hàng đã tồn tại" if r["code"].lower() == p["code"].lower() else "Tên khách hàng đã tồn tại"
    return None


@app.post("/api/customers")
@login_required
def api_customer_create():
    try:
        p = _cust_payload(request.get_json(force=True) or {})
    except ValueError as e:
        return jsonify(error=str(e)), 400
    err = _cust_conflict(p)
    if err:
        return jsonify(error=err), 409
    t = now()
    cur = db().execute(f"INSERT INTO customers({','.join(CUST_FIELDS)},created_at,updated_at,created_by) VALUES ({','.join('?' * len(CUST_FIELDS))},?,?,?)",
                       (*[p[k] for k in CUST_FIELDS], t, t, who()))
    log("Thêm khách hàng", None, None, p["name"])
    db().commit()
    return jsonify(_cust_dict(db().execute("SELECT * FROM customers WHERE id=?", (cur.lastrowid,)).fetchone())), 201


@app.put("/api/customers/<int:cid>")
@login_required
def api_customer_update(cid):
    old = db().execute("SELECT * FROM customers WHERE id=?", (cid,)).fetchone()
    if not old:
        return jsonify(error="Không tìm thấy khách hàng"), 404
    b = request.get_json(force=True) or {}
    try:
        p = _cust_payload(b, old)
    except ValueError as e:
        return jsonify(error=str(e)), 400
    err = _cust_conflict(p, cid)
    if err:
        return jsonify(error=err), 409
    active = 1 if b.get("active", old["active"]) else 0
    db().execute(f"UPDATE customers SET {','.join(k + '=?' for k in CUST_FIELDS)}, active=?, updated_at=? WHERE id=?",
                 (*[p[k] for k in CUST_FIELDS], active, now(), cid))
    log("Cập nhật khách hàng", None, None, p["name"] + (f" (đổi tên từ {old['name']})" if old["name"] != p["name"] else ""))
    db().commit()
    return jsonify(_cust_dict(db().execute("SELECT * FROM customers WHERE id=?", (cid,)).fetchone()))


@app.delete("/api/customers/<int:cid>")
@admin_required
def api_customer_delete(cid):
    """Xoá khách hàng. Nếu còn ticket: bắt buộc chuyển sang khách hàng khác (move_to) – không bao giờ để ticket mồ côi."""
    old = db().execute("SELECT * FROM customers WHERE id=?", (cid,)).fetchone()
    if not old:
        return jsonify(error="Không tìm thấy khách hàng"), 404
    n = db().execute("SELECT COUNT(*) FROM tickets WHERE customer_id=?", (cid,)).fetchone()[0]
    move_to = (request.get_json(silent=True) or {}).get("move_to")
    if n:
        if not move_to or int(move_to) == cid or not db().execute("SELECT 1 FROM customers WHERE id=?", (int(move_to),)).fetchone():
            return jsonify(error=f"Khách hàng đang có {n} ticket. Chọn khách hàng để chuyển ticket sang trước khi xoá.", tickets=n), 409
        db().execute("UPDATE tickets SET customer_id=?, version=version+1, updated_at=?, updated_by=? WHERE customer_id=?",
                     (int(move_to), now(), who(), cid))
    db().execute("DELETE FROM customers WHERE id=?", (cid,))
    log("Xoá khách hàng", None, None, f"{old['name']}" + (f" · chuyển {n} ticket" if n else ""))
    db().commit()
    return jsonify(ok=True, moved=n)


def _customer_id_or_error(v):
    try:
        cid = int(v)
    except (TypeError, ValueError):
        return None, "Vui lòng chọn khách hàng"
    if not db().execute("SELECT 1 FROM customers WHERE id=?", (cid,)).fetchone():
        return None, "Khách hàng không tồn tại (có thể vừa bị xoá), vui lòng chọn lại"
    return cid, None


def _link_id_or_error(kind, v, cid):
    if kind == "prod" or v in (None, "", 0, "0"):
        return None, None
    try:
        lid = int(v)
    except (TypeError, ValueError):
        return None, "Liên kết không hợp lệ"
    r = db().execute("SELECT customer_id FROM tickets WHERE id=? AND kind='prod'", (lid,)).fetchone()
    if not r:
        return None, "Yêu cầu hỗ trợ được liên kết không còn tồn tại"
    if r["customer_id"] != cid:
        return None, "Yêu cầu hỗ trợ được liên kết thuộc khách hàng khác"
    return lid, None


# ---------------------------------------------------------------- tickets
@app.get("/api/tickets/<kind>")
@login_required
def api_list(kind):
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 404
    rows = db().execute("SELECT * FROM tickets WHERE kind=? ORDER BY sort_order, id", (kind,)).fetchall()
    return jsonify([row_to_dict(r) for r in rows])


def _keep_extra(old, new):
    """Không làm mất dữ liệu của cột đang bị ẩn/ xoá khi người dùng lưu form."""
    for k, v in old.items():
        if k not in new and v:
            new[k] = v
    return new


def _split_meta(body):
    body = dict(body)
    meta = {k: body.pop(k, None) for k in ("__customer_id", "__link_id", "__version")}
    meta["has_link"] = "__link_id" in (request.get_json(silent=True) or {})
    return body, meta


@app.post("/api/tickets/<kind>")
@login_required
def api_create(kind):
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 404
    body, meta = _split_meta(request.get_json(force=True) or {})
    cid, err = _customer_id_or_error(meta["__customer_id"])
    lid, err2 = _link_id_or_error(kind, meta["__link_id"], cid) if not err else (None, None)
    if err or err2:
        return jsonify(error=err or err2), 400
    fields = fields_of(db(), kind)
    data = clean(db(), kind, body, fields)
    t = now()
    cur = db().execute("INSERT INTO tickets(kind,data,signature,sort_order,created_at,updated_at,created_by,updated_by,customer_id,link_id) "
                       "VALUES (?,?,?,?,?,?,?,?,?,?)",
                       (kind, json.dumps(data, ensure_ascii=False), signature(kind, data, fields, cid), next_order(kind), t, t, who(), who(), cid, lid))
    log("Tạo mới", kind, cur.lastrowid, data.get(SHEETS[kind]["title_field"], ""))
    db().commit()
    return jsonify(row_to_dict(db().execute("SELECT * FROM tickets WHERE id=?", (cur.lastrowid,)).fetchone())), 201


@app.put("/api/ticket/<int:tid>")
@login_required
def api_update(tid):
    r = db().execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
    if not r:
        return jsonify(error="Ticket không còn tồn tại (có thể đã bị người khác xoá)"), 404
    kind = r["kind"]
    body, meta = _split_meta(request.get_json(force=True) or {})
    if meta["__version"] is not None and int(meta["__version"]) != r["version"]:
        return jsonify(error=f"Ticket vừa được {r['updated_by'] or 'người khác'} cập nhật lúc {r['updated_at']}. "
                             "Hãy tải lại để xem nội dung mới nhất trước khi sửa.", conflict=True), 409
    cid, err = _customer_id_or_error(meta["__customer_id"] if meta["__customer_id"] is not None else r["customer_id"])
    lid, err2 = (None, None) if err else _link_id_or_error(kind, meta["__link_id"] if meta["has_link"] else r["link_id"], cid)
    if err or err2:
        return jsonify(error=err or err2), 400
    if lid == tid:
        lid = None
    fields = fields_of(db(), kind)
    data = _keep_extra(json.loads(r["data"]), clean(db(), kind, body, fields))
    db().execute("UPDATE tickets SET data=?, signature=?, updated_at=?, updated_by=?, customer_id=?, link_id=?, version=version+1 WHERE id=?",
                 (json.dumps(data, ensure_ascii=False), signature(kind, data, fields, cid), now(), who(), cid, lid, tid))
    if kind == "prod" and cid != r["customer_id"]:
        db().execute("UPDATE tickets SET customer_id=?, version=version+1, updated_at=?, updated_by=? WHERE link_id=?", (cid, now(), who(), tid))
    log("Cập nhật", kind, tid, data.get(SHEETS[kind]["title_field"], ""))
    db().commit()
    return jsonify(row_to_dict(db().execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()))


@app.post("/api/tickets/delete")
@login_required
def api_delete():
    ids = [int(i) for i in (request.get_json(force=True) or {}).get("ids", [])]
    if ids:
        q = ",".join("?" * len(ids))
        linked = db().execute(f"SELECT COUNT(*) FROM tickets WHERE link_id IN ({q}) AND id NOT IN ({q})", ids + ids).fetchone()[0]
        db().execute(f"DELETE FROM tickets WHERE id IN ({q})", ids)   # link_id của lỗi liên quan tự về NULL (ON DELETE SET NULL)
        log("Xoá", None, None, f"{len(ids)} ticket" + (f" · gỡ liên kết {linked} lỗi" if linked else ""))
        db().commit()
    return jsonify(deleted=len(ids))


@app.get("/api/activity")
@login_required
def api_activity():
    rows = db().execute("SELECT * FROM activity ORDER BY id DESC LIMIT 15").fetchall()
    return jsonify([dict(r) for r in rows])


# ---------------------------------------------------------------- Excel
def _customers_map(con):
    return {r["id"]: r for r in con.execute("SELECT * FROM customers")}


def _with_customer_options(con, fields):
    names = [r["short_name"] or r["name"] for r in con.execute("SELECT * FROM customers WHERE active=1 ORDER BY name COLLATE NOCASE")]
    out = []
    for f in fields:
        if f.get("relation") == "customer":
            f = dict(f, options=names)
        out.append(f)
    return out


def _excel_fields(con, kind):
    return _with_customer_options(con, config.excel_fields(config.get_fields(con, kind)))


def _resolve_customer(con, text, cache, created):
    """Tên/mã khách hàng trong Excel -> id. Chưa có thì tạo mới (báo lại trong kết quả import)."""
    key = excel_io.norm(text)
    if not key:
        return None
    if key in cache:
        return cache[key]
    for r in con.execute("SELECT id, code, name, short_name FROM customers"):
        if key in (excel_io.norm(r["code"]), excel_io.norm(r["name"]), excel_io.norm(r["short_name"])):
            cache[key] = r["id"]
            return r["id"]
    name = nfc(text).strip()[:200]
    code = re.sub(r"[^A-Z0-9]", "", excel_io.norm(name).upper())[:12] or "KH"
    base, n = code, 2
    while con.execute("SELECT 1 FROM customers WHERE code=?", (code,)).fetchone():
        code = f"{base}{n}"; n += 1
    cur = con.execute("INSERT INTO customers(code,name,short_name,created_at,updated_at,created_by,note) VALUES (?,?,?,?,?,?,?)",
                      (code, name, name if len(name) <= 30 else "", now(), now(), who(), "Tự tạo khi import Excel"))
    cache[key] = cur.lastrowid
    created.append(name)
    return cur.lastrowid


@app.post("/api/import")
@login_required
def api_import():
    f = request.files.get("file")
    mode = request.form.get("mode", "append")  # append | replace
    kinds = [k for k in request.form.get("kinds", ",".join(SHEETS)).split(",") if k in SHEETS]
    if not f:
        return jsonify(error="Chưa chọn file"), 400
    if mode == "replace" and g.user["role"] != "admin":
        return jsonify(error="Chỉ admin được dùng chế độ “Thay thế toàn bộ”"), 403
    default_cid, err = _customer_id_or_error(request.form.get("customer_id") or
                                             db().execute("SELECT id FROM customers ORDER BY id LIMIT 1").fetchone()[0])
    if err:
        return jsonify(error=err), 400
    all_fields = {k: config.get_fields(db(), k) for k in SHEETS}
    read_fields = {k: config.excel_fields(v) for k, v in all_fields.items()}
    try:
        parsed = excel_io.read_workbook(io.BytesIO(f.read()), read_fields)
    except Exception as e:  # noqa
        return jsonify(error=f"Không đọc được file Excel: {e}"), 400
    summary, t, sla, cache, created = {}, now(), config.get_sla(db()), {}, []
    try:
        for kind in kinds:
            if kind not in parsed:
                summary[kind] = {"found": False}
                continue
            rows = parsed[kind]
            dfields = config.data_fields(all_fields[kind])
            if mode == "replace":
                db().execute("DELETE FROM tickets WHERE kind=?", (kind,))
            existing = {r[0] for r in db().execute("SELECT signature FROM tickets WHERE kind=?", (kind,))}
            order = next_order(kind)
            added = skipped = 0
            for rec in rows:
                cid = _resolve_customer(db(), rec.pop("_customer", ""), cache, created) or default_cid
                data = clean(db(), kind, rec, dfields, sla)
                sig = signature(kind, data, dfields, cid)
                if sig in existing:
                    skipped += 1
                    continue
                existing.add(sig)
                db().execute("INSERT INTO tickets(kind,data,signature,sort_order,created_at,updated_at,created_by,updated_by,customer_id) "
                             "VALUES (?,?,?,?,?,?,?,?,?)",
                             (kind, json.dumps(data, ensure_ascii=False), sig, order, t, t, who(), who(), cid))
                order += 1
                added += 1
            summary[kind] = {"found": True, "rows": len(rows), "added": added, "skipped": skipped}
        log("Import Excel", None, None, f"{f.filename} ({'thay thế' if mode == 'replace' else 'thêm mới'}): " +
            ", ".join(f"{SHEETS[k]['short']} +{v.get('added', 0)}" for k, v in summary.items() if v.get("found")) +
            (f" · tạo {len(created)} khách hàng mới" if created else ""))
        db().commit()          # 1 giao dịch: lỗi giữa chừng thì không nạp dở dang
    except Exception:
        db().rollback()
        raise
    return jsonify(summary=summary, new_customers=created)


def _export_rows(con, kind, ids=None):
    cmap = _customers_map(con)
    q = "SELECT id, data, customer_id FROM tickets WHERE kind=? ORDER BY sort_order, id"
    rows = {r["id"]: r for r in con.execute(q, (kind,))}
    order = ids if ids is not None else list(rows)
    out = []
    for i in order:
        r = rows.get(i)
        if not r:
            continue
        d = json.loads(r["data"])
        c = cmap.get(r["customer_id"])
        d["_customer"] = (c["short_name"] or c["name"]) if c else ""
        out.append(d)
    return out


def _export_response(data_by_kind, only, name):
    fields = {k: _excel_fields(db(), k) for k in SHEETS}
    content = excel_io.build_workbook(data_by_kind, fields, only)
    fname = f"{name}_{datetime.now().strftime('%Y%m%d_%H%M')}.xlsx"
    return send_file(io.BytesIO(content), as_attachment=True, download_name=fname,
                     mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")


@app.route("/api/export", methods=["GET", "POST"])
@login_required
def api_export():
    """GET: xuất toàn bộ. POST {kind, ids:[...]} : xuất 1 sheet theo danh sách/ thứ tự đang lọc."""
    if request.method == "GET":
        cid = request.args.get("customer_id", type=int)
        data = {}
        for kind in SHEETS:
            rows = _export_rows(db(), kind)
            if cid:
                rows = _export_rows(db(), kind, [r[0] for r in db().execute(
                    "SELECT id FROM tickets WHERE kind=? AND customer_id=? ORDER BY sort_order, id", (kind, cid))])
            data[kind] = rows
        return _export_response(data, None, "Thong_ke_case_su_co")
    body = request.get_json(silent=True) or {}
    kind = body.get("kind")
    if kind not in SHEETS:
        return jsonify(error="Loại không hợp lệ"), 400
    ids = [int(i) for i in body.get("ids", [])]
    slug = {"prod": "Yeu_cau_ho_tro", "vendor": "Loi_hang", "ucx": "Loi_UCX"}[kind]
    return _export_response({kind: _export_rows(db(), kind, ids)}, [kind], slug)


@app.get("/api/template")
@login_required
def api_template():
    """File template trống theo cấu hình cột hiện tại."""
    content = excel_io.build_workbook({}, {k: _excel_fields(db(), k) for k in SHEETS}, None)
    return send_file(io.BytesIO(content), as_attachment=True, download_name="Template_case_su_co.xlsx",
                     mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")


@app.get("/api/admin/backup")
@admin_required
def api_backup():
    """Tải bản sao lưu database (an toàn khi đang chạy – dùng SQLite backup API)."""
    import tempfile
    fd, tmp = tempfile.mkstemp(suffix=".db")
    os.close(fd)
    try:
        dst = sqlite3.connect(tmp)
        src = connect()
        src.backup(dst)
        src.close(); dst.close()
        with open(tmp, "rb") as fh:
            content = fh.read()
    finally:
        os.remove(tmp)
    log("Sao lưu database", None, None, "")
    db().commit()
    return send_file(io.BytesIO(content), as_attachment=True, mimetype="application/octet-stream",
                     download_name=f"tickets_backup_{datetime.now().strftime('%Y%m%d_%H%M')}.db")


init_db()

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    host = os.environ.get("HOST", "0.0.0.0")
    print(f"\n  SunIvy Ticket Management System đang chạy: http://localhost:{port}")
    print("  Tài khoản mặc định: admin / admin@123 (nếu chưa đặt ADMIN_PASSWORD)\n")
    try:
        from waitress import serve        # server production, chạy được cả Windows và Linux
        serve(app, host=host, port=port, threads=int(os.environ.get("THREADS", 8)))
    except ImportError:
        app.run(host=host, port=port, debug=False, threaded=True)
