/* =====================================================================
   SIDE PROJECTS
   To add a project, copy one block below and fill it in. Newest first.

   status: 'building' (In development) | 'live' (Live) | 'paused' | 'archived'
   tags:   short labels, e.g. ['Cloud', 'Python'] – used for the filter buttons
   cover:  optional image path, e.g. 'img/projects/thereby.png'
   links:  optional, e.g. { live: 'https://…', code: 'https://github.com/…' }
   ===================================================================== */
window.PROJECTS = [
  {
    name: 'Stopgap',
    status: 'live',
    year: '2026',
    summary: 'Twelve quick games for the train or bus, from a one-minute tap game to sudoku, styled as a 1930s night train. Works offline, with no sign-up or tracking.',
    tags: ['Game', 'JavaScript', 'Offline', 'Web app'],
    cover: 'img/projects-stopgap.jpg',
    links: { live: 'https://bernardyuzhe9.github.io/minigames/', code: 'https://github.com/bernardyuzhe9/minigames' }
  },
  {
    name: 'ThereBy',
    status: 'live',
    year: '2026',
    summary: 'Know when you\'ll be there. Arrival time, every step and the fare for train trips across Malaysia, plus live line status, with no accounts or trackers.',
    tags: ['Web app', 'JavaScript', 'Open data', 'Transport'],
    cover: 'img/projects-thereby.jpg',
    links: { live: 'https://bernardyuzhe9.github.io/ThereBy/', code: 'https://github.com/bernardyuzhe9/ThereBy' }
  }
];

(function () {
  const list = document.getElementById('proj-list');
  if (!list) return;
  const filterBox = document.getElementById('proj-filters');
  const STATUS = { building: 'In development', live: 'Live', paused: 'Paused', archived: 'Archived' };
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const safeUrl = u => /^(https?:)?\/\//.test(u) || /^[\w./-]+$/.test(u) ? u : '';

  function card(p) {
    const tags = (p.tags || []).map(t => `<span>${esc(t)}</span>`).join('');
    const links = p.links || {};
    const btns = [
      links.live && safeUrl(links.live) ? `<a href="${esc(links.live)}" target="_blank" rel="noopener">Visit ↗</a>` : '',
      links.code && safeUrl(links.code) ? `<a href="${esc(links.code)}" target="_blank" rel="noopener">Code ↗</a>` : ''
    ].join('');
    const cover = p.cover && safeUrl(p.cover)
      ? `<img src="${esc(p.cover)}" alt="${esc(p.name)} preview" loading="lazy">`
      : `<span class="proj-mono" aria-hidden="true">${esc(p.name.slice(0, 1))}</span>`;
    return `<article class="proj" data-tags="${esc((p.tags || []).join('|').toLowerCase())}">
      <div class="proj-cover">${cover}<span class="proj-status s-${esc(p.status || 'building')}">${esc(STATUS[p.status] || STATUS.building)}</span></div>
      <div class="proj-body">
        <div class="proj-head"><h3>${esc(p.name)}</h3>${p.year ? `<span class="mono dim">${esc(p.year)}</span>` : ''}</div>
        <p>${esc(p.summary || '')}</p>
        ${tags ? `<div class="tags">${tags}</div>` : ''}
        ${btns ? `<div class="proj-links">${btns}</div>` : ''}
      </div>
    </article>`;
  }

  const projects = window.PROJECTS || [];
  list.innerHTML = projects.map(card).join('') +
    `<article class="proj proj-next" aria-hidden="true"><div class="proj-cover"><span class="proj-mono">+</span></div><div class="proj-body"><h3>Next project</h3><p>More side projects are on the way.</p></div></article>`;

  // filter buttons appear once there are enough projects to need them
  const allTags = [...new Set(projects.flatMap(p => p.tags || []))];
  if (filterBox && projects.length >= 4 && allTags.length) {
    filterBox.hidden = false;
    filterBox.innerHTML = ['All', ...allTags].map((t, i) =>
      `<button type="button" class="pfilter${i ? "" : " active"}" data-tag="${i ? esc(t.toLowerCase()) : ''}" aria-pressed="${!i}">${esc(t)}</button>`).join('');
    filterBox.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      filterBox.querySelectorAll('button').forEach(x => { const on = x === b; x.classList.toggle('active', on); x.setAttribute('aria-pressed', on); });
      const tag = b.dataset.tag;
      list.querySelectorAll('.proj:not(.proj-next)').forEach(c => {
        const show = !tag || c.dataset.tags.split('|').includes(tag);
        c.hidden = !show; c.style.display = show ? '' : 'none';
      });
    });
  }
})();
