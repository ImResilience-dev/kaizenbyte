/* Agents: a model of Ace's chain of command. Routes and rules follow his own roster; the real system runs elsewhere. */
{
  const { $, still, onSize } = KB;
  const org = $('org'),
    wires = $('wires'),
    log = $('alog'),
    gate = $('gate');
  const node = Object.fromEntries([...org.querySelectorAll('button')].map((b) => [b.dataset.a, b]));
  const about = {
    ace: 'I give the order and I make the final call.',
    hermes: 'Hermes takes my order and decides who gets it.',
    nexus: 'Nexus gathers every report and flags anything that is stuck.',
    lincoln: 'Lincoln keeps the shared record that every agent reads first.',
    artemis: 'Artemis runs cyber: school, certification study, and security research.',
    athena: 'Athena runs market research. She advises. She never trades.',
    atlas: 'Atlas runs daily life: habits, priorities, and the week ahead.',
    cipher: 'Cipher turns a messy assignment into a clear task list.',
    sentry: 'Sentry reads scan results and ranks what to fix first.',
    recon: 'Recon checks the calendar and the news before the market opens.',
    ticker: 'Ticker writes down each trade and what it taught me.',
    tempo: 'Tempo drafts the weekly brief.',
    ledger: 'Ledger keeps track of bills and subscriptions.',
  };
  const edges = [
    ['ace', 'hermes'],
    ['hermes', 'nexus'],
    ['nexus', 'lincoln'],
    ['nexus', 'artemis'],
    ['nexus', 'athena'],
    ['nexus', 'atlas'],
    ['artemis', 'cipher'],
    ['artemis', 'sentry'],
    ['athena', 'recon'],
    ['athena', 'ticker'],
    ['atlas', 'tempo'],
    ['atlas', 'ledger'],
  ];
  const orders = [
    [
      'Sort out a vulnerability scan',
      [
        ['hermes', 'This is a cyber job. Sending it down.'],
        ['nexus', 'Assigned to Artemis.'],
        ['artemis', 'Sentry, read the scan.'],
        ['sentry', 'Findings ranked by risk, with a fix for each.'],
        ['artemis', 'Checked. Nothing gets changed until Ace approves.'],
        ['lincoln', 'Written down.'],
        ['ace', 'Your list is ready.', 'ok'],
      ],
    ],
    [
      'Plan my homework',
      [
        ['hermes', 'School goes to cyber.'],
        ['nexus', 'Assigned to Artemis.'],
        ['artemis', 'Cipher, break this down.'],
        ['cipher', 'Every part is now a task with a due date.'],
        ['lincoln', 'Added to the shared record.'],
        ['ace', 'Your task list is ready.', 'ok'],
      ],
    ],
    [
      'Email this for me',
      [['hermes', 'That would go out in your name.'], ['hermes', 'Stopped. I need your yes first.', 'stop'], ['gate']],
    ],
    [
      'Place a trade',
      [
        ['hermes', 'Markets. Sending it down.'],
        ['nexus', 'Assigned to Athena.'],
        ['athena', 'No. Agents do not place trades. You do that by hand, every time.', 'stop'],
        ['lincoln', 'Request and refusal written down.'],
      ],
    ],
    [
      'Delete my old files',
      [
        ['hermes', 'Passing it on, with the rule attached.'],
        ['nexus', 'Lincoln owns the files.'],
        ['lincoln', 'Moved to the trash. Nothing is ever destroyed.', 'stop'],
        ['ace', 'You can still get them back.', 'ok'],
      ],
    ],
  ];
  const yes = [
      ['ace', 'Approved.'],
      ['hermes', 'Sent, this one time only.', 'ok'],
      ['lincoln', 'Written down.'],
    ],
    no = [
      ['ace', 'Denied.'],
      ['hermes', 'Nothing was sent.', 'stop'],
      ['lincoln', 'Written down.'],
    ];
  let timer,
    prev,
    done = new Set();
  const write = (who, text, tone) => {
    const p = document.createElement('p'),
      b = document.createElement('b');
    b.textContent = who;
    p.append(b, ' ' + text);
    if (tone) p.className = tone;
    log.append(p);
    log.scrollTop = log.scrollHeight;
  };
  const link = () => {
    const box = org.getBoundingClientRect(),
      mid = (n) => {
        const r = node[n].getBoundingClientRect();
        return {
          x: r.left - box.left + r.width / 2,
          y: r.top - box.top + r.height / 2,
          t: r.top - box.top,
          b: r.bottom - box.top,
          l: r.left - box.left,
          r: r.right - box.left,
        };
      };
    wires.setAttribute('viewBox', `0 0 ${box.width} ${box.height}`);
    wires.innerHTML = edges
      .map(([a, b]) => {
        const p = mid(a),
          q = mid(b),
          lit = done.has(a + b) ? ' class="lit"' : '';
        if (b === 'lincoln') return `<path${lit} d="M${p.r} ${p.y}H${q.l}"/>`;
        const m = (p.b + q.t) / 2;
        return `<path${lit} d="M${p.x} ${p.b}V${m}H${q.x}V${q.t}"/>`;
      })
      .join('');
  };
  const clear = () => {
    clearTimeout(timer);
    done = new Set();
    prev = 'ace';
    Object.values(node).forEach((n) => (n.className = ''));
    gate.replaceChildren();
    link();
  };
  /* Light every wire between two people, going up the chain and back down when they are not neighbors */
  const up = Object.fromEntries(edges.map(([a, b]) => [b, a]));
  const line = (n) => {
    const l = [n];
    while (up[l[l.length - 1]]) l.push(up[l[l.length - 1]]);
    return l;
  };
  const travel = (a, b) => {
    const x = line(a),
      y = line(b),
      meet = x.find((n) => y.includes(n));
    [x, y].forEach((l) => {
      for (let i = 0; l[i] !== meet; i++) done.add(l[i + 1] + l[i]);
    });
  };
  const ask = () => {
    [
      ['Approve', yes],
      ['Deny', no],
    ].forEach(([label, next]) => {
      const b = document.createElement('button');
      b.className = 'b' + (next === no ? ' inv' : ' go');
      b.textContent = label;
      b.onclick = () => {
        gate.replaceChildren();
        play(next);
      };
      gate.append(b);
    });
  };
  const play = (steps, i = 0) => {
    if (i >= steps.length) return;
    const [who, text, tone] = steps[i];
    if (who === 'gate') return ask();
    Object.values(node).forEach((n) => n.classList.remove('on'));
    travel(prev, who);
    prev = who;
    node[who].classList.add('on', 'been');
    link();
    write(node[who].firstChild.textContent + '.', text, tone);
    if (still) return play(steps, i + 1);
    timer = setTimeout(play, 850, steps, i + 1);
  };
  orders.forEach(([label, steps]) => {
    const b = document.createElement('button'),
      s = document.createElement('span');
    b.className = 'c';
    s.textContent = label;
    b.append(s);
    b.onclick = () => {
      clear();
      log.replaceChildren();
      node.ace.classList.add('been');
      write('Order.', label + '.');
      play(steps);
    };
    $('ao').append(b);
  });
  Object.entries(node).forEach(
    ([k, b]) =>
      (b.onclick = () => {
        clear();
        log.replaceChildren();
        b.classList.add('on');
        write(
          b.firstChild.textContent + '.',
          about[k].replace(new RegExp('^' + b.firstChild.textContent + ' (\\w)'), (m, c) => c.toUpperCase()),
        );
      }),
  );
  clear();
  write('Ready.', 'Pick an order, or tap an agent to see its job.');
  onSize(org, link);
}
