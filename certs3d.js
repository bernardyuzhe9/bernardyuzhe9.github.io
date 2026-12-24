/* 3D certification showcase: five badges orbit a glowing core.
   Drag to spin, tap a badge to bring it forward and filter the cards below. */
(function () {
  const host = document.getElementById('cert3d');
  if (!host || !window.THREE) return;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
  if (!renderer.getContext()) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const certs = [
    { name: 'HCIP · Cloud Service Solutions Architect', meta: 'Huawei · Professional · Nov 2026', img: 'img/badges/huawei-hcip-official.png', issuer: 'huawei', color: 0xe11d48, shape: 'coin' },
    { name: 'HCIA · Cloud Service', meta: 'Huawei · Associate · Oct 2026', img: 'img/badges/huawei-hcia-official.png', issuer: 'huawei', color: 0xe11d48, shape: 'coin' },
    { name: 'AWS Certified AI Business Strategist', meta: 'AWS · Foundational · Dec 2026', img: 'img/badges/aws-ai-business-strategist.png', issuer: 'aws', color: 0xf59e0b, shape: 'hex' },
    { name: 'AWS Certified AI Practitioner', meta: 'AWS · Practitioner · Aug 2026', img: 'img/badges/aws-ai-practitioner.png', issuer: 'aws', color: 0xf59e0b, shape: 'hex' },
    { name: 'AWS Certified Cloud Practitioner', meta: 'AWS · Practitioner · Jul 2026', img: 'img/badges/aws-cloud-practitioner.png', issuer: 'aws', color: 0xf59e0b, shape: 'hex' },
    { name: 'MATLAB Onramp', meta: 'MathWorks · during studies at Sunway · Jun 2025', img: 'img/badges/matlab.png', issuer: 'matlab', color: 0x38bdf8, shape: 'coin' },
  ];

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputEncoding = THREE.sRGBEncoding;
  host.prepend(renderer.domElement);
  const caption = host.querySelector('.c3-caption');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
  camera.position.set(0, 1.5, 10.5);
  camera.lookAt(0, -0.55, 0);

  scene.add(new THREE.AmbientLight(0xbfd4ff, 0.75));
  const key = new THREE.DirectionalLight(0xffffff, 0.9); key.position.set(3, 5, 8); scene.add(key);
  const rim1 = new THREE.PointLight(0x38bdf8, 1.4, 14); rim1.position.set(-5, 2, -2); scene.add(rim1);
  const rim2 = new THREE.PointLight(0xf59e0b, 1.0, 14); rim2.position.set(5, -1, -2); scene.add(rim2);

  /* glowing core */
  const core = new THREE.Group(); scene.add(core);
  const ico = new THREE.Mesh(new THREE.IcosahedronGeometry(0.85, 1), new THREE.MeshBasicMaterial({ color: 0x38bdf8, wireframe: true, transparent: true, opacity: 0.55 }));
  core.add(ico);
  core.add(new THREE.Mesh(new THREE.SphereGeometry(0.42, 24, 24), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.85 })));
  const ringA = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.015, 8, 96), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.6 }));
  const ringB = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.5 }));
  ringA.rotation.x = 1.2; ringB.rotation.x = 1.9; ringB.rotation.y = 0.6;
  core.add(ringA, ringB);
  // floor halo + orbit track
  const halo = new THREE.Mesh(new THREE.RingGeometry(3.35, 3.8, 96), new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.12, side: THREE.DoubleSide }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -1.35; scene.add(halo);
  const track = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.01, 6, 128), new THREE.MeshBasicMaterial({ color: 0x7dd3fc, transparent: true, opacity: 0.35 }));
  track.rotation.x = Math.PI / 2; scene.add(track);

  /* the badges */
  const R = 3.6;
  const ring = new THREE.Group(); scene.add(ring);
  const loader = new THREE.TextureLoader();
  const coins = certs.map((c, i) => {
    const g = new THREE.Group();
    const a = (i / certs.length) * Math.PI * 2;
    g.position.set(Math.sin(a) * R, 0, Math.cos(a) * R);
    g.rotation.y = a;
    const seg = c.shape === 'hex' ? 6 : 64;
    const body = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, 0.16, seg, 1, false, c.shape === 'hex' ? 0 : 0),
      new THREE.MeshStandardMaterial({ color: c.color, metalness: 0.75, roughness: 0.28, emissive: c.color, emissiveIntensity: 0.18 })
    );
    body.rotation.x = Math.PI / 2;
    g.add(body);
    const tex = loader.load(c.img, () => render());
    tex.encoding = THREE.sRGBEncoding;
    tex.anisotropy = 4;
    const faceMat = new THREE.MeshStandardMaterial({ map: tex, transparent: true, metalness: 0.1, roughness: 0.45 });
    const size = c.shape === 'hex' ? 2.12 : 1.94;
    const front = new THREE.Mesh(new THREE.PlaneGeometry(size, size), faceMat);
    front.position.z = 0.085;
    const back = new THREE.Mesh(new THREE.PlaneGeometry(size, size), faceMat);
    back.position.z = -0.085; back.rotation.y = Math.PI;
    g.add(front, back);
    g.userData = { i, a, base: g.position.clone() };
    ring.add(g);
    return g;
  });

  /* motion state */
  let rot = 0, vel = 0, target = null, autoAt = 0, front = -1;
  const AUTO = reduce ? 0 : 0.0035;
  const wrap = x => Math.atan2(Math.sin(x), Math.cos(x));
  function focus(i, pause) {
    target = -coins[i].userData.a;
    autoAt = performance.now() + (pause || 7000);
    vel = 0;
  }

  /* drag to spin, tap to pick */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2();
  let down = null, moved = 0, lastX = 0;
  const cv = renderer.domElement;
  cv.addEventListener('pointerdown', e => { down = e.clientX; lastX = e.clientX; moved = 0; target = null; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointermove', e => {
    if (down == null) return;
    const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx);
    rot += dx * 0.008; vel = dx * 0.008;
    autoAt = performance.now() + 4000;
    if (!running) render();
  });
  cv.addEventListener('pointerup', e => {
    if (down == null) return;
    down = null;
    if (moved > 6) return;
    const r = cv.getBoundingClientRect();
    ptr.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ptr, camera);
    const hit = ray.intersectObjects(ring.children, true)[0];
    if (!hit) return;
    let o = hit.object; while (o.parent !== ring) o = o.parent;
    pick(o.userData.i);
  });
  cv.addEventListener('pointercancel', () => { down = null; });

  let syncing = false;
  function pick(i) {
    focus(i);
    const b = document.querySelector(`.filter[data-filter="${certs[i].issuer}"]`);
    if (b) { syncing = true; b.click(); syncing = false; }
  }
  // the filter buttons steer the carousel too
  document.querySelectorAll('.filter').forEach(b => b.addEventListener('click', () => {
    if (syncing) return;
    const f = b.dataset.filter;
    if (f === 'all') { target = null; autoAt = 0; return; }
    const i = certs.findIndex(c => c.issuer === f);
    if (i >= 0) focus(i);
  }));
  // keyboard: arrows step through the badges
  host.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    const n = (Math.max(front, 0) + (e.key === 'ArrowRight' ? 1 : certs.length - 1)) % certs.length;
    pick(n);
  });

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // narrow screens: step back so the whole ring fits
    const fitZ = w < 560 ? Math.max(13.5, 14 / camera.aspect) : Math.max(10.5, 8.6 / Math.min(1, camera.aspect));
    camera.position.set(0, 1.5 * fitZ / 10.5, fitZ);
    camera.lookAt(0, -0.55, 0);
    camera.updateProjectionMatrix();
    render();
  }

  function render() { renderer.render(scene, camera); }

  let running = false, raf = 0;
  const clock = new THREE.Clock();
  function tick() {
    if (!running) return;
    const t = clock.getElapsedTime(), now = performance.now();
    if (down == null) {
      if (target != null) {
        const d = wrap(target - rot);
        rot += d * 0.08;
        if (Math.abs(d) < 0.002) rot = target;
      } else {
        vel *= 0.94;
        rot += vel + (now > autoAt ? AUTO : 0);
      }
      if (target != null && now > autoAt) target = null;
    }
    ring.rotation.y = rot;
    // which badge is in front
    let best = 0, bd = 9;
    coins.forEach((g, i) => {
      const d = Math.abs(wrap(g.userData.a + rot));
      if (d < bd) { bd = d; best = i; }
      const near = Math.max(0, 1 - d / 1.2);
      const s = 1 + near * 0.18;
      g.scale.set(s, s, s);
      g.position.y = reduce ? 0 : Math.sin(t * 1.2 + i * 1.3) * 0.12;
      g.children[0].material.emissiveIntensity = 0.15 + near * 0.35;
      // keep each badge facing the viewer a little as it passes the front
      g.rotation.y = g.userData.a + (reduce ? 0 : Math.sin(t * 0.9 + i) * 0.12);
    });
    if (best !== front) {
      front = best;
      if (caption) {
        caption.querySelector('b').textContent = certs[best].name;
        caption.querySelector('span').textContent = certs[best].meta;
        caption.dataset.issuer = certs[best].issuer;
      }
    }
    core.rotation.y = t * 0.4; ico.rotation.x = t * 0.3;
    ringA.rotation.z = t * 0.6; ringB.rotation.z = -t * 0.45;
    render();
    raf = requestAnimationFrame(tick);
  }

  new ResizeObserver(size).observe(host);
  host.classList.add('on');
  size();
  const vis = new IntersectionObserver(es => {
    const on = es[0].isIntersecting;
    if (on && !running) { running = true; clock.start(); tick(); }
    if (!on && running) { running = false; cancelAnimationFrame(raf); }
  });
  vis.observe(host);
})();
