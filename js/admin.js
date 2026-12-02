/* SECE Global Connect — administrator area (browser-only prototype) */
(function (S) {
  const { $, $$, esc, LS, toast, num, COLL, records, cfg, U, countries, byCountry, isUrl, regions } = S;
  const ROLES = {
    'International Cell Coordinator': { all: true },
    'Administrator': { all: true },
    'Department Coordinator': { edit: ['inward', 'outward', 'internships', 'lectures', 'events', 'stories'], enq: true },
    'Faculty': { edit: ['lectures', 'events', 'stories'] },
    'Student': { edit: ['stories'] }
  };
  const hash = s => { let h1 = 0xdeadbeef, h2 = 0x41c6ce57; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); } h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909); h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909); return (4294967296 * (2097151 & h2) + (h1 >>> 0)).toString(36); };
  const session = () => { try { return JSON.parse(sessionStorage.getItem('sgc.role') || 'null'); } catch (e) { return null; } };
  const can = (role, k) => { const r = ROLES[role]; return r && (r.all || (r.edit || []).includes(k)); };
  const csvParse = t => { const rows = []; let r = [], c = '', q = false; for (let i = 0; i < t.length; i++) { const ch = t[i]; if (q) { if (ch === '"' && t[i + 1] === '"') { c += '"'; i++; } else if (ch === '"') q = false; else c += ch; } else if (ch === '"') q = true; else if (ch === ',') { r.push(c); c = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; r.push(c); rows.push(r); r = []; c = ''; } else c += ch; } if (c || r.length) { r.push(c); rows.push(r); } return rows.filter(x => x.some(y => y.trim())); };

  S.routes['/admin'] = main => {
    const s = session();
    if (!s) return login(main);
    dash(main, s);
  };

  function login(main) {
    const auth = LS.get('adminAuth', {});
    main.innerHTML = S.banner('Administrator sign-in', 'For the International Cell coordinator and authorised staff.', 'Administrator') + `<section class="section"><div class="wrap" style="max-width:560px">
      <div class="note"><b>Prototype notice.</b> Sign-in is checked inside this browser only. Before the portal goes live, connect it to a server login (for example the college single sign-on) so data and roles are enforced centrally.</div>
      <form id="lg" class="card"><label for="lr">Role</label><select id="lr">${Object.keys(ROLES).map(r => `<option>${r}</option>`).join('')}</select>
      <label for="lp" style="margin-top:12px" id="lpl">Passcode</label><input id="lp" type="password" required autocomplete="current-password"><p id="lh" style="font-size:.85rem;margin:6px 0 0"></p>
      <button class="btn" style="margin-top:14px">Sign in</button></form></div></section>`;
    const upd = () => { const first = !auth[$('#lr').value]; $('#lpl').textContent = first ? 'Create a passcode (at least 8 characters)' : 'Passcode'; $('#lh').textContent = first ? 'No passcode exists for this role on this device. The one you enter now becomes the passcode.' : ''; };
    $('#lr').onchange = upd; upd();
    $('#lg').onsubmit = e => {
      e.preventDefault(); const role = $('#lr').value, p = $('#lp').value, a = LS.get('adminAuth', {});
      if (!a[role]) { if (p.length < 8) return toast('Use at least 8 characters'); a[role] = hash(p); LS.set('adminAuth', a); }
      else if (a[role] !== hash(p)) return toast('Incorrect passcode');
      sessionStorage.setItem('sgc.role', JSON.stringify(role)); S.route();
    };
  }

  function dash(main, role) {
    const tabs = [['ov', 'Overview'], ['data', 'Manage records'], ['enq', 'Enquiries'], ['uni', 'Universities and QS data'], ['set', 'Settings'], ['exp', 'Export']].filter(t => ROLES[role].all || ['ov', 'data'].includes(t[0]) || (t[0] === 'enq' && ROLES[role].enq));
    main.innerHTML = S.banner('Administrator dashboard', 'Signed in as ' + role, 'Administrator') + `<section class="section"><div class="wrap"><div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"><div class="tabs" id="adTabs">${tabs.map((t, i) => `<button data-t="${t[0]}" class="${i ? '' : 'on'}">${t[1]}</button>`).join('')}</div><button class="btn ghost sm" id="so" style="align-self:start">Sign out</button></div><div id="adBody"></div></div></section>`;
    $('#so').onclick = () => { sessionStorage.removeItem('sgc.role'); S.route(); };
    const V = { ov: overview, data: manage, enq: enquiries, uni: universities, set: settings, exp: exportAll };
    const show = k => V[k]($('#adBody'), role);
    $$('#adTabs button').forEach(b => b.onclick = () => { $$('#adTabs button').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(b.dataset.t); });
    show('ov');
  }

  function overview(el) {
    const keys = ['mous', 'inward', 'outward', 'exchanges', 'internships', 'lectures', 'events', 'reports', 'stories', 'enquiries', 'feedback', 'ambassadors'];
    const names = { feedback: 'Feedback responses', ambassadors: 'Ambassador and mentor sign-ups' };
    const en = records.all('enquiries'), by = {}; en.forEach(e => by[e.topic] = (by[e.topic] || 0) + 1);
    const mx = Math.max(1, ...Object.values(by));
    el.innerHTML = `<div class="stats" style="margin:0 0 24px">${keys.map(k => `<div class="stat"><b>${records.all(k).length}</b><span>${names[k] || COLL[k].title + ' records'}</span></div>`).join('')}</div>
    <div class="card"><h3>Student interest by enquiry topic</h3>${Object.keys(by).length ? Object.entries(by).sort((a, b) => b[1] - a[1]).map(([t, n]) => `<div class="bar-row"><span>${esc(t)}</span><span class="t"><i class="g" style="width:${n / mx * 100}%"></i></span><b>${n}</b></div>`).join('') : '<p>No enquiries yet.</p>'}</div>
    <p class="note" style="margin-top:18px">All data entered here is saved in this browser. Use <b>Export</b> to back it up, then load it into your server when the portal is deployed.</p>`;
  }

  function formHtml(key, r = {}) {
    return COLL[key].fields.map(([k, l, t, req]) => {
      const v = esc(r[k] || ''), full = t === 'area' ? ' class="full"' : '', rq = req ? ' required' : '';
      let inp;
      if (Array.isArray(t)) inp = `<select name="${k}"${rq}><option value=""></option>${t.map(o => `<option ${r[k] === o ? 'selected' : ''}>${esc(o)}</option>`).join('')}</select>`;
      else if (t === 'country') inp = `<input name="${k}" list="ctry" value="${v}"${rq}>`;
      else if (t === 'area') inp = `<textarea name="${k}"${rq}>${v}</textarea>`;
      else inp = `<input name="${k}" type="${t === 'date' ? 'date' : t === 'url' ? 'url' : 'text'}" value="${v}"${rq}>`;
      return `<div${full}><label>${esc(l)}${req ? ' *' : ''}</label>${inp}</div>`;
    }).join('') + `<datalist id="ctry">${countries.map(c => `<option value="${esc(c)}">`).join('')}</datalist>`;
  }

  function manage(el, role) {
    const keys = ['mous', 'inward', 'outward', 'exchanges', 'internships', 'lectures', 'events', 'reports', 'stories'].filter(k => can(role, k));
    let key = keys[0], edit = null;
    el.innerHTML = `<div class="filters"><div><label for="mk">What do you want to manage</label><select id="mk">${keys.map(k => `<option value="${k}">${COLL[k].title}</option>`).join('')}</select></div></div><div id="mg"></div>`;
    const draw = () => {
      const rows = records.all(key), def = COLL[key], r = edit ? rows.find(x => x.id === edit) || {} : {};
      $('#mg').innerHTML = `<div class="grid g2" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px;align-items:start">
        <form id="mf" class="card"><h3>${edit ? 'Edit' : 'Add'} ${def.title.toLowerCase()}</h3><div class="form-grid">${formHtml(key, r)}</div><p style="font-size:.82rem">Photos, logos, PDFs and MoU documents are added as links. Upload files to the college website or a shared drive and paste the address.</p><button class="btn gold">${edit ? 'Save changes' : 'Publish'}</button> ${edit ? '<button type="button" class="btn ghost" id="cn">Cancel</button>' : ''}</form>
        <div><h3>${rows.length} saved</h3>${rows.length ? rows.map(x => `<div class="card" style="margin-bottom:10px;display:flex;justify-content:space-between;gap:10px;align-items:center"><span><b>${esc(x[def.nameKey])}</b><br><small>${esc(x[def.badgeKey] || '')}</small></span><span style="white-space:nowrap"><button class="btn sm ghost" data-e="${x.id}">Edit</button> <button class="btn sm danger" data-d="${x.id}">Delete</button></span></div>`).join('') : '<div class="empty"><p style="margin:0">Nothing saved yet.</p></div>'}</div></div>`;
      $('#mf').onsubmit = e => {
        e.preventDefault(); const d = Object.fromEntries(new FormData(e.target));
        if (d.status === 'Active' && !d.signed && key === 'mous') return toast('An Active MoU needs a date signed. Use Proposed if it is not signed.');
        if (edit) records.update(key, edit, d); else records.add(key, d);
        toast(edit ? 'Saved' : 'Published'); edit = null; draw();
      };
      if ($('#cn')) $('#cn').onclick = () => { edit = null; draw(); };
      $$('#mg [data-e]').forEach(b => b.onclick = () => { edit = b.dataset.e; draw(); window.scrollTo(0, 0); });
      $$('#mg [data-d]').forEach(b => b.onclick = () => { if (confirm('Delete this record? This cannot be undone.')) { records.remove(key, b.dataset.d); draw(); } });
    };
    $('#mk').onchange = e => { key = e.target.value; edit = null; draw(); }; draw();
  }

  function enquiries(el) {
    const rows = records.all('enquiries').concat(records.all('ambassadors').map(a => Object.assign({ message: '' }, a)));
    el.innerHTML = `<div style="display:flex;gap:10px;margin-bottom:14px"><button class="btn" id="ee">Download CSV (opens in Excel)</button><button class="btn ghost" onclick="window.print()">Print or save as PDF</button></div>${rows.length ? `<div class="table-wrap"><table><thead><tr><th>Date</th><th>Name</th><th>Email</th><th>Topic</th><th>Message</th><th>Status</th></tr></thead><tbody>${rows.map(r => `<tr><td>${esc((r.created || '').slice(0, 10))}</td><td>${esc(r.name)}<br><small>${esc(r.dept || '')}</small></td><td><a href="mailto:${esc(r.email)}">${esc(r.email)}</a><br><small>${esc(r.phone || '')}</small></td><td>${esc(r.topic)}</td><td>${esc(r.message)}</td><td><select data-s="${r.id}" style="min-height:34px"><option ${r.status === 'New' || !r.status ? 'selected' : ''}>New</option><option ${r.status === 'In progress' ? 'selected' : ''}>In progress</option><option ${r.status === 'Resolved' ? 'selected' : ''}>Resolved</option></select></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty"><h3>No enquiries yet</h3></div>'}`;
    $$('[data-s]', el).forEach(s => s.onchange = () => { const k = records.all('enquiries').some(x => x.id === s.dataset.s) ? 'enquiries' : 'ambassadors'; records.update(k, s.dataset.s, { status: s.value }); toast('Status updated'); });
    $('#ee').onclick = () => S.download('sece-enquiries.csv', S.toCSV([['Date', 'Name', 'Email', 'Phone', 'Programme', 'Topic', 'Message', 'Status']].concat(rows.map(r => [(r.created || '').slice(0, 10), r.name, r.email, r.phone, r.dept, r.topic, r.message, r.status || 'New']))));
  }

  function universities(el) {
    const web = LS.get('uniWeb', {}), extra = LS.get('uniExtra', []), removed = LS.get('uniRemoved', []);
    el.innerHTML = `<div class="grid g2" style="gap:22px;align-items:start">
      <div class="card"><h3>Upload QS ranking and course-mapping data</h3><p>Upload a CSV saved from the Excel workbook. Columns in this order: rank, previous rank, name, country, region, institution type, streams, UG programmes (separated by |), PG programmes (separated by |), alignment category, alignment low %, alignment high %, unmapped streams. Only the first five are required. The first row is treated as a header.</p><input type="file" id="qf" accept=".csv"><p style="margin-top:8px"><button class="btn" id="qu">Replace dataset</button> <button class="btn ghost" id="qr">Restore original workbook data</button></p><p id="qm"></p></div>
      <div class="card"><h3>Add a university</h3><form id="ua" class="form-grid"><div><label>Name *</label><input name="name" required></div><div><label>Country *</label><input name="country" list="ctry2" required></div><div><label>QS rank *</label><input name="rank" required></div><div><label>Region</label><select name="region">${regions.map(r => `<option>${r}</option>`).join('')}</select></div><div class="full"><label>Engineering streams</label><input name="streams"></div><div class="full"><button class="btn gold">Add university</button></div></form><datalist id="ctry2">${countries.map(c => `<option>${esc(c)}</option>`).join('')}</datalist>
      <p style="font-size:.85rem;margin-top:8px">${extra.length} added by you. ${removed.length} hidden.</p></div></div>
      <div class="card" style="margin-top:22px"><h3>Edit official website or hide a university</h3><label for="us">Find a university</label><input id="us" type="search" placeholder="Type at least 3 letters"><div id="ur" style="margin-top:12px"></div></div>
      <p class="note" style="margin-top:18px">After changes, reload the page to refresh all lists.</p>`;
    $('#qu').onclick = async () => {
      const f = $('#qf').files[0]; if (!f) return toast('Choose a CSV file first');
      const rows = csvParse(await f.text()).slice(1).filter(r => r[2]); if (!rows.length) return toast('No rows found');
      const out = rows.map(r => [isNaN(+r[0]) ? r[0] : +r[0], r[1] === '' || isNaN(+r[1]) ? (r[1] || null) : +r[1], r[2].trim(), (r[3] || '').trim(), (r[4] || '').trim(), r[5] || '', r[6] || '', r[7] || '', r[8] || '', r[9] || '', r[10] ? +r[10] : null, r[11] ? +r[11] : (r[10] ? +r[10] : null), r[12] || '']);
      LS.set('qsOverride', out); $('#qm').textContent = out.length + ' universities saved. Reload to apply.';
    };
    $('#qr').onclick = () => { localStorage.removeItem('sgc.qsOverride'); localStorage.removeItem('sgc.uniExtra'); localStorage.removeItem('sgc.uniRemoved'); $('#qm').textContent = 'Original data restored. Reload to apply.'; };
    $('#ua').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); const x = LS.get('uniExtra', []); x.push([isNaN(+d.rank) ? d.rank : +d.rank, null, d.name, d.country, d.region, '', d.streams || '', '', '', '', null, null, '']); LS.set('uniExtra', x); toast('Added. Reload to apply.'); e.target.reset(); };
    $('#us').oninput = e => {
      const v = e.target.value.toLowerCase(); if (v.length < 3) { $('#ur').innerHTML = ''; return; }
      const L = U.filter(u => u.name.toLowerCase().includes(v)).slice(0, 8);
      $('#ur').innerHTML = L.map(u => `<div style="display:grid;grid-template-columns:1fr 1fr auto;gap:8px;margin-bottom:8px;align-items:center"><span>${esc(u.rank)}. ${esc(u.name)}</span><input data-w="${esc(u.name)}" type="url" placeholder="Official website URL" value="${esc(web[u.name] || '')}"><button class="btn sm danger" data-h="${esc(u.name)}">Hide</button></div>`).join('');
      $$('[data-w]', $('#ur')).forEach(i => i.onchange = () => { const w = LS.get('uniWeb', {}); if (i.value && !isUrl(i.value)) return toast('Enter a full address starting with https://'); w[i.dataset.w] = i.value; LS.set('uniWeb', w); toast('Website saved'); });
      $$('[data-h]', $('#ur')).forEach(b => b.onclick = () => { const r = LS.get('uniRemoved', []); r.push(b.dataset.h); LS.set('uniRemoved', r); toast('Hidden. Reload to apply.'); });
    };
  }

  function settings(el) {
    const f = [['survey_inward', 'Inward mobility survey link (Google Forms or Microsoft Forms)'], ['survey_outward', 'Outward mobility survey link'], ['publicUrl', 'Public address of this portal (used for the QR code)'], ['virtualTour', 'Virtual campus tours link'],
      ['india_eligibility', 'Study in India: eligibility criteria'], ['india_procedure', 'Study in India: application procedure'], ['india_fees', 'Study in India: fees and scholarships'], ['india_support', 'Study in India: hostel, support and cultural activities'], ['india_visa', 'Study in India: visa and documentation guidance']];
    el.innerHTML = `<form id="sf" class="card form-grid">${f.map(([k, l]) => `<div class="${k.startsWith('india_') ? 'full' : ''}"><label>${esc(l)}</label>${k.startsWith('india_') ? `<textarea name="${k}">${esc(cfg.get(k))}</textarea>` : `<input name="${k}" type="url" value="${esc(cfg.get(k))}">`}</div>`).join('')}<div class="full"><button class="btn gold">Save settings</button></div></form><p class="note" style="margin-top:14px">Enter only information the International Cell has verified. Empty fields show as pending to visitors.</p>`;
    $('#sf').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); for (const k in d) { if (!k.startsWith('india_') && d[k] && !isUrl(d[k])) return toast('Links must start with https://'); cfg.set(k, d[k]); } toast('Settings saved'); };
  }

  function exportAll(el) {
    const keys = ['mous', 'inward', 'outward', 'exchanges', 'internships', 'lectures', 'events', 'reports', 'stories', 'enquiries', 'feedback'];
    el.innerHTML = `<div class="grid g3">${keys.map(k => `<div class="card"><h3>${COLL[k].title}</h3><p>${records.all(k).length} records</p><button class="btn sm" data-x="${k}">Download CSV (opens in Excel)</button></div>`).join('')}<div class="card"><h3>Full backup</h3><p>All records and settings in one file.</p><button class="btn gold sm" id="bk">Download JSON backup</button><p style="margin-top:10px"><label>Restore from backup</label><input type="file" id="rs" accept=".json"></p></div></div><p style="margin-top:16px"><button class="btn ghost" onclick="window.print()">Print or save this page as PDF</button></p>`;
    $$('[data-x]', el).forEach(b => b.onclick = () => { const k = b.dataset.x, rows = records.all(k); if (!rows.length) return toast('No records to export'); const cols = [...new Set(rows.flatMap(r => Object.keys(r)))]; S.download('sece-' + k + '.csv', S.toCSV([cols].concat(rows.map(r => cols.map(c => r[c]))))); });
    $('#bk').onclick = () => { const o = {}; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (k.startsWith('sgc.') && k !== 'sgc.adminAuth') o[k] = localStorage.getItem(k); } S.download('sece-global-connect-backup.json', JSON.stringify(o), 'application/json'); };
    $('#rs').onchange = async e => { try { const o = JSON.parse(await e.target.files[0].text()); Object.entries(o).forEach(([k, v]) => k.startsWith('sgc.') && localStorage.setItem(k, v)); toast('Restored. Reload to apply.'); } catch (x) { toast('That file is not a valid backup'); } };
  }
})(SGC);
