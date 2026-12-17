/* BrokerDesk shell: routing, search, boot */
const ORDER = ['dashboard', 'clients', 'members', 'insurers', 'quotes', 'policies', 'approvals', 'rejections', 'renewals', 'portal', 'reports'];
const ACTIONS = {
  dashboard: [['New quote request', 'quotes'], ['Log a case', 'approvals']],
  clients: [['Add client', null]],
  members: [['Add member', null]],
  insurers: [['Add insurer or TPA', null]],
  quotes: [['New quote request', null], ['Open renewal file', 'renewals']],
  policies: [['New endorsement', null]],
  approvals: [['New pre-authorisation', null]],
  rejections: [['Draft appeal', null]],
  renewals: [['Export renewal list', null]],
  portal: [['Open the client portal', null]],
  reports: [['Export pack', null]]
};
function key() { const h = (location.hash || '#dashboard').slice(1); return ORDER.indexOf(h) >= 0 ? h : 'dashboard'; }
function render() {
  const k = key(), v = V[k];
  const hadFocus = document.activeElement && document.activeElement.id === 'f';
  const caret = hadFocus ? document.activeElement.selectionStart : null;
  $('#view').innerHTML =
    '<div class="page-head"><div><h1>' + esc(v.title) + '</h1><div class="sub">' + esc(v.sub) + ' · <span class="ar">' + esc(v.ar) + '</span></div></div>' +
    '<div class="actions">' + (ACTIONS[k] || []).map((a) => '<button class="btn ' + (a[1] ? 'ghost' : '') + ' sm" data-act="' + esc(a[0]) + '" data-go="' + (a[1] || '') + '">' + esc(a[0]) + '</button>').join('') + '</div></div>' +
    v.render();
  $$('.side a.item').forEach((a) => a.classList.toggle('active', a.dataset.r === k));
  $('#crumb').textContent = v.title;
  document.title = 'BrokerDesk — ' + v.title;
  $$('[data-act]').forEach((b) => {
    b.onclick = () => { if (b.dataset.go) { location.hash = '#' + b.dataset.go; } else { toast(b.dataset.act + ' — demo build, form not wired to a backend'); } };
  });
  if (v.after) v.after();
  if (hadFocus) { const f = $('#f'); if (f) { f.focus(); const p = Math.min(caret == null ? f.value.length : caret, f.value.length); try { f.setSelectionRange(p, p); } catch (e) { } } }
}
window.addEventListener('hashchange', () => { Q.s = ''; const g = $('#gsearch'); if (g) g.value = ''; render(); window.scrollTo(0, 0); });
document.addEventListener('DOMContentLoaded', () => {
  const g = $('#gsearch');
  if (g) g.oninput = () => { Q.s = g.value.trim().toLowerCase(); render(); };
  const r = $('#reset');
  if (r) r.onclick = (e) => { e.preventDefault(); store.reset(); BD.approvals.forEach((a) => { }); location.reload(); };
  if (!location.hash) location.hash = '#dashboard';
  render();
});
