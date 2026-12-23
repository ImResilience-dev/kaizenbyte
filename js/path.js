/* PATH: free space path loss in decibels = 20 log d(km) + 20 log f(GHz) + 92.45 */
{
  const { $, press, onSize } = KB,
    svg = $('wc'),
    range = $('wd');
  const loss = (m, ghz) => 20 * Math.log10(m / 1000) + 20 * Math.log10(ghz) + 92.45;
  let band = 2.4;
  const draw = (note) => {
    const w = svg.clientWidth || 500,
      h = 190,
      d = +range.value,
      l = loss(d, band),
      x0 = 44,
      y0 = 38,
      y1 = h - 46;
    const x1 = x0 + (w - 34 - x0) * (0.24 + (0.76 * Math.log(d / 10)) / Math.log(80)),
      n = Math.max(200, w | 0),
      len = Math.hypot(x1 - x0, y1 - y0),
      ux = (x1 - x0) / len,
      uy = (y1 - y0) / len,
      wave = band === 5 ? 13 : 26;
    let p = '';
    for (let i = 0; i <= n; i++) {
      const s = (len * i) / n,
        far = 10 + ((d - 10) * i) / n,
        amp = 34 * (10 / far) ** 0.42 * Math.min(1, s / 14),
        a = Math.sin((s / wave) * Math.PI * 2) * amp;
      p += `${i ? 'L' : 'M'}${(x0 + ux * s - uy * a).toFixed(1)} ${(y0 + uy * s + ux * a).toFixed(1)}`;
    }
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path d="M0 ${h - 14}H${w}" stroke="#fff" stroke-width="3"/><path d="M12 ${h - 14} 34 42 56 ${h - 14}M20 ${h - 58}H48M26 ${h - 98}H42" fill="none" stroke="#fff" stroke-width="5"/><path d="${p}" fill="none" stroke="#e81f27" stroke-width="4.500" stroke-linejoin="round"/><circle cx="34" cy="38" r="10" fill="#e81f27"/><rect x="${x1 + 2}" y="${h - 64}" width="27" height="50" rx="3" fill="#fff"/><rect x="${x1 + 6}" y="${h - 58}" width="19" height="34" fill="#000"/>`;
    $('wn').textContent = `Distance, ${d} meters`;
    range.setAttribute('aria-valuetext', d + ' meters');
    $('wl').textContent = l.toFixed(1) + ' decibels lost';
    $('wx').textContent =
      note ||
      `About one part in ${(10 ** (l / 10)).toLocaleString('en-US', { maximumSignificantDigits: 2 })} of the power arrives.`;
  };
  const tune = (f) => {
    band = f;
    press($('w2'), f === 2.4);
    press($('w5'), f === 5);
    draw();
  };
  $('w2').onclick = () => tune(2.4);
  $('w5').onclick = () => tune(5);
  range.oninput = () => draw();
  $('ww').onclick = () => {
    const d = +range.value;
    if (d * 2 > 800) {
      range.value = 50;
      return draw('Back to 50 meters. Double it again.');
    }
    range.value = d * 2;
    draw(`Going from ${d} to ${d * 2} meters cost ${(loss(d * 2, band) - loss(d, band)).toFixed(1)} decibels.`);
  };
  onSize(svg, () => draw());
}
