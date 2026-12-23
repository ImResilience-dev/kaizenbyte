/* The byte a visitor earns, the truck grid, the ninth bit, and the copy button */
{
  const { $, say, click } = KB;
  const bits = [...$('bits').children].slice(0, 8);
  let earned = 0;
  let ninth = false;
  /* The ninth bit only appears once the first eight are full */
  const show = () => {
    const full = earned === 255;
    $('b9').hidden = !full;
    $('b9').classList.toggle('on', ninth);
    $('earn').textContent = earned + (full && ninth ? 256 : 0);
    if (full) $('hint').textContent = ninth ? 'Nine bits, all on. That is everything.' : 'Full byte. One more bit is waiting.';
  };
  const tried = (e) => {
    const row = e.target.closest('.m button, .m input, .m summary, #pc, #vc')?.closest('article');
    if (!row) return;
    const i = bits.findIndex((b) => b.hash === '#' + row.id);
    if (earned & (128 >> i)) return;
    earned |= 128 >> i;
    bits[i].classList.add('on');
    bits[i].setAttribute('aria-label', bits[i].getAttribute('aria-label') + ', tried');
    const left = bits.filter((b) => !b.classList.contains('on')).length;
    $('hint').textContent = `${left} bit${left === 1 ? '' : 's'} to go`;
    if (!left) document.querySelector('.strip').classList.add('full');
    show();
  };
  $('agents').addEventListener('click', (e) => {
    if (ninth || !e.target.closest('button')) return;
    ninth = true;
    show();
  });
  ['input', 'click', 'submit'].forEach((n) => $('projects').addEventListener(n, tried));

  $('fleet').innerHTML = Array.from({ length: 100 }, (_, i) => {
    const paint = i < 19 ? 'fill="#fff"' : i < 74 ? 'fill="#e81f27"' : 'fill="none" stroke="#888" stroke-width="1.3"';
    return `<svg viewBox="0 0 48 30" aria-hidden="true"><path ${paint} d="M2 6H29V22H2ZM31 10H39L46 16V22H31Z"/><path d="M34 12.500H38.300L42 16H34Z" fill="${i < 74 ? '#000' : 'none'}"/><g ${paint}><circle cx="10" cy="24" r="4.500"/><circle cx="21" cy="24" r="4.500"/><circle cx="38" cy="24" r="4.500"/></g></svg>`;
  }).join('');

  let n = 255;
  const cells = Array.from({ length: 9 }, () => document.createElement('i'));
  $('c9').append(...cells);
  const nine = () => {
    $('n9').textContent = n;
    cells.forEach((c, i) => c.classList.toggle('on', !!(n & (256 >> i))));
  };
  $('i9').onclick = () => {
    click();
    n = n === 511 ? 255 : n + 1;
    nine();
    say(
      $('s9'),
      n === 256
        ? '256. Eight bits go empty and the ninth turns on.'
        : n === 255
          ? 'Nine bits stop at 511, so this starts over.'
          : `${n}, and there is room up to 511.`,
    );
  };
  nine();

  const mail = 'alpha88@live.com';
  let timer;
  $('cp').onclick = async (e) => {
    const b = e.currentTarget;
    let text = 'Copied';
    try {
      await navigator.clipboard.writeText(mail);
    } catch (err) {
      const r = document.createRange();
      r.selectNodeContents(document.querySelector('.em'));
      getSelection().removeAllRanges();
      getSelection().addRange(r);
      text = 'Selected, now copy';
    }
    b.textContent = text;
    say($('cs'), text);
    clearTimeout(timer);
    timer = setTimeout(() => {
      b.textContent = 'Copy the address';
      $('cs').textContent = '';
    }, 2500);
  };

  /* Résumé sheet */
  const cv = $('cv');
  document.querySelectorAll('[data-cv]').forEach(
    (b) =>
      (b.onclick = () => {
        cv.showModal();
        cv.scrollTop = 0;
      }),
  );
  $('cvx').onclick = () => cv.close();
  cv.onclick = (e) => {
    if (e.target === cv) cv.close();
  };
  $('cvc').onclick = async () => {
    try {
      await navigator.clipboard.writeText($('sheet').innerText);
      say($('cvs'), 'Copied');
    } catch (err) {
      getSelection().selectAllChildren($('sheet'));
      say($('cvs'), 'Selected, now copy');
    }
    setTimeout(() => say($('cvs'), ''), 2500);
  };
}
