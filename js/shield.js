/* SHIELD: distance sensor, door contact, light sensor */
{
  const { $, say, press, buzz } = KB,
    range = $('hd');
  let open = false,
    night = false;
  const lights = [
    ['Red light. At the door.', '#e81f27'],
    ['Yellow light. Getting close.', '#ffc400'],
    ['Green light. All clear.', '#17a34a'],
  ];
  const show = () => {
    const d = +range.value,
      zone = d < 6 ? 0 : d <= 12 ? 1 : 2,
      x = 260 + d * 13,
      set = (id, k, v) => $(id).setAttribute(k, v);
    range.setAttribute('aria-valuetext', d + (d === 1 ? ' inch' : ' inches'));
    set('man', 'transform', `translate(${x} 0)`);
    /* The beam stops at whoever is standing in it */
    const reach = x - 12 - 252,
      half = 8 + reach * 0.13;
    set('beam', 'd', `M252 141 ${x - 12} ${150 + reach * 0.16 - half}V${150 + reach * 0.16 + half + 14}Z`);
    set('beam', 'fill', lights[zone][1]);
    set('beam', 'opacity', night ? 0.55 : 0.35);
    lights.forEach(([, color], i) => {
      set('l' + (i + 1), 'fill', i === zone ? color : '#3a3d42');
      set('z' + (i + 1), 'opacity', i === zone ? 1 : 0.35);
      $('zn').children[i].classList.toggle('on', i === zone);
    });
    set('door', 'd', open ? 'M164 146 190 158V268L164 256Z' : 'M164 146H230V256H164Z');
    set('knob', 'cx', open ? 185 : 220);
    set('buzz', 'opacity', open ? 1 : 0);
    set('sky', 'fill', night ? '#1a1c20' : '#fff');
    set('sun', 'fill', night ? '#fff' : '#e81f27');
    set('man', 'fill', night ? '#fff' : '#000');
    set('win', 'fill', night ? '#ffe08a' : '#000');
    say($('hm'), lights[zone][0]);
    say(
      $('hm2'),
      `${open ? 'Door open, buzzer on.' : 'Door closed, buzzer off.'} ${night ? 'Dark outside, lamp on.' : 'Daylight, lamp off.'}`,
    );
  };
  range.oninput = show;
  $('hdoor').onclick = (e) => {
    open = !open;
    press(e.currentTarget, open);
    if (open) buzz();
    show();
  };
  $('hn').onclick = (e) => {
    night = !night;
    press(e.currentTarget, night);
    show();
  };
  show();
}
