/* 3D career path: APU -> Texchem -> Sunway -> MulahRewards -> Huawei (certs orbiting) */
(function () {
  const host = document.getElementById('scene3d');
  const fig = host && host.closest('.diagram');
  if (!host || !window.THREE || !THREE.CSS2DRenderer) return;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  } catch (e) { return; }
  if (!renderer.getContext()) return;

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const SKY = 0x38bdf8, AMBER = 0xf59e0b, NAVY = 0x0f1a30;

  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);
  const labels = new THREE.CSS2DRenderer();
  labels.domElement.className = 'scene-labels';
  host.appendChild(labels.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x0b1220, 20, 38);
  const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
  camera.position.set(-1.1, 15.6, 15.6);

  /* lights */
  scene.add(new THREE.AmbientLight(0x8fb4ff, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(5, 10, 6);
  scene.add(sun);
  const glow = new THREE.PointLight(SKY, 1.6, 12);
  glow.position.set(3.7, 5.5, 0.1);
  scene.add(glow);

  /* floor grid */
  const grid = new THREE.GridHelper(40, 80, SKY, 0x1f2a44);
  grid.material.transparent = true;
  grid.material.opacity = 0.22;
  scene.add(grid);

  const edgeMat = (color, opacity) => new THREE.LineBasicMaterial({ color, transparent: true, opacity });
  const dashMat = (color) => new THREE.LineDashedMaterial({ color, dashSize: 0.25, gapSize: 0.18, transparent: true, opacity: 0.75 });

  function label(html, cls, pos, parent) {
    const el = document.createElement('div');
    el.className = 'lbl3d ' + (cls || '');
    el.innerHTML = html;
    const obj = new THREE.CSS2DObject(el);
    obj.position.copy(pos);
    (parent || scene).add(obj);
    return obj;
  }

  function plate(w, d, h, x, z, y, opacity, dashed, name, tag) {
    const geo = new THREE.BoxGeometry(w, h, d);
    const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0x13203a, transparent: true, opacity, roughness: 0.6, metalness: 0.2 }));
    mesh.position.set(x, y + h / 2, z);
    scene.add(mesh);
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), dashed ? dashMat(0x4b6596) : edgeMat(0x34507f, 0.8));
    if (dashed) edges.computeLineDistances();
    mesh.add(edges);
    label(name, 'zonelbl', new THREE.Vector3(x - 0.6, y + h + 0.02, z + d / 2 - 0.3));
    return mesh;
  }

  const VIOLET = 0xa78bfa;
  function block(x, z, base, h, title, sub, kind, w) {
    const accent = kind === 'hw', edu = kind === 'edu';
    w = w || 1.35;
    const geo = new THREE.BoxGeometry(w, h, 1.35);
    const mat = new THREE.MeshStandardMaterial({
      color: accent ? 0x0c2236 : edu ? 0x1a1433 : NAVY,
      emissive: accent ? 0x0a3a5c : edu ? 0x1c1240 : 0x0a1426,
      emissiveIntensity: accent ? 0.9 : 0.6, roughness: 0.35, metalness: 0.45
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, base + h / 2, z);
    scene.add(m);
    const line = accent ? SKY : edu ? VIOLET : 0x4b74b8;
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat(line, accent ? 1 : 0.9)));
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.35), new THREE.MeshBasicMaterial({ color: edu ? VIOLET : SKY, transparent: true, opacity: accent ? 0.35 : 0.16 }));
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = h / 2 + 0.002;
    m.add(cap);
    const top = new THREE.Vector3(x, base + h, z);
    label(accent ? '<b>' + title + '</b><span>' + sub + '</span>' : '<b>' + title + '</b><i>' + sub + '</i>',
      accent ? 'accent' : 'stop3d k-' + kind, top.clone().add(new THREE.Vector3(0, 0.38, 0)));
    return top;
  }

  function chain(stops, color, dotColor, lane) {
    for (let i = 0; i < stops.length - 1; i++) {
      const a = stops[i], b = stops[i + 1];
      const mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + 0.8;
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      scene.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 6, false), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.6 })));
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: dotColor }));
      scene.add(dot);
      pulses.push({ curve, dot, offset: i * 0.22 + lane * 0.5 });
    }
  }

  /* region + subnet */
  plate(13.6, 9.0, 0.12, -1.6, 0.1, 0, 0.35, true, 'career.region = "Malaysia"');
  plate(4.4, 4.0, 0.22, 3.7, 0.1, 0.12, 0.55, true, 'cloud subnet · 2026');

  /* lane strips on the floor */
  function lane(z, color, text, cls) {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(9.2, 1.9), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.07 }));
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(-3.6, 0.13, z);
    scene.add(strip);
    label(text, 'lanelbl k-' + cls, new THREE.Vector3(0.6, 0.14, z + 0.2));
  }
  lane(-2.6, VIOLET, 'education', 'edu');
  lane(2.6, SKY, 'work', 'work');

  /* the two lanes */
  const hwBase = 0.34, hwH = 3.6;
  const hwTop = block(3.7, 0.1, hwBase, hwH, 'Huawei', 'solutions architect · 2026–', 'hw');
  const pulses = [];
  const edu = [
    block(-5.6, -2.6, 0.12, 0.45, 'APU', 'diploma · 2021–23', 'edu', 1.9),
    block(-1.2, -2.6, 0.12, 0.85, 'Sunway', 'degree · 2024–26', 'edu', 1.9),
  ];
  const work = [
    block(-7.0, 2.6, 0.12, 0.7, 'APU', 'part-time · 2021–24', 'work'),
    block(-4.2, 2.6, 0.12, 1.2, 'Texchem', 'intern · 2023', 'work'),
    block(-1.4, 2.6, 0.12, 1.7, 'MulahRewards', 'intern · 2025', 'work'),
  ];
  chain(edu.concat([hwTop]), VIOLET, 0xd8ccff, 1);
  chain(work.concat([hwTop]), SKY, 0x9be3ff, 0);

  /* certifications orbiting the Huawei tower */
  const ring = new THREE.Group();
  ring.position.set(3.7, hwBase + hwH + 1.9, 0.1);
  scene.add(ring);
  const R = 1.6;
  const orbit = new THREE.Mesh(new THREE.TorusGeometry(R, 0.012, 8, 96), new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.7 }));
  orbit.rotation.x = Math.PI / 2;
  ring.add(orbit);
  const certs = [
    ['img/badges/aws-cloud-practitioner.png', 'AWS Cloud · Jul'],
    ['img/badges/aws-ai-practitioner.png', 'AWS AI · Aug'],
    ['img/badges/huawei-hcia.png', 'HCIA · Oct'],
    ['img/badges/huawei-hcip.png', 'HCIP · Nov'],
  ];
  const loader = new THREE.TextureLoader();
  certs.forEach(([src], i) => {
    const t = loader.load(src, () => render());
    if ('colorSpace' in t) t.colorSpace = THREE.SRGBColorSpace; else t.encoding = THREE.sRGBEncoding;
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthWrite: false }));
    const ang = (i / certs.length) * Math.PI * 2;
    s.position.set(Math.cos(ang) * R, 0, Math.sin(ang) * R);
    s.scale.set(1.2, 1.2, 1.2);
    ring.add(s);
  });
  // beam from tower to ring
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 1.9, 8), new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: 0.6 }));
  beam.position.set(3.7, hwBase + hwH + 0.95, 0.1);
  scene.add(beam);
  label('<span>earned at Huawei</span><b>AWS ×2 · HCIA · HCIP</b>', 'orbit', new THREE.Vector3(3.7, hwBase + hwH + 3.25, 0.1));

  /* controls */
  const target = new THREE.Vector3(-1.1, 2.2, -0.5);
  let controls = null;
  if (THREE.OrbitControls) {
    controls = new THREE.OrbitControls(camera, labels.domElement);
    controls.target.copy(target);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = 0.5;
    controls.maxPolarAngle = 1.15;
    controls.minAzimuthAngle = -0.6;
    controls.maxAzimuthAngle = 0.6;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.35;
    controls.update();
  } else {
    camera.lookAt(target);
  }
  let dir = 1;
  const baseDist = camera.position.distanceTo(target);
  const baseSph = new THREE.Spherical().setFromVector3(camera.position.clone().sub(target));
  let azC = baseSph.theta, mode = '';

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    labels.setSize(w, h);
    camera.aspect = w / h;
    // pull back on narrow screens so the whole scene fits
    // tall screens (phones): turn the view so the path runs diagonally up the screen
    const full = fig.classList.contains('full');
    const portrait = w / h < 0.95;
    const m = (portrait ? 'p' + Math.round(w / h * 20) : w < 520 ? 'n' : 'w') + (full ? 'f' : '');
    if (m !== mode) {
      mode = m;
      const sph = baseSph.clone();
      if (portrait) { sph.theta -= Math.PI / 2; sph.phi -= 0.12; sph.radius = baseDist * Math.max(1.18, 0.7 / (w / h)); }
      else if (w < 520) sph.radius = baseDist * 1.16;
      azC = sph.theta;
      scene.fog.near = sph.radius - 2; scene.fog.far = sph.radius + 18;
      camera.position.copy(target).add(new THREE.Vector3().setFromSpherical(sph));
      if (controls) { controls.minAzimuthAngle = azC - 0.7; controls.maxAzimuthAngle = azC + 0.7; controls.update(); }
    }
    camera.updateProjectionMatrix();
    render();
  }
  function render() {
    renderer.render(scene, camera);
    labels.render(scene, camera);
  }

  let running = false, raf = 0;
  const clock = new THREE.Clock();
  function tick() {
    if (!running) return;
    const t = clock.getElapsedTime();
    pulses.forEach(p => {
      const u = ((t * 0.35 + p.offset) % 1);
      p.dot.position.copy(p.curve.getPoint(u));
    });
    ring.rotation.y = t * 0.35;
    glow.intensity = 1.4 + Math.sin(t * 2) * 0.3;
    if (controls) {
      // sway back and forth inside the allowed range
      const az = controls.getAzimuthalAngle();
      if (az > azC + 0.3) dir = -1; else if (az < azC - 0.3) dir = 1;
      controls.autoRotateSpeed = 0.35 * dir;
      controls.update();
    }
    render();
    raf = requestAnimationFrame(tick);
  }

  new ResizeObserver(size).observe(host);
  const exp = host.querySelector('.scene-expand');
  function setFull(on) {
    fig.classList.toggle('full', on);
    document.documentElement.classList.toggle('scene-open', on);
    if (exp) { exp.textContent = on ? 'Close' : 'Expand'; exp.setAttribute('aria-expanded', on); }
    mode = ''; size();
  }
  if (exp) exp.addEventListener('click', () => setFull(!fig.classList.contains('full')));
  addEventListener('keydown', e => { if (e.key === 'Escape' && fig.classList.contains('full')) setFull(false); });
  fig.classList.add('is-3d');
  size();

  if (reduce) { render(); if (controls) controls.addEventListener('change', render); return; }
  const vis = new IntersectionObserver(es => {
    const on = es[0].isIntersecting && !document.hidden;
    if (on && !running) { running = true; clock.start(); tick(); }
    if (!on && running) { running = false; cancelAnimationFrame(raf); }
  });
  vis.observe(host);
})();
