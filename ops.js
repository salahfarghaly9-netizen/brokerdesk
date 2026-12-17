/* BrokerDesk views: insurers and TPAs, quotes, policies */
let SEL_RFP = 'rfq-2';

V.insurers = {
  title: 'Insurers & TPAs', sub: 'The panel, the people and how they perform', ar: 'شركات التأمين ومقدمو الخدمة',
  render() {
    const cards = BD.insurers.filter((i) => !Q.s || (i.name + i.type + i.contact).toLowerCase().includes(Q.s)).map((i) => {
      const pols = BD.policies.filter((p) => p.insurerId === i.id || p.tpaId === i.id);
      const aps = BD.approvals.filter((a) => a.insurerId === i.id || a.tpaId === i.id);
      const done = aps.filter((a) => apStatus(a) !== 'Pending');
      const okRate = done.length ? (done.filter((a) => ['Approved', 'Partial'].includes(apStatus(a))).length / done.length) * 100 : 0;
      const tat = done.length ? done.reduce((s, a) => a + (a.tatHours || 0), 0) / done.length : 0;
      return '<div class="tile" style="padding:18px">' +
        '<div style="display:flex;gap:10px;align-items:center"><span class="dot" style="width:34px;height:34px;border-radius:10px;background:' + (i.type === 'TPA' ? '#6E56CF' : '#0E5A8A') + ';color:#fff;display:grid;place-items:center;font-weight:800;font-size:12px">' + esc(i.short) + '</span>' +
        '<div><b style="font-size:14px">' + esc(i.name) + '</b><div class="tiny muted">' + esc(i.type) + ' · network ' + esc(i.network) + ' · tier ' + esc(i.tier) + '</div></div></div>' +
        '<div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:14px 0;font-size:12px">' +
        '<div><span class="muted">Policies</span><br><b class="num">' + pols.length + '</b></div>' +
        '<div><span class="muted">Approval rate</span><br><b class="num">' + okRate.toFixed(0) + '%</b></div>' +
        '<div><span class="muted">Avg turnaround</span><br><b class="num">' + tat.toFixed(1) + ' h</b></div>' +
        '<div><span class="muted">Cases</span><br><b class="num">' + aps.length + '</b></div></div>' +
        '<div class="tiny" style="border-top:1px solid var(--line2);padding-top:10px"><b>' + esc(i.contact) + '</b> · ' + esc(i.role) + '<br>' +
        '<span class="muted">' + esc(i.email) + '</span><br><span class="muted">' + esc(i.phone) + '</span></div>' +
        '</div>';
    }).join('');
    return '<div class="note" style="margin-bottom:14px">Demo contacts. A real brokerage keeps this directory with each insurer\'s underwriting, claims and TPA escalation contacts, so a rejected case has a named person to call.</div>' +
      '<div class="filters" style="background:#fff;border:1px solid var(--line);border-radius:12px;margin-bottom:16px"><input id="f" placeholder="Search insurer, TPA or contact" value="' + esc(Q.s) + '" style="min-width:280px"><span class="badge soft">' + BD.insurers.length + ' on the panel</span></div>' +
      '<div class="grid-3" style="margin-top:0">' + cards + '</div>';
  },
  after() { const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); }; }
};

V.quotes = {
  title: 'Quotes', sub: 'One request, every insurer, side by side', ar: 'عروض الأسعار',
  render() {
    const rfp = BD.rfps.find((r) => r.id === SEL_RFP) || BD.rfps[0];
    const rows = BD.qrows.filter((q) => q.rfpId === rfp.id);
    const best = rows.length ? Math.min.apply(null, rows.map((r) => r.premium)) : 0;
    const maxLimit = rows.length ? Math.max.apply(null, rows.map((r) => r.limit)) : 0;
    const rec = store.data.rec[rfp.id];
    return '<div class="cols c3" style="margin-top:0">' + BD.rfps.map((r) => {
      const c = clientOf(r.clientId);
      const qn = BD.qrows.filter((q) => q.rfpId === r.id).length;
      return '<div class="tile" data-rfp="' + r.id + '" style="cursor:pointer;border-color:' + (r.id === rfp.id ? '#0B7FA8' : 'var(--line)') + ';box-shadow:' + (r.id === rfp.id ? '0 0 0 3px #DCEEF8' : 'none') + '">' +
        '<div style="display:flex;justify-content:space-between;align-items:flex-start"><b style="font-size:14px">' + esc(c.name) + '</b>' + pill(r.status) + '</div>' +
        '<p class="tiny muted" style="margin-top:6px">' + esc(r.title) + '</p>' +
        '<div class="tiny" style="margin-top:10px;display:flex;gap:12px"><span><b class="num">' + qn + '</b> quotes</span><span>due <b>' + esc(r.due) + '</b></span><span><b class="num">' + r.members + '</b> members</span></div></div>';
    }).join('') + '</div>' +

      '<div class="box" style="margin-top:16px"><div class="box-head"><h3>' + esc(clientOf(rfp.clientId).name) + ' — comparison</h3>' +
      '<span class="badge soft">' + rows.length + ' insurers</span><span class="more">' + esc(rfp.notes) + '</span></div>' +
      (rows.length ? '<div style="overflow:auto"><table class="cmp"><thead><tr><th>Insurer</th><th class="right">Annual premium</th><th class="right">Per member</th><th class="right">Limit</th><th>Network</th><th class="right">Co-pay</th><th class="right">Deductible</th><th>Chronic</th><th>Maternity</th><th>TPA</th><th>Valid to</th><th></th></tr></thead><tbody>' +
        rows.map((q) => {
          const ins = insurerOf(q.insurerId);
          const isBest = q.premium === best, isTop = q.limit === maxLimit;
          return '<tr><td><b>' + esc(ins.name) + '</b><div class="tiny muted">' + esc(q.note) + '</div></td>' +
            '<td class="right num' + (isBest ? ' best' : '') + '" style="font-weight:700">' + money(q.premium) + (isBest ? '<div class="tiny" style="color:#0B7A4D">lowest</div>' : '') + '</td>' +
            '<td class="right num">' + money(q.perMember) + '</td>' +
            '<td class="right num' + (isTop ? ' best' : '') + '">' + money(q.limit) + '</td>' +
            '<td>' + esc(q.network) + '</td><td class="right num">' + q.copay + '%</td><td class="right num">' + money(q.deductible) + '</td>' +
            '<td class="tiny">' + esc(q.chronic) + '</td><td class="tiny">' + esc(q.maternity) + '</td><td class="tiny">' + esc(q.tpa) + '</td><td class="tiny num">' + esc(q.validity) + '</td>' +
            '<td><button class="btn ' + (rec === q.insurerId ? '' : 'ghost') + ' sm" data-rec="' + q.insurerId + '">' + (rec === q.insurerId ? 'Recommended' : 'Recommend') + '</button></td></tr>';
        }).join('') + '</tbody></table></div>' +
        '<div class="box-body" style="display:flex;gap:10px;flex-wrap:wrap;border-top:1px solid var(--line2)"><button class="btn" id="send">Send comparison to client</button><button class="btn ghost" id="csv">Export comparison</button>' +
        '<span class="tiny muted" style="align-self:center">Recommendation is saved on this browser only — demo.</span></div>' : '<div class="empty">No quotes yet for this request.</div>') +
      '</div>';
  },
  after() {
    $$('[data-rfp]').forEach((el) => { el.onclick = () => { SEL_RFP = el.dataset.rfp; render(); }; });
    $$('[data-rec]').forEach((b) => { b.onclick = (e) => { e.stopPropagation(); store.data.rec[SEL_RFP] = b.dataset.rec; store.save(); toast('Recommendation saved: ' + insurerOf(b.dataset.rec).name); render(); }; });
    const s = $('#send'); if (s) s.onclick = () => toast('Comparison prepared for ' + clientOf((BD.rfps.find((r) => r.id === SEL_RFP) || {}).clientId).name + ' (demo — nothing sent)');
    const c = $('#csv'); if (c) c.onclick = () => {
      const rows = BD.qrows.filter((q) => q.rfpId === SEL_RFP);
      downloadCsv('brokerdesk-quotes.csv', [['Insurer', 'Premium', 'Per member', 'Limit', 'Network', 'Co-pay', 'Deductible', 'Valid to']].concat(rows.map((q) => [insurerOf(q.insurerId).name, q.premium, q.perMember, q.limit, q.network, q.copay, q.deductible, q.validity])));
    };
  }
};

V.policies = {
  title: 'Policies', sub: 'What is in force, what changed, what expires', ar: 'الوثائق',
  render() {
    const rows = BD.policies.filter((p) => !Q.s || (clientOf(p.clientId).name + p.id + insurerOf(p.insurerId).name).toLowerCase().includes(Q.s));
    return '<div class="kpis" style="margin-bottom:16px">' +
      kpi('Policies in force', String(BD.policies.filter((p) => p.status !== 'Expired').length), BD.policies.length + ' in the book', 'flat', [8, 9, 10, 11, 11, 12]) +
      kpi('Annual premium', money(stats().premium), 'Gross written for the book', 'flat', [70, 72, 74, 78, 82, 86]) +
      kpi('Commission income', money(BD.policies.reduce((s, p) => s + p.premium * p.commissionPct / 100, 0)), 'Blended ' + (BD.policies.reduce((s, p) => s + p.commissionPct, 0) / BD.policies.length).toFixed(1) + '%', 'up', [40, 42, 45, 47, 49, 52]) +
      kpi('Endorsements open', String(BD.endorsements.filter((e) => e.status !== 'Applied').length), BD.endorsements.length + ' this month', 'flat', [2, 3, 1, 4, 3, 2]) +
      '</div>' +
      '<div class="box"><div class="filters"><input id="f" placeholder="Search policy, client, insurer" value="' + esc(Q.s) + '" style="min-width:260px"><span class="badge soft">' + rows.length + ' policies</span><span style="margin-left:auto"></span><button class="btn ghost sm" id="csv">Export CSV</button></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Policy</th><th>Client</th><th>Insurer / TPA</th><th class="right">Members</th><th class="right">Premium</th><th class="right">Limit</th><th>Period</th><th>Status</th></tr></thead><tbody>' +
      rows.map((p) => '<tr data-pol="' + p.id + '"><td class="num"><b>' + esc(p.id.toUpperCase()) + '</b><div class="tiny muted">' + esc(p.type) + '</div></td>' +
        '<td>' + esc(clientOf(p.clientId).name) + '</td><td>' + esc(insurerOf(p.insurerId).short) + ' / ' + esc(insurerOf(p.tpaId).short) + '</td>' +
        '<td class="right num">' + p.members.toLocaleString('en-US') + '</td><td class="right num">' + money(p.premium) + '</td><td class="right num">' + money(p.limit) + '</td>' +
        '<td class="tiny num">' + esc(p.start) + ' → ' + esc(p.end) + '</td><td>' + pill(p.status) + '</td></tr>').join('') +
      '</tbody></table></div></div>' +
      '<div class="box" style="margin-top:16px"><div class="box-head"><h3>Endorsements this month</h3><span class="badge soft">additions, deletions, corrections</span></div>' +
      '<div class="table-wrap"><table class="tbl"><thead><tr><th>Ref</th><th>Policy</th><th>Type</th><th class="right">Members</th><th class="right">Premium effect</th><th>Date</th><th>Status</th></tr></thead><tbody>' +
      BD.endorsements.map((e) => '<tr><td class="num">' + esc(e.ref) + '</td><td class="num">' + esc(e.policyId.toUpperCase()) + '<div class="tiny muted">' + esc(clientOf(policyOf(e.policyId).clientId).name) + '</div></td>' +
        '<td>' + esc(e.type) + '</td><td class="right num">' + e.members + '</td><td class="right num" style="color:' + (e.premium < 0 ? '#0B7A4D' : '#0B1524') + '">' + money(e.premium) + '</td>' +
        '<td class="tiny num">' + esc(e.date) + '</td><td>' + pill(e.status) + '</td></tr>').join('') +
      '</tbody></table></div></div>';
  },
  after() {
    const f = $('#f'); if (f) f.oninput = () => { Q.s = f.value.trim().toLowerCase(); render(); };
    $('#csv').onclick = () => downloadCsv('brokerdesk-policies.csv', [['Policy', 'Client', 'Insurer', 'Members', 'Premium', 'Start', 'End', 'Status']].concat(BD.policies.map((p) => [p.id, clientOf(p.clientId).name, insurerOf(p.insurerId).name, p.members, p.premium, p.start, p.end, p.status])));
    $$('#view tr[data-pol]').forEach((tr) => { tr.onclick = () => policyDrawer(tr.dataset.pol); });
  }
};

function policyDrawer(id) {
  const p = policyOf(id), c = clientOf(p.clientId);
  const ens = BD.endorsements.filter((e) => e.policyId === id);
  openDrawer('Policy ' + p.id.toUpperCase() + ' — ' + esc(c.name),
    '<dl class="kv"><dt>Client</dt><dd>' + esc(c.name) + '</dd><dt>Insurer</dt><dd>' + esc(insurerOf(p.insurerId).name) + '</dd>' +
    '<dt>TPA</dt><dd>' + esc(insurerOf(p.tpaId).name) + '</dd><dt>Period</dt><dd>' + esc(p.start) + ' to ' + esc(p.end) + ' (' + daysTo(p.end) + ' days left)</dd>' +
    '<dt>Members</dt><dd class="num">' + p.members.toLocaleString('en-US') + '</dd><dt>Premium</dt><dd class="num">' + money(p.premium) + '</dd>' +
    '<dt>Commission</dt><dd class="num">' + p.commissionPct + '% · ' + money(p.premium * p.commissionPct / 100) + '</dd>' +
    '<dt>Benefit</dt><dd class="num">' + money(p.limit) + ' per member · ' + p.copay + '% co-pay · ' + money(p.deductible) + ' deductible</dd>' +
    '<dt>Status</dt><dd>' + pill(p.status) + '</dd></dl>' +
    '<h4 style="margin:18px 0 8px;font-size:13px">Documents</h4>' +
    ['Signed policy schedule (PDF)', 'Member census as at inception (XLSX)', 'Benefit table and network list (PDF)', 'Commission agreement (PDF)'].map((d) => '<div class="list-row"><span class="dot"></span><div><b>' + esc(d) + '</b><p>Stored on the policy file</p></div></div>').join('') +
    '<h4 style="margin:18px 0 8px;font-size:13px">Endorsements</h4>' +
    (ens.length ? ens.map((e) => '<div class="list-row"><span class="dot" style="background:#6E56CF"></span><div><b>' + esc(e.ref) + ' · ' + esc(e.type) + '</b><p>' + e.members + ' members · ' + money(e.premium) + '</p></div><span class="when">' + pill(e.status) + '</span></div>').join('') : '<div class="empty">No endorsements.</div>'),
    '<button class="btn sm" id="pren">Open renewal</button><button class="btn ghost sm" id="pcov">Add member</button>');
  $('#pren').onclick = () => { closeDrawer(); location.hash = '#renewals'; };
  $('#pcov').onclick = () => toast('Member addition drafted (demo)');
}
