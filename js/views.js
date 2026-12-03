/* SECE Global Connect — public views */
(function (S) {
  const { $, $$, esc, isUrl, LS, toast, num, icon, U, byCountry, countries, regions, types, cats, rankBands, alignText, alignVal, COLL, records, cfg, wish, cmp, openDrawer, closeDrawer } = S;
  const IMG = {
    hero: 'https://sece.ac.in/wp-content/uploads/2025/04/hostel_home6.webp',
    vista: 'https://sece.ac.in/wp-content/uploads/2024/12/Vista-Hall--768x373.webp',
    maker: 'https://sece.ac.in/wp-content/uploads/2024/06/worldclass-facilties_makerspace-768x373.jpg',
    it: 'https://sece.ac.in/wp-content/uploads/2024/06/worldclass-facilties_IT-centre-768x373.jpg',
    colab: 'https://sece.ac.in/wp-content/uploads/2025/09/Colab-768x299.jpg',
    amenity: 'https://sece.ac.in/wp-content/uploads/2024/06/worldclass-facilties_amenitycentre-768x373.jpg',
    sports: 'https://sece.ac.in/wp-content/uploads/2024/06/worldclass-facilties_sports-768x373.jpg',
    hostel: 'https://sece.ac.in/wp-content/uploads/2025/04/hostel_home6.webp',
    drone: 'https://sece.ac.in/wp-content/uploads/2025/04/Drone-Tech-Sri-Eshwar-College-of-Engineering-1024x733.webp',
    higher: 'https://sece.ac.in/wp-content/uploads/2024/07/HIgher-Education-min-768x480.jpg'
  };
  const img = (src, alt, cls = '') => `<img class="${cls}" src="${esc(src)}" alt="${esc(alt)}" loading="lazy" onerror="this.style.visibility='hidden'">`;
  const page = (main, html) => { main.innerHTML = html; };
  const fmtDate = d => { if (!d) return ''; const x = new Date(d); return isNaN(x) ? d : x.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }); };
  S.download = (name, text, type = 'text/csv') => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 500); };
  S.toCSV = rows => rows.map(r => r.map(c => '"' + String(c ?? '').replace(/"/g, '""') + '"').join(',')).join('\n');
  const empty = (t, msg, cta) => `<div class="empty"><h3>${esc(t)}</h3><p>${msg}</p>${cta || ''}</div>`;
  const helpBtn = (label = 'Register your interest') => `<a class="btn gold" href="#/helpdesk">${label}</a>`;

  /* ======================= HOME ======================= */
  const MODS = [
    ['globe', 'Global universities', 'Search 1,504 QS-ranked universities by country, rank and region.', '#/universities'],
    ['match', 'Course matcher', 'Pick your SECE programme and see aligned universities abroad.', '#/matcher'],
    ['india', 'Study in India', 'For international students interested in SECE and India.', '#/india'],
    ['plane', 'SECE to abroad', 'Higher studies, internships, research, summer and winter schools.', '#/abroad'],
    ['inward', 'Inward mobility', 'International students, faculty and delegations visiting SECE.', '#/inward'],
    ['swap', 'Student and faculty exchange', 'Semester exchange, visiting professor and research exchange.', '#/exchange/student'],
    ['handshake', 'Partners and MoUs', 'Partner universities and the status of each agreement.', '#/partners'],
    ['brief', 'Internships', 'Summer, winter, research and virtual internships abroad.', '#/internships'],
    ['mic', 'Guest lectures', 'Talks, webinars and masterclasses by international experts.', '#/lectures'],
    ['cal', 'Events calendar', 'Webinars, visits, fairs and deadlines in one calendar.', '#/events'],
    ['file', 'Reports', 'Annual and activity reports to read and download.', '#/reports'],
    ['help', 'Help desk', 'Ask the International Cell or I-GUIDE for guidance.', '#/helpdesk']
  ];
  const PEOPLE = [
    { name: 'Mr. Kannan Narasimhan', role: 'Dean – Industry & International Relations', img: 'img/kannan-narasimhan.jpg', ini: 'KN' },
    { name: 'Dr. A. Babu Karuppiah', role: 'Professor, ECE', img: 'https://sece.ac.in/wp-content/uploads/2024/07/Dr.Babu-Karuppaya.jpg', ini: 'BK' },
    { name: 'Ms. T. Nivethitha', role: 'Assistant Professor, ECE', img: 'https://sece.ac.in/wp-content/uploads/2024/06/Ms.T.Nivethitha.jpg', ini: 'TN' },
    { name: 'Kanagalatha G', role: 'Senior International Relationship Coordinator', img: 'img/kanagalatha.jpg', ini: 'KG' },
    { name: 'Sowmya Priya M', role: 'Executive Assistant & International Relationship Coordinator', img: 'img/sowmya-priya.jpg', ini: 'SP' }
  ];
  S.routes['/'] = main => {
    const mapped = U.filter(u => u.mapped);
    const feat = []; const seen = new Set();
    for (const u of U.slice().sort((a, b) => a.rankNum - b.rankNum)) { if (u.mapped && !seen.has(u.country)) { seen.add(u.country); feat.push(u); } if (feat.length === 8) break; }
    const ev = records.all('events').filter(e => e.date && new Date(e.date) >= new Date(new Date().toDateString())).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 3);
    const mous = records.all('mous').filter(m => m.status === 'Active');
    const stories = records.all('stories').slice(0, 3);
    const mob = records.all('inward').length + records.all('outward').length;
    const stat = (n, label, pend) => `<div class="stat${pend ? ' pending' : ''}"><b>${pend ? 'Pending data' : n}</b><span>${label}</span></div>`;
    page(main, `
    <section class="hero" style="--hero-img:url('${IMG.hero}')"><div class="bg"></div>
      <div class="wrap">
        <div>
          <h1>SECE Global Connect</h1>
          <div class="tag">Your Gateway to Global Opportunities</div>
          <p class="lead">From Eshwar to the World: connecting campuses, cultures and careers. Find universities abroad that match your SECE programme, and see how to get there.</p>
          <form class="search-big" id="heroSearch" role="search"><input id="heroQ" placeholder="Search a university or country" aria-label="Search universities" list="uniList"><button>Search</button></form>
          <datalist id="uniList">${countries.map(c => `<option value="${esc(c)}">`).join('')}</datalist>
          <div class="chips"><a class="chip" href="#/universities?country=Germany">Germany</a><a class="chip" href="#/universities?country=United%20Kingdom">United Kingdom</a><a class="chip" href="#/universities?country=Australia">Australia</a><a class="chip" href="#/universities?country=United%20States%20of%20America">USA</a><a class="chip" href="#/universities?country=Singapore">Singapore</a><a class="chip" href="#/matcher">Match my branch</a></div>
        </div>
        <div class="map-card"><div id="heroMap" style="position:relative"></div></div>
      </div>
    </section>
    <svg class="skyline" viewBox="0 0 1200 64" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <rect x="40" y="40" width="130" height="24"/><rect x="52" y="30" width="46" height="34"/><rect x="110" y="34" width="48" height="30"/>
      <polygon points="230,64 262,6 270,6 302,64 288,64 266,26 244,64"/><rect x="250" y="38" width="32" height="4"/>
      <rect x="360" y="18" width="18" height="46"/><polygon points="360,18 369,2 378,18"/><rect x="354" y="40" width="30" height="24"/>
      <rect x="470" y="44" width="40" height="20"/><rect x="484" y="22" width="12" height="24"/><rect x="480" y="14" width="20" height="9"/><path d="M482 14l-6-8M490 14V4M498 14l6-8" stroke="#d7e3f4" stroke-width="3"/>
      <path d="M600 64q18-44 52-52 -10 30 4 52zM660 64q20-30 54-34 -14 20-6 34zM540 64q10-24 40-30-8 14-2 30z"/>
      <rect x="760" y="36" width="200" height="28"/><rect x="800" y="22" width="120" height="16"/><rect x="1020" y="44" width="140" height="20"/></svg>
    <section class="section"><div class="wrap">
      <div class="bars"><i></i><i></i><i></i></div>
      <h2>Global reach at a glance</h2>
      <div class="stats">
        ${stat(num(U.length), 'QS-ranked universities listed')}
        ${stat(countries.length, 'Countries and territories represented')}
        ${stat(num(mapped.length), 'Universities with SECE course mapping')}
        ${stat(mous.length, 'Active international MoUs', !records.all('mous').length)}
        ${stat(mob, 'Mobility records published', !mob)}
        ${stat(records.all('enquiries').length, 'Student enquiries received', !records.all('enquiries').length)}
      </div>
      <p style="font-size:.85rem;margin-top:10px">University figures come from the QS 2027 workbook. Institutional figures show only after the International Cell publishes verified records.</p>
    </div></section>
    <section class="section leaders" id="leadership"><div class="wrap">
      <div class="center-head"><h2>Leadership</h2><div class="bars"><i></i><i></i><i></i></div></div>
      <div class="people">${PEOPLE.map(p => `<figure class="person"><div class="ph" data-i="${esc(p.ini)}"><img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()"></div><figcaption><b>${esc(p.name)}</b><span>${esc(p.role)}</span></figcaption></figure>`).join('')}</div>
    </div></section>
    <section class="section alt"><div class="wrap">
      <div class="sec-head"><div><div class="bars"><i></i><i></i><i></i></div><h2>Where do you want to start?</h2></div></div>
      <div class="grid g4">${MODS.map(m => `<a class="card link" href="${m[3]}">${icon(m[0])}<h3>${m[1]}</h3><p>${m[2]}</p></a>`).join('')}</div>
    </div></section>
    <section class="section"><div class="wrap">
      <div class="sec-head"><div><div class="bars"><i></i><i></i><i></i></div><h2>Featured universities</h2><p>Top-ranked university from eight different countries in the QS 2027 workbook.</p></div><a class="btn ghost" href="#/universities">See all universities</a></div>
      <div class="grid g4">${feat.map(u => `<a class="card link" href="#" onclick="SGC.uniDrawer(${u.id});return false"><span class="badge gold">QS ${esc(u.rank)}</span><h3 style="margin-top:10px">${esc(u.name)}</h3><p>${esc(u.country)}</p><div class="meter" style="margin:10px 0 4px"><i style="width:${u.hi}%"></i></div><small>Indicative alignment ${alignText(u)}</small></a>`).join('')}</div>
    </div></section>
    <section class="section alt"><div class="wrap grid g2" style="gap:28px">
      <div><div class="bars"><i></i><i></i><i></i></div><h2>Upcoming global events</h2>
        ${ev.length ? ev.map(e => `<div class="card" style="margin-bottom:12px"><span class="badge gold">${esc(e.kind)}</span><h3 style="margin:.4em 0 .1em">${esc(e.title)}</h3><small>${fmtDate(e.date)} ${e.venue ? ' at ' + esc(e.venue) : ''}</small></div>`).join('') + '<a class="btn ghost" href="#/events">Open calendar</a>' : empty('No events published yet', 'The International Cell will list webinars, visits and fairs here.', '<a class="btn ghost" href="#/events">Open calendar</a>')}</div>
      <div><div class="bars"><i></i><i></i><i></i></div><h2>Partner universities and MoUs</h2>
        ${mous.length ? mous.slice(0, 4).map(m => `<div class="card" style="margin-bottom:12px"><span class="badge ok">Active MoU</span><h3 style="margin:.4em 0 .1em">${esc(m.partner)}</h3><small>${esc(m.country)}${m.signed ? ', signed ' + fmtDate(m.signed) : ''}</small></div>`).join('') + '<a class="btn ghost" href="#/partners">Open partner directory</a>' : empty('No MoUs published yet', 'Confirmed partners appear here after the Cell verifies and publishes them. Proposed partnerships are never shown as MoUs.', '<a class="btn ghost" href="#/partners">Open partner directory</a>')}</div>
    </div></section>
    <section class="section"><div class="wrap">
      <div class="sec-head"><div><div class="bars"><i></i><i></i><i></i></div><h2>Student and faculty mobility</h2></div></div>
      <div class="grid g3">
        <a class="card link photo-card" href="#/abroad">${img(IMG.higher, 'Students on campus')}<div class="body"><h3>SECE to abroad</h3><p>Higher studies, overseas internships, research and summer schools.</p></div></a>
        <a class="card link photo-card" href="#/inward">${img(IMG.vista, 'Vista Hall at SECE')}<div class="body"><h3>Inward mobility</h3><p>International students, faculty and delegations visiting Coimbatore.</p></div></a>
        <a class="card link photo-card" href="#/india">${img(IMG.hostel, 'SECE hostel')}<div class="body"><h3>Study in India</h3><p>Why SECE, how to apply, and where to get official information.</p></div></a>
      </div>
    </div></section>
    <section class="section alt"><div class="wrap">
      <div class="sec-head"><div><div class="bars"><i></i><i></i><i></i></div><h2>Global student stories</h2></div><a class="btn ghost" href="#/stories">All stories</a></div>
      ${stories.length ? `<div class="grid g3">${stories.map(s => `<div class="card"><span class="badge pur">${esc(s.kind)}</span><h3 style="margin-top:10px">${esc(s.name)}</h3><p>${esc((s.story || '').slice(0, 180))}</p></div>`).join('')}</div>` : empty('Stories coming soon', 'Exchange students, interns and alumni abroad can share their journeys. Stories are published only with consent.', '<a class="btn ghost" href="#/helpdesk">Share your story</a>')}
    </div></section>
    <section class="section dark"><div class="wrap qr-row">
      <div><h2>Quick access</h2><div class="chips" style="margin-bottom:16px"><a class="chip" href="#/feedback">Feedback surveys</a><a class="chip" href="#/reports">Reports</a><a class="chip" href="#/helpdesk">Enquiries</a><a class="chip" href="#/quiz">Global Explorer quiz</a><a class="chip" href="#/analytics">Impact dashboard</a><a class="chip" href="#/community">Ambassadors and alumni</a></div><p>Scan the code to continue on your phone. Your shortlist stays on the device you shortlisted from.</p></div>
      <div class="qr-box" id="homeQR"></div>
    </div></section>`);
    S.renderMap($('#heroMap'), { onSelect: c => S.go('#/universities?country=' + encodeURIComponent(c)) });
    $('#homeQR').innerHTML = S.qrSvg(S.portalUrl()) + '<div>Open on mobile</div>';
    $('#heroSearch').onsubmit = e => { e.preventDefault(); const v = $('#heroQ').value.trim(); const c = countries.find(c => c.toLowerCase() === v.toLowerCase()); S.go('#/universities?' + (c ? 'country=' + encodeURIComponent(c) : 'q=' + encodeURIComponent(v))); };
  };

  /* ======================= UNIVERSITIES ======================= */
  const PAGE = 25;
  function uniRows(list, start) {
    return list.map(u => `<tr><td class="rank" data-l="QS 2027 rank">${esc(u.rank)}<small>prev ${esc(u.prev ?? '-')}</small></td>
      <td><a href="#" onclick="SGC.uniDrawer(${u.id});return false"><b>${esc(u.name)}</b></a><br><small>${esc(u.streams ? u.streams.slice(0, 90) + (u.streams.length > 90 ? '...' : '') : '')}</small></td>
      <td data-l="Country">${esc(u.country)}<br><small>${esc(u.region)}</small></td><td data-l="Type">${esc(u.type || '-')}</td>
      <td data-l="Alignment with SECE" style="min-width:130px">${u.mapped ? `<b>${alignText(u)}</b><div class="meter"><i style="width:${u.hi}%"></i></div><small>${esc(u.cat)}</small>` : '<small>No mapping in workbook</small>'}</td>
      <td data-l="Shortlist" style="white-space:nowrap"><button class="btn sm ghost" data-wish="${u.id}" aria-label="Shortlist ${esc(u.name)}" onclick="SGC.toggleWish(${u.id})">${wish.has(u.name) ? '♥' : '♡'}</button>
      <label style="display:inline-flex;gap:4px;align-items:center;margin-left:6px;font-weight:500"><input type="checkbox" style="width:auto;min-height:0" data-cmp="${u.id}" ${cmp.set.includes(u.id) ? 'checked' : ''} onchange="SGC.toggleCompare(${u.id})">Compare</label></td></tr>`).join('');
  }
  function pager(el, total, cur, go) {
    const pages = Math.ceil(total / PAGE); if (pages <= 1) { el.innerHTML = ''; return; }
    const s = Math.max(1, Math.min(cur - 2, pages - 4)), e = Math.min(pages, s + 4);
    let h = `<button ${cur === 1 ? 'disabled' : ''} data-p="${cur - 1}">Previous</button>`;
    for (let i = s; i <= e; i++) h += `<button class="${i === cur ? 'on' : ''}" data-p="${i}">${i}</button>`;
    h += `<button ${cur === pages ? 'disabled' : ''} data-p="${cur + 1}">Next</button>`; el.innerHTML = h;
    $$('button', el).forEach(b => b.onclick = () => go(+b.dataset.p));
  }
  S.routes['/universities'] = (main, q) => {
    const st = { q: q.q || '', country: q.country || '', region: '', type: '', band: '', mapped: false, sort: 'rank', page: 1 };
    page(main, S.banner('Global university explorer', 'QS World University Rankings 2027, with SECE course mapping where the workbook provides it.', 'Global universities') + `
    <section class="section"><div class="wrap">
      <div class="grid split" style="gap:24px;margin-bottom:24px;align-items:start">
        <div class="card" style="background:var(--ink);padding:12px"><div id="exMap" style="position:relative"></div><p style="color:#bcd0ee;font-size:.82rem;margin:6px 6px 0">Select a marker to filter by country.</p></div>
        <div><h2 id="exTitle"></h2><p>Search by name, or filter by country, region, institution type and QS rank band. Use the heart to shortlist and the Compare box to compare up to four.</p><div class="note info">Alignment percentages are indicative course-mapping scores from the supplied workbook. They are not admission eligibility.</div><a class="btn ghost" href="#/wishlist">Open my shortlist</a></div>
      </div>
      <div class="filters">
        <div><label for="fq">Search by name</label><input id="fq" type="search" value="${esc(st.q)}" placeholder="e.g. Technical University"></div>
        <div><label for="fc">Country</label><select id="fc"><option value="">All countries</option>${countries.map(c => `<option ${c === st.country ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select></div>
        <div><label for="fr">Region</label><select id="fr"><option value="">All regions</option>${regions.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div><label for="ft">Institution type</label><select id="ft"><option value="">All types</option>${types.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div><label for="fb">QS rank</label><select id="fb"><option value="">Any rank</option>${rankBands.map((b, i) => `<option value="${i}">${b[0]}</option>`).join('')}</select></div>
        <div><label for="fs">Sort by</label><select id="fs"><option value="rank">QS rank</option><option value="name">Name</option><option value="align">Alignment, highest first</option></select></div>
        <div><label style="display:flex;gap:8px;align-items:center"><input id="fm" type="checkbox" style="width:auto;min-height:0">Only with course mapping</label><button class="btn ghost sm" id="fx" style="margin-top:8px">Reset filters</button></div>
      </div>
      <div class="table-wrap"><table class="rt"><thead><tr><th>QS rank</th><th>University</th><th>Country</th><th>Type</th><th>Alignment with SECE</th><th>Shortlist</th></tr></thead><tbody id="uBody"></tbody></table></div>
      <div class="pager" id="uPager"></div>
    </div></section>`);
    const draw = () => {
      let L = U.filter(u => (!st.q || u.name.toLowerCase().includes(st.q.toLowerCase())) && (!st.country || u.country === st.country) && (!st.region || u.region === st.region) && (!st.type || u.type === st.type) && (!st.mapped || u.mapped) && (st.band === '' || (u.rankNum >= rankBands[st.band][1] && u.rankNum <= rankBands[st.band][2])));
      L.sort(st.sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : st.sort === 'align' ? (a, b) => alignVal(b) - alignVal(a) || a.rankNum - b.rankNum : (a, b) => a.rankNum - b.rankNum);
      $('#exTitle').textContent = `${num(L.length)} universities${st.country ? ' in ' + st.country : ''}`;
      const pages = Math.max(1, Math.ceil(L.length / PAGE)); st.page = Math.min(st.page, pages);
      $('#uBody').innerHTML = L.length ? uniRows(L.slice((st.page - 1) * PAGE, st.page * PAGE)) : `<tr><td colspan="6">${empty('No universities match', 'Try removing a filter or searching a shorter name.')}</td></tr>`;
      pager($('#uPager'), L.length, st.page, p => { st.page = p; draw(); window.scrollTo({ top: $('.filters').offsetTop - 80 }); });
      S.renderMap($('#exMap'), { selected: st.country, arcs: 0, onSelect: c => { st.country = c; st.page = 1; $('#fc').value = c; draw(); } });
    };
    const bind = (id, k, ev = 'input') => $(id).addEventListener(ev, e => { st[k] = e.target.type === 'checkbox' ? e.target.checked : e.target.value; st.page = 1; draw(); });
    bind('#fq', 'q'); bind('#fc', 'country', 'change'); bind('#fr', 'region', 'change'); bind('#ft', 'type', 'change'); bind('#fb', 'band', 'change'); bind('#fs', 'sort', 'change'); bind('#fm', 'mapped', 'change');
    $('#fx').onclick = () => { Object.assign(st, { q: '', country: '', region: '', type: '', band: '', mapped: false, sort: 'rank', page: 1 }); $$('.filters input[type=search],.filters select').forEach(e => e.value = ''); $('#fm').checked = false; draw(); };
    draw();
  };

  /* ======================= COURSE MATCHER ======================= */
  const SECE_PROGS = [
    ['B.E. ECE', 'B.E. Electronics and Communication Engineering'], ['B.E. CSE', 'B.E. Computer Science and Engineering'], ['B.E. EEE', 'B.E. Electrical and Electronics Engineering'],
    ['B.E. Mech', 'B.E. Mechanical Engineering'], ['B.Tech. AI&DS', 'B.Tech. Artificial Intelligence and Data Science'], ['B.Tech. IT', 'B.Tech. Information Technology'],
    ['B.E. CCE', 'B.E. Computer and Communication Engineering'], ['B.E. CSE (AI&ML)', 'B.E. CSE (Artificial Intelligence and Machine Learning)'], ['B.E. CSE (Cybersecurity)', 'B.E. CSE (Cyber Security)'],
    ['B.E. VLSI', 'B.E. VLSI Design and Technology'], ['B.Tech. CS&BS', 'B.Tech. Computer Science and Business Systems']];
  const PG_PROGS = [['M.E. CSE', 'M.E. Computer Science and Engineering'], ['M.E. VLSI Design', 'M.E. VLSI Design'], ['M.E. Engg. Design', 'M.E. Engineering Design'], ['Ph.D.', 'Ph.D. research programmes']];
  const EMERGING = [['B.Tech. AI&DS (Health Analytics)', 'AI and Data Science (Health Analytics)'], ['B.E. ECE (Biomedical Track)', 'Electronics and Communication (Biomedical track)'], ['B.Tech. Computer Science & Business Systems (CS&BS)', 'Computer Science and Business Systems'], ['M.E. CSE (Data Analytics)', 'M.E. CSE (Data Analytics)'], ['Ph.D. (Interdisciplinary Engineering)', 'Ph.D. Interdisciplinary Engineering']];
  S.routes['/matcher'] = (main, q) => {
    const st = { level: 'ug', prog: q.prog || 'B.E. ECE', country: '', band: '', cat: '', sort: 'align', page: 1 };
    const lists = { ug: SECE_PROGS, pg: PG_PROGS, em: EMERGING };
    page(main, S.banner('Smart course matcher', 'Choose your SECE programme and see universities whose engineering streams align with it.', 'Course matcher') + `
    <section class="section"><div class="wrap">
      <div class="note"><b>How to read the scores.</b> Each alignment score comes from the course-mapping workbook supplied by the International Cell. It is an indicative measure of how closely a university's engineering streams cover your SECE programme. It is not an admission offer or eligibility check. Specific international programme titles and URLs are not in the workbook, so the links search for them.</div>
      <div class="tabs" role="tablist" id="lvTabs"><button data-l="ug" class="on">Undergraduate and Master's pathways</button><button data-l="pg">M.E. and Ph.D. at SECE</button><button data-l="em">Emerging interdisciplinary</button></div>
      <div class="filters">
        <div class="wide"><label for="mp">Your SECE programme</label><select id="mp"></select></div>
        <div><label for="mc">Country</label><select id="mc"><option value="">All countries</option>${countries.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div><label for="mb">QS rank</label><select id="mb"><option value="">Any rank</option>${rankBands.map((b, i) => `<option value="${i}">${b[0]}</option>`).join('')}</select></div>
        <div><label for="mt">Alignment level</label><select id="mt"><option value="">Any level</option>${cats.map(c => `<option>${esc(c)}</option>`).join('')}</select></div>
        <div><label for="ms">Sort by</label><select id="ms"><option value="align">Alignment, then rank</option><option value="rank">QS rank</option></select></div>
      </div>
      <div class="grid split" style="gap:24px;margin-bottom:22px;"><div class="card"><h3>Alignment levels for this programme</h3><div id="dist"></div></div><div class="card"><h3>Best-ranked matches by country</h3><div id="topc"></div></div></div>
      <h2 id="mTitle"></h2>
      <div class="table-wrap"><table class="rt"><thead><tr><th>QS rank</th><th>University and country</th><th>SECE programme</th><th>Related specialisations</th><th>Alignment</th><th>Programme page</th><th>Compare</th></tr></thead><tbody id="mBody"></tbody></table></div>
      <div class="pager" id="mPager"></div>
      <div class="card" style="margin-top:28px"><h3>Recommend for me</h3><p>Tell us what you want to do and we will list the five best-ranked universities in your chosen region that align with your programme.</p>
        <div class="form-grid"><div><label for="rg">Preferred region</label><select id="rg"><option value="">Anywhere</option>${regions.map(r => `<option>${esc(r)}</option>`).join('')}</select></div><div><label for="ri">What do you want to do</label><select id="ri"><option>Higher studies</option><option>Research</option><option>Semester exchange</option><option>Internship</option></select></div><div style="align-self:end"><button class="btn gold" id="recBtn">Show recommendations</button></div></div><div id="rec" style="margin-top:14px"></div></div>
    </div></section>`);
    const fill = () => { $('#mp').innerHTML = lists[st.level].map(([v, l]) => `<option value="${esc(v)}" ${v === st.prog ? 'selected' : ''}>${esc(l)}</option>`).join(''); if (!lists[st.level].some(x => x[0] === st.prog)) st.prog = lists[st.level][0][0]; $('#mp').value = st.prog; };
    const norm = p => p.replace('Computer Science & Business Systems (CS&BS)', 'CS&BS');
    const match = u => u.mapped && [...u.ug, ...u.pg].some(p => p === st.prog || norm(p) === norm(st.prog));
    const getList = () => U.filter(u => match(u) && (!st.country || u.country === st.country) && (st.band === '' || (u.rankNum >= rankBands[st.band][1] && u.rankNum <= rankBands[st.band][2])) && (!st.cat || u.cat === st.cat));
    const draw = () => {
      const base = U.filter(match); let L = getList();
      L.sort(st.sort === 'rank' ? (a, b) => a.rankNum - b.rankNum : (a, b) => alignVal(b) - alignVal(a) || a.rankNum - b.rankNum);
      $('#mTitle').textContent = `${num(L.length)} universities match ${(SECE_PROGS.concat(PG_PROGS, EMERGING).find(x => x[0] === st.prog) || [0, st.prog])[1]}`;
      const dc = {}; base.forEach(u => dc[u.cat] = (dc[u.cat] || 0) + 1); const mx = Math.max(1, ...Object.values(dc));
      $('#dist').innerHTML = cats.filter(c => dc[c]).map(c => `<div class="bar-row"><span>${esc(c)}</span><span class="t"><i style="width:${dc[c] / mx * 100}%"></i></span><b>${num(dc[c])}</b></div>`).join('') || '<p>No universities map to this programme.</p>';
      const bc = {}; base.forEach(u => { if (!bc[u.country] || u.rankNum < bc[u.country].rankNum) bc[u.country] = u; });
      const top = Object.values(bc).sort((a, b) => a.rankNum - b.rankNum).slice(0, 6);
      $('#topc').innerHTML = top.map(u => `<div class="bar-row"><span>${esc(u.country.replace(' of America', ''))}</span><span class="t"><i class="g" style="width:${Math.max(6, 100 - u.rankNum / 12)}%"></i></span><b>${esc(u.rank)}</b></div>`).join('') + '<small>Bar length shows how high the best-ranked match is; the number is its QS 2027 rank.</small>';
      const sl = L.slice((st.page - 1) * PAGE, st.page * PAGE);
      $('#mBody').innerHTML = sl.length ? sl.map(u => `<tr><td class="rank" data-l="QS 2027 rank">${esc(u.rank)}</td><td><a href="#" onclick="SGC.uniDrawer(${u.id});return false"><b>${esc(u.name)}</b></a><br><small>${esc(u.country)}</small></td>
        <td data-l="SECE programme"><span class="badge">${esc(st.prog)}</span></td><td data-l="Related specialisations"><small>${esc(u.streams)}</small></td>
        <td data-l="Alignment" style="min-width:120px"><b>${alignText(u)}</b><div class="meter"><i style="width:${u.hi}%"></i></div><small>${esc(u.cat)}</small></td>
        <td data-l="Programme page"><a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(S.officialUrl(u) || S.googleSearch(u.name + ' ' + (u.streams.split(',')[0] || 'engineering') + ' programme'))}">${S.officialUrl(u) ? 'Official page' : 'Find page'}</a></td>
        <td data-l="Compare"><input type="checkbox" style="width:auto;min-height:0" aria-label="Compare ${esc(u.name)}" data-cmp="${u.id}" ${cmp.set.includes(u.id) ? 'checked' : ''} onchange="SGC.toggleCompare(${u.id})"></td></tr>`).join('') : `<tr><td colspan="7">${empty('No match', 'No university meets all the filters. Remove one to widen the search.')}</td></tr>`;
      pager($('#mPager'), L.length, st.page, p => { st.page = p; draw(); });
    };
    fill();
    $$('#lvTabs button').forEach(b => b.onclick = () => { $$('#lvTabs button').forEach(x => x.classList.remove('on')); b.classList.add('on'); st.level = b.dataset.l; st.prog = lists[st.level][0][0]; st.page = 1; fill(); draw(); });
    const bind = (id, k) => $(id).addEventListener('change', e => { st[k] = e.target.value; st.page = 1; draw(); });
    bind('#mp', 'prog'); bind('#mc', 'country'); bind('#mb', 'band'); bind('#mt', 'cat'); bind('#ms', 'sort');
    $('#recBtn').onclick = () => {
      const reg = $('#rg').value, why = $('#ri').value;
      const L = U.filter(u => match(u) && (!reg || u.region === reg)).sort((a, b) => alignVal(b) - alignVal(a) || a.rankNum - b.rankNum).slice(0, 5);
      $('#rec').innerHTML = L.length ? `<p><b>${esc(why)}</b> shortlist for ${esc(st.prog)}${reg ? ' in ' + esc(reg) : ''}:</p>` + L.map(u => `<div class="bar-row" style="grid-template-columns:1fr auto"><a href="#" onclick="SGC.uniDrawer(${u.id});return false">${esc(u.rank)}. ${esc(u.name)}, ${esc(u.country)}</a><b>${alignText(u)}</b></div>`).join('') : '<p>No matches in that region for this programme.</p>';
    };
    draw();
  };

  /* ======================= STUDY IN INDIA ======================= */
  S.routes['/india'] = main => {
    const c = k => S.cfg.get('india_' + k, '');
    const pend = k => c(k) ? `<p>${esc(c(k))}</p>` : `<div class="note"><span class="badge warn">Pending</span> The International Cell has not yet published this. Send an enquiry from the help desk and the Cell will reply with current details.</div>`;
    const tabs = [['ov', 'Overview'], ['why', 'Why SECE'], ['prog', 'Programmes'], ['adm', 'Admission and eligibility'], ['fee', 'Fees and scholarships'], ['life', 'Campus and support'], ['visa', 'Visa and documents'], ['faq', 'FAQ'], ['enq', 'Apply or enquire']];
    page(main, S.banner('Study in India', 'For international students considering Sri Eshwar College of Engineering and Indian higher education.', 'Study in India') + `
    <section class="section"><div class="wrap">
      <div class="grid g2" style="margin-bottom:22px"><div class="card" style="border-top:4px solid var(--gold)"><span class="badge ok">Official government portal</span><h3 style="margin-top:10px">studyinindia.gov.in</h3><p>The Government of India's portal for international students lists institutions and national guidance. Use it for official, country-wide information.</p><a class="btn" href="https://studyinindia.gov.in/" target="_blank" rel="noopener">Open the official portal</a></div>
      <div class="card" style="border-top:4px solid var(--blue)"><span class="badge">SECE information</span><h3 style="margin-top:10px">Sri Eshwar College of Engineering</h3><p>Admission details specific to SECE come from the International Cell. This page shows what is confirmed and marks the rest as pending.</p><a class="btn ghost" href="#/helpdesk">Ask the International Cell</a></div></div>
      <div class="tabs" id="siTabs" role="tablist">${tabs.map((t, i) => `<button data-t="${t[0]}" class="${i ? '' : 'on'}">${t[1]}</button>`).join('')}</div>
      <div id="siBody"></div>
    </div></section>`);
    const tp = [...SECE_PROGS, ...PG_PROGS];
    const body = {
      ov: () => `<h2>India as a study destination</h2><p>India offers engineering education at large scale, with English-medium instruction in most technical institutions. For country-wide admission routes, institutions and official guidance, use the Study in India portal above.</p><div class="note info">General statements here are introductory. Always confirm requirements on the official portal or with the institution.</div>`,
      why: () => `<h2>Why choose Sri Eshwar College of Engineering?</h2><div class="grid g3">${[['An autonomous institution in Coimbatore, Tamil Nadu', IMG.hostel], ['Project-based learning spaces such as the MakerSpace and IT Centre', IMG.maker], ['A dedicated International Relations Cell for exchange and visiting students', IMG.vista]].map(x => `<div class="card photo-card">${img(x[1], x[0])}<div class="body"><p style="margin:0">${x[0]}</p></div></div>`).join('')}</div><p style="margin-top:14px">SECE lists NBA and NIRF accreditations on its website. Check <a href="https://sece.ac.in/" target="_blank" rel="noopener">sece.ac.in</a> for the current status.</p>`,
      prog: () => `<h2>SECE academic programmes</h2><p>These programme names come from the course-mapping workbook, which cites the official SECE website.</p><div class="tagline">${tp.map(p => `<span class="badge">${esc(p[1])}</span>`).join('')}</div><a class="btn ghost" href="https://sece.ac.in/" target="_blank" rel="noopener">Confirm on sece.ac.in</a>`,
      adm: () => `<h2>International student admission</h2><h3>Eligibility criteria</h3>${pend('eligibility')}<h3>Application procedure</h3>${pend('procedure')}`,
      fee: () => `<h2>Fees and scholarships</h2>${pend('fees')}`,
      life: () => `<h2>Campus facilities and student support</h2><div class="grid g3">${[['Collab Space', IMG.colab], ['MakerSpace', IMG.maker], ['IT Centre', IMG.it], ['Vista Hall', IMG.vista], ['Amenity Centre', IMG.amenity], ['Sports', IMG.sports], ['Hostel', IMG.hostel]].map(x => `<div class="card photo-card">${img(x[1], x[0])}<div class="body"><h3 style="margin:0">${x[0]}</h3></div></div>`).join('')}</div><h3 style="margin-top:20px">Hostel, international student support, cultural activities</h3>${pend('support')}`,
      visa: () => `<h2>Visa and documentation guidance</h2>${pend('visa')}<p>For visa rules, use the Study in India portal and your nearest Indian mission. SECE cannot grant visas.</p>`,
      faq: () => `<h2>Frequently asked questions</h2>${[['Where do I apply?', 'Start with an enquiry on this portal. For national guidance, use studyinindia.gov.in.'], ['Who can I contact?', 'Phone +91-4259 200 300 or email sece@sece.ac.in.'], ['Which programmes does SECE offer?', 'See the Programmes tab. Confirm intake and seats with the International Cell.'], ['What are the fees?', 'Fee details are pending publication. Send an enquiry.']].map(f => `<details class="card" style="margin-bottom:10px"><summary style="font-weight:600;cursor:pointer">${f[0]}</summary><p style="margin:10px 0 0">${f[1]}</p></details>`).join('')}`,
      enq: () => `<h2>Apply or enquire</h2><p>Registration of interest is not an application. The Cell will reply with the next steps.</p>${enquiryForm('Study in India')}`
    };
    const show = k => { $('#siBody').innerHTML = body[k](); if (k === 'enq') bindEnquiry(); };
    $$('#siTabs button').forEach(b => b.onclick = () => { $$('#siTabs button').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(b.dataset.t); });
    show('ov');
  };

  /* ======================= GENERIC COLLECTION VIEW ======================= */
  function recCard(key, r) {
    const def = COLL[key], f = def.fields;
    const name = r[def.nameKey], badge = r[def.badgeKey];
    const photo = r.photo || r.logo;
    const skip = new Set([def.nameKey, def.badgeKey, 'photo', 'logo']);
    const lines = f.filter(x => !skip.has(x[0]) && x[2] !== 'url' && r[x[0]]).map(x => `<dt>${esc(x[1])}</dt><dd>${x[2] === 'date' ? fmtDate(r[x[0]]) : esc(r[x[0]])}</dd>`).join('');
    const links = f.filter(x => x[2] === 'url' && x[0] !== 'photo' && x[0] !== 'logo' && isUrl(r[x[0]])).map(x => `<a class="btn sm ghost" target="_blank" rel="noopener" href="${esc(r[x[0]])}">${esc(x[1].replace(/ URL| link$/i, ''))}</a>`).join(' ');
    const proposed = r.status === 'Proposed' ? '<div class="note" style="margin:10px 0"><b>Proposed partnership.</b> This is not a signed MoU.</div>' : '';
    const bcls = { Active: 'ok', Expired: 'gray', 'Under renewal': 'warn', Proposed: 'warn' }[badge] || '';
    return `<div class="card photo-card">${photo && isUrl(photo) ? img(photo, name) : ''}<div class="body"><span class="badge ${bcls}">${esc(badge || def.title)}</span><h3 style="margin:.5em 0">${esc(name)}</h3>${proposed}<dl class="kv" style="grid-template-columns:130px 1fr;font-size:.9rem">${lines}</dl><div style="display:flex;gap:8px;flex-wrap:wrap">${links}</div></div></div>`;
  }
  function optsFor(key, fk, rows) {
    const fd = COLL[key].fields.find(x => x[0] === fk); if (!fd) return [];
    if (Array.isArray(fd[2])) return fd[2];
    return [...new Set(rows.map(r => r[fk]).filter(Boolean))].sort();
  }
  function collView(main, key, o) {
    const def = COLL[key];
    page(main, S.banner(o.title, o.sub, o.trail || o.title) + `<section class="section"><div class="wrap">${o.intro || ''}<div id="cvTop"></div><div id="cvBody"></div></div></section>`);
    const rows = records.all(key).filter(r => !o.where || o.where(r));
    const st = { q: '' }; (def.filters || []).forEach(k => st[k] = '');
    const draw = () => {
      const L = rows.filter(r => (!st.q || JSON.stringify(r).toLowerCase().includes(st.q.toLowerCase())) && (def.filters || []).every(k => !st[k] || r[k] === st[k]));
      $('#cvBody').innerHTML = L.length ? `<div class="grid g3">${L.map(r => recCard(key, r)).join('')}</div>` : (rows.length ? empty('No matches', 'Change or clear the filters.') : empty(o.emptyTitle || 'Nothing published yet', o.emptyMsg || 'The International Cell has not published any records here yet.', o.emptyCta || helpBtn()));
    };
    if (rows.length) {
      $('#cvTop').innerHTML = `<div class="filters"><div><label for="cq">Search</label><input id="cq" type="search" placeholder="Search this list"></div>${(def.filters || []).map(k => { const fd = def.fields.find(x => x[0] === k); return `<div><label for="cf_${k}">${esc(fd[1])}</label><select id="cf_${k}" data-k="${k}"><option value="">All</option>${optsFor(key, k, rows).map(v => `<option>${esc(v)}</option>`).join('')}</select></div>`; }).join('')}</div>`;
      $('#cq').oninput = e => { st.q = e.target.value; draw(); };
      $$('#cvTop select').forEach(s => s.onchange = () => { st[s.dataset.k] = s.value; draw(); });
    }
    draw(); return rows;
  }
  S.collView = collView;

  S.routes['/inward'] = main => collView(main, 'inward', { title: 'Inward mobility', sub: 'International students, faculty and delegations visiting Sri Eshwar College of Engineering.', emptyTitle: 'No inward mobility records yet', emptyMsg: 'Visits by international students, faculty, researchers and delegations will appear here once the Cell publishes them, with photographs, outcomes and a feedback survey link.', emptyCta: '<a class="btn ghost" href="#/feedback">Inward mobility feedback</a>' });
  S.routes['/outward'] = main => collView(main, 'outward', { title: 'Outward mobility', sub: 'SECE students and faculty at international institutions.', emptyTitle: 'No outward mobility records yet', emptyMsg: 'Exchange, internships, conferences and research visits appear here after verification. Participant names are shown only with consent.', emptyCta: '<a class="btn ghost" href="#/feedback">Outward mobility feedback</a>' });
  S.routes['/partners'] = main => {
    const rows = collView(main, 'mous', {
      title: 'International study partners and MoUs', sub: 'Partner universities, agreement status and the activities under each MoU.', trail: 'Partners and MoUs',
      intro: '<div class="note info">Only signed agreements are marked Active. Proposed partnerships are labelled as proposed and are never counted as MoUs.</div>',
      emptyTitle: 'No partners published yet', emptyMsg: 'Partner universities, logos, MoU dates and scope will appear here once verified by the International Cell.', emptyCta: '<a class="btn ghost" href="#/universities">Browse QS-ranked universities meanwhile</a>'
    });
    if (rows.length) { const m = document.createElement('div'); m.className = 'card'; m.style.cssText = 'background:var(--ink);padding:12px;margin-bottom:20px'; m.innerHTML = '<div id="pMap" style="position:relative"></div>'; $('#cvTop').before(m); S.renderMap($('#pMap'), { only: [...new Set(rows.map(r => r.country))], arcs: 30, onSelect: c => { const s = $('#cf_country'); if (s) { s.value = c; s.dispatchEvent(new Event('change')); } } }); }
  };
  S.routes['/internships'] = main => collView(main, 'internships', { title: 'Summer and winter internships', sub: 'International internships with host, domain, duration, deadline and how to apply.', trail: 'Internships', intro: '<div class="note info">Stipend is shown only where the Cell has verified it. SECE\'s main site also lists international summer internships: <a href="https://sece.ac.in/international-summer-internship-2026/" target="_blank" rel="noopener">view on sece.ac.in</a>.</div>', emptyTitle: 'No internships listed yet', emptyMsg: 'Verified international internships will be listed here with deadlines and application links. Tell us what you are looking for and we will notify you.' });
  S.routes['/lectures'] = main => collView(main, 'lectures', { title: 'International guest lectures', sub: 'Talks, webinars and masterclasses by experts from around the world.', trail: 'Guest lectures', emptyTitle: 'No lectures scheduled yet', emptyMsg: 'Speaker, topic, date, registration and recording links will appear here.' });
  S.routes['/stories'] = main => collView(main, 'stories', { title: 'Global student stories and achievements', sub: 'Exchange students, interns, faculty visits, publications, awards and alumni abroad.', trail: 'Student stories', emptyTitle: 'Stories coming soon', emptyMsg: 'If you have studied, interned or worked abroad, share your story. We publish only with your consent.', emptyCta: '<a class="btn gold" href="#/helpdesk">Share your story</a>' });
  S.routes['/reports'] = main => collView(main, 'reports', { title: 'Reports and documentation', sub: 'Annual, semester and activity reports. Search and download PDFs.', trail: 'Reports', emptyTitle: 'No reports uploaded yet', emptyMsg: 'The Cell adds annual and activity reports here as PDF links.' });
  S.routes['/exchange'] = (main, q, path) => {
    const aud = path.endsWith('faculty') ? 'Faculty' : 'Student';
    const info = aud === 'Student' ? 'Semester exchange and short-term programmes at partner universities. Each listing shows eligibility, deadline, duration, credits and how to apply.' : 'International faculty visits, visiting professorships, research exchange, joint supervision and development programmes. Each listing shows the nomination procedure.';
    collView(main, 'exchanges', { title: aud + ' exchange', sub: info, trail: aud + ' exchange', where: r => r.audience === aud, emptyTitle: 'No ' + aud.toLowerCase() + ' exchange programmes published yet', emptyMsg: 'Programmes will appear here once partner terms are confirmed.', emptyCta: helpBtn(aud === 'Student' ? 'Register interest in exchange' : 'Register interest') });
    const t = $('.banner .crumbs'); t.insertAdjacentHTML('beforeend', ` / <a href="#/exchange/${aud === 'Student' ? 'faculty' : 'student'}">Switch to ${aud === 'Student' ? 'faculty' : 'student'} exchange</a>`);
  };

  /* ======================= SECE TO ABROAD ======================= */
  S.routes['/abroad'] = main => {
    const cats = [['Higher studies abroad', 'MS, M.Eng and Ph.D. at QS-ranked universities.', '#/matcher'], ['Overseas internships', 'Summer, winter, research and virtual internships.', '#/internships'], ['Research opportunities', 'Research visits and joint projects with partner labs.', '#/outward'], ['International conferences', 'Present and attend conferences abroad.', '#/events'], ['Semester abroad', 'Credit-bearing semester exchange.', '#/exchange/student'], ['Summer and winter schools', 'Short intensive programmes.', '#/events'], ['Global certifications', 'Industry and university certifications.', '#/helpdesk'], ['International competitions', 'Hackathons and design contests.', '#/events'], ['Global student projects', 'Joint projects with students abroad.', '#/outward']];
    const top = countries.slice().sort((a, b) => byCountry[b].length - byCountry[a].length).slice(0, 12);
    page(main, S.banner('SECE to abroad', 'The pathway from Coimbatore to universities and organisations around the world.', 'SECE to abroad') + `<section class="section"><div class="wrap">
      <div class="grid split" style="gap:24px;align-items:start"><div class="card" style="background:var(--ink);padding:12px"><div id="abMap" style="position:relative"></div></div>
      <div><h2 id="abT">Select a country</h2><div id="abP"><p>Select a marker to see universities in that country and the opportunities the portal has for it.</p></div></div></div>
      <h2 style="margin-top:36px">Ways to go abroad</h2><div class="grid g3">${cats.map(c => `<a class="card link" href="${c[2]}"><h3>${c[0]}</h3><p>${c[1]}</p></a>`).join('')}</div>
      <h2 style="margin-top:36px">Countries with the most QS-ranked universities</h2><div class="tagline">${top.map(c => `<a class="chip" style="color:var(--blue);border-color:var(--line);background:#fff" href="#/universities?country=${encodeURIComponent(c)}">${esc(c)} (${byCountry[c].length})</a>`).join('')}</div>
    </div></section>`);
    const sel = c => {
      const L = byCountry[c].slice().sort((a, b) => a.rankNum - b.rankNum), opp = ['internships', 'exchanges', 'outward', 'mous'].map(k => [COLL[k].title, records.all(k).filter(r => r.country === c).length]).filter(x => x[1]);
      $('#abT').textContent = c;
      $('#abP').innerHTML = `<p>${L.length} QS-ranked universities. Best ranked:</p>${L.slice(0, 5).map(u => `<div><a href="#" onclick="SGC.uniDrawer(${u.id});return false">${esc(u.rank)}. ${esc(u.name)}</a></div>`).join('')}<p style="margin-top:12px">${opp.length ? 'Published opportunities: ' + opp.map(x => x[1] + ' ' + x[0].toLowerCase()).join(', ') : 'No SECE opportunities for this country have been published yet.'}</p><a class="btn" href="#/universities?country=${encodeURIComponent(c)}">All universities in ${esc(c)}</a>`;
      S.renderMap($('#abMap'), { selected: c, arcs: 0, onSelect: sel });
    };
    S.renderMap($('#abMap'), { onSelect: sel, arcs: 8 });
  };

  /* ======================= EVENTS CALENDAR ======================= */
  S.routes['/events'] = main => {
    let cur = new Date(); cur.setDate(1);
    page(main, S.banner('International events and global calendar', 'Webinars, visits, signing ceremonies, conferences, fairs and deadlines.', 'Events') + `<section class="section"><div class="wrap"><div id="evCal"></div><h2 style="margin-top:32px">Upcoming events</h2><div id="evList"></div></div></section>`);
    const all = () => records.all('events').map(e => ({ t: e.title, d: e.date, k: e.kind, r: e, type: 'event' })).concat(records.all('lectures').map(l => ({ t: l.topic, d: l.date, k: 'Guest lecture', r: { regUrl: l.regUrl, venue: l.org }, type: 'lecture' })), records.all('internships').filter(i => i.deadline).map(i => ({ t: 'Deadline: ' + i.host, d: i.deadline, k: 'Internship deadline', r: { regUrl: i.applyUrl }, type: 'deadline' }))).filter(e => e.d);
    const draw = () => {
      const y = cur.getFullYear(), m = cur.getMonth(), first = new Date(y, m, 1).getDay(), days = new Date(y, m + 1, 0).getDate(), ev = all(), today = new Date().toDateString();
      let cells = ''; for (let i = 0; i < first; i++) cells += '<div class="day dim"></div>';
      for (let d = 1; d <= days; d++) { const ds = `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`, es = ev.filter(e => e.d.slice(0, 10) === ds); cells += `<div class="day${new Date(y, m, d).toDateString() === today ? ' today' : ''}"><b>${d}</b>${es.map(e => `<span class="ev" title="${esc(e.t)}">${esc(e.t)}</span>`).join('')}</div>`; }
      $('#evCal').innerHTML = `<div class="sec-head"><button class="btn ghost sm" id="pm">Previous</button><h2 style="margin:0">${cur.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</h2><button class="btn ghost sm" id="nm">Next</button></div><div class="cal">${['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => `<div class="dow">${d}</div>`).join('')}${cells}</div>`;
      $('#pm').onclick = () => { cur.setMonth(cur.getMonth() - 1); draw(); }; $('#nm').onclick = () => { cur.setMonth(cur.getMonth() + 1); draw(); };
      const up = ev.filter(e => new Date(e.d) >= new Date(new Date().toDateString())).sort((a, b) => a.d.localeCompare(b.d));
      $('#evList').innerHTML = up.length ? `<div class="grid g3">${up.map(e => `<div class="card"><span class="badge gold">${esc(e.k)}</span><h3 style="margin:.5em 0 .2em">${esc(e.t)}</h3><p style="margin:0 0 10px">${fmtDate(e.d)}${e.r.venue ? ', ' + esc(e.r.venue) : ''}</p>${isUrl(e.r.regUrl) ? `<a class="btn sm" target="_blank" rel="noopener" href="${esc(e.r.regUrl)}">Register</a>` : `<a class="btn sm" href="#/helpdesk?topic=Event%20registration&ev=${encodeURIComponent(e.t)}">Register interest</a>`}</div>`).join('')}</div>` : empty('No upcoming events', 'Events published by the International Cell appear on the calendar and in this list.');
    };
    draw();
  };

  /* ======================= ENQUIRY / HELP DESK ======================= */
  const TOPICS = ['International opportunity enquiry', 'Study-abroad guidance', 'Student exchange interest', 'Internship information', 'Scholarship enquiry', 'Event registration', 'Study in India', 'Share my story', 'Connect with the International Cell'];
  function enquiryForm(topic, extra = '') {
    return `<form id="enqForm" class="card"><div class="form-grid">
      <div><label for="en">Full name</label><input id="en" name="name" required autocomplete="name"></div>
      <div><label for="ee">Email</label><input id="ee" name="email" type="email" required autocomplete="email"></div>
      <div><label for="ep">Phone (optional)</label><input id="ep" name="phone" type="tel" autocomplete="tel"></div>
      <div><label for="ed">Programme and year, or country if you are an international applicant</label><input id="ed" name="dept"></div>
      <div class="full"><label for="et">Topic</label><select id="et" name="topic">${TOPICS.map(t => `<option ${t === topic ? 'selected' : ''}>${t}</option>`).join('')}</select></div>
      <div class="full"><label for="em">Your message</label><textarea id="em" name="message" required>${esc(extra)}</textarea></div>
      <div class="full"><label style="display:flex;gap:8px;font-weight:500"><input type="checkbox" required style="width:auto;min-height:0">I agree that the International Cell may contact me about this enquiry.</label></div>
      <div class="full"><button class="btn gold" type="submit">Send enquiry</button></div></div></form>`;
  }
  function bindEnquiry() {
    const f = $('#enqForm'); if (!f) return;
    f.onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(f)); d.status = 'New'; records.add('enquiries', d); f.outerHTML = `<div class="card" style="border-top:4px solid var(--ok)"><h3>Enquiry received</h3><p>Thank you, ${esc(d.name)}. This portal stores enquiries on this device until the administrator exports them. Please also email <a href="mailto:sece@sece.ac.in">sece@sece.ac.in</a> if your question is urgent.</p></div>`; S.refreshBell(); };
  }
  S.routes['/helpdesk'] = (main, q) => {
    page(main, S.banner('International Cell help desk', 'Ask about opportunities, guidance, exchange, internships, scholarships and events.', 'Help desk') + `<section class="section"><div class="wrap grid split" style="gap:28px;align-items:start">
      <div>${enquiryForm(q.topic || TOPICS[0], q.ev ? 'I would like to register for: ' + q.ev : '')}</div>
      <div><div class="card" style="background:linear-gradient(135deg,var(--deep),var(--purple));color:#fff"><h3 style="color:#fff">Ask I-GUIDE</h3><p style="color:#dbe6f7">I-GUIDE answers from approved SECE information and the QS dataset. It will say when it does not know.</p><button class="btn gold" onclick="document.getElementById('chat').classList.add('open')">Open I-GUIDE</button></div>
      <div class="card" style="margin-top:16px"><h3>Contact</h3><p>Sri Eshwar College of Engineering<br>Phone <a href="tel:+914259200300">+91-4259 200 300</a><br>Email <a href="mailto:sece@sece.ac.in">sece@sece.ac.in</a></p></div></div></div></section>`);
    bindEnquiry();
  };

  /* ======================= FEEDBACK ======================= */
  S.routes['/feedback'] = main => {
    const groups = { inward: ['Inward mobility feedback', ['International student', 'Visiting faculty', 'International delegate', 'Visiting researcher']], outward: ['Outward mobility feedback', ['SECE student', 'SECE faculty', 'Research scholar', 'Internship participant']] };
    page(main, S.banner('Feedback surveys', 'Tell us how your international experience went. Your feedback shapes the next programme.', 'Reports and feedback') + `<section class="section"><div class="wrap"><div class="tabs" id="fbTabs"><button data-g="inward" class="on">Inward mobility</button><button data-g="outward">Outward mobility</button></div><div id="fbBody"></div></div></section>`);
    const show = g => {
      const [t, roles] = groups[g], link = S.cfg.get('survey_' + g), rate = ['Programme experience', 'Academic quality', 'Host institution experience', 'Accommodation and facilities', 'Cultural experience', 'Learning outcomes'];
      $('#fbBody').innerHTML = `<h2>${t}</h2>${isUrl(link) ? `<div class="card" style="border-top:4px solid var(--gold);margin-bottom:20px"><h3>Official survey form</h3><p>The International Cell collects responses in a shared form.</p><a class="btn gold" href="${esc(link)}" target="_blank" rel="noopener">Open the survey</a></div>` : `<div class="note"><span class="badge warn">Survey link not set</span> The administrator has not configured a Google Forms or Microsoft Forms link yet. You can use the form below, which saves your response on this device for the Cell.</div>`}
      <form id="fbForm" class="card"><div class="form-grid"><div><label for="fr1">I am a</label><select id="fr1" name="role">${roles.map(r => `<option>${r}</option>`).join('')}</select></div><div><label for="fr2">Programme or institution</label><input id="fr2" name="prog"></div>
      ${rate.map((r, i) => `<div><label for="rt${i}">${r} (1 to 5)</label><select id="rt${i}" name="r${i}"><option value="">Choose</option>${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></div>`).join('')}
      <div><label for="rtO">Overall satisfaction (1 to 5)</label><select id="rtO" name="overall" required><option value="">Choose</option>${[5, 4, 3, 2, 1].map(n => `<option>${n}</option>`).join('')}</select></div>
      <div class="full"><label for="fs1">Suggestions and improvements</label><textarea id="fs1" name="suggest"></textarea></div><div class="full"><button class="btn" type="submit">Submit feedback</button></div></div></form>`;
      $('#fbForm').onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.group = g; records.add('feedback', d); e.target.outerHTML = '<div class="card" style="border-top:4px solid var(--ok)"><h3>Thank you</h3><p>Your feedback was saved.</p></div>'; };
    };
    $$('#fbTabs button').forEach(b => b.onclick = () => { $$('#fbTabs button').forEach(x => x.classList.remove('on')); b.classList.add('on'); show(b.dataset.g); }); show('inward');
  };

  /* ======================= WISHLIST ======================= */
  S.routes['/wishlist'] = main => {
    const L = wish.all().map(n => U.find(u => u.name === n)).filter(Boolean);
    page(main, S.banner('My university shortlist', 'Universities you saved on this device.', 'Shortlist') + `<section class="section"><div class="wrap">${L.length ? `<div style="display:flex;gap:10px;margin-bottom:16px;flex-wrap:wrap"><button class="btn" id="cmpAll">Compare first four</button><button class="btn ghost" id="expW">Download as CSV</button><button class="btn ghost" onclick="window.print()">Print or save as PDF</button></div><div class="table-wrap"><table class="rt"><thead><tr><th>QS rank</th><th>University</th><th>Country</th><th>Alignment</th><th></th></tr></thead><tbody>${L.map(u => `<tr><td class="rank">${esc(u.rank)}</td><td><a href="#" onclick="SGC.uniDrawer(${u.id});return false"><b>${esc(u.name)}</b></a></td><td>${esc(u.country)}</td><td>${alignText(u)}</td><td><button class="btn sm ghost" onclick="SGC.toggleWish(${u.id});SGC.route()">Remove</button></td></tr>`).join('')}</tbody></table></div>` : empty('Your shortlist is empty', 'Use the heart on any university to save it here.', '<a class="btn" href="#/universities">Explore universities</a>')}</div></section>`);
    if (L.length) { $('#cmpAll').onclick = () => { cmp.set = L.slice(0, 4).map(u => u.id); S.renderCompareBar(); S.showCompare(); }; $('#expW').onclick = () => S.download('sece-shortlist.csv', S.toCSV([['QS rank', 'University', 'Country', 'Alignment']].concat(L.map(u => [u.rank, u.name, u.country, alignText(u)])))); }
  };

  /* ======================= QUIZ ======================= */
  S.routes['/quiz'] = main => {
    const pool = U.filter(u => u.rankNum <= 300), pick = (a, n) => a.slice().sort(() => Math.random() - .5).slice(0, n);
    const Qs = []; for (let i = 0; i < 4; i++) { const u = pick(pool, 1)[0], wrong = pick(countries.filter(c => c !== u.country), 3); Qs.push({ q: `Which country is ${u.name} in?`, o: pick([u.country, ...wrong], 4), a: u.country }); }
    for (let i = 0; i < 4; i++) { const g = pick(pool, 4), best = g.reduce((a, b) => a.rankNum < b.rankNum ? a : b); Qs.push({ q: 'Which of these is ranked highest in QS 2027?', o: g.map(x => x.name), a: best.name }); }
    let i = 0, score = 0;
    const badges = [[3, 'Explorer'], [6, 'Navigator'], [8, 'Globetrotter']], best = S.LS.get('quizBest', 0);
    page(main, S.banner('Global Explorer quiz', 'Eight questions built from the QS 2027 workbook. Earn badges as your score grows.', 'Quiz') + `<section class="section"><div class="wrap"><div id="qz" class="card" style="max-width:720px"></div><p style="margin-top:12px">Best score on this device: <b>${best}/8</b></p></div></section>`);
    const draw = () => {
      if (i >= Qs.length) { S.LS.set('quizBest', Math.max(best, score)); const b = badges.filter(x => score >= x[0]).pop(); $('#qz').innerHTML = `<h2>You scored ${score} out of 8</h2>${b ? `<span class="badge gold" style="font-size:1rem">Badge earned: ${b[1]}</span>` : '<p>Try again to earn your first badge. Three correct answers make you an Explorer.</p>'}<p style="margin-top:14px"><button class="btn" onclick="SGC.route()">Play again</button> <a class="btn ghost" href="#/universities">Explore universities</a></p>`; return; }
      const q = Qs[i]; $('#qz').innerHTML = `<small>Question ${i + 1} of 8</small><h2 style="margin-top:6px">${esc(q.q)}</h2><div class="grid">${q.o.map(o => `<button class="btn ghost" style="justify-content:flex-start;text-align:left" data-o="${esc(o)}">${esc(o)}</button>`).join('')}</div><div id="qr" style="margin-top:14px"></div>`;
      $$('#qz [data-o]').forEach(b => b.onclick = () => { const ok = b.dataset.o === q.a; if (ok) score++; $$('#qz [data-o]').forEach(x => { x.disabled = true; if (x.dataset.o === q.a) x.style.background = '#e1f4ea'; }); $('#qr').innerHTML = `<b>${ok ? 'Correct.' : 'Not quite. The answer is ' + esc(q.a) + '.'}</b> <button class="btn sm" id="nx">${i === Qs.length - 1 ? 'See score' : 'Next question'}</button>`; $('#nx').onclick = () => { i++; draw(); }; $('#nx').focus(); });
    };
    draw();
  };

  /* ======================= COMMUNITY ======================= */
  S.routes['/community'] = main => {
    const links = [['Chevening (UK)', 'https://www.chevening.org/'], ['DAAD (Germany)', 'https://www.daad.de/en/'], ['Erasmus+ (EU)', 'https://erasmus-plus.ec.europa.eu/'], ['USIEF (USA-India)', 'https://www.usief.org.in/'], ['Commonwealth Scholarships (UK)', 'https://cscuk.fcdo.gov.uk/']];
    const tour = S.cfg.get('virtualTour');
    page(main, S.banner('Ambassadors, alumni and research partners', 'Join the community around SECE Global Connect.', 'Community') + `<section class="section"><div class="wrap">
      <div class="grid g2">
        <div class="card"><h3>Student international ambassador programme</h3><p>Ambassadors welcome visiting students and share their experience with juniors.</p><form id="ambF"><label for="an">Name</label><input id="an" name="name" required><label for="ae" style="margin-top:8px">Email</label><input id="ae" name="email" type="email" required><label for="ad" style="margin-top:8px">Programme and year</label><input id="ad" name="dept"><button class="btn gold" style="margin-top:12px">Apply as ambassador</button></form></div>
        <div class="card"><h3>Global alumni mentoring network</h3><p>Alumni studying or working abroad can mentor current students.</p><form id="almF"><label for="mn">Name</label><input id="mn" name="name" required><label for="me">Email</label><input id="me" name="email" type="email" required><label for="mc2" style="margin-top:8px">Country and organisation</label><input id="mc2" name="dept"><button class="btn gold" style="margin-top:12px">Offer to mentor</button></form></div>
      </div>
      <h2 style="margin-top:36px">Research collaboration finder</h2><p>Type a research keyword to find partner MoUs, lectures and QS-ranked universities with matching streams.</p><div class="search-big" style="box-shadow:none;border:1.5px solid var(--line)"><input id="rk" placeholder="e.g. VLSI, robotics, data analytics" aria-label="Research keyword"><button id="rkB">Find</button></div><div id="rkR"></div>
      <h2 style="margin-top:36px">Partner university virtual campus tours</h2>${isUrlTour(tour) ? `<a class="btn" href="${esc(tour)}" target="_blank" rel="noopener">Open virtual tours</a>` : empty('Tours not linked yet', 'The administrator can add a link to partner virtual campus tours.')}
      <h2 style="margin-top:36px">Global education and scholarship guide</h2><div class="note">These are external organisations. Check eligibility, deadlines and country coverage on each official site.</div><div class="grid g3">${links.map(l => `<a class="card link" target="_blank" rel="noopener" href="${l[1]}"><h3>${l[0]}</h3><p>Official site</p></a>`).join('')}</div>
      <h2 style="margin-top:36px">International collaboration success wall</h2><a class="btn ghost" href="#/stories">See student stories and achievements</a>
    </div></section>`);
    function isUrlTour(t) { return S.isUrl(t); }
    const reg = (id, topic) => $(id).onsubmit = e => { e.preventDefault(); const d = Object.fromEntries(new FormData(e.target)); d.topic = topic; records.add('ambassadors', d); e.target.outerHTML = '<p><b>Thank you.</b> The Cell will contact you.</p>'; };
    reg('#ambF', 'Ambassador application'); reg('#almF', 'Alumni mentor');
    $('#rkB').onclick = () => {
      const k = $('#rk').value.trim().toLowerCase(); if (!k) return;
      const m = records.all('mous').filter(x => JSON.stringify(x).toLowerCase().includes(k)), un = U.filter(u => u.streams.toLowerCase().includes(k)).sort((a, b) => a.rankNum - b.rankNum).slice(0, 8);
      $('#rkR').innerHTML = `<h3 style="margin-top:16px">Partner MoUs</h3>${m.length ? m.map(x => `<div>${esc(x.partner)}, ${esc(x.country)} (${esc(x.status)})</div>`).join('') : '<p>No MoU records mention this yet.</p>'}<h3 style="margin-top:16px">QS-ranked universities with matching streams</h3>${un.length ? un.map(u => `<div><a href="#" onclick="SGC.uniDrawer(${u.id});return false">${esc(u.rank)}. ${esc(u.name)}</a>, ${esc(u.country)}</div>`).join('') : '<p>No universities list this stream.</p>'}`;
    };
  };

  /* ======================= ANALYTICS ======================= */
  S.routes['/analytics'] = main => {
    const R = k => records.all(k), fb = R('feedback'), avg = fb.length ? (fb.reduce((a, f) => a + (+f.overall || 0), 0) / fb.length).toFixed(1) : null;
    const act = R('mous').filter(m => m.status === 'Active'), ex = R('outward').filter(o => /exchange/i.test(o.kind)), fx = R('exchanges');
    const ind = [
      ['QS-ranked universities listed', num(U.length)], ['Countries represented', countries.length], ['Universities with SECE course mapping', num(U.filter(u => u.mapped).length)],
      ['Active international partners', R('mous').length ? new Set(act.map(m => m.partner)).size : null], ['Active MoUs', R('mous').length ? act.length : null],
      ['Student exchange participants', ex.length ? ex.reduce((a, o) => a + (parseInt(o.participants) || 0), 0) : null], ['Inward international visitors', R('inward').length ? R('inward').reduce((a, o) => a + (parseInt(o.participants) || 0), 0) : null],
      ['Outward international visits', R('outward').length ? R('outward').length : null], ['International internships', R('internships').length || null], ['Guest lectures', R('lectures').length || null], ['International events', R('events').length || null],
      ['Student enquiries', R('enquiries').length || null], ['Average overall satisfaction (out of 5)', avg]];
    const bar = (data, cls = '') => { const mx = Math.max(...data.map(d => d[1])); return data.map(d => `<div class="bar-row"><span>${esc(d[0])}</span><span class="t"><i class="${cls}" style="width:${d[1] / mx * 100}%"></i></span><b>${num(d[1])}</b></div>`).join(''); };
    const reg = regions.map(r => [r, U.filter(u => u.region === r).length]).sort((a, b) => b[1] - a[1]);
    const topC = countries.map(c => [c, byCountry[c].length]).sort((a, b) => b[1] - a[1]).slice(0, 12);
    const cc = cats.map(c => [c, U.filter(u => u.cat === c).length]).filter(x => x[1]);
    page(main, S.banner('Impact dashboard', 'Measured internationalisation indicators. Only verified data is shown.', 'Impact dashboard') + `<section class="section"><div class="wrap">
      <div class="note">Institutional indicators show <b>Pending data</b> until the International Cell publishes verified records. Nothing here is estimated.</div>
      <div class="stats" style="margin:0 0 28px">${ind.map(i => `<div class="stat${i[1] == null ? ' pending' : ''}"><b>${i[1] == null ? 'Pending data' : i[1]}</b><span>${i[0]}</span></div>`).join('')}</div>
      <div class="grid g2"><div class="card"><h3>QS-ranked universities by region</h3>${bar(reg)}</div><div class="card"><h3>Countries with the most listed universities</h3>${bar(topC, 'g')}</div><div class="card"><h3>SECE course-mapping alignment levels</h3>${bar(cc)}</div>
      <div class="card"><h3>Download</h3><p>Export the indicators for reports.</p><button class="btn" id="anCsv">Download CSV</button> <button class="btn ghost" onclick="window.print()">Print or save as PDF</button></div></div>
    </div></section>`);
    $('#anCsv').onclick = () => S.download('sece-global-connect-indicators.csv', S.toCSV([['Indicator', 'Value']].concat(ind.map(i => [i[0], i[1] == null ? 'Pending data' : i[1]]))));
  };
})(SGC);
