/* Web quản lý ticket sự cố – frontend thuần JS, không cần build */
(() => {
"use strict";

// ------------------------------------------------------------------ icons
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
  box: '<path d="M21 8 12 3 3 8v8l9 5 9-5z"/><path d="m3 8 9 5 9-5M12 13v8"/>',
  layers: '<path d="m12 3 9 5-9 5-9-5z"/><path d="m3 13 9 5 9-5"/>',
  gauge: '<path d="M12 14l4-4"/><path d="M3.5 18a9 9 0 1 1 17 0"/>',
  upload: '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  download: '<path d="M12 4v12M7 11l5 5 5-5"/><path d="M4 16v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  check: '<path d="m5 12 5 5L20 7"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6"/><path d="M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  menu: '<path d="M4 6h16M4 12h16M4 18h16"/>',
  logout: '<path d="M15 4h4v16h-4M10 17l5-5-5-5M15 12H3"/>',
  alert: '<path d="M12 3 2 21h20z"/><path d="M12 10v5M12 18h.01"/>',
  file: '<path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/>',
  sheet: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 9h16M4 15h16M10 3v18"/>',
  zap: '<path d="M13 2 4 14h7l-1 8 9-12h-7z"/>',
  filterx: '<path d="M3 5h18l-7 8v6l-4 2v-8z"/>',
  activity: '<path d="M3 12h4l3 8 4-16 3 8h4"/>',
  moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  sidebar: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  kanban: '<rect x="3" y="4" width="5" height="16" rx="1.5"/><rect x="10" y="4" width="5" height="10" rx="1.5"/><rect x="17" y="4" width="4" height="13" rx="1.5"/>',
  rows: '<path d="M3 6h18M3 10h18M3 14h18M3 18h18"/>',
  arrowr: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/><path d="m9 12 2 2 4-4"/>',
  enter: '<path d="M9 10 4 15l5 5"/><path d="M20 4v7a4 4 0 0 1-4 4H4"/>',
  headset: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/><path d="M19 20a3 3 0 0 1-3 2h-3"/>',
  building: '<path d="M4 21V5l8-3v19M12 8l8 3v10M2 21h20M8 9h.01M8 13h.01M8 17h.01M16 13h.01M16 17h.01"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.6-3.4 3.2-5.5 6.5-5.5s5.9 2.1 6.5 5.5"/><path d="M16 4.6a3.5 3.5 0 0 1 0 6.8M18.5 14.8c1.7.8 2.8 2.6 3 5.2"/>',
  sliders: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>',
  grip: '<circle cx="9" cy="6" r="1"/><circle cx="15" cy="6" r="1"/><circle cx="9" cy="12" r="1"/><circle cx="15" cy="12" r="1"/><circle cx="9" cy="18" r="1"/><circle cx="15" cy="18" r="1"/>',
  eye: '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  eyeoff: '<path d="M3 3l18 18M10.6 5.1A10 10 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3.2 4M6.6 6.6C3.8 8.4 2 12 2 12s3.6 7 10 7a9.6 9.6 0 0 0 5.4-1.6"/><path d="M9.9 9.9a3 3 0 0 0 4.2 4.2"/>',
  lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  key: '<circle cx="7.5" cy="15.5" r="4.5"/><path d="M10.7 12.3 20 3M16 7l3 3M14 9l2 2"/>',
  refresh: '<path d="M20 11a8 8 0 0 0-14.7-4.4L4 8"/><path d="M4 3v5h5M4 13a8 8 0 0 0 14.7 4.4L20 16"/><path d="M20 21v-5h-5"/>',
  pie: '<path d="M21 12A9 9 0 1 1 12 3v9z"/><path d="M15 3.5A9 9 0 0 1 20.5 9H15z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  undo: '<path d="M9 14 4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',
  save: '<path d="M5 3h11l4 4v14H4V3z"/><path d="M8 3v5h8M8 21v-7h8v7"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  wrench: '<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 8-8z" transform="rotate(0)"/><path d="M3 21l6-6"/>',
  life: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/><path d="m5.6 5.6 3.6 3.6M14.8 14.8l3.6 3.6M18.4 5.6l-3.6 3.6M9.2 14.8l-3.6 3.6"/>',
};
const icon = (n, size = 16) => `<svg class="i" width="${size}" height="${size}" viewBox="0 0 24 24">${ICONS[n] || ""}</svg>`;
const paintIcons = (root = document) => root.querySelectorAll("[data-icon]").forEach(el => { el.innerHTML = icon(el.dataset.icon); });

// ------------------------------------------------------------------ utils
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = s => String(s ?? "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D").toLowerCase();
const pad = n => String(n).padStart(2, "0");
const initials = s => { const w = String(s || "").replace(/[+,].*/, "").trim().split(/\s+/).filter(Boolean); return w.length ? (w.length > 1 ? w[0][0] + w[w.length - 1][0] : w[0].slice(0, 2)).toUpperCase() : "?"; };

/** Bôi vàng từ khoá tìm kiếm (không phân biệt dấu). Dựa trên vị trí ký tự sau khi bỏ dấu (độ dài giữ nguyên với NFC). */
function hl(text, q) {
  const s = String(text ?? "").normalize("NFC");
  if (!q) return esc(s);
  const terms = norm(q).split(/\s+/).filter(t => t.length > 1);
  if (!terms.length) return esc(s);
  const n = [...s].map(ch => norm(ch).charAt(0) || ch).join("");
  const marks = new Array(s.length).fill(false);
  terms.forEach(t => { let i = n.indexOf(t); while (i >= 0) { for (let k = i; k < i + t.length; k++) marks[k] = true; i = n.indexOf(t, i + t.length); } });
  let out = "", open = false;
  for (let i = 0; i < s.length; i++) {
    if (marks[i] && !open) { out += "<mark>"; open = true; }
    if (!marks[i] && open) { out += "</mark>"; open = false; }
    out += esc(s[i]);
  }
  return out + (open ? "</mark>" : "");
}

async function api(url, opts = {}) {
  const headers = { "X-Requested-With": "fetch", ...(opts.body && !(opts.body instanceof FormData) ? { "Content-Type": "application/json" } : {}) };
  let res;
  try { res = await fetch(url, { ...opts, headers }); }
  catch { throw new Error("Không kết nối được máy chủ, vui lòng kiểm tra mạng và thử lại"); }
  if (res.status === 401) { location.href = "/login"; throw new Error("Phiên đăng nhập đã hết"); }
  const ct = res.headers.get("content-type") || "";
  const data = ct.includes("json") ? await res.json() : res;
  if (!res.ok) { const e = new Error((data && data.error) || res.statusText); e.status = res.status; e.data = data; throw e; }
  const m = (opts.method || "GET").toUpperCase();
  if (m !== "GET" && !url.startsWith("/api/me")) setTimeout(() => { BC?.postMessage("changed"); checkRev(true); }, 30);
  return data;
}

function toast(msg, err = false) {
  const el = document.createElement("div");
  el.className = "toast" + (err ? " err" : "");
  el.innerHTML = `<span class="t-ico">${icon(err ? "alert" : "check")}</span><span>${esc(msg)}</span><span class="bar"></span>`;
  $("#toasts").appendChild(el);
  setTimeout(() => { el.classList.add("out"); setTimeout(() => el.remove(), 260); }, 3800);
}

function confirmBox(title, html, okText = "Đồng ý", danger = false, wide = false) {
  return new Promise(resolve => {
    const m = $("#modal");
    $("#modal .modal").classList.toggle("modal-wide", !!wide);
    $("#modalTitle").textContent = title;
    $("#modalBody").innerHTML = html;
    $("#modalIco").className = "modal-ico" + (danger ? " danger" : "");
    $("#modalIco").innerHTML = icon(danger ? "alert" : "shield");
    const ok = $("#modalOk");
    ok.textContent = okText;
    ok.className = "btn " + (danger ? "btn-danger" : "btn-primary");
    m.classList.remove("hidden");
    const done = v => { m.classList.add("hidden"); ok.onclick = $("#modalCancel").onclick = m.onclick = null; resolve(v); };
    ok.onclick = () => done(true);
    $("#modalCancel").onclick = () => done(false);
    m.onclick = e => { if (e.target === m) done(false); };
    setTimeout(() => ok.focus(), 30);
  });
}

/** Số chạy từ 0 lên giá trị */
function countUp(el, to, dur = 700, suffix = "", dec = 0) {
  const start = performance.now(), f = Math.pow(10, dec);
  const step = t => { const p = Math.min(1, (t - start) / dur); el.textContent = (Math.round(to * (1 - Math.pow(1 - p, 3)) * f) / f).toLocaleString("vi-VN") + (suffix || ""); if (p < 1) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}

// tooltip chung cho biểu đồ
const tip = { el: null,
  show(e, html) { this.el.innerHTML = html; this.el.classList.add("show"); this.move(e); },
  move(e) { const r = this.el.getBoundingClientRect(); this.el.style.left = Math.min(innerWidth - r.width - 8, e.clientX + 12) + "px"; this.el.style.top = (e.clientY - r.height - 10) + "px"; },
  hide() { this.el.classList.remove("show"); } };

// ---- date / duration helpers — định dạng chuẩn dd/mm/yyyy hh:mm:ss
const DT_RE = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})(?:[\sT,]+(\d{1,2})[:hH.](\d{2})(?:[:.](\d{2}))?)?\s*$/;
function parseDT(s) {
  if (!s) return null;
  s = String(s).trim();
  let m;
  if ((m = s.match(DT_RE))) return new Date(+m[3], m[2] - 1, +m[1], +(m[4] || 0), +(m[5] || 0), +(m[6] || 0));
  if ((m = s.match(/^(\d{1,2})[:hH.](\d{2})(?:[:.](\d{2}))?\s+(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})\s*$/))) return new Date(+m[6], m[5] - 1, +m[4], +m[1], +m[2], +(m[3] || 0));
  if ((m = s.match(/^(\d{1,2})\/(\d{1,2})$/))) return new Date(new Date().getFullYear(), m[2] - 1, +m[1]);
  return null;
}
const fmtDT = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const fmtD = d => `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`;
const toLocalInput = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
const sortKeyDate = s => { const d = parseDT(s); return d ? d.getTime() : -Infinity; };

/** Hiểu nhiều cách gõ ngày giờ và trả về Date (hoặc null):
 *  "8/10/26 8h40", "08102026 0840", "8-10 14:05", "hôm nay 9h", "hqua", "bây giờ", "now", "2026-10-08 08:40" */
function smartDate(input) {
  let s = norm(String(input || "").trim()).replace(/\s+/g, " ");
  if (!s) return null;
  const now = new Date();
  let base = null;
  const rel = [[/^(bay gio|now|bg)\b/, 0, true], [/^(hom nay|hnay|today|hn)\b/, 0], [/^(hom qua|hqua|yesterday|hq)\b/, -1], [/^(ngay mai|mai|tomorrow)\b/, 1]];
  for (const [re, off, keepTime] of rel) {
    const m = s.match(re);
    if (m) {
      if (keepTime) return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), now.getSeconds());
      base = new Date(now.getFullYear(), now.getMonth(), now.getDate() + off);
      s = s.slice(m[0].length).trim();
      break;
    }
  }
  let d, mo, y, rest = s;
  if (!base) {
    let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})(.*)$/);
    if (m) { y = +m[1]; mo = +m[2]; d = +m[3]; rest = m[4]; }
    else if ((m = s.match(/^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2,4}))?(.*)$/))) { d = +m[1]; mo = +m[2]; y = m[3] ? +m[3] : now.getFullYear(); rest = m[4]; }
    else if ((m = s.match(/^(\d{2})(\d{2})(\d{4}|\d{2})(.*)$/))) { d = +m[1]; mo = +m[2]; y = +m[3]; rest = m[4]; }
    else if ((m = s.match(/^(\d{1,2})[:h.](\d{2})(?:[:.](\d{2}))?\s+(.*)$/))) { const dd = smartDate(m[4]); if (dd) { dd.setHours(+m[1], +m[2], +(m[3] || 0)); return dd; } return null; }
    else return null;
    if (y < 100) y += 2000;
  } else { d = base.getDate(); mo = base.getMonth() + 1; y = base.getFullYear(); }
  rest = rest.trim().replace(/^[,t]\s*/, "");
  let hh = 0, mi = 0, ss = 0, m2;
  if (rest) {
    if ((m2 = rest.match(/^(\d{1,2})(?:[:h.](\d{1,2})?)?(?:[:.](\d{1,2}))?\s*(?:p|phut)?$/))) { hh = +m2[1]; mi = +(m2[2] || 0); ss = +(m2[3] || 0); }
    else if ((m2 = rest.match(/^(\d{2})(\d{2})(\d{2})?$/))) { hh = +m2[1]; mi = +m2[2]; ss = +(m2[3] || 0); }
    else return null;
  }
  const out = new Date(y, mo - 1, d, hh, mi, ss);
  if (out.getMonth() !== mo - 1 || out.getDate() !== d || hh > 23 || mi > 59 || ss > 59) return null;
  return out;
}
function relTime(s) {
  const d = parseDT(s); if (!d) return s || "";
  const min = Math.round((Date.now() - d) / 60000);
  if (min < 1) return "vừa xong"; if (min < 60) return `${min} phút trước`;
  const h = Math.round(min / 60); if (h < 24) return `${h} giờ trước`;
  const dd = Math.round(h / 24); if (dd < 30) return `${dd} ngày trước`;
  return fmtD(d);
}

function parseDur(s) { // "22 phút", "2 tiếng", "1 giờ 30 phút", "17 ngày", "90p", "1h30" -> phút
  if (!s) return null;
  const t = norm(s);
  let total = 0, hit = false, m;
  const re = /(\d+(?:[.,]\d+)?)\s*(ngay|d\b|gio|tieng|h|phut|p\b|m\b|')?/g;
  while ((m = re.exec(t))) {
    if (!m[1]) continue;
    const v = parseFloat(m[1].replace(",", "."));
    const u = m[2] || "";
    if (u.startsWith("ngay") || u === "d") total += v * 1440;
    else if (u.startsWith("gio") || u.startsWith("tieng") || u === "h") total += v * 60;
    else total += v;
    hit = true;
  }
  return hit ? Math.round(total) : null;
}
function fmtDur(min) {
  if (min == null || isNaN(min) || min < 0) return "";
  if (min < 1440) return `${Math.round(min)} phút`;
  const d = Math.floor(min / 1440), h = Math.round((min % 1440) / 60);
  return h ? `${d} ngày ${h} giờ` : `${d} ngày`;
}
function fmtMin(min) { // 99 -> "1 giờ 39 phút" ; 2880 -> "2 ngày"
  if (min === "" || min == null || isNaN(min)) return "";
  min = Math.round(+min); if (min < 0) return "";
  const d = Math.floor(min / 1440), h = Math.floor((min % 1440) / 60), m = min % 60, p = [];
  if (d) p.push(`${d} ngày`); if (h) p.push(`${h} giờ`); if (m || !p.length) p.push(`${m} phút`);
  return p.join(" ");
}
const fmtNum = n => Number(n).toLocaleString("vi-VN");
function workingMinutes(a, b) { // bỏ thứ 7, chủ nhật
  if (b <= a) return 0;
  let total = 0, cur = new Date(a);
  while (cur < b) {
    const next = new Date(cur.getFullYear(), cur.getMonth(), cur.getDate() + 1);
    const end = next < b ? next : b;
    const wd = cur.getDay();
    if (wd !== 0 && wd !== 6) total += (end - cur) / 60000;
    cur = end;
  }
  return total;
}

// ------------------------------------------------------------------ state
const S = { schema: null, data: {}, list: {}, route: "", lastSaved: null };
const KIND_ICON = { prod: "server", vendor: "box", ucx: "layers" };
const pref = { get: (k, d) => { try { return localStorage.getItem(k) ?? d; } catch { return d; } }, set: (k, v) => { try { localStorage.setItem(k, v); } catch {} } };

function fieldOf(kind, key) { return S.schema.sheets[kind].fields.find(f => f.key === key); }
const PROD_ST = ["Mới tiếp nhận", "Đang xử lý", "Đã hoàn thành"];
const prodStatus = d => (d.finished_at || "").trim() ? PROD_ST[2] : (d.started_at || "").trim() ? PROD_ST[1] : PROD_ST[0];
const SLA_KEYS = ["sla_response", "sla_workaround", "sla_fix"];
function slaVerdict(d) { // pass | fail | na  (không đạt nếu 1 trong 3 tiêu chí < 100%)
  const vals = SLA_KEYS.map(k => d[k]).filter(v => v !== "" && v != null);
  if (!vals.length) return "na";
  return vals.some(v => parseFloat(v) < 100) ? "fail" : "pass";
}
const custById = id => (S.customers || []).find(c => c.id === id);
const custName = c => c ? (c.short_name || c.name) : "";
const custByName = n => (S.customers || []).find(c => custName(c) === n);
const linkLabel = p => `#${p.id} · ${String(titleOf("prod", p)).replace(/\s+/g, " ").slice(0, 70)}`;
function decorateAll() {
  const prodById = new Map((S.data.prod || []).map(r => [r.id, r]));
  Object.entries(S.data).forEach(([kind, rows]) => (rows || []).forEach(r => {
    r.kind = kind;
    r.data._customer = custName(custById(r.customer_id));
    if (kind === "prod") r.data._status = prodStatus(r.data);
    else { const p = prodById.get(r.link_id); r.data._link = p ? linkLabel(p) : ""; }
  }));
  Object.values(S.schema.sheets).forEach(c => c.fields.forEach(f => {
    if (f.relation === "customer") f.options = S.customers.filter(x => x.active).map(custName);
  }));
}
const isAdmin = () => S.schema?.user?.role === "admin";
async function loadCustomers() { S.customers = await api("/api/customers"); }
async function loadKind(kind) { S.data[kind] = await api(`/api/tickets/${kind}`); decorateAll(); return S.data[kind]; }
async function loadAll() {
  const [cs, ...lists] = await Promise.all([api("/api/customers"), ...Object.keys(S.schema.sheets).map(k => api(`/api/tickets/${k}`))]);
  S.customers = cs; Object.keys(S.schema.sheets).forEach((k, i) => { S.data[k] = lists[i]; });
  decorateAll(); renderNav();
}
const titleOf = (kind, r) => r.data[S.schema.sheets[kind].title_field] || r.data.detail || r.data.description || "(không có tiêu đề)";

// ------------------------------------------------------------------ badges
function levelClass(v) { const n = norm(v); return n.includes("blocker") ? "b-crit pulse" : n.includes("critical") ? "b-serious" : n.includes("major") ? "b-warn" : n.includes("minor") ? "b-info" : ""; }
function levelBadge(v) { return v ? `<span class="badge ${levelClass(v)}">${esc(v)}</span>` : '<span class="muted">—</span>'; }
function statusClass(v) { const n = norm(v); return n.startsWith("da xu ly") ? "b-good" : n.includes("khong phai") ? "" : n.includes("on hold") ? "b-warn" : n.includes("verify") ? "b-info" : n.includes("chua") ? "b-crit" : "b-info"; }
function statusBadge(v) { return v ? `<span class="badge ${statusClass(v)}">${esc(v)}</span>` : '<span class="muted">—</span>'; }
function pctCell(v) {
  if (v === "" || v == null) return '<span class="muted">—</span>';
  const ok = parseFloat(v) >= 100;
  return `<span class="pct ${ok ? "ok" : "bad"}">${icon(ok ? "check" : "x")}${esc(v)}</span>`;
}
const REQ_IDX = v => Math.max(0, (S.schema.req_types || []).indexOf(v));
function reqBadge(v) { return v ? `<span class="rt" style="--c:var(--c${REQ_IDX(v) + 1})"><i></i>${esc(v)}</span>` : '<span class="muted">—</span>'; }
function prodStatusBadge(v) { const i = PROD_ST.indexOf(v); return v ? `<span class="badge ${["b-info", "b-warn", "b-good"][i] || ""}">${esc(v)}</span>` : '<span class="muted">—</span>'; }
function minutesHTML(v, q) {
  if (v === "" || v == null) return '<span class="muted">—</span>';
  const n = parseFloat(v);
  if (isNaN(n) || !/^\s*-?\d+(?:[.,]\d+)?\s*$/.test(v)) return `<span class="nowrap">${hl(v, q)}</span>`;
  return `<span class="mins"><span><b>${fmtNum(n)}</b> phút</span>${n >= 60 ? `<small>${fmtMin(n)}</small>` : ""}</span>`;
}
function renderCell(kind, f, v, q) {
  if (f.key === "_customer") { const c = custByName(v); return v ? `<a class="cust-chip" href="#/customers/${c?.id || ""}" data-stop title="${esc(c?.name || v)}"><span class="cust-av sm">${esc(initials(v))}</span>${hl(v, q)}</a>` : '<span class="muted">—</span>'; }
  if (f.key === "_link") { const id = (v.match(/^#(\d+)/) || [])[1]; return v ? `<a class="link-chip" data-open-ticket="prod:${id}" data-stop title="${esc(v)}">${icon("link")}<span>${hl(v, q)}</span></a>` : '<span class="muted">—</span>'; }
  if (f.key === "_status") return prodStatusBadge(v);
  if (f.key === "req_type") return reqBadge(v);
  if (f.type === "minutes") return minutesHTML(v, q);
  if (f.key === "status") return statusBadge(v);
  if (f.key === "severity" || f.key === "level") return levelBadge(v);
  if (f.type === "percent") return pctCell(v);
  if (!v) return '<span class="muted">—</span>';
  if ((f.type === "datetime" || f.type === "date") && v.length <= 19) return `<span class="mono">${hl(v, q)}</span>`;
  if (f.key === "ticket_id") return `<span class="strong nowrap">${hl(v, q)}</span>`;
  if (f.type === "duration") return `<span class="nowrap">${hl(v, q)}</span>`;
  if (f.key === "pic") return `<span class="row-gap nowrap" style="gap:6px;flex-wrap:nowrap"><span class="avatar" style="width:22px;height:22px;font-size:10px">${esc(initials(v))}</span>${hl(v, q)}</span>`;
  if (f.type === "combo" && v.length < 30) return `<span class="tag">${hl(v, q)}</span>`;
  return `<div class="clamp" title="${esc(v)}">${hl(v, q)}</div>`;
}
const isClosed = (kind, rec) => { const sf = S.schema.sheets[kind].status_field; return sf && S.schema.closed.includes(rec.data[sf]); };

// ------------------------------------------------------------------ nav / router
function renderNav() {
  const sh = S.schema.sheets;
  const cur = S.route;
  const link = (href, ic, label, count, act) => `<a href="#${href}" class="${(act ? act(cur) : cur === href) ? "active" : ""}" title="${esc(label)}">${icon(ic)}<span>${esc(label)}</span>${count != null ? `<span class="count">${count}</span>` : ""}</a>`;
  const nBug = (S.data.vendor || []).length + (S.data.ucx || []).length;
  $("#nav").innerHTML =
    link("/dashboard", "home", "Tổng quan", null, c => c === "/dashboard" || c === "") +
    `<div class="nav-label">Quản lý</div>` +
    link("/list/prod", "headset", "Yêu cầu hỗ trợ KH", (S.data.prod || []).length) +
    link("/customers", "building", "Khách hàng", (S.customers || []).length, c => c.startsWith("/customers")) +
    `<div class="nav-label">Công cụ</div>` +
    link("/import", "upload", "Import Excel") + link("/sla", "gauge", "Ngưỡng SLA") +
    (isAdmin() ? `<div class="nav-label">Quản trị</div>` + link("/template", "sliders", "Cấu hình template") + link("/users", "users", "Người dùng") : "");
}

function setHeader(crumb, title, actions = "") {
  $("#crumb").innerHTML = crumb;
  $("#pageTitle").textContent = title;
  $("#topActions").innerHTML = actions;
  document.title = `${title} · SunIvy Ticket Management System`;
}

function route(soft = false) {
  const h = location.hash.replace(/^#/, "") || "/dashboard";
  S.route = h;
  $("#sidebar").classList.remove("open");
  tip.hide(); closePop(); clearInterval(S.dashTimer); clearInterval(S.clockTimer);
  renderNav();
  const v = $("#view");
  if (!soft) { v.classList.remove("view-enter"); void v.offsetWidth; v.classList.add("view-enter"); window.scrollTo({ top: 0 }); }
  v.classList.toggle("soft", soft);
  const [, page, arg] = h.split("/");
  if (page === "customers") return arg ? renderCustomer(arg) : renderCustomers();
  if (page === "dashboard" || !page) return renderDashboard(soft);
  if (page === "list" && S.schema.sheets[arg]) return renderList(arg);
  if (page === "import") return renderImport();
  if (page === "sla") return renderSLA();
  if (page === "template" && isAdmin()) return renderTemplate(arg);
  if (page === "users" && isAdmin()) return renderUsers();
  return renderDashboard();
}

// ------------------------------------------------------------------ dashboard (monitor)
function countBy(rows, key) {
  const m = new Map();
  rows.forEach(r => { const v = (r.data[key] || "").trim() || "(Chưa phân loại)"; m.set(v, (m.get(v) || 0) + 1); });
  return [...m.entries()].sort((a, b) => b[1] - a[1]);
}
function barsHTML(entries, kind, key, max = 7) {
  if (!entries.length) return '<div class="muted small">Chưa có dữ liệu</div>';
  let list = entries.slice(0, max);
  if (entries.length > max) list.push(["Khác", entries.slice(max).reduce((s, e) => s + e[1], 0)]);
  const top = Math.max(...list.map(e => e[1]));
  return `<div class="bars">${list.map(([name, n]) => `
    <div class="bar-row" data-kind="${kind}" data-key="${key}" data-val="${esc(name)}" data-tip="<b>${esc(name)}</b>: ${n} ticket · bấm để xem">
      <div class="bar-name">${esc(name)}</div>
      <div class="bar-track"><div class="bar-fill" data-w="${(n / top) * 100}"></div></div>
      <div class="bar-val">${n}</div>
    </div>`).join("")}</div>`;
}

const PERIODS = [["30d", "30 ngày"], ["quarter", "Quý này"], ["year", "Năm nay"], ["all", "Tất cả"]];
function periodStart(p) {
  const n = new Date();
  if (p === "30d") return new Date(n.getTime() - 30 * 864e5);
  if (p === "quarter") return new Date(n.getFullYear(), Math.floor(n.getMonth() / 3) * 3, 1);
  if (p === "year") return new Date(n.getFullYear(), 0, 1);
  return null;
}
const inPeriod = (s, from) => { if (!from) return true; const d = parseDT(s); return !!d && d >= from; };
const ST_SEGS = [{ k: PROD_ST[0], c: "var(--s-new)", short: "mới" }, { k: PROD_ST[1], c: "var(--s-prog)", short: "đang xử lý" }, { k: PROD_ST[2], c: "var(--s-done)", short: "hoàn thành" }];
const SLA_SEGS = [{ k: "pass", label: "Đạt SLA", c: "var(--s-pass)" }, { k: "fail", label: "Không đạt SLA", c: "var(--s-fail)" }, { k: "na", label: "Chưa đủ dữ liệu", c: "var(--s-na)" }];

/** Thanh xếp chồng: rows=[{name, lead, parts:[{n,c,label}], go}] – độ dài theo tổng lớn nhất */
function stackHTML(rows, opts = {}) {
  const top = Math.max(1, ...rows.map(r => r.parts.reduce((s, p) => s + p.n, 0)));
  return `<div class="stk">${rows.map(r => {
    const tot = r.parts.reduce((s, p) => s + p.n, 0);
    const tipAll = `<b>${esc(r.name)}</b> · ${tot}<br>` + r.parts.map(p => `<span class="tdot" style="background:${p.c}"></span>${esc(p.label)}: <b>${p.n}</b>`).join("<br>");
    return `<div class="stk-row" ${r.go ? `data-go="${r.go}"` : ""}>
      <div class="stk-name">${r.lead || ""}<span>${esc(r.name)}</span></div>
      <div class="stk-track" data-tip="${esc(tipAll)}">${r.parts.filter(p => p.n).map(p => `<i style="background:${p.c}" data-w="${(p.n / top) * 100}"></i>`).join("") || '<span class="stk-empty">Chưa có ticket</span>'}</div>
      <div class="stk-val">${tot}</div>
      ${opts.caption !== false ? `<div class="stk-cap">${r.parts.map(p => `<span><span class="tdot" style="background:${p.c}"></span>${p.n} ${esc(p.short || p.label.toLowerCase())}</span>`).join("")}</div>` : ""}
    </div>`;
  }).join("")}</div>`;
}
function legendHTML(items) { return `<div class="legend">${items.map(i => `<span><span class="tdot" style="background:${i.c}"></span>${esc(i.label)}</span>`).join("")}</div>`; }

function donutHTML(segs, centerTop, centerSub) {
  const tot = segs.reduce((s, x) => s + x.n, 0), R = 52, C = 2 * Math.PI * R;
  let off = 0;
  const gap = segs.filter(x => x.n).length > 1 ? 3 : 0;
  const arcs = tot ? segs.filter(x => x.n).map(x => {
    const len = (x.n / tot) * C, a = `<circle r="${R}" cx="70" cy="70" fill="none" stroke="${x.c}" stroke-width="16" stroke-dasharray="${Math.max(0.1, len - gap)} ${C}" stroke-dashoffset="${-off}" class="arc" data-tip="<span class='tdot' style='background:${x.c}'></span>${esc(x.label)}: <b>${x.n}</b> (${Math.round(x.n / tot * 100)}%)"/>`;
    off += len; return a;
  }).join("") : "";
  return `<div class="donut"><svg viewBox="0 0 140 140" width="168" height="168"><circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--surface-3)" stroke-width="16"/><g transform="rotate(-90 70 70)">${arcs}</g></svg>
    <div class="donut-c"><div class="v">${centerTop}</div><div class="s">${centerSub}</div></div></div>`;
}

function trendStackHTML(rows, from) {
  const now = new Date(), months = [];
  let start = from ? new Date(from.getFullYear(), from.getMonth(), 1) : null;
  const firstData = rows.map(r => parseDT(r.data.received_at)).filter(Boolean).sort((a, b) => a - b)[0];
  if (!start) start = firstData ? new Date(firstData.getFullYear(), firstData.getMonth(), 1) : new Date(now.getFullYear(), now.getMonth() - 5, 1);
  const span = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth();
  const n = Math.min(12, Math.max(6, span + 1));
  for (let i = n - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1); months.push({ y: d.getFullYear(), m: d.getMonth(), c: [0, 0, 0] }); }
  rows.forEach(r => { const d = parseDT(r.data.received_at); if (!d) return; const b = months.find(x => x.y === d.getFullYear() && x.m === d.getMonth()); if (b) b.c[REQ_IDX(r.data.req_type)]++; });
  const top = Math.max(1, ...months.map(m => m.c[0] + m.c[1] + m.c[2]));
  const types = S.schema.req_types;
  return `<div class="scols">${months.map(m => { const t = m.c[0] + m.c[1] + m.c[2];
    return `<div class="scol" data-tip="<b>Tháng ${m.m + 1}/${m.y}</b> · ${t} ticket<br>${types.map((x, i) => `<span class='tdot' style='background:var(--c${i + 1})'></span>${esc(x)}: <b>${m.c[i]}</b>`).join("<br>")}">
      <div class="c-val">${t || ""}</div><div class="scol-bar" data-h="${(t / top) * 100}">${m.c.map((v, i) => v ? `<i style="background:var(--c${i + 1});flex:${v}"></i>` : "").join("")}</div></div>`; }).join("")}</div>
    <div class="col-labels">${months.map(m => `<span>T${m.m + 1}${m.m === 0 ? `<small>${m.y}</small>` : ""}</span>`).join("")}</div>`;
}

function greet(d) {
  const h = d.getHours();
  if (h >= 5 && h < 11) return { t: "Chào buổi sáng", ic: "sun" };
  if (h >= 11 && h < 13) return { t: "Chào buổi trưa", ic: "sun" };
  if (h >= 13 && h < 18) return { t: "Chào buổi chiều", ic: "sun" };
  if (h >= 18 && h < 22) return { t: "Chào buổi tối", ic: "moon" };
  return { t: "Chúc ca trực đêm an toàn", ic: "moon" };
}
const fmtClock = d => `${pad(d.getHours())}<i>:</i>${pad(d.getMinutes())}<small>:${pad(d.getSeconds())}</small>`;
function fmtLongDate(d) { const w = ["Chủ nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"][d.getDay()]; return `${w}, ngày ${pad(d.getDate())} tháng ${pad(d.getMonth() + 1)} năm ${d.getFullYear()}`; }
function startClock() {
  clearInterval(S.clockTimer);
  let last = greet(new Date()).t;
  S.clockTimer = setInterval(() => {
    const d = new Date(), c = $("#clock"); if (!c) return clearInterval(S.clockTimer);
    c.innerHTML = fmtClock(d); $("#clockD").textContent = fmtLongDate(d);
    const g = greet(d); if (g.t !== last) { last = g.t; const u = S.schema.user; $("#helloT").textContent = `${g.t}, ${u.full_name || u.username}`; $("#helloIco").innerHTML = icon(g.ic, 22); }
  }, 1000);
}
async function renderDashboard(quiet = false) {
  const period = pref.get("dashPeriod", "year");
  const cf = +pref.get("dashCust", 0) || 0;
  const filtersHTML = `<div class="dash-filters"><span class="muted small">${icon("filterx")}Xem số liệu</span>
     <select class="select cust-filter" id="dashCust" title="Lọc theo khách hàng"><option value="0">Tất cả khách hàng</option>${S.customers.map(c => `<option value="${c.id}" ${c.id === cf ? "selected" : ""}>${esc(custName(c))}</option>`).join("")}</select>
     <div class="seg" id="period">${PERIODS.map(([k, l]) => `<button class="${k === period ? "active" : ""}" data-p="${k}">${l}</button>`).join("")}</div></div>`;
  setHeader("Trang chủ", "Tổng quan",
    `<button class="btn btn-secondary btn-icon-only" id="dashRefresh" title="Làm mới số liệu">${icon("refresh")}</button>
     <button class="btn btn-primary" id="dashNew">${icon("plus")}Thêm ticket</button>`);
  $("#dashNew").onclick = () => openForm("prod");

  const doRefresh = async (silent) => {
    $("#dashRefresh")?.classList.add("spinning");
    try { await loadAll(); if (S.route === "/dashboard" || S.route === "") renderDashboard(true); if (!silent) toast("Đã cập nhật số liệu mới nhất"); }
    catch (e) { if (!silent) toast(e.message, true); }
  };
  $("#dashRefresh").onclick = () => doRefresh(false);
  clearInterval(S.dashTimer);
  S.dashTimer = setInterval(() => { if (!document.hidden && !$("#drawer").classList.contains("open")) doRefresh(true); }, 60000);

  const from = periodStart(period);
  const byC = r => !cf || r.customer_id === cf;
  const P = (S.data.prod || []).filter(r => byC(r) && inPeriod(r.data.received_at, from));
  const V = (S.data.vendor || []).filter(r => byC(r) && inPeriod(r.data.notified_at, from)), U = (S.data.ucx || []).filter(r => byC(r) && inPeriod(r.data.notified_at, from));
  const types = S.schema.req_types;
  const byType = types.map(t => P.filter(r => (r.data.req_type || types[1]) === t));
  const verdict = P.map(r => slaVerdict(r.data));
  const nPass = verdict.filter(v => v === "pass").length, nFail = verdict.filter(v => v === "fail").length, nNa = verdict.length - nPass - nFail;
  const rate = nPass + nFail ? Math.round(nPass / (nPass + nFail) * 1000) / 10 : null;
  const openP = P.filter(r => r.data._status !== PROD_ST[2]).length;
  const openV = V.filter(r => !isClosed("vendor", r)), openU = U.filter(r => !isClosed("ucx", r));
  const totals = P.map(r => parseFloat(r.data.total_time)).filter(n => !isNaN(n));
  const avg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : null;
  const periodLabel = PERIODS.find(p => p[0] === period)[1].toLowerCase();
  const typeIcons = ["life", "alert", "wrench"];

  const kpi = (label, n, sub, ic, go, style = "", extra = "") => `<div class="card kpi" ${go ? `data-golist='${go}'` : ""} style="${style}">
      <div class="kpi-top"><span class="kpi-label">${label}</span><span class="kpi-ico">${icon(ic)}</span></div>
      <div class="kpi-value" data-count="${n}">${quiet ? n : 0}</div><div class="kpi-sub">${sub}</div>${extra}</div>`;
  const slaFail = P.filter(r => slaVerdict(r.data) === "fail").sort((a, b) => sortKeyDate(b.data.received_at) - sortKeyDate(a.data.received_at)).slice(0, 6);
  const levels = (S.schema.sla || []).map(s => s.level);
  const slaRows = levels.map(lv => { const rs = P.filter(r => r.data.level === lv); return { name: lv, lead: "", parts: SLA_SEGS.map(sg => ({ n: rs.filter(r => slaVerdict(r.data) === sg.k).length, c: sg.c, label: sg.label, short: sg.k === "pass" ? "đạt" : sg.k === "fail" ? "không đạt" : "chưa đủ dữ liệu" })) }; });
  const crit = [["sla_response", "Phản hồi"], ["sla_workaround", "Workaround"], ["sla_fix", "Khắc phục"]].map(([k, l]) => ({
    name: l, parts: [{ n: P.filter(r => r.data[k] !== "" && r.data[k] != null && parseFloat(r.data[k]) >= 100).length, c: "var(--s-pass)", label: "Đạt", short: "đạt" },
                     { n: P.filter(r => r.data[k] !== "" && r.data[k] != null && parseFloat(r.data[k]) < 100).length, c: "var(--s-fail)", label: "Không đạt", short: "không đạt" }] }));

  const u = S.schema.user, nowD = new Date();
  const allOpenP = (S.data.prod || []).filter(r => byC(r) && r.data._status !== PROD_ST[2]).length;
  const allOpenB = [...(S.data.vendor || []), ...(S.data.ucx || [])].filter(r => byC(r) && !isClosed(r.kind, r)).length;
  const allFail = (S.data.prod || []).filter(r => byC(r) && r.data._status !== PROD_ST[2] && slaVerdict(r.data) === "fail").length;
  $("#view").innerHTML = `
  <div class="hello ${quiet ? "" : "stagger"}" id="hello">
    <div class="hello-l"><div class="hello-ico" id="helloIco">${icon(greet(nowD).ic, 22)}</div>
      <div><h2 id="helloT">${greet(nowD).t}, ${esc(u.full_name || u.username)}</h2>
        <p>${cf ? `Khách hàng <b>${esc(custName(custById(cf)))}</b> · ` : ""}Đang có <b>${allOpenP}</b> yêu cầu hỗ trợ mở, <b>${allOpenB}</b> lỗi hãng/UCX chưa đóng${allFail ? `, <b class="bad-t">${allFail}</b> yêu cầu đang mở đã vượt SLA` : ""}.</p></div></div>
    <div class="hello-r"><div class="clock" id="clock">${fmtClock(nowD)}</div><div class="clock-d" id="clockD">${fmtLongDate(nowD)}</div></div>
  </div>
  ${filtersHTML}
  <div class="kpis kpis-5 ${quiet ? "" : "stagger"}">
    ${kpi("Tổng ticket", P.length, `${openP} đang mở · ${periodLabel}`, "server", JSON.stringify({}))}
    ${types.map((t, i) => kpi(esc(t), byType[i].length,
        `${byType[i].filter(r => r.data._status !== PROD_ST[2]).length} đang mở · ${P.length ? Math.round(byType[i].length / P.length * 100) : 0}%`,
        typeIcons[i], JSON.stringify({ req_type: [t] }), `--accent:var(--c${i + 1});--accent-bg:color-mix(in srgb,var(--c${i + 1}) 14%,transparent)`)).join("")}
    ${kpi("Tỷ lệ đạt SLA", rate == null ? 0 : rate, `<span class="ok-t">${icon("check")}${nPass} đạt</span><span class="bad-t">${icon("x")}${nFail} không đạt</span>`, "target", JSON.stringify({}),
        "--accent:var(--good);--accent-bg:var(--good-bg)", `<div class="meter"><i data-w="${rate || 0}"></i></div>`).replace(`data-count="${rate == null ? 0 : rate}">`, `data-count="${rate == null ? 0 : rate}" data-suffix="%" data-dec="1">`)}
  </div>

  <div class="grid-3-1 ${quiet ? "" : "stagger"}">
    <div class="card"><div class="card-head"><h3>Trạng thái xử lý theo loại yêu cầu</h3><span class="sub">${P.length} ticket · ${periodLabel}</span></div>
      <div class="card-body">${legendHTML(ST_SEGS.map(s => ({ c: s.c, label: s.k })))}
      ${stackHTML(types.map((t, i) => ({ name: t, lead: `<span class="tdot sq" style="background:var(--c${i + 1})"></span>`, go: JSON.stringify({ req_type: [t] }),
          parts: ST_SEGS.map(sg => ({ n: byType[i].filter(r => r.data._status === sg.k).length, c: sg.c, label: sg.k, short: sg.short })) })))}
      <div class="mini-stats">
        <div><span>Thời gian xử lý trung bình</span><b>${avg == null ? "—" : esc(fmtMin(avg))}</b></div>
        <div><span>Nhanh nhất</span><b>${totals.length ? esc(fmtMin(Math.min(...totals))) : "—"}</b></div>
        <div><span>Lâu nhất</span><b>${totals.length ? esc(fmtMin(Math.max(...totals))) : "—"}</b></div>
      </div></div></div>
    <div class="card"><div class="card-head"><h3>Kết quả SLA</h3><a class="sub" href="#/sla">Ngưỡng SLA →</a></div>
      <div class="card-body donut-wrap">
        ${donutHTML(SLA_SEGS.map((sg, i) => ({ n: [nPass, nFail, nNa][i], c: sg.c, label: sg.label })), rate == null ? "—" : `${rate}%`, "đạt SLA")}
        <ul class="donut-legend">${SLA_SEGS.map((sg, i) => `<li data-golist='${JSON.stringify(sg.k === "fail" ? { special: "sla_fail" } : {})}'><span class="tdot sq" style="background:${sg.c}"></span><span>${sg.label}</span><b>${[nPass, nFail, nNa][i]}</b></li>`).join("")}</ul>
        <p class="muted small" style="margin:0">Không đạt khi 1 trong 3 tiêu chí (phản hồi, workaround, khắc phục) vượt ngưỡng.</p>
      </div></div>
  </div>

  <div class="grid-3 ${quiet ? "" : "stagger"}">
    <div class="card"><div class="card-head"><h3>Đạt / không đạt SLA theo cấp độ</h3></div><div class="card-body">
      ${legendHTML(SLA_SEGS.map(s => ({ c: s.c, label: s.label })))}${stackHTML(slaRows.map(r => ({ ...r, lead: levelBadge(r.name).replace("badge", "badge badge-sm") })))}</div></div>
    <div class="card"><div class="card-head"><h3>SLA theo tiêu chí</h3></div><div class="card-body">
      ${legendHTML(SLA_SEGS.slice(0, 2).map(s => ({ c: s.c, label: s.label })))}${stackHTML(crit)}</div></div>
    <div class="card"><div class="card-head"><h3>Case không đạt SLA gần đây</h3><a class="sub" href="#" data-golist='${JSON.stringify({ special: "sla_fail" })}'>Xem tất cả →</a></div><div class="card-body">
      ${slaFail.length ? `<ul class="open-list">${slaFail.map(r => `<li data-open="prod:${r.id}"><span class="id">${esc(r.data.level || "—")}</span><span class="t" title="${esc(titleOf("prod", r))}">${esc(titleOf("prod", r))}</span><span class="muted small nowrap">${esc((r.data.received_at || "").slice(0, 10))}</span></li>`).join("")}</ul>` : `<div class="empty-sm">${icon("check")}<span>Không có case nào vi phạm SLA</span></div>`}
    </div></div>
  </div>

  <div class="grid-3-1 ${quiet ? "" : "stagger"}">
    <div class="card"><div class="card-head"><h3>Số ticket theo tháng</h3><span class="sub">theo thời gian tiếp nhận</span></div><div class="card-body">
      ${legendHTML(types.map((t, i) => ({ c: `var(--c${i + 1})`, label: t })))}${trendStackHTML(P, from)}</div></div>
    <div class="card"><div class="card-head"><h3>Lỗi hãng & lỗi UCX</h3><span class="sub">${periodLabel}</span></div><div class="card-body">
      <div class="duo">
        <a href="#/list/vendor" class="duo-i"><span>${icon("box")}Lỗi hãng</span><b>${openV.length}</b><small>đang mở / ${V.length}</small></a>
        <a href="#/list/ucx" class="duo-i"><span>${icon("layers")}Lỗi UCX</span><b>${openU.length}</b><small>đang mở / ${U.length}</small></a>
      </div>
      ${barsHTML(countBy([...V, ...U], "status"), "vendor", "status", 5)}
    </div></div>
  </div>

  <div class="grid-2 ${quiet ? "" : "stagger"}">
    <div class="card"><div class="card-head"><h3>Sự cố theo cấu phần</h3></div><div class="card-body">${barsHTML(countBy(P, "component"), "prod", "component")}</div></div>
    <div class="card"><div class="card-head"><h3>Hoạt động gần đây</h3><span class="sub" id="lastSync"></span></div><div class="card-body" id="acts">
      ${[1, 2, 3, 4].map(() => '<div class="skel" style="height:34px;margin:8px 0"></div>').join("")}
    </div></div>
  </div>`;

  startClock();
  $$("#period button").forEach(b => b.onclick = () => { pref.set("dashPeriod", b.dataset.p); renderDashboard(); });
  $("#dashCust").onchange = e => { pref.set("dashCust", e.target.value); renderDashboard(); };
  // hiệu ứng: số chạy, thanh mọc lên
  $$("[data-count]").forEach(el => quiet ? (el.textContent = (+el.dataset.count).toLocaleString("vi-VN") + (el.dataset.suffix || "")) : countUp(el, +el.dataset.count, 700, el.dataset.suffix, +el.dataset.dec || 0));
  const grow = () => {
    $$(".bar-fill, .stk-track i").forEach(el => el.style.width = el.dataset.w + "%");
    $$(".meter i").forEach(el => el.style.width = el.dataset.w + "%");
    $$(".scol-bar").forEach(el => el.style.height = el.dataset.h + "%");
    $$(".donut").forEach(el => el.classList.add("ready"));
  };
  if (quiet) { $("#view").classList.add("no-anim"); grow(); requestAnimationFrame(() => $("#view").classList.remove("no-anim")); }
  else requestAnimationFrame(() => requestAnimationFrame(grow));
  $$("[data-tip]").forEach(el => { el.onmouseenter = e => tip.show(e, el.dataset.tip); el.onmousemove = e => tip.move(e); el.onmouseleave = () => tip.hide(); });
  $$("[data-go]").forEach(el => el.onclick = () => location.hash = el.dataset.go);
  $$("[data-golist]").forEach(el => el.onclick = e => {
    e.preventDefault();
    const spec = JSON.parse(el.dataset.golist || "{}");
    const st = S.list.prod = defaultListState();
    if (spec.special) st.special = spec.special;
    Object.entries(spec).forEach(([k, v]) => { if (k !== "special") st.filters[k] = v; });
    if (cf) st.filters._customer = [custName(custById(cf))];
    if (from) { st.dateField = "received_at"; st.preset = ""; st.from = toLocalInput(from).slice(0, 10); }
    saveListState("prod");
    location.hash = "/list/prod";
  });
  $$(".stk-row[data-go]").forEach(el => { el.onclick = () => { const st = S.list.prod = defaultListState(); st.filters = JSON.parse(el.dataset.go); if (cf) st.filters._customer = [custName(custById(cf))]; if (from) { st.dateField = "received_at"; st.from = toLocalInput(from).slice(0, 10); } saveListState("prod"); location.hash = "/list/prod"; }; });
  $$("[data-open]").forEach(el => el.onclick = () => { const [k, id] = el.dataset.open.split(":"); openForm(k, S.data[k].find(r => r.id === +id)); });
  $$(".bar-row").forEach(el => el.onclick = () => {
    const { kind, key, val } = el.dataset;
    if (val === "Khác" || val === "(Chưa phân loại)") return (location.hash = `/list/${kind}`);
    const st = S.list[kind] = defaultListState();
    st.filters[key] = [val];
    saveListState(kind);
    location.hash = `/list/${kind}`;
  });

  const acts = await api("/api/activity").catch(() => []);
  const actIcon = a => /xoá/i.test(a) ? "trash" : /import/i.test(a) ? "upload" : /tạo/i.test(a) ? "plus" : /sla/i.test(a) ? "gauge" : /template/i.test(a) ? "sliders" : "edit";
  if ($("#lastSync")) $("#lastSync").innerHTML = `${icon("refresh")} tự đồng bộ khi có thay đổi · ${new Date().toLocaleTimeString("vi-VN")}`;
  if ($("#acts")) $("#acts").innerHTML = acts.length ? `<ul class="activity">${acts.slice(0, 7).map(a => `<li><span class="act-dot">${icon(actIcon(a.action))}</span><div class="act-main">
      <div class="t"><b>${esc(a.action)}</b>${a.kind ? ` · ${esc(S.schema.sheets[a.kind]?.short || "")}` : ""}${a.detail ? ` — ${esc(a.detail)}` : ""}</div>
      <div class="w">${a.user ? `${esc(a.user)} · ` : ""}${esc(relTime(a.at))}</div></div></li>`).join("")}</ul>` : '<div class="muted small">Chưa có hoạt động</div>';
}

// ------------------------------------------------------------------ list: lọc thông minh
const EMPTY = "__empty__";   // giá trị "(Trống)" trong bộ lọc
const FIELD_ALIASES = {      // tên viết tắt dùng trong ô tìm kiếm, VD: pic:thư  trangthai:"on hold"
  status: ["trangthai", "tt", "status"], severity: ["mucdo", "md", "severity", "sev"], level: ["capdo", "mucdo", "md", "level"],
  component: ["capphan", "cp", "component"], pic: ["pic", "nguoi", "xuly"], ticket_id: ["id", "ticket", "ma"],
  module: ["phanhe", "module"], scope: ["phamvi", "scope"], party: ["ben", "benloi", "party"], channel: ["kenh", "channel"],
  server: ["server", "may"], title: ["tieude", "title"], detail: ["mota", "chitiet"], description: ["mota", "description"],
  cause: ["nguyennhan"], note: ["note", "ghichu"], reporter: ["canbo", "email"], latest_update: ["capnhat", "update"],
};
const DATE_PRESETS = [
  ["today", "Hôm nay"], ["yesterday", "Hôm qua"], ["7d", "7 ngày qua"], ["30d", "30 ngày qua"],
  ["thisWeek", "Tuần này"], ["thisMonth", "Tháng này"], ["lastMonth", "Tháng trước"], ["thisQuarter", "Quý này"],
  ["90d", "90 ngày qua"], ["thisYear", "Năm nay"],
];
const defaultListState = () => ({ q: "", filters: {}, chip: "all", dateField: "", preset: "", from: "", to: "", special: "", sort: null, dir: 1, page: 1, size: 25, selected: new Set(), view: "table" });
const PERSIST_KEYS = ["q", "filters", "chip", "dateField", "preset", "from", "to", "special", "sort", "dir", "size", "view"];

function listState(kind) {
  if (!S.list[kind]) {
    const st = defaultListState();
    try { Object.assign(st, JSON.parse(pref.get(`list:${kind}`, "{}"))); } catch {}
    // tương thích dữ liệu cũ: filters dạng chuỗi -> mảng
    for (const k in st.filters) if (!Array.isArray(st.filters[k])) st.filters[k] = st.filters[k] ? [st.filters[k]] : [];
    st.selected = new Set(); st.page = 1;
    S.list[kind] = st;
  }
  return S.list[kind];
}
function saveListState(kind) {
  const st = S.list[kind]; if (!st) return;
  const o = {}; PERSIST_KEYS.forEach(k => o[k] = st[k]);
  pref.set(`list:${kind}`, JSON.stringify(o));
}
const dateFields = kind => S.schema.sheets[kind].fields.filter(f => f.type === "datetime" || f.type === "date");
const shortLabel = f => f.label.replace(/\s*\(.*\)/, "").replace(/^Thời gian /, "TG ");

function presetRange(p) {
  const n = new Date(), y = n.getFullYear(), m = n.getMonth(), d = n.getDate();
  const day = (yy, mm, dd) => new Date(yy, mm, dd), end = (yy, mm, dd) => new Date(yy, mm, dd, 23, 59, 59);
  switch (p) {
    case "today": return [day(y, m, d), end(y, m, d)];
    case "yesterday": return [day(y, m, d - 1), end(y, m, d - 1)];
    case "7d": return [day(y, m, d - 6), end(y, m, d)];
    case "30d": return [day(y, m, d - 29), end(y, m, d)];
    case "90d": return [day(y, m, d - 89), end(y, m, d)];
    case "thisWeek": { const off = (n.getDay() + 6) % 7; return [day(y, m, d - off), end(y, m, d - off + 6)]; }
    case "thisMonth": return [day(y, m, 1), end(y, m + 1, 0)];
    case "lastMonth": return [day(y, m - 1, 1), end(y, m, 0)];
    case "thisQuarter": { const q = Math.floor(m / 3) * 3; return [day(y, q, 1), end(y, q + 3, 0)]; }
    case "thisYear": return [day(y, 0, 1), end(y, 11, 31)];
  }
  return null;
}
function dateRange(st) {
  if (st.preset && st.preset !== "custom") return presetRange(st.preset);
  const a = st.from ? smartDate(st.from) : null, b = st.to ? smartDate(st.to) : null;
  if (!a && !b) return null;
  return [a, b ? new Date(b.getFullYear(), b.getMonth(), b.getDate(), 23, 59, 59) : null];
}
function dateLabel(st) {
  if (st.preset && st.preset !== "custom") return DATE_PRESETS.find(p => p[0] === st.preset)?.[1] || "";
  if (st.from || st.to) return `${st.from || "…"} → ${st.to || "…"}`;
  return "";
}

/** Tách cú pháp tìm kiếm: từ thường, "cụm từ", -loại trừ, truong:giá trị */
function parseQuery(kind, q) {
  const out = [];
  if (!q) return out;
  const keys = S.schema.sheets[kind].fields.map(f => f.key);
  const re = /(-?)(?:([\p{L}_]+):)?(?:"([^"]*)"|(\S+))/gu;
  let m;
  while ((m = re.exec(q))) {
    const neg = m[1] === "-", raw = m[3] ?? m[4] ?? "";
    let field = null;
    if (m[2]) {
      const a = norm(m[2]);
      field = keys.find(k => k === a || (FIELD_ALIASES[k] || []).includes(a)) || null;
      if (!field) { out.push({ neg, field: null, v: norm(m[2] + ":" + raw) }); continue; }
    }
    const v = norm(raw);
    if (v || field) out.push({ neg, field, v });
  }
  return out;
}
/** Từ cần tô vàng cho 1 cột: từ tìm chung + từ chỉ định đúng cột đó (VD pic:thu chỉ tô ở cột PIC) */
const hlTerms = (kind, q, key = null) => parseQuery(kind, q).filter(t => !t.neg && t.v && (!t.field || t.field === key)).map(t => t.v).join(" ");

const SPECIALS = {
  sla_fail: { label: "Không đạt SLA", test: r => ["sla_response", "sla_workaround", "sla_fix"].some(k => r.data[k] !== "" && parseFloat(r.data[k]) < 100) },
  no_pic: { label: "Chưa có PIC", test: r => !(r.data.pic || "").trim() },
  severe: { label: "Blocker / Critical", test: r => /blocker|critical/i.test(r.data.severity || r.data.level || "") },
  no_date: { label: "Thiếu ngày giờ chuẩn", test: (r, kind) => dateFields(kind).some(f => r.data[f.key] && !DT_RE.test(r.data[f.key])) },
};

/** Áp dụng mọi điều kiện lọc; `skip` = bỏ qua 1 nhóm (để đếm số lượng cho từng lựa chọn). */
function applyFilters(kind, rows, skip) {
  const cfg = S.schema.sheets[kind], st = listState(kind);
  if (skip !== "chip" && st.chip === "open") rows = rows.filter(r => !isClosed(kind, r));
  if (skip !== "chip" && st.chip === "closed") rows = rows.filter(r => isClosed(kind, r));
  for (const [k, vals] of Object.entries(st.filters)) {
    if (k === skip || !vals?.length) continue;
    rows = rows.filter(r => { const v = (r.data[k] || "").trim(); return vals.includes(v || EMPTY); });
  }
  const range = skip === "date" ? null : dateRange(st);
  if (range) {
    const df = st.dateField || cfg.date_field;
    rows = rows.filter(r => { const d = parseDT(r.data[df]); return d && (!range[0] || d >= range[0]) && (!range[1] || d <= range[1]); });
  }
  if (st.special && SPECIALS[st.special]) rows = rows.filter(r => SPECIALS[st.special].test(r, kind));
  const terms = parseQuery(kind, st.q);
  if (terms.length) rows = rows.filter(r => {
    const all = norm(Object.values(r.data).join(" \u0001 "));
    return terms.every(t => { const hay = t.field ? norm(r.data[t.field]) : all; const hit = t.field && !t.v ? !hay.trim() : hay.includes(t.v); return t.neg ? !hit : hit; });
  });
  return rows;
}

function filteredRows(kind) {
  const st = listState(kind);
  let rows = applyFilters(kind, (S.data[kind] || []).map((r, i) => ({ ...r, _stt: i + 1 })));
  if (st.sort) {
    const f = fieldOf(kind, st.sort);
    const key = st.sort === "_stt" || !f ? r => r._stt : (f.type === "datetime" || f.type === "date") ? r => sortKeyDate(r.data[st.sort]) :
      f.type === "percent" ? r => parseFloat(r.data[st.sort]) || -1 : (f.type === "minutes" || f.type === "number") ? r => { const n = parseFloat(r.data[st.sort]); return isNaN(n) ? -1 : n; } : f.type === "duration" ? r => parseDur(r.data[st.sort]) ?? -1 : r => norm(r.data[st.sort]);
    rows.sort((a, b) => { const x = key(a), y = key(b); return (x > y ? 1 : x < y ? -1 : 0) * st.dir; });
  }
  return rows;
}

// ---- popover dùng chung
let POP = null;
function closePop() { if (POP) { POP.el.remove(); POP.anchor?.classList.remove("open"); POP = null; document.removeEventListener("pointerdown", popOutside, true); } }
function popOutside(e) { if (POP && !POP.el.contains(e.target) && !POP.anchor.contains(e.target)) closePop(); }
function openPop(anchor, html, mount, width = 300) {
  if (POP && POP.anchor === anchor) return closePop();
  closePop();
  const el = document.createElement("div");
  el.className = "pop"; el.style.width = width + "px"; el.innerHTML = html;
  document.body.appendChild(el);
  const r = anchor.getBoundingClientRect();
  el.style.top = r.bottom + 6 + scrollY + "px";
  el.style.left = Math.max(8, Math.min(r.left, innerWidth - width - 12)) + scrollX + "px";
  anchor.classList.add("open");
  POP = { el, anchor };
  setTimeout(() => document.addEventListener("pointerdown", popOutside, true));
  mount && mount(el);
  return el;
}

function changed(kind, redrawToolbar = true) {
  const st = listState(kind);
  st.page = 1; saveListState(kind);
  if (redrawToolbar) paintToolbar(kind);
  drawList(kind);
}

function renderList(kind) {
  const cfg = S.schema.sheets[kind];
  const st = listState(kind);
  const hasBoard = !!cfg.status_field;
  if (!hasBoard) st.view = "table";
  const dense = pref.get("dense", "0") === "1";
  const bug = kind === "vendor" || kind === "ucx";
  setHeader(bug ? "Quản lý" : "Quản lý", bug ? "Lỗi hãng & UCX" : cfg.label,
    `<button class="btn btn-secondary" id="btnExport" title="Xuất các dòng đang lọc ra Excel theo template">${icon("sheet")}Xuất Excel</button>
     <button class="btn btn-primary" id="btnNew" title="Phím tắt: N">${icon("plus")}Thêm mới</button>`);
  $("#btnNew").onclick = () => openForm(kind);
  $("#btnExport").onclick = () => exportList(kind);

  $("#view").innerHTML = (bug ? `<div class="subtabs">${["vendor", "ucx"].map(k => `<a href="#/list/${k}" class="${k === kind ? "active" : ""}">${icon(KIND_ICON[k])}${esc(S.schema.sheets[k].label)}<span class="n">${(S.data[k] || []).length}</span></a>`).join("")}</div>` : "") + `
  <div class="card ${dense ? "dense" : ""}" id="listCard">
    <div class="toolbar">
      <button class="fbtn views" id="btnViews" title="Chế độ xem có sẵn và bộ lọc đã lưu">${icon("bookmark")}<span>Chế độ xem</span>${icon("chev", 12)}</button>
      <div class="search">${icon("search")}<input class="input" id="q" placeholder="Tìm mọi trường… thử  pic:thư  -warning  ( / )" value="${esc(st.q)}" autocomplete="off" spellcheck="false">
        <button class="clear ${st.q ? "" : "hidden"}" id="qClear" title="Xoá">${icon("x")}</button>
        <button class="clear help" id="qHelp" title="Cách tìm nâng cao">?</button></div>
      <div id="chipsBox"></div>
      <span style="flex:1"></span>
      ${hasBoard ? `<div class="seg" title="Kiểu hiển thị"><button data-view="table" class="${st.view === "table" ? "active" : ""}">${icon("list")}Bảng</button><button data-view="board" class="${st.view === "board" ? "active" : ""}">${icon("kanban")}Kanban</button></div>` : ""}
      <button class="icon-btn" id="btnDense" title="Thu gọn / giãn dòng">${icon("rows")}</button>
    </div>
    <div class="toolbar" id="facetBar"></div>
    <div id="activeFilters"></div>
    <div id="bulk"></div>
    <div id="listBody"></div>
  </div>`;

  let t;
  const q = $("#q");
  q.oninput = () => { clearTimeout(t); $("#qClear").classList.toggle("hidden", !q.value); t = setTimeout(() => { st.q = q.value; changed(kind, false); drawActiveFilters(kind); paintFacetButtons(kind); }, 140); };
  q.onkeydown = e => { if (e.key === "Escape" && q.value) { e.stopPropagation(); $("#qClear").click(); } };
  $("#qClear").onclick = () => { st.q = ""; q.value = ""; $("#qClear").classList.add("hidden"); changed(kind); q.focus(); };
  $("#qHelp").onclick = e => openPop(e.currentTarget, searchHelpHTML(kind), el => {
    $$("[data-ex]", el).forEach(a => a.onclick = () => { q.value = a.dataset.ex; st.q = a.dataset.ex; closePop(); $("#qClear").classList.remove("hidden"); changed(kind); });
  }, 360);
  $("#btnViews").onclick = e => openViews(kind, e.currentTarget);
  $$("[data-view]").forEach(b => b.onclick = () => { st.view = b.dataset.view; saveListState(kind); $$("[data-view]").forEach(x => x.classList.toggle("active", x === b)); drawList(kind); });
  $("#btnDense").onclick = () => { const d = !$("#listCard").classList.contains("dense"); pref.set("dense", d ? "1" : "0"); $("#listCard").classList.toggle("dense", d); };
  paintToolbar(kind);
  drawList(kind);
}

function paintToolbar(kind) {
  const cfg = S.schema.sheets[kind], st = listState(kind);
  const all = S.data[kind] || [];
  if (cfg.status_field) {
    const base = applyFilters(kind, all, "chip");
    const nOpen = base.filter(r => !isClosed(kind, r)).length;
    $("#chipsBox").innerHTML = `<div class="chips">${[["all", "Tất cả", base.length], ["open", "Đang mở", nOpen], ["closed", "Đã đóng", base.length - nOpen]]
      .map(([v, l, n]) => `<button class="chip ${st.chip === v ? "active" : ""}" data-chip="${v}">${l}<span class="n">${n}</span></button>`).join("")}</div>`;
    $$("[data-chip]").forEach(b => b.onclick = () => { st.chip = b.dataset.chip; changed(kind); });
  }
  $("#facetBar").innerHTML = cfg.filters.map(k => `<button class="fbtn" data-facet="${k}"></button>`).join("") +
    `<button class="fbtn" id="btnDate"></button>
     <button class="fbtn ghost" id="btnMore" title="Lọc theo điều kiện đặc biệt">${icon("plus", 14)}<span>Điều kiện khác</span></button>
     <span class="muted small" id="resultInfo" style="margin-left:auto"></span>`;
  paintFacetButtons(kind);
  $$("[data-facet]").forEach(b => b.onclick = () => openFacet(kind, b.dataset.facet, b));
  $("#btnDate").onclick = e => openDatePop(kind, e.currentTarget);
  $("#btnMore").onclick = e => openSpecial(kind, e.currentTarget);
}

function facetLabel(v) { return v === EMPTY ? "(Trống)" : v; }
function paintFacetButtons(kind) {
  const cfg = S.schema.sheets[kind], st = listState(kind);
  $$("[data-facet]").forEach(b => {
    const k = b.dataset.facet, f = fieldOf(kind, k), vals = st.filters[k] || [];
    b.classList.toggle("on", vals.length > 0);
    b.innerHTML = `<span>${esc(shortLabel(f))}</span>${vals.length ? `<span class="fval">${esc(facetLabel(vals[0]))}${vals.length > 1 ? ` +${vals.length - 1}` : ""}</span>` : ""}${icon("chev", 12)}`;
  });
  const bd = $("#btnDate");
  if (bd) {
    const lbl = dateLabel(st), df = fieldOf(kind, st.dateField || cfg.date_field);
    bd.classList.toggle("on", !!lbl);
    bd.innerHTML = `${icon("calendar", 14)}<span>${lbl ? esc(shortLabel(df)) : "Thời gian"}</span>${lbl ? `<span class="fval">${esc(lbl)}</span>` : ""}${icon("chev", 12)}`;
  }
  const bm = $("#btnMore");
  if (bm) { bm.classList.toggle("on", !!st.special); bm.innerHTML = st.special ? `${icon("zap", 14)}<span class="fval" style="margin:0">${esc(SPECIALS[st.special].label)}</span>${icon("chev", 12)}` : `${icon("plus", 14)}<span>Điều kiện khác</span>`; }
}

function openFacet(kind, key, anchor) {
  const st = listState(kind), f = fieldOf(kind, key);
  const all = S.data[kind] || [];
  const base = applyFilters(kind, all, key);       // đếm theo các bộ lọc khác (faceted)
  const counts = new Map();
  base.forEach(r => { const v = (r.data[key] || "").trim() || EMPTY; counts.set(v, (counts.get(v) || 0) + 1); });
  const present = new Set(all.map(r => (r.data[key] || "").trim() || EMPTY));
  let opts = [...(f.options || []).filter(o => present.has(o)), ...[...present].filter(v => !(f.options || []).includes(v) && v !== EMPTY).sort((a, b) => a.localeCompare(b, "vi"))];
  if (present.has(EMPTY)) opts.push(EMPTY);
  (st.filters[key] || []).forEach(v => opts.includes(v) || opts.push(v));
  const sel = new Set(st.filters[key] || []);
  const render = (el, term = "") => {
    const n = norm(term);
    const list = opts.filter(o => !n || norm(facetLabel(o)).includes(n));
    $(".pop-list", el).innerHTML = list.map(o => {
      const c = counts.get(o) || 0;
      const lab = key === "status" ? statusBadge(o === EMPTY ? "" : o) || "" : (key === "severity" || key === "level") && o !== EMPTY ? levelBadge(o) : esc(facetLabel(o));
      return `<label class="pop-opt ${c ? "" : "zero"}"><input type="checkbox" value="${esc(o)}" ${sel.has(o) ? "checked" : ""}><span class="lab">${o === EMPTY ? '<i class="muted">(Trống)</i>' : lab}</span><span class="cnt">${c}</span><button type="button" class="only" data-only="${esc(o)}">Chỉ chọn</button></label>`;
    }).join("") || '<div class="muted small" style="padding:10px">Không có giá trị phù hợp</div>';
    $$("input[type=checkbox]", el).forEach(cb => cb.onchange = () => { cb.checked ? sel.add(cb.value) : sel.delete(cb.value); apply(); });
    $$("[data-only]", el).forEach(b => b.onclick = e => { e.preventDefault(); sel.clear(); sel.add(b.dataset.only); apply(); render(el, $(".pop-search input", el).value); });
  };
  const apply = () => { st.filters[key] = [...sel]; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); };
  openPop(anchor, `
    <div class="pop-head">${esc(f.label)}</div>
    ${opts.length > 6 ? `<div class="pop-search">${icon("search", 14)}<input placeholder="Tìm giá trị…"></div>` : '<div class="pop-search hidden"><input></div>'}
    <div class="pop-list"></div>
    <div class="pop-foot"><button class="btn btn-sm btn-ghost" data-clear>Bỏ chọn</button><button class="btn btn-sm btn-ghost" data-invert title="Chọn các giá trị còn lại">Đảo chọn</button><span style="flex:1"></span><button class="btn btn-sm btn-primary" data-done>Xong</button></div>`,
  el => {
    render(el);
    const si = $(".pop-search input", el); si.oninput = () => render(el, si.value); setTimeout(() => si.focus(), 20);
    $("[data-clear]", el).onclick = () => { sel.clear(); apply(); render(el, si.value); };
    $("[data-invert]", el).onclick = () => { const nw = opts.filter(o => !sel.has(o)); sel.clear(); nw.forEach(o => sel.add(o)); apply(); render(el, si.value); };
    $("[data-done]", el).onclick = closePop;
    si.onkeydown = e => { if (e.key === "Enter") { const first = $(".pop-opt input", el); if (first) { first.checked = !first.checked; first.onchange(); } } if (e.key === "Escape") closePop(); };
  }, 300);
}
function paintChipsOnly(kind) {
  const cfg = S.schema.sheets[kind]; if (!cfg.status_field) return;
  const st = listState(kind), base = applyFilters(kind, S.data[kind] || [], "chip"), nOpen = base.filter(r => !isClosed(kind, r)).length;
  const n = { all: base.length, open: nOpen, closed: base.length - nOpen };
  $$("[data-chip]").forEach(b => { b.querySelector(".n").textContent = n[b.dataset.chip]; b.classList.toggle("active", st.chip === b.dataset.chip); });
}

function openDatePop(kind, anchor) {
  const cfg = S.schema.sheets[kind], st = listState(kind);
  const dfs = dateFields(kind), cur = st.dateField || cfg.date_field;
  const base = applyFilters(kind, S.data[kind] || [], "date");
  const countIn = (p, field) => { const r = presetRange(p); return base.filter(x => { const d = parseDT(x.data[field]); return d && d >= r[0] && d <= r[1]; }).length; };
  openPop(anchor, `
    <div class="pop-head">Lọc theo thời gian</div>
    <div class="pop-body">
      <label class="small muted">Cột ngày giờ</label>
      <select class="select" id="dpField" style="height:34px;margin:4px 0 12px">${dfs.map(f => `<option value="${f.key}" ${f.key === cur ? "selected" : ""}>${esc(f.label)}</option>`).join("")}</select>
      <div class="preset-grid" id="dpPresets"></div>
      <div class="small muted" style="margin:12px 0 4px">Khoảng tuỳ chọn <span title="Gõ được: 1/10, 01102026, hôm nay, hqua…">(gõ tắt được)</span></div>
      <div class="row-gap" style="flex-wrap:nowrap"><input class="input" id="dpFrom" placeholder="Từ dd/mm/yyyy" value="${esc(st.preset === "custom" ? st.from : "")}" style="height:34px"><span class="muted">→</span><input class="input" id="dpTo" placeholder="Đến dd/mm/yyyy" value="${esc(st.preset === "custom" ? st.to : "")}" style="height:34px"></div>
      <div class="small" id="dpHint" style="min-height:18px;margin-top:6px;color:var(--text-3)"></div>
    </div>
    <div class="pop-foot"><button class="btn btn-sm btn-ghost" data-clear>Bỏ lọc thời gian</button><span style="flex:1"></span><button class="btn btn-sm btn-primary" data-apply>Áp dụng khoảng</button></div>`,
  el => {
    const field = $("#dpField", el);
    const paintPresets = () => {
      $("#dpPresets", el).innerHTML = DATE_PRESETS.map(([k, l]) => `<button class="preset ${st.preset === k ? "active" : ""}" data-p="${k}">${l}<span class="n">${countIn(k, field.value)}</span></button>`).join("");
      $$("[data-p]", el).forEach(b => b.onclick = () => { st.dateField = field.value; st.preset = b.dataset.p; st.from = st.to = ""; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); closePop(); });
    };
    paintPresets();
    field.onchange = () => { paintPresets(); if (st.preset || st.from || st.to) { st.dateField = field.value; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); } };
    const fi = $("#dpFrom", el), ti = $("#dpTo", el), hint = $("#dpHint", el);
    const preview = () => { const a = fi.value ? smartDate(fi.value) : null, b = ti.value ? smartDate(ti.value) : null;
      hint.innerHTML = (fi.value && !a) || (ti.value && !b) ? '<span style="color:var(--crit)">Chưa hiểu ngày đã nhập</span>' : (a || b) ? `${a ? fmtD(a) : "…"} → ${b ? fmtD(b) : "…"}` : ""; };
    fi.oninput = ti.oninput = preview; preview();
    const applyCustom = () => {
      const a = fi.value ? smartDate(fi.value) : null, b = ti.value ? smartDate(ti.value) : null;
      if ((fi.value && !a) || (ti.value && !b)) return;
      st.dateField = field.value; st.preset = a || b ? "custom" : ""; st.from = a ? fmtD(a) : ""; st.to = b ? fmtD(b) : "";
      changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); closePop();
    };
    $("[data-apply]", el).onclick = applyCustom;
    fi.onkeydown = ti.onkeydown = e => { if (e.key === "Enter") applyCustom(); };
    $("[data-clear]", el).onclick = () => { st.preset = ""; st.from = st.to = ""; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); closePop(); };
  }, 340);
}

function openSpecial(kind, anchor) {
  const st = listState(kind), cfg = S.schema.sheets[kind];
  const avail = Object.entries(SPECIALS).filter(([k]) => (k === "sla_fail" ? kind === "prod" : k === "no_pic" ? !!fieldOf(kind, "pic") : k === "severe" ? !!cfg.level_field : true));
  const base = applyFilters(kind, S.data[kind] || [], "special");
  const tmp = st.special; st.special = "";
  const counts = Object.fromEntries(avail.map(([k, s]) => [k, applyFilters(kind, S.data[kind] || []).filter(r => s.test(r, kind)).length]));
  st.special = tmp;
  openPop(anchor, `<div class="pop-head">Điều kiện đặc biệt</div><div class="pop-list">${avail.map(([k, s]) =>
    `<label class="pop-opt ${counts[k] ? "" : "zero"}"><input type="radio" name="sp" value="${k}" ${st.special === k ? "checked" : ""}><span class="lab">${esc(s.label)}</span><span class="cnt">${counts[k]}</span></label>`).join("")}</div>
    <div class="pop-foot"><button class="btn btn-sm btn-ghost" data-clear>Bỏ điều kiện</button></div>`, el => {
    $$("input[name=sp]", el).forEach(r => r.onchange = () => { st.special = r.value; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); closePop(); });
    $("[data-clear]", el).onclick = () => { st.special = ""; changed(kind, false); paintFacetButtons(kind); paintChipsOnly(kind); closePop(); };
  }, 280);
  void base;
}

function searchHelpHTML(kind) {
  const ex = kind === "prod"
    ? [["capphan:ucx", "Cấu phần chứa “ucx”"], ["ben:viettel", "Bên phát sinh lỗi là Viettel"], ["mucdo:critical -avaya", "Critical nhưng không phải AVAYA"], ["\"gọi ra\"", "Đúng cụm từ “gọi ra”"]]
    : [["pic:thu", "PIC có chữ “Thư” (không cần dấu)"], ["trangthai:\"on hold\"", "Trạng thái On hold"], ["mucdo:major capphan:social", "Major và cấu phần Social"], ["-warning", "Loại trừ các dòng có “warning”"], ["pic:", "Dòng chưa có PIC"]];
  return `<div class="pop-head">Tìm kiếm nâng cao</div><div class="pop-body small" style="color:var(--text-2);line-height:1.6">
    Gõ nhiều từ để tìm dòng chứa <b>tất cả</b> các từ. Không cần gõ dấu.<br>
    <code>trường:giá trị</code> tìm trong một cột · <code>-từ</code> loại trừ · <code>"cụm từ"</code> tìm đúng cụm.
    <div style="margin-top:10px;display:flex;flex-direction:column;gap:4px">${ex.map(([q, d]) => `<a class="ex" data-ex="${esc(q)}"><code>${esc(q)}</code><span>${esc(d)}</span></a>`).join("")}</div>
    <div class="muted" style="margin-top:10px">Tên trường: ${S.schema.sheets[kind].fields.filter(f => FIELD_ALIASES[f.key]).map(f => `<code>${FIELD_ALIASES[f.key][0]}</code>`).join(" ")}</div></div>`;
}

// ---- chế độ xem có sẵn + đã lưu
function builtinViews(kind) {
  const v = [{ name: "Tất cả ticket", st: {} }];
  if (S.schema.sheets[kind].status_field) {
    v.push({ name: "Đang mở", st: { chip: "open" } });
    v.push({ name: "Đang mở · mới nhất trước", st: { chip: "open", sort: "notified_at", dir: -1 } });
    if (fieldOf(kind, "pic")) v.push({ name: "Đang mở · chưa có PIC", st: { chip: "open", special: "no_pic" } });
    v.push({ name: "On hold", st: { filters: { status: ["On hold"] } } });
  }
  if (S.schema.sheets[kind].level_field) v.push({ name: "Blocker / Critical", st: { special: "severe", chip: S.schema.sheets[kind].status_field ? "open" : "all" } });
  if (kind === "prod") { v.push({ name: "Không đạt SLA", st: { special: "sla_fail" } }); v.push({ name: "Sự cố tháng này", st: { preset: "thisMonth" } }); }
  v.push({ name: "Phát sinh 30 ngày qua", st: { preset: "30d" } });
  return v;
}
function applyView(kind, viewSt) {
  const keep = listState(kind).view;
  const st = Object.assign(defaultListState(), JSON.parse(JSON.stringify(viewSt)));
  st.selected = new Set(); if (!viewSt.view) st.view = keep;
  S.list[kind] = st; saveListState(kind); renderList(kind);
}
function openViews(kind, anchor) {
  const saved = JSON.parse(pref.get(`views:${kind}`, "[]"));
  openPop(anchor, `<div class="pop-head">Chế độ xem</div>
    <div class="pop-list">${builtinViews(kind).map((v, i) => `<a class="pop-opt" data-bi="${i}">${icon("filterx", 14)}<span class="lab">${esc(v.name)}</span><span class="cnt" data-cnt-bi="${i}"></span></a>`).join("")}
    ${saved.length ? `<div class="pop-sep">Bộ lọc đã lưu</div>` + saved.map((v, i) => `<a class="pop-opt" data-sv="${i}">${icon("bookmark", 14)}<span class="lab">${esc(v.name)}</span><button type="button" class="only del" data-del="${i}" title="Xoá">${icon("x", 12)}</button></a>`).join("") : ""}</div>
    <div class="pop-foot"><button class="btn btn-sm btn-secondary w100" data-save>${icon("plus", 14)}Lưu bộ lọc hiện tại…</button></div>`, el => {
    // đếm số dòng của từng chế độ xem
    builtinViews(kind).forEach((v, i) => {
      const cur = S.list[kind]; S.list[kind] = Object.assign(defaultListState(), JSON.parse(JSON.stringify(v.st)));
      $(`[data-cnt-bi="${i}"]`, el).textContent = applyFilters(kind, S.data[kind] || []).length; S.list[kind] = cur;
    });
    $$("[data-bi]", el).forEach(a => a.onclick = () => { closePop(); applyView(kind, builtinViews(kind)[+a.dataset.bi].st); });
    $$("[data-sv]", el).forEach(a => a.onclick = e => { if (e.target.closest("[data-del]")) return; closePop(); applyView(kind, saved[+a.dataset.sv].st); toast(`Đã áp dụng “${saved[+a.dataset.sv].name}”`); });
    $$("[data-del]", el).forEach(b => b.onclick = e => { e.stopPropagation(); saved.splice(+b.dataset.del, 1); pref.set(`views:${kind}`, JSON.stringify(saved)); closePop(); openViews(kind, anchor); });
    $("[data-save]", el).onclick = async () => {
      closePop();
      const name = await promptBox("Lưu bộ lọc", "Đặt tên để dùng lại nhanh lần sau:", describeFilters(kind) || "Bộ lọc của tôi");
      if (!name) return;
      const st = listState(kind), o = {}; PERSIST_KEYS.forEach(k => o[k] = st[k]);
      saved.push({ name, st: JSON.parse(JSON.stringify(o)) }); pref.set(`views:${kind}`, JSON.stringify(saved));
      toast(`Đã lưu bộ lọc “${name}”`);
    };
  }, 300);
}
function describeFilters(kind) {
  const st = listState(kind), parts = [];
  if (st.chip !== "all") parts.push(st.chip === "open" ? "Đang mở" : "Đã đóng");
  Object.entries(st.filters).forEach(([k, v]) => v?.length && parts.push(v.map(facetLabel).join("/")));
  if (dateLabel(st)) parts.push(dateLabel(st));
  if (st.special) parts.push(SPECIALS[st.special].label);
  if (st.q) parts.push(`“${st.q}”`);
  return parts.join(" · ");
}
function promptBox(title, label, value) {
  return new Promise(resolve => {
    confirmBox(title, `${esc(label)}<input class="input" id="promptIn" style="margin-top:10px" value="${esc(value)}">`, "Lưu").then(ok => resolve(ok ? (window.__promptVal || "").trim() : null));
    setTimeout(() => { const i = $("#promptIn"); if (!i) return; window.__promptVal = i.value; i.oninput = () => window.__promptVal = i.value; i.onkeydown = e => { if (e.key === "Enter") $("#modalOk").click(); }; i.focus(); i.select(); }, 40);
  });
}

function drawActiveFilters(kind) {
  const st = listState(kind), cfg = S.schema.sheets[kind];
  const items = [];
  Object.entries(st.filters).forEach(([k, vals]) => (vals || []).forEach(v => items.push([`f:${k}:${v}`, `${shortLabel(fieldOf(kind, k))}: ${facetLabel(v)}`])));
  if (dateLabel(st)) items.push(["date", `${shortLabel(fieldOf(kind, st.dateField || cfg.date_field))}: ${dateLabel(st)}`]);
  if (st.special) items.push(["special", SPECIALS[st.special].label]);
  parseQuery(kind, st.q).forEach((t, i) => items.push([`q:${i}`, `${t.neg ? "Không chứa" : "Chứa"}${t.field ? ` (${shortLabel(fieldOf(kind, t.field))})` : ""}: “${t.v || "(trống)"}”`]));
  $("#activeFilters").innerHTML = items.length ? `<div class="active-filters">${items.map(([k, l]) => `<span class="af">${esc(l)}<button data-rm="${esc(k)}" title="Bỏ điều kiện này">${icon("x", 12)}</button></span>`).join("")}
    <button class="btn btn-sm btn-ghost" id="clearAll">${icon("filterx")}Xoá tất cả</button></div>` : "";
  $$("[data-rm]").forEach(b => b.onclick = () => {
    const k = b.dataset.rm;
    if (k.startsWith("f:")) { const [, fk, ...rest] = k.split(":"); const v = rest.join(":"); st.filters[fk] = (st.filters[fk] || []).filter(x => x !== v); }
    else if (k === "date") { st.preset = ""; st.from = st.to = ""; }
    else if (k === "special") st.special = "";
    else if (k.startsWith("q:")) {
      // bỏ đúng 1 điều kiện trong ô tìm kiếm
      const idx = +k.slice(2); const re = /(-?)(?:([\p{L}_]+):)?(?:"([^"]*)"|(\S+))/gu; let m, i = 0, out = [];
      while ((m = re.exec(st.q))) { if (i++ !== idx) out.push(m[0]); }
      st.q = out.join(" "); $("#q").value = st.q; $("#qClear").classList.toggle("hidden", !st.q);
    }
    changed(kind);
  });
  const ca = $("#clearAll"); if (ca) ca.onclick = () => { const v = st.view, size = st.size; S.list[kind] = defaultListState(); Object.assign(S.list[kind], { view: v, size }); saveListState(kind); renderList(kind); };
}

function drawList(kind) {
  drawActiveFilters(kind);
  const st = listState(kind);
  if (st.view === "board") { $("#bulk").innerHTML = ""; return drawBoard(kind); }
  drawTable(kind);
}

function emptyHTML(total) {
  return `<div class="empty"><div class="empty-ico">${icon(total ? "search" : "file")}</div><div class="big">${total ? "Không có ticket nào khớp bộ lọc" : "Chưa có ticket nào"}</div>
    <div>${total ? "Thử bỏ bớt điều kiện lọc." : `Bấm <b>Thêm mới</b> hoặc <a href="#/import">import file Excel</a> để bắt đầu.`}</div></div>`;
}

function drawTable(kind) {
  const cfg = S.schema.sheets[kind], st = S.list[kind];
  const rows = filteredRows(kind);
  const pages = Math.max(1, Math.ceil(rows.length / st.size));
  st.page = Math.min(st.page, pages);
  const pageRows = rows.slice((st.page - 1) * st.size, st.page * st.size);
  const cols = cfg.list_columns.map(k => fieldOf(kind, k));
  const total = (S.data[kind] || []).length;
  $("#resultInfo").textContent = rows.length === total ? `${total} ticket` : `${rows.length} / ${total} ticket`;

  const arrow = k => st.sort === k ? `<span class="arrow">${st.dir > 0 ? "↑" : "↓"}</span>` : "";
  const colLabel = f => shortLabel(f).replace("Thông tin xử lý đã cập nhật mới nhất", "Cập nhật mới nhất");
  const body = $("#listBody");
  if (!rows.length) {
    body.innerHTML = emptyHTML(total);
  } else {
    body.innerHTML = `<div class="table-wrap"><table class="tbl"><thead><tr>
      <th class="chk"><input type="checkbox" id="chkAll" ${pageRows.every(r => st.selected.has(r.id)) ? "checked" : ""} title="Chọn cả trang"></th>
      <th class="stt sortable ${st.sort === "_stt" ? "sorted" : ""}" data-sort="_stt">STT${arrow("_stt")}</th>
      ${cols.map(f => `<th class="sortable ${st.sort === f.key ? "sorted" : ""}" data-sort="${f.key}" title="${esc(f.label)} – bấm để sắp xếp">${esc(colLabel(f))}${arrow(f.key)}</th>`).join("")}
      <th class="actions-col"></th>
    </tr></thead><tbody>
      ${pageRows.map((r, i) => `<tr data-id="${r.id}" class="${st.selected.has(r.id) ? "selected" : ""} ${S.lastSaved === r.id ? "flash" : ""}" style="animation-delay:${Math.min(i, 15) * 15}ms">
        <td class="chk"><input type="checkbox" data-chk="${r.id}" ${st.selected.has(r.id) ? "checked" : ""}></td>
        <td class="stt">${r._stt}</td>
        ${cols.map(f => `<td>${renderCell(kind, f, r.data[f.key] || "", hlTerms(kind, st.q, f.key))}</td>`).join("")}
        <td class="actions-col"><div class="row-actions">
          <button data-act="edit" title="Mở / sửa">${icon("edit")}</button>
          <button data-act="dup" title="Nhân bản">${icon("copy")}</button>
          <button data-act="del" class="del" title="Xoá">${icon("trash")}</button></div></td>
      </tr>`).join("")}
    </tbody></table></div>
    <div class="pager">
      <span>Hiển thị <b>${(st.page - 1) * st.size + 1}–${Math.min(st.page * st.size, rows.length)}</b> / ${rows.length}</span>
      <select class="select filter" id="pageSize" style="min-width:110px">${[25, 50, 100, 500].map(n => `<option value="${n}" ${n === st.size ? "selected" : ""}>${n} / trang</option>`).join("")}</select>
      <span class="spacer"></span>
      <div class="pages">${pagerButtons(st.page, pages)}</div>
    </div>`;
  }
  S.lastSaved = null;
  // bulk bar
  $("#bulk").innerHTML = st.selected.size ? `<div class="bulkbar">${icon("check")}Đã chọn ${st.selected.size} ticket<span style="flex:1"></span>
      <button class="btn btn-sm btn-secondary" id="bulkExport">${icon("sheet")}Xuất Excel</button>
      <button class="btn btn-sm btn-danger-ghost" id="bulkDel">${icon("trash")}Xoá</button>
      <button class="btn btn-sm btn-secondary" id="bulkClear">Bỏ chọn</button></div>` : "";
  if (st.selected.size) {
    $("#bulkClear").onclick = () => { st.selected.clear(); drawTable(kind); };
    $("#bulkExport").onclick = () => exportList(kind, true);
    $("#bulkDel").onclick = () => deleteIds(kind, [...st.selected]);
  }
  if (!rows.length) return;
  $$(".pages button[data-p]").forEach(b => b.onclick = () => { st.page = +b.dataset.p; drawTable(kind); $(".table-wrap").scrollTop = 0; });
  $("#pageSize").onchange = e => { st.size = +e.target.value; st.page = 1; saveListState(kind); drawTable(kind); };
  $$("th[data-sort]").forEach(th => th.onclick = () => {
    const k = th.dataset.sort;
    if (st.sort === k) { if (st.dir === -1) { st.sort = null; st.dir = 1; } else st.dir = -1; } else { st.sort = k; st.dir = 1; }
    saveListState(kind); drawTable(kind);
  });
  const chkAll = $("#chkAll");
  chkAll.onchange = () => { pageRows.forEach(r => chkAll.checked ? st.selected.add(r.id) : st.selected.delete(r.id)); drawTable(kind); };
  $$("tbody tr", body).forEach(tr => tr.onclick = e => {
    const id = +tr.dataset.id;
    const rec = S.data[kind].find(r => r.id === id);
    const act = e.target.closest("[data-act]")?.dataset.act;
    if (act === "dup") return openForm(kind, null, { ...rec.data });
    if (act === "del") return deleteIds(kind, [id]);
    if (e.target.closest(".chk")) {
      const cb = tr.querySelector("[data-chk]");
      if (e.target !== cb) cb.checked = !cb.checked;
      cb.checked ? st.selected.add(id) : st.selected.delete(id);
      return drawTable(kind);
    }
    openForm(kind, rec);
  });
}

function pagerButtons(page, pages) {
  const set = new Set([1, pages, page - 1, page, page + 1].filter(p => p >= 1 && p <= pages));
  const list = [...set].sort((a, b) => a - b);
  let html = `<button data-p="${page - 1}" ${page <= 1 ? "disabled" : ""} title="Trang trước">‹</button>`, prev = 0;
  list.forEach(p => { if (p - prev > 1) html += `<button disabled>…</button>`; html += `<button data-p="${p}" class="${p === page ? "active" : ""}">${p}</button>`; prev = p; });
  return html + `<button data-p="${page + 1}" ${page >= pages ? "disabled" : ""} title="Trang sau">›</button>`;
}

async function deleteIds(kind, ids) {
  if (!await confirmBox("Xoá ticket", `Xoá vĩnh viễn <b>${ids.length}</b> ticket? Thao tác này không thể hoàn tác.`, "Xoá", true)) return;
  await api("/api/tickets/delete", { method: "POST", body: JSON.stringify({ ids }) });
  toast(`Đã xoá ${ids.length} ticket`);
  ids.forEach(id => S.list[kind]?.selected.delete(id));
  await loadKind(kind); renderNav();
  if (S.route === `/list/${kind}`) drawList(kind); else route();
}

// ---- Kanban theo trạng thái (kéo thả để đổi trạng thái)
function drawBoard(kind) {
  const cfg = S.schema.sheets[kind], st = S.list[kind];
  const rows = filteredRows(kind);
  const total = (S.data[kind] || []).length;
  $("#resultInfo").textContent = rows.length === total ? `${total} ticket` : `${rows.length} / ${total} ticket`;
  if (!total) { $("#listBody").innerHTML = emptyHTML(0); return; }
  const sf = cfg.status_field;
  // thứ tự cột: việc cần làm -> đang làm -> chờ -> đã xong
  const order = ["Chưa xử lý", "Đang xử lý", "Đang kiểm tra verify trên UAT", "On hold", "Đã xử lý", "Không phải lỗi ht"];
  const lanes = [...order.filter(o => S.schema.statuses.includes(o)), ...S.schema.statuses.filter(o => !order.includes(o))];
  if (rows.some(r => !r.data[sf])) lanes.unshift("");
  rows.forEach(r => { if (r.data[sf] && !lanes.includes(r.data[sf])) lanes.push(r.data[sf]); });
  const shown = st.chip === "open" ? lanes.filter(l => !S.schema.closed.includes(l)) : st.chip === "closed" ? lanes.filter(l => S.schema.closed.includes(l)) : lanes;
  const sevKey = cfg.level_field;
  $("#listBody").innerHTML = `<div class="board">${shown.map(lane => {
    const items = rows.filter(r => (r.data[sf] || "") === lane);
    return `<div class="lane" data-lane="${esc(lane)}"><div class="lane-head">${lane ? statusBadge(lane) : '<span class="badge">Chưa có trạng thái</span>'}<span class="n">${items.length}</span></div>
      <div class="lane-body">${items.map((r, i) => `<div class="kcard" draggable="true" data-id="${r.id}" style="animation-delay:${Math.min(i, 10) * 25}ms">
        <div class="k-top">${r.data.ticket_id ? `<span class="k-id">${hl(r.data.ticket_id, hlTerms(kind, st.q, "ticket_id"))}</span>` : ""}${sevKey && r.data[sevKey] ? levelBadge(r.data[sevKey]) : ""}${r.data.component || r.data.module ? `<span class="tag">${esc(r.data.component || r.data.module)}</span>` : ""}</div>
        <div class="k-title">${hl(titleOf(kind, r), hlTerms(kind, st.q, cfg.title_field))}</div>
        <div class="k-foot">${r.data.pic ? `<span class="avatar" title="${esc(r.data.pic)}">${esc(initials(r.data.pic))}</span><span>${esc(r.data.pic)}</span>` : ""}<span class="when">${esc(r.data[cfg.date_field] || "")}</span></div>
      </div>`).join("") || '<div class="muted small" style="text-align:center;padding:16px 0">Kéo thẻ vào đây</div>'}</div></div>`;
  }).join("")}</div>`;

  let dragId = null;
  $$(".kcard").forEach(c => {
    c.onclick = () => openForm(kind, S.data[kind].find(r => r.id === +c.dataset.id));
    c.ondragstart = e => { dragId = +c.dataset.id; c.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; };
    c.ondragend = () => c.classList.remove("dragging");
  });
  $$(".lane").forEach(l => {
    l.ondragover = e => { e.preventDefault(); l.classList.add("over"); };
    l.ondragleave = e => { if (!l.contains(e.relatedTarget)) l.classList.remove("over"); };
    l.ondrop = async e => {
      e.preventDefault(); l.classList.remove("over");
      const rec = S.data[kind].find(r => r.id === dragId);
      const to = l.dataset.lane;
      if (!rec || (rec.data[sf] || "") === to) return;
      const data = { ...rec.data, [sf]: to };
      if (S.schema.closed.includes(to) && !data.closed_at) data.closed_at = fmtDT(new Date());
      rec.data = data; drawBoard(kind);
      try { await api(`/api/ticket/${rec.id}`, { method: "PUT", body: JSON.stringify({ ...data, __version: rec.version }) }); toast(`Đã chuyển sang “${to || "Chưa có trạng thái"}”`); await loadKind(kind); renderNav(); }
      catch (err) { toast(err.message, true); await loadKind(kind); drawBoard(kind); }
    };
  });
}

function download(url, body, fallbackName) {
  const opts = body ? { method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "fetch" }, body: JSON.stringify(body) } : {};
  return fetch(url, opts).then(async res => {
    if (!res.ok) throw new Error("Xuất file lỗi");
    const cd = res.headers.get("content-disposition") || "";
    const m = cd.match(/filename\*?=(?:UTF-8'')?"?([^";]+)/i);
    const blob = await res.blob();
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = m ? decodeURIComponent(m[1]) : fallbackName;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
  });
}

function exportList(kind, selectedOnly = false) {
  const st = S.list[kind];
  let rows = filteredRows(kind);
  if (selectedOnly) rows = rows.filter(r => st.selected.has(r.id));
  if (!rows.length) return toast("Không có ticket nào để xuất", true);
  download("/api/export", { kind, ids: rows.map(r => r.id) }, "export.xlsx")
    .then(() => toast(`Đã xuất ${rows.length} ticket ra Excel theo template`)).catch(e => toast(e.message, true));
}

// ------------------------------------------------------------------ form drawer
const F = { kind: null, rec: null, dirty: false, auto: {} };

function fieldHTML(kind, f, v) {
  const id = `f_${f.key}`;
  const all = S.data[kind] || [];
  const label = `<label for="${id}">${esc(f.label)}${f.required ? '<span class="req">*</span>' : ""}${f.auto ? `<span class="auto-tag">${icon("zap")}tự tính</span>` : ""}</label>`;
  const hintText = f.hint || ((f.type === "datetime" || f.type === "date") ? "Gõ tắt được: 8/10 14h05 · hôm nay 9h · bây giờ" : "");
  const hint = f.type === "minutes" ? `<div class="hint conv" data-conv="${f.key}">${convText(v)}</div>${hintText ? `<div class="hint">${esc(hintText)}</div>` : ""}`
    : hintText ? `<div class="hint" data-hint="${f.key}">${esc(hintText)}</div>` : "";
  let input;
  if (f.type === "textarea") {
    input = `<textarea class="input" id="${id}" name="${f.key}" rows="${f.wide ? 3 : 2}">${esc(v)}</textarea>`;
  } else if (f.type === "select") {
    const opts = [...f.options]; if (v && !opts.includes(v)) opts.push(v);
    input = `<select class="select" id="${id}" name="${f.key}"><option value="">— Chọn —</option>${opts.map(o => `<option ${o === v ? "selected" : ""}>${esc(o)}</option>`).join("")}</select>`;
  } else if (f.type === "minutes" || f.type === "number") {
    input = `<div class="input-group addon-group"><input class="input num-input" inputmode="numeric" id="${id}" name="${f.key}" value="${esc(v)}" placeholder="0">${f.type === "minutes" ? '<span class="addon">phút</span>' : ""}</div>`;
  } else if (f.type === "datetime" || f.type === "date") {
    const isDT = f.type === "datetime";
    input = `<div class="input-group"><input class="input dt-input" id="${id}" name="${f.key}" value="${esc(v)}" placeholder="dd/mm/yyyy hh:mm:ss" title="Gõ tắt được: 8/10 14h05 · hôm nay 9h · hqua · bây giờ">
      <button type="button" class="icon-btn" data-pick="${f.key}" title="Chọn từ lịch">${icon("calendar")}</button>
      <button type="button" class="icon-btn" data-now="${f.key}" title="Điền thời điểm hiện tại">${icon("clock")}</button>
      <input type="${isDT ? "datetime-local" : "date"}" step="1" class="dt-hidden" data-hidden="${f.key}" tabindex="-1"></div>`;
  } else {
    const sugg = [...new Set([...(f.options || []), ...(f.type === "combo" || f.type === "percent" || f.type === "duration" ? all.map(r => (r.data[f.key] || "").trim()).filter(s => s && s.length < 60) : [])])];
    if (f.type === "percent") ["100%", "0%"].forEach(s => sugg.includes(s) || sugg.unshift(s));
    input = `<input class="input" id="${id}" name="${f.key}" value="${esc(v)}" ${sugg.length ? `list="dl_${f.key}"` : ""} ${f.type === "percent" ? 'placeholder="100%"' : ""}>
      ${sugg.length ? `<datalist id="dl_${f.key}">${sugg.map(s => `<option value="${esc(s)}">`).join("")}</datalist>` : ""}`;
  }
  return `<div class="field ${f.wide ? "wide" : ""}" data-field="${f.key}">${label}${input}${hint}</div>`;
}

function convText(v) {
  const n = parseFloat(v);
  if (v === "" || v == null || isNaN(n)) return `${icon("clock")}<span>Quy đổi: —</span>`;
  return `${icon("clock")}<span>Quy đổi: <b>${esc(fmtMin(n))}</b></span>`;
}
const formFields = kind => S.schema.sheets[kind].fields.filter(f => !f.virtual);
function setDirty(d) {
  F.dirty = d;
  const meta = $("#drawerMeta");
  meta.classList.toggle("dirty", d);
  meta.innerHTML = `<span class="dot"></span>${d ? "Có thay đổi chưa lưu" : (F.rec ? `Cập nhật ${esc(relTime(F.rec.updated_at))}` : "Ticket mới")}`;
}

function openForm(kind, rec = null, copyFrom = null) {
  const cfg = S.schema.sheets[kind];
  F.kind = kind; F.rec = rec; F.auto = {};
  const data = rec ? rec.data : (copyFrom || {});
  $("#drawerIco").innerHTML = icon(KIND_ICON[kind]);
  $("#drawerCrumb").innerHTML = esc(cfg.label + (rec && rec.data.ticket_id ? ` · ${rec.data.ticket_id}` : "")) +
    (kind === "prod" && rec ? ` <span class="drawer-st" id="drawerSt">${prodStatusBadge(prodStatus(rec.data))}</span>` : "");
  const tt = rec ? titleOf(kind, rec) : "";
  $("#drawerTitle").textContent = rec ? (tt.length > 70 ? tt.slice(0, 70) + "…" : tt) : (copyFrom ? "Nhân bản ticket" : "Thêm ticket mới");
  $("#btnDeleteOne").classList.toggle("hidden", !rec);

  const groups = [];
  formFields(kind).forEach(f => { let g = groups.find(x => x.name === f.group || (!f.group && x.name === "Thông tin bổ sung")); if (!g) groups.push(g = { name: f.group || "Thông tin bổ sung", fields: [] }); g.fields.push(f); });
  $("#drawerTabs").innerHTML = groups.map((g, i) => `<a data-tab="${i}" class="${i === 0 ? "active" : ""}">${esc(g.name)}</a>`).join("");
  const cid0 = rec ? rec.customer_id : (copyFrom?.__customer_id || +pref.get("lastCust", 0) || S.customers.find(c => c.active)?.id);
  const link0 = rec ? rec.link_id : copyFrom?.__link_id;
  $("#ticketForm").innerHTML = groups.map((g, i) => `
    <div class="fs" id="grp${i}"><div class="fs-title"><span class="num">${i + 1}</span>${esc(g.name)}</div>
      <div class="fs-grid">
        ${i === 0 ? relHTML(kind, cid0, link0) : ""}
        ${g.fields.map(f => fieldHTML(kind, f, data[f.key] || "")).join("")}
        ${kind === "prod" && g.name === "SLA" ? `<div class="sla-hint" id="slaHint"></div>` : ""}
      </div></div>`).join("") +
    (kind === "prod" && rec ? relatedBugsHTML(rec) : "") +
    (rec ? `<div class="row-gap"><button type="button" class="btn btn-sm btn-secondary" id="btnDup">${icon("copy")}Nhân bản ticket này</button><span class="muted small">Tạo lúc ${esc(rec.created_at)}</span></div>` : "");

  const form = $("#ticketForm");
  $$("#drawerTabs a").forEach(a => a.onclick = () => { form.scrollTo({ top: $(`#grp${a.dataset.tab}`).offsetTop - 18, behavior: "smooth" }); });
  form.onscroll = () => {
    let cur = 0; $$(".fs", form).forEach((g, i) => { if (g.offsetTop - 60 <= form.scrollTop) cur = i; });
    if (form.scrollTop + form.clientHeight >= form.scrollHeight - 4) cur = groups.length - 1;
    $$("#drawerTabs a").forEach((a, i) => a.classList.toggle("active", i === cur));
  };
  $$("[data-pick]", form).forEach(b => b.onclick = () => {
    const k = b.dataset.pick, hidden = form.querySelector(`[data-hidden="${k}"]`), txt = form.elements[k];
    const d = parseDT(txt.value);
    if (d) hidden.value = hidden.type === "date" ? toLocalInput(d).slice(0, 10) : toLocalInput(d);
    hidden.onchange = () => {
      if (!hidden.value) return;
      const nd = new Date(hidden.type === "date" ? hidden.value + "T00:00" : hidden.value);
      txt.value = fmtDT(nd);
      txt.dispatchEvent(new Event("input", { bubbles: true }));
    };
    try { hidden.showPicker(); } catch { hidden.style.pointerEvents = "auto"; hidden.focus(); hidden.click(); }
  });
  $$("[data-now]", form).forEach(b => b.onclick = () => {
    const k = b.dataset.now, f = fieldOf(kind, k);
    form.elements[k].value = fmtDT(new Date());
    form.elements[k].dispatchEvent(new Event("input", { bubbles: true }));
  });
  $$(".dt-input", form).forEach(inp => {
    const hintEl = form.querySelector(`[data-hint="${inp.name}"]`), base = hintEl?.textContent;
    inp.addEventListener("input", () => {
      if (!hintEl) return;
      const v = inp.value.trim(), d = v && !DT_RE.test(v) ? smartDate(v) : null;
      hintEl.innerHTML = d ? `Sẽ lưu là <b>${fmtDT(d)}</b>` : esc(base);
    });
    inp.addEventListener("blur", () => {
      const v = inp.value.trim(); if (!v) return;
      const d = DT_RE.test(v) ? parseDT(v) : smartDate(v);
      if (d) { const t = fmtDT(d); if (t !== inp.value) { inp.value = t; inp.dispatchEvent(new Event("input", { bubbles: true })); } }
      if (hintEl) hintEl.textContent = base;
    });
  });
  form.oninput = e => {
    setDirty(true);
    const k = e.target.name;
    if (k && fieldOf(kind, k)?.auto && e.isTrusted) delete F.auto[k]; // người dùng tự sửa -> không ghi đè nữa
    if (kind === "prod") autoCalc(false);
    $$("[data-conv]", form).forEach(h => { h.innerHTML = convText(form.elements[h.dataset.conv]?.value); });
    if ($("#drawerSt")) $("#drawerSt").innerHTML = prodStatusBadge(prodStatus(formData()));
    e.target.closest(".field")?.classList.remove("invalid");
  };
  form.onchange = form.oninput;
  if ($("#btnDup")) $("#btnDup").onclick = async () => { if (await guardDirty()) openForm(kind, null, { ...rec.data, __customer_id: rec.customer_id, __link_id: rec.link_id }); };
  const cs = form.elements.__customer_id;
  if (cs && form.elements.__link_id) cs.addEventListener("change", () => { form.elements.__link_id.innerHTML = linkOptions(+cs.value, null); });
  $$("[data-open-ticket]", form).forEach(a => a.onclick = async e => { e.preventDefault(); if (!await guardDirty()) return; const [k, id] = a.dataset.openTicket.split(":"); openForm(k, S.data[k].find(r => r.id === +id)); });
  $$("[data-newbug]", form).forEach(b => b.onclick = async () => { if (!await guardDirty()) return; openForm(b.dataset.newbug, null, { __customer_id: rec.customer_id, __link_id: rec.id }); });
  if (kind === "prod") {
    const calc = computeProd(data);
    Object.keys(calc).forEach(k => { if (!data[k] || data[k] === calc[k]) F.auto[k] = true; });
    autoCalc(false, true);
  }
  setDirty(!!copyFrom);

  $("#drawer").classList.add("open"); $("#drawerBackdrop").classList.add("open");
  $("#drawer").setAttribute("aria-hidden", "false");
  form.scrollTop = 0;
  setTimeout(() => form.querySelector("input:not(.dt-hidden),textarea,select")?.focus({ preventScroll: true }), 320);
}

function computeProd(d, slaList = S.schema.sla) {
  const out = {};
  const rec = parseDT(d.received_at), st = parseDT(d.started_at), fin = parseDT(d.finished_at);
  const full = s => /\d{4}/.test(s || "");
  const okRec = rec && full(d.received_at), okFin = fin && full(d.finished_at);
  if (okRec && okFin && fin >= rec) out.total_time = String(Math.round((fin - rec) / 60000));   // phút
  const sla = slaList.find(x => x.level === d.level);
  if (sla) {
    if (okRec && st && full(d.started_at)) out.sla_response = (st - rec) / 60000 <= sla.response_min ? "100%" : "0%";
    const wa = parseDur(d.workaround_time);
    if (wa != null) out.sla_workaround = wa <= sla.workaround_min ? "100%" : "0%";
    if (okRec && okFin) {
      const used = sla.fix_business ? workingMinutes(rec, fin) : (fin - rec) / 60000;
      out.sla_fix = used <= sla.fix_min ? "100%" : "0%";
    } else if (!d.sla_fix && d.total_time && !isNaN(parseFloat(d.total_time))) out.sla_fix = parseFloat(d.total_time) <= sla.fix_min ? "100%" : "0%";
  }
  return out;
}

function linkOptions(cid, sel) {
  const P = (S.data.prod || []).filter(r => r.customer_id === cid).sort((a, b) => sortKeyDate(b.data.received_at) - sortKeyDate(a.data.received_at));
  return `<option value="">— Không liên kết —</option>` + P.map(p => `<option value="${p.id}" ${p.id === sel ? "selected" : ""}>${esc(linkLabel(p))}${p.data.received_at ? " · " + esc(p.data.received_at.slice(0, 10)) : ""}</option>`).join("");
}
function relHTML(kind, cid, linkId) {
  const opts = S.customers.filter(c => c.active || c.id === cid);
  const cust = `<div class="field" data-field="__customer_id"><label for="f__customer_id">Khách hàng<span class="req">*</span><a class="auto-tag lnk" href="#/customers" title="Quản lý danh mục khách hàng">${icon("building")}danh mục</a></label>
    <select class="select" id="f__customer_id" name="__customer_id"><option value="">— Chọn khách hàng —</option>${opts.map(c => `<option value="${c.id}" ${c.id === cid ? "selected" : ""}>${esc(custName(c))} – ${esc(c.name)}</option>`).join("")}</select>
    <div class="hint">Đổi thông tin khách hàng trong danh mục sẽ tự cập nhật ở mọi nơi.</div></div>`;
  if (kind === "prod") return cust;
  return cust + `<div class="field" data-field="__link_id"><label for="f__link_id">Yêu cầu hỗ trợ liên quan</label>
    <select class="select" id="f__link_id" name="__link_id">${linkOptions(cid, linkId)}</select><div class="hint">Chỉ hiện yêu cầu của khách hàng đã chọn.</div></div>`;
}
function relatedBugsHTML(rec) {
  const B = [...(S.data.vendor || []), ...(S.data.ucx || [])].filter(r => r.link_id === rec.id);
  return `<div class="fs"><div class="fs-title"><span class="num">${icon("link")}</span>Lỗi hãng / UCX liên kết<span class="muted small" style="margin-left:6px">${B.length}</span></div>
    ${B.length ? `<ul class="open-list">${B.map(r => `<li data-open-ticket="${r.kind}:${r.id}"><span class="id">${esc(r.data.ticket_id || S.schema.sheets[r.kind].short)}</span><span class="t">${esc(titleOf(r.kind, r))}</span>${statusBadge(r.data.status)}</li>`).join("")}</ul>` : '<div class="muted small">Chưa có lỗi nào liên kết với yêu cầu này.</div>'}
    <div class="row-gap" style="margin-top:10px"><button type="button" class="btn btn-sm btn-secondary" data-newbug="vendor">${icon("plus")}Tạo lỗi hãng liên kết</button><button type="button" class="btn btn-sm btn-secondary" data-newbug="ucx">${icon("plus")}Tạo lỗi UCX liên kết</button></div></div>`;
}

function formData() {
  const form = $("#ticketForm"), out = {};
  formFields(F.kind).forEach(f => out[f.key] = (form.elements[f.key]?.value ?? "").replace(/\s+$/, ""));
  return out;
}

function autoCalc(force, silent = false) {
  const form = $("#ticketForm");
  const d = formData();
  const calc = computeProd(d);
  for (const [k, v] of Object.entries(calc)) {
    if (force || F.auto[k] || !d[k]) {
      const el = form.elements[k];
      if (!el) continue;
      if (el.value !== v) { el.value = v; if (!silent) { el.classList.remove("auto-flash"); void el.offsetWidth; el.classList.add("auto-flash"); } }
      F.auto[k] = true;
    }
  }
  const sla = S.schema.sla.find(x => x.level === d.level);
  const hint = $("#slaHint");
  if (hint) hint.innerHTML = sla
    ? `${icon("gauge")}<span>SLA <b>${esc(sla.level)}</b>: phản hồi <b>${esc(sla.response)}</b> · workaround <b>${esc(sla.workaround)}</b> · khắc phục <b>${esc(sla.fix)}</b></span>
       <button type="button" class="btn btn-sm btn-secondary" id="btnRecalc" style="margin-left:auto">${icon("zap")}Tính lại</button>`
    : `${icon("gauge")}<span>Chọn cấp độ hỗ trợ để tự tính % SLA theo bảng SLA.</span>`;
  const rb = $("#btnRecalc"); if (rb) rb.onclick = () => { autoCalc(true); setDirty(true); toast("Đã tính lại thời gian & SLA"); };
}

async function guardDirty() {
  if (!F.dirty) return true;
  return confirmBox("Bỏ thay đổi?", "Bạn có thay đổi chưa lưu. Đóng form sẽ mất các thay đổi này.", "Bỏ thay đổi", true);
}
async function closeForm(force = false) {
  if (!force && !await guardDirty()) return;
  $("#drawer").classList.remove("open"); $("#drawerBackdrop").classList.remove("open");
  $("#drawer").setAttribute("aria-hidden", "true");
  F.dirty = false;
  if (S.pendingRefresh) setTimeout(refreshView, 350);
}

async function saveForm() {
  const cfg = S.schema.sheets[F.kind];
  const data = formData();
  const missing = formFields(F.kind).filter(f => f.required && !data[f.key].trim());
  const fail = (keys, msg) => {
    keys.forEach(k => { const el = $(`[data-field="${k}"]`); el.classList.remove("invalid"); void el.offsetWidth; el.classList.add("invalid"); });
    $(`[data-field="${keys[0]}"]`).scrollIntoView({ behavior: "smooth", block: "center" });
    $(`[data-field="${keys[0]}"] .input`)?.focus({ preventScroll: true });
    toast(msg, true);
  };
  const fe = $("#ticketForm").elements;
  if (!fe.__customer_id?.value) return fail(["__customer_id"], "Vui lòng chọn khách hàng");
  if (missing.length) return fail(missing.map(f => f.key), `Vui lòng nhập: ${missing.map(f => f.label).join(", ")}`);
  data.__customer_id = +fe.__customer_id.value;
  if (fe.__link_id) data.__link_id = fe.__link_id.value ? +fe.__link_id.value : null;
  if (F.rec) data.__version = F.rec.version;
  pref.set("lastCust", data.__customer_id);
  const bad = cfg.fields.filter(f => (f.type === "datetime" || f.type === "date") && data[f.key] && /^[\d/:\s.h-]+$/.test(data[f.key]) && !(DT_RE.test(data[f.key]) && parseDT(data[f.key])));
  if (bad.length) return fail(bad.map(f => f.key), "Ngày giờ chưa đúng định dạng dd/mm/yyyy hh:mm:ss");
  const btn = $("#btnSave");
  try {
    btn.disabled = true;
    const isNew = !F.rec;
    const saved = isNew ? await api(`/api/tickets/${F.kind}`, { method: "POST", body: JSON.stringify(data) })
                        : await api(`/api/ticket/${F.rec.id}`, { method: "PUT", body: JSON.stringify(data) });
    toast(isNew ? "Đã thêm ticket mới" : "Đã lưu thay đổi");
    const kind = F.kind;
    S.lastSaved = saved.id;
    await closeForm(true);
    await loadKind(kind);
    if (S.route !== `/list/${kind}` && isNew) location.hash = `/list/${kind}`;
    else if (S.route === `/list/${kind}`) { renderNav(); drawList(kind); }
    else route();
  } catch (e) {
    if (e.status === 409 && e.data?.conflict) {
      if (await confirmBox("Ticket vừa được người khác cập nhật", `${esc(e.message)}<br><br>Thay đổi của bạn chưa được lưu. Bấm <b>Tải bản mới nhất</b> để mở lại ticket với dữ liệu hiện tại.`, "Tải bản mới nhất")) {
        const kind = F.kind, id = F.rec.id;
        await loadAll(); await closeForm(true);
        const fresh = S.data[kind].find(r => r.id === id); if (fresh) openForm(kind, fresh);
      }
    } else if (e.status === 404) { toast(e.message, true); await closeForm(true); await loadAll(); route(true); }
    else toast(e.message, true);
  }
  finally { btn.disabled = false; }
}

// ------------------------------------------------------------------ command palette (Ctrl+K)
function openCmdk() {
  if ($(".cmdk-backdrop")) return;
  const wrap = document.createElement("div");
  wrap.className = "cmdk-backdrop";
  wrap.innerHTML = `<div class="cmdk"><div class="cmdk-input">${icon("search")}<input placeholder="Tìm ticket theo mã, mô tả, PIC… hoặc gõ tên trang" id="cmdkQ"><kbd>Esc</kbd></div>
    <div class="cmdk-list" id="cmdkList"></div>
    <div class="cmdk-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> di chuyển</span><span><kbd>Enter</kbd> mở</span><span><kbd>Esc</kbd> đóng</span></div></div>`;
  document.body.appendChild(wrap);
  const q = $("#cmdkQ"), list = $("#cmdkList");
  const sh = S.schema.sheets;
  const pages = [
    { g: "Trang", ic: "home", t: "Tổng quan", go: () => location.hash = "/dashboard" },
    ...Object.entries(sh).filter(([k]) => k === "prod").map(([k, c]) => ({ g: "Trang", ic: KIND_ICON[k], t: c.label, s: `${(S.data[k] || []).length} ticket`, go: () => location.hash = `/list/${k}` })),
    { g: "Trang", ic: "building", t: "Khách hàng", go: () => location.hash = "/customers" },
    ...S.customers.map(c => ({ g: "Khách hàng", ic: "building", t: `${custName(c)} – ${c.name}`, s: `${c.code}${c.contact_name ? " · " + c.contact_name : ""}`, go: () => location.hash = `/customers/${c.id}` })),
    { g: "Trang", ic: "upload", t: "Import Excel", go: () => location.hash = "/import" },
    { g: "Trang", ic: "gauge", t: "Ngưỡng SLA", go: () => location.hash = "/sla" },
    ...(isAdmin() ? [{ g: "Trang", ic: "sliders", t: "Cấu hình template", go: () => location.hash = "/template" },
                     { g: "Trang", ic: "users", t: "Người dùng", go: () => location.hash = "/users" }] : []),
    { g: "Thao tác", ic: "key", t: "Đổi mật khẩu", go: () => changePassword() },
    ...Object.entries(sh).map(([k, c]) => ({ g: "Thao tác", ic: "plus", t: `Thêm mới: ${c.label}`, go: () => openForm(k) })),
    { g: "Thao tác", ic: "download", t: "Xuất toàn bộ Excel", go: () => $("#btnExportAll").click() },
    { g: "Thao tác", ic: "moon", t: "Đổi giao diện sáng / tối", go: () => toggleTheme() },
  ];
  let items = [], active = 0;
  const draw = () => {
    const terms = norm(q.value.trim()).split(/\s+/).filter(Boolean);
    const pageHits = pages.filter(p => !terms.length || terms.every(t => norm(p.t).includes(t)));
    const tickets = [];
    if (terms.length) Object.entries(sh).forEach(([k, c]) => (S.data[k] || []).forEach(r => {
      if (tickets.length >= 12) return;
      const hay = norm(Object.values(r.data).join(" "));
      if (terms.every(t => hay.includes(t))) tickets.push({ g: "Ticket", ic: KIND_ICON[k], t: titleOf(k, r), s: [c.short, r.data.ticket_id, r.data.status || r.data.level, r.data[c.date_field]].filter(Boolean).join(" · "), go: () => openForm(k, r) });
    }));
    items = [...tickets, ...pageHits];
    if (!terms.length) items = pageHits;
    active = Math.min(active, Math.max(0, items.length - 1));
    let html = "", lastG = "";
    items.forEach((it, i) => {
      if (it.g !== lastG) { html += `<div class="cmdk-group">${it.g}</div>`; lastG = it.g; }
      html += `<div class="cmdk-item ${i === active ? "active" : ""}" data-i="${i}"><span class="ic">${icon(it.ic)}</span><div class="tx"><div>${hl(it.t, q.value)}</div>${it.s ? `<div class="s">${esc(it.s)}</div>` : ""}</div>${i === active ? icon("enter") : ""}</div>`;
    });
    list.innerHTML = html || `<div class="empty" style="padding:30px">Không tìm thấy kết quả</div>`;
    $$(".cmdk-item", list).forEach(el => { el.onmousemove = () => { if (active !== +el.dataset.i) { active = +el.dataset.i; draw(); } }; el.onclick = () => run(+el.dataset.i); });
    list.querySelector(".active")?.scrollIntoView({ block: "nearest" });
  };
  const close = () => wrap.remove();
  const run = i => { const it = items[i]; close(); it && it.go(); };
  q.oninput = () => { active = 0; draw(); };
  q.onkeydown = e => {
    if (e.key === "ArrowDown") { e.preventDefault(); active = Math.min(items.length - 1, active + 1); draw(); }
    else if (e.key === "ArrowUp") { e.preventDefault(); active = Math.max(0, active - 1); draw(); }
    else if (e.key === "Enter") { e.preventDefault(); run(active); }
    else if (e.key === "Escape") { e.stopPropagation(); close(); }
  };
  wrap.onclick = e => { if (e.target === wrap) close(); };
  draw(); q.focus();
}

// ------------------------------------------------------------------ import
function renderImport() {
  setHeader("Công cụ", "Import Excel",
    `<a class="btn btn-secondary" href="/api/template">${icon("file")}Tải file template trống</a>`);
  const sh = S.schema.sheets;
  $("#view").innerHTML = `
  <div class="grid-3-1 stagger">
    <div class="card"><div class="card-head"><h3>Tải lên file Excel</h3></div><div class="card-body" style="display:flex;flex-direction:column;gap:18px">
      <label class="dropzone" id="dz"><input type="file" id="file" accept=".xlsx,.xlsm" hidden>
        <div class="ico">${icon("upload", 24)}</div>
        <div class="strong" id="dzText">Kéo thả file .xlsx vào đây hoặc bấm để chọn</div>
        <div class="muted small" style="margin-top:4px" id="dzSub">Theo template "Thống kê case sự cố" – các sheet ${Object.values(sh).map(c => `<b>${esc(c.sheet.trim())}</b>`).join(", ")}</div>
      </label>
      <div><div class="strong" style="margin-bottom:10px">Sheet cần import</div>
        <div class="checks">${Object.entries(sh).map(([k, c]) => `<label class="check-pill"><input type="checkbox" name="kinds" value="${k}" checked> ${esc(c.label)}</label>`).join("")}</div></div>
      <div><div class="strong" style="margin-bottom:6px">Khách hàng</div>
        <div class="muted small" style="margin-bottom:8px">Nếu file có cột <b>Khách hàng</b>, hệ thống nhận theo tên / mã (chưa có sẽ tự tạo mới trong danh mục). Dòng không ghi khách hàng sẽ gán cho:</div>
        <select class="select" id="impCust" style="max-width:420px">${S.customers.filter(c => c.active).map(c => `<option value="${c.id}">${esc(custName(c))} – ${esc(c.name)}</option>`).join("")}</select></div>
      <div><div class="strong" style="margin-bottom:10px">Cách import</div>
        <div class="radio-cards">
          <label class="radio-card"><input type="radio" name="mode" value="append" checked><span><b>Thêm vào dữ liệu hiện có</b><span class="muted small">Dòng trùng hoàn toàn với ticket đã có sẽ được bỏ qua.</span></span></label>
          <label class="radio-card ${isAdmin() ? "" : "disabled"}" ${isAdmin() ? "" : 'title="Chỉ quản trị viên được dùng"'}><input type="radio" name="mode" value="replace" ${isAdmin() ? "" : "disabled"}><span><b>Thay thế toàn bộ ${isAdmin() ? "" : icon("lock")}</b><span class="muted small">Xoá dữ liệu cũ của các sheet được chọn rồi nạp lại từ file.${isAdmin() ? "" : " Chỉ quản trị viên."}</span></span></label>
        </div></div>
      <div class="row-gap"><button class="btn btn-primary" id="btnImport" disabled>${icon("upload")}Bắt đầu import</button></div>
      <div id="impProg" class="progress hidden"><i></i></div>
      <div id="impResult"></div>
    </div></div>
    <div class="card"><div class="card-head"><h3>Lưu ý khi import</h3></div><div class="card-body">
      <ol class="steps">
        <li>Cột được nhận theo <b>tên tiêu đề</b> ở dòng 1, nên thứ tự cột có thể khác template.</li>
        <li>Ngày giờ đọc theo kiểu Việt Nam và lưu thống nhất dạng <b>dd/mm/yyyy hh:mm:ss</b> (kể cả ô đang để định dạng mm/dd của Excel).</li>
        <li>Cột STT tự đánh lại khi xuất file.</li>
        <li>Xuất Excel dùng lại đúng file template: tiêu đề, màu, độ rộng cột, danh sách chọn và sheet SLA được giữ nguyên.</li>
      </ol>
    </div></div>
  </div>`;
  const file = $("#file"), dz = $("#dz");
  const setFile = f => {
    if (!f) return;
    if (!/\.xls[xm]$/i.test(f.name)) return toast("Chỉ nhận file .xlsx", true);
    dz._file = f; dz.classList.add("has-file");
    $("#dzText").innerHTML = `${esc(f.name)}`; $("#dzSub").textContent = `${Math.round(f.size / 1024)} KB · bấm để chọn file khác`;
    $("#btnImport").disabled = false;
  };
  file.onchange = () => setFile(file.files[0]);
  dz.ondragover = e => { e.preventDefault(); dz.classList.add("drag"); };
  dz.ondragleave = () => dz.classList.remove("drag");
  dz.ondrop = e => { e.preventDefault(); dz.classList.remove("drag"); setFile(e.dataTransfer.files[0]); };
  $("#btnImport").onclick = async () => {
    const mode = document.querySelector("[name=mode]:checked").value;
    const kinds = $$("[name=kinds]:checked").map(x => x.value);
    if (!kinds.length) return toast("Chọn ít nhất 1 sheet", true);
    if (mode === "replace" && !await confirmBox("Thay thế toàn bộ dữ liệu?", `Toàn bộ ticket hiện có của <b>${kinds.map(k => esc(sh[k].label)).join(", ")}</b> sẽ bị xoá và nạp lại từ file.`, "Thay thế", true)) return;
    const fd = new FormData(); fd.append("file", dz._file); fd.append("mode", mode); fd.append("kinds", kinds.join(",")); fd.append("customer_id", $("#impCust").value);
    $("#btnImport").disabled = true; $("#impProg").classList.remove("hidden"); $("#impResult").innerHTML = "";
    try {
      const { summary, new_customers } = await api("/api/import", { method: "POST", body: fd });
      $("#impResult").innerHTML = `<table class="result-table"><tr><th>Sheet</th><th>Số dòng trong file</th><th>Đã thêm</th><th>Bỏ qua (trùng)</th><th></th></tr>
        ${Object.entries(summary).map(([k, v]) => `<tr><td class="strong">${esc(sh[k].label)}</td>${v.found ? `<td>${v.rows}</td><td><span class="badge b-good">+${v.added}</span></td><td>${v.skipped}</td><td><a href="#/list/${k}">Xem →</a></td>` : `<td colspan="4" class="muted">Không tìm thấy sheet trong file</td>`}</tr>`).join("")}</table>` +
        (new_customers?.length ? `<div class="note" style="margin-top:12px">${icon("building")}<span>Đã tự thêm ${new_customers.length} khách hàng mới vào danh mục: <b>${new_customers.map(esc).join(", ")}</b>. Vào menu <a href="#/customers">Khách hàng</a> để bổ sung thông tin.</span></div>` : "");
      await loadAll();
      toast("Import xong");
    } catch (e) { toast(e.message, true); }
    $("#impProg").classList.add("hidden");
    $("#btnImport").disabled = false;
  };
}

// ------------------------------------------------------------------ người dùng hiện tại
function paintUser() {
  const u = S.schema.user;
  $("#userCard").innerHTML = `<div class="avatar">${esc(initials(u.full_name || u.username))}</div>
    <div class="u-info"><div class="u-name" title="${esc(u.full_name || u.username)}">${esc(u.full_name || u.username)}</div>
      <div class="u-role" title="Tên đăng nhập: ${esc(u.username)}">${u.role === "admin" ? `${icon("shield")}Quản trị viên` : "Nhân viên"}</div></div>
    <button class="icon-btn ghost side-ico" id="btnPw" title="Đổi mật khẩu">${icon("key")}</button>
    <a class="icon-btn ghost side-ico" href="/logout" title="Đăng xuất">${icon("logout")}</a>`;
  $("#btnPw").onclick = () => changePassword();
}

async function changePassword(forced = false) {
  const html = `<div class="mform">
    ${forced ? `<div class="note warn">${icon("alert")}<span>Vì lý do bảo mật, vui lòng đổi mật khẩu trước khi sử dụng.</span></div>` : ""}
    <label>Mật khẩu hiện tại<input class="input" type="password" id="pwOld" autocomplete="current-password"></label>
    <label><span>Mật khẩu mới <span class="muted small">(ít nhất 6 ký tự)</span></span><input class="input" type="password" id="pwNew" autocomplete="new-password"></label>
    <label>Nhập lại mật khẩu mới<input class="input" type="password" id="pwNew2" autocomplete="new-password"></label></div>`;
  setTimeout(() => $("#pwOld")?.focus(), 60);
  while (await confirmBox("Đổi mật khẩu", html.replace(/id="pwOld"/, `id="pwOld" value=""`), "Đổi mật khẩu")) {
    const o = $("#pwOld").value, n = $("#pwNew").value, n2 = $("#pwNew2").value;
    try {
      if (n !== n2) throw new Error("Hai lần nhập mật khẩu mới không khớp");
      await api("/api/me/password", { method: "POST", body: JSON.stringify({ old: o, new: n }) });
      S.schema.user.must_change = 0;
      return toast("Đã đổi mật khẩu");
    } catch (e) { toast(e.message, true); }
  }
}

// ------------------------------------------------------------------ Ngưỡng SLA
const UNITS = [["min", "phút", 1], ["hour", "giờ", 60], ["day", "ngày", 1440]];
function splitUnit(m) { m = +m; if (m % 1440 === 0 && m >= 1440) return [m / 1440, "day"]; if (m % 60 === 0 && m >= 60) return [m / 60, "hour"]; return [m, "min"]; }
function durEditor(name, minutes, disabled) {
  const [v, u] = splitUnit(minutes);
  return `<div class="dur-ed"><input class="input" type="number" min="1" step="1" name="${name}_v" value="${v}" ${disabled}>
    <select class="select" name="${name}_u" ${disabled}>${UNITS.map(([k, l]) => `<option value="${k}" ${k === u ? "selected" : ""}>${l}</option>`).join("")}</select></div>`;
}
function renderSLA() {
  const admin = isAdmin();
  setHeader("Công cụ", "Ngưỡng SLA", admin ? `<button class="btn btn-secondary" id="slaReset">${icon("undo")}Khôi phục mặc định</button>
    <button class="btn btn-primary" id="slaSave" disabled>${icon("save")}Lưu &amp; tính lại SLA</button>` : "");
  const sla = S.schema.sla, dis = admin ? "" : "disabled";
  const P = S.data.prod || [];
  $("#view").innerHTML = `<div class="stagger">
  ${admin ? "" : `<div class="note">${icon("lock")}<span>Chỉ quản trị viên được thay đổi ngưỡng SLA. Bạn đang xem ở chế độ chỉ đọc.</span></div>`}
  <div class="sla-impact card" id="slaImpact"></div>
  <form class="card" id="slaForm" style="overflow:auto;margin-bottom:14px" onsubmit="return false"><table class="sla-table sla-edit">
    <thead><tr><th>Cấp độ</th><th>Phản hồi <span class="th-sub">Bắt đầu xử lý − Tiếp nhận</span></th><th>Workaround <span class="th-sub">Thời gian xử lý work around</span></th>
      <th>Khắc phục triệt để <span class="th-sub">Hoàn thành − Tiếp nhận</span></th><th>Số ticket</th></tr></thead>
    <tbody>${sla.map(s => `<tr data-level="${esc(s.level)}"><td>${levelBadge(s.level)}<div class="small muted" style="margin-top:6px;max-width:220px">${esc(s.desc)}</div></td>
      <td>${durEditor("response", s.response_min, dis)}</td><td>${durEditor("workaround", s.workaround_min, dis)}</td>
      <td>${durEditor("fix", s.fix_min, dis)}<label class="check"><input type="checkbox" name="fix_business" ${s.fix_business ? "checked" : ""} ${dis}><span>Chỉ tính ngày làm việc (T2–T6)</span></label></td>
      <td class="lv-count" data-lv="${esc(s.level)}"></td></tr>`).join("")}</tbody></table></form>
  <div class="card"><div class="card-head"><h3>Cách hệ thống tính</h3></div><div class="card-body calc-explain">
    <div><b>${icon("clock")}Tổng thời gian xử lý (phút)</b><span>= Thời gian hoàn thành xử lý sự cố − Thời gian tiếp nhận sự cố. Trên web hiển thị kèm quy đổi ngày / giờ / phút, VD: <code>1.539 phút = 1 ngày 1 giờ 39 phút</code>.</span></div>
    <div><b>${icon("target")}Đạt / không đạt SLA</b><span>Mỗi tiêu chí được chấm 100% (đạt) hoặc 0% (không đạt) theo ngưỡng của cấp độ. Ticket <b>không đạt SLA</b> khi có ít nhất 1 tiêu chí 0%.</span></div>
    <div><b>${icon("refresh")}Khi đổi ngưỡng</b><span>Bấm “Lưu &amp; tính lại SLA” để áp dụng ngưỡng mới cho toàn bộ ticket Production hiện có. Phần xem trước ở trên cho biết kết quả trước khi lưu.</span></div>
  </div></div></div>`;
  const form = $("#slaForm");
  const read = () => sla.map(s => {
    const tr = form.querySelector(`tr[data-level="${CSS.escape(s.level)}"]`);
    const get = n => (+tr.querySelector(`[name=${n}_v]`).value || 0) * UNITS.find(u => u[0] === tr.querySelector(`[name=${n}_u]`).value)[2];
    return { ...s, response_min: get("response"), workaround_min: get("workaround"), fix_min: get("fix"), fix_business: tr.querySelector("[name=fix_business]").checked };
  });
  const tally = list => { const r = { pass: 0, fail: 0, na: 0 }; P.forEach(t => { const d = { ...t.data, ...computeProd(t.data, list) }; r[slaVerdict(d)]++; }); return r; };
  const cur = tally(sla);
  const paint = () => {
    const nl = read(), nw = tally(nl), changedAny = JSON.stringify(nl.map(x => [x.response_min, x.workaround_min, x.fix_min, x.fix_business])) !== JSON.stringify(sla.map(x => [x.response_min, x.workaround_min, x.fix_min, x.fix_business]));
    const delta = (a, b) => a === b ? "" : `<span class="delta ${b > a ? "up" : "down"}">${b > a ? "+" : ""}${b - a}</span>`;
    $("#slaImpact").innerHTML = `<div class="imp-ico">${icon("gauge")}</div>
      <div class="imp-main"><div class="imp-title">${changedAny ? "Xem trước kết quả với ngưỡng mới" : "Kết quả SLA hiện tại"}</div><div class="muted small">${P.length} ticket Production</div></div>
      <div class="imp-n"><span class="tdot sq" style="background:var(--s-pass)"></span>Đạt <b>${nw.pass}</b>${delta(cur.pass, nw.pass)}</div>
      <div class="imp-n"><span class="tdot sq" style="background:var(--s-fail)"></span>Không đạt <b>${nw.fail}</b>${delta(cur.fail, nw.fail)}</div>
      <div class="imp-n"><span class="tdot sq" style="background:var(--s-na)"></span>Chưa đủ dữ liệu <b>${nw.na}</b></div>`;
    $$(".lv-count").forEach(td => { const lv = td.dataset.lv, rs = P.filter(r => r.data.level === lv), cal = rs.map(t => slaVerdict({ ...t.data, ...computeProd(t.data, nl) }));
      td.innerHTML = `<div class="lvc"><b>${rs.length}</b><span class="ok-t">${cal.filter(v => v === "pass").length} đạt</span><span class="bad-t">${cal.filter(v => v === "fail").length} không đạt</span></div>`; });
    if ($("#slaSave")) $("#slaSave").disabled = !changedAny;
  };
  paint();
  form.oninput = form.onchange = paint;
  if (!admin) return;
  const after = async (res, msg) => { S.schema = await api("/api/schema"); await loadKind("prod"); renderSLA(); toast(`${msg} · đã tính lại ${res.recomputed} ticket`); };
  $("#slaSave").onclick = async () => {
    const list = read();
    if (list.some(x => !(x.response_min > 0 && x.workaround_min > 0 && x.fix_min > 0))) return toast("Ngưỡng phải lớn hơn 0", true);
    try { const res = await api("/api/settings/sla", { method: "PUT", body: JSON.stringify({ sla: list }) }); await after(res, "Đã lưu ngưỡng SLA"); } catch (e) { toast(e.message, true); }
  };
  $("#slaReset").onclick = async () => {
    if (!await confirmBox("Khôi phục ngưỡng mặc định", "Đưa ngưỡng SLA về theo bảng SLA gốc của hợp đồng và tính lại toàn bộ ticket?", "Khôi phục")) return;
    try { await after(await api("/api/settings/sla/reset", { method: "POST" }), "Đã khôi phục ngưỡng mặc định"); } catch (e) { toast(e.message, true); }
  };
}

// ------------------------------------------------------------------ Cấu hình template
const colLetter = n => { let s = ""; n++; while (n > 0) { const m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); } return s; };
const T = { kind: "prod", fields: [], orig: "", used: {}, types: {} };
async function renderTemplate(kind) {
  kind = S.schema.sheets[kind] ? kind : T.kind;
  if (T.kind !== kind || !T.fields.length || T.loadedFor !== kind) {
    const r = await api(`/api/settings/template/${kind}`);
    Object.assign(T, { kind, fields: r.fields, orig: JSON.stringify(r.fields), used: r.used, types: r.field_types, sheet: r.sheet, loadedFor: kind });
  }
  if (S.route !== `/template/${kind}` && S.route !== "/template") return;
  setHeader("Quản trị", "Cấu hình template",
    `<button class="btn btn-secondary" id="tplReset">${icon("undo")}Khôi phục mặc định</button>
     <a class="btn btn-secondary" href="/api/template">${icon("download")}Tải template trống</a>
     <button class="btn btn-primary" id="tplAdd">${icon("plus")}Thêm cột</button>`);
  const dirty = () => JSON.stringify(T.fields) !== T.orig;
  const exported = T.fields.filter(f => (!f.virtual || f.relation === "customer") && !f.hidden);
  const typeName = f => f.relation === "customer" ? "Danh mục KH" : f.relation === "link" ? "Liên kết yêu cầu" : f.virtual ? "Tự suy ra" : (T.types[f.type] || f.type);
  const sw = (f, a, title, dis = false) => `<label class="sw ${dis ? "dis" : ""}" title="${title}"><input type="checkbox" data-a="${a}" ${f[a] ? "checked" : ""} ${dis ? "disabled" : ""}><i></i></label>`;
  $("#view").innerHTML = `
  <div class="tpl-top">
    <div class="seg" id="tplKinds">${Object.entries(S.schema.sheets).map(([k, c]) => `<button class="${k === kind ? "active" : ""}" data-k="${k}">${icon(KIND_ICON[k])}${esc(c.label)}</button>`).join("")}</div>
    <div class="muted small">Sheet Excel: <b>${esc(T.sheet.trim())}</b> · ${exported.length + 1} cột xuất ra Excel · ${T.fields.filter(f => f.hidden).length} cột đang ẩn</div>
  </div>
  <div class="card xl-preview"><div class="card-head"><h3>${icon("sheet")} Xem trước tiêu đề file Excel</h3><span class="sub">Kéo thả bên dưới để đổi thứ tự cột</span></div>
    <div class="xl-wrap"><table class="xl"><tr><th class="rn"></th><th>A</th>${exported.map((f, i) => `<th>${colLetter(i + 1)}</th>`).join("")}</tr>
      <tr><td class="rn">1</td><td class="h">STT</td>${exported.map(f => `<td class="h ${f.custom || f.src_col == null ? "new" : ""}" data-k="${f.key}" style="min-width:${Math.max(90, Math.min(260, (f.width || 16) * 7))}px">${esc(f.header || f.label)}</td>`).join("")}</tr>
      <tr><td class="rn">2</td><td>1</td>${exported.map(f => `<td class="muted">${esc(f.type === "select" && f.options?.length ? f.options[0] + " ▾" : f.type === "datetime" ? "dd/mm/yyyy hh:mm:ss" : f.type === "minutes" ? "0" : "")}</td>`).join("")}</tr></table></div></div>
  <div class="card"><div class="tpl-head"><span></span><span>Cột</span><span>Kiểu dữ liệu</span><span title="Hiện thành cột trong bảng danh sách">Danh sách</span><span title="Có nút lọc nhanh">Bộ lọc</span><span>Bắt buộc</span><span>Hiển thị</span><span></span></div>
    <ul class="tpl-list" id="tplList">${T.fields.map((f, i) => `<li class="tpl-row ${f.hidden ? "is-hidden" : ""}" draggable="true" data-i="${i}">
      <span class="grip" title="Kéo để đổi thứ tự">${icon("grip")}</span>
      <div class="tpl-name"><div class="t">${esc(f.label)}${f.custom ? '<span class="pill new">Cột mới</span>' : ""}${f.relation === "customer" ? '<span class="pill new">Liên kết danh mục · có trong Excel</span>' : f.virtual ? '<span class="pill">Chỉ trên web</span>' : ""}${f.auto ? `<span class="pill auto">${icon("zap")}tự tính</span>` : ""}</div>
        <div class="s">${f.virtual ? esc(f.hint || "") : `Excel: “${esc((f.header || f.label).replace(/\n/g, " "))}”`}${T.used[f.key] ? ` · ${T.used[f.key]} ticket có dữ liệu` : ""}</div></div>
      <span class="tag">${esc(typeName(f))}</span>
      ${sw(f, "in_list", "Hiện trên bảng danh sách")}${sw(f, "filter", "Có trong bộ lọc nhanh", !["select", "combo"].includes(f.type))}${sw(f, "required", "Bắt buộc nhập", !!f.virtual || !!f.auto)}
      <button class="icon-btn ghost" data-act="hide" title="${f.hidden ? "Đang ẩn – bấm để hiện" : "Ẩn cột (giữ dữ liệu)"}">${icon(f.hidden ? "eyeoff" : "eye")}</button>
      <span class="row-acts"><button class="icon-btn ghost" data-act="up" title="Lên">${icon("up")}</button><button class="icon-btn ghost" data-act="down" title="Xuống">${icon("down")}</button>
        <button class="icon-btn ghost" data-act="edit" title="Sửa cột" ${f.virtual ? "disabled" : ""}>${icon("edit")}</button>
        <button class="icon-btn ghost danger" data-act="del" title="${f.custom ? "Xoá cột" : "Cột gốc của template không xoá được – có thể ẩn"}" ${f.custom ? "" : "disabled"}>${icon("trash")}</button></span>
    </li>`).join("")}</ul></div>
  <div class="savebar ${dirty() ? "show" : ""}" id="tplBar"><span>${icon("alert")}Bạn có thay đổi chưa lưu</span>
    <button class="btn btn-secondary" id="tplUndo">Huỷ thay đổi</button><button class="btn btn-primary" id="tplSave">${icon("save")}Lưu cấu hình</button></div>`;
  const rerender = () => renderTemplate(kind);
  $$("#tplKinds button").forEach(b => b.onclick = async () => { if (dirty() && !await confirmBox("Bỏ thay đổi?", "Cấu hình chưa lưu sẽ bị bỏ.", "Bỏ thay đổi", true)) return; T.loadedFor = null; location.hash = `/template/${b.dataset.k}`; });
  $$("#tplList [data-a]").forEach(cb => cb.onchange = () => { T.fields[+cb.closest("li").dataset.i][cb.dataset.a] = cb.checked; rerender(); });
  $$("#tplList [data-act]").forEach(b => b.onclick = async () => {
    const i = +b.closest("li").dataset.i, f = T.fields[i], act = b.dataset.act;
    if (act === "hide") f.hidden = !f.hidden;
    if (act === "up" && i > 0) T.fields.splice(i - 1, 0, T.fields.splice(i, 1)[0]);
    if (act === "down" && i < T.fields.length - 1) T.fields.splice(i + 1, 0, T.fields.splice(i, 1)[0]);
    if (act === "edit") { if (!await editColumn(f)) return; }
    if (act === "del") {
      if (!await confirmBox("Xoá cột", `Xoá cột <b>${esc(f.label)}</b> khỏi template?${T.used[f.key] ? `<br><br>Có <b>${T.used[f.key]}</b> ticket đang có dữ liệu ở cột này. Dữ liệu vẫn được giữ trong hệ thống, nếu thêm lại cột cùng mã sẽ hiện lại.` : ""}`, "Xoá cột", true)) return;
      T.fields.splice(i, 1);
    }
    rerender();
  });
  // kéo thả
  let dragI = null;
  $$("#tplList li").forEach(li => {
    li.ondragstart = e => { dragI = +li.dataset.i; li.classList.add("dragging"); e.dataTransfer.effectAllowed = "move"; };
    li.ondragend = () => { li.classList.remove("dragging"); $$("#tplList li").forEach(x => x.classList.remove("drop-above", "drop-below")); };
    li.ondragover = e => { e.preventDefault(); const r = li.getBoundingClientRect(), below = e.clientY > r.top + r.height / 2; li.classList.toggle("drop-below", below); li.classList.toggle("drop-above", !below); };
    li.ondragleave = () => li.classList.remove("drop-above", "drop-below");
    li.ondrop = e => { e.preventDefault(); const to0 = +li.dataset.i + (li.classList.contains("drop-below") ? 1 : 0); if (dragI == null) return;
      const [it] = T.fields.splice(dragI, 1); T.fields.splice(to0 > dragI ? to0 - 1 : to0, 0, it); dragI = null; rerender(); };
  });
  $("#tplAdd").onclick = async () => {
    const f = { key: "", label: "", header: "", type: "text", options: [], group: "Thông tin bổ sung", in_list: true, filter: false, required: false, hidden: false, custom: true, width: 18 };
    if (!await editColumn(f, true)) return;
    T.fields.push(f); rerender();
    setTimeout(() => { const li = $("#tplList li:last-child"); li?.scrollIntoView({ behavior: "smooth", block: "center" }); li?.classList.add("flash"); }, 50);
  };
  $("#tplUndo").onclick = () => { T.fields = JSON.parse(T.orig); rerender(); };
  $("#tplSave").onclick = async () => {
    try {
      const r = await api(`/api/settings/template/${kind}`, { method: "PUT", body: JSON.stringify({ fields: T.fields }) });
      T.fields = r.fields; T.orig = JSON.stringify(r.fields);
      S.schema = await api("/api/schema"); await loadKind(kind);
      Object.keys(S.list).forEach(k => delete S.list[k]);
      toast("Đã lưu cấu hình template – form nhập liệu và file Excel đã cập nhật"); rerender();
    } catch (e) { toast(e.message, true); }
  };
  $("#tplReset").onclick = async () => {
    if (!await confirmBox("Khôi phục template mặc định", `Đưa cột của <b>${esc(S.schema.sheets[kind].label)}</b> về đúng template gốc? Các cột tự thêm sẽ bị gỡ khỏi template (dữ liệu vẫn được giữ).`, "Khôi phục", true)) return;
    const r = await api(`/api/settings/template/${kind}/reset`, { method: "POST" });
    T.fields = r.fields; T.orig = JSON.stringify(r.fields); S.schema = await api("/api/schema"); await loadKind(kind); toast("Đã khôi phục template mặc định"); rerender();
  };
}

function slugKey(label) {
  const base = norm(label).replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "").slice(0, 30) || "cot";
  let k = "c_" + base, n = 2;
  while (T.fields.some(f => f.key === k)) k = `c_${base}_${n++}`;
  return k;
}
async function editColumn(f, isNew = false) {
  const groups = [...new Set(T.fields.map(x => x.group).filter(Boolean))];
  const typeLocked = !isNew && !f.custom;
  const html = `<div class="mform grid2">
    <label class="span2">Tên cột (hiển thị trên web)<input class="input" id="cLabel" value="${esc(f.label)}" placeholder="VD: Mã yêu cầu khách hàng"></label>
    <label class="span2">Tiêu đề cột trong file Excel<textarea class="input" id="cHeader" rows="2" placeholder="Để trống = giống tên cột">${esc(f.header && f.header !== f.label ? f.header : "")}</textarea></label>
    <label>Kiểu dữ liệu<select class="select" id="cType" ${typeLocked ? "disabled" : ""}>${Object.entries(T.types).map(([k, l]) => `<option value="${k}" ${k === f.type ? "selected" : ""}>${esc(l)}</option>`).join("")}</select></label>
    <label>Nhóm trên form<input class="input" id="cGroup" list="dlGroups" value="${esc(f.group || "")}"><datalist id="dlGroups">${groups.map(g => `<option value="${esc(g)}">`).join("")}</datalist></label>
    <label class="span2" id="cOptsWrap"><span>Các lựa chọn <span class="muted small">(mỗi dòng một giá trị)</span></span><textarea class="input" id="cOpts" rows="4">${esc((f.options || []).join("\n"))}</textarea></label>
    <label>Độ rộng cột Excel<input class="input" type="number" id="cWidth" min="6" max="120" value="${f.width ? Math.round(f.width) : ""}" placeholder="tự động"></label>
    <label>Gợi ý khi nhập<input class="input" id="cHint" value="${esc(f.hint || "")}" ${typeLocked ? "disabled" : ""}></label>
    ${typeLocked ? `<p class="muted small span2" style="margin:0">${icon("lock")} Cột gốc của template: không đổi được kiểu dữ liệu để đảm bảo import/export đúng.</p>` : ""}
  </div>`;
  const sync = () => { const t = $("#cType").value; $("#cOptsWrap").classList.toggle("hidden", !["select", "combo"].includes(t)); };
  setTimeout(() => { $("#cType").onchange = sync; sync(); $("#cLabel").focus(); }, 30);
  while (await confirmBox(isNew ? "Thêm cột mới" : `Sửa cột “${f.label}”`, html, isNew ? "Thêm cột" : "Cập nhật", false, true)) {
    const label = $("#cLabel").value.trim();
    if (!label) { toast("Vui lòng nhập tên cột", true); continue; }
    if (T.fields.some(x => x !== f && norm(x.label) === norm(label))) { toast("Đã có cột trùng tên", true); continue; }
    f.label = label;
    f.header = $("#cHeader").value.trim() || label;
    if (!typeLocked) { f.type = $("#cType").value; f.hint = $("#cHint").value.trim(); }
    f.group = $("#cGroup").value.trim() || "Thông tin bổ sung";
    f.options = ["select", "combo"].includes(f.type) ? $("#cOpts").value.split("\n").map(s => s.trim()).filter(Boolean) : (typeLocked ? f.options : []);
    f.width = +$("#cWidth").value || null;
    if (!["select", "combo"].includes(f.type)) f.filter = false;
    if (isNew) f.key = slugKey(label);
    return true;
  }
  return false;
}

// ------------------------------------------------------------------ Người dùng
async function renderUsers() {
  setHeader("Quản trị", "Người dùng", `<button class="btn btn-secondary" id="uBackup" title="Tải bản sao lưu toàn bộ database">${icon("save")}Sao lưu dữ liệu</button><button class="btn btn-primary" id="uAdd">${icon("plus")}Thêm người dùng</button>`);
  $("#uBackup").onclick = () => download("/api/admin/backup", null, "tickets_backup.db").then(() => toast("Đã tải bản sao lưu database")).catch(e => toast(e.message, true));
  const users = await api("/api/users");
  if (S.route !== "/users") return;
  const me = S.schema.user;
  $("#view").innerHTML = `<div class="card stagger"><div class="table-wrap"><table class="tbl users-tbl">
    <thead><tr><th>Người dùng</th><th>Vai trò</th><th>Trạng thái</th><th>Đăng nhập gần nhất</th><th>Ngày tạo</th><th></th></tr></thead>
    <tbody>${users.map(u => `<tr data-id="${u.id}"><td><div class="row-gap" style="flex-wrap:nowrap"><span class="avatar">${esc(initials(u.full_name || u.username))}</span>
        <div><div class="strong">${esc(u.full_name || u.username)}${u.id === me.id ? ' <span class="pill">Bạn</span>' : ""}</div><div class="muted small">${esc(u.username)}</div></div></div></td>
      <td>${u.role === "admin" ? `<span class="badge b-info">Quản trị viên</span>` : `<span class="badge">Nhân viên</span>`}</td>
      <td>${u.active ? `<span class="badge b-good">Hoạt động</span>` : `<span class="badge b-crit">Đã khoá</span>`}${u.must_change ? ' <span class="pill" title="Người dùng phải đổi mật khẩu ở lần đăng nhập tới">Chờ đổi mật khẩu</span>' : ""}</td>
      <td class="mono small">${esc(u.last_login || "—")}</td><td class="mono small">${esc(u.created_at)}</td>
      <td><div class="row-gap" style="flex-wrap:nowrap;justify-content:flex-end"><button class="btn btn-sm btn-secondary" data-u="edit">${icon("edit")}Sửa</button>
        <button class="btn btn-sm btn-secondary" data-u="pw">${icon("key")}Đặt lại mật khẩu</button>
        ${u.id === me.id ? "" : `<button class="icon-btn ghost danger" data-u="del" title="Xoá">${icon("trash")}</button>`}</div></td></tr>`).join("")}</tbody></table></div></div>
  <div class="note" style="margin-top:14px">${icon("shield")}<span><b>Quản trị viên</b>: toàn quyền, cài đặt ngưỡng SLA, cấu hình template, quản lý người dùng, import “thay thế toàn bộ”. <b>Nhân viên</b>: xem, thêm, sửa, xoá ticket, import thêm mới, xuất Excel.</span></div>`;
  const form = (u = {}) => `<div class="mform grid2">
    <label>Tên đăng nhập<input class="input" id="uName" value="${esc(u.username || "")}" ${u.id ? "disabled" : ""} placeholder="vd: nguyenvana"></label>
    <label>Họ tên<input class="input" id="uFull" value="${esc(u.full_name || "")}"></label>
    <label>Vai trò<select class="select" id="uRole"><option value="user">Nhân viên</option><option value="admin" ${u.role === "admin" ? "selected" : ""}>Quản trị viên</option></select></label>
    ${u.id ? `<label>Trạng thái<select class="select" id="uActive"><option value="1">Hoạt động</option><option value="0" ${u.active ? "" : "selected"}>Khoá tài khoản</option></select></label>`
           : `<label>Mật khẩu ban đầu<input class="input" id="uPw" type="text" value="${Math.random().toString(36).slice(2, 10)}"></label>`}
    ${u.id ? "" : `<p class="muted small span2" style="margin:0">Người dùng sẽ được yêu cầu đổi mật khẩu ở lần đăng nhập đầu tiên.</p>`}</div>`;
  $("#uAdd").onclick = async () => {
    setTimeout(() => $("#uName")?.focus(), 40);
    while (await confirmBox("Thêm người dùng", form(), "Tạo tài khoản", false, true)) {
      try { await api("/api/users", { method: "POST", body: JSON.stringify({ username: $("#uName").value.trim(), full_name: $("#uFull").value, role: $("#uRole").value, password: $("#uPw").value }) });
        toast("Đã tạo tài khoản"); return renderUsers(); } catch (e) { toast(e.message, true); }
    }
  };
  $$("[data-u]").forEach(b => b.onclick = async () => {
    const u = users.find(x => x.id === +b.closest("tr").dataset.id), act = b.dataset.u;
    try {
      if (act === "edit") {
        if (!await confirmBox(`Sửa người dùng ${u.username}`, form(u), "Lưu", false, true)) return;
        await api(`/api/users/${u.id}`, { method: "PUT", body: JSON.stringify({ full_name: $("#uFull").value, role: $("#uRole").value, active: $("#uActive").value === "1" }) });
        toast("Đã cập nhật");
        if (u.id === me.id) { S.schema = await api("/api/schema"); paintUser(); renderNav(); }
      }
      if (act === "pw") {
        const pw = await promptBox(`Đặt lại mật khẩu cho ${u.username}`, "Mật khẩu mới (ít nhất 6 ký tự). Người dùng sẽ phải đổi lại khi đăng nhập.", Math.random().toString(36).slice(2, 10));
        if (!pw) return;
        await api(`/api/users/${u.id}`, { method: "PUT", body: JSON.stringify({ password: pw }) });
        toast(`Đã đặt lại mật khẩu cho ${u.username}`);
      }
      if (act === "del") {
        if (!await confirmBox("Xoá người dùng", `Xoá tài khoản <b>${esc(u.username)}</b>? Ticket do người này tạo vẫn được giữ nguyên.`, "Xoá", true)) return;
        await api(`/api/users/${u.id}`, { method: "DELETE" }); toast("Đã xoá người dùng");
      }
      renderUsers();
    } catch (e) { toast(e.message, true); }
  });
}

// ------------------------------------------------------------------ Khách hàng
const CUST_FORM = [["code", "Mã khách hàng", "VD: BIDV", true], ["short_name", "Tên viết tắt", "Hiển thị trên danh sách, Excel"], ["name", "Tên đầy đủ", "", true, true],
  ["contact_name", "Người liên hệ"], ["phone", "Điện thoại"], ["email", "Email"], ["contract_no", "Số hợp đồng"], ["address", "Địa chỉ", "", false, true], ["note", "Ghi chú", "", false, true]];
function custStats(c) {
  const P = (S.data.prod || []).filter(r => r.customer_id === c.id), B = [...(S.data.vendor || []), ...(S.data.ucx || [])].filter(r => r.customer_id === c.id);
  const v = P.map(r => slaVerdict(r.data)), pass = v.filter(x => x === "pass").length, fail = v.filter(x => x === "fail").length;
  const last = P.map(r => parseDT(r.data.received_at)).filter(Boolean).sort((a, b) => b - a)[0];
  return { P, B, open: P.filter(r => r.data._status !== PROD_ST[2]).length, bOpen: B.filter(r => !isClosed(r.kind, r)).length, pass, fail,
           rate: pass + fail ? Math.round(pass / (pass + fail) * 1000) / 10 : null, last };
}
async function editCustomer(c = null) {
  const v = k => esc(c ? c[k] || "" : "");
  const html = `<div class="mform grid2">${CUST_FORM.map(([k, l, ph, req, span]) => `<label class="${span ? "span2" : ""}"><span>${l}${req ? ' <span class="req">*</span>' : ""}</span>
      ${k === "note" || k === "address" ? `<textarea class="input" id="cf_${k}" rows="2" placeholder="${esc(ph || "")}">${v(k)}</textarea>` : `<input class="input" id="cf_${k}" value="${v(k)}" placeholder="${esc(ph || "")}">`}</label>`).join("")}
    ${c ? `<label class="span2 check"><input type="checkbox" id="cf_active" ${c.active ? "checked" : ""}><span>Đang hợp tác (bỏ chọn để ngừng: không chọn được khi tạo ticket mới, dữ liệu cũ giữ nguyên)</span></label>` : ""}
    ${c ? `<p class="muted small span2" style="margin:0">${icon("refresh")} Đổi tên / mã sẽ tự cập nhật trên mọi danh sách, dashboard và file Excel xuất ra.</p>` : ""}</div>`;
  setTimeout(() => $("#cf_code")?.focus(), 40);
  while (await confirmBox(c ? `Sửa khách hàng ${custName(c)}` : "Thêm khách hàng", html, c ? "Lưu" : "Thêm khách hàng", false, true)) {
    const body = Object.fromEntries(CUST_FORM.map(([k]) => [k, $(`#cf_${k}`).value]));
    if (c) body.active = $("#cf_active").checked;
    try {
      const saved = await api(c ? `/api/customers/${c.id}` : "/api/customers", { method: c ? "PUT" : "POST", body: JSON.stringify(body) });
      toast(c ? "Đã cập nhật khách hàng – mọi màn hình đã đồng bộ" : "Đã thêm khách hàng");
      await syncNow();
      return saved;
    } catch (e) { toast(e.message, true); }
  }
  return null;
}
async function deleteCustomer(c) {
  const st = custStats(c), n = (c.counts?.prod || 0) + (c.counts?.vendor || 0) + (c.counts?.ucx || 0);
  const others = S.customers.filter(x => x.id !== c.id);
  const html = n ? `Khách hàng <b>${esc(custName(c))}</b> đang có <b>${n}</b> ticket (${st.P.length} yêu cầu hỗ trợ, ${st.B.length} lỗi hãng/UCX).
      Để dữ liệu luôn toàn vẹn, các ticket này phải được chuyển sang khách hàng khác trước khi xoá.
      <div class="mform"><label>Chuyển toàn bộ ticket sang<select class="select" id="moveTo">${others.map(o => `<option value="${o.id}">${esc(custName(o))} – ${esc(o.name)}</option>`).join("")}</select></label></div>`
    : `Xoá khách hàng <b>${esc(custName(c))}</b>? Khách hàng này chưa có ticket nào.`;
  if (n && !others.length) return toast("Cần có ít nhất 1 khách hàng khác để chuyển ticket sang", true);
  if (!await confirmBox("Xoá khách hàng", html, n ? "Chuyển ticket & xoá" : "Xoá", true)) return false;
  try {
    await api(`/api/customers/${c.id}`, { method: "DELETE", body: JSON.stringify(n ? { move_to: +$("#moveTo").value } : {}) });
    toast(n ? `Đã chuyển ${n} ticket và xoá khách hàng` : "Đã xoá khách hàng"); await syncNow(); return true;
  } catch (e) { toast(e.message, true); return false; }
}

function renderCustomers() {
  setHeader("Quản lý", "Khách hàng", `<button class="btn btn-primary" id="cAdd">${icon("plus")}Thêm khách hàng</button>`);
  $("#cAdd").onclick = async () => { const c = await editCustomer(); if (c) location.hash = `/customers/${c.id}`; };
  const q = S.custQ || "";
  const rows = S.customers.map(c => ({ c, s: custStats(c) }));
  const totP = rows.reduce((a, r) => a + r.s.P.length, 0);
  $("#view").innerHTML = `
  <div class="kpis stagger" style="grid-template-columns:repeat(auto-fit,minmax(200px,1fr))">
    <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Khách hàng</span><span class="kpi-ico">${icon("users")}</span></div><div class="kpi-value">${S.customers.length}</div><div class="kpi-sub">${S.customers.filter(c => c.active).length} đang hợp tác</div></div>
    <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Yêu cầu hỗ trợ</span><span class="kpi-ico">${icon("server")}</span></div><div class="kpi-value">${totP}</div><div class="kpi-sub">${rows.reduce((a, r) => a + r.s.open, 0)} đang mở</div></div>
    <div class="card kpi"><div class="kpi-top"><span class="kpi-label">Lỗi hãng & UCX đang mở</span><span class="kpi-ico">${icon("box")}</span></div><div class="kpi-value">${rows.reduce((a, r) => a + r.s.bOpen, 0)}</div><div class="kpi-sub">trên ${rows.reduce((a, r) => a + r.s.B.length, 0)} lỗi</div></div>
  </div>
  <div class="card stagger"><div class="toolbar"><div class="search">${icon("search")}<input class="input" id="cq" placeholder="Tìm theo mã, tên, người liên hệ, email…" value="${esc(q)}"></div><span style="flex:1"></span><span class="muted small" id="cInfo"></span></div>
    <div class="table-wrap"><table class="tbl cust-tbl"><thead><tr><th>Khách hàng</th><th>Liên hệ</th><th class="num">Yêu cầu hỗ trợ</th><th class="num">Đang mở</th><th class="num">Lỗi hãng/UCX mở</th><th>Tỷ lệ đạt SLA</th><th>Yêu cầu gần nhất</th><th></th></tr></thead>
    <tbody id="cBody"></tbody></table></div></div>`;
  const draw = () => {
    const terms = norm($("#cq").value).split(/\s+/).filter(Boolean);
    const list = rows.filter(({ c }) => terms.every(t => norm([c.code, c.name, c.short_name, c.contact_name, c.email, c.phone, c.contract_no].join(" ")).includes(t)));
    $("#cInfo").textContent = `${list.length} / ${rows.length} khách hàng`;
    $("#cBody").innerHTML = list.length ? list.map(({ c, s }) => `<tr data-cid="${c.id}" class="${c.active ? "" : "inactive"}">
      <td><div class="cust-cell"><span class="cust-av">${esc(initials(c.short_name || c.name))}</span><div><div class="strong">${hl(custName(c), $("#cq").value)} <span class="tag">${hl(c.code, $("#cq").value)}</span>${c.active ? "" : ' <span class="pill">Ngừng hợp tác</span>'}</div><div class="muted small clamp1">${hl(c.name, $("#cq").value)}</div></div></div></td>
      <td>${c.contact_name || c.email || c.phone ? `<div>${esc(c.contact_name || "—")}</div><div class="muted small">${esc([c.phone, c.email].filter(Boolean).join(" · "))}</div>` : '<span class="muted">—</span>'}</td>
      <td class="num strong">${s.P.length}</td><td class="num">${s.open ? `<span class="badge b-warn">${s.open}</span>` : '<span class="muted">0</span>'}</td>
      <td class="num">${s.bOpen ? `<span class="badge b-crit">${s.bOpen}</span>` : '<span class="muted">0</span>'}</td>
      <td>${s.rate == null ? '<span class="muted">—</span>' : `<div class="rate"><div class="meter"><i style="width:${s.rate}%"></i></div><b>${s.rate}%</b></div>`}</td>
      <td class="mono small">${s.last ? fmtD(s.last) : "—"}</td>
      <td class="nowrap">${icon("arrowr")}</td></tr>`).join("") : `<tr><td colspan="8">${emptyHTML(rows.length)}</td></tr>`;
    $$("#cBody tr[data-cid]").forEach(tr => tr.onclick = () => location.hash = `/customers/${tr.dataset.cid}`);
  };
  $("#cq").oninput = () => { S.custQ = $("#cq").value; draw(); };
  draw();
}

function miniTable(kind, rows) {
  if (!rows.length) return `<div class="empty-sm muted">${icon("check")}<span>Chưa có ticket</span></div>`;
  const cols = kind === "prod" ? ["req_type", "_status", "description", "received_at", "total_time", "level"] : ["ticket_id", "severity", "title", "detail", "_link", "notified_at", "status"];
  const fs = cols.map(k => fieldOf(kind, k)).filter(Boolean).filter(f => !(kind !== "prod" && f.key === "title" && !rows.some(r => r.data.title)));
  return `<div class="table-wrap" style="max-height:none"><table class="tbl"><thead><tr>${fs.map(f => `<th>${esc(shortLabel(f))}</th>`).join("")}</tr></thead><tbody>
    ${rows.map(r => `<tr data-open="${kind}:${r.id}">${fs.map(f => `<td>${renderCell(kind, f, r.data[f.key] || "", "")}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
}
function renderCustomer(id) {
  const c = custById(+id);
  if (!c) { setHeader("Khách hàng", "Không tìm thấy"); $("#view").innerHTML = `<div class="card">${emptyHTML(1)}</div>`; return; }
  setHeader(`<a href="#/customers">Khách hàng</a> / ${esc(c.code)}`, custName(c),
    `<button class="btn btn-secondary" id="cExport">${icon("sheet")}Xuất Excel của KH</button>
     <button class="btn btn-secondary" id="cEdit">${icon("edit")}Sửa</button>
     ${isAdmin() ? `<button class="btn btn-danger-ghost" id="cDel">${icon("trash")}Xoá</button>` : ""}
     <button class="btn btn-primary" id="cNew">${icon("plus")}Yêu cầu mới</button>`);
  const s = custStats(c), tab = S.custTab || "prod";
  const V = (S.data.vendor || []).filter(r => r.customer_id === c.id), U = (S.data.ucx || []).filter(r => r.customer_id === c.id);
  const P = [...s.P].sort((a, b) => sortKeyDate(b.data.received_at) - sortKeyDate(a.data.received_at));
  const types = S.schema.req_types;
  $("#view").innerHTML = `
  <div class="cust-hero card stagger"><span class="cust-av lg">${esc(initials(c.short_name || c.name))}</span>
    <div class="grow"><h2>${esc(c.name)} ${c.active ? "" : '<span class="pill">Ngừng hợp tác</span>'}</h2>
      <div class="cust-meta">${[["Mã", c.code], ["Người liên hệ", c.contact_name], ["Điện thoại", c.phone], ["Email", c.email], ["Hợp đồng", c.contract_no], ["Địa chỉ", c.address]].filter(x => x[1]).map(([l, v]) => `<span><small>${l}</small>${esc(v)}</span>`).join("")}</div>
      ${c.note ? `<div class="muted small" style="margin-top:8px">${esc(c.note)}</div>` : ""}</div></div>
  <div class="kpis kpis-5 stagger">
    <div class="card kpi" data-cgo="prod"><div class="kpi-top"><span class="kpi-label">Yêu cầu hỗ trợ</span><span class="kpi-ico">${icon("server")}</span></div><div class="kpi-value">${s.P.length}</div><div class="kpi-sub">${s.open} đang mở</div></div>
    ${types.map((t, i) => { const n = s.P.filter(r => r.data.req_type === t).length; return `<div class="card kpi" style="--accent:var(--c${i + 1});--accent-bg:color-mix(in srgb,var(--c${i + 1}) 14%,transparent)"><div class="kpi-top"><span class="kpi-label">${esc(t)}</span><span class="kpi-ico">${icon(["life", "alert", "wrench"][i])}</span></div><div class="kpi-value">${n}</div><div class="kpi-sub">${s.P.length ? Math.round(n / s.P.length * 100) : 0}% yêu cầu</div></div>`; }).join("")}
    <div class="card kpi" style="--accent:var(--good);--accent-bg:var(--good-bg)"><div class="kpi-top"><span class="kpi-label">Tỷ lệ đạt SLA</span><span class="kpi-ico">${icon("target")}</span></div><div class="kpi-value">${s.rate == null ? "—" : s.rate + "%"}</div>
      <div class="kpi-sub"><span class="ok-t">${icon("check")}${s.pass} đạt</span><span class="bad-t">${icon("x")}${s.fail} không đạt</span></div></div>
  </div>
  <div class="card stagger"><div class="card-head"><div class="subtabs" style="margin:0">${[["prod", "Yêu cầu hỗ trợ", P.length], ["vendor", "Lỗi hãng", V.length], ["ucx", "Lỗi UCX", U.length]].map(([k, l, n]) => `<a data-ctab="${k}" class="${tab === k ? "active" : ""}">${l}<span class="n">${n}</span></a>`).join("")}</div>
    <a class="sub" href="#" id="cOpenList">Mở trong danh sách đầy đủ →</a></div>
    <div id="cTab">${miniTable(tab, tab === "prod" ? P : tab === "vendor" ? V : U)}</div></div>`;
  $$("[data-ctab]").forEach(a => a.onclick = () => { S.custTab = a.dataset.ctab; renderCustomer(id); });
  $$("[data-open]").forEach(el => el.onclick = () => { const [k, tid] = el.dataset.open.split(":"); openForm(k, S.data[k].find(r => r.id === +tid)); });
  $$("[data-cgo]").forEach(el => el.onclick = () => { S.custTab = "prod"; renderCustomer(id); });
  $("#cOpenList").onclick = e => { e.preventDefault(); const st = S.list[tab] = defaultListState(); st.filters._customer = [custName(c)]; saveListState(tab); location.hash = `/list/${tab}`; };
  $("#cEdit").onclick = () => editCustomer(c);
  if ($("#cDel")) $("#cDel").onclick = async () => { if (await deleteCustomer(c)) location.hash = "/customers"; };
  $("#cNew").onclick = () => openForm("prod", null, { __customer_id: c.id });
  $("#cExport").onclick = () => download(`/api/export?customer_id=${c.id}`, null, `Thong_ke_${c.code}.xlsx`).then(() => toast("Đã xuất Excel của khách hàng")).catch(e => toast(e.message, true));
}

// ------------------------------------------------------------------ đồng bộ dữ liệu giữa các màn hình / người dùng
const BC = "BroadcastChannel" in window ? new BroadcastChannel("ticket-sync") : null;
function busy() {
  const a = document.activeElement;
  return $("#drawer").classList.contains("open") || !$("#modal").classList.contains("hidden") || !!POP || !!$(".cmdk-backdrop") ||
    (a && /INPUT|TEXTAREA|SELECT/.test(a.tagName) && !a.closest(".toolbar") && !a.closest(".search"));
}
function refreshView() {
  if (busy() || (S.route.startsWith("/template") && $("#tplBar")?.classList.contains("show"))) { S.pendingRefresh = true; return; }
  S.pendingRefresh = false;
  const y = scrollY;
  route(true);
  window.scrollTo(0, y);
}
async function checkRev(force = false) {
  if (S.syncing) return; S.syncing = true;
  try {
    const r = await api("/api/rev");
    const changed = !S.rev || r.data !== S.rev.data || r.cfg !== S.rev.cfg;
    const cfgCh = S.rev && r.cfg !== S.rev.cfg;
    const first = !S.rev;
    S.rev = r;
    paintSync(true);
    if (first || (!changed && !force)) return;
    if (cfgCh) { S.schema = await api("/api/schema"); paintUser(); }
    await loadAll();
    refreshView();
  } catch { paintSync(false); }
  finally { S.syncing = false; }
}
async function syncNow() { BC?.postMessage("changed"); await checkRev(true); }
function paintSync(ok) {
  const el = $("#syncPill"); if (!el) return;
  el.classList.toggle("off", !ok);
  el.title = ok ? `Đã đồng bộ lúc ${new Date().toLocaleTimeString("vi-VN")} · tự cập nhật khi có thay đổi` : "Mất kết nối máy chủ – đang thử lại…";
  el.querySelector("span").textContent = ok ? "Trực tuyến" : "Mất kết nối";
}
function startSync() {
  checkRev();
  setInterval(() => { if (!document.hidden) checkRev(); }, 8000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) checkRev(); });
  window.addEventListener("focus", () => checkRev());
  if (BC) BC.onmessage = () => checkRev();
}

// ------------------------------------------------------------------ theme / chrome
function toggleTheme() {
  const dark = document.documentElement.dataset.theme !== "dark";
  if (dark) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme;
  pref.set("theme", dark ? "dark" : "light");
  paintTheme();
}
function paintTheme() {
  const dark = document.documentElement.dataset.theme === "dark";
  $("#btnTheme [data-icon]").innerHTML = icon(dark ? "sun" : "moon");
  $("#themeLabel").textContent = dark ? "Giao diện sáng" : "Giao diện tối";
}
function rippleOn(e) {
  const b = e.target.closest(".btn"); if (!b || b.disabled) return;
  const r = b.getBoundingClientRect(), d = Math.max(r.width, r.height);
  const s = document.createElement("span");
  s.className = "ripple"; s.style.width = s.style.height = d + "px";
  s.style.left = e.clientX - r.left - d / 2 + "px"; s.style.top = e.clientY - r.top - d / 2 + "px";
  b.appendChild(s); setTimeout(() => s.remove(), 600);
}

// ------------------------------------------------------------------ boot
function bootSkeleton() {
  $("#view").innerHTML = `<div class="kpis">${[1, 2, 3, 4].map(() => '<div class="card" style="padding:18px"><div class="skel" style="height:14px;width:50%"></div><div class="skel" style="height:30px;width:30%;margin-top:14px"></div><div class="skel" style="height:10px;width:70%;margin-top:12px"></div></div>').join("")}</div>
    <div class="grid-2">${[1, 2].map(() => '<div class="card" style="padding:20px"><div class="skel" style="height:14px;width:40%"></div>' + [1, 2, 3, 4].map(() => '<div class="skel" style="height:12px;margin-top:16px"></div>').join("") + "</div>").join("")}</div>`;
}

async function boot() {
  tip.el = $("#tip");
  paintIcons();
  paintTheme();
  bootSkeleton();
  S.schema = await api("/api/schema");
  S.customers = [];
  paintUser();
  if (S.schema.user.must_change) setTimeout(() => { toast("Bạn đang dùng mật khẩu mặc định / do admin cấp, hãy đổi mật khẩu", true); changePassword(true); }, 900);
  await loadAll();
  window.addEventListener("hashchange", () => route());
  route();
  startSync();
  document.addEventListener("click", e => {   // chip liên kết trong bảng: mở ticket / khách hàng, không mở dòng
    const t = e.target.closest("[data-open-ticket]");
    if (t && !t.closest("#ticketForm")) { e.preventDefault(); e.stopPropagation(); const [k, id] = t.dataset.openTicket.split(":"); const r = S.data[k]?.find(x => x.id === +id); if (r) openForm(k, r); return; }
    if (e.target.closest("[data-stop]")) e.stopPropagation();
  }, true);
  $("#drawerClose").onclick = () => closeForm();
  $("#btnCancel").onclick = () => closeForm();
  $("#drawerBackdrop").onclick = () => closeForm();
  $("#btnSave").onclick = saveForm;
  $("#btnMenu").onclick = () => $("#sidebar").classList.toggle("open");
  $("#btnCmdk").onclick = openCmdk;
  $("#btnTheme").onclick = toggleTheme;
  $("#btnCollapse").onclick = () => { const c = !document.body.classList.contains("collapsed"); document.body.classList.toggle("collapsed", c); pref.set("collapsed", c ? "1" : "0"); };
  $("#btnDeleteOne").onclick = async () => {
    if (!F.rec) return;
    const kind = F.kind, id = F.rec.id;
    if (!await confirmBox("Xoá ticket", "Xoá vĩnh viễn ticket này? Thao tác này không thể hoàn tác.", "Xoá", true)) return;
    await api("/api/tickets/delete", { method: "POST", body: JSON.stringify({ ids: [id] }) });
    toast("Đã xoá ticket");
    await closeForm(true); S.list[kind]?.selected.delete(id); await loadKind(kind); route();
  };
  $("#btnExportAll").onclick = () => download("/api/export", null, "Thong_ke_case_su_co.xlsx").then(() => toast("Đã xuất toàn bộ dữ liệu ra Excel")).catch(e => toast(e.message, true));
  document.addEventListener("pointerdown", rippleOn);
  window.addEventListener("scroll", () => $("#topbar").classList.toggle("scrolled", scrollY > 4), { passive: true });
  document.addEventListener("keydown", e => {
    const open = $("#drawer").classList.contains("open");
    const modalOpen = !$("#modal").classList.contains("hidden");
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName);
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); return openCmdk(); }
    if (open && (e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); return saveForm(); }
    if (e.key === "Escape" && modalOpen) { $("#modalCancel").click(); return; }
    if (e.key === "Escape" && POP) { closePop(); return; }
    if (e.key === "Escape" && open && !$(".cmdk-backdrop")) return closeForm();
    if (!typing && !open && !modalOpen && !$(".cmdk-backdrop") && !e.ctrlKey && !e.metaKey && !e.altKey) {
      const m = S.route.match(/^\/list\/(\w+)/);
      if (e.key.toLowerCase() === "n" && m) { e.preventDefault(); openForm(m[1]); }
      if (e.key === "/" && $("#q")) { e.preventDefault(); $("#q").focus(); }
    }
  });
  window.addEventListener("beforeunload", e => { if (F.dirty && $("#drawer").classList.contains("open")) { e.preventDefault(); e.returnValue = ""; } });
}
boot().catch(e => { $("#view").innerHTML = `<div class="empty"><div class="empty-ico">${icon("alert")}</div><div class="big">Không tải được dữ liệu</div><div>${esc(e.message)}</div></div>`; });
})();
