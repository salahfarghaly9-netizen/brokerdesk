/* BrokerDesk client portal — home, request tracking, claims, inquiries */
const CLAIM_STEPS = ['Received', 'Under review', 'Sent to insurer', 'Approved', 'Paid'];
const INQ_STEPS = ['Open', 'Answered'];

function seed() {
  if (P.requests.length || P.claims.length || P.inquiries.length) return;
  const at = new Date(Date.now() - 86400000 * 3).toISOString();
  const members = [{ rel: 'Employee', age: 34, chronic: false }, { rel: 'Employee', age: 41, chronic: true }, { rel: 'Employee', age: 29, chronic: false }, { rel: 'Employee', age: 52, chronic: false }];
  const specs = { limit: '250k', network: 'B', copay: 20, deductible: 0, maternity: true, dental: false, optical: false };
  const e = price(members, specs, 'company', 'cairo');
  P.requests.push({
    id: 'preq-seed', ref: 'REQ-2026-1042', at: at, kind: 'company',
    client: { name: 'Nadia Sherif', company: 'Zamalek Legal LLP', email: 'n.sherif@zamaleklegal.example', phone: '+20 100 111 2209', governorate: 'cairo' },
    members: members, specs: specs, estimate: { total: e.total, perMember: e.perMember, monthly: e.monthly }, status: 'Quotes ready',
    messages: [
      { from: 'client', text: 'Request sent from the portal.', at: at },
      { from: 'broker', text: 'Got it. Three insurers quoted: Delta Assurance, Al Waha and Cairo Shield. I need the two partners over 60 added before we compare properly.', at: new Date(Date.now() - 86400000 * 2).toISOString() },
      { from: 'client', text: 'Both partners are 63 and 61, no chronic conditions.', at: new Date(Date.now() - 86400000 * 1.6).toISOString() },
      { from: 'broker', text: 'Comparison is ready in the file. Al Waha is the best limit for the price; Delta is cheaper but freezes ages over 60. I will walk you through it on Sunday.', at: new Date(Date.now() - 86400000 * 0.4).toISOString() }
    ]
  });
  P.claims.push({
    id: 'pclm-seed', ref: 'CLM-2026-2077', at: new Date(Date.now() - 86400000 * 6).toISOString(), requestRef: 'REQ-2026-1042',
    member: 'Hossam Nabil', provider: 'Downtown Diagnostic Lab', date: '2026-12-11', amount: 4200,
    diagnosis: 'J06.9 Acute upper respiratory infection', receipt: 'lab-receipt-11dec.jpg', status: 'Under review',
    messages: [{ from: 'client', text: 'Receipt attached. The lab said the claim goes through the TPA.', at: new Date(Date.now() - 86400000 * 6).toISOString() },
      { from: 'broker', text: 'Logged and sent to MedPoint with the receipt. They usually answer in 5 working days.', at: new Date(Date.now() - 86400000 * 5).toISOString() }]
  });
  P.inquiries.push({
    id: 'pinq-seed', ref: 'INQ-2026-3051', at: new Date(Date.now() - 86400000 * 9).toISOString(), subject: 'Is physiotherapy covered?',
    body: 'One of the partners needs 12 physiotherapy sessions after a knee injury. Is that inside the outpatient limit or separate?',
    status: 'Answered', messages: [{ from: 'client', text: 'One of the partners needs 12 physiotherapy sessions after a knee injury. Is that inside the outpatient limit or separate?', at: new Date(Date.now() - 86400000 * 9).toISOString() },
      { from: 'broker', text: 'Inside the outpatient limit, and it needs a pre-authorisation before the first session. I sent the form to your email.', at: new Date(Date.now() - 86400000 * 8).toISOString() }]
  });
  psave();
}
function findReq(id) { return P.requests.find((r) => r.id === id); }
function findClaim(id) { return P.claims.find((c) => c.id === id); }
function findInq(id) { return P.inquiries.find((q) => q.id === id); }
function when(iso) { const d = new Date(iso); return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' }) + ' ' + d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); }

function timeline(steps, current) {
  const i = steps.indexOf(current);
  return '<div class="timeline">' + steps.map((s, k) => '<div class="' + (k < i ? 'done' : k === i ? 'now' : '') + '">' + s + '</div>').join('') + '</div>';
}
function thread(msgs) {
  return '<div class="thread">' + msgs.map((m) => '<div class="msg ' + m.from + '"><div class="who">' + (m.from === 'broker' ? 'Broker' : 'You') + ' · ' + when(m.at) + '</div>' + esc(m.text) + '</div>').join('') + '</div>';
}

function home() {
  const cards = [
    ['Requests', P.requests.length, 'plan requests you sent', '#new', 'Start a new request'],
    ['Claims', P.claims.length, 'submitted from the portal', '#claim', 'Submit a claim'],
    ['Questions', P.inquiries.length, 'answered by the broker', '#inquiry', 'Ask a question']
  ];
  return head('Your portal', 'Requests, claims and questions in one place', 'بوابة العميل') +
    '<div class="kpis" style="margin-bottom:16px">' + cards.map((c) => '<div class="kpi"><div class="lbl">' + c[0] + '</div><b class="num">' + c[1] + '</b><div class="delta flat">' + c[2] + '</div><a class="btn ghost sm" href="' + c[3] + '" style="margin-top:10px">' + c[4] + '</a></div>').join('') +
    '<div class="kpi"><div class="lbl">Cover in force</div><b class="num">—</b><div class="delta flat">demo: no policy attached yet</div></div></div>' +
    '<div class="cols c2" style="margin-top:0">' +
    '<div class="box"><div class="box-head"><h3>Your plan requests</h3><a class="more" href="#new">New request →</a></div><div class="box-body">' +
    (P.requests.length ? P.requests.map((r) => '<div class="list-row" data-req="' + r.id + '" style="cursor:pointer"><span class="dot" style="background:' + (r.status === 'Quotes ready' ? '#0F9D63' : '#0B7FA8') + '"></span><div><b>' + esc(r.ref) + ' · ' + esc(r.kind === 'company' ? r.client.company : 'Family plan') + '</b><p>' + r.members.length + ' members · ' + egp(r.estimate.total) + ' indicative</p></div><span class="when">' + pill(r.status) + '</span></div>').join('') : '<div class="empty">No requests yet.</div>') +
    '</div></div>' +
    '<div class="box"><div class="box-head"><h3>Claims and questions</h3></div><div class="box-body">' +
    P.claims.map((c) => '<div class="list-row" data-clm="' + c.id + '" style="cursor:pointer"><span class="dot" style="background:#C77D08"></span><div><b>' + esc(c.ref) + ' · ' + esc(c.member) + '</b><p>' + esc(c.provider) + ' · ' + egp(c.amount) + '</p></div><span class="when">' + pill(c.status) + '</span></div>').join('') +
    P.inquiries.map((q) => '<div class="list-row" data-inq="' + q.id + '" style="cursor:pointer"><span class="dot" style="background:#6E56CF"></span><div><b>' + esc(q.ref) + ' · ' + esc(q.subject) + '</b><p>' + (q.messages.length - 1) + ' repl' + (q.messages.length - 1 === 1 ? 'y' : 'ies') + ' from the broker</p></div><span class="when">' + pill(q.status) + '</span></div>').join('') +
    '</div></div></div>';
}

function reqDetail(id) {
  const r = findReq(id); if (!r) return head('Not found', 'This request is not in the browser storage', '');
  const e = r.estimate;
  return head('Request ' + esc(r.ref), 'Sent ' + when(r.at) + ' · status ' + esc(r.status), '') +
    '<div class="cols c2" style="margin-top:0"><div class="box"><div class="box-head"><h3>What you asked for</h3><span class="badge soft">' + esc(r.kind) + '</span></div><div class="box-body">' +
    '<dl class="k">' + '<dt>Client</dt><dd>' + esc(r.client.name) + ' · ' + esc(r.client.company || 'family') + '</dd>' +
    '<dt>Email</dt><dd>' + esc(r.client.email) + '</dd><dt>Phone</dt><dd>' + esc(r.client.phone) + '</dd>' +
    '<dt>Governorate</dt><dd>' + esc(govOf(r.client.governorate).label) + '</dd>' +
    '<dt>Members</dt><dd>' + r.members.map((m) => esc(m.rel) + ' (' + esc(m.age) + (m.chronic ? ', chronic' : '') + ')').join(', ') + '</dd>' +
    '<dt>Limit</dt><dd>' + limitOf(r.specs.limit).label + '</dd><dt>Network</dt><dd>' + esc(r.specs.network) + '</dd>' +
    '<dt>Co-pay / deductible</dt><dd>' + r.specs.copay + '% · ' + egp(r.specs.deductible) + '</dd>' +
    '<dt>Add-ons</dt><dd>' + [r.specs.maternity ? 'maternity' : '', r.specs.dental ? 'dental' : '', r.specs.optical ? 'optical' : ''].filter(Boolean).join(', ') + (r.specs.maternity || r.specs.dental || r.specs.optical ? '' : 'none') + '</dd>' +
    '<dt>Indicative premium</dt><dd class="num">' + egp(e.total) + ' (' + egp(e.perMember) + ' per member)</dd></dl>' +
    '<div class="note" style="margin-top:14px">Indicative only — the insurer\'s final premium and terms replace this once the broker places the plan.</div>'+
    '<div class="warnline" style="margin-top:10px"><b>Saved in this browser only.</b> The broker sees this request in the system on the same device and browser. Nothing is emailed, and no insurer receives it.</div></div></div>' +
    '<div class="box"><div class="box-head"><h3>Messages with the broker</h3></div><div class="box-body">' + thread(r.messages) +
    '<div class="field"><label>Reply</label><textarea id="msg" rows="3" placeholder="Add anything the broker should know"></textarea></div>' +
    '<button class="btn sm" id="sendmsg">Save demo message</button></div></div></div>' +
    '<div class="box" style="margin-top:16px"><div class="box-head"><h3>Where it stands</h3></div><div class="box-body">' +
    timeline(['Sent', 'With broker', 'Quotes ready', 'Decision'], (r.status === 'Sent to broker' || r.status === 'Saved (demo)') ? 'Sent' : r.status) +
    '<div class="tiny muted" style="margin-top:10px">The broker moves this forward from the system side; you see it here without asking.</div></div></div>';
}

function claimForm() {
  return head('Submit a claim', 'Member paid first, the insurer pays back', 'مطالبة') +
    '<div class="panel" style="max-width:640px"><div class="hint">A claim needs the member, the provider, the date, the amount, the diagnosis and the receipt. It gets a reference number you can follow here.</div>' +
    '<div class="row-2"><div class="field"><label>Member</label><input id="m_member" placeholder="Full name as on the card" value="Hossam Nabil"></div>' +
    '<div class="field"><label>Provider</label><input id="m_prov" placeholder="Hospital, lab or pharmacy" value="Downtown Diagnostic Lab"></div></div>' +
    '<div class="row-2"><div class="field"><label>Date of treatment</label><input id="m_date" type="date" value="2026-12-15"></div>' +
    '<div class="field"><label>Amount paid (EGP)</label><input id="m_amt" type="number" min="0" value="4200"></div></div>' +
    '<div class="warnline"><b>Demo — fictional data only.</b> Do not type a real patient\'s name, diagnosis or a real receipt here.</div>' +
    '<div class="field"><label>Diagnosis or reason</label><input id="m_diag" placeholder="e.g. J06.9 acute upper respiratory infection" value="J06.9 Acute upper respiratory infection"></div>' +
    '<div class="field"><label>Receipt</label><input id="m_file" type="file" accept="image/*,.pdf"><div class="tiny muted" style="margin-top:6px">Demo: the file name is recorded, the file is not uploaded anywhere.</div></div>' +
    '<button class="btn" id="sendclaim">Save demo claim</button></div>';
}
function submitClaim() {
  const f = $('#m_file');
  const c = {
    id: 'pclm-' + Date.now(), ref: refOf('CLM'), at: new Date().toISOString(), requestRef: (P.requests[0] || {}).ref || '',
    member: $('#m_member').value.trim(), provider: $('#m_prov').value.trim(), date: $('#m_date').value,
    amount: +$('#m_amt').value || 0, diagnosis: $('#m_diag').value.trim(),
    receipt: f && f.files && f.files[0] ? f.files[0].name : 'not attached', status: 'Received',
    messages: [{ from: 'client', text: 'Claim submitted with ' + (f && f.files && f.files[0] ? 'a receipt' : 'no receipt') + '.', at: new Date().toISOString() }]
  };
  if (!c.member || !c.provider || !c.amount) { toast('Member, provider and amount are needed'); return; }
  P.claims.unshift(c); psave(); location.hash = '#claim/' + c.id; toast('Claim ' + c.ref + ' saved in this browser (demo)');
}
function claimDetail(id) {
  const c = findClaim(id); if (!c) return head('Not found', 'This claim is not in the browser storage', '');
  return head('Claim ' + esc(c.ref), 'Submitted ' + when(c.at) + ' · ' + esc(c.status), '') +
    '<div class="cols c2" style="margin-top:0"><div class="box"><div class="box-head"><h3>Claim details</h3></div><div class="box-body">' +
    '<dl class="k"><dt>Member</dt><dd>' + esc(c.member) + '</dd><dt>Provider</dt><dd>' + esc(c.provider) + '</dd>' +
    '<dt>Treatment date</dt><dd>' + esc(c.date) + '</dd><dt>Amount</dt><dd class="num">' + egp(c.amount) + '</dd>' +
    '<dt>Diagnosis</dt><dd>' + esc(c.diagnosis) + '</dd><dt>Receipt</dt><dd>' + esc(c.receipt) + '</dd>' +
    '<dt>Policy request</dt><dd>' + esc(c.requestRef || '—') + '</dd></dl>' +
    '<div class="note" style="margin-top:14px">A reimbursement is paid by the insurer, not by the broker. The broker\'s job is to keep it moving and to argue a shortfall.</div></div></div>' +
    '<div class="box"><div class="box-head"><h3>Status</h3></div><div class="box-body">' + timeline(CLAIM_STEPS, c.status) +
    '<div class="field" style="margin-top:14px"><label>Add a message</label><textarea id="cmsg" rows="2"></textarea></div><button class="btn sm" id="csend">Save demo message</button>' +
    thread(c.messages) + '</div></div></div>';
}

function inquiryForm() {
  return head('Ask a question', 'Cover, exclusions, a hospital, a rejection', 'استفسار') +
    '<div class="panel" style="max-width:640px"><div class="hint">Anything you save here lands in the broker\'s inbox in BrokerDesk, and the answer comes back here.</div>' +
    '<div class="warnline"><b>Demo — fictional data only.</b> Do not describe a real client, a real member or a real medical case.</div>' +
    '<div class="field"><label>Subject</label><input id="q_sub" placeholder="e.g. Is physiotherapy covered?" value="Does the plan cover a second opinion?"></div>' +
    '<div class="field"><label>Your question</label><textarea id="q_body" rows="4" placeholder="What do you need to know?">The partner wants a second opinion before surgery. Is that covered inside the limit, and does it need pre-authorisation?</textarea></div>' +
    '<button class="btn" id="sendinq">Save demo question</button></div>';
}
function submitInq() {
  const q = { id: 'pinq-' + Date.now(), ref: refOf('INQ'), at: new Date().toISOString(), subject: $('#q_sub').value.trim(), body: $('#q_body').value.trim(), status: 'Open', messages: [{ from: 'client', text: $('#q_body').value.trim(), at: new Date().toISOString() }] };
  if (!q.subject || !q.body) { toast('A subject and a question are needed'); return; }
  P.inquiries.unshift(q); psave(); location.hash = '#inq/' + q.id; toast('Question ' + q.ref + ' saved in this browser (demo)');
}
function inqDetail(id) {
  const q = findInq(id); if (!q) return head('Not found', 'This question is not in the browser storage', '');
  return head(esc(q.subject), q.ref + ' · ' + when(q.at), '') +
    '<div class="box" style="max-width:760px"><div class="box-body">' + timeline(INQ_STEPS, q.status) + thread(q.messages) +
    '<div class="field"><label>Follow up</label><textarea id="qmsg" rows="2"></textarea></div><button class="btn sm" id="qsend">Save demo message</button></div></div>';
}

function route() {
  const h = (location.hash || '#home').slice(1);
  const [k, id] = h.split('/');
  let html;
  if (k === 'new') { renderNew(); mark('new'); return; }
  if (k === 'claim' && !id) html = claimForm();
  else if (k === 'claim') html = claimDetail(id);
  else if (k === 'inquiry' && !id) html = inquiryForm();
  else if (k === 'inq') html = inqDetail(id);
  else if (k === 'req') html = reqDetail(id);
  else html = home();
  $('#app').innerHTML = html;
  mark(k === 'inq' ? 'inquiry' : k);
  if (k === 'claim' && !id) $('#sendclaim').onclick = submitClaim;
  if (k === 'inquiry' && !id) $('#sendinq').onclick = submitInq;
  const cs = $('#csend'); if (cs) cs.onclick = () => { const c = findClaim(id); const t = $('#cmsg').value.trim(); if (!t) return; c.messages.push({ from: 'client', text: t, at: new Date().toISOString() }); psave(); route(); };
  const qs = $('#qsend'); if (qs) qs.onclick = () => { const q = findInq(id); const t = $('#qmsg').value.trim(); if (!t) return; q.messages.push({ from: 'client', text: t, at: new Date().toISOString() }); q.status = 'Open'; psave(); route(); };
  const sm = $('#sendmsg'); if (sm) sm.onclick = () => { const r = findReq(id); const t = $('#msg').value.trim(); if (!t) return; r.messages.push({ from: 'client', text: t, at: new Date().toISOString() }); psave(); route(); };
  $$('[data-req]').forEach((el) => { el.onclick = () => { location.hash = '#req/' + el.dataset.req; }; });
  $$('[data-clm]').forEach((el) => { el.onclick = () => { location.hash = '#claim/' + el.dataset.clm; }; });
  $$('[data-inq]').forEach((el) => { el.onclick = () => { location.hash = '#inq/' + el.dataset.inq; }; });
  window.scrollTo(0, 0);
}
function mark(k) { $$('#pnav a').forEach((a) => a.classList.toggle('on', a.dataset.r === k)); }
window.addEventListener('hashchange', route);
document.addEventListener('DOMContentLoaded', () => { seed(); if (!location.hash) location.hash = '#home'; route(); });
