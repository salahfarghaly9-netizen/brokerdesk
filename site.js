/* BrokerDesk public site: quote request form (demo, browser only) */
(function () {
  const form = document.getElementById('qform');
  if (!form) return;
  const err = document.getElementById('qerr');
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    const d = Object.fromEntries(new FormData(form).entries());
    const problems = [];
    if (!d.name || d.name.trim().length < 3) problems.push('Your name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(d.email || '')) problems.push('A valid email');
    if (!/[0-9]{7,}/.test((d.phone || '').replace(/[^0-9]/g, ''))) problems.push('A phone number');
    err.innerHTML = problems.length ? '<div class="form-err"><b>Check these fields:</b> ' + problems.join(', ') + '</div>' : '';
    if (problems.length) return;
    const ref = 'BD-REQ-' + String(Math.floor(Math.random() * 9000) + 1000);
    let list = [];
    try { list = JSON.parse(localStorage.getItem('bd_requests') || '[]'); } catch (x) { }
    list.push({ ref: ref, at: new Date().toISOString(), data: d });
    try { localStorage.setItem('bd_requests', JSON.stringify(list)); } catch (x) { }
    form.style.display = 'none';
    const done = document.getElementById('qdone');
    done.style.display = 'block';
    done.innerHTML = '<div class="form-ok"><b>Request ' + ref + ' recorded.</b><br>' +
      'Name: ' + esc(d.name) + ' · Email: ' + esc(d.email) + ' · Members: ' + esc(d.members) + ' · Cover: ' + esc(d.type) + '</div>' +
      '<p class="tiny muted" style="margin-top:12px">Saved in this browser only — the demo has no server and sends no email. In the live system this request would open a quote file in BrokerDesk and notify the broker.</p>' +
      '<div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap"><a class="btn sm" href="app.html#quotes">Open it in the system →</a><button class="btn ghost sm" id="qagain">Send another</button></div>';
    document.getElementById('qagain').onclick = function () { form.reset(); form.style.display = 'block'; done.style.display = 'none'; done.innerHTML = ''; };
    done.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }
})();
