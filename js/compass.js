/* COMPASS: a four way intersection with a crosswalk and an emergency mode */
{
  const { $, still, clamp, say, onSize } = KB,
    canvas = $('tc'),
    g = canvas.getContext('2d');
  const time = { ns: 5, nsy: 1.6, ew: 5, ewy: 1.6, walk: 8, amb: 4.5 },
    HALF = 40,
    STOP = 96,
    CAR = 38,
    SPEED = 135;
  let phase = 'ew',
    left = 5,
    prev = 'ew',
    wantWalk = false,
    wantAmb = false,
    ax = -60,
    pull = 0,
    play = !still,
    seen = false,
    last = 0,
    W = 0,
    H = 340;
  const cars = ['e', 'w', 's', 'n'].flatMap((dir, i) =>
    [0, 1, 2].map((k) => ({ dir, p: -60 - k * 150 - i * 40, color: ['#e81f27', '#fff', '#000'][(k + i) % 3] })),
  );
  const across = (d) => d === 'e' || d === 'w',
    road = (d) => (across(d) ? W : H),
    green = (d) => phase === (across(d) ? 'ew' : 'ns');
  const enter = (n) => {
    if (n === 'amb') {
      wantAmb = false;
      ax = -60;
    }
    if (n === 'walk') wantWalk = false;
    if (n === 'ns' || n === 'ew') prev = n;
    phase = n;
    left = time[n];
    if (n === 'walk') say($('tsr'), 'Walk. All cars are stopped for 8 seconds.');
    if (n === 'amb') say($('tsr'), 'Emergency. All cars pull over and hold.');
  };
  const step = (dt) => {
    left -= dt;
    if (left <= 0) {
      const special = phase === 'walk' || phase === 'amb';
      if (phase === 'ns' || phase === 'ew') enter(phase + 'y');
      else if (wantAmb) enter('amb');
      else if (wantWalk) enter('walk');
      else {
        enter(prev === 'ns' ? 'ew' : 'ns');
        if (special) {
          say($('tsr'), 'Done. Traffic is moving again.');
          if (still) {
            play = false;
            label();
          }
        }
      }
    }
    if (phase === 'amb') ax += ((W + 130) / time.amb) * dt;
    pull = clamp(pull + (phase === 'amb' || (wantAmb && phase === 'ewy') ? 26 : -14) * dt, 0, 7);
    for (const d of 'ewsn') {
      const len = road(d),
        stop = len / 2 - STOP,
        lane = cars.filter((c) => c.dir === d).sort((a, b) => b.p - a.p);
      lane.forEach((c, i) => {
        let limit = Infinity;
        if (!green(d) && c.p <= stop) limit = stop;
        if (i) limit = Math.min(limit, lane[i - 1].p - CAR - 14);
        c.p += clamp(limit - c.p, 0, SPEED * dt);
      });
      if (lane[0].p > len + 60) lane[0].p = Math.min(-60, lane[2].p - 70 - Math.random() * 90);
    }
  };
  const box = (x, y, w, h, c) => {
      g.fillStyle = c;
      g.fillRect(x, y, w, h);
    },
    disc = (x, y, r, c) => {
      g.fillStyle = c;
      g.beginPath();
      g.arc(x, y, r, 0, 7);
      g.fill();
    };
  const car = (dir, p, w, color, amb) => {
    const X = W / 2,
      Y = H / 2,
      glass = color === '#000' ? '#9aa4aa' : '#222';
    g.save();
    if (dir === 'e') g.translate(p, amb ? Y + 3 : Y + 20 + pull);
    if (dir === 'w') {
      g.translate(W - p, Y - 20 - pull);
      g.rotate(Math.PI);
    }
    if (dir === 's') {
      g.translate(X - 20, p);
      g.rotate(Math.PI / 2);
    }
    if (dir === 'n') {
      g.translate(X + 20, H - p);
      g.rotate(-Math.PI / 2);
    }
    box(-w / 2 + 2, -8, w, 20, '#0006');
    box(-w / 2, -10, w, 20, color);
    box(w / 2 - 15, -8, 7, 16, glass);
    if (amb) {
      box(-8, -10, 6, 20, '#e81f27');
      box(-15, -3, 20, 6, '#e81f27');
      const f = Math.floor(ax / 22) % 2;
      box(w / 2 - 6, -10, 6, 9, f ? '#1d6bff' : '#8ab4ff');
      box(w / 2 - 6, 1, 6, 9, f ? '#8ab4ff' : '#1d6bff');
    } else box(-w / 2 + 5, -7, 5, 14, glass);
    g.restore();
  };
  /* Red on top, yellow in the middle, green at the bottom, so the light reads without color */
  const head = (x, y, axis) => {
    const on = phase === axis ? 2 : phase === axis + 'y' ? 1 : 0;
    box(x - 10, y - 27, 20, 54, '#000');
    ['#ff3b42', '#ffc400', '#2ed15f'].forEach((c, i) => disc(x, y - 17 + i * 17, 6.5, i === on ? c : '#34373b'));
  };
  const draw = () => {
    const X = W / 2,
      Y = H / 2,
      r = HALF;
    box(0, 0, W, H, '#c9cdd3');
    box(0, Y - r, W, 2 * r, '#26282b');
    box(X - r, 0, 2 * r, H, '#26282b');
    g.strokeStyle = '#fff';
    g.lineWidth = 2;
    g.setLineDash([12, 12]);
    g.beginPath();
    [
      [0, Y, X - r - 32, Y],
      [X + r + 12, Y, W, Y],
      [X, 0, X, Y - r - 10],
      [X, Y + r + 10, X, H],
    ].forEach(([a, b, c, d]) => {
      g.moveTo(a, b);
      g.lineTo(c, d);
    });
    g.stroke();
    g.setLineDash([]);
    for (let i = 0; i < 6; i++) box(X - r - 28, Y - r + 4 + i * 13, 20, 7, '#fff');
    cars.forEach((c) => car(c.dir, c.p, CAR, c.color));
    if (phase === 'amb') car('e', ax, 54, '#fff', true);
    if (phase === 'walk') {
      const q = clamp((time.walk - left) / (time.walk - 1.2), 0, 1);
      [
        ['#e81f27', 0],
        ['#000', 6],
        ['#ffc400', 12],
      ].forEach(([c, lag], i) => {
        const y = Y - r - 16 - lag + q * (2 * r + 32 + lag);
        disc(X - r - 18 + (i - 1) * 9, y, 7.5, '#fff');
        disc(X - r - 18 + (i - 1) * 9, y, 6, c);
      });
    }
    head(X - r - 62, Y + r + 36, 'ew');
    head(X + r + 22, Y - r - 36, 'ew');
    head(X - r - 62, Y - r - 36, 'ns');
    head(X + r + 22, Y + r + 36, 'ns');
    const n = Math.ceil(left);
    say(
      $('tl'),
      {
        ns: 'North and south go. East and west stop.',
        nsy: 'North and south, yellow.',
        ew: 'East and west go. North and south stop.',
        ewy: 'East and west, yellow.',
        walk: 'All cars stop.',
        amb: 'Emergency. All cars pull over.',
      }[phase],
    );
    say(
      $('tl2'),
      phase === 'walk'
        ? `Walk. ${n} second${n === 1 ? '' : 's'} left.${wantAmb ? ' Ambulance waiting.' : ''}`
        : phase === 'amb'
          ? 'Do not walk.' + (wantWalk ? ' You are next.' : '')
          : wantAmb
            ? 'Ambulance coming. Clearing the road.'
            : wantWalk
              ? 'Button pressed. Wait for the signal.'
              : 'Do not walk.',
    );
  };
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    if (play) step(dt);
    draw();
    if (seen && play) requestAnimationFrame(loop);
    else running = false;
  };
  let running = false;
  const kick = () => {
    if (running) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(loop);
  };
  const label = () => {
    $('tp').firstElementChild.textContent = play ? 'Pause' : 'Play';
  };
  const ask = () => {
    if (phase === 'ns' || phase === 'ew') left = Math.min(left, 0.4);
    play = true;
    label();
    kick();
  };
  $('tw').onclick = () => {
    if (phase === 'walk') return play || ask();
    wantWalk = true;
    say($('tsr'), 'Button pressed. Wait for the signal.');
    ask();
  };
  $('ta').onclick = () => {
    if (phase === 'amb') return play || ask();
    wantAmb = true;
    say($('tsr'), 'Ambulance coming.');
    ask();
  };
  $('tp').onclick = () => {
    play = !play;
    label();
    if (play) kick();
  };
  onSize(canvas.parentNode, () => {
    const w = canvas.clientWidth || 600,
      h = w < 480 ? 300 : 340;
    if (w === W && h === H && canvas.width > 1) return draw();
    /* Keep every car the same distance from the middle, so turning the phone does not restart the lights */
    if (W) {
      cars.forEach((c) => {
        c.p += (across(c.dir) ? w - W : h - H) / 2;
      });
      ax *= w / W;
    }
    const first = !W;
    W = w;
    H = h;
    const k = Math.min(2, devicePixelRatio || 1);
    canvas.width = W * k;
    canvas.height = H * k;
    canvas.style.height = H + 'px';
    g.setTransform(k, 0, 0, k, 0, 0);
    if (first) for (let i = 0; i < 260; i++) step(0.03);
    draw();
  });
  new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (seen) kick();
  }).observe(canvas);
  label();
}
