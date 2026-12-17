/* BrokerDesk — portal inbox on the broker side (shared with the client portal via localStorage) */
const PP = { requests: [], claims: [], inquiries: [] };
(function loadP() {
  try {
    const s = JSON.parse(localStorage.getItem('bd_portal_v1') || 'null');
    if (s) { PP.requests = s.requests || []; PP.claims = s.claims || []; PP.inquiries = s.inquiries || []; }
  } catch (e) { }
  if (!PP.requests.length && !PP.claims.length && !PP.inquiries.length) {
    // first run in this browser: the portal seeds itself; leave a hint row so the screen is never empty
    PP.requests = [];
  }
  try {
    const extra = store.data.rfps || [];
    extra.forEach((r) => { if (!BD.rfps.some((x) => x.id === r.id)) BD.rfps.push(r); });
  } catch (e) { }
})();
function psaveP() { try { localStorage.setItem('bd_portal_v1', JSON.stringify(PP)); } catch (e) { } }
let PTAB = 'requests';

function pwhen(iso) { const d = new Date(iso); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }

V.portal = {
  title: 'Portal inbox', sub: 'What clients sent from their side', ar: 'بوابة العملاء',
  render() {
    const n = PP.requests.length, c = PP.claims.length, q = PP.inquiries.length;
    const tabBtn = (k, label, count) => '<button class="chip ' + (PTAB === k ? 'on' : '') + '" data-tab="' + k + '">' + label + ' (' + count + ')</button>';
    let body = '';
    if (PTAB === 'requests') {
      body = PP.requests.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Client</th><th>Members</th><th class="right">Indicative premium</th><th>Received</th><th>Status</th></tr></thead><tbody>' +
        PP.requests.map((r) => '<tr data-pre="' + r.id + '"><td class="num tiny"><b>' + esc(r.ref) + '</b><div class="muted">' + esc(r.kind) + '</div></td>' +
          '<td><div class="who">' + avatar(r.client.name) + '<div><b>' + esc(r.client.name) + '</b><span>' + esc(r.client.company || 'family') + '</span></div></div></td>' +
          '<td class="num">' + r.members.length + '<div class="tiny muted">' + r.members.map((m) => m.age).join(', ') + '</div></td>' +
          '<td class="right num">' + money(r.estimate.total) + '</td><td class="tiny num">' + pwhen(r.at) + '</td><td>' + pill(r.status) + '</td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No client requests in this browser yet. Open <a href="portal.html" style="color:#0B7FA8;font-weight:700">the portal</a>, build a plan and send it — it lands here.</div>';
    } else if (PTAB === 'claims') {
      body = PP.claims.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Member</th><th>Provider</th><th class="right">Amount</th><th>Receipt</th><th>Status</th></tr></thead><tbody>' +
        PP.claims.map((x) => '<tr data-pcl="' + x.id + '"><td class="num tiny"><b>' + esc(x.ref) + '</b><div class="muted">' + esc(x.date) + '</div></td>' +
          '<td>' + esc(x.member) + '</td><td class="tiny">' + esc(x.provider) + '</td><td class="right num">' + money(x.amount) + '</td>' +
          '<td class="tiny">' + esc(x.receipt) + '</td><td>' + pill(x.status) + '</td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No claims from the portal yet.</div>';
    } else {
      body = PP.inquiries.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Subject</th><th>Received</th><th>Status</th></tr></thead><tbody>' +
        PP.inquiries.map((x) => '<tr data-pinq="' + x.id + '"><td class="num tiny"><b>' + esc(x.ref) + '</b></td><td>' + esc(x.subject) + '</td><td class="tiny num">' + pwhen(x.at) + '</td><td>' + pill(x.status) + '</td></tr>').join('') +
        '</tbody></table></div>' : '<div class="empty">No questions from the portal yet.</div>';
    }
    return '<div class="note" style="margin-bottom:14px">This is the same browser as the client portal. What a client sends at <a href="portal.html" style="color:#0B7FA8;font-weight:700">portal.html</a> appears here; a reply written here shows up on their side.</div>' +
      '<div class="box"><div class="filters">' + tabBtn('requests', 'Requests', n) + tabBtn('claims', 'Claims', c) + tabBtn('questions', 'Questions', q) +
      '<span style="margin-left:auto"></span><a class="btn ghost sm" href="portal.html">Open the client portal</a></div>' + body + '</div>';
  },
  after() {
    $$('[data-tab]').forEach((b) => { b.onclick = () => { PTAB = b.dataset.tab; render(); }; });
    $$('[data-pre]').forEach((tr) => { tr.onclick = () => portalReq(tr.dataset.pre); });
    $$('[data-pcl]').forEach((tr) => { tr.onclick = () => portalClaim(tr.dataset.pcl); });
    $$('[data-pinq]').forEach((tr) => { tr.onclick = () => portalInq(tr.dataset.pinq); });
  }
};

function pThread(msgs) { return '<div class="thread">' + msgs.map((m) => '<div class="msg ' + m.from + '"><div class="who">' + (m.from === 'broker' ? 'You' : 'Client') + ' · ' + pwhen(m.at) + '</div>' + esc(m.text) + '</div>').join('') + '</div>'; }

function portalReq(id) {
  const r = PP.requests.find((x) => x.id === id); if (!r) return;
  const e = r.estimate;
  openDrawer('Request ' + esc(r.ref),
    '<div style="margin-bottom:12px">' + pill(r.status) + ' <span class="badge soft">' + esc(r.kind) + '</span></div>' +
    '<dl class="kv"><dt>Client</dt><dd>' + esc(r.client.name) + ' · ' + esc(r.client.company || 'family') + '</dd>' +
    '<dt>Email / phone</dt><dd>' + esc(r.client.email) + ' · ' + esc(r.client.phone) + '</dd>' +
    '<dt>Governorate</dt><dd>' + esc(govOf(r.client.governorate).label) + '</dd>' +
    '<dt>Members</dt><dd>' + r.members.map((m) => esc(m.rel) + ' ' + esc(m.age) + (m.chronic ? ' (chronic)' : '')).join(', ') + '</dd>' +
    '<dt>Specs</dt><dd>' + limitOf(r.specs.limit).label + ' · network ' + esc(r.specs.network) + ' · ' + r.specs.copay + '% co-pay · deductible ' + money(r.specs.deductible) + '</dd>' +
    '<dt>Add-ons</dt><dd>' + [r.specs.maternity ? 'maternity' : '', r.specs.dental ? 'dental' : '', r.specs.optical ? 'optical' : ''].filter(Boolean).join(', ') + '</dd>' +
    '<dt>Client estimate</dt><dd class="num">' + money(e.total) + ' (' + money(e.perMember) + ' per member)</dd></dl>' +
    '<div class="note" style="margin-top:12px">The estimate is the portal\'s indicative figure. Price the real comparison from the insurers, not from this number.</div>' +
    '<h4 style="margin:16px 0 6px;font-size:13px">Conversation</h4>' + pThread(r.messages) +
    '<div class="field" style="margin-top:10px"><label>Reply to the client</label><textarea id="prep" rows="3" placeholder="What you found, what you need from them next"></textarea></div>',
    '<button class="btn sm" id="prsend">Send reply</button><button class="btn ghost sm" id="prcomp">Turn into a comparison</button><button class="btn ghost sm" id="prquote">Open quotes</button>');
  $('#prsend').onclick = () => {
    const t = $('#prep').value.trim(); if (!t) return;
    r.messages.push({ from: 'broker', text: t, at: new Date().toISOString() }); psaveP(); closeDrawer(); toast('Reply sent to the client portal'); render();
  };
  $('#prcomp').onclick = () => {
    const rfpid = 'rfq-p' + Date.now();
    BD.rfps.push({ id: rfpid, clientId: 'cl-9', title: (r.client.company || 'Family plan') + ' — portal request ' + r.ref, due: new Date(Date.now() + 86400000 * 10).toISOString().slice(0, 10), members: r.members.length, status: 'Collecting', owner: 'Salah F.', notes: 'From the portal: ' + limitOf(r.specs.limit).label + ', network ' + r.specs.network + ', ' + r.specs.copay + '% co-pay.' });
    store.data.rfps = (store.data.rfps || []).concat([{ id: rfpid, clientId: 'cl-9', title: BD.rfps[BD.rfps.length - 1].title, due: BD.rfps[BD.rfps.length - 1].due, members: r.members.length, status: 'Collecting', owner: 'Salah F.', notes: BD.rfps[BD.rfps.length - 1].notes }]);
    store.save();
    r.status = 'Quotes ready'; r.messages.push({ from: 'broker', text: 'Comparison opened in the system for this request.', at: new Date().toISOString() });
    psaveP(); closeDrawer(); toast('Quote request created — open Quotes'); render();
  };
  $('#prquote').onclick = () => { closeDrawer(); location.hash = '#quotes'; };
}

function portalClaim(id) {
  const c = PP.claims.find((x) => x.id === id); if (!c) return;
  const steps = ['Received', 'Under review', 'Sent to insurer', 'Approved', 'Paid'];
  openDrawer('Claim ' + esc(c.ref),
    '<div style="margin-bottom:12px">' + pill(c.status) + '</div>' +
    '<dl class="kv"><dt>Member</dt><dd>' + esc(c.member) + '</dd><dt>Provider</dt><dd>' + esc(c.provider) + '</dd>' +
    '<dt>Treatment date</dt><dd>' + esc(c.date) + '</dd><dt>Amount</dt><dd class="num">' + money(c.amount) + '</dd>' +
    '<dt>Diagnosis</dt><dd>' + esc(c.diagnosis) + '</dd><dt>Receipt</dt><dd>' + esc(c.receipt) + '</dd></dl>' +
    '<h4 style="margin:16px 0 6px;font-size:13px">Conversation</h4>' + pThread(c.messages) +
    '<div class="field" style="margin-top:10px"><label>Reply to the client</label><textarea id="pcrep" rows="3"></textarea></div>' +
    '<div class="field"><label>Move the status</label><select id="pcst">' + steps.map((s) => '<option' + (s === c.status ? ' selected' : '') + '>' + s + '</option>').join('') + '</select></div>',
    '<button class="btn sm" id="pcsend">Send reply</button><button class="btn ghost sm" id="pcupd">Update status</button>');
  $('#pcsend').onclick = () => { const t = $('#pcrep').value.trim(); if (!t) return; c.messages.push({ from: 'broker', text: t, at: new Date().toISOString() }); psaveP(); closeDrawer(); toast('Reply sent'); render(); };
  $('#pcupd').onclick = () => { c.status = $('#pcst').value; psaveP(); closeDrawer(); toast('Claim ' + c.ref + ' is now ' + c.status); render(); };
}

function portalInq(id) {
  const q = PP.inquiries.find((x) => x.id === id); if (!q) return;
  openDrawer('Question ' + esc(q.ref),
    '<div style="margin-bottom:12px">' + pill(q.status) + '</div>' +
    '<div class="tiny muted" style="margin-bottom:8px">' + esc(q.subject) + '</div>' + pThread(q.messages) +
    '<div class="field" style="margin-top:10px"><label>Answer</label><textarea id="pqrep" rows="4" placeholder="Answer in plain language, with the clause or the step that matters"></textarea></div>',
    '<button class="btn sm" id="pqsend">Send answer</button>');
  $('#pqsend').onclick = () => { const t = $('#pqrep').value.trim(); if (!t) return; q.messages.push({ from: 'broker', text: t, at: new Date().toISOString() }); q.status = 'Answered'; psaveP(); closeDrawer(); toast('Answer sent to the client'); render(); };
}
