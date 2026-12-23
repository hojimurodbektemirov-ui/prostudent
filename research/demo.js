/* Public English demo. Uses the production model (assets/js/bilim-model.js). No network requests, nothing is stored. */
(function () {
  const M = KM.bilimModel, $ = id => document.getElementById(id), G = 1 / 3, LOW = .6;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct = x => Math.round(x * 100) + '%';
  const seeded = z => () => { z = (z + 0x6D2B79F5) >>> 0; let t = z; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };

  /* [difficulty, question, code, correct, wrong, wrong] */
  const BANK = {
    Variables: [
      [-2, 'What does this print?', 'print(2 + 3)', '5', '23', '2 + 3'],
      [-1.1, 'Which line stores 7 in a variable called n?', '', 'n = 7', '7 = n', 'n == 7'],
      [-.3, 'What does this print?', 'print("2" + "3")', '23', '5', 'An error'],
      [.4, 'In Python 3, what is the type of 7 / 2?', '', 'float', 'int', 'str'],
      [1.2, 'What does this print?', 'x = 5\ny = x\nx = 8\nprint(y)', '5', '8', 'An error'],
      [1.9, 'What does this print?', 'print(7 // 2 * 2 + 7 % 2)', '7', '6', '8']],
    Conditions: [
      [-1.9, 'Which operator checks that two values are equal?', '', '==', '=', '!='],
      [-1, 'What does this print?', 'x = 4\nif x > 3:\n    print("A")\nelse:\n    print("B")', 'A', 'B', 'A and B'],
      [-.2, 'When does an else block run?', '', 'When the condition is false', 'Always', 'When the condition is true'],
      [.5, 'What does this print?', 'x = 10\nif x > 5:\n    print("A")\nelif x > 8:\n    print("B")', 'A', 'B', 'A and B'],
      [1.2, 'What does this print?', 'print(not (3 > 2 and 1 > 2))', 'True', 'False', 'An error'],
      [1.9, 'What does this print?', 'print(0 or "a")', 'a', 'True', '0']],
    Loops: [
      [-1.8, 'How many times is Hi printed?', 'for i in range(3):\n    print("Hi")', '3', '2', '4'],
      [-.9, 'Which numbers does range(4) produce?', '', '0, 1, 2, 3', '1, 2, 3, 4', '0, 1, 2, 3, 4'],
      [-.1, 'How many times does this loop run?', 'for i in range(2, 6):\n    print(i)', '4', '5', '6'],
      [.6, 'What does this print?', 's = 0\nfor i in range(1, 4):\n    s += i\nprint(s)', '6', '10', '3'],
      [1.3, 'What does this print?', 'n = 10\nwhile n > 0:\n    n -= 3\nprint(n)', '-2', '0', '1'],
      [2, 'How many stars are printed?', 'for i in range(3):\n    for j in range(i):\n        print("*")', '3', '9', '6']],
    Lists: [
      [-1.9, 'What is a[0]?', 'a = [4, 5, 6]', '4', '5', '6'],
      [-1, 'What does this print?', 'print(len([3, 1, 2]))', '3', '2', '6'],
      [-.2, 'What does a.append(9) do?', '', 'Adds 9 to the end of a', 'Adds 9 to the start of a', 'Replaces the last item with 9'],
      [.5, 'What is a[-1]?', 'a = [4, 5, 6]', '6', '4', 'An error'],
      [1.2, 'What does this print?', 'print([1, 2, 3, 4][1:3])', '[2, 3]', '[1, 2, 3]', '[2, 3, 4]'],
      [1.9, 'What does this print?', 'a = [1, 2]\nb = a\nb.append(3)\nprint(a)', '[1, 2, 3]', '[1, 2]', '[3]']],
    Functions: [
      [-1.7, 'Which keyword defines a function?', '', 'def', 'func', 'return'],
      [-.8, 'What does this print?', 'def f(x):\n    return x * 2\nprint(f(4))', '8', '4', '42'],
      [-.1, 'What does return do?', '', 'Ends the function and gives back a value', 'Prints a value', 'Starts the function again'],
      [.6, 'What is y?', 'def f(x):\n    print(x)\ny = f(3)', 'None', '3', 'An error'],
      [1.2, 'What does this print?', 'def f(a, b=2):\n    return a + b\nprint(f(3))', '5', '3', 'An error'],
      [2, 'What does this print?', 'x = 1\ndef f():\n    x = 5\nf()\nprint(x)', '1', '5', 'An error']]
  };
  const T = Object.keys(BANK), N = 30;

  /* ---------- Live learner ---------- */
  let L, used, cur, rnd, before, score;
  function reset() {
    L = M.learner(new Map(T.map(t => [t, BANK[t].map((q, i) => ({ i: String(i), g: G, d: q[0] }))])));
    used = []; score = 0; rnd = seeded(Math.floor(Math.random() * 1e9)); next();
  }
  function next() {
    before = null; const c = M.choose(L, used, 0, rnd);
    if (!c) { cur = null; draw(); return; }
    const q = BANK[c.l][+c.i], o = [3, 4, 5].map(k => q[k]);
    for (let i = 2; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }
    cur = { c, q, o, pick: null, m: L.mastery(c.l) }; draw();
  }
  function answer(text) {
    if (!cur || cur.pick != null) return;
    cur.pick = text; const ok = text === cur.q[3]; score += ok; used.push(cur.c);
    before = shape(cur.c.l); L.update(cur.c.l, cur.c.i, ok ? 1 : 0, 0); draw();
  }
  /* The model exposes predictions per question, so ability in a topic is recovered from one of them */
  function shape(t) { const p = L.p(t, '0'), s = (p - G) / (1 - G); return BANK[t][0][0] + Math.log(s / (1 - s)); }
  const P = (th, d) => G + (1 - G) / (1 + Math.exp(d - th));

  function draw() {
    const box = $('qa');
    if (!cur) box.innerHTML = '<p class="q">All 30 questions answered</p><p>' + score + ' of 30 were correct. Start over to see how different answers change the path.</p>';
    else {
      const { c, q, o, pick } = cur, done = pick != null, ok = pick === q[3];
      box.innerHTML = '<div class="meta"><span>' + esc(c.l) + '</span><span>Question ' + (used.length + (done ? 0 : 1)) + '</span></div><p class="q">' + esc(q[1]) + '</p>' + (q[2] ? '<pre>' + esc(q[2]) + '</pre>' : '') +
        o.map(t => '<button type="button" class="opt' + (done && t === q[3] ? ' right' : done && t === pick ? ' wrong' : '') + '"' + (done ? ' disabled' : '') + '>' + esc(t) + (done && t === q[3] ? ' ✓' : done && t === pick ? ' ✗' : '') + '</button>').join('') +
        (done ? '<p class="fb" role="status"><b class="' + (ok ? 'r">Correct.' : 'w">Not correct.') + '</b> Estimate for ' + esc(c.l.toLowerCase()) + ': ' + pct(cur.m) + ' before, ' + pct(L.mastery(c.l)) + ' now.</p><button type="button" class="go">Next question</button>' : '');
      box.querySelectorAll('.opt').forEach((b, i) => { b.onclick = () => { answer(o[i]); const g = box.querySelector('.go'); if (g) g.focus({ preventScroll: true }); }; });
      const g = box.querySelector('.go'); if (g) g.onclick = () => { next(); box.focus({ preventScroll: true }); };
    }
    curve();
    $('topics').innerHTML = T.map(t => { const m = L.mastery(t); return '<li' + (cur && cur.c.l === t ? ' class="on"' : '') + '><span>' + t + '</span><span class="t"><i style="width:' + pct(m) + '"></i></span><span>' + pct(m) + '</span></li>'; }).join('');
  }
  function curve() {
    const t = cur ? cur.c.l : T[0], th = shape(t), W = Math.max(300, $('curve').clientWidth || 520), H = 250, l = 42, r = 12, b = 42, top = 14;
    const X = d => l + (d + 3) / 6 * (W - l - r), Y = p => top + (1 - p) * (H - top - b), path = a => Array.from({ length: 61 }, (_, i) => (i ? 'L' : 'M') + X(-3 + i / 10).toFixed(1) + ' ' + Y(P(a, -3 + i / 10)).toFixed(1)).join('');
    const isUsed = i => used.some(u => u.l === t && u.i === String(i));
    $('cap').innerHTML = !cur ? 'No questions are left to choose.' : before != null ? 'The curve moved from the dashed to the solid line: the model now expects a ' + (th > before ? 'higher' : 'lower') + ' chance of success on every question in this topic.'
      : '<b>' + esc(t) + '</b> was chosen ' + (used.length ? 'because it has the lowest estimate (' + pct(cur.m) + ') after the mixing penalty' : 'first because it starts with a slightly lower estimate than the others') + '. Among its unused questions, this one has a predicted chance of success of <b>' + pct(cur.c.p) + '</b>, among the closest to 75%.';
    $('curve').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="Predicted chance of success against question difficulty for ' + esc(t) + '">' +
      [0, .25, .5, .75, 1].map(p => '<line class="ax" x1="' + l + '" x2="' + (W - r) + '" y1="' + Y(p) + '" y2="' + Y(p) + '"/><text x="' + (l - 8) + '" y="' + (Y(p) + 4) + '" text-anchor="end">' + pct(p) + '</text>').join('') +
      '<rect class="tg" x="' + l + '" y="' + Y(.8) + '" width="' + (W - l - r) + '" height="' + (Y(.7) - Y(.8)) + '"/><text x="' + (W - r - 6) + '" y="' + (Y(.75) + 4) + '" text-anchor="end">target</text>' +
      (before != null ? '<path class="old" d="' + path(before) + '"/>' : '') + '<path class="ln" d="' + path(th) + '"/>' +
      BANK[t].map((q, i) => { const now = cur && cur.c.i === String(i), x = X(q[0]), y = Y(P(th, q[0])); return '<g><title>' + esc(q[1]) + ' Predicted: ' + pct(P(th, q[0])) + (isUsed(i) ? ' (already asked)' : '') + '</title><circle cx="' + x + '" cy="' + y + '" r="14" fill="transparent"/><circle class="dot' + (now ? ' now' : isUsed(i) ? ' used' : '') + '" cx="' + x + '" cy="' + y + '" r="' + (now ? 8 : 5) + '"/>' + (now ? '<text class="cur" x="' + (x + 12) + '" y="' + (y - 11) + '">' + pct(P(th, q[0])) + '</text>' : '') + '</g>'; }).join('') +
      '<text x="' + l + '" y="' + (H - 12) + '">easier</text><text x="' + ((l + W - r) / 2) + '" y="' + (H - 12) + '" text-anchor="middle">question difficulty</text><text x="' + (W - r) + '" y="' + (H - 12) + '" text-anchor="end">harder</text></svg>';
  }
  $('sim').onclick = () => {
    const ab = { Variables: 1.2, Conditions: 1, Loops: -1.3, Lists: -1.1, Functions: .9 };
    reset();
    for (let k = 0; k < 10 && cur; k++) { const { c, q } = cur; answer(rnd() < P(ab[c.l], q[0]) ? q[3] : q[4]); if (k < 9) next(); }
    const s = used, w = s.filter(x => ab[x.l] < 0).length;
    $('simnote').textContent = w + ' of these ' + s.length + ' questions came from loops and lists, the two weak topics. Random choice would give about ' + Math.round(s.length * .4) + '.' + ' The model started with no history, so it first had to find them.';
  };
  $('reset').onclick = () => { reset(); $('simnote').textContent = 'The simulated student is good at most topics but weak at loops and lists.'; };
  let w0 = 0; window.addEventListener('resize', () => { if (innerWidth !== w0) { w0 = innerWidth; curve(); } });

  /* ---------- Simulated class ---------- */
  (function () {
    const r = seeded(20), nrm = () => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r()), S = 14, rows = [];
    const ab = Array.from({ length: S }, () => { const a = .5 + nrm() * .9; return T.map(() => a + nrm() * .9); });
    T.forEach((t, k) => { for (let u = 0; u < S; u++) { const part = r() < .1 ? 2 : 6; BANK[t].slice(0, part).forEach((q, i) => rows.push({ u, l: t, i: String(i), g: G, c: r() < P(ab[u][k], q[0]) ? 1 : 0 })); } });
    const m = M.run(rows), of = (u, t) => rows.filter(x => x.u === u && x.l === t);
    const st = Array.from({ length: S }, (_, u) => { const v = T.map(t => ({ t, n: of(u, t).length, ok: of(u, t).reduce((a, x) => a + x.c, 0), p: m.mastery(u, t) })); return { u, v, avg: v.reduce((a, x) => a + x.p, 0) / v.length }; }).sort((a, b) => a.avg - b.avg);
    $('class').innerHTML = '<thead><tr><th scope="col">Student</th>' + T.map(t => '<th scope="col">' + t + '</th>').join('') + '</tr></thead><tbody>' + st.map((s, k) => '<tr><th scope="row">Student ' + (k + 1) + '</th>' + s.v.map((x, j) => { const few = x.n < 3; return '<td><button type="button" data-k="' + k + '" data-j="' + j + '" aria-pressed="false" class="' + (!few && Math.round(x.p * 100) / 100 < LOW ? 'low' : '') + '" aria-label="Student ' + (k + 1) + ', ' + x.t + ': ' + (few ? 'too few answers' : pct(x.p)) + '">' + (few ? '–' : pct(x.p)) + '</button></td>'; }).join('') + '</tr>').join('') + '</tbody>';
    $('class').onclick = ev => {
      const b = ev.target.closest('button'); if (!b) return; const x = st[+b.dataset.k].v[+b.dataset.j];
      $('class').querySelectorAll('[aria-pressed=true]').forEach(y => y.setAttribute('aria-pressed', 'false')); b.setAttribute('aria-pressed', 'true');
      $('cell').textContent = 'Student ' + (+b.dataset.k + 1) + ', ' + x.t.toLowerCase() + ': ' + x.ok + ' of ' + x.n + ' correct at the first attempt' + (x.n < 3 ? ', too few answers for an estimate.' : ', estimate ' + pct(x.p) + '.');
    };
    let worst = null; T.forEach(t => BANK[t].forEach((q, i) => { const a = rows.filter(x => x.l === t && x.i === String(i)), ok = a.reduce((s, x) => s + x.c, 0); if (a.length >= 5 && (!worst || ok / a.length < worst.ok / worst.n)) worst = { t, q, ok, n: a.length }; }));
    $('hard').innerHTML = 'The teacher also sees the questions most students get wrong, with the most common wrong answer. In this class the hardest is in ' + worst.t.toLowerCase() + ', answered correctly by ' + worst.ok + ' of ' + worst.n + ' students: <code>' + esc((worst.q[2] || worst.q[1]).replace(/\n */g, '; ')) + '</code>';
  })();

  /* ---------- Results: research/results/assist09.json ---------- */
  (function () {
    const R = [['Overall mean', .500, .000, .642], ['Skill mean', .629, .005, .617], ['Question mean', .688, .007, .590], ['BKT', .722, .007, .567], ['Elo, difficulty per skill', .732, .007, .558], ['Elo, difficulty per question (used here)', .765, .006, .536]];
    const x = v => (v - .5) / .3 * 100;
    $('res').innerHTML = '<thead><tr><th scope="col">Model</th><th scope="col" class="pl">AUC, from 0.5 to 0.8</th><th scope="col" class="num">AUC</th><th scope="col" class="num">Log loss</th></tr></thead><tbody>' + R.map((r, i) => '<tr' + (i === 5 ? ' class="best"' : '') + '><th scope="row"' + (i === 5 ? '' : ' style="font-weight:400"') + '>' + r[0] + '</th><td class="pl"><svg aria-hidden="true"><line class="ax" x1="0" x2="100%" y1="17" y2="17"/>' + (r[2] ? '<line x1="' + x(r[1] - r[2]) + '%" x2="' + x(r[1] + r[2]) + '%" y1="17" y2="17" stroke="var(--blue)" stroke-width="2"/>' : '') + '<circle cx="' + x(r[1]) + '%" cy="17" r="5" fill="var(--blue)"/></svg></td><td>' + r[1].toFixed(3) + '</td><td>' + r[3].toFixed(3) + '</td></tr>').join('') + '</tbody>';
  })();
  reset();
})();
