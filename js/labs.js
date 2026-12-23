/* Labs: 180,856 login attempts, one dot each. Counts come from Ace's FTP log lab, where 180,855 returned 530 and one returned 230. */
{
  const { $, still, say, onSize } = KB;
  const canvas = $('dots'),
    g = canvas.getContext('2d'),
    field = document.createElement('canvas'),
    TRIES = 180856;
  const words = (n) => n.toLocaleString('en-US');
  const spot = { x: 0.24 + Math.random() * 0.52, y: 0.25 + Math.random() * 0.5 };
  let k = 1,
    W = 0,
    H = 0,
    px = 0,
    py = 0,
    checked = 0,
    shown = false,
    ring = 0;
  /* Four reds, packed as the canvas stores them: alpha, blue, green, red */
  const reds = [0xff271fe8, 0xff1c15b8, 0xff100a7d, 0xff0a0545];
  const build = () => {
    const cell = Math.max(1, Math.round((W > 860 ? 1.5 : 1) * k)),
      cols = Math.floor((W * k) / cell),
      rows = Math.ceil(TRIES / cols);
    field.width = canvas.width = cols * cell;
    field.height = canvas.height = rows * cell;
    H = canvas.height / k;
    canvas.style.height = H + 'px';
    const f = field.getContext('2d'),
      image = f.createImageData(field.width, field.height),
      out = new Uint32Array(image.data.buffer);
    let seed = 11;
    for (let i = 0; i < TRIES; i++) {
      seed = (seed * 48271) % 2147483647;
      const color = reds[seed & 3],
        x0 = (i % cols) * cell,
        y0 = Math.floor(i / cols) * cell;
      for (let y = 0; y < cell; y++) for (let x = 0; x < cell; x++) out[(y0 + y) * field.width + x0 + x] = color;
    }
    f.putImageData(image, 0, 0);
    px = Math.floor(spot.x * cols) * cell;
    py = Math.floor(spot.y * rows) * cell;
    f.fillStyle = '#fff';
    f.fillRect(px, py, cell, cell);
  };
  const draw = () => {
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.drawImage(field, 0, 0);
    if (!shown) return;
    g.setTransform(k, 0, 0, k, 0, 0);
    g.fillStyle = 'rgba(0,0,0,.78)';
    g.fillRect(0, 0, W, H);
    const x = px / k,
      y = py / k;
    g.fillStyle = g.strokeStyle = '#fff';
    g.lineWidth = 4;
    g.beginPath();
    g.arc(x, y, 5, 0, 7);
    g.fill();
    g.beginPath();
    g.arc(x, y, 24 + ring, 0, 7);
    g.stroke();
    if (ring < 1) {
      g.font = '800 18px Archivo, sans-serif';
      g.textAlign = x > W / 2 ? 'right' : 'left';
      g.fillText('230, logged in', x + (x > W / 2 ? -36 : 36), y + 6);
    }
  };
  const reveal = (text) => {
    shown = true;
    say($('dl'), text);
    $('dr').textContent = 'Hide it again';
    const from = still ? 0 : W * 0.6,
      t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, Math.max(0, (t - t0) / 520));
      ring = from * (1 - p) ** 3;
      if (p === 1) ring = 0;
      draw();
      if (shown && p < 1) requestAnimationFrame(step);
    };
    step(still ? t0 + 999 : t0);
  };
  $('dr').onclick = () => {
    if (!shown) return reveal('One search finds it. I used Linux first, then checked it in Splunk.');
    shown = false;
    checked = 0;
    spot.x = 0.24 + Math.random() * 0.52;
    spot.y = 0.25 + Math.random() * 0.5;
    build();
    draw();
    say($('dl'), '180,855 failed. One got in.');
    $('dr').textContent = 'Search for code 230';
  };
  canvas.onclick = (e) => {
    if (shown) return;
    const b = canvas.getBoundingClientRect(),
      dx = e.clientX - b.left - px / k,
      dy = e.clientY - b.top - py / k;
    checked++;
    if (Math.hypot(dx, dy) < 9)
      return reveal(`You found it by eye in ${checked} ${checked === 1 ? 'try' : 'tries'}. An analyst would search.`);
    say($('dl'), `Code 530, failed. ${words(checked)} checked, ${words(TRIES - checked)} to go.`);
  };
  onSize(canvas.parentNode, () => {
    const w = canvas.parentNode.clientWidth;
    if (w === W) return;
    W = w;
    k = Math.min(3, devicePixelRatio || 1);
    build();
    draw();
  });
}
