/* IRON DOME: five ports, live iptables rules. Accept rules come before the default drop so a live session is not cut off. */
{
  const { $, say, press } = KB;
  const lan = '192.168.5.0/24';
  const ports = [
    [22, 'Secure Shell', true],
    [23, 'Telnet', true],
    [80, 'Web', false],
    [443, 'Secure web', true],
    [3389, 'Remote desktop', false],
  ].map(([port, name, open]) => ({ port, name, open }));
  $('il').innerHTML = ports
    .map(
      (p) =>
        `<div class="ln"><button role="switch" aria-label="${p.port} ${p.name}, open"><span>${p.port} ${p.name}</span><span></span></button><div class="tr" aria-hidden="true"><s></s><s></s><s></s></div></div>`,
    )
    .join('');
  const rows = [...$('il').children];
  const verdict = (o) =>
    o(23)
      ? 'Telnet is open. It sends the username and password as plain text. In the lab I read both straight out of a Wireshark capture. Close it.'
      : !ports.some((p) => p.open)
        ? 'Everything is blocked. Sessions already open survive, but nobody can start a new one, and that includes you. Open Secure Shell.'
        : o(3389)
          ? 'Remote desktop is facing the internet. Attackers scan for it all day. Close it, or put it behind a private network.'
          : !o(22)
            ? 'Secure Shell is closed, so you cannot log in to manage the server. Open it for your own network.'
            : o(80) && !o(443)
              ? 'Web traffic is going out without encryption. Open 443 and send people there.'
              : 'Good. The default is deny, only what you chose gets in, and Secure Shell answers the local network only.';
  const show = () => {
    rows.forEach((r, i) => {
      const { open } = ports[i],
        b = r.firstElementChild;
      r.classList.toggle('open', open);
      b.setAttribute('aria-checked', open);
      b.lastElementChild.textContent = open ? 'Open' : 'Blocked';
    });
    say(
      $('iv'),
      verdict((n) => ports.find((p) => p.port === n).open),
    );
    $('ir').textContent = [
      'iptables -A INPUT -i lo -j ACCEPT',
      'iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT',
      'iptables -A INPUT -m conntrack --ctstate INVALID -j DROP',
      ...ports
        .filter((p) => p.open)
        .map(
          (p) =>
            `iptables -A INPUT -p tcp ${p.port === 22 ? `-s ${lan} ` : ''}--dport ${p.port} -m conntrack --ctstate NEW -j ACCEPT`,
        ),
      'iptables --policy INPUT DROP',
      '# IPv6 needs its own set in ip6tables',
    ].join('\n');
  };
  rows.forEach(
    (r, i) =>
      (r.firstElementChild.onclick = () => {
        ports[i].open = !ports[i].open;
        show();
      }),
  );
  $('ip').onclick = (e) => press(e.currentTarget, $('il').classList.toggle('still'));
  show();
}
