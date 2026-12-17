/* BrokerDesk demo dataset. All companies, people and contacts are fictional sample data. */
(function () {
  const SEED = 20261217;
  function rng(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  const R = rng(SEED);
  const pick = (arr) => arr[Math.floor(R() * arr.length)];
  const int = (a, b) => a + Math.floor(R() * (b - a + 1));
  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.toISOString().slice(0, 10);
  const addDays = (base, n) => { const d = new Date(base); d.setDate(d.getDate() + n); return d; };
  const TODAY = new Date('2026-12-17T09:00:00Z');

  const insurers = [
    { id: 'ins-1', name: 'Nile Union Insurance', short: 'NUI', type: 'Insurer', tier: 'A', network: 'A', contact: 'Hala Mansour', role: 'Key Account Manager', email: 'h.mansour@nileunion.example', phone: '+20 2 2456 1100' },
    { id: 'ins-2', name: 'Delta Assurance Egypt', short: 'DAE', type: 'Insurer', tier: 'A', network: 'A', contact: 'Omar Selim', role: 'Corporate Accounts Lead', email: 'o.selim@delta-assurance.example', phone: '+20 2 2456 2233' },
    { id: 'ins-3', name: 'Al Waha Medical Insurance', short: 'WMI', type: 'Insurer', tier: 'A', network: 'A/B', contact: 'Yasmine Adel', role: 'Senior Underwriter', email: 'y.adel@alwaha-med.example', phone: '+20 2 2456 3344' },
    { id: 'ins-4', name: 'Cairo Shield Insurance', short: 'CSI', type: 'Insurer', tier: 'B', network: 'B', contact: 'Tarek Fahmy', role: 'Head of Group Business', email: 't.fahmy@cairoshield.example', phone: '+20 2 2456 4455' },
    { id: 'ins-5', name: 'MisrCare Life', short: 'MCL', type: 'Insurer', tier: 'A', network: 'A', contact: 'Nourhan Kamal', role: 'Group Life Manager', email: 'n.kamal@misrcare.example', phone: '+20 2 2456 5566' },
    { id: 'ins-6', name: 'Suez General Insurance', short: 'SGI', type: 'Insurer', tier: 'B', network: 'B', contact: 'Karim Rashad', role: 'Motor & Property UW', email: 'k.rashad@suezgeneral.example', phone: '+20 2 2456 6677' },
    { id: 'tpa-1', name: 'MedPoint TPA', short: 'MPT', type: 'TPA', tier: 'A', network: 'A', contact: 'Sara Wael', role: 'Client Relations', email: 's.wael@medpoint-tpa.example', phone: '+20 2 2456 7788' },
    { id: 'tpa-2', name: 'CareLine Administrators', short: 'CLA', type: 'TPA', tier: 'B', network: 'B', contact: 'Ahmed Zaki', role: 'Operations Manager', email: 'a.zaki@careline.example', phone: '+20 2 2456 8899' }
  ];

  const clients = [
    { id: 'cl-1', name: 'Nile Textiles Group', ar: 'مجموعة النيل للنسيج', sector: 'Manufacturing', employees: 640, city: 'Mahalla', contact: 'Mariam Fouad', role: 'HR Director', email: 'm.fouad@niletextiles.example', phone: '+20 100 111 2201' },
    { id: 'cl-2', name: 'Cairo Foods Industries', ar: 'صناعات القاهرة الغذائية', sector: 'FMCG', employees: 410, city: '6th of October', contact: 'Hossam Nabil', role: 'HR Manager', email: 'h.nabil@cairofoods.example', phone: '+20 100 111 2202' },
    { id: 'cl-3', name: 'Delta Pharma Industries', ar: 'دلتا فارما للصناعات الدوائية', sector: 'Pharmaceuticals', employees: 285, city: '10th of Ramadan', contact: 'Dina Samir', role: 'People Lead', email: 'd.samir@deltapharma.example', phone: '+20 100 111 2203' },
    { id: 'cl-4', name: 'Sahara Logistics', ar: 'الصحراء للخدمات اللوجستية', sector: 'Logistics', employees: 520, city: 'Alexandria', contact: 'Sherif Amin', role: 'HR Business Partner', email: 's.amin@saharalog.example', phone: '+20 100 111 2204' },
    { id: 'cl-5', name: 'Maadi Medical Center', ar: 'مركز المعادي الطبي', sector: 'Healthcare', employees: 190, city: 'Cairo', contact: 'Dr. Laila Hosny', role: 'Administration Director', email: 'l.hosny@maadimc.example', phone: '+20 100 111 2205' },
    { id: 'cl-6', name: 'Giza Engineering Works', ar: 'أعمال الجيزة الهندسية', sector: 'Engineering', employees: 330, city: 'Giza', contact: 'Amr Galal', role: 'HR Manager', email: 'a.galal@gizaeng.example', phone: '+20 100 111 2206' },
    { id: 'cl-7', name: 'Red Sea Hospitality Group', ar: 'مجموعة البحر الأحمر للضيافة', sector: 'Hospitality', employees: 760, city: 'Hurghada', contact: 'Rana Magdy', role: 'Talent Director', email: 'r.magdy@redseahosp.example', phone: '+20 100 111 2207' },
    { id: 'cl-8', name: 'Alfa Software Labs', ar: 'ألفا سوفت وير', sector: 'Technology', employees: 145, city: 'Cairo', contact: 'Youssef Hany', role: 'COO', email: 'y.hany@alfalabs.example', phone: '+20 100 111 2208' },
    { id: 'cl-9', name: 'Zamalek Legal LLP', ar: 'الزمالك للمحاماة', sector: 'Legal', employees: 62, city: 'Cairo', contact: 'Nadia Sherif', role: 'Office Manager', email: 'n.sherif@zamaleklegal.example', phone: '+20 100 111 2209' },
    { id: 'cl-10', name: 'Nubia Cement', ar: 'أسمنت النوبة', sector: 'Building materials', employees: 880, city: 'Assiut', contact: 'Gamal Abdallah', role: 'HR Director', email: 'g.abdallah@nubiacement.example', phone: '+20 100 111 2210' },
    { id: 'cl-11', name: 'Pyramids Retail', ar: 'بيراميدز للتجزئة', sector: 'Retail', employees: 1240, city: 'Cairo', contact: 'Salma Ezzat', role: 'Benefits Manager', email: 's.ezzat@pyramidsretail.example', phone: '+20 100 111 2211' },
    { id: 'cl-12', name: 'Suez Marine Services', ar: 'سويس للخدمات البحرية', sector: 'Marine services', employees: 240, city: 'Suez', contact: 'Islam Fathy', role: 'HR Manager', email: 'i.fathy@suezmarine.example', phone: '+20 100 111 2212' }
  ];

  const planOf = { 'cl-1': ['ins-1', 'tpa-1'], 'cl-2': ['ins-2', 'tpa-1'], 'cl-3': ['ins-3', 'tpa-1'], 'cl-4': ['ins-4', 'tpa-2'], 'cl-5': ['ins-2', 'tpa-1'], 'cl-6': ['ins-1', 'tpa-2'], 'cl-7': ['ins-3', 'tpa-1'], 'cl-8': ['ins-2', 'tpa-1'], 'cl-9': ['ins-4', 'tpa-2'], 'cl-10': ['ins-1', 'tpa-2'], 'cl-11': ['ins-3', 'tpa-1'], 'cl-12': ['ins-4', 'tpa-2'] };
  const startOf = { 'cl-1': '2026-01-01', 'cl-2': '2026-03-01', 'cl-3': '2026-02-15', 'cl-4': '2026-04-01', 'cl-5': '2026-01-15', 'cl-6': '2026-06-01', 'cl-7': '2026-02-01', 'cl-8': '2026-05-01', 'cl-9': '2026-07-01', 'cl-10': '2026-01-01', 'cl-11': '2026-03-15', 'cl-12': '2026-08-01' };

  const policies = clients.map((c, i) => {
    const [insId, tpaId] = planOf[c.id];
    const start = new Date(startOf[c.id]);
    const end = addDays(start, 364);
    const perMember = [14200, 11800, 15600, 9400, 13100, 10200, 16800, 17400, 18900, 8600, 11200, 12300][i];
    const premium = Math.round(c.employees * perMember / 100) * 100;
    return {
      id: 'pol-' + (i + 1), clientId: c.id, insurerId: insId, tpaId, type: 'Group medical',
      members: c.employees, premium, perMember, start: iso(start), end: iso(end),
      status: new Date(end) < TODAY ? 'Expired' : (addDays(TODAY, 90) > end ? 'Renewal due' : 'Active'),
      claimsYtd: Math.round(premium * (0.58 + (i % 6) * 0.055) / 100) * 100,
      commissionPct: 5 + (i % 4) * 0.5, limit: perMember >= 15000 ? 500000 : 250000,
      copay: perMember >= 15000 ? 10 : 20, deductible: perMember >= 15000 ? 0 : 250,
      network: perMember >= 15000 ? 'A' : 'B'
    };
  });

  const firstM = ['Ahmed', 'Mohamed', 'Mahmoud', 'Youssef', 'Karim', 'Omar', 'Hassan', 'Tarek', 'Sherif', 'Mostafa', 'Ibrahim', 'Ali', 'Khaled', 'Hany', 'Sameh', 'Wael', 'Adel', 'Nader', 'Ramy', 'Bassem'];
  const firstF = ['Mona', 'Sara', 'Nour', 'Dalia', 'Heba', 'Yasmin', 'Rana', 'Salma', 'Aya', 'Menna', 'Nada', 'Reem', 'Marwa', 'Dina', 'Ghada', 'Hala', 'Amani', 'Eman', 'Shaimaa', 'Lobna'];
  const lastN = ['Hassan', 'Ibrahim', 'El-Sayed', 'Fahmy', 'Abdel-Aziz', 'Mostafa', 'Kamal', 'Shehata', 'El-Masry', 'Zaki', 'Fouad', 'Nabil', 'Sabry', 'Gaber', 'Wahba', 'Attia', 'Rashad', 'Salem', 'Tawfik', 'Barakat'];
  const depts = ['Production', 'Quality', 'Finance', 'Sales', 'HR', 'IT', 'Operations', 'Customer service', 'Maintenance', 'Logistics'];
  const titles = ['Line supervisor', 'Accountant', 'Sales rep', 'Technician', 'Coordinator', 'Senior specialist', 'Team lead', 'Engineer', 'Analyst', 'Administrator'];

  const members = [];
  let mi = 0;
  clients.forEach((c) => {
    const n = c.employees > 600 ? 7 : c.employees > 300 ? 6 : 4;
    for (let k = 0; k < n; k++) {
      mi++;
      const female = R() > 0.55;
      const first = female ? pick(firstF) : pick(firstM);
      const last = pick(lastN);
      const pol = policies.find((p) => p.clientId === c.id);
      const dep = int(0, 3);
      const st = R() > 0.94 ? 'Pending deletion' : R() > 0.9 ? 'Suspended' : 'Active';
      members.push({
        id: 'mb-' + mi, clientId: c.id, policyId: pol.id, name: first + ' ' + last,
        ar: '', jobTitle: pick(titles), dept: pick(depts), gender: female ? 'F' : 'M',
        dob: iso(addDays(new Date('1978-01-01'), int(0, 7300))), dependents: dep,
        status: st, joinDate: iso(addDays(new Date('2024-01-01'), int(0, 900))),
        nationalId: '2' + int(80, 99) + pad(int(1, 12)) + pad(int(1, 28)) + int(100000, 999999)
      });
    }
  });

  const diags = [
    ['J06.9', 'Acute upper respiratory infection'], ['K29.7', 'Gastritis, unspecified'],
    ['M54.5', 'Low back pain'], ['N39.0', 'Urinary tract infection'], ['J18.9', 'Pneumonia, unspecified'],
    ['K35.8', 'Acute appendicitis'], ['O80', 'Normal delivery'], ['S52.5', 'Fracture of lower end of radius'],
    ['H25.1', 'Senile nuclear cataract'], ['K80.2', 'Gallstones with cholecystitis'],
    ['E11.9', 'Type 2 diabetes without complications'], ['I10', 'Essential hypertension'],
    ['J45.9', 'Asthma, unspecified'], ['K21.0', 'GERD with oesophagitis'], ['N20.0', 'Kidney stone'],
    ['L40.0', 'Psoriasis vulgaris'], ['Z34.9', 'Supervision of normal pregnancy'], ['K40.9', 'Inguinal hernia']
  ];
  const providers = [
    ['Nile Care Hospital', 'Hospital'], ['Al Shifa Medical Center', 'Hospital'], ['Maadi Specialized Hospital', 'Hospital'],
    ['Downtown Diagnostic Lab', 'Laboratory'], ['City Radiology Center', 'Imaging'], ['Green Clinic Nasr City', 'Clinic'],
    ['Sunrise Pharmacy', 'Pharmacy'], ['Cairo Fertility & Surgery', 'Day surgery']
  ];

  const approvals = [];
  for (let i = 0; i < 92; i++) {
    const m = pick(members);
    const d = pick(diags);
    const p = pick(providers);
    const date = addDays(TODAY, -int(0, 178));
    const req = int(4, 900) * 100;
    const r = R();
    let status = 'Pending', approved = 0;
    if (r < 0.52) { status = 'Approved'; approved = req; }
    else if (r < 0.66) { status = 'Partial'; approved = Math.round(req * (0.35 + R() * 0.4) / 100) * 100; }
    else if (r < 0.86) { status = 'Rejected'; }
    else { status = 'Pending'; }
    const pol = policies.find((x) => x.id === m.policyId);
    approvals.push({
      id: 'ap-' + (i + 1), ref: 'PA-26-' + (1200 + i), memberId: m.id, clientId: m.clientId,
      insurerId: pol.insurerId, tpaId: pol.tpaId, provider: p[0], providerType: p[1],
      date: iso(date), diagnosis: d[1], icd: d[0], requested: req, approved,
      status, tatHours: status === 'Pending' ? null : (function () { const t = R(); return t < 0.55 ? int(1, 6) : t < 0.85 ? int(6, 18) : t < 0.96 ? int(18, 30) : int(30, 52); })(),
      channel: pick(['Portal', 'Call center', 'Email', 'Provider portal']),
      notes: status === 'Rejected' ? pick(['Outside the agreed network for this plan.', 'Waiting period not completed for this condition.', 'Medical necessity not supported by the submitted report.']) : ''
    });
  }

  const reasons = [
    ['R-01', 'Outside network'], ['R-02', 'Waiting period'], ['R-03', 'Not medically necessary'],
    ['R-04', 'Cosmetic / excluded'], ['R-05', 'Limit exhausted'], ['R-06', 'Missing documents'],
    ['R-07', 'Pre-existing condition'], ['R-08', 'Duplicate claim']
  ];
  const rejections = approvals.filter((a) => a.status === 'Rejected').map((a, i) => ({
    id: 'rj-' + (i + 1), ref: 'RJ-26-' + (410 + i), approvalId: a.id, memberId: a.memberId, clientId: a.clientId,
    insurerId: a.insurerId, reasonCode: pick(reasons)[0], reason: pick(reasons)[1], amount: a.requested,
    date: a.date, appeal: pick(['Not appealed', 'Appeal drafted', 'Appeal submitted', 'Overturned', 'Upheld']),
    appealDate: iso(addDays(new Date(a.date), int(1, 9)))
  }));

  const reimb = [];
  for (let i = 0; i < 18; i++) {
    const m = pick(members);
    const pol = policies.find((x) => x.id === m.policyId);
    const amt = int(6, 320) * 100;
    const st = pick(['Submitted', 'In review', 'Approved', 'Paid', 'Shortfall']);
    reimb.push({
      id: 'rb-' + (i + 1), ref: 'RB-26-' + (900 + i), memberId: m.id, clientId: m.clientId, insurerId: pol.insurerId,
      amount: amt, paid: st === 'Paid' ? Math.round(amt * (0.7 + R() * 0.3) / 100) * 100 : 0,
      status: st, submitted: iso(addDays(TODAY, -int(2, 40))), days: int(1, 32)
    });
  }

  const rfps = [
    { id: 'rfq-1', clientId: 'cl-7', title: 'Red Sea Hospitality — 2027 renewal, 760 members', due: '2026-12-21', members: 760, status: 'Collecting', owner: 'Salah F.', notes: 'Incumbent 16,800 per member. Wants A network in Hurghada and Marsa Alam.' },
    { id: 'rfq-2', clientId: 'cl-2', title: 'Cairo Foods — new scheme, 410 members', due: '2026-12-24', members: 410, status: 'Comparing', owner: 'Salah F.', notes: 'Price-sensitive, B network acceptable in Delta plants.' },
    { id: 'rfq-3', clientId: 'cl-9', title: 'Zamalek Legal — small scheme, 62 members', due: '2027-01-08', members: 62, status: 'Comparing', owner: 'Salah F.', notes: 'Partners want high limit and dental.' }
  ];
  const qrows = [
    { rfpId: 'rfq-2', insurerId: 'ins-1', premium: 4838000, perMember: 11800, limit: 250000, network: 'B', copay: 20, deductible: 250, chronic: 'Covered after 6 months', maternity: 'Included, 8,000', tpa: 'MedPoint', validity: '2027-01-15', note: 'Requires 70% participation' },
    { rfpId: 'rfq-2', insurerId: 'ins-2', premium: 4653000, perMember: 11350, limit: 250000, network: 'B', copay: 20, deductible: 200, chronic: 'Covered after 3 months', maternity: 'Included, 10,000', tpa: 'MedPoint', validity: '2027-01-10', note: 'Freeze on ages 60+' },
    { rfpId: 'rfq-2', insurerId: 'ins-3', premium: 5015000, perMember: 12230, limit: 400000, network: 'A/B', copay: 15, deductible: 150, chronic: 'Covered after 3 months', maternity: 'Included, 12,000', tpa: 'MedPoint', validity: '2027-01-20', note: 'Best limit for the price' },
    { rfpId: 'rfq-2', insurerId: 'ins-4', premium: 4427000, perMember: 10800, limit: 200000, network: 'B', copay: 25, deductible: 300, chronic: 'Covered after 6 months', maternity: 'Optional +180,000', tpa: 'CareLine', validity: '2027-01-05', note: 'Cheapest, narrower network' },
    { rfpId: 'rfq-1', insurerId: 'ins-3', premium: 12464000, perMember: 16400, limit: 500000, network: 'A', copay: 10, deductible: 0, chronic: 'Covered immediately', maternity: 'Included, 15,000', tpa: 'MedPoint', validity: '2026-12-28', note: 'Hurghada and Marsa Alam hospitals included' },
    { rfpId: 'rfq-1', insurerId: 'ins-1', premium: 13072000, perMember: 17200, limit: 500000, network: 'A', copay: 10, deductible: 0, chronic: 'Covered after 3 months', maternity: 'Included, 12,000', tpa: 'MedPoint', validity: '2026-12-30', note: 'Incumbent offer, renewal loading 2.4%' },
    { rfpId: 'rfq-1', insurerId: 'ins-2', premium: 12736000, perMember: 16758, limit: 400000, network: 'A', copay: 15, deductible: 0, chronic: 'Covered after 6 months', maternity: 'Included, 10,000', tpa: 'MedPoint', validity: '2026-12-29', note: 'Requires 3-year commitment' },
    { rfpId: 'rfq-3', insurerId: 'ins-2', premium: 1171800, perMember: 18900, limit: 500000, network: 'A', copay: 10, deductible: 0, chronic: 'Covered immediately', maternity: 'Included, 20,000', tpa: 'MedPoint', validity: '2027-01-25', note: 'Dental rider +42,000' },
    { rfpId: 'rfq-3', insurerId: 'ins-5', premium: 1092000, perMember: 17613, limit: 350000, network: 'A', copay: 15, deductible: 0, chronic: 'Covered after 3 months', maternity: 'Included, 15,000', tpa: 'MedPoint', validity: '2027-01-22', note: 'Group life bundled at 0.9 per mille' }
  ];

  const endorsements = [
    { id: 'en-1', policyId: 'pol-1', type: 'Addition', members: 12, premium: 170400, date: '2026-12-10', status: 'Applied', ref: 'EN-26-331' },
    { id: 'en-2', policyId: 'pol-3', type: 'Addition', members: 4, premium: 62400, date: '2026-12-08', status: 'Pending insurer', ref: 'EN-26-330' },
    { id: 'en-3', policyId: 'pol-7', type: 'Deletion', members: 9, premium: -151200, date: '2026-12-04', status: 'Applied', ref: 'EN-26-328' },
    { id: 'en-4', policyId: 'pol-11', type: 'Addition', members: 26, premium: 291200, date: '2026-12-02', status: 'Pending client', ref: 'EN-26-326' },
    { id: 'en-5', policyId: 'pol-2', type: 'Correction', members: 1, premium: 0, date: '2026-11-28', status: 'Applied', ref: 'EN-26-321' }
  ];

  const activity = [
    { ts: 'Today 09:12', who: 'Salah F.', what: 'Approved PA-26-1231 for Nile Textiles (EGP 6,400)', tag: 'approval' },
    { ts: 'Today 08:55', who: 'System', what: 'Renewal alert: Red Sea Hospitality expires in 24 days', tag: 'renewal' },
    { ts: 'Today 08:40', who: 'Sara W. (MedPoint)', what: 'Rejected PA-26-1226, outside network', tag: 'rejection' },
    { ts: 'Yesterday', who: 'Salah F.', what: 'Sent 4 quotes to Cairo Foods for comparison', tag: 'quote' },
    { ts: 'Yesterday', who: 'Dina S. (Delta Pharma)', what: 'Added 4 members on policy POL-3', tag: 'endorsement' },
    { ts: 'Yesterday', who: 'System', what: 'Quarterly FRA return pack generated (Q4 2026 draft)', tag: 'compliance' }
  ];

  window.BD = {
    meta: {
      product: 'BrokerDesk', brokerage: 'BrokerDesk Insurance Brokerage (demo)', today: TODAY,
      fra: 'Demo only — not an FRA-licensed brokerage', currency: 'EGP'
    },
    insurers, clients, policies, members, approvals, rejections, reimb, rfps, qrows, endorsements, activity,
    reasons, diags, providers
  };
})();
