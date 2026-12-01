/* Office bo'limi uchun mini ilovalar (rus tilidagi interfeys): Word, PowerPoint, Access.
   Har biri: KM.office.X(host, spec, saved, onChange) → { api, state, reset, stop } */
(function () {
  'use strict';
  const esc = s => KM.esc(s);
  const btn = (a, label, title, cls) => '<button type="button" class="xl-b' + (cls ? ' ' + cls : '') + '" data-a="' + a + '" title="' + esc(title) + '">' + label + '</button>';
  const grp = (name, body) => '<div class="xl-grp"><div class="xl-gb">' + body + '</div><span class="xl-gn">' + name + '</span></div>';
  const shell = (cls, app, file, tabs) => '<div class="xl of ' + cls + '"><div class="xl-top"><span class="xl-logo">' + app[0] + '</span><span>' + esc(file) + ' — ' + app + '</span><span class="xl-sv">Avtomatik saqlanadi</span></div><div class="xl-tabs" role="tablist"><span class="xl-tab xl-file">Файл</span>' + tabs.map(t => '<button type="button" class="xl-tab" role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '<span class="xl-sp"></span></div><div class="xl-rib"></div>';
  const PICS = [['Kitob', '📚', '#dbeafe'], ['Kompyuter', '💻', '#e0f2fe'], ['Quyosh', '☀️', '#fef3c7'], ['Daraxt', '🌳', '#dcfce7'], ['Raketa', '🚀', '#ede9fe'], ['Maktab', '🏫', '#fee2e2']];
  const pic = i => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 120"><rect width="160" height="120" rx="10" fill="' + PICS[i][2] + '"/><text x="80" y="78" font-size="58" text-anchor="middle">' + PICS[i][1] + '</text></svg>');
  function pop(host) {
    const el = host.querySelector('.xl-pop');
    return {
      open(anchor, html, pick) {
        el.innerHTML = html; el.hidden = false;
        const a = anchor.getBoundingClientRect(), h = host.querySelector('.xl').getBoundingClientRect();
        el.style.left = Math.max(0, Math.min(a.left - h.left, h.width - 290)) + 'px'; el.style.top = a.bottom - h.top + 2 + 'px';
        el.onclick = e => { const it = e.target.closest('[data-p]'); if (it) pick(it.dataset.p, it); };
      },
      close() { el.hidden = true; el.innerHTML = ''; },
      el
    };
  }
  const mi = (p, label, sub) => '<button type="button" class="xl-mi" data-p="' + esc(p) + '">' + label + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
  /* saqlangan HTML ni tozalash: faqat xavfsiz teglar va style */
  const OK_TAGS = /^(P|DIV|SPAN|B|STRONG|I|EM|U|S|STRIKE|BR|H1|H2|H3|UL|OL|LI|TABLE|TBODY|THEAD|TR|TD|TH|IMG|FONT|SUB|SUP)$/;
  function clean(html) {
    const d = new DOMParser().parseFromString('<div>' + (html || '') + '</div>', 'text/html'), root = d.body.firstChild;
    (function walk(n) {
      Array.from(n.childNodes).forEach(c => {
        if (c.nodeType === 3) return;
        if (c.nodeType !== 1 || !OK_TAGS.test(c.tagName)) { c.remove(); return; }
        Array.from(c.attributes).forEach(a => { const k = a.name.toLowerCase(); if (k === 'style' && !/url\(|expression|javascript/i.test(a.value)) return; if (k === 'src' && c.tagName === 'IMG' && /^data:image\/svg\+xml/.test(a.value)) return; if (['alt', 'data-pic', 'colspan', 'rowspan', 'face', 'color', 'size'].includes(k)) return; c.removeAttribute(a.name); });
        walk(c);
      });
    })(root);
    return root.innerHTML;
  }

  /* ================= WORD ================= */
  const W_FONTS = ['Calibri', 'Times New Roman', 'Arial', 'Courier New', 'Georgia', 'Verdana'];
  const W_SIZES = [8, 9, 10, 11, 12, 14, 16, 18, 20, 22, 24, 28, 36, 48];
  const W_COL = ['#000000', '#C00000', '#FF0000', '#FFC000', '#00B050', '#0070C0', '#002060', '#7030A0'];
  const W_HL = ['#FFFF00', '#00FF00', '#00FFFF', '#FF00FF', '#FF0000', '#D9D9D9', ''];
  function doc(host, spec, saved, onChange) {
    spec = spec || {};
    let S = saved && saved.h != null ? { h: clean(saved.h), o: saved.o || 'p', m: saved.m || 'n', hd: saved.hd || '', ft: saved.ft || '', pn: !!saved.pn } : init();
    function init() { return { h: spec.html || '<p><br></p>', o: 'p', m: 'n', hd: '', ft: '', pn: false }; }
    const RIB = {
      h: grp('Буфер обмена', btn('undo', '↶ Отменить', 'Отменить (Ctrl+Z)') + btn('redo', '↷ Вернуть', 'Вернуть (Ctrl+Y)')) +
        grp('Шрифт', '<div class="xl-col"><div class="xl-row"><select class="w-font" title="Шрифт">' + W_FONTS.map(f => '<option>' + f + '</option>').join('') + '</select><select class="w-size" title="Размер шрифта">' + W_SIZES.map(s => '<option>' + s + '</option>').join('') + '</select></div><div class="xl-row">' + btn('bold', '<b>Ж</b>', 'Полужирный (Ctrl+B) — qalin') + btn('italic', '<i>К</i>', 'Курсив (Ctrl+I) — qiya') + btn('underline', '<u>Ч</u>', 'Подчеркнутый (Ctrl+U) — tagiga chizish') + btn('strikeThrough', '<s>abc</s>', 'Зачеркнутый — ustidan chizish') + btn('hl', '<span class="xl-sw" style="--sw:#FFFF00">ab</span>▾', 'Цвет выделения текста — marker') + btn('fc', '<span class="xl-sw xl-swt" style="--sw:#C00000">A</span>▾', 'Цвет шрифта — matn rangi') + '</div></div>') +
        grp('Абзац', '<div class="xl-col"><div class="xl-row">' + btn('insertUnorderedList', '•≡', 'Маркеры — belgili ro\'yxat') + btn('insertOrderedList', '1≡', 'Нумерация — raqamli ro\'yxat') + btn('lh', '↕▾', 'Интервал — qatorlar oralig\'i') + '</div><div class="xl-row">' + btn('justifyLeft', '<span class="xl-al l"></span>', 'Выровнять по левому краю (Ctrl+L)') + btn('justifyCenter', '<span class="xl-al c"></span>', 'По центру (Ctrl+E)') + btn('justifyRight', '<span class="xl-al r"></span>', 'Выровнять по правому краю (Ctrl+R)') + btn('justifyFull', '<span class="xl-al j"></span>', 'По ширине (Ctrl+J)') + '</div></div>') +
        grp('Стили', ['p:Обычный', 'h1:Заголовок 1', 'h2:Заголовок 2'].map(x => { const [t, n] = x.split(':'); return btn('st:' + t, '<span class="w-st w-' + t + '">' + n + '</span>', 'Стиль «' + n + '»', 'w-stb'); }).join('')),
      i: grp('Таблицы', btn('table', '<b>▦</b><span>Таблица ▾</span>', 'Таблица — jadval qo\'yish', 'big')) + grp('Иллюстрации', btn('pic', '<b>🖼</b><span>Рисунки ▾</span>', 'Рисунки — rasm qo\'yish', 'big')) + grp('Колонтитулы', btn('hdr', '<b>▔</b><span>Верхний<br>колонтитул</span>', 'Верхний колонтитул — sahifa tepasidagi yozuv', 'big') + btn('ftr', '<b>▁</b><span>Нижний<br>колонтитул</span>', 'Нижний колонтитул — sahifa pastidagi yozuv', 'big') + btn('pnum', '<b>#</b><span>Номер<br>страницы</span>', 'Номер страницы — sahifa raqami', 'big')),
      l: grp('Параметры страницы', btn('orient', '<b>📄</b><span>Ориентация ▾</span>', 'Ориентация — sahifa joylashuvi', 'big') + btn('margins', '<b>⬚</b><span>Поля ▾</span>', 'Поля — hoshiyalar', 'big'))
    };
    host.innerHTML = shell('wd', 'Word', spec.file || 'Документ1', [['h', 'Главная'], ['i', 'Вставка'], ['l', 'Макет']]) +
      '<div class="wd-area"><div class="wd-page"><div class="wd-hf wd-hd" contenteditable="true" data-ph="Верхний колонтитул"></div><div class="wd-body" contenteditable="true" spellcheck="false"></div><div class="wd-hf wd-ft" contenteditable="true" data-ph="Нижний колонтитул"></div><div class="wd-pn">1</div></div></div><div class="xl-sb"><span>Страница 1 из 1</span><span class="wd-wc">Число слов: 0</span><span>русский</span><span class="xl-sm" role="status"></span></div><div class="xl-pop" hidden></div></div>';
    const $ = s => host.querySelector(s), P = pop(host), body = $('.wd-body'), page = $('.wd-page'), hd = $('.wd-hd'), ft = $('.wd-ft');
    body.innerHTML = S.h; hd.innerHTML = esc(S.hd); ft.innerHTML = esc(S.ft);
    let saved0 = null;
    const keepSel = () => { const s = getSelection(); if (s.rangeCount && body.contains(s.anchorNode)) saved0 = s.getRangeAt(0).cloneRange(); };
    const restore = () => { if (!saved0) { body.focus(); return; } const s = getSelection(); s.removeAllRanges(); s.addRange(saved0); };
    document.addEventListener('selectionchange', onSel);
    function onSel() { keepSel(); syncRib(); }
    function layout() { page.className = 'wd-page o-' + S.o + ' m-' + S.m; hd.hidden = !S.hd && !hd._on; ft.hidden = !S.ft && !ft._on; $('.wd-pn').hidden = !S.pn; }
    function changed() { S.h = body.innerHTML; S.hd = hd.textContent; S.ft = ft.textContent; const t = body.innerText.trim(); $('.wd-wc').textContent = 'Число слов: ' + (t ? t.split(/\s+/).length : 0); if (onChange) onChange(); }
    function setTab(t) { host.querySelectorAll('.xl-tab[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('.xl-rib').innerHTML = RIB[t]; syncRib(); }
    function exec(c, v) { restore(); document.execCommand('styleWithCSS', false, c !== 'fontSize'); document.execCommand(c, false, v); keepSel(); changed(); syncRib(); }
    function fontSize(pt) {
      restore(); document.execCommand('styleWithCSS', false, false); document.execCommand('fontSize', false, '7');
      const made = [];
      body.querySelectorAll('font[size="7"]').forEach(f => { const s = document.createElement('span'); s.style.fontSize = pt + 'pt'; s.innerHTML = f.innerHTML; s.querySelectorAll('span').forEach(x => { x.style.fontSize = ''; }); f.replaceWith(s); made.push(s); });
      if (made.length) { const r = document.createRange(); r.setStartBefore(made[0].firstChild || made[0]); r.setEndAfter(made[made.length - 1].lastChild || made[made.length - 1]); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); }
      keepSel(); changed();
    }
    function blocks() {
      const s = getSelection(); if (!s.rangeCount) return [];
      const r = s.getRangeAt(0), out = [];
      body.querySelectorAll('p,h1,h2,h3,li,div').forEach(b => { if (r.intersectsNode(b) && !b.querySelector('p,h1,h2,h3,li,div')) out.push(b); });
      if (!out.length) { let n = r.startContainer; while (n && n !== body) { if (n.nodeType === 1 && /^(P|H1|H2|H3|LI|DIV)$/.test(n.tagName)) { out.push(n); break; } n = n.parentNode; } }
      return out;
    }
    function syncRib() {
      const s = getSelection(); if (!s.rangeCount || !body.contains(s.anchorNode)) return;
      ['bold', 'italic', 'underline', 'strikeThrough', 'justifyLeft', 'justifyCenter', 'justifyRight', 'justifyFull', 'insertUnorderedList', 'insertOrderedList'].forEach(c => { const b = host.querySelector('.xl-rib [data-a="' + c + '"]'); if (b) { let on = false; try { on = document.queryCommandState(c); } catch (e) {} b.classList.toggle('on', on); } });
      const el = s.anchorNode.nodeType === 1 ? s.anchorNode : s.anchorNode.parentNode, cs = getComputedStyle(el);
      const f = $('.w-font'), z = $('.w-size');
      if (f) { const nm = cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(); f.value = W_FONTS.includes(nm) ? nm : 'Calibri'; }
      if (z) { const pt = Math.round(parseFloat(cs.fontSize) * 0.75); z.value = W_SIZES.includes(pt) ? pt : 11; }
    }
    function action(a, b) {
      if (/^(bold|italic|underline|strikeThrough|justify\w+|insert\w+List)$/.test(a)) return exec(a);
      if (a === 'undo' || a === 'redo') { body.focus(); document.execCommand(a); return changed(); }
      if (a.startsWith('st:')) return exec('formatBlock', '<' + a.slice(3) + '>');
      if (a === 'fc' || a === 'hl') return P.open(b, '<div class="xl-dlg"><b>' + (a === 'fc' ? 'Цвет шрифта' : 'Цвет выделения текста') + '</b><div class="xl-sws">' + (a === 'fc' ? W_COL : W_HL).map(c => '<button type="button" class="xl-swb" data-p="' + c + '" style="background:' + (c || '#fff') + '" title="' + (c || 'Нет цвета') + '">' + (c ? '' : '∅') + '</button>').join('') + '</div></div>', p => { P.close(); exec(a === 'fc' ? 'foreColor' : 'hiliteColor', p || 'transparent'); });
      if (a === 'lh') return P.open(b, ['1,0', '1,15', '1,5', '2,0', '3,0'].map(v => mi(v, v)).join(''), p => { P.close(); restore(); blocks().forEach(x => { x.style.lineHeight = p.replace(',', '.'); }); changed(); });
      if (a === 'table') return P.open(b, '<div class="xl-dlg"><b>Вставка таблицы</b><div class="w-tg">' + Array.from({ length: 36 }, (_, i) => '<button type="button" data-p="' + (Math.floor(i / 6) + 1) + 'x' + (i % 6 + 1) + '" title="' + (i % 6 + 1) + '×' + (Math.floor(i / 6) + 1) + '"></button>').join('') + '</div><p class="w-tgl">Таблица: ustun × qator</p></div>', p => { P.close(); const [r, c] = p.split('x').map(Number); exec('insertHTML', '<table class="wd-t"><tbody>' + Array.from({ length: r }, () => '<tr>' + '<td><br></td>'.repeat(c) + '</tr>').join('') + '</tbody></table><p><br></p>'); });
      if (a === 'pic') return P.open(b, '<div class="xl-dlg"><b>Рисунки</b><div class="w-pics">' + PICS.map((x, i) => '<button type="button" data-p="' + i + '" title="' + x[0] + '"><img src="' + pic(i) + '" alt=""><span>' + x[0] + '</span></button>').join('') + '</div></div>', p => { P.close(); exec('insertHTML', '<img src="' + pic(+p) + '" alt="' + PICS[+p][0] + '" data-pic="' + PICS[+p][0] + '" style="width:160px">'); });
      if (a === 'hdr' || a === 'ftr') { const el = a === 'hdr' ? hd : ft; el._on = true; layout(); el.focus(); return; }
      if (a === 'pnum') { S.pn = !S.pn; layout(); return changed(); }
      if (a === 'orient') return P.open(b, mi('p', '📄 Книжная', 'tik (vertikal)') + mi('l', '📃 Альбомная', 'yotiq (gorizontal)'), p => { P.close(); S.o = p; layout(); changed(); });
      if (a === 'margins') return P.open(b, mi('n', 'Обычные', 'yuqori/pastki 2 см, chap 3 см, o\'ng 1,5 см') + mi('u', 'Узкие', 'hammasi 1,27 см') + mi('w', 'Широкие', 'chap va o\'ng 5,08 см'), p => { P.close(); S.m = p; layout(); changed(); });
    }
    host.querySelector('.xl-tabs').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) setTab(t.dataset.tab); };
    const rib = $('.xl-rib');
    rib.onmousedown = e => { if (e.target.closest('.xl-b')) e.preventDefault(); };
    rib.onclick = e => { const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a, b); };
    rib.onchange = e => { if (e.target.classList.contains('w-font')) exec('fontName', e.target.value); if (e.target.classList.contains('w-size')) fontSize(+e.target.value); };
    P.el.addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); });
    document.addEventListener('pointerdown', onDoc, true);
    function onDoc(e) { if (!P.el.hidden && !P.el.contains(e.target) && !e.target.closest('.xl-b')) P.close(); }
    body.addEventListener('input', changed); hd.addEventListener('input', changed); ft.addEventListener('input', changed);
    body.addEventListener('keydown', e => {
      if (!(e.ctrlKey || e.metaKey)) return; const k = e.key.toLowerCase();
      const m = { e: 'justifyCenter', у: 'justifyCenter', l: 'justifyLeft', д: 'justifyLeft', r: 'justifyRight', к: 'justifyRight', j: 'justifyFull', о: 'justifyFull', и: 'bold', ш: 'italic', г: 'underline' }[k];
      if (m) { e.preventDefault(); exec(m); }
    });
    body.addEventListener('paste', e => { e.preventDefault(); const t = e.clipboardData.getData('text/plain'); document.execCommand('insertText', false, t); });
    setTab('h'); layout(); changed();
    /* tekshiruv API */
    const textNodes = () => { const out = [], w = document.createTreeWalker(body, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) out.push(n); return out; };
    const norm = s => s.replace(/\s+/g, ' ').trim().toLowerCase();
    const nodeOf = word => { word = norm(word); return textNodes().find(n => norm(n.textContent).includes(word)) || null; };
    const up = (el, f) => { while (el && el !== body) { if (f(el)) return true; el = el.parentElement; } return false; };
    const api = {
      text: () => body.innerText,
      words: () => { const t = body.innerText.trim(); return t ? t.split(/\s+/).length : 0; },
      has: w => !!nodeOf(w) || norm(body.innerText).includes(norm(w)),
      style(w) {
        const n = nodeOf(w); if (!n) return null; const el = n.parentElement, cs = getComputedStyle(el);
        return { b: parseInt(cs.fontWeight, 10) >= 600, i: cs.fontStyle === 'italic', u: up(el, x => /underline/.test(getComputedStyle(x).textDecorationLine)), s: up(el, x => /line-through/.test(getComputedStyle(x).textDecorationLine)), pt: Math.round(parseFloat(cs.fontSize) * 0.75 * 2) / 2, font: cs.fontFamily.split(',')[0].replace(/["']/g, '').trim(), color: cs.color, hl: up(el, x => { const bg = getComputedStyle(x).backgroundColor; return bg && !/rgba\(0, 0, 0, 0\)|transparent/.test(bg); }) };
      },
      block(w) { const n = nodeOf(w); if (!n) return null; let el = n.parentElement; while (el && el !== body && !/^(P|H1|H2|H3|LI|DIV|TD)$/.test(el.tagName)) el = el.parentElement; if (!el || el === body) el = n.parentElement; const cs = getComputedStyle(el); return { tag: el.tagName.toLowerCase(), align: cs.textAlign === 'start' ? 'left' : cs.textAlign, lh: el.style.lineHeight || '', list: el.closest('ul') ? 'ul' : el.closest('ol') ? 'ol' : '' }; },
      lists: () => Array.from(body.querySelectorAll('ul,ol')).map(l => ({ type: l.tagName.toLowerCase(), n: l.querySelectorAll('li').length, items: Array.from(l.querySelectorAll('li')).map(li => li.innerText.trim()) })),
      tables: () => Array.from(body.querySelectorAll('table')).map(t => { const rows = Array.from(t.rows); return { rows: rows.length, cols: rows[0] ? rows[0].cells.length : 0, filled: Array.from(t.querySelectorAll('td,th')).filter(c => c.innerText.trim()).length, head: rows[0] ? Array.from(rows[0].cells).map(c => c.innerText.trim()) : [], b: rows[0] ? Array.from(rows[0].cells).every(c => !c.innerText.trim() || parseInt(getComputedStyle(c.querySelector('*') || c).fontWeight, 10) >= 600 || c.querySelector('b,strong')) : false }; }),
      imgs: () => body.querySelectorAll('img').length,
      heads: tag => Array.from(body.querySelectorAll(tag || 'h1,h2')).map(h => h.innerText.trim()).filter(Boolean),
      page: () => ({ o: S.o, m: S.m, hd: S.hd.trim(), ft: S.ft.trim(), pn: S.pn })
    };
    return { api, state: () => ({ h: body.innerHTML, o: S.o, m: S.m, hd: hd.textContent, ft: ft.textContent, pn: S.pn }), reset() { S = init(); body.innerHTML = S.h; hd.textContent = ''; ft.textContent = ''; hd._on = ft._on = false; layout(); changed(); }, stop() { document.removeEventListener('selectionchange', onSel); document.removeEventListener('pointerdown', onDoc, true); } };
  }

  /* ================= POWERPOINT ================= */
  const THEMES = { office: ['Office', '#ffffff', '#1f1f1f', '#c55a11'], ion: ['Ион', '#1e5155', '#ffffff', '#f4b183'], fac: ['Грань', '#2b3a67', '#ffffff', '#ffd966'], ret: ['Ретро', '#fdf6e3', '#5b3a1a', '#b5651d'], sky: ['Небо', '#dff3ff', '#0b3954', '#087e8b'], vio: ['Фиолетовая', '#3b1f5c', '#ffffff', '#e2a0ff'] };
  const LAY = { title: 'Титульный слайд', content: 'Заголовок и объект', two: 'Два объекта', sec: 'Заголовок раздела', only: 'Только заголовок', blank: 'Пустой слайд' };
  const TR = { none: 'Нет', fade: 'Выцветание', push: 'Сдвиг', wipe: 'Появление', zoom: 'Масштабирование' };
  const AN = { none: 'Нет', appear: 'Появление', fade: 'Выцветание', fly: 'Вылет' };
  function slides(host, spec, saved, onChange) {
    spec = spec || {};
    const init = () => ({ th: 'office', s: (spec.slides || [{ lay: 'title' }]).map(x => Object.assign({ lay: 'content', t: '', b: '', b2: '', img: -1, tr: 'none', an: 'none' }, x)) });
    let S = saved && saved.s ? JSON.parse(JSON.stringify(saved)) : init(), cur = 0;
    const RIB = {
      h: grp('Слайды', btn('new', '<b>＋</b><span>Создать<br>слайд ▾</span>', 'Создать слайд (Ctrl+M)', 'big') + btn('lay', '<b>▤</b><span>Макет ▾</span>', 'Макет слайда', 'big') + btn('dup', '<b>⧉</b><span>Дублировать</span>', 'Дублировать слайд', 'big') + btn('del', '<b>🗑</b><span>Удалить</span>', 'Удалить слайд', 'big')) + grp('Порядок', btn('upS', '▲ Выше', 'Slaydni yuqoriga') + btn('dnS', '▼ Ниже', 'Slaydni pastga')),
      i: grp('Изображения', btn('pic', '<b>🖼</b><span>Рисунки ▾</span>', 'Рисунки', 'big') + btn('nopic', '<b>✕</b><span>Убрать<br>рисунок</span>', 'Rasmni olib tashlash', 'big')),
      d: grp('Темы', Object.entries(THEMES).map(([k, t]) => '<button type="button" class="xl-b pp-th" data-a="th:' + k + '" title="Тема «' + t[0] + '»" style="background:' + t[1] + ';color:' + t[2] + ';border-color:' + t[3] + '"><b style="color:' + t[3] + '">Aa</b><span>' + t[0] + '</span></button>').join('')),
      t: grp('Переход к этому слайду', Object.entries(TR).map(([k, t]) => btn('tr:' + k, '<b>' + ({ none: '∅', fade: '◐', push: '⇨', wipe: '▶', zoom: '⊕' })[k] + '</b><span>' + t + '</span>', 'Переход «' + t + '»', 'big')).join('')) + grp('Время', btn('trall', '<b>⇶</b><span>Применить<br>ко всем</span>', 'Применить ко всем — barcha slaydlarga', 'big')),
      a: grp('Анимация текста', Object.entries(AN).map(([k, t]) => btn('an:' + k, '<b>' + ({ none: '∅', appear: '★', fade: '◐', fly: '➚' })[k] + '</b><span>' + t + '</span>', 'Анимация «' + t + '»', 'big')).join('')) + '<p class="xl-hint">Animatsiya slayddagi asosiy matnga qo\'llanadi: namoyishda u bosilganda chiqadi.</p>',
      s: grp('Начать слайд-шоу', btn('show0', '<b>▶</b><span>С начала</span>', 'С начала (F5)', 'big') + btn('show', '<b>▷</b><span>С текущего<br>слайда</span>', 'С текущего слайда (Shift+F5)', 'big'))
    };
    host.innerHTML = shell('pp', 'PowerPoint', spec.file || 'Презентация1', [['h', 'Главная'], ['i', 'Вставка'], ['d', 'Дизайн'], ['t', 'Переходы'], ['a', 'Анимация'], ['s', 'Слайд-шоу']]) +
      '<div class="pp-main"><div class="pp-list" role="listbox" aria-label="Slaydlar"></div><div class="pp-stage"><div class="pp-slide"></div></div></div><div class="xl-sb"><span class="pp-n"></span><span>русский</span><span class="xl-sm" role="status"></span></div><div class="xl-pop" hidden></div><div class="pp-show" hidden tabindex="0"></div></div>';
    const $ = s => host.querySelector(s), P = pop(host);
    const th = () => THEMES[S.th] || THEMES.office;
    const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
    function slideHTML(x, edit) {
      const T = th(), ce = edit ? ' contenteditable="true" spellcheck="false"' : '';
      const ttl = x.lay === 'blank' ? '' : '<div class="pp-t' + (x.lay === 'title' || x.lay === 'sec' ? ' big' : '') + '"' + ce + ' data-f="t" data-ph="Заголовок слайда">' + esc(x.t) + '</div>';
      const bl = f => '<div class="pp-bd' + (x.lay === 'title' || x.lay === 'sec' ? ' sub' : '') + '"' + ce + ' data-f="' + f + '" data-ph="' + (x.lay === 'title' ? 'Подзаголовок слайда' : 'Текст слайда') + '">' + (edit ? lines(x[f]).map(l => '<div>' + esc(l) + '</div>').join('') : lines(x[f]).map(l => '<div class="li">' + esc(l) + '</div>').join('')) + '</div>';
      let inner = ttl;
      if (x.lay === 'content' || x.lay === 'title' || x.lay === 'sec') inner += bl('b');
      if (x.lay === 'two') inner += '<div class="pp-two">' + bl('b') + bl('b2') + '</div>';
      if (x.img >= 0 && PICS[x.img]) inner += '<img class="pp-img" src="' + pic(x.img) + '" alt="' + PICS[x.img][0] + '">';
      return '<div class="pp-sl l-' + x.lay + '" style="--bg:' + T[1] + ';--fg:' + T[2] + ';--ac:' + T[3] + '">' + inner + '</div>';
    }
    function list() {
      $('.pp-list').innerHTML = S.s.map((x, i) => '<button type="button" class="pp-th1' + (i === cur ? ' on' : '') + '" data-i="' + i + '" aria-selected="' + (i === cur) + '"><span>' + (i + 1) + (x.tr !== 'none' ? ' ★' : '') + '</span><div class="pp-mini">' + slideHTML(x, false) + '</div></button>').join('');
      $('.pp-n').textContent = 'Слайд ' + (cur + 1) + ' из ' + S.s.length;
    }
    function stage() { $('.pp-slide').innerHTML = slideHTML(S.s[cur], true); syncRib(); }
    function draw() { cur = Math.max(0, Math.min(cur, S.s.length - 1)); list(); stage(); }
    function changed() { list(); syncRib(); if (onChange) onChange(); }
    function syncRib() { const x = S.s[cur]; host.querySelectorAll('.xl-rib [data-a]').forEach(b => { const a = b.dataset.a; b.classList.toggle('on', a === 'th:' + S.th || a === 'tr:' + x.tr || a === 'an:' + x.an); }); }
    function setTab(t) { host.querySelectorAll('.xl-tab[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('.xl-rib').innerHTML = RIB[t]; syncRib(); }
    $('.pp-slide').addEventListener('input', e => {
      const f = e.target.closest('[data-f]'); if (!f) return;
      S.s[cur][f.dataset.f] = f.dataset.f === 't' ? f.innerText.replace(/\n+/g, ' ').trim() : Array.from(f.childNodes).map(n => n.textContent).join('\n').replace(/\n{2,}/g, '\n').trim();
      changed();
    });
    $('.pp-list').onclick = e => { const b = e.target.closest('[data-i]'); if (b) { cur = +b.dataset.i; draw(); } };
    const layMenu = () => Object.entries(LAY).map(([k, t]) => mi(k, t)).join('');
    function action(a, b) {
      const x = S.s[cur];
      if (a === 'new') return P.open(b, layMenu(), p => { P.close(); S.s.splice(cur + 1, 0, { lay: p, t: '', b: '', b2: '', img: -1, tr: 'none', an: 'none' }); cur++; draw(); changed(); });
      if (a === 'lay') return P.open(b, layMenu(), p => { P.close(); x.lay = p; draw(); changed(); });
      if (a === 'dup') { S.s.splice(cur + 1, 0, JSON.parse(JSON.stringify(x))); cur++; draw(); return changed(); }
      if (a === 'del') { if (S.s.length < 2) return; S.s.splice(cur, 1); draw(); return changed(); }
      if (a === 'upS' || a === 'dnS') { const j = cur + (a === 'upS' ? -1 : 1); if (j < 0 || j >= S.s.length) return; [S.s[cur], S.s[j]] = [S.s[j], S.s[cur]]; cur = j; draw(); return changed(); }
      if (a === 'pic') return P.open(b, '<div class="xl-dlg"><b>Рисунки</b><div class="w-pics">' + PICS.map((p, i) => '<button type="button" data-p="' + i + '"><img src="' + pic(i) + '" alt=""><span>' + p[0] + '</span></button>').join('') + '</div></div>', p => { P.close(); x.img = +p; draw(); changed(); });
      if (a === 'nopic') { x.img = -1; draw(); return changed(); }
      if (a.startsWith('th:')) { S.th = a.slice(3); draw(); return changed(); }
      if (a.startsWith('tr:')) { x.tr = a.slice(3); preview(x.tr); return changed(); }
      if (a === 'trall') { S.s.forEach(s => { s.tr = x.tr; }); $('.xl-sm').textContent = 'Переход barcha slaydlarga qo\'llandi'; return changed(); }
      if (a.startsWith('an:')) { x.an = a.slice(3); return changed(); }
      if (a === 'show0' || a === 'show') return show(a === 'show0' ? 0 : cur);
    }
    function preview(tr) { const el = $('.pp-slide .pp-sl'); if (!el || tr === 'none') return; el.classList.remove('tr-' + tr); void el.offsetWidth; el.classList.add('tr-' + tr); }
    /* namoyish */
    let sh = null;
    function show(from) {
      const box = $('.pp-show'); sh = { i: from, step: 0 }; box.hidden = false; box.focus();
      if (box.requestFullscreen) box.requestFullscreen().catch(() => {});
      paint(true);
    }
    function paint(tr) {
      const box = $('.pp-show'), x = S.s[sh.i];
      box.innerHTML = '<div class="pp-sh-in">' + slideHTML(x, false) + '</div><div class="pp-sh-bar">Слайд ' + (sh.i + 1) + ' из ' + S.s.length + ' · ← → / bosish · Esc — chiqish</div>';
      const sl = box.querySelector('.pp-sl');
      if (tr && x.tr !== 'none') sl.classList.add('tr-' + x.tr);
      if (x.an !== 'none') box.querySelectorAll('.pp-bd .li').forEach((li, k) => { li.classList.add('an-' + x.an); if (k < sh.step) li.classList.add('in'); });
    }
    function step(d) {
      const x = S.s[sh.i], n = x.an !== 'none' ? $('.pp-show').querySelectorAll('.pp-bd .li').length : 0;
      if (d > 0 && sh.step < n) { sh.step++; const li = $('.pp-show').querySelectorAll('.pp-bd .li')[sh.step - 1]; if (li) li.classList.add('in'); return; }
      const j = sh.i + d; if (j < 0) return; if (j >= S.s.length) return end();
      sh.i = j; sh.step = 0; paint(d > 0);
    }
    function end() { const box = $('.pp-show'); box.hidden = true; box.innerHTML = ''; sh = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); S.shown = true; if (onChange) onChange(); }
    $('.pp-show').addEventListener('click', () => sh && step(1));
    $('.pp-show').addEventListener('keydown', e => { if (!sh) return; if (['ArrowRight', 'ArrowDown', ' ', 'Enter', 'PageDown'].includes(e.key)) { e.preventDefault(); step(1); } else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); } else if (e.key === 'Escape') end(); });
    const onFs = () => { if (!document.fullscreenElement && sh) end(); };
    document.addEventListener('fullscreenchange', onFs);
    host.querySelector('.xl-tabs').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) setTab(t.dataset.tab); };
    $('.xl-rib').onclick = e => { const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a, b); };
    document.addEventListener('pointerdown', onDoc, true);
    function onDoc(e) { if (!P.el.hidden && !P.el.contains(e.target) && !e.target.closest('.xl-b')) P.close(); }
    host.addEventListener('keydown', e => { if (e.key === 'F5' && !sh) { e.preventDefault(); show(e.shiftKey ? cur : 0); } if ((e.ctrlKey || e.metaKey) && (e.key === 'm' || e.key === 'ь')) { e.preventDefault(); action('new', host.querySelector('[data-a="new"]') || $('.xl-tabs')); } });
    setTab('h'); draw();
    const api = {
      slides: () => S.s.map(x => ({ lay: x.lay, t: x.t, b: lines(x.b), b2: lines(x.b2), img: x.img >= 0 ? PICS[x.img][0] : '', tr: x.tr, an: x.an })),
      theme: () => S.th, shown: () => !!S.shown
    };
    return { api, state: () => JSON.parse(JSON.stringify(S)), reset() { S = init(); cur = 0; draw(); if (onChange) onChange(); }, stop() { document.removeEventListener('pointerdown', onDoc, true); document.removeEventListener('fullscreenchange', onFs); } };
  }

  /* ================= ACCESS ================= */
  const TYPES = ['Счетчик', 'Короткий текст', 'Длинный текст', 'Числовой', 'Денежный', 'Дата и время', 'Логический'];
  const dParse = s => { const m = /^#?(\d{1,2})\.(\d{1,2})\.(\d{4})#?$/.exec(String(s).trim()); return m ? Date.UTC(+m[3], +m[2] - 1, +m[1]) : null; };
  const dShow = t => { const d = new Date(t); return String(d.getUTCDate()).padStart(2, '0') + '.' + String(d.getUTCMonth() + 1).padStart(2, '0') + '.' + d.getUTCFullYear(); };
  /* Access shartlari: >5, "Toshkent", Like "A*", Between 1 And 5, Is Null, Not "x", ... Or ... */
  function critA(src, type) {
    src = String(src || '').trim(); if (!src) return () => true;
    const ors = src.split(/\s+(?:Or|Или)\s+/i);
    if (ors.length > 1) { const fs = ors.map(o => critA(o, type)); return v => fs.some(f => f(v)); }
    let m;
    if (/^Is\s+Null$/i.test(src)) return v => v == null || v === '';
    if (/^Is\s+Not\s+Null$/i.test(src)) return v => !(v == null || v === '');
    if ((m = /^Not\s+(.+)$/i.exec(src))) { const f = critA(m[1], type); return v => !f(v); }
    if ((m = /^Between\s+(.+?)\s+And\s+(.+)$/i.exec(src))) { const a = lv(m[1], type), b = lv(m[2], type); return v => v != null && v !== '' && cmpA(v, a) >= 0 && cmpA(v, b) <= 0; }
    if ((m = /^Like\s+(.+)$/i.exec(src))) { const p = String(lv(m[1], 'Короткий текст')), rx = new RegExp('^' + p.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i'); return v => v != null && rx.test(String(v)); }
    m = /^(<=|>=|<>|<|>|=)?\s*(.+)$/.exec(src); const op = m[1] || '=', x = lv(m[2], type);
    return v => { if (v == null || v === '') return false; const c = cmpA(v, x); return op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0; };
  }
  function lv(s, type) {
    s = String(s).trim();
    if (/^".*"$/.test(s) || /^'.*'$/.test(s)) return s.slice(1, -1);
    if (/^#.*#$/.test(s)) return dParse(s);
    if (type === 'Дата и время' && dParse(s) != null) return dParse(s);
    if (/^(Да|Истина|True|Yes)$/i.test(s)) return true; if (/^(Нет|Ложь|False|No)$/i.test(s)) return false;
    const n = parseFloat(s.replace(',', '.')); if (/^-?\d+([.,]\d+)?$/.test(s)) return n;
    return s;
  }
  function cmpA(a, b) {
    if (typeof a === 'boolean' || typeof b === 'boolean') return (a === true || a === 1) === (b === true || b === 1) ? 0 : 1;
    if (typeof a === 'number' && typeof b === 'number') return a < b ? -1 : a > b ? 1 : 0;
    const x = String(a).toLowerCase(), y = String(b).toLowerCase(); return x.localeCompare(y, 'ru') < 0 ? -1 : x.localeCompare(y, 'ru') > 0 ? 1 : 0;
  }
  function db(host, spec, saved, onChange) {
    spec = spec || {};
    const init = () => ({ t: JSON.parse(JSON.stringify(spec.tables || {})), q: JSON.parse(JSON.stringify(spec.queries || {})), f: [], r: [], v: null });
    let S = saved && saved.t ? JSON.parse(JSON.stringify(saved)) : init();
    S.q = S.q || {}; S.f = S.f || []; S.r = S.r || [];
    let view = null, qd = null;
    const RIB = {
      h: grp('Режимы', btn('vds', '<b>▦</b><span>Режим<br>таблицы</span>', 'Режим таблицы — ma\'lumot kiritish', 'big') + btn('vdz', '<b>📐</b><span>Конструктор</span>', 'Конструктор — tuzilmani o\'zgartirish', 'big')) + grp('Сортировка и фильтр', btn('sa', '<b>А↓Я</b><span>По<br>возрастанию</span>', 'По возрастанию — o\'sish tartibida', 'big') + btn('sz', '<b>Я↓А</b><span>По<br>убыванию</span>', 'По убыванию — kamayish tartibida', 'big') + btn('sx', '<b>⨯</b><span>Удалить<br>сортировку</span>', 'Удалить сортировку', 'big')) + grp('Записи', btn('delr', '<b>🗑</b><span>Удалить<br>запись</span>', 'Удалить запись', 'big')),
      c: grp('Таблицы', btn('newt', '<b>▦</b><span>Таблица</span>', 'Таблица — yangi jadval', 'big') + btn('newtd', '<b>📐</b><span>Конструктор<br>таблиц</span>', 'Конструктор таблиц', 'big')) + grp('Запросы', btn('newq', '<b>🔎</b><span>Конструктор<br>запросов</span>', 'Конструктор запросов — so\'rov yaratish', 'big')) + grp('Формы', btn('newf', '<b>🗔</b><span>Форма</span>', 'Форма — joriy jadval uchun forma', 'big')) + grp('Отчеты', btn('newr', '<b>📄</b><span>Отчет</span>', 'Отчет — joriy jadval uchun hisobot', 'big')),
      k: grp('Результаты', btn('run', '<b style="color:#c00000">!</b><span>Выполнить</span>', 'Выполнить — so\'rovni bajarish', 'big') + btn('sql', '<b>SQL</b><span>Режим SQL</span>', 'Режим SQL', 'big') + btn('qdz', '<b>📐</b><span>Конструктор</span>', 'So\'rov konstruktoriga qaytish', 'big')) + grp('Запрос', btn('saveq', '<b>💾</b><span>Сохранить</span>', 'Сохранить запрос (Ctrl+S)', 'big'))
    };
    host.innerHTML = shell('acx', 'Access', spec.file || 'База1', [['h', 'Главная'], ['c', 'Создание'], ['k', 'Конструктор запросов']]) +
      '<div class="ac-main"><nav class="ac-nav" aria-label="Все объекты Access"></nav><div class="ac-view"></div></div><div class="xl-sb"><span class="ac-st">Готово</span><span class="xl-sm" role="status"></span></div><div class="xl-pop" hidden></div></div>';
    const $ = s => host.querySelector(s), P = pop(host), V = () => $('.ac-view');
    const say = t => { $('.xl-sm').textContent = t || ''; };
    function setTab(t) { host.querySelectorAll('.xl-tab[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('.xl-rib').innerHTML = RIB[t]; }
    function changed() { nav(); if (onChange) onChange(); }
    function nav() {
      const sec = (t, items) => '<div class="ac-sec"><b>' + t + '</b>' + (items.length ? items.join('') : '<span class="ac-none">—</span>') + '</div>';
      $('.ac-nav').innerHTML = '<p class="ac-navh">Все объекты Access</p>' +
        sec('Таблицы', Object.keys(S.t).map(n => '<button type="button" class="ac-o' + (view && view.t === n && /^(ds|dz)$/.test(view.m) ? ' on' : '') + '" data-o="t:' + esc(n) + '">▦ ' + esc(n) + '</button>')) +
        sec('Запросы', Object.keys(S.q).map(n => '<button type="button" class="ac-o' + (view && view.q === n ? ' on' : '') + '" data-o="q:' + esc(n) + '">🔎 ' + esc(n) + '</button>')) +
        sec('Формы', S.f.map((f, i) => '<button type="button" class="ac-o" data-o="f:' + i + '">🗔 ' + esc(f.n) + '</button>')) +
        sec('Отчеты', S.r.map((r, i) => '<button type="button" class="ac-o" data-o="r:' + i + '">📄 ' + esc(r.n) + '</button>'));
    }
    const T = n => S.t[n];
    const fmtV = (v, t) => v == null || v === '' ? '' : t === 'Дата и время' ? dShow(v) : t === 'Логический' ? (v ? '☑' : '☐') : t === 'Денежный' ? Number(v).toLocaleString('ru-RU', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' so\'m' : String(v);
    /* Konstruktor */
    function design(n) {
      view = { m: 'dz', t: n }; nav(); const t = T(n);
      if (!t.fields.length || t.fields[t.fields.length - 1].n) t.fields.push({ n: '', t: 'Короткий текст', key: false, d: '' });
      V().innerHTML = '<div class="ac-h"><b>' + esc(n) + '</b> <span>· Конструктор</span></div><div class="ac-scroll"><table class="ac-g ac-dz"><thead><tr><th class="ac-k" title="Ключевое поле">🔑</th><th>Имя поля</th><th>Тип данных</th><th>Описание (необязательно)</th><th></th></tr></thead><tbody>' +
        t.fields.map((f, i) => '<tr data-i="' + i + '"><td class="ac-k"><button type="button" class="ac-key' + (f.key ? ' on' : '') + '" data-key="' + i + '" title="Ключевое поле — kalit maydon">' + (f.key ? '🔑' : '·') + '</button></td><td><input class="ac-in" data-fn="' + i + '" value="' + esc(f.n) + '" placeholder="' + (f.n ? '' : 'yangi maydon…') + '"></td><td><select class="ac-in" data-ft="' + i + '">' + TYPES.map(x => '<option' + (x === f.t ? ' selected' : '') + '>' + x + '</option>').join('') + '</select></td><td><input class="ac-in" data-fd="' + i + '" value="' + esc(f.d || '') + '"></td><td>' + (f.n ? '<button type="button" class="ac-x" data-fx="' + i + '" title="Удалить поле">✕</button>' : '') + '</td></tr>').join('') +
        '</tbody></table><p class="ac-tip">🔑 tugmasi — <b>Ключевое поле</b> (har bir yozuvni yagona aniqlaydi). Maydon nomini yozing va <b>Тип данных</b> ni tanlang.</p></div>';
    }
    function cleanFields(t) { t.fields = t.fields.filter(f => f.n.trim()); }
    /* Jadval rejimi */
    function sheet(n, sortK) {
      view = { m: 'ds', t: n, s: sortK || (view && view.t === n && view.s) || null }; nav(); const t = T(n); cleanFields(t);
      if (!t.fields.length) { V().innerHTML = '<div class="ac-empty"><p>Jadvalda hali maydon yo\'q. Avval <b>Конструктор</b> rejimida maydonlarni yarating.</p></div>'; return; }
      let rows = t.rows.map((r, i) => ({ r, i }));
      if (view.s) { const [f, d] = view.s; rows.sort((a, b) => { const x = a.r[f], y = b.r[f]; if (x == null || x === '') return 1; if (y == null || y === '') return -1; const c = cmpA(x, y); return d ? -c : c; }); }
      const inp = (f, v, i) => f.t === 'Логический' ? '<input type="checkbox" class="ac-cb" data-c="' + i + ':' + esc(f.n) + '"' + (v ? ' checked' : '') + '>' : f.t === 'Счетчик' ? '<span class="ac-ctr">' + (v == null ? '(№)' : v) + '</span>' : '<input class="ac-in" data-c="' + i + ':' + esc(f.n) + '" value="' + esc(v == null ? '' : f.t === 'Дата и время' ? dShow(v) : f.t === 'Денежный' || f.t === 'Числовой' ? String(v).replace('.', ',') : v) + '"' + (f.t === 'Дата и время' ? ' placeholder="дд.мм.гггг"' : '') + '>';
      V().innerHTML = '<div class="ac-h"><b>' + esc(n) + '</b> <span>· Режим таблицы</span></div><div class="ac-scroll"><table class="ac-g ac-ds"><thead><tr><th class="ac-sel"></th>' + t.fields.map(f => '<th data-sort="' + esc(f.n) + '" title="' + esc(f.t) + ': bosing — saralash">' + esc(f.n) + (view.s && view.s[0] === f.n ? (view.s[1] ? ' ▼' : ' ▲') : '') + '</th>').join('') + '</tr></thead><tbody>' +
        rows.map(({ r, i }) => '<tr data-ri="' + i + '"' + (view.sel === i ? ' class="on"' : '') + '><td class="ac-sel"><button type="button" data-rs="' + i + '" title="Yozuvni tanlash">▸</button></td>' + t.fields.map(f => '<td>' + inp(f, r[f.n], i) + '</td>').join('') + '</tr>').join('') +
        '<tr class="ac-new"><td class="ac-sel">✱</td>' + t.fields.map(f => '<td>' + (f.t === 'Счетчик' ? '<span class="ac-ctr">(№)</span>' : f.t === 'Логический' ? '<input type="checkbox" class="ac-cb" data-c="new:' + esc(f.n) + '">' : '<input class="ac-in" data-c="new:' + esc(f.n) + '" placeholder="' + (f.t === 'Дата и время' ? 'дд.мм.гггг' : '') + '">') + '</td>').join('') + '</tr></tbody></table></div><div class="ac-nb">Запись: ' + t.rows.length + ' · Yangi yozuv uchun ✱ qatoriga yozing</div>';
    }
    function setVal(t, row, f, raw) {
      if (f.t === 'Логический') { row[f.n] = !!raw; return true; }
      raw = String(raw).trim();
      if (raw === '') { delete row[f.n]; return true; }
      if (f.t === 'Числовой' || f.t === 'Денежный') { const n = parseFloat(raw.replace(/\s/g, '').replace(',', '.')); if (!/^-?[\d\s]+([.,]\d+)?$/.test(raw) || isNaN(n)) return false; row[f.n] = n; return true; }
      if (f.t === 'Дата и время') { const d = dParse(raw); if (d == null) return false; row[f.n] = d; return true; }
      if (f.t === 'Короткий текст' && raw.length > 255) raw = raw.slice(0, 255);
      row[f.n] = raw; return true;
    }
    function nextId(t, f) { return t.rows.reduce((m, r) => Math.max(m, +r[f.n] || 0), 0) + 1; }
    /* So'rov konstruktori */
    function qDesign(q) {
      view = { m: 'qd' }; setTab('k'); nav();
      const tn = q.tb, t = T(tn), fl = t ? t.fields.filter(f => f.n) : [];
      V().innerHTML = '<div class="ac-h"><b>' + esc(q.n || 'Запрос1') + '</b> <span>· Конструктор запросов</span></div><div class="ac-qtop"><label>Таблица: <select class="ac-in ac-qt">' + Object.keys(S.t).map(n => '<option' + (n === tn ? ' selected' : '') + '>' + esc(n) + '</option>').join('') + '</select></label><div class="ac-qbox"><b>' + esc(tn || '') + '</b>' + fl.map(f => '<button type="button" class="ac-qf" data-add="' + esc(f.n) + '" title="So\'rovga qo\'shish">' + (f.key ? '🔑 ' : '') + esc(f.n) + '</button>').join('') + '</div></div>' +
        '<div class="ac-scroll"><table class="ac-g ac-qg"><tbody><tr><th>Поле:</th>' + q.c.map((c, i) => '<td><select class="ac-in" data-qf="' + i + '"><option value="">—</option>' + fl.map(f => '<option' + (f.n === c.f ? ' selected' : '') + '>' + esc(f.n) + '</option>').join('') + '</select></td>').join('') + '</tr>' +
        '<tr><th>Имя таблицы:</th>' + q.c.map(() => '<td class="ac-mut">' + esc(tn || '') + '</td>').join('') + '</tr>' +
        '<tr><th>Сортировка:</th>' + q.c.map((c, i) => '<td><select class="ac-in" data-qs="' + i + '"><option value="">(отсутствует)</option><option value="a"' + (c.s === 'a' ? ' selected' : '') + '>по возрастанию</option><option value="z"' + (c.s === 'z' ? ' selected' : '') + '>по убыванию</option></select></td>').join('') + '</tr>' +
        '<tr><th>Вывод на экран:</th>' + q.c.map((c, i) => '<td class="ac-c"><input type="checkbox" data-qv="' + i + '"' + (c.v !== false ? ' checked' : '') + '></td>').join('') + '</tr>' +
        '<tr><th>Условие отбора:</th>' + q.c.map((c, i) => '<td><input class="ac-in" data-qc="' + i + '" value="' + esc(c.k || '') + '" placeholder="masalan: >5"></td>').join('') + '</tr>' +
        '</tbody></table><p class="ac-tip">Shart misollari: <code>&gt;=5</code> · <code>"Toshkent"</code> · <code>Like "A*"</code> · <code>Between 10 And 20</code> · <code>#01.09.2010#</code> · <code>"Toshkent" Or "Samarqand"</code>. So\'ng <b>! Выполнить</b> tugmasini bosing.</p></div>';
    }
    const newQ = tb => ({ n: '', tb, c: Array.from({ length: 6 }, () => ({ f: '', s: '', v: true, k: '' })) });
    function runQ(q) {
      const t = T(q.tb); if (!t) return { cols: [], rows: [] };
      const cs = q.c.filter(c => c.f && t.fields.some(f => f.n === c.f)), type = n => (t.fields.find(f => f.n === n) || {}).t;
      let rows = t.rows.filter(r => cs.every(c => critA(c.k, type(c.f))(r[c.f])));
      const srt = cs.filter(c => c.s);
      if (srt.length) rows = rows.slice().sort((a, b) => { for (const c of srt) { const x = a[c.f], y = b[c.f]; const k = x == null ? 1 : y == null ? -1 : cmpA(x, y); if (k) return c.s === 'z' ? -k : k; } return 0; });
      const vis = cs.filter(c => c.v !== false);
      return { cols: vis.map(c => ({ n: c.f, t: type(c.f) })), rows: rows.map(r => vis.map(c => r[c.f])) };
    }
    function sqlOf(q) {
      const cs = q.c.filter(c => c.f), w = cs.filter(c => c.k).map(c => { const k = c.k.trim(); return /^(Like|Between|Is|Not)\b/i.test(k) ? '((' + q.tb + '.' + c.f + ') ' + k + ')' : /^(<=|>=|<>|<|>|=)/.test(k) ? '((' + q.tb + '.' + c.f + ')' + k + ')' : '((' + q.tb + '.' + c.f + ')=' + k + ')'; });
      const o = cs.filter(c => c.s).map(c => q.tb + '.' + c.f + (c.s === 'z' ? ' DESC' : ''));
      return 'SELECT ' + (cs.filter(c => c.v !== false).map(c => q.tb + '.' + c.f).join(', ') || '*') + '\nFROM ' + q.tb + (w.length ? '\nWHERE (' + w.join(' AND ') + ')' : '') + (o.length ? '\nORDER BY ' + o.join(', ') : '') + ';';
    }
    function result(q) {
      const r = runQ(q); view = { m: 'qr', q: q.n }; nav();
      V().innerHTML = '<div class="ac-h"><b>' + esc(q.n || 'Запрос1') + '</b> <span>· Режим таблицы (natija)</span></div><div class="ac-scroll"><table class="ac-g ac-ds ac-res"><thead><tr>' + r.cols.map(c => '<th>' + esc(c.n) + '</th>').join('') + '</tr></thead><tbody>' + r.rows.map(row => '<tr>' + row.map((v, j) => '<td>' + esc(fmtV(v, r.cols[j].t)) + '</td>').join('') + '</tr>').join('') + '</tbody></table></div><div class="ac-nb">Запись: ' + r.rows.length + '</div>';
    }
    function formV(i, k) {
      const f = S.f[i], t = T(f.tb); view = { m: 'fm', fi: i, k: k || 0 }; nav();
      if (!t || !t.rows.length) { V().innerHTML = '<div class="ac-empty"><p>Jadvalda yozuv yo\'q.</p></div>'; return; }
      const kk = Math.max(0, Math.min(view.k, t.rows.length - 1)), r = t.rows[kk]; view.k = kk;
      V().innerHTML = '<div class="ac-h"><b>' + esc(f.n) + '</b> <span>· Форма</span></div><div class="ac-form"><h3>' + esc(f.tb) + '</h3>' + t.fields.filter(x => x.n).map(x => '<label><span>' + esc(x.n) + '</span><input class="ac-in" readonly value="' + esc(fmtV(r[x.n], x.t)) + '"></label>').join('') + '</div><div class="ac-nb ac-fnav">Запись: <button type="button" data-fk="0">⏮</button><button type="button" data-fk="' + (kk - 1) + '">◀</button> ' + (kk + 1) + ' из ' + t.rows.length + ' <button type="button" data-fk="' + (kk + 1) + '">▶</button><button type="button" data-fk="' + (t.rows.length - 1) + '">⏭</button></div>';
    }
    function reportV(i) {
      const rp = S.r[i], t = T(rp.tb); view = { m: 'rp' }; nav();
      V().innerHTML = '<div class="ac-h"><b>' + esc(rp.n) + '</b> <span>· Отчет</span></div><div class="ac-scroll"><div class="ac-rep"><h2>' + esc(rp.tb) + '</h2><p class="ac-mut">' + new Date().toLocaleDateString('ru-RU') + '</p><table><thead><tr>' + t.fields.filter(x => x.n).map(x => '<th>' + esc(x.n) + '</th>').join('') + '</tr></thead><tbody>' + t.rows.map(r => '<tr>' + t.fields.filter(x => x.n).map(x => '<td>' + esc(fmtV(r[x.n], x.t)) + '</td>').join('') + '</tr>').join('') + '</tbody></table><p class="ac-mut">Всего записей: ' + t.rows.length + '</p></div></div>';
    }
    const ask = (anchor, title, def, cb) => { P.open(anchor, '<div class="xl-dlg"><b>' + title + '</b><input class="ac-ask" value="' + esc(def) + '"><div class="xl-dlgb"><button type="button" class="xl-ok" data-p="ok">ОК</button><button type="button" data-p="x">Отмена</button></div></div>', p => { const v = P.el.querySelector('.ac-ask').value.trim(); P.close(); if (p === 'ok' && v) cb(v); }); const i = P.el.querySelector('.ac-ask'); i.focus(); i.select(); i.onkeydown = e => { if (e.key === 'Enter') P.el.querySelector('.xl-ok').click(); }; };
    const curTable = () => view && view.t ? view.t : Object.keys(S.t)[0];
    function action(a, b) {
      const tn = curTable();
      switch (a) {
        case 'vds': return tn ? sheet(tn) : say('Jadval yo\'q');
        case 'vdz': return tn ? design(tn) : say('Jadval yo\'q');
        case 'sa': case 'sz': { if (!view || view.m !== 'ds') return say('Avval jadvalni Режим таблицы da oching'); const f = view.col || T(tn).fields[0].n; return sheet(tn, [f, a === 'sz']); }
        case 'sx': if (view && view.m === 'ds') { view.s = null; return sheet(tn); } return;
        case 'delr': if (view && view.m === 'ds' && view.sel != null) { T(tn).rows.splice(view.sel, 1); view.sel = null; sheet(tn); return changed(); } return say('Avval chapdagi ▸ tugmasi bilan yozuvni tanlang');
        case 'newt': case 'newtd': return ask(b, 'Имя таблицы', 'Таблица' + (Object.keys(S.t).length + 1), n => { if (S.t[n]) return say('Bunday jadval bor'); S.t[n] = { fields: a === 'newt' ? [{ n: 'Код', t: 'Счетчик', key: true, d: '' }] : [], rows: [] }; changed(); design(n); });
        case 'newq': { if (!Object.keys(S.t).length) return say('Avval jadval yarating'); qd = newQ(tn); return qDesign(qd); }
        case 'qdz': return qd ? qDesign(qd) : action('newq', b);
        case 'run': if (!qd) return say('Avval Конструктор запросов ni oching'); return result(qd);
        case 'sql': if (!qd) return; view = { m: 'sql' }; V().innerHTML = '<div class="ac-h"><b>' + esc(qd.n || 'Запрос1') + '</b> <span>· Режим SQL</span></div><pre class="ac-sql">' + esc(sqlOf(qd)) + '</pre><p class="ac-tip">Bu so\'rovning SQL tilidagi ko\'rinishi. Access uni konstruktordan o\'zi yozadi.</p>'; return;
        case 'saveq': if (!qd) return say('Saqlanadigan so\'rov yo\'q'); return ask(b, 'Имя запроса', qd.n || 'Запрос' + (Object.keys(S.q).length + 1), n => { if (qd.n && qd.n !== n) delete S.q[qd.n]; qd.n = n; S.q[n] = JSON.parse(JSON.stringify(qd)); changed(); say('Запрос «' + n + '» saqlandi'); });
        case 'newf': if (!tn) return; S.f.push({ n: tn, tb: tn }); changed(); return formV(S.f.length - 1);
        case 'newr': if (!tn) return; S.r.push({ n: tn, tb: tn }); changed(); return reportV(S.r.length - 1);
      }
    }
    host.querySelector('.xl-tabs').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) setTab(t.dataset.tab); };
    $('.xl-rib').onclick = e => { const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a, b); };
    $('.ac-nav').onclick = e => { const o = e.target.closest('[data-o]'); if (!o) return; const [k, v] = [o.dataset.o.slice(0, 1), o.dataset.o.slice(2)]; if (k === 't') sheet(v); else if (k === 'q') { qd = JSON.parse(JSON.stringify(S.q[v])); result(qd); } else if (k === 'f') formV(+v); else reportV(+v); };
    V().addEventListener('click', e => {
      const ky = e.target.closest('[data-key]'); if (ky) { const t = T(view.t), i = +ky.dataset.key; if (!t.fields[i].n) return say('Avval maydon nomini yozing'); t.fields.forEach((f, j) => { f.key = j === i ? !f.key : false; }); design(view.t); return changed(); }
      const fx = e.target.closest('[data-fx]'); if (fx) { const t = T(view.t), f = t.fields[+fx.dataset.fx]; t.fields.splice(+fx.dataset.fx, 1); t.rows.forEach(r => delete r[f.n]); design(view.t); return changed(); }
      const so = e.target.closest('[data-sort]'); if (so) { view.col = so.dataset.sort; const s = view.s && view.s[0] === so.dataset.sort ? [so.dataset.sort, !view.s[1]] : [so.dataset.sort, false]; return sheet(view.t, s); }
      const rs = e.target.closest('[data-rs]'); if (rs) { view.sel = +rs.dataset.rs; V().querySelectorAll('tr[data-ri]').forEach(tr => tr.classList.toggle('on', +tr.dataset.ri === view.sel)); return; }
      const ad = e.target.closest('[data-add]'); if (ad && qd) { const c = qd.c.find(c => !c.f); if (c) c.f = ad.dataset.add; else qd.c.push({ f: ad.dataset.add, s: '', v: true, k: '' }); return qDesign(qd); }
      const fk = e.target.closest('[data-fk]'); if (fk) return formV(view.fi, +fk.dataset.fk);
    });
    V().addEventListener('change', e => {
      const el = e.target, d = el.dataset;
      if (d.fn != null) { const t = T(view.t), f = t.fields[+d.fn], old = f.n, nn = el.value.trim(); if (nn && t.fields.some((x, j) => j !== +d.fn && x.n === nn)) { say('Bunday nomli maydon bor'); el.value = old; return; } f.n = nn; if (old && old !== nn) t.rows.forEach(r => { if (old in r) { if (nn) r[nn] = r[old]; delete r[old]; } }); if (f.t === 'Счетчик') t.rows.forEach((r, i) => { if (r[nn] == null) r[nn] = i + 1; }); design(view.t); return changed(); }
      if (d.ft != null) { const t = T(view.t), f = t.fields[+d.ft]; f.t = el.value; if (f.t === 'Счетчик' && f.n) t.rows.forEach((r, i) => { r[f.n] = i + 1; }); return changed(); }
      if (d.fd != null) { T(view.t).fields[+d.fd].d = el.value; return changed(); }
      if (d.c != null) {
        const t = T(view.t), [ri, fn] = [d.c.slice(0, d.c.indexOf(':')), d.c.slice(d.c.indexOf(':') + 1)], f = t.fields.find(x => x.n === fn);
        let row = ri === 'new' ? {} : t.rows[+ri];
        if (!setVal(t, row, f, el.type === 'checkbox' ? el.checked : el.value)) { say('Введенное значение не соответствует типу данных «' + f.t + '» bu maydon uchun'); el.classList.add('bad'); el.focus(); return; }
        el.classList.remove('bad'); say('');
        if (ri === 'new') { t.fields.filter(x => x.t === 'Счетчик').forEach(x => { row[x.n] = nextId(t, x); }); t.rows.push(row); sheet(view.t); const nx = V().querySelector('tr[data-ri="' + (t.rows.length - 1) + '"] [data-c$=":' + CSS.escape(fn) + '"]'); if (nx) { const cells = Array.from(V().querySelectorAll('tr[data-ri="' + (t.rows.length - 1) + '"] .ac-in')); const k = cells.indexOf(nx); (cells[k + 1] || nx).focus(); } }
        return changed();
      }
      if (qd && el.classList.contains('ac-qt')) { qd = newQ(el.value); return qDesign(qd); }
      if (qd && d.qf != null) { qd.c[+d.qf].f = el.value; return; }
      if (qd && d.qs != null) { qd.c[+d.qs].s = el.value; return; }
      if (qd && d.qv != null) { qd.c[+d.qv].v = el.checked; return; }
      if (qd && d.qc != null) { qd.c[+d.qc].k = el.value; return; }
    });
    V().addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.classList.contains('ac-in') && e.target.tagName === 'INPUT') { e.target.blur(); } });
    host.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && (e.key === 's' || e.key === 'ы') && qd) { e.preventDefault(); action('saveq', host.querySelector('[data-a="saveq"]') || $('.xl-tabs')); } });
    document.addEventListener('pointerdown', onDoc, true);
    function onDoc(e) { if (!P.el.hidden && !P.el.contains(e.target) && !e.target.closest('.xl-b')) P.close(); }
    setTab('h'); nav();
    const first = Object.keys(S.t)[0];
    if (first) (T(first).fields.length ? sheet(first) : design(first)); else V().innerHTML = '<div class="ac-empty"><p>Ma\'lumotlar bazasi bo\'sh. <b>Создание → Конструктор таблиц</b> orqali birinchi jadvalni yarating.</p></div>';
    const api = {
      table: n => S.t[n] ? { fields: S.t[n].fields.filter(f => f.n), rows: S.t[n].rows } : null, names: () => Object.keys(S.t),
      field: (tn, fn) => S.t[tn] && S.t[tn].fields.find(f => f.n.toLowerCase() === String(fn).toLowerCase()),
      queries: () => S.q, run: n => S.q[n] ? runQ(S.q[n]) : null, anyQuery: f => Object.values(S.q).some(q => { try { return f(q, runQ(q)); } catch (e) { return false; } }),
      forms: () => S.f, reports: () => S.r
    };
    return { api, state: () => JSON.parse(JSON.stringify(S)), reset() { S = init(); view = null; qd = null; setTab('h'); nav(); const f = Object.keys(S.t)[0]; if (f) (T(f).fields.length ? sheet(f) : design(f)); else V().innerHTML = '<div class="ac-empty"><p>Ma\'lumotlar bazasi bo\'sh.</p></div>'; if (onChange) onChange(); }, stop() { document.removeEventListener('pointerdown', onDoc, true); } };
  }

  KM.office = { sheet: (h, s, sv, ch) => KM.xl.make(h, s, sv, ch), doc, slides, db, critA };
})();
