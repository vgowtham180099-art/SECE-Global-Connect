/* SECE Global Connect — core: data, storage, router, shell, map, assistant */
window.SGC = (function () {
  const S = { views: {}, routes: {}, admin: {} };

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const isUrl = v => /^https?:\/\//i.test(String(v || '').trim());
  const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const LS = {
    get(k, d) { try { const v = localStorage.getItem('sgc.' + k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem('sgc.' + k, JSON.stringify(v)); } catch (e) { toast('Browser storage is full or blocked. Changes were not saved.'); } }
  };
  function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => t.classList.remove('on'), 2800); }
  const num = n => Number(n).toLocaleString('en-IN');
  function icon(name) {
    const p = {
      globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18"/>',
      book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
      match: '<circle cx="7" cy="7" r="3"/><circle cx="17" cy="17" r="3"/><path d="M9.5 9.5l5 5"/>',
      india: '<path d="M12 3l2.5 5 5.5.8-4 3.9.9 5.5L12 15.6 7.1 18.2 8 12.7 4 8.8l5.5-.8z"/>',
      plane: '<path d="M2 12l20-8-8 20-3-9z"/>',
      inward: '<path d="M3 12h13M11 6l6 6-6 6M21 4v16"/>',
      handshake: '<path d="M3 12l5-5 4 3 4-3 5 5-8 8z"/>',
      swap: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
      brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"/>',
      mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/>',
      cal: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
      chart: '<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',
      file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
      star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
      help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.4-1 1-1 1.7M12 17h.01"/>',
      users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6M17 5a3.5 3.5 0 0 1 0 7M22 20c0-2.5-1.5-4.5-4-5.4"/>',
      award: '<circle cx="12" cy="9" r="6"/><path d="M8.5 14.5L7 21l5-3 5 3-1.5-6.5"/>'
    }[name] || '';
    return `<span class="icon"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg></span>`;
  }

  /* ---------- QS data ---------- */
  const _removed = new Set(LS.get('uniRemoved', []));
  const _rows = (LS.get('qsOverride', null) || QS_DATA).concat(LS.get('uniExtra', [])).filter(r => !_removed.has(r[2]));
  const U = _rows.map((r, i) => {
    const rs = String(r[0]); const m = rs.match(/\d+/);
    return {
      id: i, rank: r[0], rankNum: m ? +m[0] : 99999, prev: r[1], name: r[2], country: r[3], region: r[4], type: r[5], streams: r[6],
      ug: r[7] ? r[7].split('|') : [], pg: r[8] ? r[8].split('|') : [], cat: r[9], lo: r[10], hi: r[11], unmapped: r[12], mapped: !!r[9]
    };
  });
  const byCountry = {};
  U.forEach(u => (byCountry[u.country] = byCountry[u.country] || []).push(u));
  const countries = Object.keys(byCountry).sort();
  const regions = [...new Set(U.map(u => u.region))].sort();
  const types = [...new Set(U.filter(u => u.type).map(u => u.type))].sort();
  const cats = ['Direct Core Match', 'Very High Alignment', 'High Alignment', 'Strong Alignment', 'Standard Engineering Match', 'Moderate Match', 'Partial / Niche Match'];
  const rankBands = [['1-100', 1, 100], ['101-200', 101, 200], ['201-500', 201, 500], ['501-1000', 501, 1000], ['1001 and above', 1001, 99999]];
  const alignText = u => !u.mapped ? 'Mapping data not in workbook' : (u.lo === u.hi ? u.hi + '%' : u.lo + '-' + u.hi + '%');
  const alignVal = u => u.mapped ? (u.hi ?? 0) : -1;

  /* ---------- records (institutional data) ---------- */
  const yn = ['Yes', 'No'];
  const COLL = {
    mous: { title: 'Partner and MoU', nameKey: 'partner', badgeKey: 'status', fields: [
      ['partner', 'Partner university', 'text', 1], ['country', 'Country', 'country', 1],
      ['status', 'Status', ['Active', 'Expired', 'Under renewal', 'Proposed'], 1], ['signed', 'Date signed', 'date'], ['validUntil', 'Valid until', 'date'],
      ['scope', 'Nature and scope of collaboration', 'area'], ['departments', 'Departments involved', 'text'], ['researchAreas', 'Joint research areas', 'text'],
      ['studentEx', 'Student exchange partner', yn], ['facultyEx', 'Faculty exchange provision', yn], ['researchP', 'Research partner', yn], ['internshipP', 'Internship partner', yn],
      ['jointProgrammes', 'Joint programmes', 'text'], ['activities', 'Activities conducted', 'area'], ['upcoming', 'Upcoming collaborative activities', 'area'],
      ['logo', 'Logo URL', 'url'], ['photo', 'Campus photo URL', 'url'], ['website', 'Website', 'url'], ['doc', 'MoU document URL', 'url']],
      filters: ['status', 'country', 'studentEx', 'researchP', 'internshipP'] },
    inward: { title: 'Inward mobility', nameKey: 'visitor', badgeKey: 'kind', fields: [
      ['visitor', 'Visitor or group name', 'text', 1], ['kind', 'Category', ['International students', 'Visiting faculty', 'Visiting professor', 'International research scholar', 'Short-term academic programme', 'Semester exchange student', 'International delegation', 'Guest researcher', 'Cultural exchange'], 1],
      ['country', 'Country', 'country', 1], ['partner', 'Partner institution', 'text'], ['programme', 'Programme or activity', 'text'], ['start', 'Start date', 'date'], ['end', 'End date', 'date'],
      ['department', 'SECE department', 'text'], ['participants', 'Number of participants', 'text'], ['highlights', 'Event highlights', 'area'], ['outcomes', 'Outcomes', 'area'],
      ['photo', 'Photo URL', 'url'], ['surveyUrl', 'Feedback survey link', 'url'], ['reportUrl', 'Report link', 'url']],
      filters: ['kind', 'country', 'department'] },
    outward: { title: 'Outward mobility', nameKey: 'programme', badgeKey: 'kind', fields: [
      ['programme', 'Programme or activity', 'text', 1], ['kind', 'Category', ['Student exchange', 'Faculty exchange', 'International internship', 'Summer school', 'Winter school', 'International conference', 'Research visit', 'Collaborative project', 'International training', 'Overseas academic visit'], 1],
      ['country', 'Country', 'country', 1], ['partner', 'Host university or organisation', 'text'], ['participants', 'Participants (publish only with consent)', 'text'], ['duration', 'Duration', 'text'],
      ['start', 'Start date', 'date'], ['department', 'SECE department', 'text'], ['testimonial', 'Testimonial', 'area'], ['outcomes', 'Achievements and outcomes', 'area'],
      ['photo', 'Photo URL', 'url'], ['surveyUrl', 'Feedback survey link', 'url'], ['reportUrl', 'Activity report link', 'url']],
      filters: ['kind', 'country', 'department'] },
    exchanges: { title: 'Exchange opportunity', nameKey: 'programme', badgeKey: 'audience', fields: [
      ['programme', 'Programme name', 'text', 1], ['audience', 'For', ['Student', 'Faculty'], 1], ['partner', 'Partner university', 'text', 1], ['country', 'Country', 'country', 1],
      ['type', 'Type', ['Semester exchange', 'Short-term visit', 'Visiting professor', 'Research exchange', 'Joint supervision', 'International FDP', 'Faculty development programme'] ],
      ['eligibility', 'Eligibility', 'area'], ['deadline', 'Application deadline', 'date'], ['duration', 'Duration', 'text'], ['credits', 'Credits and academic requirements', 'text'],
      ['process', 'Application or nomination process', 'area'], ['testimonial', 'Testimonial', 'area'], ['applyUrl', 'Apply link', 'url']],
      filters: ['type', 'country'] },
    internships: { title: 'Internship', nameKey: 'host', badgeKey: 'type', fields: [
      ['host', 'Host university or company', 'text', 1], ['type', 'Type', ['Summer', 'Winter', 'Research', 'Industry', 'University-based', 'Virtual', 'Research laboratory'], 1], ['country', 'Country', 'country', 1],
      ['domain', 'Domain', 'text', 1], ['department', 'Department', 'text'], ['duration', 'Duration', 'text'], ['mode', 'Mode', ['On campus', 'Virtual', 'Hybrid']], ['eligibility', 'Eligibility', 'area'],
      ['deadline', 'Application deadline', 'date'], ['stipend', 'Stipend (verified only)', 'text'], ['applyUrl', 'Application link', 'url'], ['contact', 'Contact details', 'text']],
      filters: ['type', 'country', 'department', 'domain', 'duration'] },
    lectures: { title: 'Guest lecture', nameKey: 'topic', badgeKey: 'kind', fields: [
      ['topic', 'Lecture topic', 'text', 1], ['kind', 'Format', ['Guest lecture', 'Research talk', 'Webinar', 'Masterclass', 'Industry interaction'], 1], ['speaker', 'Speaker name', 'text', 1], ['designation', 'Designation', 'text'],
      ['org', 'University or organisation', 'text'], ['country', 'Country', 'country'], ['date', 'Date', 'date', 1], ['time', 'Time', 'text'], ['photo', 'Speaker photo URL', 'url'],
      ['regUrl', 'Registration link', 'url'], ['meetUrl', 'Meeting link', 'url'], ['recordingUrl', 'Recording link', 'url'], ['feedbackUrl', 'Feedback link', 'url'], ['attendance', 'Attendance and feedback summary', 'text']],
      filters: ['kind', 'country'] },
    events: { title: 'Event', nameKey: 'title', badgeKey: 'kind', fields: [
      ['title', 'Event title', 'text', 1], ['kind', 'Type', ['International webinar', 'University visit', 'MoU signing', 'International conference', 'Student exchange event', 'Global education fair', 'International day or cultural event', 'Guest lecture', 'Research collaboration meeting', 'Faculty development programme', 'Summer or winter school deadline'], 1],
      ['date', 'Date', 'date', 1], ['endDate', 'End date', 'date'], ['venue', 'Venue or platform', 'text'], ['country', 'Country', 'country'], ['description', 'Description', 'area'], ['regUrl', 'Registration link', 'url']],
      filters: ['kind', 'country'] },
    reports: { title: 'Report', nameKey: 'title', badgeKey: 'category', fields: [
      ['title', 'Title', 'text', 1], ['category', 'Category', ['Annual International Cell report', 'Semester mobility report', 'Inward mobility report', 'Outward mobility report', 'MoU activity report', 'Student exchange report', 'Faculty exchange report', 'International internship report', 'Guest lecture report', 'International event report', 'Feedback analysis', 'Collaboration outcomes', 'Photographs and brochures', 'Internationalisation statistics'], 1],
      ['year', 'Year', 'text', 1], ['summary', 'Summary', 'area'], ['url', 'PDF link', 'url', 1]],
      filters: ['category', 'year'] },
    stories: { title: 'Story', nameKey: 'name', badgeKey: 'kind', fields: [
      ['name', 'Name', 'text', 1], ['kind', 'Type', ['Exchange student', 'Overseas internship', 'Faculty visit', 'Research publication', 'Joint research project', 'International award', 'Alumni abroad', 'International guest experience'], 1],
      ['programme', 'Programme or department', 'text'], ['country', 'Country', 'country'], ['year', 'Year', 'text'], ['story', 'Story (publish only with consent)', 'area', 1], ['photo', 'Photo URL', 'url'], ['video', 'Video testimonial URL', 'url']],
      filters: ['kind', 'country'] },
    enquiries: { title: 'Enquiry', nameKey: 'name', badgeKey: 'topic', fields: [] },
    ambassadors: { title: 'Interest registration', nameKey: 'name', badgeKey: 'topic', fields: [] }
  };
  const records = {
    all(k) { return LS.get('rec.' + k, []); },
    add(k, r) { const a = records.all(k); r.id = Date.now().toString(36) + Math.random().toString(36).slice(2, 5); r.created = new Date().toISOString(); a.unshift(r); LS.set('rec.' + k, a); return r; },
    update(k, id, patch) { const a = records.all(k).map(r => r.id === id ? Object.assign(r, patch) : r); LS.set('rec.' + k, a); },
    remove(k, id) { LS.set('rec.' + k, records.all(k).filter(r => r.id !== id)); }
  };
  const cfg = {
    get(k, d = '') { return (LS.get('cfg', {}))[k] ?? d; },
    set(k, v) { const c = LS.get('cfg', {}); c[k] = v; LS.set('cfg', c); }
  };

  /* shortlist + compare */
  const wish = {
    all() { return LS.get('wish', []); },
    has(n) { return wish.all().includes(n); },
    toggle(n) { let a = wish.all(); if (a.includes(n)) { a = a.filter(x => x !== n); toast('Removed from your shortlist'); } else { a.push(n); toast('Added to your shortlist'); } LS.set('wish', a); $('#wishN').textContent = a.length; return a.includes(n); }
  };
  const cmp = { set: [], toggle(id) { const i = cmp.set.indexOf(id); if (i >= 0) cmp.set.splice(i, 1); else if (cmp.set.length >= 4) { toast('Compare up to 4 universities at a time'); return false; } else cmp.set.push(id); S.renderCompareBar(); return true; } };

  /* ---------- drawer / modal ---------- */
  function openDrawer(html, modal) {
    const o = $('#overlay'), d = $('#drawer');
    d.className = modal ? 'modal' : 'drawer';
    d.innerHTML = `<button class="x" aria-label="Close" onclick="SGC.closeDrawer()">&times;</button>${html}`;
    o.classList.add('open'); o.style.justifyContent = modal ? 'center' : 'flex-end'; d.focus && d.setAttribute('tabindex', '-1'); d.focus();
  }
  function closeDrawer() { $('#overlay').classList.remove('open'); }

  /* ---------- world map ---------- */
  function renderMap(el, opt = {}) {
    const W = WORLD.W, H = WORLD.H, has = new Set(Object.values(WORLD.markers).map(m => m[2]).filter(Boolean));
    const selId = opt.selected && WORLD.markers[opt.selected] ? WORLD.markers[opt.selected][2] : null;
    const hx = WORLD.india[0], hy = WORLD.india[1];
    const arcFor = c => { const m = WORLD.markers[c]; if (!m) return ''; const mx = (hx + m[0]) / 2, my = (hy + m[1]) / 2 - Math.min(90, Math.hypot(m[0] - hx, m[1] - hy) * .28); return `<path class="arc" d="M${hx},${hy} Q${mx},${my} ${m[0]},${m[1]}"/>`; };
    const top = Object.keys(byCountry).sort((a, b) => byCountry[b].length - byCountry[a].length).slice(0, opt.arcs ?? 10);
    const arcs = new Set(top); if (opt.selected) arcs.add(opt.selected);
    const filter = opt.only;
    el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="World map of countries with QS-ranked universities. Select a marker to explore.">
      <g>${WORLD.land.map(([n, d]) => `<path class="land${has.has(n) ? ' has' : ''}${n === selId ? ' sel' : ''}" d="${d}"/>`).join('')}</g>
      <g>${[...arcs].map(arcFor).join('')}</g>
      <g>${Object.entries(WORLD.markers).filter(([c]) => !filter || filter.includes(c)).map(([c, m]) => `<g class="mk${c === opt.selected ? ' sel' : ''}" data-c="${esc(c)}" tabindex="0" role="button" aria-label="${esc(c)}, ${byCountry[c].length} universities"><circle class="pulse" cx="${m[0]}" cy="${m[1]}" r="5"/><circle class="core" cx="${m[0]}" cy="${m[1]}" r="${Math.min(7, 3 + Math.sqrt(byCountry[c].length) / 2.2)}"/></g>`).join('')}</g>
      <circle class="home-dot" cx="${hx}" cy="${hy}" r="5"/>
      <text x="${hx + 8}" y="${hy + 14}" fill="#fff" font-size="11" font-weight="700">SECE, Coimbatore</text></svg><div class="map-tip"></div>`;
    const tip = $('.map-tip', el);
    $$('.mk', el).forEach(g => {
      const c = g.dataset.c;
      const show = () => { const m = WORLD.markers[c], r = $('svg', el).getBoundingClientRect(), er = el.getBoundingClientRect(); tip.style.display = 'block'; tip.style.left = (r.left - er.left + m[0] / W * r.width) + 'px'; tip.style.top = (r.top - er.top + m[1] / H * r.height) + 'px'; tip.innerHTML = `<b>${esc(c)}</b><br>${byCountry[c].length} QS-ranked universities`; };
      g.addEventListener('mouseenter', show); g.addEventListener('focus', show); g.addEventListener('mouseleave', () => tip.style.display = 'none'); g.addEventListener('blur', () => tip.style.display = 'none');
      const go = () => opt.onSelect && opt.onSelect(c);
      g.addEventListener('click', go); g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    });
  }

  /* ---------- QR ---------- */
  function qrSvg(text) {
    try { const q = qrcode(0, 'M'); q.addData(text); q.make(); return q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); } catch (e) { return ''; }
  }
  function portalUrl() { return cfg.get('publicUrl') || location.href.split('#')[0] + (location.hash || ''); }

  /* ---------- university card helpers ---------- */
  function googleSearch(q) { return 'https://www.google.com/search?q=' + encodeURIComponent(q); }
  function officialUrl(u) { return (LS.get('uniWeb', {}))[u.name] || ''; }
  function uniDrawer(id) {
    const u = U[id], web = officialUrl(u);
    const same = byCountry[u.country].filter(x => x.id !== id).slice(0, 4);
    openDrawer(`<h2 style="padding-right:48px">${esc(u.name)}</h2>
      <div class="tagline"><span class="badge">${esc(u.country)}</span><span class="badge pur">${esc(u.region)}</span>${u.type ? `<span class="badge gray">${esc(u.type)}</span>` : ''}</div>
      <dl class="kv"><dt>QS 2027 rank</dt><dd><b style="color:var(--blue);font-size:1.3rem">${esc(u.rank)}</b></dd><dt>Previous rank</dt><dd>${esc(u.prev ?? 'Not listed')}</dd>
      <dt>Engineering streams</dt><dd>${esc(u.streams || 'Not in workbook')}</dd>
      <dt>Alignment with SECE</dt><dd>${u.mapped ? `<b>${esc(u.cat)}</b>, indicative score ${alignText(u)}<div class="meter" style="margin-top:6px"><i style="width:${u.hi}%"></i></div>` : 'The workbook has no course-mapping row for this university.'}</dd>
      ${u.unmapped ? `<dt>Not mapped</dt><dd>${esc(u.unmapped)}</dd>` : ''}</dl>
      ${u.ug.length ? `<h3>Mapped SECE undergraduate programmes</h3><div class="tagline">${u.ug.map(p => `<span class="badge">${esc(p)}</span>`).join('')}</div>` : ''}
      ${u.pg.length ? `<h3>Mapped SECE postgraduate and Ph.D. programmes</h3><div class="tagline">${u.pg.map(p => `<span class="badge pur">${esc(p)}</span>`).join('')}</div>` : ''}
      <p class="note info">The alignment score is an indicative mapping between programme content. It does not mean you are eligible for admission. Check entry requirements with the university.</p>
      <div style="display:flex;gap:10px;flex-wrap:wrap">
        ${web ? `<a class="btn" target="_blank" rel="noopener" href="${esc(web)}">Official website</a>` : `<a class="btn" target="_blank" rel="noopener" href="${esc(googleSearch(u.name + ' official website'))}">Find official website</a>`}
        <a class="btn ghost" target="_blank" rel="noopener" href="${esc(googleSearch(u.name + ' engineering programmes ' + (u.streams.split(',')[0] || '')))}">Find programme pages</a>
        <button class="btn gold" onclick="SGC.toggleWish(${id},this)">${wish.has(u.name) ? 'Remove from shortlist' : 'Add to shortlist'}</button>
        <button class="btn ghost" onclick="SGC.toggleCompare(${id})">Compare</button>
      </div>
      <p style="font-size:.82rem;margin-top:12px">The QS workbook does not include website addresses. The links above search for the official site. The Cell can save verified addresses in the admin area.</p>
      ${same.length ? `<h3 style="margin-top:20px">Also in ${esc(u.country)}</h3>${same.map(x => `<a href="#" onclick="SGC.uniDrawer(${x.id});return false" style="display:block;padding:4px 0">${esc(x.rank)}. ${esc(x.name)}</a>`).join('')}` : ''}`);
  }
  S.toggleWish = (id, btn) => { const on = wish.toggle(U[id].name); if (btn) btn.textContent = on ? 'Remove from shortlist' : 'Add to shortlist'; $$('[data-wish="' + id + '"]').forEach(b => b.textContent = on ? '♥' : '♡'); };
  S.toggleCompare = id => { if (cmp.toggle(id)) toast(cmp.set.includes(id) ? 'Added to compare' : 'Removed from compare'); $$('[data-cmp="' + id + '"]').forEach(b => b.checked = cmp.set.includes(id)); };
  S.renderCompareBar = () => {
    let bar = $('#cmpBar'); if (!bar) { bar = document.createElement('div'); bar.id = 'cmpBar'; bar.className = 'compare-bar'; document.body.appendChild(bar); }
    bar.classList.toggle('on', cmp.set.length > 0); document.body.classList.toggle('cmp-on', cmp.set.length > 0);
    bar.innerHTML = `<b>${cmp.set.length} selected to compare</b><span class="cmp-names">${cmp.set.map(i => esc(U[i].name)).join(', ')}</span><span style="flex:1"></span><button class="btn gold sm" onclick="SGC.showCompare()" ${cmp.set.length < 2 ? 'disabled' : ''}>Compare</button><button class="btn light sm" onclick="SGC.clearCompare()">Clear</button>`;
  };
  S.clearCompare = () => { cmp.set = []; S.renderCompareBar(); $$('[data-cmp]').forEach(b => b.checked = false); };
  S.showCompare = () => {
    const L = cmp.set.map(i => U[i]);
    const row = (t, f) => `<tr><th style="position:static;background:var(--soft);color:var(--deep)">${t}</th>${L.map(u => `<td>${f(u)}</td>`).join('')}</tr>`;
    openDrawer(`<h2>Compare universities</h2><div class="table-wrap"><table>
      <tr><th style="position:static"></th>${L.map(u => `<th style="position:static">${esc(u.name)}</th>`).join('')}</tr>
      ${row('Country', u => esc(u.country))}${row('QS 2027 rank', u => esc(u.rank))}${row('Previous rank', u => esc(u.prev ?? '-'))}${row('Type', u => esc(u.type || '-'))}
      ${row('Alignment', u => esc(u.mapped ? u.cat + ' (' + alignText(u) + ')' : 'No mapping'))}${row('Streams', u => esc(u.streams || '-'))}
      ${row('SECE UG programmes mapped', u => u.ug.length || '-')}${row('SECE PG and Ph.D. mapped', u => u.pg.length || '-')}${row('Not mapped', u => esc(u.unmapped || '-'))}</table></div>
      <h3 style="margin-top:22px">Indicative alignment</h3>${L.map(u => `<div class="bar-row"><span>${esc(u.name.slice(0, 30))}</span><span class="t"><i class="g" style="width:${Math.max(0, alignVal(u))}%"></i></span><b>${u.mapped ? alignText(u) : 'n/a'}</b></div>`).join('')}
      <p class="note info" style="margin-top:14px">Alignment is an indicative mapping, not admission eligibility.</p>`, true);
  };

  /* ---------- router + shell ---------- */
  const NAV = [
    ['HOME', '#/'], ['GLOBAL UNIVERSITIES', '#/universities'], ['COURSE MATCHER', '#/matcher'], ['STUDY IN INDIA', '#/india'],
    ['MOBILITY', '#/abroad', [['SECE to abroad', '#/abroad'], ['Inward mobility', '#/inward'], ['Outward mobility', '#/outward'], ['Student exchange', '#/exchange/student'], ['Faculty exchange', '#/exchange/faculty']]],
    ['PARTNERS & MoUs', '#/partners'],
    ['INTERNSHIPS', '#/internships', [['Summer and winter internships', '#/internships'], ['International guest lectures', '#/lectures']]],
    ['EVENTS', '#/events'],
    ['REPORTS & FEEDBACK', '#/reports', [['Reports', '#/reports'], ['Feedback surveys', '#/feedback'], ['Student stories', '#/stories'], ['Impact dashboard', '#/analytics'], ['Ambassadors and alumni', '#/community'], ['Global Explorer quiz', '#/quiz']]]
  ];
  function buildNav(cur) {
    $('#navList').innerHTML = NAV.map(([t, h, sub]) => {
      const on = cur === h || (sub && sub.some(s => s[1] === cur)) ? ' on' : '';
      return `<li><a class="top${on}" href="${h}">${t}</a>${sub ? `<div class="sub">${sub.map(s => `<a href="${s[1]}">${s[0]}</a>`).join('')}</div>` : ''}</li>`;
    }).join('');
  }
  function parseHash() { const h = (location.hash || '#/').slice(1); const [p, q] = h.split('?'); return { path: p || '/', q: Object.fromEntries(new URLSearchParams(q || '')) }; }
  function route() {
    const { path, q } = parseHash();
    const fn = S.routes[path] || S.routes['/' + path.split('/')[1]] || S.routes['/'];
    closeDrawer();
    const main = $('#main'); main.innerHTML = '';
    document.title = 'SECE Global Connect';
    fn(main, q, path);
    buildNav('#' + path);
    $('#mainNav').classList.remove('open');
    window.scrollTo(0, 0);
    refreshBell();
  }
  S.route = route;
  S.go = (h) => { if (location.hash === h) route(); else location.hash = h; };
  S.banner = (title, sub, trail) => `<div class="banner"><div class="wrap"><div class="crumbs"><a href="#/">Home</a>${trail ? ' / ' + esc(trail) : ''}</div><h1>${esc(title)}</h1><p>${esc(sub || '')}</p></div></div>`;

  /* notifications */
  function upcoming() {
    const now = new Date(); now.setHours(0, 0, 0, 0); const lim = new Date(now.getTime() + 30 * 864e5), out = [];
    records.all('events').concat(records.all('lectures').map(l => ({ title: l.topic, date: l.date, kind: 'Guest lecture', regUrl: l.regUrl }))).forEach(e => { const d = new Date(e.date); if (e.date && d >= now && d <= lim) out.push({ t: e.title, d: e.date, k: e.kind }); });
    records.all('internships').forEach(i => { const d = new Date(i.deadline); if (i.deadline && d >= now && d <= lim) out.push({ t: 'Deadline: ' + i.host + ' (' + i.domain + ')', d: i.deadline, k: 'Internship' }); });
    records.all('exchanges').forEach(i => { const d = new Date(i.deadline); if (i.deadline && d >= now && d <= lim) out.push({ t: 'Deadline: ' + i.programme, d: i.deadline, k: 'Exchange' }); });
    return out.sort((a, b) => a.d.localeCompare(b.d));
  }
  function refreshBell() { $('#bellN').textContent = upcoming().length; $('#wishN').textContent = wish.all().length; }
  function bellPanel() {
    const l = upcoming();
    openDrawer(`<h2>Opportunity alerts</h2><p>Events, lectures and deadlines in the next 30 days.</p>${l.length ? l.map(x => `<div class="card" style="margin-bottom:10px"><span class="badge gold">${esc(x.k)}</span><h3 style="margin:.3em 0 0">${esc(x.t)}</h3><small>${esc(x.d)}</small></div>`).join('') : `<div class="empty"><h3>Nothing coming up yet</h3><p>When the International Cell publishes events, lectures or deadlines, they appear here.</p></div>`}`);
  }

  /* ---------- I-GUIDE assistant ---------- */
  const PROG = { ece: 'B.E. ECE', electronics: 'B.E. ECE', cse: 'B.E. CSE', computer: 'B.E. CSE', eee: 'B.E. EEE', electrical: 'B.E. EEE', mech: 'B.E. Mech', mechanical: 'B.E. Mech', 'ai&ds': 'B.Tech. AI&DS', 'data science': 'B.Tech. AI&DS', ai: 'B.Tech. AI&DS', it: 'B.Tech. IT', 'information technology': 'B.Tech. IT', vlsi: 'B.E. VLSI', cce: 'B.E. CCE', cyber: 'B.E. CSE (Cybersecurity)' };
  function guide(q) {
    const t = q.toLowerCase(); let a = '';
    const cn = countries.find(c => t.includes(c.toLowerCase())) || (t.includes('usa') || /\bus\b/.test(t) || t.includes('america') ? 'United States of America' : t.includes('uk') || t.includes('britain') ? 'United Kingdom' : t.includes('korea') ? 'Republic of Korea' : t.includes('china') ? 'China (Mainland)' : t.includes('russia') ? 'Russian Federation' : null);
    const pk = Object.keys(PROG).find(k => new RegExp('(^|[^a-z])' + k.replace(/[&]/g, '\\&') + '([^a-z]|$)').test(t));
    const un = U.find(u => t.includes(u.name.toLowerCase().replace(/\s*\(.*\)/, '')) && u.name.length > 6);
    if (un) return `<b>${esc(un.name)}</b> is ranked ${esc(un.rank)} in QS 2027 (previous: ${esc(un.prev ?? 'n/a')}), in ${esc(un.country)}. ${un.mapped ? `Alignment with SECE programmes: ${esc(un.cat)} (${alignText(un)}), an indicative score and not an admission guarantee.` : ''} <a href="#" onclick="SGC.uniDrawer(${un.id});return false">Open profile</a>`;
    if (/hello|hi\b|hey/.test(t) && t.length < 12) return 'Hello. Ask me about universities in a country, programmes that match your branch, exchange, internships or Study in India.';
    if (/study in india|international student|admission to sece|come to sece/.test(t)) return 'International students can start with the <a href="#/india">Study in India page</a>. The official government portal is <a href="https://studyinindia.gov.in/" target="_blank" rel="noopener">studyinindia.gov.in</a>. For SECE-specific admission details, send an enquiry through the <a href="#/helpdesk">help desk</a>.';
    if (/contact|phone|email|call/.test(t)) return 'Sri Eshwar College of Engineering: +91-4259 200 300, sece@sece.ac.in. You can also use the <a href="#/helpdesk">help desk form</a>.';
    if (/mou|partner/.test(t)) { const m = records.all('mous').filter(x => x.status === 'Active'); return m.length ? `SECE has ${m.length} active MoU(s) listed: ${m.slice(0, 6).map(x => esc(x.partner)).join(', ')}. See <a href="#/partners">Partners and MoUs</a>.` : 'No MoU records have been published on the portal yet, so I cannot confirm any partner. Please check with the International Cell via the <a href="#/helpdesk">help desk</a>.'; }
    if (/intern/.test(t)) { const n = records.all('internships').length; return n ? `There are ${n} internship listing(s). <a href="#/internships">View internships</a>.` : 'No international internships are published yet. Register your interest on the <a href="#/helpdesk">help desk</a> and the Cell will contact you.'; }
    if (/exchange|semester abroad/.test(t)) { const n = records.all('exchanges').length; return n ? `There are ${n} exchange opportunity listing(s). <a href="#/exchange/student">Student exchange</a> · <a href="#/exchange/faculty">Faculty exchange</a>.` : 'No exchange programmes are published yet. Use the <a href="#/helpdesk">help desk</a> to express interest.'; }
    if (/scholarship|fee/.test(t)) return 'Scholarship and fee details for SECE are not published here yet. The <a href="#/community">scholarship guide</a> lists external funding bodies to check, and the Cell can advise through the <a href="#/helpdesk">help desk</a>.';
    if (pk || cn) {
      let L = U.filter(u => u.mapped); if (pk) L = L.filter(u => u.ug.includes(PROG[pk]) || u.pg.includes(PROG[pk])); if (cn) L = L.filter(u => u.country === cn);
      L = L.sort((x, y) => x.rankNum - y.rankNum); if (!L.length) return 'I could not find matching universities in the QS dataset for that.';
      return `${pk ? 'Programme <b>' + esc(PROG[pk]) + '</b>. ' : ''}${cn ? 'Country <b>' + esc(cn) + '</b>. ' : ''}${L.length} match(es) in the dataset. Best ranked:<br>${L.slice(0, 5).map(u => `${esc(u.rank)}. <a href="#" onclick="SGC.uniDrawer(${u.id});return false">${esc(u.name)}</a> (${esc(u.country)}, ${alignText(u)})`).join('<br>')}<br><a href="#/${pk ? 'matcher' : 'universities' + (cn ? '?country=' + encodeURIComponent(cn) : '')}">See all</a>`;
    }
    return 'I can only answer from approved SECE information and the QS dataset. Try: "top universities in Germany", "which universities match ECE", "rank of University of Oxford", or "how do I apply for exchange".';
  }
  function chatInit() {
    const box = $('#msgs'), add = (h, me) => { const d = document.createElement('div'); d.className = 'msg' + (me ? ' me' : ''); d.innerHTML = me ? esc(h) : h; box.appendChild(d); box.scrollTop = box.scrollHeight; };
    add('Hi, I am I-GUIDE. I answer from approved SECE information and the QS dataset. What would you like to know?');
    $('#chatFab').onclick = () => $('#chat').classList.toggle('open');
    $('#chatForm').onsubmit = e => { e.preventDefault(); const v = $('#chatIn').value.trim(); if (!v) return; add(v, true); $('#chatIn').value = ''; setTimeout(() => add(guide(v)), 250); };
  }

  /* ---------- kiosk ---------- */
  let idle;
  function kiosk(on) {
    document.body.classList.toggle('kiosk', on); $('#kioskBtn').setAttribute('aria-pressed', on); LS.set('kiosk', on);
    clearTimeout(idle);
  }
  function bumpIdle() { if (!document.body.classList.contains('kiosk')) return; clearTimeout(idle); idle = setTimeout(() => { closeDrawer(); $('#chat').classList.remove('open'); S.go('#/'); }, 90000); }

  S.start = function () {
    $('#burger').onclick = () => { const n = $('#mainNav'); n.classList.toggle('open'); $('#burger').setAttribute('aria-expanded', n.classList.contains('open')); };
    $('#overlay').addEventListener('click', e => { if (e.target.id === 'overlay') closeDrawer(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') closeDrawer(); });
    $('#bell').onclick = bellPanel;
    $('#kioskBtn').onclick = () => { kiosk(!document.body.classList.contains('kiosk')); bumpIdle(); toast(document.body.classList.contains('kiosk') ? 'Kiosk mode on: larger text, returns home after 90 seconds idle' : 'Kiosk mode off'); };
    ['pointerdown', 'keydown', 'scroll'].forEach(ev => addEventListener(ev, bumpIdle, { passive: true }));
    if (new URLSearchParams(location.search).get('kiosk') === '1' || LS.get('kiosk', false)) kiosk(true);
    chatInit(); S.renderCompareBar(); addEventListener('hashchange', route); route();
  };

  Object.assign(S, { $, $$, esc, isUrl, slug, LS, toast, num, icon, U, byCountry, countries, regions, types, cats, rankBands, alignText, alignVal, COLL, records, cfg, wish, cmp, openDrawer, closeDrawer, renderMap, qrSvg, portalUrl, googleSearch, officialUrl, uniDrawer, upcoming, refreshBell, guide, yn });
  return S;
})();
