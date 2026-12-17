/* BrokerDesk views: approvals, rejections and reimbursements, renewals, reports */
let AP_FILTER = 'All';

V.approvals = {
  title: 'Approvals', sub: 'Pre-authorisation requests and their turnaround', ar: 'الموافقات',
  render() {
    const all = BD.approvals.slice().sort((a, b) => (a.date < b.date ? 1 : -1));
    const rows = all.filter((a) => (AP_FILTER === 'All' || apStatus(a) === AP_FILTER) && (!Q.s || (a.ref + memberOf(a.memberId).name + clientOf(a.clientId).name + a.diagnosis + a.provider).toLowerCase().includes(Q.s)));
    const cnt = (s) => all.filter((a) => apStatus(a) === s).length;
    return '<div class="kpis" style="margin-bottom:16px">' +
      kpi('Pending', String(cnt('Pending')), 'Chase the TPA today', cnt('Pending') ? 'down' : 'flat', [6, 4, 7, 5, 8, cnt('Pending')]) +
      kpi('Approved', String(cnt('Approved')), 'Full approval', 'up', [8, 10, 9, 12, 11, cnt('Approved')]) +
      kpi('Partial', String(cnt('Partial')), 'Client decides on the gap', 'flat', [3, 2, 4, 3, 3, cnt('Partial')]) +
      kpi('Rejected', String(cnt('Rejected')), 'Appeal window 30 days', 'down', [2, 3, 2, 4, 3, cnt('Rejected')]) +
      '</div>' +
      '<div class="box"><div class="filters">' +
      ['All', 'Pending', 'Approved', 'Partial', 'Rejected'].map((s) => '<button class="chip ' + (AP_FILTER === s ? 'on' : '') + '" data-f="' + s + '">' + s + '</button>').join('') +
      '<input id="f" placeholder="Search ref, member, provider, diagnosis" value="' + esc(Q.s) + '" style="min-width:280px;margin-left:8px">' +
      '<span style="margin-left:auto"></span><button class="btn ghost sm" id="csv">Export CSV</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Member</th><th>Client</th><th>Provider</th><th>Diagnosis</th><th class="right">Requested</th><th class="right">Approved</th><th class="right">TAT</th><th>Status</th></tr></thead><tbody>' +
      rows.map((a) => { const mb = memberOf(a.memberId); const st = apStatus(a); return '<tr data-ap="' + a.id + '"><td class="num tiny"><b>' + esc(a.ref) + '</b><div class="muted">' + esc(a.date) + '</div></td>' +
        '<td><div class="who">' + avatar(mb.name) + '<div><b>' + esc(mb.name) + '</b><span>' + esc(mb.dept) + '</span></div></div></td>' +
        '<td class="tiny">' + esc(clientOf(a.clientId).name) + '</td><td class="tiny">' + esc(a.provider) + '<div class="muted">' + esc(a.providerType) + '</div></td>' +
        '<td class="tiny">' + esc(a.diagnosis) + '<div class="muted num">' + esc(a.icd) + '</div></td>' +
        '<td class="right num">' + money(a.requested) + '</td><td class="right num">' + (apApproved(a) ? money(apApproved(a)) : '—') + '</td>' +
        '<td class="right num tiny">' + (a.tatHours ? a.tatHours + ' h' : '—') + '</td><td>' + pill(st) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + (rows.length ? '' : '<div class="empty">Nothing matches this filter.</div>') + '</div>';
  },
  after() {
    $$('[data-f]').forEach((b) => { b.onclick = () => { AP_FILTER = b.dataset.f; render(); }; });
    const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); };
    $('#csv').onclick = () => downloadCsv('brokerdesk-approvals.csv', [['Ref', 'Date', 'Member', 'Client', 'Provider', 'ICD', 'Diagnosis', 'Requested', 'Approved', 'Status', 'TAT hours']].concat(BD.approvals.map((a) => [a.ref, a.date, memberOf(a.memberId).name, clientOf(a.clientId).name, a.provider, a.icd, a.diagnosis, a.requested, apApproved(a), apStatus(a), a.tatHours])));
    $$('#view tr[data-ap]').forEach((tr) => { tr.onclick = () => approvalDrawer(tr.dataset.ap); });
  }
};

function approvalDrawer(id) {
  const a = BD.approvals.find((x) => x.id === id); if (!a) return;
  const mb = memberOf(a.memberId), p = policyOf(mb.policyId);
  const st = apStatus(a);
  const body = '<div style="display:flex;gap:10px;align-items:center;margin-bottom:14px">' + pill(st) +
    '<span class="badge soft">' + esc(a.ref) + '</span><span class="badge soft">' + esc(a.channel) + '</span></div>' +
    '<dl class="kv"><dt>Member</dt><dd>' + esc(mb.name) + ' · ' + esc(mb.dept) + '</dd>' +
    '<dt>Client</dt><dd>' + esc(clientOf(a.clientId).name) + '</dd>' +
    '<dt>Insurer / TPA</dt><dd>' + esc(insurerOf(a.insurerId).name) + ' / ' + esc(insurerOf(a.tpaId).name) + '</dd>' +
    '<dt>Provider</dt><dd>' + esc(a.provider) + ' (' + esc(a.providerType) + ')</dd>' +
    '<dt>Diagnosis</dt><dd>' + esc(a.diagnosis) + ' <span class="mono">' + esc(a.icd) + '</span></dd>' +
    '<dt>Requested</dt><dd class="num">' + money(a.requested) + '</dd>' +
    '<dt>Approved</dt><dd class="num">' + (apApproved(a) ? money(apApproved(a)) : '—') + '</dd>' +
    '<dt>Submitted</dt><dd>' + esc(a.date) + (a.tatHours ? ' · decided in ' + a.tatHours + ' h' : ' · still open') + '</dd>' +
    '<dt>Policy limit</dt><dd class="num">' + money(p.limit) + ' · ' + p.copay + '% co-pay</dd></dl>' +
    (apNotes(a) ? '<div class="note" style="margin-top:14px"><b>Note:</b> ' + esc(apNotes(a)) + '</div>' : '') +
    '<div class="field" style="margin-top:16px"><label>Add a note</label><textarea id="apnote" rows="3" placeholder="What was said to the TPA, what the client needs to send…"></textarea></div>';
  const foot = '<button class="btn sm" id="apok">Approve in full</button><button class="btn ghost sm" id="appart">Approve partially</button><button class="btn danger sm" id="aprej">Reject with reason</button><button class="btn ghost sm" id="apsave">Save note</button>';
  openDrawer('Approval ' + esc(a.ref), body, foot);
  const set = (status, approved, note) => {
    store.data.approvals[a.id] = { status: status, approved: approved, notes: note };
    store.save(); closeDrawer(); toast(a.ref + ' set to ' + status); render();
  };
  $('#apok').onclick = () => set('Approved', a.requested, $('#apnote').value.trim());
  $('#appart').onclick = () => set('Partial', Math.round(a.requested * 0.6 / 100) * 100, $('#apnote').value.trim() || 'Partially approved, client informed of the gap.');
  $('#aprej').onclick = () => set('Rejected', 0, $('#apnote').value.trim() || 'Rejected — reason to be confirmed with the TPA.');
  $('#apsave').onclick = () => { store.data.approvals[a.id] = { status: st, approved: apApproved(a), notes: $('#apnote').value.trim() }; store.save(); toast('Note saved'); };
}

V.rejections = {
  title: 'Rejections & reimbursements', sub: 'Recover what the client is owed', ar: 'المرفوضات والتعويضات',
  render() {
    const rj = BD.rejections.filter((r) => !Q.s || (r.ref + memberOf(r.memberId).name + clientOf(r.clientId).name + r.reason).toLowerCase().includes(Q.s));
    const rb = BD.reimb.filter((r) => !Q.s || (r.ref + memberOf(r.memberId).name + clientOf(r.clientId).name).toLowerCase().includes(Q.s));
    const open = BD.rejections.filter((r) => r.appeal === 'Not appealed').length;
    return '<div class="kpis" style="margin-bottom:16px">' +
      kpi('Rejected cases', String(BD.rejections.length), open + ' not appealed yet', open ? 'down' : 'flat', [3, 5, 4, 6, 5, BD.rejections.length]) +
      kpi('Value at stake', money(BD.rejections.reduce((s, r) => s + r.amount, 0)), 'Sum of rejected amounts', 'flat', [20, 26, 22, 30, 28, 34]) +
      kpi('Overturned on appeal', String(BD.rejections.filter((r) => r.appeal === 'Overturned').length), 'Paid after appeal', 'up', [0, 1, 1, 2, 2, 3]) +
      kpi('Reimbursements open', String(BD.reimb.filter((r) => ['Submitted', 'In review'].includes(r.status)).length), money(BD.reimb.reduce((s, r) => s + r.amount, 0)) + ' submitted', 'flat', [4, 6, 5, 7, 6, 8]) +
      '</div>' +
      '<div class="box"><div class="filters"><input id="f" placeholder="Search rejection, member, reason" value="' + esc(Q.s) + '" style="min-width:280px"><span class="badge soft">' + rj.length + ' rejections</span><span style="margin-left:auto"></span><button class="btn ghost sm" id="csv">Export CSV</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Member</th><th>Insurer</th><th>Reason</th><th class="right">Amount</th><th>Date</th><th>Appeal</th></tr></thead><tbody>' +
      rj.map((r) => '<tr data-rj="' + r.id + '"><td class="num tiny"><b>' + esc(r.ref) + '</b></td><td><div class="who">' + avatar(memberOf(r.memberId).name) + '<div><b>' + esc(memberOf(r.memberId).name) + '</b><span>' + esc(clientOf(r.clientId).name) + '</span></div></div></td>' +
        '<td class="tiny">' + esc(insurerOf(r.insurerId).short) + '</td><td class="tiny">' + esc(r.reason) + '<div class="muted num">' + esc(r.reasonCode) + '</div></td>' +
        '<td class="right num">' + money(r.amount) + '</td><td class="tiny num">' + esc(r.date) + '</td><td>' + pill(r.appeal) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="box" style="margin-top:16px"><div class="box-head"><h3>Reimbursements</h3><span class="badge soft">member paid first, insurer pays back</span></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Member</th><th class="right">Claimed</th><th class="right">Paid</th><th class="right">Shortfall</th><th>Submitted</th><th>Days</th><th>Status</th></tr></thead><tbody>' +
      rb.map((r) => '<tr><td class="num tiny">' + esc(r.ref) + '</td><td class="tiny">' + esc(memberOf(r.memberId).name) + '<div class="muted">' + esc(clientOf(r.clientId).name) + '</div></td>' +
        '<td class="right num">' + money(r.amount) + '</td><td class="right num">' + (r.paid ? money(r.paid) : '—') + '</td>' +
        '<td class="right num" style="color:' + (r.status === 'Shortfall' ? '#C0392B' : '#5B6B7C') + '">' + (r.paid ? money(r.amount - r.paid) : '—') + '</td>' +
        '<td class="tiny num">' + esc(r.submitted) + '</td><td class="right num">' + r.days + '</td><td>' + pill(r.status) + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  },
  after() {
    const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); };
    $('#csv').onclick = () => downloadCsv('brokerdesk-rejections.csv', [['Ref', 'Member', 'Insurer', 'Reason', 'Amount', 'Appeal']].concat(BD.rejections.map((r) => [r.ref, memberOf(r.memberId).name, insurerOf(r.insurerId).name, r.reason, r.amount, r.appeal])));
    $$('#view tr[data-rj]').forEach((tr) => { tr.onclick = () => { const r = BD.rejections.find((x) => x.id === tr.dataset.rj); rejectionDrawer(r); }; });
  }
};

function rejectionDrawer(r) {
  openDrawer('Rejection ' + esc(r.ref),
    '<div style="margin-bottom:12px">' + pill(r.appeal) + '</div>' +
    '<dl class="kv"><dt>Member</dt><dd>' + esc(memberOf(r.memberId).name) + '</dd><dt>Client</dt><dd>' + esc(clientOf(r.clientId).name) + '</dd>' +
    '<dt>Insurer</dt><dd>' + esc(insurerOf(r.insurerId).name) + '</dd><dt>Reason</dt><dd>' + esc(r.reason) + ' (' + esc(r.reasonCode) + ')</dd>' +
    '<dt>Amount</dt><dd class="num">' + money(r.amount) + '</dd><dt>Decided</dt><dd>' + esc(r.date) + '</dd>' +
    '<dt>Appeal window</dt><dd>30 days from the decision — ' + Math.max(0, 30 - Math.round((new Date(r.appealDate) - new Date(r.date)) / 86400000)) + ' days used</dd></dl>' +
    '<div class="note" style="margin-top:14px">An appeal is a medical argument, not a complaint: the treating doctor\'s report, the ICD code and the policy wording clause that covers it.</div>',
    '<button class="btn sm" id="rjdraft">Draft appeal</button><button class="btn ghost sm" id="rjsub">Mark appeal submitted</button><button class="btn ghost sm" id="rjwon">Mark overturned</button>');
  $('#rjdraft').onclick = () => { toast('Appeal letter drafted for ' + r.ref + ' (demo)'); };
  $('#rjsub').onclick = () => { r.appeal = 'Appeal submitted'; closeDrawer(); toast(r.ref + ' marked as appealed'); render(); };
  $('#rjwon').onclick = () => { r.appeal = 'Overturned'; closeDrawer(); toast(r.ref + ' overturned — insurer to pay'); render(); };
}

V.renewals = {
  title: 'Renewals', sub: 'Nothing expires without a conversation', ar: 'التجديدات',
  render() {
    const list = BD.policies.slice().sort((a, b) => daysTo(a.end) - daysTo(b.end));
    return '<div class="note" style="margin-bottom:14px">A renewal file opens 90 days before expiry: claims experience, market quotes, then a client meeting. The system counts the days so nothing is left to memory.</div>' +
      '<div class="box"><div class="table-wrap"><table class="tbl"><thead><tr><th>Client</th><th>Expiry</th><th class="right">Days left</th><th class="right">Current premium</th><th class="right">Renewal indication</th><th class="right">Change</th><th>Owner</th><th>Client contact</th><th></th></tr></thead><tbody>' +
      list.map((p) => {
        const d = daysTo(p.end);
        const q = BD.qrows.filter((r) => r.rfpId === (BD.rfps.find((f) => f.clientId === p.clientId) || {}).id);
        const ind = q.length ? Math.min.apply(null, q.map((x) => x.premium)) : Math.round(p.premium * 1.06);
        const ch = ((ind - p.premium) / p.premium) * 100;
        const contacted = store.data.renewals[p.id];
        return '<tr><td><div class="who">' + avatar(clientOf(p.clientId).name) + '<div><b>' + esc(clientOf(p.clientId).name) + '</b><span>' + esc(p.id.toUpperCase()) + '</span></div></div></td>' +
          '<td class="tiny num">' + esc(p.end) + '</td>' +
          '<td class="right num" style="font-weight:700;color:' + (d < 0 ? '#8A97A6' : d < 30 ? '#C0392B' : d < 60 ? '#C77D08' : '#0B7A4D') + '">' + (d < 0 ? 'expired' : d) + '</td>' +
          '<td class="right num">' + money(p.premium) + '</td><td class="right num">' + money(ind) + '</td>' +
          '<td class="right num" style="color:' + (ch > 0 ? '#C0392B' : '#0B7A4D') + '">' + (ch > 0 ? '+' : '') + ch.toFixed(1) + '%</td>' +
          '<td class="tiny">Salah F.</td><td class="tiny">' + esc(clientOf(p.clientId).contact) + '</td>' +
          '<td><button class="btn ' + (contacted ? '' : 'ghost') + ' sm" data-ren="' + p.id + '">' + (contacted ? 'Notice sent' : 'Send notice') + '</button></td></tr>';
      }).join('') + '</tbody></table></div></div>';
  },
  after() {
    $$('[data-ren]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); const p = policyOf(b.dataset.ren); store.data.renewals[p.id] = true; store.save(); toast('Renewal notice prepared for ' + clientOf(p.clientId).name + ' (demo — nothing sent)'); render(); }; });
  }
};

V.reports = {
  title: 'Reports', sub: 'What the book is doing, and what the regulator wants', ar: 'التقارير',
  render() {
    const lr = BD.clients.map((c) => { const p = BD.policies.find((x) => x.clientId === c.id) || {}; return { label: c.name, value: Math.round(clientClaims(c.id) / (p.premium || 1) * 100), display: Math.round(clientClaims(c.id) / (p.premium || 1) * 100) + '%', color: clientClaims(c.id) / (p.premium || 1) > 0.85 ? '#C0392B' : '#0B7FA8' }; }).sort((a, b) => b.value - a.value).slice(0, 8);
    const insRows = BD.insurers.filter((i) => i.type === 'Insurer').map((i) => {
      const aps = BD.approvals.filter((a) => a.insurerId === i.id && apStatus(a) !== 'Pending');
      const ok = aps.filter((a) => ['Approved', 'Partial'].includes(apStatus(a))).length;
      return { label: i.name, value: aps.length ? Math.round(ok / aps.length * 100) : 0, display: (aps.length ? Math.round(ok / aps.length * 100) : 0) + '%', color: '#0F9D63' };
    }).sort((a, b) => b.value - a.value);
    const tat = [0, 0, 0, 0];
    BD.approvals.forEach((a) => { if (a.tatHours == null) return; const b = a.tatHours <= 4 ? 0 : a.tatHours <= 12 ? 1 : a.tatHours <= 24 ? 2 : 3; tat[b]++; });
    const m = monthlySeries();
    const premSeries = m.months.map((_, i) => Math.round(stats().premium / 6 / 1000) * (0.8 + i * 0.04) / 1000);
    const claimSeries = m.months.map((_, i) => Math.round(stats().claims / 6 / 1000) * (0.6 + i * 0.09) / 1000);
    return '<div class="cols c2" style="margin-top:0">' +
      '<div class="box"><div class="box-head"><h3>Loss ratio by client</h3><span class="badge soft">claims ÷ premium</span></div><div class="box-body">' + barChart(lr) + '</div></div>' +
      '<div class="box"><div class="box-head"><h3>Approval rate by insurer</h3><span class="badge soft">decided cases only</span></div><div class="box-body">' + barChart(insRows) + '</div></div>' +
      '</div>' +
      '<div class="cols c2">' +
      '<div class="box"><div class="box-head"><h3>Premium and claims, EGP thousands</h3></div><div class="box-body">' + lineChart([{ name: 'Premium', color: '#0B7FA8', values: premSeries }, { name: 'Claims', color: '#C0392B', values: claimSeries }], m.months) + '</div></div>' +
      '<div class="box"><div class="box-head"><h3>Turnaround time</h3></div><div class="box-body" style="display:flex;gap:18px;align-items:center">' + donut([{ value: tat[0], color: '#0F9D63' }, { value: tat[1], color: '#0B7FA8' }, { value: tat[2], color: '#C77D08' }, { value: tat[3], color: '#C0392B' }]) +
      '<div class="tiny" style="line-height:2"><div><b>' + tat[0] + '</b> case' + (tat[0] === 1 ? '' : 's') + ' under 4 h</div><div><b>' + tat[1] + '</b> 4–12 h</div><div><b>' + tat[2] + '</b> 12–24 h</div><div><b>' + tat[3] + '</b> over 24 h</div></div></div></div>' +
      '</div>' +
      '<div class="box" style="margin-top:16px"><div class="box-head"><h3>Regulatory pack</h3><span class="badge soft">what an FRA-registered broker files</span></div><div class="box-body">' +
      '<div class="list-row"><span class="dot"></span><div><b>Quarterly statement to FRA</b><p>Policies intermediated, premiums, commissions and claims for the quarter.</p></div><span class="when">Q4 2026 draft</span></div>' +
      '<div class="list-row"><span class="dot"></span><div><b>Annual financial statements with auditor report</b><p>Filed within 15 days of the end of the three months following the financial year, with the volume of operations and commissions per insurer.</p></div><span class="when">due after year end</span></div>' +
      '<div class="list-row"><span class="dot"></span><div><b>Registers</b><p>Policies and commissions, claims, brokers working for the firm, trainees, cancellations.</p></div><span class="when">kept continuously</span></div>' +
      '<button class="btn ghost sm" id="rcsv" style="margin-top:10px">Export report pack (CSV)</button>' +
      '<div class="note" style="margin-top:14px">The exact filing format comes from FRA decisions, not from this demo. Figures here are sample data.</div></div></div>';
  },
  after() {
    $('#rcsv').onclick = () => downloadCsv('brokerdesk-report.csv', [['Client', 'Premium', 'Claims', 'Loss ratio %']].concat(BD.clients.map((c) => { const p = BD.policies.find((x) => x.clientId === c.id) || {}; return [c.name, p.premium, clientClaims(c.id), (clientClaims(c.id) / (p.premium || 1) * 100).toFixed(1)]; })));
  }
};
