/* BrokerDesk views: dashboard, clients, members */
const Q = { s: '' };

function stats() {
  const pol = BD.policies;
  const premium = pol.reduce((a, p) => a + p.premium, 0);
  const members = pol.reduce((a, p) => a + p.members, 0);
  const pend = BD.approvals.filter((a) => apStatus(a) === 'Pending');
  const renew = pol.filter((p) => daysTo(p.end) >= 0 && daysTo(p.end) <= 90);
  const claims = BD.approvals.filter((a) => ['Approved', 'Partial'].includes(apStatus(a))).reduce((a, x) => a + apApproved(x), 0) + BD.reimb.reduce((a, r) => a + r.paid, 0);
  return { premium, members, pend: pend.length, renew: renew.length, claims, lossRatio: claims / premium };
}
function clientClaims(clientId) {
  const a = BD.approvals.filter((x) => x.clientId === clientId && ['Approved', 'Partial'].includes(apStatus(x))).reduce((s, x) => s + apApproved(x), 0);
  const r = BD.reimb.filter((x) => x.clientId === clientId).reduce((s, x) => s + x.paid, 0);
  return a + r;
}
function monthlySeries() {
  const months = ['Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const appr = [0, 0, 0, 0, 0, 0], rej = [0, 0, 0, 0, 0, 0];
  BD.approvals.forEach((a) => {
    const m = new Date(a.date).getMonth();
    const idx = m === 6 ? 0 : m === 7 ? 1 : m === 8 ? 2 : m === 9 ? 3 : m === 10 ? 4 : m === 11 ? 5 : -1;
    if (idx < 0) return;
    if (apStatus(a) === 'Rejected') rej[idx]++; else appr[idx]++;
  });
  return { months, appr, rej };
}

const V = {};

V.dashboard = {
  title: 'Dashboard', sub: 'Portfolio health at a glance', ar: 'لوحة المتابعة',
  render() {
    const s = stats();
    const m = monthlySeries();
    const pend = BD.approvals.filter((a) => apStatus(a) === 'Pending').slice(0, 6);
    const renew = BD.policies.filter((p) => daysTo(p.end) >= 0).sort((a, b) => daysTo(a.end) - daysTo(b.end)).slice(0, 5);
    const rejCount = {};
    BD.rejections.forEach((r) => { rejCount[r.reason] = (rejCount[r.reason] || 0) + 1; });
    const rejRows = Object.keys(rejCount).map((k) => ({ label: k, value: rejCount[k], display: rejCount[k] + ' cases', color: '#C0392B' })).sort((a, b) => b.value - a.value).slice(0, 5);

    return '' +
      '<div class="kpis">' +
      kpi('Premium under management', money(s.premium), '+' + (4.8).toFixed(1) + '% vs last year', 'up', [62, 68, 71, 74, 79, 86]) +
      kpi('Members covered', s.members.toLocaleString('en-US'), '+' + BD.policies.filter((p) => p.status === 'Active').length + ' active policies', 'up', [30, 33, 36, 40, 43, 47]) +
      kpi('Approvals pending', String(s.pend), s.pend > 4 ? 'Needs action today' : 'Within SLA', s.pend > 4 ? 'down' : 'flat', [9, 6, 11, 8, 12, s.pend]) +
      kpi('Renewals in 90 days', String(s.renew), 'Next: ' + (renew[0] ? clientOf(renew[0].clientId).name : '—'), 'flat', [3, 4, 4, 6, 7, s.renew]) +
      '</div>' +

      '<div class="cols c2">' +
      '<div class="box"><div class="box-head"><h3>Approvals and rejections, last 6 months</h3><span class="badge soft">live demo data</span></div>' +
      '<div class="box-body">' + lineChart([{ name: 'Approved / partial', color: '#0B7FA8', values: m.appr }, { name: 'Rejected', color: '#C0392B', values: m.rej }], m.months) + '</div></div>' +
      '<div class="box"><div class="box-head"><h3>Top rejection reasons</h3></div><div class="box-body">' + barChart(rejRows) +
      '<div class="note" style="margin-top:14px">Loss ratio for the book: <b>' + (s.lossRatio * 100).toFixed(1) + '%</b> of premium. A broker watches this per client before renewal.</div></div></div>' +
      '</div>' +

      '<div class="cols c2">' +
      '<div class="box"><div class="box-head"><h3>Approvals waiting on us</h3><a class="more" href="#approvals">Open approvals →</a></div>' +
      (pend.length ? '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Member</th><th>Provider</th><th class="right">Requested</th><th>Status</th></tr></thead><tbody>' +
        pend.map((a) => { const mb = memberOf(a.memberId); return '<tr data-ap="' + a.id + '"><td class="num">' + a.ref + '</td><td><div class="who">' + avatar(mb.name) + '<div><b>' + esc(mb.name) + '</b><span>' + esc(clientOf(a.clientId).name) + '</span></div></div></td><td>' + esc(a.provider) + '</td><td class="right num">' + money(a.requested) + '</td><td>' + pill(apStatus(a)) + '</td></tr>'; }).join('') +
        '</tbody></table></div>' : '<div class="empty">No pending approvals.</div>') + '</div>' +
      '<div class="box"><div class="box-head"><h3>Renewals by urgency</h3><a class="more" href="#renewals">Open renewals →</a></div><div class="box-body">' +
      renew.map((p) => { const d = daysTo(p.end); const pctw = Math.max(4, Math.min(100, 100 - (d / 90) * 100)); return '<div style="margin-bottom:14px"><div style="display:flex;justify-content:space-between;font-size:12.5px;font-weight:600"><span>' + esc(clientOf(p.clientId).name) + '</span><span class="num">' + d + ' days</span></div><div class="bar" style="margin-top:6px"><i style="width:' + pctw + '%;background:' + (d < 30 ? '#C0392B' : d < 60 ? '#C77D08' : '#0B7FA8') + '"></i></div></div>'; }).join('') +
      '</div></div></div>' +

      '<div class="cols c2b">' +
      '<div class="box"><div class="box-head"><h3>Recent activity</h3></div><div class="box-body">' + BD.activity.map((a) => '<div class="list-row"><span class="dot"></span><div><b>' + esc(a.who) + '</b><p>' + esc(a.what) + '</p></div><span class="when">' + esc(a.ts) + '</span></div>').join('') + '</div></div>' +
      '<div class="box"><div class="box-head"><h3>Quote requests in progress</h3><a class="more" href="#quotes">Open quotes →</a></div><div class="box-body">' +
      BD.rfps.map((r) => '<div class="list-row"><span class="dot" style="background:#6E56CF"></span><div><b>' + esc(clientOf(r.clientId).name) + '</b><p>' + esc(r.title) + '</p></div><span class="when">due ' + esc(r.due) + '</span></div>').join('') + '</div></div>' +
      '</div>';
  },
  after() {
    $$('#view tr[data-ap]').forEach((tr) => { tr.onclick = () => approvalDrawer(tr.dataset.ap); });
  }
};
function kpi(label, value, delta, dir, sparkVals) {
  return '<div class="kpi"><div class="lbl">' + esc(label) + '</div><b class="num">' + value + '</b><div class="delta ' + dir + '">' + esc(delta) + '</div><div class="spark">' + spark(sparkVals, dir === 'down' ? '#C0392B' : '#0B7FA8') + '</div></div>';
}

V.clients = {
  title: 'Clients', sub: 'Corporate schemes and their people', ar: 'العملاء',
  render() {
    const rows = BD.clients.filter((c) => !Q.s || (c.name + c.sector + c.city + c.contact).toLowerCase().includes(Q.s));
    return '<div class="box"><div class="filters"><input id="f" placeholder="Search clients, sector, city" value="' + esc(Q.s) + '" style="min-width:260px"><span class="badge soft">' + rows.length + ' clients</span><span style="margin-left:auto"></span><button class="btn ghost sm" id="csv">Export CSV</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Client</th><th>Sector</th><th class="right">Members</th><th>Insurer</th><th class="right">Annual premium</th><th class="right">Loss ratio</th><th>Renewal</th><th>Status</th></tr></thead><tbody>' +
      rows.map((c) => {
        const p = BD.policies.find((x) => x.clientId === c.id) || {};
        const lr = (clientClaims(c.id) / (p.premium || 1)) * 100;
        return '<tr data-cl="' + c.id + '"><td><div class="who">' + avatar(c.name) + '<div><b>' + esc(c.name) + '</b><span class="ar">' + esc(c.ar) + '</span></div></div></td>' +
          '<td>' + esc(c.sector) + '<div class="tiny muted">' + esc(c.city) + '</div></td><td class="right num">' + c.employees.toLocaleString('en-US') + '</td>' +
          '<td>' + esc(insurerOf(p.insurerId).name || '—') + '</td><td class="right num">' + money(p.premium || 0) + '</td>' +
          '<td class="right num" style="color:' + (lr > 85 ? '#C0392B' : lr > 70 ? '#C77D08' : '#0B7A4D') + ';font-weight:700">' + lr.toFixed(0) + '%</td>' +
          '<td class="num tiny">' + esc(p.end || '') + '</td><td>' + pill(p.status || '—') + '</td></tr>';
      }).join('') + '</tbody></table></div></div>';
  },
  after() {
    const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); };
    $('#csv').onclick = () => downloadCsv('brokerdesk-clients.csv', [['Client', 'Sector', 'City', 'Members', 'Premium', 'Renewal']].concat(BD.clients.map((c) => { const p = BD.policies.find((x) => x.clientId === c.id) || {}; return [c.name, c.sector, c.city, c.employees, p.premium, p.end]; })));
    $$('#view tr[data-cl]').forEach((tr) => { tr.onclick = () => clientDrawer(tr.dataset.cl); });
  }
};

function clientDrawer(id) {
  const c = clientOf(id), p = BD.policies.find((x) => x.clientId === id) || {};
  const mem = BD.members.filter((m) => m.clientId === id);
  const aps = BD.approvals.filter((a) => a.clientId === id);
  const lr = (clientClaims(id) / (p.premium || 1)) * 100;
  openDrawer(esc(c.name),
    '<div class="tiny muted" style="margin-bottom:12px">' + esc(c.sector) + ' · ' + esc(c.city) + ' · <span class="ar">' + esc(c.ar) + '</span></div>' +
    '<dl class="kv"><dt>HR contact</dt><dd>' + esc(c.contact) + ', ' + esc(c.role) + '</dd>' +
    '<dt>Email</dt><dd>' + esc(c.email) + '</dd><dt>Phone</dt><dd>' + esc(c.phone) + '</dd>' +
    '<dt>Insurer</dt><dd>' + esc(insurerOf(p.insurerId).name) + ' · TPA ' + esc(insurerOf(p.tpaId).name) + '</dd>' +
    '<dt>Policy</dt><dd>' + esc(p.id) + ' · ' + esc(p.start) + ' to ' + esc(p.end) + '</dd>' +
    '<dt>Premium</dt><dd class="num">' + money(p.premium) + ' (' + money(p.perMember) + ' per member)</dd>' +
    '<dt>Limit / co-pay</dt><dd class="num">' + money(p.limit) + ' per member · ' + p.copay + '% co-pay · network ' + esc(p.network) + '</dd>' +
    '<dt>Commission</dt><dd class="num">' + p.commissionPct + '% (' + money(p.premium * p.commissionPct / 100) + ')</dd>' +
    '<dt>Members</dt><dd>' + mem.length + ' in the demo sample · ' + c.employees.toLocaleString('en-US') + ' on the policy</dd>' +
    '<dt>Loss ratio</dt><dd style="color:' + (lr > 85 ? '#C0392B' : '#0B7A4D') + '">' + lr.toFixed(1) + '%</dd></dl>' +
    '<h4 style="margin:18px 0 8px;font-size:13px">Approvals in the sample</h4>' +
    (aps.length ? aps.slice(0, 6).map((a) => '<div class="list-row"><span class="dot" style="background:' + (apStatus(a) === 'Rejected' ? '#C0392B' : apStatus(a) === 'Pending' ? '#C77D08' : '#0F9D63') + '"></span><div><b>' + esc(a.ref) + ' · ' + esc(memberOf(a.memberId).name) + '</b><p>' + esc(a.diagnosis) + ' · ' + money(a.requested) + '</p></div><span class="when">' + pill(apStatus(a)) + '</span></div>').join('') : '<div class="empty">No cases in the sample.</div>'),
    '<button class="btn sm" id="dmail">Email the HR contact</button><button class="btn ghost sm" id="dquote">Start a quote</button>');
  $('#dmail').onclick = () => { toast('Draft email to ' + c.email + ' (demo — nothing sent)'); };
  $('#dquote').onclick = () => { closeDrawer(); location.hash = '#quotes'; };
}

V.members = {
  title: 'Members', sub: 'People covered, their plans and their cases', ar: 'الأعضاء',
  render() {
    const rows = BD.members.filter((m) => !Q.s || (m.name + m.dept + clientOf(m.clientId).name).toLowerCase().includes(Q.s));
    return '<div class="box"><div class="filters"><input id="f" placeholder="Search member, department, client" value="' + esc(Q.s) + '" style="min-width:280px">' +
      '<span class="badge soft">' + rows.length + ' of ' + BD.members.length + ' members</span><span style="margin-left:auto"></span><button class="btn ghost sm" id="csv">Export CSV</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Member</th><th>Client</th><th>Department</th><th class="right">Dependants</th><th>Policy</th><th>Status</th></tr></thead><tbody>' +
      rows.map((m) => '<tr data-mb="' + m.id + '"><td><div class="who">' + avatar(m.name) + '<div><b>' + esc(m.name) + '</b><span>' + esc(m.jobTitle) + '</span></div></div></td>' +
        '<td>' + esc(clientOf(m.clientId).name) + '</td><td>' + esc(m.dept) + '</td><td class="right num">' + m.dependents + '</td>' +
        '<td class="num tiny">' + esc(m.policyId) + '</td><td>' + pill(m.status) + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  },
  after() {
    const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); };
    $('#csv').onclick = () => downloadCsv('brokerdesk-members.csv', [['Member', 'Client', 'Department', 'Dependants', 'Policy', 'Status']].concat(BD.members.map((m) => [m.name, clientOf(m.clientId).name, m.dept, m.dependents, m.policyId, m.status])));
    $$('#view tr[data-mb]').forEach((tr) => { tr.onclick = () => memberDrawer(tr.dataset.mb); });
  }
};

function memberDrawer(id) {
  const m = memberOf(id), p = policyOf(m.policyId);
  const aps = BD.approvals.filter((a) => a.memberId === id);
  openDrawer(esc(m.name),
    '<div class="tiny muted" style="margin-bottom:12px">' + esc(m.jobTitle) + ' · ' + esc(m.dept) + ' · ' + esc(clientOf(m.clientId).name) + '</div>' +
    '<dl class="kv"><dt>Member ID</dt><dd class="num">' + esc(m.id) + '</dd><dt>National ID</dt><dd class="num">' + esc(m.nationalId) + '</dd>' +
    '<dt>Date of birth</dt><dd>' + esc(m.dob) + '</dd><dt>Dependants</dt><dd>' + m.dependents + '</dd>' +
    '<dt>Joined</dt><dd>' + esc(m.joinDate) + '</dd><dt>Status</dt><dd>' + pill(m.status) + '</dd>' +
    '<dt>Policy</dt><dd>' + esc(p.id) + ' · ' + esc(insurerOf(p.insurerId).name) + '</dd>' +
    '<dt>Limit</dt><dd class="num">' + money(p.limit) + ' · ' + p.copay + '% co-pay</dd></dl>' +
    '<h4 style="margin:18px 0 8px;font-size:13px">Case history</h4>' +
    (aps.length ? aps.map((a) => '<div class="list-row"><span class="dot" style="background:' + (apStatus(a) === 'Rejected' ? '#C0392B' : apStatus(a) === 'Pending' ? '#C77D08' : '#0F9D63') + '"></span><div><b>' + esc(a.ref) + ' · ' + esc(a.diagnosis) + '</b><p>' + esc(a.icd) + ' · ' + esc(a.provider) + ' · ' + money(a.requested) + '</p></div><span class="when">' + pill(apStatus(a)) + '</span></div>').join('') : '<div class="empty">No cases in the sample.</div>'));
}
