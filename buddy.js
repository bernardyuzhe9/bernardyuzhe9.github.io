/* Nimbus: a small cloud companion that follows the visitor down the page */
(function () {
  if (localStorage.getItem('nimbus-hidden') === '1') return;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const lines = {
    top: "Hi! I'm Nimbus, Bernard's cloud buddy. Scroll with me!",
    downloads: "Bernard's one-page resume is right here.",
    certifications: 'Try the Huawei, AWS and MATLAB filters!',
    experience: 'Solutions Architect at Huawei since June 2026.',
    education: "Dean's List at Sunway, CGPA 3.67!",
    skills: 'Cloud, code and data, all in one place.',
    life: 'Bernard off the clock, up in the Alps!',
    card: 'Tap the name card to flip it, then say hi!',
    end: 'That\'s everything! Tap me to fly back up.'
  };

  const el = document.createElement('div');
  el.className = 'nimbus';
  el.innerHTML = `
    <p class="nimbus-say" role="status" aria-live="polite"></p>
    <button class="nimbus-bot" type="button" aria-label="Nimbus, Bernard's cloud buddy. Press to go back to the top.">
      <svg class="nimbus-ring" viewBox="0 0 100 100" aria-hidden="true">
        <circle cx="50" cy="50" r="46" class="ring-bg"/>
        <circle cx="50" cy="50" r="46" class="ring-fg" pathLength="100"/>
      </svg>
      <svg class="nimbus-body" viewBox="12 4 76 76" aria-hidden="true">
        <defs>
          <linearGradient id="nb-g" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfeafe"/>
          </linearGradient>
        </defs>
        <g class="nb-float">
          <line x1="50" y1="22" x2="50" y2="12" stroke="#7dd3fc" stroke-width="3" stroke-linecap="round"/>
          <circle cx="50" cy="10" r="4.5" class="nb-light"/>
          <path d="M24 70 C12 70 10 52 24 50 C22 34 42 28 50 38 C56 26 78 30 76 48 C90 48 90 70 76 70 Z" fill="url(#nb-g)" stroke="#38bdf8" stroke-width="2.5"/>
          <g class="nb-eyes">
            <g class="nb-eye"><ellipse cx="40" cy="55" rx="4.2" ry="5.4" fill="#0b1220"/><circle cx="41.4" cy="53" r="1.5" fill="#fff"/></g>
            <g class="nb-eye"><ellipse cx="60" cy="55" rx="4.2" ry="5.4" fill="#0b1220"/><circle cx="61.4" cy="53" r="1.5" fill="#fff"/></g>
          </g>
          <ellipse cx="32" cy="63" rx="4.5" ry="2.6" fill="#fda4af" opacity=".75"/>
          <ellipse cx="68" cy="63" rx="4.5" ry="2.6" fill="#fda4af" opacity=".75"/>
          <path d="M45 63 Q50 67.5 55 63" fill="none" stroke="#0b1220" stroke-width="2.2" stroke-linecap="round"/>
        </g>
      </svg>
    </button>
    <button class="nimbus-x" type="button" aria-label="Hide Nimbus">×</button>`;
  document.body.appendChild(el);

  const say = el.querySelector('.nimbus-say');
  const bot = el.querySelector('.nimbus-bot');
  const ring = el.querySelector('.ring-fg');
  const eyes = el.querySelector('.nb-eyes');
  let hideT = 0, current = '';

  function speak(key) {
    if (key === current) return;
    current = key;
    say.textContent = lines[key];
    el.classList.add('talking');
    clearTimeout(hideT);
    hideT = setTimeout(() => el.classList.remove('talking'), 3800);
  }

  /* which section is in view */
  const ids = ['downloads', 'certifications', 'experience', 'education', 'skills', 'life', 'card'];
  const secs = ids.map(id => document.getElementById(id)).filter(Boolean);
  function sectionAt() {
    const mid = innerHeight * 0.45;
    let key = 'top';
    for (const s of secs) if (s.getBoundingClientRect().top < mid) key = s.id;
    const doc = document.documentElement;
    if (scrollY + innerHeight >= doc.scrollHeight - 40) key = 'end';
    return key;
  }

  /* follow the scroll */
  let lastY = scrollY, ticking = false, settleT = 0;
  function update() {
    ticking = false;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - innerHeight);
    const p = Math.min(1, Math.max(0, scrollY / max));
    ring.style.strokeDashoffset = String(100 - p * 100);
    el.style.setProperty('--p', p.toFixed(4));
    const dy = scrollY - lastY;
    lastY = scrollY;
    if (Math.abs(dy) > 1) {
      el.classList.toggle('down', dy > 0);
      el.classList.toggle('up', dy < 0);
      el.classList.add('moving');
      clearTimeout(settleT);
      settleT = setTimeout(() => el.classList.remove('moving', 'up', 'down'), 260);
    }
    speak(sectionAt());
  }
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(update); } }, { passive: true });
  addEventListener('resize', update);

  bot.addEventListener('click', () => {
    el.classList.add('hop');
    setTimeout(() => el.classList.remove('hop'), 600);
    if (scrollY > 200) scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
    else { current = ''; speak('top'); }
  });
  el.querySelector('.nimbus-x').addEventListener('click', () => {
    localStorage.setItem('nimbus-hidden', '1');
    el.remove();
  });

  /* blink every few seconds */
  if (!reduce) setInterval(() => {
    eyes.classList.add('blink');
    setTimeout(() => eyes.classList.remove('blink'), 160);
  }, 3600);

  update();
  setTimeout(() => { current = ''; speak(sectionAt()); }, 900);
})();
