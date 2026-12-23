/* Bilim modeli: Elo (research/kt/models.py dagi Elo bilan bir xil formula).
   P(to'g'ri) = g + (1 - g) * sigmoid(o'quvchi + o'quvchining shu darsdagi darajasi - savol qiyinligi), g = 1 / variantlar soni.
   Har javobdan keyin uchala baho K * (natija - P) ga siljiydi, K = k / (1 + decay * oldingi kuzatuvlar soni).
   Parametrlar ASSISTments 2009-2010 ochiq ma'lumotida tanlangan; maktab ma'lumoti yig'ilgach qayta tanlanadi. */
(function (root) {
  const DEF = { kUser: .5, kSkill: .4, kItem: .4, decay: .06, start: 0 };
  const sig = x => 1 / (1 + Math.exp(-x));

  /* rows: [{u, l, i, c, g}] vaqt tartibida (u o'quvchi, l dars, i savol, c 1/0, g tasodifan topish ehtimoli).
     pred: har javobning o'zidan OLDINGI ma'lumot bilan hisoblangan ehtimoli */
  function run(rows, opt) {
    const o = Object.assign({}, DEF, opt), U = new Map(), S = new Map(), I = new Map(), byLesson = new Map(), pred = [];
    const get = (m, k, v) => { let x = m.get(k); if (!x) m.set(k, x = { v, n: 0 }); return x; };
    const sk = (u, l) => u + '|' + l, ik = (l, i) => l + '/' + i;
    const step = (x, k, e) => { x.v += k / (1 + o.decay * x.n) * e; x.n++; };
    for (const r of rows) {
      const key = ik(r.l, r.i), g = r.g || 0;
      const u = get(U, r.u, 0), s = get(S, sk(r.u, r.l), 0), i = get(I, key, o.start);
      if (!i.n) { i.g = g; if (!byLesson.has(r.l)) byLesson.set(r.l, []); byLesson.get(r.l).push(i); }
      const p = g + (1 - g) * sig(u.v + s.v - i.v), e = r.c - p;
      pred.push(p); step(u, o.kUser, e); step(s, o.kSkill, e); step(i, o.kItem, -e);
    }
    return {
      pred,
      /* Shu darsning o'rtacha savoliga birinchi urinishda to'g'ri javob berish ehtimoli */
      mastery(u, l) {
        const it = byLesson.get(l); if (!it) return null;
        const t = (U.get(u) || { v: 0 }).v + (S.get(sk(u, l)) || { v: 0 }).v;
        return it.reduce((a, i) => a + i.g + (1 - i.g) * sig(t - i.v), 0) / it.length;
      },
      difficulty: (l, i) => { const x = I.get(ik(l, i)); return x ? x.v : null; }
    };
  }

  /* ROC ostidagi yuza (teng baholar yarim hisoblanadi). Ikkala natija ham bo'lmasa null */
  function auc(y, p) {
    const ix = p.map((_, i) => i).sort((a, b) => p[a] - p[b]); let pos = 0, sum = 0;
    for (let i = 0; i < ix.length;) {
      let j = i, hit = 0; while (j < ix.length && p[ix[j]] === p[ix[i]]) hit += y[ix[j++]] ? 1 : 0;
      pos += hit; sum += hit * (i + 1 + j) / 2; i = j;
    }
    const neg = y.length - pos;
    return pos && neg ? (sum - pos * (pos + 1) / 2) / (pos * neg) : null;
  }

  const M = { run, auc, DEF };
  if (typeof module !== 'undefined' && module.exports) module.exports = M; else root.KM.bilimModel = M;
})(typeof window !== 'undefined' ? window : globalThis);
