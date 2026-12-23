/* The opening panel: eight switches, one number. hero3d.js draws the metal once the 3D library has loaded. */
{
  const { $, still, click } = KB;
  const about = [
    ['IRON DOME', 'A Linux server I hardened in layers, then scanned.'],
    ['OUTRIDER', 'A small office network, addressed and subnetted.'],
    ['FLINT', 'Linux from the command line up.'],
    ['SHIELD', 'A home security prototype with a distance sensor.'],
    ['PANDA', 'Two weeks of real weather, cleaned and charted in Python.'],
    ['PATH', 'How radio signals fade over distance.'],
    ['COMPASS', 'A traffic controller with a crosswalk and an emergency mode.'],
    ['VIPER', 'A desktop stock tracker with profit and loss reports.'],
  ];
  const full = $('tape').textContent,
    buttons = [...$('sw').children];
  const byte = (KB.byte = { value: 255, buttons, redraw() {} });
  const set = (v) => {
    byte.value = v;
    $('dec').textContent = v;
    $('bin').textContent = v.toString(2).padStart(8, '0') + ' in binary';
    buttons.forEach((b, i) => b.setAttribute('aria-checked', !!(v & (128 >> i))));
    byte.redraw();
  };
  const tape = (text, href, label) => {
    const s = document.createElement('span');
    s.textContent = text;
    $('tape').replaceChildren(s);
    if (href) {
      const a = document.createElement('a');
      a.href = href;
      a.textContent = label;
      $('tape').append(a);
    }
  };

  /* Opening count, a little under three seconds. Any press ends it. */
  let timers = [];
  const settle = () => {
    if (!timers.length) return;
    timers.forEach(clearTimeout);
    timers = [];
    $('tape').setAttribute('role', 'status');
  };
  if (still) $('tape').setAttribute('role', 'status');
  else {
    set(0);
    tape('Counting up, one bit at a time.');
    [1, 2, 3, 4].forEach((n, i) => timers.push(setTimeout(set, 500 + i * 330, n)));
    [128, 64, 32, 16, 8, 2, 1].forEach((b, i) => timers.push(setTimeout(() => set(byte.value | b), 2000 + i * 110)));
    timers.push(
      setTimeout(() => {
        tape(full);
        settle();
      }, 2800),
    );
  }

  buttons.forEach(
    (b, i) =>
      (b.onclick = () => {
        settle();
        click();
        set(byte.value ^ (128 >> i));
        const [name, text] = about[i],
          id = name.toLowerCase().replace(' ', '');
        tape(
          `${name} is ${byte.value & (128 >> i) ? 'on' : 'off'}, so the byte is ${byte.value}. ${text}`,
          `#${id}-demo`,
          'Try ' + name,
        );
      }),
  );
  $('inc').onclick = () => {
    settle();
    click();
    if (byte.value === 255) {
      set(0);
      return tape('That was 256, and a byte cannot hold it. Everything rolls over to zero.', '#next', 'See the ninth bit');
    }
    set(byte.value + 1);
    tape(
      byte.value === 255
        ? 'All eight are on again, and that is 255. Add one more and see what happens.'
        : `${byte.value} now. Small steps still move the big switches.`,
    );
  };

  /* The page works without 3D. Load it last, and keep the flat switches if anything goes wrong. */
  const load = (src, next) => {
    const s = document.createElement('script');
    s.src = src;
    s.onload = next;
    document.head.append(s);
  };
  load('js/three.r128.min.js', () => load('js/hero3d.js'));
}
