/* IELTS bo'limi (#ielts): Speaking Cue Card (yozib olish + tahlil), Writing Checker, Reading va Listening mini-testlari,
   Band kalkulyatori (maqsadga yo'l bilan) va 4 haftalik IELTS reja (missiyalar).
   Baholash brauzerda, qoidalar asosida — taxminiy. Natijalar: KM.store.s.ielts (server bilan sinxron). */
(function () {
  const e = KM.esc, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const D = () => KM.IELTS;
  const I = () => { const s = KM.store.s; const x = s.ielts = s.ielts || {}; x.res = x.res || []; x.manual = x.manual || {}; return x; };
  const today = () => new Date().toDateString();

  /* ---------- Band hisoblari ---------- */
  const L_TABLE = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]];
  const R_TABLE = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4], [8, 3.5], [6, 3], [4, 2.5], [0, 0]];
  const tbl = k => k === 'listening' ? L_TABLE : R_TABLE;
  const rawToBand = (raw, k) => tbl(k).find(([m]) => raw >= m)[1];
  const rawForBand = (b, k) => { const r = tbl(k).slice().reverse().find(([, x]) => x >= b); return r ? r[0] : null; };
  function overall(bands) { const a = bands.reduce((s, b) => s + b, 0) / bands.length, w = Math.floor(a), f = a - w; return f < .25 ? w : f < .75 ? w + .5 : w + 1; }
  function bandsNeeded(target, known) {
    const sk = ['listening', 'reading', 'writing', 'speaking'], free = sk.filter(s => known[s] == null);
    if (!free.length) return overall(sk.map(s => known[s])) >= target ? {} : null;
    for (let b = 1; b <= 9; b += .5) if (overall(sk.map(s => known[s] != null ? known[s] : b)) >= target) return Object.fromEntries(free.map(s => [s, b]));
    return null;
  }
  const half = v => Math.max(3, Math.min(8.5, Math.round(v * 2) / 2));

  /* ---------- Writing Checker (qoidalar asosida) ---------- */
  const LINKERS = ['however', 'moreover', 'furthermore', 'in addition', 'therefore', 'for example', 'for instance', 'on the other hand', 'in conclusion', 'firstly', 'secondly', 'finally', 'although', 'because', 'while', 'whereas', 'as a result', 'in my opinion', 'to sum up', 'consequently', 'overall', 'in contrast'];
  const ERRORS = [
    [/\bchilds\b/gi, 'children', 'Ko\'plik shakli: child → children.'],
    [/\bpeoples\b/gi, 'people', '"people" o\'zi ko\'plik.'],
    [/\bmore (better|easier|bigger|faster|cheaper)\b/gi, null, 'Qiyosiy darajada "more" ortiqcha.'],
    [/\b(he|she|it) (have|do|go|want|make|use)\b/gi, null, 'He/she/it bilan fe\'lga -s qo\'shiladi (has, does, goes…).', /\b(does|did|do|can|could|will|would|should|shall|may|might|must|let|lets|make|makes|help|helps|to|see|watch|hear)\s+$/i],
    [/\b(don't|doesn't|didn't) (has|does|goes|wants)\b/gi, null, 'do/does/did dan keyin fe\'lning asosiy shakli.'],
    [/\binformations\b/gi, 'information', '"information" sanalmaydi.'],
    [/\badvices\b/gi, 'advice', '"advice" sanalmaydi.'],
    [/\bhomeworks\b/gi, 'homework', '"homework" sanalmaydi.'],
    [/\bmore and more\s+more\b/gi, 'more and more', 'Takror.'],
    [/\bi\b(?=[\s,.'])/g, 'I', '"I" doim katta harf bilan.'],
    [/\ba (?!uni|use|usu|uti|ure|eu|one\b|once)(?=[aeiou]\w)/gi, 'an', 'Unli tovushdan oldin "an".'],
    [/\bpeople is\b/gi, 'people are', '"people" ko\'plik: are.'],
    [/\bdepend of\b/gi, 'depend on', 'depend + on.'],
    [/\bdiscuss about\b/gi, 'discuss', '"discuss" dan keyin about kerak emas.']
  ];
  /* Birinchi haqiqiy xatoni topish: skip — oldingi so'z (masalan "Does it have", "Can she go") bo'lsa, bu xato emas. */
  const findErr = (text, re, skip) => { const g = new RegExp(re.source, re.flags.includes('g') ? re.flags : re.flags + 'g'); let m; while ((m = g.exec(text))) { if (!skip || !skip.test(text.slice(Math.max(0, m.index - 12), m.index))) return m; } return null; };
  const fixOf = (re, m, good) => {
    if (good) return m[0][0] === m[0][0].toUpperCase() && good !== 'I' ? good[0].toUpperCase() + good.slice(1) : good;
    const s = m[0];
    if (/^more /i.test(s)) return s.replace(/^more /i, '');
    if (/^(he|she|it) /i.test(s)) { const [p, v] = s.split(' '); return p + ' ' + ({ have: 'has', do: 'does', go: 'goes' }[v.toLowerCase()] || v + 's'); }
    if (/n't/.test(s)) { const [a, v] = s.split(' '); return a + ' ' + ({ has: 'have', does: 'do', goes: 'go', wants: 'want' }[v.toLowerCase()] || v); }
    return s;
  };
  const BASIC = ['good', 'bad', 'very', 'thing', 'things', 'big', 'nice', 'a lot', 'many'];
  function reviewWriting(text, w) {
    const words = text.trim() ? text.trim().split(/\s+/) : [], n = words.length, lower = text.toLowerCase(), min = w.min;
    const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim()).length;
    const linkers = LINKERS.filter(l => new RegExp('\\b' + l + '\\b').test(lower));
    const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 2);
    const avgLen = sentences.length ? n / sentences.length : 0;
    const uniq = new Set(words.map(x => x.toLowerCase().replace(/[^a-z']/g, ''))).size, ttr = n ? uniq / n : 0;
    const mistakes = [];
    ERRORS.forEach(([re, good, why, skip]) => { const m = findErr(text, re, skip); if (m) mistakes.push({ bad: m[0], good: fixOf(re, m, good), why }); });
    const overused = BASIC.map(b => ({ b, c: (lower.match(new RegExp('\\b' + b + '\\b', 'g')) || []).length })).filter(x => x.c >= 3);
    const t1 = w.task === 'Task 1';
    const trendWords = ['increase', 'increased', 'rose', 'fell', 'decrease', 'decreased', 'declined', 'peak', 'remained', 'doubled', 'stable', 'gradually', 'sharply', 'slightly'].filter(x => lower.includes(x)).length;
    const hasNums = (text.match(/\d+\s?%|\d+ per ?cent/g) || []).length;
    const tr = half(4 + Math.min(n / min, 1) * 2.5 + (t1 ? Math.min(trendWords, 4) * .2 + (hasNums >= 3 ? .5 : 0) + (/overall|in general/.test(lower) ? .5 : 0) : (/opinion|believe|agree|i think/.test(lower) ? .5 : 0) + (/in conclusion|to sum up/.test(lower) ? .3 : 0)) - (n < min * .6 ? 1 : 0));
    const cc = half(4 + Math.min(linkers.length, 6) * .4 + (paragraphs >= (t1 ? 3 : 4) ? 1 : paragraphs >= 3 ? .5 : 0));
    const lr = half(4 + ttr * 5 - overused.length * .5 + (t1 ? Math.min(trendWords, 4) * .1 : 0));
    const gra = half(6.5 - mistakes.length * .5 + (avgLen > 14 ? .5 : 0) - (avgLen < 8 ? .5 : 0) + (/\bwhich\b|\balthough\b|\bif\b/.test(lower) ? .3 : 0));
    let o = Math.round((tr + cc + lr + gra) / 4 * 2) / 2;
    if (n < min * .6) o = Math.min(o, 5); else if (n < min) o = Math.min(o, 6);
    const tips = [];
    if (n < min) tips.push('Kamida ' + min + ' so\'z kerak — hozir ' + n + ' ta. So\'z yetmasa Task Response bahosi tushadi.');
    if (t1 && !/overall|in general/.test(lower)) tips.push('Task 1 da "Overall, …" bilan umumiy tendensiyani yozing — bu eng muhim jumla.');
    if (t1 && hasNums < 3) tips.push('Grafikdan aniq raqamlar keltiring (masalan, "rose from 12% to 61%").');
    if (!t1 && paragraphs < 4) tips.push('4 xatboshi: kirish, 2 ta asosiy fikr, xulosa. Xatboshilar orasida bo\'sh qator qoldiring.');
    if (linkers.length < 4) tips.push('Ko\'proq bog\'lovchi: However, Moreover, As a result, In contrast…');
    overused.forEach(x => tips.push('"' + x.b + '" ' + x.c + ' marta — sinonim toping (significant, considerable, beneficial).'));
    if (!t1 && !/in conclusion|to sum up/.test(lower)) tips.push('Xulosani aniq belgilang: "In conclusion, …".');
    if (avgLen > 30) tips.push('Gaplar juda uzun — ba\'zilarini ikkiga bo\'ling.');
    const strengths = [];
    if (n >= min) strengths.push('So\'z soni yetarli (' + n + ').');
    if (linkers.length >= 5) strengths.push('Bog\'lovchilar xilma-xil: ' + linkers.slice(0, 4).join(', ') + '.');
    if (ttr > .55) strengths.push('So\'z boyligi yaxshi — takrorlar kam.');
    if (!mistakes.length && n >= 80) strengths.push('Tez-tez uchraydigan grammatik xatolar topilmadi.');
    return { overall: o, criteria: [[t1 ? 'Task Achievement' : 'Task Response', tr], ['Coherence & Cohesion', cc], ['Lexical Resource', lr], ['Grammatical Range & Accuracy', gra]], mistakes, tips, strengths, stats: { words: n, paragraphs, linkers: linkers.length } };
  }

  /* ---------- Speaking tahlili (transkript bo'yicha) ---------- */
  const S_LINK = ['because', 'so', 'however', 'although', 'for example', 'for instance', 'firstly', 'secondly', 'finally', 'on the other hand', 'what i like', 'the reason', 'as a result', 'in the end', 'actually', 'to be honest', 'which', 'while', 'when i', 'if i'];
  const FILL = ['um', 'uh', 'erm', 'er', 'hmm', 'like', 'you know', 'i mean'];
  const COMPLEX = [/\bwhich\b|\bwho\b|\bwhere\b/, /\bwould\b/, /\bhave been\b|\bhas been\b|\bhad\b/, /\balthough\b|\beven though\b|\bwhile\b/, /\bwas \w+ing\b|\bwere \w+ing\b/, /\bused to\b/, /\bwill\b|\bgoing to\b/];
  function reviewSpeaking(transcript, seconds, card, conf, typed) {
    const text = (transcript || '').trim();
    const lower = ' ' + text.toLowerCase().replace(/[^a-z' ]/g, ' ').replace(/\s+/g, ' ') + ' ';
    const words = text ? lower.trim().split(' ') : [], n = words.length;
    const wpm = Math.round(n / (Math.max(seconds, 1) / 60));
    const cnt = p => (lower.match(new RegExp(' ' + p + ' ', 'g')) || []).length;
    const fillers = FILL.reduce((s, f) => s + cnt(f), 0);
    const links = S_LINK.filter(l => lower.includes(' ' + l + ' '));
    const ttr = n ? new Set(words).size / n : 0, longW = words.filter(w => w.length >= 8).length;
    const hits = (card.phrases || []).filter(p => { const k = p.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(w => w.length > 3); return k.length && k.filter(w => lower.includes(' ' + w + ' ')).length >= Math.ceil(k.length * .7); });
    const complex = COMPLEX.filter(re => re.test(lower)).length;
    const mistakes = [];
    ERRORS.slice(0, 9).forEach(([re, good, why, skip]) => { const m = findErr(text, re, skip); if (m) mistakes.push({ bad: m[0], good: fixOf(re, m, good), why }); });
    const pace = typed ? .5 : wpm >= 110 && wpm <= 170 ? 1 : wpm >= 85 ? .5 : 0;
    const fc = half(3.5 + Math.min(seconds / 120, 1) * 2 + pace + Math.min(links.length, 6) * .3 - Math.min(fillers / Math.max(n / 50, 1), 3) * .4);
    const lr = half(3.5 + ttr * 3.5 + Math.min(longW / Math.max(n, 1) * 20, 1.5) + Math.min(hits.length, 3) * .4);
    const gra = half(4.5 + Math.min(complex, 6) * .4 - mistakes.length * .5 + (n >= 150 ? .5 : 0));
    const pr = typed ? half((fc + lr + gra) / 3) : half(4 + Math.max(0, Math.min(1, conf)) * 3.5);
    let o = Math.round((fc + lr + gra + pr) / 4 * 2) / 2;
    if (seconds < 45 || n < 60) o = Math.min(o, 5); else if (seconds < 90 || n < 120) o = Math.min(o, 6);
    const strengths = [], tips = [];
    if (seconds >= 100) strengths.push('Deyarli 2 daqiqa to\'xtamasdan gapirdingiz — Part 2 uchun aynan shu kerak.');
    if (pace === 1 && !typed) strengths.push('Tezlik tabiiy: daqiqasiga ' + wpm + ' so\'z.');
    if (links.length >= 4) strengths.push('Bog\'lovchilar yaxshi: ' + links.slice(0, 4).join(', ') + '.');
    if (hits.length) strengths.push('Kartadagi iboralarni ishlatdingiz: "' + hits.join('", "') + '".');
    if (complex >= 4) strengths.push('Murakkab gap tuzilmalari bor (which/who, would, have been…).');
    if (seconds < 100) tips.push('2 daqiqani to\'ldiring: har bir bandga 3–4 gap — fakt, tafsilot, misol, his-tuyg\'u.');
    if (!typed && wpm < 100) tips.push('Tayyorgarlik daqiqasida faqat kalit so\'zlarni yozing — shunda nutq ravonroq bo\'ladi.');
    if (!typed && wpm > 180) tips.push('Juda tez gapiryapsiz — ba\'zan to\'xtab, fikrni ta\'kidlang.');
    if (fillers >= 4) tips.push('To\'ldiruvchi so\'zlar ko\'p (' + fillers + ' ta: um, like…). O\'rniga "Let me think…", "Well, …" deng.');
    if (links.length < 4) tips.push('Ko\'proq bog\'lovchi: First of all, Apart from that, What I liked most was…, In the end…');
    if (ttr < .45) tips.push('Bir xil so\'zlar takrorlanyapti — sinonim ishlating (good → fantastic, useful, rewarding).');
    if (complex < 3) tips.push('Murakkab gaplar qo\'shing: "…, which was…", "If I had…, I would…", "I have been… since…".');
    if (!hits.length && card.phrases) tips.push('Kartadagi iboralardan 2–3 tasini ishlating, masalan: "' + card.phrases[0] + '".');
    tips.push(typed ? 'Talaffuz va tezlik baholanmadi (matn qo\'lda yozildi) — Chrome yoki Edge\'da mikrofon bilan gapiring.' : 'Talaffuz bahosi brauzerning nutqni tanish aniqligiga asoslangan — taxminiy.');
    return { overall: o, criteria: [['Fluency & Coherence', fc], ['Lexical Resource', lr], ['Grammatical Range & Accuracy', gra], ['Pronunciation', pr]], strengths, mistakes, tips, stats: { words: n, seconds: Math.round(seconds), wpm: typed ? null : wpm, fillers } };
  }

  /* ---------- Natijani saqlash va XP ---------- */
  function record(r) {
    const x = I(); r.at = Date.now(); x.res.unshift(r); if (x.res.length > 60) x.res.length = 60;
    /* XP: Speaking/Writing tahlili kuniga 3 marta 15 XP, Reading/Listening — birinchi marta 10, natija yaxshilansa 5 */
    let xp = 0;
    if (r.k === 'speaking' || r.k === 'writing') { if (!x.day || x.day.d !== today()) x.day = { d: today(), n: 0 }; if (x.day.n < 3) { x.day.n++; xp = 15; } }
    else { const prev = x.res.slice(1).filter(y => y.k === r.k).map(y => y.score); xp = !prev.length ? 10 : r.score > Math.max(...prev) ? 5 : 0; }
    if (xp) KM.store.addXP(xp); else KM.store.save();
    if (KM.store.act) KM.store.act('ielts', r.k, r.band != null ? 'Band ' + r.band : r.score + '/' + r.max);
    if (KM.header) KM.header();
    return xp;
  }
  const best = k => { const b = I().res.filter(r => r.k === k && r.band != null).map(r => r.band); return b.length ? Math.max(...b) : null; };

  /* ---------- 4 haftalik reja (missiyalar) ---------- */
  const WEEKS = [
    { n: 1, t: 'Tanishuv', g: 'Imtihon formati va boshlang\'ich darajangiz' },
    { n: 2, t: 'Asos', g: 'Reading/Listening strategiyalari va birinchi Cue Card' },
    { n: 3, t: 'Mahsuldor ko\'nikmalar', g: 'Writing Task 1–2 va Speaking tahlil bilan' },
    { n: 4, t: 'Imtihon rejimi', g: 'Natijalarni maqsad bandga yaqinlashtirish' }
  ];
  const M = (id, w, t, d, go, c) => ({ id, w, t, d, go, c });
  const MISSIONS = [
    M('w1-format', 1, 'IELTS formatini o\'rganing', 'Bosh sahifadagi "4 ko\'nikma" bo\'limini o\'qing.', 'ielts', null),
    M('w1-target', 1, 'Maqsad bandni belgilang', 'Kalkulyatorda maqsadingizni tanlang.', 'ielts-kalkulyator', { target: true }),
    M('w1-read', 1, 'Reading: birinchi urinish', 'Reading mini-testini topshiring.', 'ielts-reading', { k: 'reading' }),
    M('w1-listen', 1, 'Listening: birinchi urinish', 'Listening mini-testini topshiring.', 'ielts-listening', { k: 'listening' }),
    M('w1-part1', 1, 'Part 1 savollariga javob', 'Speaking Part 1 savollariga ovoz chiqarib javob bering.', 'ielts-speaking-p1', null),
    M('w2-read', 2, 'Reading: 4/6 dan yuqori', 'Reading testida kamida 4 ta to\'g\'ri javob.', 'ielts-reading', { k: 'reading', pct: .66 }),
    M('w2-listen', 2, 'Listening: 4/6 dan yuqori', 'Listening testida kamida 4 ta to\'g\'ri javob.', 'ielts-listening', { k: 'listening', pct: .66 }),
    M('w2-cue', 2, 'Birinchi Cue Card', '1 daqiqa tayyorlanib, 2 daqiqa gapiring va tahlilni oling.', 'ielts-speaking', { k: 'speaking' }),
    M('w2-phr', 2, 'Kartadagi iboralar', 'Bitta Cue Card\'da kamida bitta foydali iborani ishlating.', 'ielts-speaking', { k: 'speaking', phrase: true }),
    M('w2-model', 2, 'Namuna javobni eshiting', 'Cue Card natijasida "Namuna javob"ni eshitib, o\'zingiznikiga solishtiring.', 'ielts-speaking', null),
    M('w3-t1', 3, 'Writing Task 1', 'Grafikni tasvirlang (150+ so\'z).', 'ielts-writing', { k: 'writing', task: 'Task 1' }),
    M('w3-t2', 3, 'Writing Task 2', 'Insho yozing (250+ so\'z).', 'ielts-writing', { k: 'writing', task: 'Task 2' }),
    M('w3-w6', 3, 'Writing: Band 6+', 'Writing\'da kamida 6.0 taxminiy band.', 'ielts-writing', { k: 'writing', band: 6 }),
    M('w3-cue3', 3, '3 ta turli Cue Card', 'Uch xil mavzuda gapiring.', 'ielts-speaking', { k: 'speaking', distinct: 3 }),
    M('w3-s6', 3, 'Speaking: Band 6+', 'Cue Card\'da kamida 6.0 taxminiy band.', 'ielts-speaking', { k: 'speaking', band: 6 }),
    M('w4-read', 4, 'Reading: 6/6', 'Reading testini xatosiz bajaring.', 'ielts-reading', { k: 'reading', pct: 1 }),
    M('w4-listen', 4, 'Listening: 6/6', 'Listening testini xatosiz bajaring.', 'ielts-listening', { k: 'listening', pct: 1 }),
    M('w4-w65', 4, 'Writing: Band 6.5+', 'Task 2 da 6.5 va undan yuqori.', 'ielts-writing', { k: 'writing', task: 'Task 2', band: 6.5 }),
    M('w4-s7', 4, 'Speaking: Band 7', 'Cue Card\'da 7.0 taxminiy band.', 'ielts-speaking', { k: 'speaking', band: 7 }),
    M('w4-all', 4, 'To\'rt ko\'nikma — bir haftada', 'Oxirgi 7 kunda Reading, Listening, Writing va Speaking natijasi bo\'lsin.', 'ielts', { all: 7 })
  ];
  function status() {
    const x = I(), rows = x.res, done = {};
    MISSIONS.forEach(m => {
      const c = m.c;
      if (!c) { done[m.id] = !!x.manual[m.id]; return; }
      if (c.target) { done[m.id] = !!x.target; return; }
      if (c.all) { const since = Date.now() - c.all * 864e5; done[m.id] = ['reading', 'listening', 'writing', 'speaking'].every(k => rows.some(r => r.k === k && r.at >= since)); return; }
      const hit = rows.filter(r => r.k === c.k && (c.task == null || r.task === c.task) && (c.band == null || r.band >= c.band) && (c.pct == null || r.score / r.max >= c.pct - 1e-9) && (!c.phrase || r.phrases > 0));
      done[m.id] = c.distinct ? new Set(hit.map(r => r.card)).size >= c.distinct : hit.length > 0;
    });
    const wd = n => MISSIONS.filter(m => m.w === n && done[m.id]).length;
    const open = []; WEEKS.forEach(w => open.push(w.n === 1 || KM.isStaff() || (open[w.n - 2] && wd(w.n - 1) >= 3)));
    const count = Object.values(done).filter(Boolean).length;
    return { done, wd, open, count, next: MISSIONS.find(m => !done[m.id] && open[m.w - 1]) || null };
  }

  /* ---------- Umumiy UI bo'laklari ---------- */
  const bandBox = (r, title) => '<div class="ie-score"><div class="ie-big"><span>' + e(title || 'Taxminiy band') + '</span><b>' + r.overall + '</b></div>' +
    r.criteria.map(([n, s]) => '<div class="ie-crit"><span>' + e(n) + '</span><b>' + s + '</b><i style="--p:' + Math.round(s / 9 * 100) + '%"></i></div>').join('') + '</div>' +
    (r.strengths && r.strengths.length ? '<div class="ie-list ok"><h4>Kuchli tomonlar</h4>' + r.strengths.map(t => '<p>✓ ' + e(t) + '</p>').join('') + '</div>' : '') +
    (r.mistakes.length ? '<div class="ie-list bad"><h4>Xatolar</h4>' + r.mistakes.map(m => '<p><s>' + e(m.bad) + '</s> → <b>' + e(m.good) + '</b> — ' + e(m.why) + '</p>').join('') + '</div>' : '') +
    (r.tips.length ? '<div class="ie-list"><h4>Bandni oshirish uchun</h4>' + r.tips.map(t => '<p>' + e(t) + '</p>').join('') + '</div>' : '');
  const head = (t, sub) => '<div class="lbar"><div class="lbar-in"><a class="back" href="#ielts">← IELTS</a><h1 class="lt">' + e(t) + '</h1>' + (sub ? '<span class="muted ie-sub">' + e(sub) + '</span>' : '') + '</div></div>';
  const mmss = s => Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0');

  /* Inglizcha ovoz (Listening va savollarni o'qish uchun) */
  let VO = [];
  const voices = () => { if ('speechSynthesis' in window) VO = speechSynthesis.getVoices().filter(v => /^en/i.test(v.lang)); };
  if ('speechSynthesis' in window) { voices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener('voiceschanged', voices); }
  function say(text, who, onend) {
    if (!('speechSynthesis' in window)) { if (onend) onend(); return; }
    const u = new SpeechSynthesisUtterance(text); u.lang = 'en-GB'; u.rate = .95;
    const gb = VO.filter(v => /en-GB/i.test(v.lang)), pool = gb.length ? gb : VO;
    if (pool.length) u.voice = pool[who === 'b' && pool.length > 1 ? 1 : 0];
    if (onend) u.onend = onend;
    speechSynthesis.speak(u);
  }
  const hush = () => { if ('speechSynthesis' in window) speechSynthesis.cancel(); };

  /* ---------- Bosh sahifa ---------- */
  function hub(app) {
    const x = I(), st = status(), target = x.target || 6.5;
    const sk = [['speaking', 'Speaking', '🎙️', 'Cue Card: 1 daqiqa tayyorgarlik, 2 daqiqa nutq. Ovoz yoziladi, band, xatolar, namuna javob va Part 3 savollari.', 'ielts-speaking'],
      ['writing', 'Writing Checker', '✍️', 'Task 1 va Task 2: 4 mezon bo\'yicha band, xatolar ro\'yxati va tavsiyalar. Vaqt bilan yozish rejimi.', 'ielts-writing'],
      ['reading', 'Reading', '📖', 'Matn + TRUE/FALSE/NOT GIVEN va bo\'sh joy savollari, taymer bilan.', 'ielts-reading'],
      ['listening', 'Listening', '🎧', 'Section 1 uslubida suhbat: tinglang va formani to\'ldiring.', 'ielts-listening']];
    const lastBand = k => { const r = x.res.find(y => y.k === k); return r ? (r.band != null ? 'Band ' + r.band : r.score + '/' + r.max) : '—'; };
    app.innerHTML = '<section class="ie-hero"><div class="wrap ie-hero-in"><div><p class="pill-tag"><i></i>Academic · tayyorgarlik</p><h1>IELTS</h1><p class="lead">To\'rt ko\'nikma, bitta joyda: gapiring, yozing, o\'qing va tinglang — har biridan keyin taxminiy band va aniq tavsiyalar oling.</p>' +
      '<div class="acts">' + (st.next ? '<a class="btn pri big" href="#' + st.next.go + '">Keyingi missiya: ' + e(st.next.t) + ' →</a>' : '') + '<a class="btn ghost big ie-ghost" href="#ielts-reja">4 haftalik reja</a></div></div>' +
      '<div class="ty-stats"><div><b>' + target + '</b><span>maqsad<br>band</span></div><div><b>' + (best('speaking') ?? '—') + '</b><span>eng yaxshi<br>Speaking</span></div><div><b>' + (best('writing') ?? '—') + '</b><span>eng yaxshi<br>Writing</span></div><div><b>' + st.count + '/' + MISSIONS.length + '</b><span>missiya<br>bajarildi</span></div></div></div></section>' +
      '<section class="band"><div class="wrap">' +
      '<div class="ie-tiles">' + sk.map(([k, t, ic, d, h]) => '<a class="ie-tile" href="#' + h + '"><span class="ie-ic">' + ic + '</span><b>' + t + '</b><p class="muted">' + d + '</p><span class="ie-last">Oxirgi: ' + lastBand(k) + '</span></a>').join('') +
      '<a class="ie-tile" href="#ielts-kalkulyator"><span class="ie-ic">🧮</span><b>Band kalkulyatori</b><p class="muted">Overall bandni hisoblang va maqsadga yetish uchun har bir ko\'nikmadan nima kerakligini bilib oling.</p><span class="ie-last">Maqsad: ' + target + '</span></a>' +
      '<a class="ie-tile" href="#ielts-reja"><span class="ie-ic">🗺️</span><b>4 haftalik reja</b><p class="muted">20 ta missiya: natijalaringizdan avtomatik belgilanadi, haftalar ketma-ket ochiladi.</p><span class="ie-last">' + st.count + '/' + MISSIONS.length + ' bajarildi</span></a></div>' +
      '<h2 class="ie-h2">Imtihon formati — 4 ko\'nikma</h2><div class="ie-format">' +
      [['Listening', '30 daqiqa · 40 savol', '4 qism: kundalik suhbat → monolog → o\'quv muhokamasi → ma\'ruza. Audio bir marta eshittiriladi.'],
        ['Reading', '60 daqiqa · 40 savol', '3 ta uzun akademik matn. TRUE/FALSE/NOT GIVEN, sarlavha moslash, bo\'sh joy to\'ldirish.'],
        ['Writing', '60 daqiqa · 2 topshiriq', 'Task 1 — grafik yoki jadvalni tasvirlash (150+ so\'z). Task 2 — insho (250+ so\'z), og\'irligi ikki baravar.'],
        ['Speaking', '11–14 daqiqa · 3 qism', 'Part 1 — o\'zingiz haqingizda, Part 2 — cue card (2 daqiqa nutq), Part 3 — chuqur muhokama.']]
        .map(([n, t, d]) => '<div class="ie-fmt"><b>' + n + '</b><span>' + t + '</span><p class="muted">' + d + '</p></div>').join('') + '</div>' +
      '<label class="ie-check"><input type="checkbox" id="iefmt"' + (x.manual['w1-format'] ? ' checked' : '') + '> Formatni o\'qib chiqdim (1-hafta missiyasi)</label>' +
      (x.res.length ? '<h2 class="ie-h2">Natijalarim</h2><ul class="ie-hist">' + x.res.slice(0, 8).map(r => '<li><span>' + e(r.label) + '</span><b>' + (r.band != null ? 'Band ' + r.band : r.score + '/' + r.max) + '</b><span class="muted">' + new Date(r.at).toLocaleDateString('uz-UZ') + '</span></li>').join('') + '</ul>' : '') +
      '</div></section>';
    $('#iefmt').onchange = ev => { I().manual['w1-format'] = ev.target.checked; KM.store.save(); };
  }

  /* ---------- Speaking: Cue Card ---------- */
  let stopAll = null;
  function speaking(app, part1) {
    const cards = D().cue, SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    let card = cards[Math.floor(Math.random() * cards.length)];
    const PREP = 60, TALK = 120;
    app.innerHTML = head('Speaking', 'Part 1 · Part 2 (Cue Card) · Part 3') +
      '<section class="band ie-band"><div class="wrap"><div class="ie-tabs" role="tablist"><button role="tab" data-p="1">Part 1</button><button role="tab" data-p="2">Part 2 · Cue Card</button></div><div id="iesp"></div></div></section>';
    $$('.ie-tabs button').forEach(b => b.onclick = () => show(b.dataset.p));
    show(part1 ? '1' : '2');
    function show(p) {
      if (stopAll) stopAll();
      $$('.ie-tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.p === p));
      if (p === '1') return showPart1();
      cueView();
    }
    function showPart1() {
      const x = I();
      $('#iesp').innerHTML = '<div class="ie-p1">' + D().part1.map(([t, qs]) => '<div class="ie-card"><h3>' + e(t) + '</h3>' + qs.map(q => '<button class="ie-q" data-q="' + e(q) + '">🔊 ' + e(q) + '</button>').join('') + '</div>').join('') + '</div>' +
        '<p class="muted">Har bir savolga 2–3 gap bilan javob bering: <b>javob + sabab + misol</b>. Masalan: "I prefer studying with friends, because we can explain things to each other. For instance, before the last maths test…"</p>' +
        '<label class="ie-check"><input type="checkbox" id="iep1"' + (x.manual['w1-part1'] ? ' checked' : '') + '> Barcha savollarga ovoz chiqarib javob berdim</label>';
      $$('.ie-q').forEach(b => b.onclick = () => { hush(); say(b.dataset.q); });
      $('#iep1').onchange = ev => { I().manual['w1-part1'] = ev.target.checked; KM.store.save(); };
    }
    function cueView() {
      $('#iesp').innerHTML = '<div class="ie-chips">' + cards.map(c => '<button class="ie-chip' + (c.id === card.id ? ' on' : '') + '" data-id="' + c.id + '" title="' + e(c.title) + '">' + e(c.topic) + ' · ' + e(c.title.replace(/^Describe /, '').split(' ').slice(0, 3).join(' ')) + '…</button>').join('') + '</div>' +
        '<div class="ie-two"><div class="ie-card ie-cue"><p class="ie-eyebrow">Cue card · 1 daqiqa tayyorgarlik, 2 daqiqa nutq</p><h2>' + e(card.title) + '</h2><p><b>You should say:</b></p><ul>' + card.points.map(p => '<li>' + e(p) + '</li>').join('') + '</ul><div id="iestage"></div></div>' +
        '<aside class="ie-card ie-side" id="ieside"><h3>Nimalar baholanadi</h3><p class="muted">Fluency & Coherence — ravonlik, mantiq</p><p class="muted">Lexical Resource — so\'z boyligi</p><p class="muted">Grammatical Range & Accuracy</p><p class="muted">Pronunciation — talaffuz</p><p class="ie-note">Natijada: taxminiy band, kuchli tomonlar, xatolar, tavsiyalar, Band 7+ namuna javob va Part 3 savollari. Kuniga 3 ta tahlil uchun XP beriladi.</p></aside></div>';
      $$('.ie-chip').forEach(b => b.onclick = () => { card = cards.find(c => c.id === b.dataset.id); cueView(); });
      idle();
    }
    function idle(msg) {
      $('#iestage').innerHTML = '<div class="acts"><button class="btn pri" id="iego">⏱ Boshlash</button><button class="btn" id="iehear">🔊 Savolni eshitish</button></div>' +
        (msg ? '<p class="ie-err" role="alert">' + e(msg) + '</p>' : '') +
        (!SR ? '<p class="ie-warn">Brauzeringiz nutqni matnga aylantirmaydi (Chrome yoki Edge\'da ishlaydi). Gapirib bo\'lgach, aytganingizni qisqacha yozib kiritasiz.</p>' : '');
      $('#iego').onclick = prep; $('#iehear').onclick = () => { hush(); say(card.title); };
    }
    let timer = null, rec = null, media = null, chunks = [], t0 = 0, talking = false, finalText = '', confs = [], notes = '', audioUrl = '';
    function countdown(sec, el, bar, onEnd) {
      clearInterval(timer); const end = Date.now() + sec * 1000;
      const tick = () => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); if ($(el)) $(el).textContent = mmss(l); if ($(bar)) $(bar).style.width = (bar === '#iepb' ? l / sec : 1 - l / sec) * 100 + '%'; if (l === 0) { clearInterval(timer); onEnd(); } };
      tick(); timer = setInterval(tick, 250);
    }
    function prep() {
      hush(); say('You have one minute to prepare.');
      $('#iestage').innerHTML = '<div class="ie-timer"><b id="iet">1:00</b><span class="muted">Tayyorlaning — faqat kalit so\'zlarni yozing</span><button class="btn" id="ieready">Tayyorman</button></div><div class="ie-bar"><i id="iepb"></i></div>' +
        '<label class="sr" for="ienotes">Qoralama</label><textarea id="ienotes" class="ie-ta" rows="3" placeholder="kalit so\'zlar: qayerda · qanday bilaman · nima qilaman · nega"></textarea>' +
        '<div class="ie-phr">' + card.phrases.map(p => '<span>' + e(p) + '</span>').join('') + '</div>';
      $('#ieready').onclick = talk;
      countdown(PREP, '#iet', '#iepb', talk);
    }
    async function talk() {
      clearInterval(timer); notes = ($('#ienotes') || {}).value || '';
      hush(); say('Please start speaking now.');
      finalText = ''; confs = []; t0 = Date.now(); talking = true; audioUrl = '';
      $('#iestage').innerHTML = '<div class="ie-timer"><span class="ie-rec" aria-hidden="true">●</span><b id="iet">2:00</b><span class="muted">Gapiring…</span><button class="btn pri" id="iedone">✓ Tugatish</button></div><div class="ie-bar red"><i id="iepb2"></i></div>' +
        (notes ? '<p class="muted">Qoralama: ' + e(notes) + '</p>' : '') +
        (SR ? '<p class="ie-live" id="ielive" aria-live="polite"><span class="muted">Nutqingiz shu yerda matn bo\'lib chiqadi…</span></p>' : '<label for="ietyped"><b>Aytganlaringizni yozing (gapirib bo\'lgach)</b></label><textarea id="ietyped" class="ie-ta" rows="6"></textarea>') +
        '<p class="ie-err" id="iemsg" role="alert" hidden></p>';
      $('#iedone').onclick = finish;
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        const mr = new MediaRecorder(stream); chunks = [];
        mr.ondataavailable = ev => ev.data.size && chunks.push(ev.data);
        mr.onstop = () => { stream.getTracks().forEach(t => t.stop()); if (chunks.length) { audioUrl = URL.createObjectURL(new Blob(chunks, { type: mr.mimeType || 'audio/webm' })); const a = $('#ieaudio'); if (a) a.src = audioUrl; } };
        mr.start(); media = mr;
      } catch (x) { if (SR && $('#iemsg')) { $('#iemsg').hidden = false; $('#iemsg').textContent = 'Mikrofon yozuvi ishlamadi — nutq faqat matn sifatida tahlil qilinadi.'; } }
      if (SR) listen();
      countdown(TALK, '#iet', '#iepb2', SR ? finish : () => { talking = false; if (media && media.state === 'recording') media.stop(); });
    }
    function listen() {
      const r = new SR(); r.lang = 'en-GB'; r.continuous = true; r.interimResults = true;
      r.onresult = ev => {
        let tmp = '';
        for (let i = ev.resultIndex; i < ev.results.length; i++) { const x = ev.results[i]; if (x.isFinal) { finalText += ' ' + x[0].transcript; if (x[0].confidence) confs.push(x[0].confidence); } else tmp += x[0].transcript; }
        const el = $('#ielive'); if (el) el.innerHTML = e(finalText.trim()) + ' <span class="muted">' + e(tmp) + '</span>';
      };
      r.onerror = ev => { if (ev.error === 'not-allowed') { talking = false; const m = $('#iemsg'); if (m) { m.hidden = false; m.textContent = 'Mikrofonga ruxsat bering (manzil satridagi belgi orqali).'; } } };
      r.onend = () => { if (talking) { try { r.start(); } catch (x) {} } };
      rec = r; try { r.start(); } catch (x) {}
    }
    function stopRec() { clearInterval(timer); talking = false; try { rec && rec.stop(); } catch (x) {} if (media && media.state !== 'inactive') media.stop(); }
    stopAll = () => { stopRec(); hush(); };
    KM.onLeave(() => { if (stopAll) stopAll(); if (audioUrl) URL.revokeObjectURL(audioUrl); });
    function finish() {
      const seconds = Math.min(TALK, (Date.now() - t0) / 1000);
      const transcript = (SR ? finalText : ($('#ietyped') || {}).value || '').trim();
      stopRec();
      if (transcript.split(/\s+/).filter(Boolean).length < 15) return idle('Nutq juda qisqa yoki eshitilmadi. Mikrofonni tekshirib, qaytadan urinib ko\'ring.');
      const conf = confs.length ? confs.reduce((a, b) => a + b, 0) / confs.length : SR ? .8 : .7;
      const r = reviewSpeaking(transcript, SR ? seconds : TALK, card, conf, !SR);
      const phrases = r.strengths.some(s => s.startsWith('Kartadagi')) ? 1 : 0;
      const xp = record({ k: 'speaking', label: 'Cue Card — ' + card.topic, card: card.id, band: r.overall, phrases, words: r.stats.words });
      $('#iestage').innerHTML = '<div class="ie-res">' +
        '<div class="ie-audio" id="ieaudiow"><b>Yozuvingiz</b><audio controls id="ieaudio"' + (audioUrl ? ' src="' + audioUrl + '"' : '') + '></audio></div>' +
        '<details class="ie-det"><summary>Nutqingiz matni (' + r.stats.words + ' so\'z)</summary><p>' + e(transcript) + '</p></details>' +
        '<div class="ie-model"><div class="ie-mh"><b>Namuna javob (Band 7+)</b><button class="btn" id="iemodel">🔊 Eshitish</button></div><p>' + e(card.model) + '</p></div>' +
        '<h3>Part 3 — davom savollari</h3>' + card.part3.map(q => '<button class="ie-q" data-q="' + e(q) + '">🔊 ' + e(q) + '</button>').join('') +
        '<p class="muted">Har biriga 3–4 gap: fikr → sabab → misol → umumlashtirish.</p>' +
        '<div class="acts"><button class="btn pri" id="ieagain">↻ Qaytadan gapirish</button></div></div>';
      if (!SR && !audioUrl) { const w = $('#ieaudiow'); if (w && !(media)) w.hidden = true; }
      $('#iemodel').onclick = () => { hush(); say(card.model); I().manual['w2-model'] = true; KM.store.save(); };
      $$('#iestage .ie-q').forEach(b => b.onclick = () => { hush(); say(b.dataset.q); });
      $('#ieagain').onclick = () => idle();
      $('#ieside').innerHTML = bandBox(r) + '<p class="ie-meta">' + (r.stats.wpm != null ? r.stats.wpm + ' so\'z/daqiqa · ' + r.stats.seconds + ' soniya · ' : '') + r.stats.words + ' so\'z' + (xp ? ' · <b>+' + xp + ' XP</b>' : '') + '</p><p class="ie-note">Baho taxminiy — qoidalar asosida. Aniq baho uchun ustozingizga yozuvni eshittiring.</p>';
      if (KM.games && KM.games.SND) KM.games.SND.win();
    }
  }

  /* ---------- Writing Checker ---------- */
  function writing(app) {
    const tasks = D().writing; let w = tasks[1], timer = null;
    app.innerHTML = head('Writing Checker', 'Task 1 · Task 2') + '<section class="band ie-band"><div class="wrap"><div class="ie-chips" id="iewt"></div><div class="ie-two"><div class="ie-card" id="iewm"></div><aside class="ie-card ie-side" id="iews"></aside></div></div></section>';
    KM.onLeave(() => clearInterval(timer));
    render();
    function render() {
      clearInterval(timer);
      $('#iewt').innerHTML = tasks.map(t => '<button class="ie-chip' + (t === w ? ' on' : '') + '" data-id="' + t.id + '">' + e(t.title) + '</button>').join('');
      $$('#iewt .ie-chip').forEach(b => b.onclick = () => { w = tasks.find(t => t.id === b.dataset.id); render(); });
      $('#iewm').innerHTML = '<div class="ie-prompt"><span class="ie-eyebrow">' + e(w.task.toUpperCase()) + ' · ' + w.minutes + ' daqiqa · kamida ' + w.min + ' so\'z</span><p>' + e(w.prompt) + '</p></div>' + (w.chart ? chart(w.chart) : '') +
        '<div class="ie-timer sm"><label><input type="checkbox" id="iedl"> Imtihondagidek vaqt bilan (' + w.minutes + ' daqiqa)</label><b id="iewtm" hidden></b></div>' +
        '<label for="ieessay"><b>Javobingiz</b></label><textarea id="ieessay" class="ie-ta" rows="14" placeholder="Inglizcha yozing. Xatboshilar orasida bo\'sh qator qoldiring."></textarea>' +
        '<div class="ie-row"><span id="iewc" class="muted">0 / ' + w.min + ' so\'z</span><button class="btn pri" id="iecheck" disabled>✓ Tekshirish</button></div>';
      $('#iews').innerHTML = '<h3>Baholash mezonlari</h3>' + [w.task === 'Task 1' ? 'Task Achievement — asosiy tendensiyalar va raqamlar' : 'Task Response — savolga to\'liq javob va aniq fikr', 'Coherence & Cohesion — mantiq, xatboshilar, bog\'lovchilar', 'Lexical Resource — so\'z boyligi', 'Grammatical Range & Accuracy'].map(x => '<p class="muted">' + e(x) + '</p>').join('') +
        '<div class="ie-list"><h4>Foydali iboralar</h4>' + (w.task === 'Task 1' ? ['The chart illustrates…', 'Overall, it is clear that…', 'rose sharply from … to …', 'fell slightly / remained stable', 'In contrast, …'] : ['It is often argued that…', 'On the one hand, … On the other hand, …', 'A clear example of this is…', 'As a result, …', 'In conclusion, I believe that…']).map(p => '<p>' + e(p) + '</p>').join('') + '</div>';
      const ta = $('#ieessay'), wc = () => (ta.value.trim() ? ta.value.trim().split(/\s+/).length : 0);
      ta.oninput = () => { const n = wc(); $('#iewc').textContent = n + ' / ' + w.min + ' so\'z'; $('#iewc').className = n >= w.min ? 'ie-okc' : 'muted'; $('#iecheck').disabled = n < 50; };
      $('#iedl').onchange = ev => {
        clearInterval(timer); const tm = $('#iewtm'); tm.hidden = !ev.target.checked; if (!ev.target.checked) return;
        const end = Date.now() + w.minutes * 60e3;
        const tick = () => { const l = Math.max(0, Math.round((end - Date.now()) / 1000)); tm.textContent = mmss(l); if (!l) { clearInterval(timer); ta.readOnly = true; if (wc() >= 50) check(); else tm.textContent = 'Vaqt tugadi'; } };
        tick(); timer = setInterval(tick, 500);
      };
      $('#iecheck').onclick = check;
      function check() {
        clearInterval(timer);
        const r = reviewWriting(ta.value, w);
        const xp = record({ k: 'writing', label: 'Writing ' + w.task + ' — ' + w.title.split('· ')[1], task: w.task, band: r.overall, words: r.stats.words });
        $('#iews').innerHTML = bandBox(r) + '<p class="ie-meta">' + r.stats.words + ' so\'z · ' + r.stats.paragraphs + ' xatboshi · ' + r.stats.linkers + ' bog\'lovchi' + (xp ? ' · <b>+' + xp + ' XP</b>' : '') + '</p><p class="ie-note">Baho taxminiy — qoidalar asosida. Aniq baho uchun ustozingizga ko\'rsating.</p>';
        $('#iews').scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }
  }
  function chart(c) {
    return '<figure class="ie-chart" aria-label="Ustunli diagramma"><figcaption>Devices used for homework (% of students)</figcaption><div class="ie-bars">' +
      c.years.map((y, yi) => '<div class="ie-yr"><div class="ie-cols">' + c.series.map(([n, col, v]) => '<i title="' + e(n + ' ' + y + ': ' + v[yi] + c.unit) + '" style="height:' + (v[yi] / c.max * 100) + '%;background:' + col + '"><em>' + v[yi] + '</em></i>').join('') + '</div><span>' + y + '</span></div>').join('') +
      '</div><div class="ie-leg">' + c.series.map(([n, col, v]) => '<span><i style="background:' + col + '"></i>' + e(n) + ' (' + v.join(' → ') + '%)</span>').join('') + '</div></figure>';
  }

  /* ---------- Reading va Listening (umumiy savollar bloki) ---------- */
  const norm = s => String(s || '').trim().toLowerCase().replace(/[.’'"]/g, '').replace(/\s+/g, ' ');
  const right = (q, a) => q.type === 'gap' ? q.accept.map(norm).includes(norm(a)) : a === q.answer;
  function quiz(el, qs, onDone) {
    const ans = {};
    el.innerHTML = '<ol class="ie-qs">' + qs.map((q, i) => '<li data-i="' + i + '"><p>' + e(q.text) + '</p>' +
      (q.type === 'tf' ? '<div class="ie-opts">' + ['TRUE', 'FALSE', 'NOT GIVEN'].map(o => '<button data-v="' + o + '">' + o + '</button>').join('') + '</div>' : '<input class="ie-in" aria-label="Javob ' + (i + 1) + '" autocomplete="off">') + '<p class="ie-fb" hidden></p></li>').join('') + '</ol>' +
      '<div class="ie-row"><span class="muted" id="ieqn">0/' + qs.length + ' javob berildi</span><button class="btn pri" id="ieqcheck" disabled>Tekshirish</button></div>';
    const upd = () => { const n = qs.filter((q, i) => ans[i] != null && ans[i] !== '').length; $('#ieqn', el).textContent = n + '/' + qs.length + ' javob berildi'; $('#ieqcheck', el).disabled = n < qs.length; };
    $$('li', el).forEach(li => {
      const i = +li.dataset.i;
      $$('.ie-opts button', li).forEach(b => b.onclick = () => { if (li.classList.contains('ok') || li.classList.contains('no')) return; ans[i] = b.dataset.v; $$('.ie-opts button', li).forEach(x => x.classList.toggle('on', x === b)); upd(); });
      const inp = $('.ie-in', li); if (inp) inp.oninput = () => { ans[i] = inp.value; upd(); };
    });
    $('#ieqcheck', el).onclick = () => {
      let s = 0;
      $$('li', el).forEach(li => { const i = +li.dataset.i, q = qs[i], ok = right(q, ans[i]); if (ok) s++; li.classList.add(ok ? 'ok' : 'no'); const fb = $('.ie-fb', li); fb.hidden = false; fb.textContent = ok ? '✓ To\'g\'ri' : '✗ To\'g\'ri javob: ' + (q.type === 'gap' ? q.accept[0] : q.answer); const inp = $('.ie-in', li); if (inp) inp.readOnly = true; });
      $('#ieqcheck', el).disabled = true; onDone(s, qs.length);
    };
  }
  function resultCard(el, s, t, xp, again) {
    el.innerHTML = '<div class="ie-card ie-done"><b>' + s + '/' + t + '</b><span>' + (s === t ? 'A\'lo! Xatosiz.' : s >= t * .66 ? 'Yaxshi natija!' : 'Matnga qaytib, xatolarni tahlil qiling.') + (xp ? ' <b>+' + xp + ' XP</b>' : '') + '</span><button class="btn" id="ieretry">↻ Qayta</button></div>';
    $('#ieretry').onclick = again;
  }
  function reading(app) {
    const R = D().reading;
    app.innerHTML = head('Reading', R.title) + '<section class="band ie-band"><div class="wrap ie-two rd"><article class="ie-card ie-passage"><p class="ie-eyebrow">Reading passage · tavsiya: ' + R.minutes + ' daqiqa · <span id="iert">0:00</span></p><h2>' + e(R.title) + '</h2>' +
      R.paragraphs.map(([k, p]) => '<p><b class="ie-pk">' + k + '</b>' + e(p) + '</p>').join('') + '</article><div><p class="muted">1–4: <b>TRUE</b> — matnga mos, <b>FALSE</b> — matnga zid, <b>NOT GIVEN</b> — matnda ma\'lumot yo\'q. 5–6: matndan so\'z yozing.</p><div id="ieq"></div><div id="ieqr"></div></div></div></section>';
    const t0 = Date.now(), tm = setInterval(() => { const el = $('#iert'); if (el) el.textContent = mmss(Math.round((Date.now() - t0) / 1000)); }, 1000);
    KM.onLeave(() => clearInterval(tm));
    const run = () => { $('#ieqr').innerHTML = ''; quiz($('#ieq'), R.questions, (s, t) => { clearInterval(tm); const xp = record({ k: 'reading', label: 'Reading — ' + R.title, score: s, max: t }); resultCard($('#ieqr'), s, t, xp, () => reading(app)); }); };
    run();
  }
  function listening(app) {
    const L = D().listening; let plays = 0, playing = false;
    app.innerHTML = head('Listening', 'Section 1 · forma to\'ldirish') + '<section class="band ie-band"><div class="wrap narrow"><div class="ie-card ie-player"><button class="ie-play" id="ieplay" aria-label="Audioni eshitish">▶</button><div><h2>' + e(L.title) + '</h2><p class="muted">Avval savollarni o\'qing, keyin tinglang. Haqiqiy imtihonda audio faqat <b>bir marta</b> eshittiriladi. <span id="ieplays"></span></p>' +
      (!('speechSynthesis' in window) ? '<p class="ie-warn">Brauzeringiz ovozli o\'qishni qo\'llamaydi — Chrome yoki Edge\'dan foydalaning.</p>' : '') + '</div><button class="btn" id="iescript">Matnni ko\'rish</button></div>' +
      '<div class="ie-card ie-script" id="iescr" hidden>' + L.script.map(([w, t]) => '<p><b>' + e(L.names[w]) + ':</b> ' + e(t) + '</p>').join('') + '</div>' +
      '<p class="muted">Har bir bo\'sh joyga <b>bitta so\'z yoki raqam</b> yozing.</p><div id="ieq"></div><div id="ieqr"></div></div></section>';
    const btn = $('#ieplay');
    btn.onclick = () => {
      if (playing) { hush(); playing = false; btn.textContent = '▶'; return; }
      hush(); playing = true; plays++; btn.textContent = '■'; $('#ieplays').textContent = 'Eshitildi: ' + plays + ' marta.';
      let i = 0; const next = () => { if (!playing || i >= L.script.length) { playing = false; btn.textContent = '▶'; return; } const [w, t] = L.script[i++]; say(t, w, next); };
      next();
    };
    $('#iescript').onclick = () => { const s = $('#iescr'); s.hidden = !s.hidden; $('#iescript').textContent = s.hidden ? 'Matnni ko\'rish' : 'Matnni yashirish'; };
    KM.onLeave(hush);
    quiz($('#ieq'), L.questions, (s, t) => { const xp = record({ k: 'listening', label: 'Listening — ' + L.title, score: s, max: t }); resultCard($('#ieqr'), s, t, xp, () => listening(app)); });
  }

  /* ---------- Kalkulyator ---------- */
  function calc(app) {
    const x = I(), BANDS = [9, 8.5, 8, 7.5, 7, 6.5, 6, 5.5, 5, 4.5, 4];
    const raw = { listening: 30, reading: 30, writing: best('writing') || 6, speaking: best('speaking') || 6 }, lock = { writing: '', speaking: '' };
    app.innerHTML = head('Band kalkulyatori') + '<section class="band ie-band"><div class="wrap">' +
      '<div class="ie-card"><h2>Overall bandni hisoblash</h2><p class="muted">Listening va Reading — 40 tadan to\'g\'ri javoblar soni, Writing va Speaking — band. Jadval taxminiy (Academic).</p><div class="ie-sl">' +
      [['listening', 'Listening (0–40)', 40, 1], ['reading', 'Reading (0–40)', 40, 1], ['writing', 'Writing band', 9, .5], ['speaking', 'Speaking band', 9, .5]].map(([k, l, max, st]) => '<label><span><span>' + l + ': <b id="iev-' + k + '"></b></span><b class="ie-bt" id="ieb-' + k + '"></b></span><input type="range" min="0" max="' + max + '" step="' + st + '" value="' + raw[k] + '" data-k="' + k + '"></label>').join('') +
      '</div><div class="ie-ov"><span>Umumiy (Overall):</span><b id="ieov"></b><span class="muted" id="ieavg"></span></div></div>' +
      '<div class="ie-card"><h2>Maqsadga yo\'l</h2><p class="muted">Maqsad bandni tanlang. Writing yoki Speaking bahoingizni bilsangiz kiriting — qolganlaridan nima kerakligini hisoblaymiz.</p><div class="ie-sel">' +
      '<label>Maqsad overall<select id="ietg">' + BANDS.filter(b => b >= 4.5).map(b => '<option' + (b === (x.target || 6.5) ? ' selected' : '') + '>' + b + '</option>').join('') + '</select></label>' +
      ['writing', 'speaking'].map(k => '<label>' + (k === 'writing' ? 'Writing' : 'Speaking') + ' (ma\'lum bo\'lsa)<select data-lock="' + k + '"><option value="">—</option>' + BANDS.map(b => '<option>' + b + '</option>').join('') + '</select></label>').join('') +
      '</div><div id="ieneed" class="ie-need"></div><details class="ie-det"><summary>Band → kerakli to\'g\'ri javoblar jadvali</summary><table class="ie-tbl"><thead><tr><th>Band</th><th>Listening</th><th>Reading</th></tr></thead><tbody>' + BANDS.map(b => '<tr><td>' + b + '</td><td>' + rawForBand(b, 'listening') + '+</td><td>' + rawForBand(b, 'reading') + '+</td></tr>').join('') + '</tbody></table></details></div>' +
      '</div></section>';
    const upd = () => {
      const lb = rawToBand(raw.listening, 'listening'), rb = rawToBand(raw.reading, 'reading'), bs = [lb, rb, +raw.writing, +raw.speaking];
      ['listening', 'reading', 'writing', 'speaking'].forEach((k, i) => { $('#iev-' + k).textContent = raw[k]; $('#ieb-' + k).textContent = 'Band ' + bs[i]; });
      $('#ieov').textContent = overall(bs); $('#ieavg').textContent = 'o\'rtacha ' + (bs.reduce((a, b) => a + b, 0) / 4).toFixed(2) + ' → eng yaqin 0.5 ga yaxlitlanadi (x.25 → x.5, x.75 → keyingi butun)';
      const tg = +$('#ietg').value, known = {}; Object.keys(lock).forEach(k => { if (lock[k] !== '') known[k] = +lock[k]; });
      const need = bandsNeeded(tg, known);
      $('#ieneed').innerHTML = need === null ? '<p class="ie-err">Bu baholar bilan ' + tg + ' ga yetib bo\'lmaydi — Writing yoki Speaking\'ni oshirish kerak.</p>' :
        [['listening', 'Listening'], ['reading', 'Reading'], ['writing', 'Writing'], ['speaking', 'Speaking']].map(([k, l]) => { const b = known[k] != null ? known[k] : need[k], r = (k === 'listening' || k === 'reading') ? rawForBand(b, k) : null; return '<div><span>' + l + '</span><b>' + b + '</b><em>' + (known[k] != null ? 'siz kiritgan' : r != null ? 'kamida ' + r + '/40 to\'g\'ri' : 'kamida shu band') + '</em></div>'; }).join('');
    };
    $$('.ie-sl input').forEach(i => i.oninput = () => { raw[i.dataset.k] = +i.value; upd(); });
    $$('[data-lock]').forEach(s => s.onchange = () => { lock[s.dataset.lock] = s.value; upd(); });
    $('#ietg').onchange = () => { I().target = +$('#ietg').value; KM.store.save(); upd(); };
    upd();
  }

  /* ---------- 4 haftalik reja ---------- */
  function plan(app) {
    const st = status(), x = I();
    app.innerHTML = head('4 haftalik IELTS reja', st.count + '/' + MISSIONS.length + ' missiya') + '<section class="band ie-band"><div class="wrap narrow">' +
      '<div class="ie-card"><div class="ie-pbar"><i style="width:' + Math.round(st.count / MISSIONS.length * 100) + '%"></i></div><p class="muted">Har hafta 5 ta missiya. Testlar va tahlillar natijalaringizdan avtomatik belgilanadi (⚡), qolganlarini o\'zingiz belgilaysiz. Keyingi hafta oldingisidan 3 ta missiya bajarilganda ochiladi.</p>' +
      (st.next ? '<a class="ie-next" href="#' + st.next.go + '"><span>🎯</span><span><em>KEYINGI MISSIYA</em><b>' + e(st.next.t) + '</b></span><span>→</span></a>' : '<p class="ie-okc">Reja to\'liq bajarildi — barakalla! Endi natijalarni muntazam takrorlang.</p>') + '</div>' +
      WEEKS.map((w, wi) => { const open = st.open[wi]; return '<div class="ie-card ie-week' + (open ? '' : ' lock') + '"><div class="ie-wh"><h3>' + w.n + '-hafta · ' + e(w.t) + '</h3><span class="muted">' + e(w.g) + '</span><span class="ie-cnt">' + st.wd(w.n) + '/5</span>' + (open ? '' : '<span class="ie-cnt">🔒 Yopiq</span>') + '</div><ul>' +
        MISSIONS.filter(m => m.w === w.n).map(m => { const ok = st.done[m.id], man = !m.c; return '<li class="' + (ok ? 'ok' : '') + '">' + (man ? '<button class="ie-tick" data-m="' + m.id + '" role="checkbox" aria-checked="' + ok + '" aria-label="' + e(m.t) + '"' + (open ? '' : ' disabled') + '>' + (ok ? '✓' : '') + '</button>' : '<span class="ie-tick auto" title="Natijadan avtomatik">' + (ok ? '✓' : '⚡') + '</span>') +
          '<div><b>' + e(m.t) + '</b><p class="muted">' + e(m.d) + '</p></div>' + (open && !ok ? '<a class="btn" href="#' + m.go + '">Boshlash</a>' : '') + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '</div></section>';
    $$('button.ie-tick').forEach(b => b.onclick = () => { x.manual[b.dataset.m] = !x.manual[b.dataset.m]; KM.store.save(); plan(app); });
  }

  function route(h, app) {
    if (stopAll) { stopAll(); stopAll = null; }
    const p = h.split('-')[1] || '';
    if (p === 'speaking') speaking(app, h === 'ielts-speaking-p1');
    else if (p === 'writing') writing(app);
    else if (p === 'reading') reading(app);
    else if (p === 'listening') listening(app);
    else if (p === 'kalkulyator') calc(app);
    else if (p === 'reja') plan(app);
    else hub(app);
  }
  KM.ielts = { route, reviewWriting, reviewSpeaking, rawToBand, rawForBand, overall, bandsNeeded, status, MISSIONS };
})();
