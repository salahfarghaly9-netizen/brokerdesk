/* BrokerDesk client portal — pricing model, state and the request wizard */
const PKEY = 'bd_portal_v1';
const P = { requests: [], claims: [], inquiries: [] };
(function load() { try { const s = JSON.parse(localStorage.getItem(PKEY) || 'null'); if (s) { P.requests = s.requests || []; P.claims = s.claims || []; P.inquiries = s.inquiries || []; } } catch (e) { } })();
function psave() { try { localStorage.setItem(PKEY, JSON.stringify(P)); } catch (e) { } }
function refOf(p) { return p + '-' + new Date().getFullYear() + '-' + String(Math.floor(Math.random() * 9000) + 1000); }
function r2(n) { return Math.round(n / 100) * 100; }
function egp(n) { return 'EGP ' + Math.round(n).toLocaleString('en-US'); }

/* ---- planning factors (BrokerDesk assumptions, published on screen) ---- */
const LIMITS = [
  { k: '100k', label: 'EGP 100,000 per member', base: { A: 7800, B: 6400 } },
  { k: '250k', label: 'EGP 250,000 per member', base: { A: 11900, B: 9600 } },
  { k: '500k', label: 'EGP 500,000 per member', base: { A: 16400, B: 13200 } },
  { k: '1m', label: 'EGP 1,000,000 per member', base: { A: 24500, B: 19800 } }
];
const BANDS = [
  { max: 17, f: 0.55, label: '0–17' }, { max: 25, f: 0.80, label: '18–25' }, { max: 35, f: 1.00, label: '26–35' },
  { max: 45, f: 1.22, label: '36–45' }, { max: 55, f: 1.55, label: '46–55' }, { max: 64, f: 1.95, label: '56–64' },
  { max: 200, f: 2.60, label: '65+' }
];
const COPAY = [{ v: 0, f: 1.18, label: '0% — insurer pays everything' }, { v: 10, f: 1.06, label: '10%' }, { v: 20, f: 1.00, label: '20%' }, { v: 30, f: 0.92, label: '30%' }];
const DED = [{ v: 0, f: 1.00, label: 'Nil' }, { v: 250, f: 0.97, label: 'EGP 250' }, { v: 500, f: 0.94, label: 'EGP 500' }, { v: 1000, f: 0.90, label: 'EGP 1,000' }];
const GOVS = [
  { k: 'cairo', label: 'Cairo / Giza / Qalyubia', f: 1.06 }, { k: 'alex', label: 'Alexandria', f: 1.03 },
  { k: 'delta', label: 'Delta', f: 1.00 }, { k: 'upper', label: 'Upper Egypt', f: 0.97 }, { k: 'redsea', label: 'Red Sea / South Sinai', f: 1.02 }
];
const SIZES = [{ max: 4, f: 1.25, label: '1–4' }, { max: 9, f: 1.12, label: '5–9' }, { max: 49, f: 1.00, label: '10–49' }, { max: 199, f: 0.94, label: '50–199' }, { max: 499, f: 0.89, label: '200–499' }, { max: 1e9, f: 0.85, label: '500+' }];
const CHRONIC_LOAD = 0.18, INDIVIDUAL_LOAD = 1.15, MATERNITY = { company: 0.09, family: 0.14 }, DENTAL = 0.06, OPTICAL = 0.04;

function band(age) { return BANDS.find((b) => age <= b.max) || BANDS[BANDS.length - 1]; }
function sizeOf(n) { return SIZES.find((s) => n <= s.max) || SIZES[SIZES.length - 1]; }
function copayOf(v) { return COPAY.find((c) => c.v === +v) || COPAY[2]; }
function dedOf(v) { return DED.find((d) => d.v === +v) || DED[0]; }
function govOf(k) { return GOVS.find((g) => g.k === k) || GOVS[0]; }
function limitOf(k) { return LIMITS.find((l) => l.k === k) || LIMITS[1]; }

function price(members, specs, kind, gov) {
  const L = limitOf(specs.limit), net = specs.network === 'A' ? 'A' : 'B';
  const cp = copayOf(specs.copay), dd = dedOf(specs.deductible), gv = govOf(gov);
  const rows = members.map((m) => {
    const b = band(+m.age || 30);
    const base = L.base[net] * b.f;
    return { rel: m.rel, age: m.age, band: b.label, base: base, chronic: m.chronic ? base * CHRONIC_LOAD : 0 };
  });
  const baseSum = rows.reduce((s, r) => s + r.base, 0);
  const chronicSum = rows.reduce((s, r) => s + r.chronic, 0);
  const copayAdj = baseSum * (cp.f - 1);
  const dedAdj = baseSum * (dd.f - 1);
  const govAdj = baseSum * (gv.f - 1);
  const sz = kind === 'company' ? sizeOf(members.length) : { f: INDIVIDUAL_LOAD, label: 'Individual / family' };
  const beforeSize = baseSum + chronicSum + copayAdj + dedAdj + govAdj;
  const sizeAdj = beforeSize * (sz.f - 1);
  const matPct = kind === 'company' ? MATERNITY.company : MATERNITY.family;
  const mat = specs.maternity ? (beforeSize + sizeAdj) * matPct : 0;
  const den = specs.dental ? (beforeSize + sizeAdj) * DENTAL : 0;
  const opt = specs.optical ? (beforeSize + sizeAdj) * OPTICAL : 0;
  const total = r2(beforeSize + sizeAdj + mat + den + opt);
  return {
    rows: rows, total: total, perMember: r2(total / Math.max(1, members.length)), monthly: r2(total / 12),
    lines: [
      { label: 'Base premium — ' + L.label + ', network ' + net, amount: r2(baseSum), note: rows.length + ' member(s), rated by age band' },
      { label: 'Co-pay ' + cp.v + '%', amount: r2(copayAdj), note: cp.f === 1 ? 'no change' : ((cp.f - 1) * 100).toFixed(0) + '% on base' },
      { label: 'Deductible ' + dd.label, amount: r2(dedAdj), note: dd.f === 1 ? 'no change' : ((dd.f - 1) * 100).toFixed(0) + '% on base' },
      { label: 'Chronic loading', amount: r2(chronicSum), note: members.filter((m) => m.chronic).length + ' member(s) declared, +18% each' },
      { label: 'Governorate — ' + gv.label, amount: r2(govAdj), note: ((gv.f - 1) * 100).toFixed(0) + '% on base' },
      { label: (kind === 'company' ? 'Group size ' + sz.label : 'Individual / family loading'), amount: r2(sizeAdj), note: ((sz.f - 1) * 100).toFixed(0) + '% on base and loadings' },
      { label: 'Maternity', amount: r2(mat), note: specs.maternity ? (matPct * 100).toFixed(0) + '% rider, waiting period applies' : 'not included' },
      { label: 'Dental', amount: r2(den), note: specs.dental ? '6% rider' : 'not included' },
      { label: 'Optical', amount: r2(opt), note: specs.optical ? '4% rider' : 'not included' }
    ],
    limit: L, network: net, copay: cp, ded: dd, gov: gv, size: sz
  };
}

/* ---- wizard state ---- */
const W = {
  step: 1, kind: 'company',
  client: { name: 'Nadia Sherif', company: 'Zamalek Legal LLP', email: 'n.sherif@zamaleklegal.example', phone: '+20 100 111 2209', governorate: 'cairo' },
  members: [{ rel: 'Employee', age: 34, chronic: false }, { rel: 'Employee', age: 41, chronic: false }, { rel: 'Employee', age: 29, chronic: false }],
  specs: { limit: '250k', network: 'B', copay: 20, deductible: 0, maternity: true, dental: false, optical: false }
};

function head(title, sub, ar) {
  return '<div class="page-head" style="margin-bottom:14px"><div><h1>' + title + '</h1><div class="sub">' + sub + (ar ? ' · <span class="ar">' + ar + '</span>' : '') + '</div></div></div>';
}
function stepsBar() {
  const s = W.step, items = [['1', 'Who is covered', 'company or family'], ['2', 'People and ages', 'who goes on the plan'], ['3', 'Cover and limits', 'what you want covered'], ['4', 'Your estimate', 'price with the assumptions']];
  return '<div class="steps">' + items.map((it, i) => '<div class="' + (s === i + 1 ? 'on' : s > i + 1 ? 'done' : '') + '"><b>' + it[0] + '. ' + it[1] + '</b>' + it[2] + '</div>').join('') + '</div>';
}

function stepWho() {
  const c = W.client;
  return '<div class="panel"><h3>Who is asking</h3><div class="hint">A company scheme, or a family / individual plan. This decides the group-size factor.</div><div class="warnline"><b>Demo — fictional data only.</b> Do not enter the contact details of a real company or a real person. This build has no server and no login.</div>' +
    '<div class="chips" style="margin-bottom:16px">' +
    ['company', 'family'].map((k) => '<button class="chip2 ' + (W.kind === k ? 'on' : '') + '" data-kind="' + k + '">' + (k === 'company' ? 'A company scheme' : 'Family / individual') + '</button>').join('') + '</div>' +
    '<div class="row-2"><div class="field"><label>Your name</label><input id="c_name" value="' + esc(c.name) + '"></div>' +
    '<div class="field"><label>' + (W.kind === 'company' ? 'Company' : 'Family name') + '</label><input id="c_company" value="' + esc(c.company) + '"></div></div>' +
    '<div class="row-2"><div class="field"><label>Email</label><input id="c_email" value="' + esc(c.email) + '"></div>' +
    '<div class="field"><label>Phone / WhatsApp</label><input id="c_phone" value="' + esc(c.phone) + '"></div></div>' +
    '<div class="field"><label>Governorate</label><select id="c_gov">' + GOVS.map((g) => '<option value="' + g.k + '"' + (c.governorate === g.k ? ' selected' : '') + '>' + g.label + '</option>').join('') + '</select></div>' +
    '<div style="display:flex;gap:9px;margin-top:6px"><button class="btn" data-next="1">Continue</button></div></div>';
}

function stepPeople() {
  return '<div class="panel"><h3>People and ages</h3><div class="hint">Age is the single biggest driver. Add each person with their age at the start of cover.</div><div class="warnline"><b>Demo — fictional data only.</b> Do not enter real employee or family names, ages or medical details.</div>' +
    '<div class="mrow" style="font-size:11px;text-transform:uppercase;letter-spacing:.06em;color:#8A97A6"><span>Relation / role</span><span>Age</span><span>Chronic</span><span></span></div>' +
    W.members.map((m, i) => '<div class="mrow"><input data-i="' + i + '" data-f="rel" value="' + esc(m.rel) + '">' +
      '<input data-i="' + i + '" data-f="age" type="number" min="0" max="99" value="' + esc(m.age) + '">' +
      '<select data-i="' + i + '" data-f="chronic"><option value=""' + (!m.chronic ? ' selected' : '') + '>No</option><option value="1"' + (m.chronic ? ' selected' : '') + '>Yes</option></select>' +
      '<button class="x" data-del="' + i + '">×</button></div>').join('') +
    '<div style="display:flex;gap:9px;margin-top:10px;flex-wrap:wrap"><button class="btn ghost sm" data-add="1">Add one person</button>' +
    '<button class="btn ghost sm" data-add="5">Add 5</button><button class="btn ghost sm" data-add="10">Add 10</button>' +
    '<span class="tiny muted" style="align-self:center">' + W.members.length + ' on the plan</span></div>' +
    '<div style="display:flex;gap:9px;margin-top:18px"><button class="btn ghost" data-prev="1">Back</button><button class="btn" data-next="1">Continue</button></div></div>';
}

function stepCover() {
  const s = W.specs;
  return '<div class="panel"><h3>Cover and limits</h3><div class="hint">These are the levers that move the price. Change one and the estimate on the next screen follows it.</div>' +
    '<div class="field"><label>Annual limit per member</label><div class="chips">' + LIMITS.map((l) => '<button class="chip2 ' + (s.limit === l.k ? 'on' : '') + '" data-limit="' + l.k + '">' + l.label + '</button>').join('') + '</div></div>' +
    '<div class="field"><label>Network</label><div class="chips">' +
    '<button class="chip2 ' + (s.network === 'A' ? 'on' : '') + '" data-net="A">A — premium hospitals</button>' +
    '<button class="chip2 ' + (s.network === 'B' ? 'on' : '') + '" data-net="B">B — wide list, agreed rates</button></div>' +
    '<div class="tiny muted" style="margin-top:6px">Network A costs about 20% more on the base rate. It is a provider list, not a quality ranking.</div></div>' +
    '<div class="row-2"><div class="field"><label>Co-pay on outpatient</label><select id="s_copay">' + COPAY.map((c) => '<option value="' + c.v + '"' + (s.copay === c.v ? ' selected' : '') + '>' + c.label + '</option>').join('') + '</select></div>' +
    '<div class="field"><label>Deductible per case</label><select id="s_ded">' + DED.map((d) => '<option value="' + d.v + '"' + (s.deductible === d.v ? ' selected' : '') + '>' + d.label + '</option>').join('') + '</select></div></div>' +
    '<div class="field"><label>Add-ons</label><div class="chips">' +
    '<button class="chip2 ' + (s.maternity ? 'on' : '') + '" data-add-on="maternity">Maternity</button>' +
    '<button class="chip2 ' + (s.dental ? 'on' : '') + '" data-add-on="dental">Dental</button>' +
    '<button class="chip2 ' + (s.optical ? 'on' : '') + '" data-add-on="optical">Optical</button></div>' +
    '<div class="tiny muted" style="margin-top:6px">Maternity and chronic conditions carry waiting periods; the estimate does not shorten them.</div></div>' +
    '<div style="display:flex;gap:9px;margin-top:6px"><button class="btn ghost" data-prev="1">Back</button><button class="btn" data-next="1">See the estimate</button></div></div>';
}

function stepPrice() {
  const e = price(W.members, W.specs, W.kind, W.client.governorate);
  const total = e.total;
  return '<div class="price">' +
    '<div class="panel"><h3>Indicative annual premium</h3><div class="hint">For ' + W.members.length + ' member(s), ' + e.limit.label + ', network ' + e.network + ', ' + e.copay.v + '% co-pay.</div>' +
    '<div class="bigprice">' + egp(total) + '</div>' +
    '<div class="tiny muted" style="margin-top:6px">' + egp(e.perMember) + ' per member per year · about ' + egp(e.monthly) + ' a month</div>' +
    '<div class="note" style="margin-top:16px"><b>Indicative estimate, not a quote.</b> It is built from BrokerDesk planning factors, published below, not from any insurer\'s tariff. The final premium comes from the insurer after underwriting and the census you sign — it can be higher or lower.</div>' +
    '<table class="tbl2" style="margin-top:16px"><thead><tr><th>Member</th><th>Age</th><th>Band</th><th class="right">Rate</th><th class="right">Chronic</th></tr></thead><tbody>' +
    e.rows.map((r) => '<tr><td>' + esc(r.rel) + '</td><td class="num">' + esc(r.age) + '</td><td>' + r.band + '</td><td class="right num">' + egp(r.base) + '</td><td class="right num">' + (r.chronic ? egp(r.chronic) : '—') + '</td></tr>').join('') +
    '</tbody></table>' +
    '<div style="display:flex;gap:9px;margin-top:18px;flex-wrap:wrap"><button class="btn ghost" data-prev="1">Adjust</button><button class="btn" id="sendreq">Save demo request</button></div></div>' +
    '<div><div class="panel"><h3>What moves the price</h3><table class="tbl2"><tbody>' +
    e.lines.map((l) => '<tr><td>' + esc(l.label) + '<div class="tiny muted">' + esc(l.note) + '</div></td><td class="right num" style="white-space:nowrap">' + (l.amount >= 0 ? '+' : '') + egp(l.amount) + '</td></tr>').join('') +
    '<tr><td><b>Indicative total</b></td><td class="right num"><b>' + egp(total) + '</b></td></tr></tbody></table></div>' +
    '<div class="panel" style="margin-top:14px"><h3>What this estimate does not cover</h3><ul style="margin:8px 0 0;padding-left:18px;font-size:13px;color:#1B2A3B">' +
    '<li>Pre-existing conditions in the first policy year, unless the insurer accepts them with a loading.</li>' +
    '<li>Waiting periods: chronic conditions 3–6 months, maternity 6–10 months depending on the insurer.</li>' +
    '<li>Dental and optical unless you added them above.</li>' +
    '<li>Cosmetic treatment, fertility treatment, experimental procedures, and treatment outside the agreed network at full cost.</li>' +
    '<li>The insurer\'s own exclusions in the policy wording, which always win over this estimate.</li></ul></div>' +
    '<div class="panel" style="margin-top:14px"><h3>Assumptions on screen</h3><div class="tiny muted" style="line-height:1.7">Base rate per adult member for the chosen limit and network (network A about 20% above B). Age bands: 0–17 ×0.55, 18–25 ×0.80, 26–35 ×1.00, 36–45 ×1.22, 46–55 ×1.55, 56–64 ×1.95, 65+ ×2.60. Co-pay 0% +18%, 10% +6%, 20% none, 30% −8%. Deductible EGP 250 −3%, 500 −6%, 1,000 −10%. Chronic loading +18% on that member. Governorate: Cairo/Giza/Qalyubia +6%, Alexandria +3%, Delta 0, Upper Egypt −3%, Red Sea/South Sinai +2%. Group size: 1–4 +25%, 5–9 +12%, 10–49 0, 50–199 −6%, 200–499 −11%, 500+ −15%. Maternity 9% (company) or 14% (family). Dental 6%, optical 4%. These are planning factors, not a market tariff.</div></div></div>' +
    '</div>';
}

function submitRequest() {
  const e = price(W.members, W.specs, W.kind, W.client.governorate);
  const req = {
    id: 'preq-' + Date.now(), ref: refOf('REQ'), at: new Date().toISOString(),
    kind: W.kind, client: Object.assign({}, W.client), members: W.members.map((m) => ({ rel: m.rel, age: m.age, chronic: !!m.chronic })),
    specs: Object.assign({}, W.specs), estimate: { total: e.total, perMember: e.perMember, monthly: e.monthly },
    status: 'Saved (demo)', messages: [{ from: 'client', text: 'Request sent from the portal.', at: new Date().toISOString() }]
  };
  P.requests.unshift(req); psave();
  location.hash = '#req/' + req.id;
  toast('Request ' + req.ref + ' saved in this browser (demo)');
}

function renderNew() {
  const body = W.step === 1 ? stepWho() : W.step === 2 ? stepPeople() : W.step === 3 ? stepCover() : stepPrice();
  $('#app').innerHTML = head('Build your plan', 'Four steps, then a broker reads it', 'اطلب عرض تأمين') + stepsBar() + body;
  $$('[data-kind]').forEach((b) => { b.onclick = () => { W.kind = b.dataset.kind; renderNew(); }; });
  $$('[data-limit]').forEach((b) => { b.onclick = () => { W.specs.limit = b.dataset.limit; renderNew(); }; });
  $$('[data-net]').forEach((b) => { b.onclick = () => { W.specs.network = b.dataset.net; renderNew(); }; });
  $$('[data-add-on]').forEach((b) => { b.onclick = () => { W.specs[b.dataset.addOn] = !W.specs[b.dataset.addOn]; renderNew(); }; });
  $$('[data-add]').forEach((b) => { b.onclick = () => { const n = +b.dataset.add; for (let i = 0; i < n; i++) W.members.push({ rel: W.kind === 'company' ? 'Employee' : 'Dependant', age: 30, chronic: false }); renderNew(); }; });
  $$('[data-del]').forEach((b) => { b.onclick = () => { if (W.members.length > 1) { W.members.splice(+b.dataset.del, 1); renderNew(); } }; });
  $$('.mrow [data-f]').forEach((inp) => {
    inp.onchange = () => {
      const i = +inp.dataset.i, f = inp.dataset.f;
      if (f === 'age') W.members[i].age = Math.max(0, Math.min(99, +inp.value || 0));
      else if (f === 'chronic') W.members[i].chronic = !!inp.value;
      else W.members[i][f] = inp.value;
    };
  });
  $$('[data-next]').forEach((b) => { b.onclick = () => {
    if (W.step === 1) { W.client.name = $('#c_name').value.trim() || W.client.name; W.client.company = $('#c_company').value.trim(); W.client.email = $('#c_email').value.trim(); W.client.phone = $('#c_phone').value.trim(); W.client.governorate = $('#c_gov').value; }
    if (W.step === 3) { W.specs.copay = +$('#s_copay').value; W.specs.deductible = +$('#s_ded').value; }
    W.step = Math.min(4, W.step + 1); renderNew(); window.scrollTo(0, 0);
  }; });
  $$('[data-prev]').forEach((b) => { b.onclick = () => { W.step = Math.max(1, W.step - 1); renderNew(); window.scrollTo(0, 0); }; });
  const s = $('#sendreq'); if (s) s.onclick = submitRequest;
}
