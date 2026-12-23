/* Nimbus: a tiny cloud creature that lives on the page.
   It stands on headings, cards and photos, jumps to the next one as you scroll,
   and runs along the top edge of whatever it is standing on. */
(function () {
  const KEY = 'nimbus-off';
  const toggle = document.getElementById('nimbus-toggle');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let pet = null;

  function setToggle(off) { if (toggle) toggle.textContent = off ? 'Show Nimbus' : 'Hide Nimbus'; }
  if (toggle) toggle.addEventListener('click', () => {
    const off = localStorage.getItem(KEY) !== '1';
    localStorage.setItem(KEY, off ? '1' : '0');
    setToggle(off);
    if (off && pet) { pet.destroy(); pet = null; } else if (!off && !pet) pet = start();
  });
  const off = localStorage.getItem(KEY) === '1';
  setToggle(off);
  if (!off) pet = start();

  function start() {
    const el = document.createElement('div');
    el.className = 'pet';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = `
      <svg viewBox="0 0 60 66" class="pet-svg">
        <g class="pet-body">
          <line x1="30" y1="12" x2="30" y2="5" stroke="#7dd3fc" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="30" cy="4" r="3.2" class="pet-light"/>
          <g class="leg leg-l"><line x1="23" y1="46" x2="22" y2="57" stroke="#cfeafe" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="21" cy="58.5" rx="4" ry="2.4" fill="#38bdf8"/></g>
          <g class="leg leg-r"><line x1="37" y1="46" x2="38" y2="57" stroke="#cfeafe" stroke-width="3.4" stroke-linecap="round"/><ellipse cx="39" cy="58.5" rx="4" ry="2.4" fill="#38bdf8"/></g>
          <path d="M14 48 C5 48 4 35 14 33 C13 21 27 17 31 25 C35 16 51 19 50 32 C59 32 59 48 49 48 Z" fill="#f7fbff" stroke="#38bdf8" stroke-width="2"/>
          <g class="pet-eyes">
            <ellipse cx="24.5" cy="37" rx="2.8" ry="3.6" fill="#0b1220"/><circle cx="25.5" cy="35.7" r="1" fill="#fff"/>
            <ellipse cx="37.5" cy="37" rx="2.8" ry="3.6" fill="#0b1220"/><circle cx="38.5" cy="35.7" r="1" fill="#fff"/>
          </g>
          <ellipse cx="19" cy="42.5" rx="3" ry="1.8" fill="#fda4af" opacity=".8"/>
          <ellipse cx="43" cy="42.5" rx="3" ry="1.8" fill="#fda4af" opacity=".8"/>
          <path d="M28 42.5 Q31 45.5 34 42.5" fill="none" stroke="#0b1220" stroke-width="1.6" stroke-linecap="round"/>
        </g>
      </svg>`;
    document.body.appendChild(el);

    const SEL = 'h1, h2, .cert:not([hidden]), .job-body > h3, .subrole, .edu-card, .edu-photo, .dl, .stack-group, .g, .strip div, .diagram, .flip, .filters, .earned, .facts li, .lead';
    let plats = [], cur = null, x = 0, y = 0, face = 1;
    let busy = false, raf = 0, idleT = 0, alive = true;
    const W = () => el.offsetWidth || 44;

    function measure() {
      const sx = scrollX, sy = scrollY, docW = document.documentElement.clientWidth;
      plats = [];
      document.querySelectorAll(SEL).forEach(n => {
        if (n.closest('.nav') || n.offsetParent === null) return;
        const r = n.getBoundingClientRect();
        if (r.width < 90 || r.height < 16) return;
        const pad = Math.min(24, r.width * 0.15);
        const x1 = Math.max(W() / 2 + 4, r.left + sx + pad);
        const x2 = Math.min(docW - W() / 2 - 4, r.right + sx - pad);
        if (x2 - x1 < 30) return;
        plats.push({ n, x1, x2, y: r.top + sy });
      });
      if (cur) {
        const again = plats.find(p => p.n === cur.n);
        if (again) { cur = again; x = Math.min(Math.max(x, cur.x1), cur.x2); y = cur.y; place(); }
      }
    }

    function place() {
      el.style.transform = `translate(${x - W() / 2}px, ${y - el.offsetHeight + 3}px)`;
      el.style.setProperty('--face', face);
    }

    function pick() {
      const top = scrollY, h = innerHeight, aim = top + h * 0.42;
      let best = null, bd = Infinity;
      for (const p of plats) {
        if (p.y < top + h * 0.12 || p.y > top + h * 0.82) continue;
        const d = Math.abs(p.y - aim);
        if (d < bd) { bd = d; best = p; }
      }
      return best;
    }

    function inBand(p) {
      if (!p) return false;
      const r = p.n.getBoundingClientRect();
      return r.top > innerHeight * 0.06 && r.top < innerHeight * 0.9 && p.n.offsetParent !== null;
    }

    function jumpTo(p) {
      cancelAnimationFrame(raf);
      clearTimeout(idleT);
      const tx = p.x1 + Math.random() * (p.x2 - p.x1), ty = p.y;
      const sx = x, sy = y, dist = Math.hypot(tx - sx, ty - sy);
      face = tx >= sx ? 1 : -1;
      cur = p;
      if (reduce || dist > innerHeight * 2.2 || !sx) {
        // too far to jump: blink out and pop in at the new spot
        el.classList.add('poof');
        setTimeout(() => { x = tx; y = ty; place(); el.classList.remove('poof'); el.classList.add('land'); setTimeout(() => el.classList.remove('land'), 220); rest(); }, reduce ? 0 : 160);
        return;
      }
      busy = true;
      el.classList.remove('run'); el.classList.add('air');
      const dur = Math.min(950, 420 + dist * 0.35);
      const lift = Math.min(220, 70 + dist * 0.22) + Math.max(0, sy - ty) * 0.15;
      const t0 = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - t0) / dur);
        const e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        x = sx + (tx - sx) * e;
        y = sy + (ty - sy) * t - lift * 4 * t * (1 - t);
        place();
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          busy = false;
          el.classList.remove('air'); el.classList.add('land');
          setTimeout(() => el.classList.remove('land'), 220);
          rest();
        }
      })(t0);
    }

    function runTo(tx) {
      busy = true;
      face = tx >= x ? 1 : -1;
      el.classList.add('run');
      const sx = x, d = Math.abs(tx - sx), dur = Math.max(300, d / 0.11), t0 = performance.now();
      (function step(now) {
        const t = Math.min(1, (now - t0) / dur);
        x = sx + (tx - sx) * t;
        place();
        if (t < 1) raf = requestAnimationFrame(step);
        else { busy = false; el.classList.remove('run'); rest(); }
      })(t0);
    }

    function rest() {
      clearTimeout(idleT);
      if (reduce) return;
      idleT = setTimeout(() => {
        if (!cur || busy || !alive) return;
        const r = Math.random();
        if (r < .65) runTo(cur.x1 + Math.random() * (cur.x2 - cur.x1));
        else if (r < .85) { el.classList.add('hop'); setTimeout(() => el.classList.remove('hop'), 500); rest(); }
        else rest();
      }, 1400 + Math.random() * 2600);
    }

    let scrollT = 0;
    function onScroll() {
      clearTimeout(scrollT);
      scrollT = setTimeout(follow, 90);
      if (cur && !inBand(cur) && !busy) follow();
    }
    function follow() {
      if (busy && inBand(cur)) return;
      if (inBand(cur)) return;
      measure();
      const p = pick();
      if (p) jumpTo(p);
    }

    el.addEventListener('click', () => {
      if (busy) return;
      el.classList.add('happy');
      setTimeout(() => el.classList.remove('happy'), 700);
    });

    const blink = setInterval(() => {
      el.classList.add('blink');
      setTimeout(() => el.classList.remove('blink'), 150);
    }, 3800);

    addEventListener('scroll', onScroll, { passive: true });
    const ro = new ResizeObserver(() => { measure(); if (!inBand(cur)) follow(); });
    ro.observe(document.body);

    // first appearance: drop in onto something near the top of the screen
    measure();
    const first = pick() || plats[0];
    if (first) { x = first.x1 + (first.x2 - first.x1) * 0.3; y = first.y - 160; place(); jumpTo(first); }

    return {
      destroy() {
        alive = false;
        cancelAnimationFrame(raf); clearTimeout(idleT); clearInterval(blink);
        removeEventListener('scroll', onScroll); ro.disconnect(); el.remove();
      }
    };
  }
})();
