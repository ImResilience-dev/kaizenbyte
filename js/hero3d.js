/* Eight chrome toggles in three.js. One world unit is one CSS pixel at the wall, so the metal always lines up with its button. */
try {
  const T = THREE,
    { $, still, clamp } = KB,
    { byte } = KB,
    { buttons } = byte;
  const canvas = $('gl'),
    panel = $('panel'),
    root = document.documentElement;
  const R = new T.WebGLRenderer({ canvas, alpha: true, antialias: true });
  R.outputEncoding = T.sRGBEncoding;
  R.toneMapping = T.ACESFilmicToneMapping;
  R.toneMappingExposure = 1.12;
  R.shadowMap.enabled = true;
  R.shadowMap.type = T.PCFSoftShadowMap;
  R.shadowMap.autoUpdate = false;

  /* A small photo studio for the chrome to reflect */
  const studio = new T.Scene();
  const glowing = (hex, k) => {
    const m = new T.MeshBasicMaterial({ side: T.DoubleSide });
    m.color.set(hex).multiplyScalar(k);
    return m;
  };
  const card = (w, h, x, y, z, hex, k) => {
    const m = new T.Mesh(new T.PlaneGeometry(w, h), glowing(hex, k));
    m.position.set(x, y, z);
    m.lookAt(0, 0, 0);
    studio.add(m);
  };
  studio.add(new T.Mesh(new T.SphereGeometry(20, 16, 12), glowing('#101113', 1)));
  card(16, 5, -2, 10, 5, '#fff', 8);
  card(7, 14, -11, 1, 5, '#fff', 5);
  card(4, 14, 11, 0, 3, '#fff', 3.4);
  card(16, 3, 0, -10, 4, '#ff2a30', 1.8);
  card(7, 3, -3, 7, 12, '#fff', 3.4);
  card(12, 4, 0, -4, 14, '#7d8087', 0.4);
  const reflect = () => new T.PMREMGenerator(R).fromScene(studio, 0.015).texture;
  let env = reflect();

  const S = new T.Scene(),
    cam = new T.PerspectiveCamera(24, 1, 10, 9000);
  const sun = new T.DirectionalLight('#fff', 2.2);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 1024);
  sun.shadow.radius = 2.5;
  S.add(sun, sun.target, new T.AmbientLight('#fff', 0.35));
  const wall = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShadowMaterial({ color: '#2a0002', opacity: 0.55 }));
  wall.receiveShadow = true;
  S.add(wall);

  const metals = [];
  const metal = (color, metalness, roughness, k = 1) => {
    const m = new T.MeshStandardMaterial({ color, metalness, roughness, envMap: env, envMapIntensity: k });
    metals.push(m);
    return m;
  };
  const chrome = metal('#f6f6f8', 1, 0.1),
    steel = metal('#b9bcc2', 1, 0.32),
    black = metal('#000', 0, 0.95, 0.05),
    dark = metal('#050505', 0.6, 0.6);

  /* Fixed parts are instanced: one draw call per kind of part instead of one per part */
  const at = (x, y, z, rot = 0) => new T.Matrix4().makeRotationZ(rot).setPosition(x, y, z);
  const facing = (a, b, h, n) => {
    const g = new T.CylinderGeometry(a, b, h, n);
    g.rotateX(Math.PI / 2);
    return g;
  };
  const w = 0.36,
    h = 0.56,
    r = 0.05,
    shape = new T.Shape();
  shape.moveTo(-w + r, -h);
  shape.lineTo(w - r, -h);
  shape.quadraticCurveTo(w, -h, w, -h + r);
  shape.lineTo(w, h - r);
  shape.quadraticCurveTo(w, h, w - r, h);
  shape.lineTo(-w + r, h);
  shape.quadraticCurveTo(-w, h, -w, h - r);
  shape.lineTo(-w, -h + r);
  shape.quadraticCurveTo(-w, -h, -w + r, -h);
  const corners = [
    [-0.29, 0.49],
    [0.29, 0.49],
    [-0.29, -0.49],
    [0.29, -0.49],
  ];
  const parts = [
    [
      new T.ExtrudeGeometry(shape, {
        depth: 0.05,
        bevelEnabled: true,
        bevelSize: 0.014,
        bevelThickness: 0.014,
        bevelSegments: 3,
      }),
      black,
      () => [at(0, 0, 0)],
    ],
    [facing(0.165, 0.165, 0.07, 6), steel, (i) => [at(0, -0.12, 0.1, i * 0.7)]],
    [facing(0.125, 0.135, 0.09, 40), chrome, () => [at(0, -0.12, 0.15)]],
    [new T.SphereGeometry(0.1, 32, 20), dark, () => [at(0, -0.12, 0.15)]],
    [new T.TorusGeometry(0.085, 0.02, 14, 36), steel, () => [at(0, 0.41, 0.068)]],
    [facing(0.032, 0.036, 0.02, 20), steel, () => corners.map(([x, y]) => at(x, y, 0.072))],
    [new T.BoxGeometry(0.05, 0.009, 0.008), dark, (i) => corners.map(([x, y]) => at(x, y, 0.084, x * 9 + y * 5 + i))],
  ].map(([geo, mat, place]) => {
    const spots = buttons.map((_, i) => place(i)),
      mesh = new T.InstancedMesh(geo, mat, spots.flat().length);
    mesh.castShadow = mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    S.add(mesh);
    return { mesh, spots };
  });

  const bat = new T.LatheGeometry(
    [
      [0, 0],
      [0.042, 0],
      [0.044, 0.1],
      [0.052, 0.3],
      [0.07, 0.5],
      [0.079, 0.58],
      [0.076, 0.63],
      [0.058, 0.67],
      [0.03, 0.69],
      [0, 0.694],
    ].map((p) => new T.Vector2(...p)),
    36,
  );
  bat.rotateX(Math.PI / 2);
  const lens = new T.SphereGeometry(0.078, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  lens.rotateX(Math.PI / 2);
  const dot = document.createElement('canvas');
  dot.width = dot.height = 128;
  const g = dot.getContext('2d'),
    fade = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  fade.addColorStop(0, 'rgba(255,255,255,.95)');
  fade.addColorStop(0.25, 'rgba(255,235,225,.4)');
  fade.addColorStop(1, 'rgba(255,200,190,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 128, 128);
  const glow = new T.CanvasTexture(dot),
    UP = -0.6,
    DOWN = 0.5;
  const units = buttons.map((_, i) => {
    const group = new T.Group(),
      lever = new T.Mesh(bat, chrome),
      lampMat = metal('#1c0304', 0, 0.25, 0.3),
      lamp = new T.Mesh(lens, lampMat);
    lampMat.emissive.set('#fff');
    lever.position.set(0, -0.12, 0.13);
    lever.castShadow = lever.receiveShadow = true;
    lamp.position.set(0, 0.41, 0.066);
    const halo = new T.Sprite(new T.SpriteMaterial({ map: glow, transparent: true, depthWrite: false }));
    halo.scale.set(0.62, 0.62, 1);
    halo.position.set(0, 0.41, 0.17);
    group.add(lever, lamp, halo);
    S.add(group);
    const on = byte.value & (128 >> i);
    return { group, lever, lampMat, halo, angle: on ? UP : DOWN, speed: 0, light: on ? 1 : 0 };
  });

  let W,
    H,
    D,
    mx = 0,
    my = 0,
    cx = 0,
    cy = 0,
    raf = 0,
    last = 0,
    seen = true,
    lost = false;
  const draw = (t) => {
    raf = 0;
    if (lost) return;
    const dt = Math.min(0.033, (t - last) / 1000 || 0.016);
    last = t;
    let moving = false;
    units.forEach((u, i) => {
      const on = byte.value & (128 >> i) ? 1 : 0,
        goal = on ? UP : DOWN;
      if (still) {
        u.angle = goal;
        u.speed = 0;
        u.light = on;
      }
      for (let k = 0; k < 2; k++) {
        u.speed += (((goal - u.angle) * 620 - u.speed * 25) * dt) / 2;
        u.angle += (u.speed * dt) / 2;
      }
      u.light += (on - u.light) * (1 - Math.exp(-dt * 16));
      if (Math.abs(goal - u.angle) + Math.abs(u.speed) * 0.05 > 0.002 || Math.abs(on - u.light) > 0.01) moving = true;
      u.lever.rotation.x = u.angle;
      u.lampMat.emissiveIntensity = u.light * 0.9;
      u.halo.material.opacity = u.light;
    });
    if (moving) R.shadowMap.needsUpdate = true;
    cx += (mx - cx) * 0.09;
    cy += (my - cy) * 0.09;
    const drifting = Math.abs(mx - cx) + Math.abs(my - cy) > 0.002;
    /* Look through the panel like a window: the camera moves, the wall stays put */
    const dx = cx * 340,
      dy = cy * 270;
    cam.position.set(dx, dy, D);
    cam.updateProjectionMatrix();
    const e = cam.projectionMatrix.elements;
    e[8] = (-e[0] * dx) / D;
    e[9] = (-e[5] * dy) / D;
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
    R.render(S, cam);
    if ((moving || drifting) && seen) wake();
  };
  const wake = () => {
    if (!raf) raf = requestAnimationFrame(draw);
  };
  const size = () => {
    if (lost) return;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    if (!W || !H) return;
    R.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
    R.setSize(W, H, false);
    /* Stand well back, whatever the panel's shape, so the end levers do not splay outward */
    D = Math.max(1500, W * 1.6);
    cam.fov = (2 * Math.atan(H / 2 / D) * 180) / Math.PI;
    cam.aspect = W / H;
    cam.near = D * 0.5;
    cam.far = D * 1.5;
    const box = canvas.getBoundingClientRect();
    let mid = 0,
      k = 1;
    const place = units.map((u, i) => {
      const b = buttons[i].firstElementChild.getBoundingClientRect();
      k = Math.min(b.width / 0.8, b.height / 1.2);
      const x = b.left - box.left + b.width / 2 - W / 2,
        y = H / 2 - (b.top - box.top + b.height / 2);
      u.group.scale.setScalar(k);
      u.group.position.set(x, y, 0);
      mid += y / 8;
      return new T.Matrix4().makeScale(k, k, k).setPosition(x, y, 0);
    });
    parts.forEach(({ mesh, spots }) => {
      let n = 0;
      spots.forEach((list, i) => list.forEach((m) => mesh.setMatrixAt(n++, place[i].clone().multiply(m))));
      mesh.instanceMatrix.needsUpdate = true;
    });
    wall.scale.set(W * 1.2, H * 1.2, 1);
    sun.target.position.set(0, mid, 0);
    sun.position.set(-k * 2.4, mid + k * 3.4, k * 7.4);
    const c = sun.shadow.camera,
      half = W * 0.56;
    c.left = -half;
    c.right = half;
    c.top = H * 0.62;
    c.bottom = -H * 0.62;
    c.near = k;
    c.far = k * 22 + W;
    c.updateProjectionMatrix();
    sun.shadow.bias = -0.0008;
    R.shadowMap.needsUpdate = true;
    /* Resizing clears the canvas, so draw now. Waiting a frame would blink the switches. */
    if (raf) cancelAnimationFrame(raf);
    draw(performance.now());
  };

  byte.redraw = wake;
  if (!still) {
    const hero = $('top');
    hero.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const b = hero.getBoundingClientRect();
      mx = ((e.clientX - b.left) / b.width) * 2 - 1;
      my = 1 - ((e.clientY - b.top) / b.height) * 2;
      wake();
    });
    if (matchMedia('(hover:none)').matches)
      addEventListener(
        'scroll',
        () => {
          if (seen) {
            my = clamp(-scrollY / 500, -1.2, 0);
            wake();
          }
        },
        { passive: true },
      );
  }
  /* Phones may take the graphics memory back while the app is in the background */
  canvas.addEventListener('webglcontextlost', (e) => {
    e.preventDefault();
    lost = true;
    root.classList.add('flat');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    env = reflect();
    metals.forEach((m) => {
      m.envMap = env;
      m.needsUpdate = true;
    });
    /* Measure with the 3D layout back in place, or the switches return a size too small */
    root.classList.remove('flat');
    size();
  });
  new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (seen) wake();
  }).observe(panel);
  size();
  root.classList.remove('flat');
  new ResizeObserver(size).observe(panel);
} catch (e) {
  document.documentElement.classList.add('flat');
}
