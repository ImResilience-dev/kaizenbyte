/* VIPER: buy, sell, and the report. Sample prices from a fixed seed, rounded to cents so the math matches what is shown. */
{
  const { $, line, scrub, clamp, onSize } = KB,
    svg = $('vc'),
    buy = $('vb'),
    sell = $('ve'),
    money = (n) => '$' + Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  let seed = 7,
    v = 182,
    grab = buy;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const price = Array.from({ length: 60 }, (_, i) => {
    v = Math.max(120, v + (rnd() - 0.47) * 11 + Math.sin(i / 7) * 2.1);
    return Math.round(v * 100) / 100;
  });
  const draw = () => {
    const w = svg.clientWidth || 500,
      h = 210,
      lo = Math.min(...price),
      hi = Math.max(...price),
      x = (k) => 12 + (k / 59) * (w - 24),
      y = (n) => h - 14 - ((n - lo) / (hi - lo)) * (h - 34);
    const i = buy.value - 1,
      j = sell.value - 1,
      held = price.slice(i, j + 1),
      gain = Math.round((price[j] - price[i]) * 10000) / 100;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML =
      `<path d="M${x(i)} ${h}${held.map((n, k) => `L${x(i + k)} ${y(n)}`).join('')}L${x(j)} ${h}Z" fill="#e81f27"/><path d="${line(price, x, y)}" fill="none" stroke="#fff" stroke-width="4" stroke-linejoin="round"/>` +
      [i, j]
        .map(
          (k) =>
            `<circle cx="${x(k)}" cy="${y(price[k])}" r="12" fill="#fff"/><circle cx="${x(k)}" cy="${y(price[k])}" r="5" fill="#000"/>`,
        )
        .join('');
    $('vbn').textContent = `Buy on day ${i + 1}`;
    $('ven').textContent = `Sell on day ${j + 1}`;
    buy.setAttribute('aria-valuetext', `Day ${i + 1}, ${money(price[i])}`);
    sell.setAttribute('aria-valuetext', `Day ${j + 1}, ${money(price[j])}, ${gain < 0 ? 'loss' : 'profit'} ${money(gain)}`);
    $('vp').textContent = (gain < 0 ? 'Loss ' : 'Profit ') + money(gain);
    $('vs').textContent =
      `Bought at ${money(price[i])}, sold at ${money(price[j])}. Low ${money(Math.min(...held))}, high ${money(Math.max(...held))}, average ${money(held.reduce((a, c) => a + c) / held.length)}.`;
  };
  const onBuy = () => {
      if (+buy.value >= +sell.value) sell.value = +buy.value + 1;
      draw();
    },
    onSell = () => {
      if (+sell.value <= +buy.value) buy.value = sell.value - 1;
      draw();
    };
  const day = (f) => clamp(Math.round(((f * svg.clientWidth - 12) / (svg.clientWidth - 24)) * 59) + 1, 1, 60);
  scrub(
    svg,
    (f) => {
      grab = Math.abs(day(f) - buy.value) <= Math.abs(day(f) - sell.value) ? buy : sell;
    },
    (f) => {
      grab.value = day(f);
      (grab === buy ? onBuy : onSell)();
    },
  );
  buy.oninput = onBuy;
  sell.oninput = onSell;
  onSize(svg, draw);
}
