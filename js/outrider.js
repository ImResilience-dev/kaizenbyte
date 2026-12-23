/* OUTRIDER: cut 192.168.5.0/24 into equal subnets */
{
  const { $, press } = KB,
    range = $('op'),
    ip = (n) => '192.168.5.' + n;
  let pick = 0;
  const detail = () => {
    const prefix = +range.value,
      size = 256 >> (prefix - 24),
      base = pick * size;
    $('ob').innerHTML = [...base.toString(2).padStart(8, '0')]
      .map((b, i) => `<span class="${i < prefix - 24 ? 'net' : ''}">${b}</span>`)
      .join('');
    $('od').innerHTML = [
      ['Network', ip(base) + '/' + prefix],
      ['Mask', '255.255.255.' + (256 - size)],
      ['First usable', ip(base + 1)],
      ['Last usable', ip(base + size - 2)],
      ['Broadcast', ip(base + size - 1)],
      ['Addresses', size],
    ]
      .map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`)
      .join('');
  };
  const split = () => {
    const prefix = +range.value,
      count = 1 << (prefix - 24),
      size = 256 / count;
    pick = 0;
    $('oh').textContent = `/${prefix}, ` + (count === 1 ? 'one network' : count + ' subnets');
    $('os').textContent = `${size - 2} usable addresses in each, carved out of 192.168.5.0/24`;
    range.setAttribute('aria-valuetext', `Slash ${prefix}, ${count} subnets, ${size - 2} usable addresses each`);
    $('sg').style.gridTemplateColumns = `repeat(${Math.min(8, count)},minmax(0,1fr))`;
    $('sg').innerHTML = Array.from(
      { length: count },
      (_, i) => `<button aria-pressed="${!i}" aria-label="Subnet starting at ${ip(i * size)}">.${i * size}</button>`,
    ).join('');
    [...$('sg').children].forEach(
      (b, i) =>
        (b.onclick = () => {
          press($('sg').children[pick], false);
          pick = i;
          press(b, true);
          detail();
        }),
    );
    detail();
  };
  range.oninput = split;
  split();
}
