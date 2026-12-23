/* PANDA: the first 41 rows of Ace's own weather file, collected in 2024 with the noaa_sdk package */
{
  const { $, line, scrub, clamp, onSize } = KB,
    svg = $('pc'),
    range = $('pr');
  const temp = [
    23.3, 22.2, 21.1, 20.6, 21.1, 21.7, 21.1, 21.7, 23.9, 24.4, 25.6, 26.7, 28.3, 27.8, 27.8, 26.1, 24.4, 23.3, 23.3, 22.8, 22.2,
    21.1, 21.1, 20, 20, 20.6, 20, 20, 20, 20.6, 20.6, 21.7, 21.7, 22.2, 23.3, 24.4, 25, 27.2, 26.7, 27.2, 29.4,
  ];
  const wet = [
    57.3, 59.4, 65.6, 67.6, 65.6, 63.2, 65.6, 65.7, 57.5, 55.8, 54, 52.2, 46.1, 50.9, 50.9, 56.2, 59.9, 64, 64, 63.9, 68.4, 76,
    81.5, 89.9, 89.9, 86.7, 89.9, 93.4, 93.4, 92.8, 92.8, 90.1, 93.5, 90.7, 87.5, 84.9, 81.9, 74.2, 76.4, 74.2, 69.8,
  ];
  const draw = () => {
    const w = svg.clientWidth || 500,
      h = 230,
      i = range.value - 1,
      x = (k) => 10 + (k / 40) * (w - 20),
      yt = (v) => h - 14 - ((v - 18) / 13) * (h - 34),
      yw = (v) => h - 14 - ((v - 40) / 58) * (h - 34);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = `<path d="${line(wet, x, yw)}" fill="none" stroke="#000" stroke-width="5" stroke-linejoin="round"/><path d="${line(temp, x, yt)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path d="M${x(i)} 0V${h}" stroke="#fff" stroke-width="2" stroke-dasharray="3 5"/><circle cx="${x(i)}" cy="${yw(wet[i])}" r="10" fill="#000"/><circle cx="${x(i)}" cy="${yt(temp[i])}" r="10" fill="#fff"/>`;
    $('pt').textContent = temp[i].toFixed(1) + ' °C';
    $('ph').textContent = Math.round(wet[i]) + '%';
    $('pl').textContent = `Reading ${i + 1} of 41`;
    range.setAttribute(
      'aria-valuetext',
      `Reading ${i + 1} of 41, ${temp[i].toFixed(1)} degrees Celsius, ${Math.round(wet[i])} percent humidity`,
    );
  };
  const move = (f) => {
    range.value = clamp(Math.round(((f * svg.clientWidth - 10) / (svg.clientWidth - 20)) * 40) + 1, 1, 41);
    draw();
  };
  scrub(svg, () => {}, move);
  range.oninput = draw;
  onSize(svg, draw);
  $('pb').innerHTML = temp
    .map((t, i) => `<tr><td>${i + 1}</td><td>${t.toFixed(1)} °C</td><td>${wet[i].toFixed(1)}%</td></tr>`)
    .join('');
}
