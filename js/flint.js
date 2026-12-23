/* FLINT: a pretend shell with two real files. Typed text is only ever written with textContent. */
{
  const { $ } = KB,
    out = $('term'),
    input = $('ti'),
    past = [];
  const files = {
    'kaizen.txt': {
      mode: 0o664,
      text: 'Kaizen means continuous improvement.\nEvery project, mistake, and lesson is another step forward.\n',
    },
    todolist: { mode: 0o664, text: '#!/bin/bash\necho "1. Learn  2. Build  3. Defend  4. Improve"\n' },
  };
  const result = '1. Learn  2. Build  3. Defend  4. Improve';
  let turn = 0,
    solved = false;
  const say = (text, cls) => {
    const d = document.createElement('div');
    d.textContent = text;
    if (cls) d.className = cls;
    out.append(d);
    out.scrollTop = out.scrollHeight;
  };
  const perms = (m) =>
    '-' + [6, 3, 0].map((s) => ((m >> s) & 4 ? 'r' : '-') + ((m >> s) & 2 ? 'w' : '-') + ((m >> s) & 1 ? 'x' : '-')).join('');
  const list = () => {
    const wide = out.clientWidth > 480;
    return (
      'total 8\n' +
      Object.entries(files)
        .map(([n, f]) => `${perms(f.mode)} 1 ace ace ${f.text.length} ${wide ? 'Mar  1  2024 ' : ''}${n}`)
        .join('\n')
    );
  };
  const file = (n) => {
    const k = (n || '').replace(/^\.\//, '');
    return Object.hasOwn(files, k) ? files[k] : undefined;
  };
  const chmod = (mode, name) => {
    const f = file(name);
    if (!mode || !name) return 'chmod: missing operand';
    if (!f) return `chmod: cannot access '${name}': No such file or directory`;
    if (/^0?[0-7]{3}$/.test(mode)) {
      f.mode = parseInt(mode, 8);
      return '';
    }
    const parts = mode.split(',').map((p) => /^([ugoa]*)([+=-])([rwx]*)$/.exec(p));
    if (parts.includes(null)) return `chmod: invalid mode: '${mode}'`;
    parts.forEach(([, who, op, what]) => {
      const bits = [...what].reduce((a, c) => a | { r: 4, w: 2, x: 1 }[c], 0);
      [...(!who || who.includes('a') ? 'ugo' : who)].forEach((c) => {
        const s = { u: 6, g: 3, o: 0 }[c];
        if (op === '-') f.mode &= ~(bits << s);
        else f.mode = (op === '=' ? f.mode & ~(7 << s) : f.mode) | (bits << s);
      });
    });
    return '';
  };
  const commands = {
    help: () => 'ls -l, cat, chmod, ./todolist, bash, whoami, id, pwd, uname -a, echo, history, clear',
    ls: (a) => (a.some((x) => /^-\w*l/.test(x)) ? list() : Object.keys(files).join('  ')),
    cat: ([n]) => (!n ? 'cat: name a file' : file(n) ? file(n).text.trimEnd() : `cat: ${n}: No such file or directory`),
    chmod: ([m, n]) => chmod(m, n),
    bash: ([n]) =>
      !n
        ? ''
        : !file(n)
          ? `bash: ${n}: No such file or directory`
          : file(n) === files.todolist
            ? result
            : `${n}: line 1: Kaizen: command not found`,
    whoami: () => 'ace',
    id: () => 'uid=1000(ace) gid=1000(ace) groups=1000(ace)',
    pwd: () => '/home/ace',
    cd: () => '',
    date: () => new Date().toString(),
    uname: (a) => (a.length ? 'Linux kaizenbyte 5.15.0-generic x86_64 GNU/Linux' : 'Linux'),
    echo: (a) => a.join(' ').replace(/^(["'])(.*)\1$/, '$2'),
    history: () => past.map((c, i) => `${i + 1}  ${c}`).join('\n'),
    sudo: () => 'ace is not in the sudoers file. This incident will be reported.',
    rm: () => 'rm: this demo keeps its files',
  };
  commands.sh = commands.bash;
  const run = (raw) => {
    const text = raw.trim().replace(/\s+/g, ' ');
    say('ace$ ' + text, 'in1');
    if (!text) return;
    past.push(text);
    turn = past.length;
    const [name, ...args] = text.split(' ');
    if (name === 'clear') return out.replaceChildren();
    if (name === './todolist') {
      if (!(files.todolist.mode & 0o100)) return say('bash: ./todolist: Permission denied');
      say(result);
      if (!solved) {
        solved = true;
        say('It runs. The x in the permissions means execute.', 'ok');
      }
      return;
    }
    const reply = Object.hasOwn(commands, name)
      ? commands[name](args)
      : name.startsWith('./')
        ? `bash: ${name}: No such file or directory`
        : `bash: ${name}: command not found`;
    if (reply) say(reply);
  };
  $('tf').onsubmit = (e) => {
    e.preventDefault();
    run(input.value);
    input.value = '';
  };
  input.onkeydown = (e) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    turn = KB.clamp(turn + (e.key === 'ArrowUp' ? -1 : 1), 0, past.length);
    input.value = past[turn] || '';
  };
  ['chmod +x todolist', './todolist', 'ls -l', 'cat kaizen.txt'].forEach((c) => {
    const b = document.createElement('button'),
      s = document.createElement('span');
    b.className = 'c';
    s.textContent = c;
    b.append(s);
    b.onclick = () => run(c);
    $('chips').append(b);
  });
  run('ls -l');
  run('./todolist');
}
