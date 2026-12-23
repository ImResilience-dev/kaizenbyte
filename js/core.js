/* Shared helpers. Every other file uses only what is on KB, so one demo can be edited or removed without touching the rest. */
window.KB = (() => {
  const $ = (id) => document.getElementById(id);
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const line = (vals, x, y) => vals.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('');
  /* Write text only when it changed, so screen readers are not told the same thing twice. */
  const say = (el, text) => {
    if (el.textContent !== text) el.textContent = text;
  };
  const press = (btn, on) => btn.setAttribute('aria-pressed', on);
  const onSize = (el, fn) => new ResizeObserver(fn).observe(el);

  /* Drag across a chart without stealing the page scroll. A mostly vertical swipe is left alone; a tap counts on release. */
  const scrub = (el, begin, move) => {
    let start = null,
      live = false;
    const at = (e) => {
      const m = el.getScreenCTM();
      return (e.clientX - m.e) / m.a / el.clientWidth;
    };
    const go = (e) => {
      if (!live) {
        live = true;
        begin(at(start));
      }
      move(at(e));
    };
    el.addEventListener('pointerdown', (e) => {
      if (e.button || start) return;
      start = { id: e.pointerId, clientX: e.clientX, y: e.clientY };
      live = false;
      el.setPointerCapture(e.pointerId);
      if (e.pointerType === 'mouse') go(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (!start || e.pointerId !== start.id) return;
      const dx = Math.abs(e.clientX - start.clientX),
        dy = Math.abs(e.clientY - start.y);
      if (live || (dx > 6 && dx > dy)) go(e);
    });
    el.addEventListener('pointerup', (e) => {
      if (!start || e.pointerId !== start.id) return;
      if (!live && Math.abs(e.clientY - start.y) < 8) go(e);
      if (live) el.dispatchEvent(new Event('input', { bubbles: true }));
      start = null;
    });
    el.addEventListener('pointercancel', (e) => {
      if (start && e.pointerId === start.id) start = null;
    });
  };

  /* A page swipe that happens to start on a slider should scroll the page and leave the slider where it was */
  document.querySelectorAll('input[type=range]').forEach((r) => {
    let before = r.value;
    r.addEventListener('pointerdown', () => (before = r.value));
    r.addEventListener('pointercancel', () =>
      setTimeout(() => {
        r.value = before;
        r.dispatchEvent(new Event('input', { bubbles: true }));
      }),
    );
  });

  /* Sound. Made only after a tap, and woken again if the phone put it to sleep. */
  let ctx,
    sound = true;
  const audio = () => {
    if (!sound) return null;
    try {
      ctx = ctx || new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state !== 'running') ctx.resume();
      return ctx;
    } catch (e) {
      return null;
    }
  };
  const tone = (from, to, gain, wait, len, type) => {
    const a = audio();
    if (!a) return;
    const t = a.currentTime + wait,
      o = a.createOscillator(),
      g = a.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(from, t);
    o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + len);
    o.connect(g).connect(a.destination);
    o.start(t);
    o.stop(t + len);
  };
  const click = () => {
    const a = audio();
    if (!a) return;
    const n = a.createBufferSource(),
      b = a.createBuffer(1, 900, a.sampleRate),
      d = b.getChannelData(0),
      g = a.createGain();
    for (let i = 0; i < 900; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 900) ** 6;
    n.buffer = b;
    g.gain.value = 0.22;
    n.connect(g).connect(a.destination);
    n.start();
    tone(190, 70, 0.18, 0, 0.07);
  };
  const buzz = () => [0, 0.18, 0.36].forEach((w) => tone(880, 870, 0.05, w, 0.12, 'square'));
  $('mute').onclick = (e) => {
    sound = !sound;
    press(e.currentTarget, sound);
    click();
  };

  return { $, still, clamp, line, say, press, onSize, scrub, click, buzz };
})();
