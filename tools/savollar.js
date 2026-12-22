#!/usr/bin/env node
/* Savollar banki: jurnaldagi lesson/item/answer kodlarini savol matniga bog'laydi (CSV, stdout).
   node tools/savollar.js > savollar.csv */
const fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..');
const read = f => fs.readFileSync(path.join(root, f), 'utf8');
/* quiz.js dagi hash bilan bir xil bo'lishi shart */
const hash = t => { let h = 5381; for (let i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); };
const itemId = (q, o) => hash(q + '\n' + o.slice().sort().join('\n'));
const ctx = vm.createContext({ console });
ctx.window = ctx;
const files = ['assets/js/km.js'].concat([...read('index.html').matchAll(/src="(content\/[^"?]+\.js|assets\/js\/(?:sheet|office)\.js)/g)].map(m => m[1]).filter(f => !/games-/.test(f)));
for (const f of files) {
  try { vm.runInContext(read(f), ctx, { filename: f }); }
  catch (e) { console.error('Yuklanmadi: ' + f + ' — ' + e.message); process.exitCode = 1; }
}
const KM = ctx.KM, cell = x => KM.csvCell(x), out = [['lesson', 'item', 'title', 'question', 'options', 'correct', 'option_ids'].join(',')];
const add = (lesson, title, quiz) => quiz.forEach(q => out.push([lesson, itemId(q[0], q[1]), title, q[0], q[1].join(' | '), hash(q[1][q[2]]), q[1].map(hash).join(' | ')].map(cell).join(',')));
KM.grades.concat(KM.tracks).forEach(g => g.lessons.forEach((l, i) => { const id = g.n + '-' + (i + 1); add('k' + id, l.t, (l.quiz || []).concat((KM.moreQuiz || {})[id] || [])); }));
KM.infGrades.forEach(g => g.lessons.forEach(l => add('i' + g.n + '-' + l.n, l.t, l.quiz || [])));
console.log(out.join('\n'));
