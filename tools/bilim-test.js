#!/usr/bin/env node
/* Bilim modeli testlari: node tools/bilim-test.js */
const assert = require('assert'), path = require('path');
const M = require(path.join(__dirname, '../assets/js/bilim-model.js'));
/* 1. Bitta qadam qo'lda: P = 1/3 + 2/3 * 0.5 = 2/3, xato e = 1/3 */
let m = M.run([{ u: 0, l: 'a', i: 'x', c: 1, g: 1 / 3 }]);
assert(Math.abs(m.pred[0] - 2 / 3) < 1e-12);
assert(Math.abs(m.difficulty('a', 'x') + .4 / 3) < 1e-12);
const t = .5 / 3 + .4 / 3 + .4 / 3;
assert(Math.abs(m.mastery(0, 'a') - (1 / 3 + 2 / 3 / (1 + Math.exp(-t)))) < 1e-12);
assert.strictEqual(m.mastery(0, 'yoq'), null);
/* 2. AUC: qo'pol hisob bilan bir xil, teng baholar ham */
const y = [1, 0, 1, 1, 0, 0, 1], p = [.9, .5, .5, .4, .4, .1, .7];
let w = 0, n = 0; y.forEach((a, i) => y.forEach((b, j) => { if (a && !b) { n++; w += p[i] > p[j] ? 1 : p[i] === p[j] ? .5 : 0; } }));
assert(Math.abs(M.auc(y, p) - w / n) < 1e-12); assert.strictEqual(M.auc([1, 1], [.1, .2]), null);
/* 3. Sun'iy sinf: kuchli o'quvchi kuchsizdan, oson savol qiyinidan farqlanadi; bashorat kelajakka qaramaydi */
let z = 1; const r = () => (z = (z * 16807) % 2147483647) / 2147483647, rows = [];
for (let i = 0; i < 40; i++) for (let u = 0; u < 20; u++) rows.push({ u, l: 'l' + i % 4, i: 'q' + i, g: 1 / 3, c: r() < 1 / 3 + 2 / 3 / (1 + Math.exp((i % 2 ? 1.5 : -1.5) - (u < 10 ? -1.5 : 1.5))) ? 1 : 0 });
m = M.run(rows); const avg = f => { const v = [...Array(20).keys()].filter(f).map(u => m.mastery(u, 'l0')); return v.reduce((a, b) => a + b) / v.length; };
assert(avg(u => u >= 10) - avg(u => u < 10) > .2);
let hard = 0, easy = 0; for (let i = 0; i < 40; i++) i % 2 ? hard += m.difficulty('l' + i % 4, 'q' + i) : easy += m.difficulty('l' + i % 4, 'q' + i);
assert(hard > easy + 20 * .8); assert(M.auc(rows.map(x => x.c), m.pred) > .7);
assert.deepStrictEqual(M.run(rows.slice(0, 300)).pred, m.pred.slice(0, 300));
console.log('Bilim modeli: hamma test o\'tdi');

/* 4. Moslashuvchan mashq */
assert(M.difficulty(50, 10, 1 / 3) > M.difficulty(50, 45, 1 / 3) + 2); assert(Math.abs(M.difficulty(0, 0, 1 / 3)) < 1e-9);
const LS = 6, IT = 12, G = 1 / 3, dif = Array.from({ length: LS }, () => Array.from({ length: IT }, (_, i) => (i - 5.5) / 3));
function session(ab, skills, policy) {
  const les = new Map(dif.map((d, l) => ['l' + l, d.map((x, i) => ({ i: 'q' + i, g: G, d: x }))])), L = M.learner(les);
  const ans = (l, i) => r() < G + (1 - G) / (1 + Math.exp(dif[+l.slice(1)][+i.slice(1)] - ab - skills[+l.slice(1)])) ? 1 : 0;
  dif.forEach((_, l) => { for (let i = l % 2; i < IT; i += 2) L.update('l' + l, 'q' + i, ans('l' + l, 'q' + i), 0); });
  const used = []; let ok = 0, weak = 0;
  for (let k = 0; k < 10; k++) {
    const c = policy === 'adapt' ? M.choose(L, used, 30 * 86400, r) : (() => { let x; do x = { l: 'l' + Math.floor(r() * LS), i: 'q' + Math.floor(r() * IT) }; while (used.some(y => y.l === x.l && y.i === x.i)); return x; })();
    assert(!used.some(y => y.l === c.l && y.i === c.i), 'savol takrorlandi');
    const a = ans(c.l, c.i); ok += a; if (skills[+c.l.slice(1)] < 0) weak++; used.push(c); L.update(c.l, c.i, a, 30 * 86400);
  }
  return { ok: ok / 10, weak: weak / 10 };
}
const sk = [-1.5, .5, .5, -1.5, .5, .5], sim = (ab, p) => { let o = 0, k = 0; for (let i = 0; i < 400; i++) { const x = session(ab, sk, p); o += x.ok; k += x.weak; } return { togri: +(o / 400).toFixed(2), zaif: +(k / 400).toFixed(2) }; };
const tab = {}; for (const ab of [-1, 0, 1, 2]) tab['daraja ' + ab] = { mos: sim(ab, 'adapt'), tasodifiy: sim(ab, 'rand') };
for (const x of Object.values(tab)) assert(x.mos.zaif > x.tasodifiy.zaif + .1, 'zaif mavzuga yo\'naltirmadi');
{ const L = M.learner(new Map([['a', [{ i: 'x', g: G, d: 0 }]]])); assert(M.choose(L, [], 0).i === 'x'); assert.strictEqual(M.choose(L, [{ l: 'a', i: 'x' }], 0), null); }
console.log('Moslashuvchan mashq: hamma test o\'tdi (sun\'iy o\'quvchilar: to\'g\'ri ulushi, zaif mavzudan savollar ulushi)'); console.log(JSON.stringify(tab, null, 1).replace(/\n {2,}/g, ' '));
