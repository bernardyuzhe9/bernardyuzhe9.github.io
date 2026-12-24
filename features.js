/* Futuristic extras: holographic certification cards, live status panel, command palette */
(function () {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. Holographic certification cards ---------- */
  const cards = [...document.querySelectorAll('.cert')];
  function tilt(card, px, py) {
    // px, py in 0..1 across the card
    const rx = (0.5 - py) * 14, ry = (px - 0.5) * 16;
    card.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
    card.style.setProperty('--my', (py * 100).toFixed(1) + '%');
    card.style.transform = `perspective(900px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateZ(0)`;
  }
  function untilt(card) { card.classList.remove('holo-on'); card.style.transform = ''; }

  if (!reduce) {
    cards.forEach(card => {
      card.classList.add('holo');
      if (fine) {
        card.addEventListener('pointerenter', () => card.classList.add('holo-on'));
        card.addEventListener('pointermove', e => {
          const r = card.getBoundingClientRect();
          tilt(card, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
        });
        card.addEventListener('pointerleave', () => untilt(card));
      }
    });

    // phones: tilt the cards with the phone itself
    if (!fine && 'DeviceOrientationEvent' in window) {
      let on = false;
      const onTilt = e => {
        if (e.beta == null) return;
        const px = Math.min(1, Math.max(0, 0.5 + (e.gamma || 0) / 50));
        const py = Math.min(1, Math.max(0, 0.5 + ((e.beta || 0) - 45) / 50));
        cards.forEach(c => {
          const r = c.getBoundingClientRect();
          if (r.bottom < 0 || r.top > innerHeight || c.hidden) return;
          c.classList.add('holo-on');
          tilt(c, px, py);
        });
      };
      const startTilt = () => { if (!on) { on = true; addEventListener('deviceorientation', onTilt); } };
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        // iPhone asks once, the first time a card is tapped
        const ask = () => {
          DeviceOrientationEvent.requestPermission().then(s => { if (s === 'granted') startTilt(); }).catch(() => {});
          cards.forEach(c => c.removeEventListener('click', ask));
        };
        cards.forEach(c => c.addEventListener('click', ask));
      } else startTilt();
    }
  }

  /* ---------- 2. Live status panel ---------- */
  const panel = document.getElementById('status');
  if (panel) {
    const joined = new Date(2026, 5, 1);          // Solutions Architect at Huawei since June 2026
    const INTERN_MONTHS = 8;                     // Texchem Aug–Nov 2023 (4) + MulahRewards Jan–Apr 2025 (4)
    const q = s => panel.querySelector(s);
    const days = (from, to) => Math.max(0, Math.floor((to - from) / 86400000));
    const fmt = n => n.toLocaleString('en-US');
    function tick() {
      const now = new Date();
      q('[data-k="sa"]').textContent = fmt(days(joined, now));
      // full-time at Huawei plus internships (Texchem 4 months, MulahRewards 4 months); part-time roles not counted
      const hwMo = Math.floor(days(joined, now) / 30.44);
      const total = hwMo + INTERN_MONTHS;
      const yrs = Math.floor(total / 12), mo = total % 12;
      q('[data-k="exp"]').innerHTML = (yrs ? yrs + '<small> yr</small> ' : '') + mo + '<small> mo</small>';
      q('[data-k="hw-mo"]').textContent = hwMo + '\u00a0mo';
      const my = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60000); // Malaysia is UTC+8
      const hh = String(my.getHours()).padStart(2, '0'), mm = String(my.getMinutes()).padStart(2, '0'), ss = String(my.getSeconds()).padStart(2, '0');
      q('[data-k="clock"]').textContent = `${hh}:${mm}:${ss}`;
      const h = my.getHours();
      q('[data-k="clock-note"]').textContent = h >= 9 && h < 18 && my.getDay() % 6 !== 0 ? 'Working hours in Malaysia' : 'Outside working hours';
    }
    tick();
    setInterval(tick, 1000);
  }

  /* ---------- 0. Light / dark mode ---------- */
  const root = document.documentElement, tbtn = document.getElementById('theme-btn');
  const meta = document.querySelector('meta[name="theme-color"]');
  function applyTheme(t, save) {
    root.classList.add('theme-anim');
    root.setAttribute('data-theme', t);
    if (save) try { localStorage.setItem('theme', t); } catch (e) {}
    if (tbtn) tbtn.setAttribute('aria-label', t === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    if (meta) meta.setAttribute('content', t === 'light' ? '#f5f7fb' : '#0b1220');
    setTimeout(() => root.classList.remove('theme-anim'), 400);
  }
  const toggleTheme = () => applyTheme(root.getAttribute('data-theme') === 'light' ? 'dark' : 'light', true);
  applyTheme(root.getAttribute('data-theme') || 'dark', false);
  if (tbtn) tbtn.addEventListener('click', toggleTheme);
  // follow the device setting until the visitor picks one
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', e => {
    let saved = null; try { saved = localStorage.getItem('theme'); } catch (_) {}
    if (!saved) applyTheme(e.matches ? 'light' : 'dark', false);
  });

  /* ---------- 3. Command palette ---------- */
  const go = id => () => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); };
  const filterCerts = f => () => {
    go('certifications')();
    const b = document.querySelector(`.filter[data-filter="${f}"]`);
    if (b) b.click();
  };
  const download = () => { const a = document.createElement('a'); a.href = 'Bernard-Ong-Yuzhe-Resume.pdf'; a.download = ''; document.body.appendChild(a); a.click(); a.remove(); };
  const commands = [
    { g: 'Jump to', t: 'Experience', k: 'work jobs huawei texchem mulahrewards apu', run: go('experience') },
    { g: 'Jump to', t: 'Certifications', k: 'certs badges hcip hcia aws', run: go('certifications') },
    { g: 'Jump to', t: 'Education', k: 'sunway apu degree diploma cgpa university', run: go('education') },
    { g: 'Jump to', t: 'Side projects', k: 'projects side thereby build lab', run: go('projects') },
    { g: 'Jump to', t: 'Photos', k: 'life gallery switzerland alps', run: go('life') },
    { g: 'Jump to', t: 'Name card & contact', k: 'contact name card connect', run: go('card') },
    { g: 'Jump to', t: 'Back to top', k: 'home top start', run: () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) },
    { g: 'Certifications', t: 'Show Huawei certifications', k: 'hcip hcia huawei cloud', run: filterCerts('huawei') },
    { g: 'Certifications', t: 'Show AWS certifications', k: 'aws amazon practitioner', run: filterCerts('aws') },
    { g: 'Certifications', t: 'Show all certifications', k: 'all certs', run: filterCerts('all') },
    { g: 'Actions', t: 'Download resume (PDF)', k: 'cv resume pdf download', run: download },
    { g: 'Actions', t: 'Open study notes', k: 'notes study exam revision hcie aws learning', run: () => { location.href = '/study-notes/'; } },
    { g: 'Actions', t: 'Email Bernard', k: 'mail email contact message', run: () => { location.href = 'mailto:bernardyuzhe9@gmail.com'; } },
    { g: 'Actions', t: 'Copy email address', k: 'copy email clipboard', run: () => navigator.clipboard && navigator.clipboard.writeText('bernardyuzhe9@gmail.com').then(() => toast('Email copied')) },
    { g: 'Actions', t: 'Open LinkedIn', k: 'linkedin profile social', run: () => open('https://www.linkedin.com/in/bernard-ong-yuzhe-661a60273/', '_blank', 'noopener') },
    { g: 'Actions', t: 'Save contact to phone', k: 'vcard contact phone save', run: () => { location.href = 'bernard-ong-yuzhe.vcf'; } },
    { g: 'Jump to', t: '3D certification showcase', k: '3d certs badges spin showcase', run: go('cert3d') },
    { g: 'Jump to', t: 'Career architecture diagram', k: 'career path diagram architecture hld', run: () => scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }) },
    { g: 'Actions', t: 'Switch light / dark mode', k: 'theme light dark mode night day', run: () => toggleTheme() },
    { g: 'Actions', t: 'Hide or show Nimbus', k: 'nimbus pet mascot buddy', run: () => { const b = document.getElementById('nimbus-toggle'); if (b) b.click(); } },
  ];

  const pal = document.createElement('div');
  pal.className = 'palette';
  pal.hidden = true;
  pal.innerHTML = `
    <div class="pal-box" role="dialog" aria-modal="true" aria-label="Command palette">
      <div class="pal-search">
        <span class="pal-prompt" aria-hidden="true">›</span>
        <input id="pal-input" type="text" autocomplete="off" spellcheck="false" placeholder="Type a command or search… (resume, certs, email)" aria-controls="pal-list">
        <kbd>Esc</kbd>
      </div>
      <ul class="pal-list" id="pal-list" role="listbox"></ul>
      <p class="pal-foot"><span><kbd>↑</kbd><kbd>↓</kbd> move</span><span><kbd>Enter</kbd> run</span><span><kbd>Ctrl</kbd><kbd>K</kbd> open</span></p>
    </div>`;
  document.body.appendChild(pal);
  const input = pal.querySelector('input'), list = pal.querySelector('.pal-list');
  let shown = [], sel = 0, lastFocus = null;

  function render() {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    shown = commands.filter(c => words.every(w => (c.t + ' ' + c.k + ' ' + c.g).toLowerCase().includes(w)));
    if (words.length) {
      // titles that contain the search words come first, keyword-only matches after
      const score = c => words.every(w => c.t.toLowerCase().includes(w)) ? 0 : 1;
      shown = shown.map((c, i) => [score(c), i, c]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(x => x[2]);
    }
    sel = Math.min(sel, Math.max(0, shown.length - 1));
    let g = '';
    list.innerHTML = shown.length ? shown.map((c, i) => {
      const head = c.g !== g ? `<li class="pal-group" role="presentation">${c.g}</li>` : '';
      g = c.g;
      return head + `<li role="option" id="pal-${i}" class="pal-item${i === sel ? ' sel' : ''}" aria-selected="${i === sel}" data-i="${i}">${c.t}</li>`;
    }).join('') : '<li class="pal-empty">No matches. Try "resume", "aws" or "email".</li>';
    input.setAttribute('aria-activedescendant', shown.length ? 'pal-' + sel : '');
    const cur = list.querySelector('.sel');
    if (cur) cur.scrollIntoView({ block: 'nearest' });
  }
  function openPal() {
    lastFocus = document.activeElement;
    pal.hidden = false;
    document.documentElement.classList.add('pal-open');
    input.value = ''; sel = 0; render();
    requestAnimationFrame(() => input.focus());
  }
  function closePal() {
    pal.hidden = true;
    document.documentElement.classList.remove('pal-open');
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function runSel(i) {
    const c = shown[i == null ? sel : i];
    if (!c) return;
    closePal();
    setTimeout(c.run, 60);
  }
  input.addEventListener('input', () => { sel = 0; render(); });
  input.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { e.preventDefault(); sel = (sel + 1) % Math.max(1, shown.length); render(); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); sel = (sel - 1 + shown.length) % Math.max(1, shown.length); render(); }
    else if (e.key === 'Enter') { e.preventDefault(); runSel(); }
    else if (e.key === 'Escape') { e.preventDefault(); closePal(); }
  });
  list.addEventListener('click', e => { const li = e.target.closest('.pal-item'); if (li) runSel(+li.dataset.i); });
  list.addEventListener('mousemove', e => { const li = e.target.closest('.pal-item'); if (li && +li.dataset.i !== sel) { sel = +li.dataset.i; render(); } });
  pal.addEventListener('click', e => { if (e.target === pal) closePal(); });
  addEventListener('keydown', e => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); pal.hidden ? openPal() : closePal(); }
    else if (e.key === '/' && pal.hidden && !/input|textarea/i.test(document.activeElement.tagName)) { e.preventDefault(); openPal(); }
  });
  document.querySelectorAll('.pal-open-btn').forEach(b => b.addEventListener('click', openPal));
  if (/Mac|iPhone|iPad/.test(navigator.platform)) document.querySelectorAll('.pal-key').forEach(k => k.textContent = '⌘K');

  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'pal-toast'; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t);
    setTimeout(() => t.remove(), 1800);
  }
})();
