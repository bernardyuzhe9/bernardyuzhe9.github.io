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
  camera.position.set(-0.5, 8.8, 20.8);

  /* lights */
  scene.add(new THREE.AmbientLight(0x8fb4ff, 0.55));
  const sun = new THREE.DirectionalLight(0xffffff, 0.75);
  sun.position.set(5, 10, 6);
  scene.add(sun);
  const glow = new THREE.PointLight(SKY, 1.6, 12);
  glow.position.set(3.6, 5.5, -0.8);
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
    label(name, 'zonelbl', new THREE.Vector3(x - w / 2 + 2.7, y + h + 0.02, z + d / 2 - 0.3));
    return mesh;
  }

  function block(x, z, base, h, title, sub, accent) {
    const geo = new THREE.BoxGeometry(1.35, h, 1.35);
    const mat = new THREE.MeshStandardMaterial({
      color: accent ? 0x0c2236 : NAVY, emissive: accent ? 0x0a3a5c : 0x0a1426,
      emissiveIntensity: accent ? 0.9 : 0.6, roughness: 0.35, metalness: 0.45
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, base + h / 2, z);
    scene.add(m);
    m.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), edgeMat(accent ? SKY : 0x4b74b8, accent ? 1 : 0.85)));
    // glowing cap
    const cap = new THREE.Mesh(new THREE.PlaneGeometry(1.35, 1.35), new THREE.MeshBasicMaterial({ color: accent ? SKY : 0x38bdf8, transparent: true, opacity: accent ? 0.35 : 0.14 }));
    cap.rotation.x = -Math.PI / 2;
    cap.position.y = h / 2 + 0.002;
    m.add(cap);
    const top = new THREE.Vector3(x, base + h, z);
    label(accent ? '<b>' + title + '</b><span>' + sub + '</span>' : '<b>' + title + '</b><i>' + sub + '</i>', accent ? 'accent' : 'step', top.clone().add(new THREE.Vector3(0, 0.38, 0)));
    return top;
  }

  /* region + subnet */
  plate(13.2, 6.2, 0.12, -1.4, 0.3, 0, 0.35, true, 'career.region = "Malaysia"');
  plate(4.4, 3.8, 0.22, 3.7, -0.7, 0.12, 0.55, true, 'cloud subnet · 2026');

  /* the path, rising */
  const stops = [
    block(-6.6, 1.6, 0.12, 0.6, 'APU', '2021'),
    block(-4.5, 1.1, 0.12, 1.2, 'Texchem', '2023'),
    block(-2.4, 0.6, 0.12, 1.8, 'Sunway', '2024'),
    block(-0.3, 0.1, 0.12, 2.4, 'MulahRewards', '2025'),
  ];
  const hwBase = 0.34, hwH = 3.6;
  const hwTop = block(3.7, -0.7, hwBase, hwH, 'Huawei', 'solutions architect · 2026–', true);
  stops.push(hwTop);

  /* beams with travelling pulses */
  const pulses = [];
  for (let i = 0; i < stops.length - 1; i++) {
    const a = stops[i], b = stops[i + 1];
    const mid = a.clone().lerp(b, 0.5); mid.y = Math.max(a.y, b.y) + 0.9;
    const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
    const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.025, 6, false), new THREE.MeshBasicMaterial({ color: SKY, transparent: true, opacity: 0.55 }));
    scene.add(tube);
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 12), new THREE.MeshBasicMaterial({ color: 0x9be3ff }));
    scene.add(dot);
    pulses.push({ curve, dot, offset: i * 0.22 });
  }

  /* certifications orbiting the Huawei tower */
  const ring = new THREE.Group();
  ring.position.set(3.7, hwBase + hwH + 1.9, -0.7);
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
  beam.position.set(3.7, hwBase + hwH + 0.95, -0.7);
  scene.add(beam);
  label('<span>earned at Huawei</span><b>AWS ×2 · HCIA · HCIP</b>', 'orbit', new THREE.Vector3(3.7, hwBase + hwH + 3.25, -0.7));

  /* controls */
  const target = new THREE.Vector3(-0.5, 3.3, 0);
  let controls = null;
  if (THREE.OrbitControls) {
    controls = new THREE.OrbitControls(camera, labels.domElement);
    controls.target.copy(target);
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minPolarAngle = 0.55;
    controls.maxPolarAngle = 1.25;
    controls.minAzimuthAngle = -0.6;
    controls.maxAzimuthAngle = 0.6;
    controls.autoRotate = !reduce;
    controls.autoRotateSpeed = 0.35;
    controls.update();
  } else {
    camera.lookAt(target);
  }
  let dir = 1;

  function size() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    labels.setSize(w, h);
    camera.aspect = w / h;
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
      if (az > 0.32) dir = -1; else if (az < -0.32) dir = 1;
      controls.autoRotateSpeed = 0.35 * dir;
      controls.update();
    }
    render();
    raf = requestAnimationFrame(tick);
  }

  new ResizeObserver(size).observe(host);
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
