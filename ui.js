/* BrokerDesk UI helpers, state store and charts */
const $ = (s, r) => (r || document).querySelector(s);
const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const money = (n) => (n < 0 ? '-' : '') + 'EGP ' + Math.abs(Math.round(n)).toLocaleString('en-US');
const short = (n) => { const a = Math.abs(n); const s = a >= 1e6 ? (a / 1e6).toFixed(a >= 1e7 ? 0 : 1) + 'M' : a >= 1e3 ? Math.round(a / 1e3) + 'k' : String(a); return (n < 0 ? '-' : '') + s; };
const initials = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
const daysTo = (d) => Math.round((new Date(d) - BD.meta.today) / 86400000);
const byId = (arr, id) => arr.find((x) => x.id === id) || {};
const clientOf = (id) => byId(BD.clients, id);
const memberOf = (id) => byId(BD.members, id);
const insurerOf = (id) => byId(BD.insurers, id);
const policyOf = (id) => byId(BD.policies, id);

const ST_KEY = 'bd_demo_state_v1';
const store = {
  data: { approvals: {}, renewals: {}, rec: {}, requests: [], notes: {} },
  load() { try { const s = JSON.parse(localStorage.getItem(ST_KEY) || 'null'); if (s) this.data = Object.assign(this.data, s); } catch (e) { } return this.data; },
  save() { try { localStorage.setItem(ST_KEY, JSON.stringify(this.data)); } catch (e) { } },
  reset() { this.data = { approvals: {}, renewals: {}, rec: {}, requests: [], notes: {} }; this.save(); }
};
store.load();

function apStatus(a) { const o = store.data.approvals[a.id]; return o && o.status ? o.status : a.status; }
function apApproved(a) { const o = store.data.approvals[a.id]; return o && o.approved != null ? o.approved : a.approved; }
function apNotes(a) { const o = store.data.approvals[a.id]; return (o && o.notes) || a.notes || ''; }

function pill(status) {
  const m = {
    Approved: 'ok', Active: 'ok', Paid: 'ok', Overturned: 'ok', Applied: 'ok',
    Pending: 'warn', Partial: 'warn', 'In review': 'warn', Submitted: 'info', 'Renewal due': 'warn',
    'Pending insurer': 'warn', 'Pending client': 'warn', 'Appeal drafted': 'warn', 'Appeal submitted': 'info',
    Rejected: 'bad', Expired: 'bad', Suspended: 'bad', Upheld: 'bad', Shortfall: 'bad', 'Pending deletion': 'warn',
    Comparing: 'info', Collecting: 'neutral', 'Not appealed': 'neutral'
  };
  return '<span class="pill ' + (m[status] || 'neutral') + '">' + esc(status) + '</span>';
}
function avatar(name, cls) { return '<span class="av ' + (cls || '') + '">' + initials(name) + '</span>'; }
function toast(msg) {
  let t = $('#toast'); if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), 2600);
}
function downloadCsv(name, rows) {
  const csv = rows.map((r) => r.map((c) => '"' + String(c == null ? '' : c).replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8' }));
  a.download = name; a.click(); URL.revokeObjectURL(a.href); toast('Exported ' + name);
}

/* ---------- charts ---------- */
function spark(vals, color, w, h) {
  w = w || 150; h = h || 34; color = color || '#0B7FA8';
  const min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), span = (max - min) || 1;
  const pts = vals.map((v, i) => [(i / (vals.length - 1)) * w, h - 3 - ((v - min) / span) * (h - 8)]);
  const d = pts.map((p, i) => (i ? 'L' : 'M') + p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' ');
  const area = d + ' L' + w + ' ' + h + ' L0 ' + h + ' Z';
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '" preserveAspectRatio="none">' +
    '<path d="' + area + '" fill="' + color + '" opacity=".10"/><path d="' + d + '" fill="none" stroke="' + color + '" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/></svg>';
}
function barChart(rows, opts) {
  opts = opts || {}; const max = Math.max.apply(null, rows.map((r) => r.value)) || 1;
  return '<div>' + rows.map((r) => '<div style="display:grid;grid-template-columns:150px 1fr 74px;gap:10px;align-items:center;margin:9px 0">' +
    '<span class="tiny" style="color:#5B6B7C;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">' + esc(r.label) + '</span>' +
    '<span class="bar"><i style="width:' + Math.max(2, (r.value / max) * 100) + '%;background:' + (r.color || '#0B7FA8') + '"></i></span>' +
    '<span class="tiny num right" style="font-weight:700">' + esc(r.display || r.value) + '</span></div>').join('') + '</div>';
}
function lineChart(series, labels, opts) {
  opts = opts || {}; const w = 640, h = 190, pad = 28;
  const all = series.reduce((a, s) => a.concat(s.values), []);
  const max = Math.max.apply(null, all) || 1;
  const x = (i) => pad + (i / (labels.length - 1)) * (w - pad - 8);
  const y = (v) => h - 22 - (v / max) * (h - 40);
  let g = '';
  for (let i = 0; i <= 3; i++) { const yy = h - 22 - (i / 3) * (h - 40); g += '<line x1="' + pad + '" x2="' + (w - 8) + '" y1="' + yy + '" y2="' + yy + '" stroke="#EEF2F7"/>'; }
  labels.forEach((l, i) => { g += '<text x="' + x(i) + '" y="' + (h - 6) + '" font-size="10" fill="#8A97A6" text-anchor="middle">' + esc(l) + '</text>'; });
  series.forEach((s) => {
    const d = s.values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join(' ');
    g += '<path d="' + d + '" fill="none" stroke="' + s.color + '" stroke-width="2.5" stroke-linejoin="round"/>';
    s.values.forEach((v, i) => { g += '<circle cx="' + x(i).toFixed(1) + '" cy="' + y(v).toFixed(1) + '" r="2.6" fill="' + s.color + '"/>'; });
  });
  return '<svg viewBox="0 0 ' + w + ' ' + h + '" width="100%" height="' + h + '">' + g + '</svg>' +
    '<div class="legend">' + series.map((s) => '<span><i style="background:' + s.color + '"></i>' + esc(s.name) + '</span>').join('') + '</div>';
}
function donut(parts, size) {
  size = size || 150; const r = size / 2 - 12, c = size / 2, total = parts.reduce((a, p) => a + p.value, 0) || 1;
  let a0 = -Math.PI / 2, s = '';
  parts.forEach((p) => {
    const a1 = a0 + (p.value / total) * Math.PI * 2;
    const large = a1 - a0 > Math.PI ? 1 : 0;
    const x0 = c + r * Math.cos(a0), y0 = c + r * Math.sin(a0), x1 = c + r * Math.cos(a1), y1 = c + r * Math.sin(a1);
    s += '<path d="M' + x0.toFixed(1) + ' ' + y0.toFixed(1) + ' A' + r + ' ' + r + ' 0 ' + large + ' 1 ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
      '" fill="none" stroke="' + p.color + '" stroke-width="16" stroke-linecap="butt"/>';
    a0 = a1;
  });
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" width="' + size + '" height="' + size + '">' + s +
    '<text x="' + c + '" y="' + (c - 2) + '" text-anchor="middle" font-size="20" font-weight="800" fill="#0B1524">' + total + '</text>' +
    '<text x="' + c + '" y="' + (c + 16) + '" text-anchor="middle" font-size="10" fill="#8A97A6">cases</text></svg>';
}

/* ---------- drawer ---------- */
function openDrawer(title, bodyHtml, footHtml) {
  let b = $('#dback'), d = $('#drawer');
  if (!b) { b = document.createElement('div'); b.id = 'dback'; b.className = 'drawer-back'; document.body.appendChild(b); }
  if (!d) { d = document.createElement('div'); d.id = 'drawer'; d.className = 'drawer'; document.body.appendChild(d); }
  d.innerHTML = '<div class="d-head"><div><h3>' + title + '</h3></div><button class="btn ghost sm" style="margin-left:auto" id="dclose">Close</button></div>' +
    '<div class="d-body">' + bodyHtml + '</div>' + (footHtml ? '<div class="d-foot">' + footHtml + '</div>' : '');
  b.classList.add('on'); d.classList.add('on');
  $('#dclose').onclick = closeDrawer; b.onclick = closeDrawer;
}
function closeDrawer() { const b = $('#dback'), d = $('#drawer'); if (b) b.classList.remove('on'); if (d) d.classList.remove('on'); }

/* ---------- table helper ---------- */
function table(cols, rows, onRow) {
  if (!rows.length) return '<div class="empty">Nothing matches this filter.</div>';
  return '<div class="table-wrap"><table class="tbl"><thead><tr>' + cols.map((c) => '<th' + (c.right ? ' class="right"' : '') + '>' + esc(c.label) + '</th>').join('') +
    '</tr></thead><tbody>' + rows.map((r, i) => '<tr data-i="' + i + '">' + cols.map((c) => '<td' + (c.right ? ' class="right"' : '') + '>' + c.cell(r) + '</td>').join('') + '</tr>').join('') +
    '</tbody></table></div>' + (onRow ? '' : '');
}
function wireRows(rows, onRow) {
  $$('#view tbody tr').forEach((tr) => {
    tr.onclick = () => onRow(rows[+tr.dataset.i]);
  });
}
