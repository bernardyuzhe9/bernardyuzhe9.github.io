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
          <path class="mouth-smile" d="M28 42.5 Q31 45.5 34 42.5" fill="none" stroke="#0b1220" stroke-width="1.6" stroke-linecap="round"/>
          <ellipse class="mouth-o" cx="31" cy="44" rx="2" ry="2.4" fill="#0b1220"/>
          <g class="face-zany">
            <circle cx="24" cy="36.5" r="4.6" fill="#fff" stroke="#0b1220" stroke-width="1.4"/><circle class="zany-pupil" cx="25" cy="35.5" r="2" fill="#0b1220"/>
            <path d="M34.5 34.5 L40.5 37.5 L34.5 40" fill="none" stroke="#0b1220" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M25.5 41.8 Q31 47.5 36.5 41.8 Z" fill="#0b1220"/>
            <path d="M31.5 44.6 q2.6 0 2.6 2.8 q0 2.4 -2.4 2.4 q-2.4 0 -2.3 -2.6 Z" fill="#fb7185" stroke="#be123c" stroke-width=".6"/>
          </g>
          <g class="eyes-happy" fill="none" stroke="#0b1220" stroke-width="1.8" stroke-linecap="round">
            <path d="M21.5 38 Q24.5 34 27.5 38"/><path d="M34.5 38 Q37.5 34 40.5 38"/>
          </g>
          <g class="eyes-swirl" fill="none" stroke="#0b1220" stroke-width="1.3" stroke-linecap="round">
            <path d="M24.5 37 m-0.8 0 a0.8 0.8 0 1 1 1.6 0 a1.6 1.6 0 1 1 -3.2 0 a2.4 2.4 0 1 1 4.8 0"/>
            <path d="M37.5 37 m-0.8 0 a0.8 0.8 0 1 1 1.6 0 a1.6 1.6 0 1 1 -3.2 0 a2.4 2.4 0 1 1 4.8 0"/>
          </g>
          <g class="eyes-wide"><circle cx="24.5" cy="37" r="4" fill="#fff" stroke="#0b1220" stroke-width="1.4"/><circle cx="24.5" cy="37" r="1.6" fill="#0b1220"/>
            <circle cx="37.5" cy="37" r="4" fill="#fff" stroke="#0b1220" stroke-width="1.4"/><circle cx="37.5" cy="37" r="1.6" fill="#0b1220"/></g>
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
        if (!cur || busy || !alive || reacting) return;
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

    /* click reactions */
    const ICON = {
      heart: '<svg viewBox="0 0 20 18"><path d="M10 17 C2 11 0 7 2.5 4 C5 1 8.5 2 10 5 C11.5 2 15 1 17.5 4 C20 7 18 11 10 17Z" fill="#fb7185"/></svg>',
      star: '<svg viewBox="0 0 20 20"><path d="M10 1 L12.6 7.2 L19 7.6 L14 11.8 L15.6 18.4 L10 14.8 L4.4 18.4 L6 11.8 L1 7.6 L7.4 7.2Z" fill="#fbbf24"/></svg>',
      drop: '<svg viewBox="0 0 12 18"><path d="M6 1 C6 1 1 8 1 11.5 A5 5 0 0 0 11 11.5 C11 8 6 1 6 1Z" fill="#7dd3fc"/></svg>',
      spark: '<svg viewBox="0 0 20 20"><path d="M10 0 L11.6 8.4 L20 10 L11.6 11.6 L10 20 L8.4 11.6 L0 10 L8.4 8.4Z" fill="#fcd34d"/></svg>',
      note: '<svg viewBox="0 0 16 20"><path d="M6 15 A3.5 3 0 1 1 6 14.9 L6 2 L15 0 L15 12 A3.5 3 0 1 1 15 11.9 L15 4 L8 5.5 L8 15" fill="#a78bfa"/></svg>'
    };
    function fx(kind, n, opts) {
      opts = opts || {};
      for (let i = 0; i < n; i++) {
        const f = document.createElement('span');
        f.className = 'pet-fx fx-' + (opts.motion || 'rise');
        f.innerHTML = ICON[kind];
        f.style.setProperty('--dx', ((Math.random() - .5) * (opts.spread || 50)).toFixed(0) + 'px');
        f.style.setProperty('--dl', (i * (opts.gap || 90)) + 'ms');
        f.style.setProperty('--sz', (opts.size || 12) + (Math.random() * 5 | 0) + 'px');
        el.appendChild(f);
        setTimeout(() => f.remove(), 1600 + i * (opts.gap || 90));
      }
    }
    const reactions = {
      love() { el.classList.add('r-hop', 'f-happy'); fx('heart', 5); return 900; },
      spin() { el.classList.add('r-spin', 'f-happy'); fx('spark', 3, { spread: 60 }); return 800; },
      flip() { el.classList.add('r-flip', 'f-wow'); fx('star', 3, { spread: 70 }); return 900; },
      rain() { el.classList.add('r-shiver'); fx('drop', 7, { motion: 'fall', spread: 34, gap: 70, size: 7 }); return 1200; },
      zap() { el.classList.add('r-zap', 'f-wow'); fx('spark', 6, { motion: 'burst', spread: 80, gap: 25, size: 9 }); return 900; },
      shy() { el.classList.add('r-shy', 'f-happy'); return 1100; },
      dance() { el.classList.add('r-dance', 'f-happy'); fx('note', 4, { spread: 60, gap: 160 }); return 1400; },
      dizzy() { el.classList.add('r-dizzy', 'f-dizzy'); fx('star', 5, { motion: 'orbit', gap: 0, size: 8 }); return 1700; },
      zany() { el.classList.add('r-zany', 'f-zany'); fx('spark', 4, { spread: 70, gap: 120, size: 9 }); return 1500; }
    };
    const order = ['love', 'spin', 'flip', 'rain', 'zap', 'shy', 'dance', 'zany'];
    let last = '', clicks = [], reactT = 0, reacting = false;
    function clearReact() {
      el.className = el.className.split(' ').filter(c => !/^(r-|f-)/.test(c)).join(' ');
      reacting = false;
    }
    el.addEventListener('click', () => {
      if (busy) return;
      const now = Date.now();
      clicks = clicks.filter(t => now - t < 1800); clicks.push(now);
      let name;
      if (clicks.length >= 4) { name = 'dizzy'; clicks = []; }
      else { do { name = order[Math.random() * order.length | 0]; } while (name === last); }
      last = name;
      clearTimeout(reactT); clearTimeout(idleT); clearReact();
      void el.offsetWidth;
      reacting = true;
      const ms = reduce ? 600 : reactions[name]();
      if (reduce) el.classList.add('f-happy');
      reactT = setTimeout(() => { clearReact(); rest(); }, ms);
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
