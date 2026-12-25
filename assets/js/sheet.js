/* Excel ishchi maydoni: rus tilidagi Excel kabi ishlaydi.
   Formulalar: =СУММ(A1:A5), argumentlar ";" bilan, o'nlik kasr vergul bilan (0,5). Inglizcha nomlar (SUM, IF…) ham qabul qilinadi.
   KM.xl.make(host, spec, saved, onChange) → { api, state, reset } */
(function () {
  'use strict';
  const esc = s => KM.esc(s);
  const colName = i => { let s = ''; i++; while (i > 0) { const m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = (i - 1 - m) / 26; } return s; };
  const colIdx = s => { let n = 0; for (const ch of s) n = n * 26 + ch.charCodeAt(0) - 64; return n - 1; };
  const A = (c, r) => colName(c) + (r + 1);
  const P = a => { const m = /^\$?([A-Z]{1,3})\$?(\d+)$/.exec(String(a).toUpperCase().trim()); return m ? { c: colIdx(m[1]), r: +m[2] - 1 } : null; };
  const PR = s => { const [a, b] = String(s).toUpperCase().split(':'); const p = P(a), q = b ? P(b) : p; return { c1: Math.min(p.c, q.c), r1: Math.min(p.r, q.r), c2: Math.max(p.c, q.c), r2: Math.max(p.r, q.r) }; };
  const RS = R => A(R.c1, R.r1) + (R.c1 === R.c2 && R.r1 === R.r2 ? '' : ':' + A(R.c2, R.r2));

  /* ---------- qiymatlar ---------- */
  class XE { constructor(c) { this.c = c; } toString() { return this.c; } }
  const E = { div: '#ДЕЛ/0!', val: '#ЗНАЧ!', name: '#ИМЯ?', ref: '#ССЫЛКА!', na: '#Н/Д', num: '#ЧИСЛО!', cyc: '#ЦИКЛ!' };
  const err = k => new XE(E[k]);
  const isE = v => v instanceof XE;
  const EPOCH = Date.UTC(1899, 11, 30), DAY = 864e5;
  const toSerial = (y, m, d) => Math.round((Date.UTC(y, m - 1, d) - EPOCH) / DAY);
  const fromSerial = n => { const d = new Date(EPOCH + Math.floor(n) * DAY); return { y: d.getUTCFullYear(), m: d.getUTCMonth() + 1, d: d.getUTCDate(), wd: d.getUTCDay() }; };
  const today = () => { const t = new Date(); return toSerial(t.getFullYear(), t.getMonth() + 1, t.getDate()); };
  const pad = n => String(n).padStart(2, '0');
  const dateStr = n => { const x = fromSerial(n); return pad(x.d) + '.' + pad(x.m) + '.' + x.y; };
  const MON = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
  function toNum(s) {
    if (typeof s === 'number') return s;
    s = String(s).trim();
    if (/\s/.test(s)) { if (!/^[-+]?\d{1,3}(\s\d{3})+([.,]\d+)?$/.test(s)) return null; s = s.replace(/\s/g, ''); }
    if (!/^[-+]?(\d+([.,]\d*)?|[.,]\d+)([eE][-+]?\d+)?$/.test(s)) return null;
    return parseFloat(s.replace(',', '.'));
  }
  function lit(raw) {
    if (raw == null || raw === '') return null;
    if (raw[0] === "'") return raw.slice(1);
    const t = String(raw).trim();
    let m = /^([-+]?[\d\s ]*[.,]?\d+)\s*%$/.exec(t);
    if (m) { const n = toNum(m[1]); if (n != null) return n / 100; }
    const n = toNum(t); if (n != null) return n;
    m = /^(\d{1,2})[./](\d{1,2})[./](\d{2}|\d{4})$/.exec(t);
    if (m) { let y = +m[3]; if (y < 100) y += y < 30 ? 2000 : 1900; const d = +m[1], mo = +m[2]; if (mo >= 1 && mo <= 12 && d >= 1 && d <= 31) return toSerial(y, mo, d); }
    const u = t.toUpperCase(); if (u === 'ИСТИНА' || u === 'TRUE') return true; if (u === 'ЛОЖЬ' || u === 'FALSE') return false;
    return String(raw);
  }
  function litFmt(raw) {
    const t = String(raw || '').trim(); if (typeof lit(t) !== 'number') return null;
    if (/%$/.test(t)) return 'pct';
    if (/^\d{1,2}[./]\d{1,2}[./]\d{2,4}$/.test(t)) return 'date';
    return null;
  }
  const rnd = (x, d) => { const p = Math.pow(10, d); return Math.sign(x) * Math.round(Math.abs(x) * p * (1 + 1e-15)) / p; };
  function gen(n) {
    if (!isFinite(n)) return E.num;
    if (n === 0) return '0';
    const a = Math.abs(n); let s;
    if (a >= 1e11 || a < 1e-9) s = n.toExponential(5).replace(/\.?0+e/, 'e').replace('e', 'E');
    else { s = String(+n.toPrecision(10)); if (/e/.test(s)) s = n.toFixed(10).replace(/0+$/, '').replace(/\.$/, ''); }
    return s.replace('.', ',');
  }
  function grp(n, dec, sep) {
    const neg = n < 0 && rnd(Math.abs(n), dec) !== 0, s = rnd(Math.abs(n), dec).toFixed(dec), [i, f] = s.split('.');
    return (neg ? '-' : '') + (sep === false ? i : i.replace(/\B(?=(\d{3})+(?!\d))/g, ' ')) + (f ? ',' + f : '');
  }
  function show(v, f) {
    f = f || {};
    if (v == null) return '';
    if (isE(v)) return v.c;
    if (typeof v === 'boolean') return v ? 'ИСТИНА' : 'ЛОЖЬ';
    if (typeof v === 'string') return v;
    const d = f.dec;
    switch (f.nf) {
      case 'num': return grp(v, d == null ? 2 : d);
      case 'money': return grp(v, d == null ? 2 : d) + ' so\'m';
      case 'pct': return grp(v * 100, d == null ? 0 : d) + '%';
      case 'date': return v >= 1 && v < 2958466 ? dateStr(v) : '########';
      default: return d != null ? grp(v, d, false) : gen(v);
    }
  }
  const str = v => v == null ? '' : typeof v === 'boolean' ? (v ? 'ИСТИНА' : 'ЛОЖЬ') : typeof v === 'number' ? gen(v) : String(v);
  const rank = v => typeof v === 'number' ? 0 : typeof v === 'string' ? 1 : 2;
  function cmpv(a, b) {
    if (a == null || a === '') a = typeof b === 'string' ? '' : typeof b === 'boolean' ? false : (a === '' ? '' : 0);
    if (b == null || b === '') b = typeof a === 'string' ? '' : typeof a === 'boolean' ? false : (b === '' ? '' : 0);
    const ra = rank(a), rb = rank(b); if (ra !== rb) return ra < rb ? -1 : 1;
    if (typeof a === 'string') return a.localeCompare(b, 'ru', { sensitivity: 'accent' }) < 0 ? -1 : a.localeCompare(b, 'ru', { sensitivity: 'accent' }) > 0 ? 1 : 0;
    return a < b ? -1 : a > b ? 1 : 0;
  }
  const cmpOp = (op, c) => op === '=' ? c === 0 : op === '<>' ? c !== 0 : op === '<' ? c < 0 : op === '>' ? c > 0 : op === '<=' ? c <= 0 : c >= 0;
  function num(v) {
    if (isE(v)) return v; if (v == null || v === '') return 0; if (typeof v === 'number') return v; if (typeof v === 'boolean') return v ? 1 : 0;
    const t = toNum(v); if (t != null) return t; const d = lit(v); return typeof d === 'number' ? d : err('val');
  }
  const N = v => { const x = num(sc(v)); if (isE(x)) throw x; return x; };
  const T = v => { v = sc(v); if (isE(v)) throw v; return str(v); };
  const B = v => { v = sc(v); if (isE(v)) throw v; if (typeof v === 'boolean') return v; if (v == null) return false; if (typeof v === 'number') return v !== 0; const u = String(v).toUpperCase(); if (u === 'ИСТИНА' || u === 'TRUE') return true; if (u === 'ЛОЖЬ' || u === 'FALSE') return false; throw err('val'); };
  const sc = v => v && v.rng ? (v.vals.length === 1 && v.vals[0].length === 1 ? v.vals[0][0] : err('val')) : v;
  const R = v => v && v.rng ? v : { rng: true, vals: [[isE(v) ? (() => { throw v; })() : v]] };
  const flat = v => v && v.rng ? [].concat(...v.vals) : [v];

  /* ---------- formula: lekser va parser ---------- */
  function lex(s) {
    const out = []; let i = 0;
    while (i < s.length) {
      const ch = s[i], rest = s.slice(i); let m;
      if (/\s/.test(ch)) { i++; continue; }
      if (ch === '"') {
        let j = i + 1, v = '';
        while (j < s.length) { if (s[j] === '"') { if (s[j + 1] === '"') { v += '"'; j += 2; continue; } break; } v += s[j++]; }
        if (j >= s.length) throw 'qo\'shtirnoq yopilmagan';
        out.push({ t: 's', v }); i = j + 1; continue;
      }
      if ((m = /^\$?[A-Za-z]{1,3}:\$?[A-Za-z]{1,3}(?![A-Za-zА-Яа-яЁё0-9_.(])/.exec(rest))) { out.push({ t: 'col', v: m[0].toUpperCase() }); i += m[0].length; continue; }
      if ((m = /^\$?[A-Za-z]{1,3}\$?\d+(?![A-Za-zА-Яа-яЁё0-9_.(])/.exec(rest))) { out.push({ t: 'ref', v: m[0].toUpperCase() }); i += m[0].length; continue; }
      if ((m = /^\d+(?:[.,]\d+)?(?:[eE][-+]?\d+)?/.exec(rest))) { out.push({ t: 'n', v: parseFloat(m[0].replace(',', '.')) }); i += m[0].length; continue; }
      if ((m = /^[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_.]*/.exec(rest))) { out.push({ t: 'name', v: m[0] }); i += m[0].length; continue; }
      if ((m = /^(<=|>=|<>)/.exec(rest))) { out.push({ t: 'op', v: m[1] }); i += 2; continue; }
      if ('+-*/^&=<>%:'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
      if (ch === '(' || ch === ')') { out.push({ t: ch }); i++; continue; }
      if (ch === ';' || ch === ',') { out.push({ t: ';' }); i++; continue; }
      throw 'noma\'lum belgi: ' + ch;
    }
    return out;
  }
  const AST = new Map();
  function parse(src) {
    if (AST.has(src)) return AST.get(src);
    const k = lex(src); let p = 0;
    const isOp = (...o) => k[p] && k[p].t === 'op' && o.includes(k[p].v);
    const nx = () => k[p++];
    function cmp() { let l = cat(); while (isOp('=', '<>', '<', '>', '<=', '>=')) { const op = nx().v; l = { t: 'bin', op, l, r: cat() }; } return l; }
    function cat() { let l = add(); while (isOp('&')) { nx(); l = { t: 'bin', op: '&', l, r: add() }; } return l; }
    function add() { let l = mul(); while (isOp('+', '-')) { const op = nx().v; l = { t: 'bin', op, l, r: mul() }; } return l; }
    function mul() { let l = pw(); while (isOp('*', '/')) { const op = nx().v; l = { t: 'bin', op, l, r: pw() }; } return l; }
    function pw() { let l = un(); while (isOp('^')) { nx(); l = { t: 'bin', op: '^', l, r: un() }; } return l; }
    function un() { if (isOp('-')) { nx(); return { t: 'neg', x: un() }; } if (isOp('+')) { nx(); return un(); } return post(); }
    function post() { let x = prim(); while (isOp('%')) { nx(); x = { t: 'pct', x }; } return x; }
    function prim() {
      const t = nx(); if (!t) throw 'formula tugallanmagan';
      if (t.t === 'n' || t.t === 's') return { t: t.t, v: t.v };
      if (t.t === 'col') { const [a, b] = t.v.replace(/\$/g, '').split(':'); return { t: 'rng', a: { c: Math.min(colIdx(a), colIdx(b)), r: 0 }, b: { c: Math.max(colIdx(a), colIdx(b)), r: 1e6 } }; }
      if (t.t === 'ref') {
        const a = P(t.v);
        if (isOp(':')) { nx(); const t2 = nx(); if (!t2 || t2.t !== 'ref') throw 'oraliq noto\'g\'ri'; return { t: 'rng', a, b: P(t2.v) }; }
        return { t: 'ref', c: a.c, r: a.r };
      }
      if (t.t === 'name') {
        const u = t.v.toUpperCase().replace(/Ё/g, 'Е');
        if (k[p] && k[p].t === '(') {
          nx(); const args = [];
          if (k[p] && k[p].t === ')') nx();
          else for (;;) {
            if (k[p] && (k[p].t === ';' || k[p].t === ')')) args.push({ t: 'empty' }); else args.push(cmp());
            if (k[p] && k[p].t === ';') { nx(); continue; }
            if (k[p] && k[p].t === ')') { nx(); break; }
            throw 'qavs yoki ; yetishmaydi';
          }
          return { t: 'fn', name: u, args };
        }
        if (u === 'ИСТИНА' || u === 'TRUE') return { t: 'b', v: true };
        if (u === 'ЛОЖЬ' || u === 'FALSE') return { t: 'b', v: false };
        return { t: 'bad' };
      }
      if (t.t === '(') { const x = cmp(); if (!k[p] || k[p].t !== ')') throw 'qavs yopilmagan'; nx(); return x; }
      throw 'kutilmagan belgi';
    }
    const x = cmp(); if (p < k.length) throw 'ortiqcha belgi';
    AST.set(src, x); return x;
  }
  const fnsOf = (n, out = []) => { if (!n) return out; if (n.t === 'fn') { out.push(n.name); n.args.forEach(a => fnsOf(a, out)); } else ['l', 'r', 'x'].forEach(k => n[k] && fnsOf(n[k], out)); return out; };

  /* ---------- funksiyalar ---------- */
  const F = {};
  function def(names, min, fn, lazy) { const ns = names.split(' '); ns.forEach(n => { F[n] = { fn, min, lazy, c: ns[0] }; }); }
  const canon = n => { const u = String(n).toUpperCase().replace(/Ё/g, 'Е'); return F[u] ? F[u].c : u; };
  function nums(args) {
    const out = [];
    for (const a of args) {
      if (a && a.rng) { for (const row of a.vals) for (const v of row) { if (isE(v)) throw v; if (typeof v === 'number') out.push(v); } }
      else { if (isE(a)) throw a; if (a == null) continue; const n = num(a); if (isE(n)) throw n; out.push(n); }
    }
    return out;
  }
  const sum = a => a.reduce((s, x) => s + x, 0);
  function crit(c) {
    c = sc(c); if (isE(c)) throw c;
    if (typeof c === 'number' || typeof c === 'boolean') return v => v === c || (typeof v === 'string' && toNum(v) === c);
    let s = c == null ? '' : String(c), op = '=';
    const m = /^(<=|>=|<>|<|>|=)/.exec(s); if (m) { op = m[1]; s = s.slice(op.length); }
    const n = s.trim() === '' ? null : toNum(s);
    if (n != null) return v => typeof v === 'number' ? cmpOp(op, v < n ? -1 : v > n ? 1 : 0) : op === '<>';
    if (op === '=' || op === '<>') {
      const rx = new RegExp('^' + s.replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*').replace(/\?/g, '.') + '$', 'i');
      const hit = v => s === '' ? (v == null || v === '') : (v != null && v !== '' && typeof v !== 'number' && rx.test(str(v)));
      return op === '=' ? hit : v => !hit(v);
    }
    return v => typeof v === 'string' && cmpOp(op, cmpv(v, s));
  }
  const same = (r, s) => r.vals.length === s.vals.length && r.vals[0].length === s.vals[0].length;
  def('СУММ SUM', 1, a => sum(nums(a)));
  def('СРЗНАЧ AVERAGE', 1, a => { const n = nums(a); if (!n.length) throw err('div'); return sum(n) / n.length; });
  def('МИН MIN', 1, a => { const n = nums(a); return n.length ? Math.min(...n) : 0; });
  def('МАКС MAX', 1, a => { const n = nums(a); return n.length ? Math.max(...n) : 0; });
  def('СЧЕТ COUNT', 1, a => a.reduce((s, x) => s + (x && x.rng ? flat(x).filter(v => typeof v === 'number').length : (x != null && !isE(x) && !isE(num(x)) ? 1 : 0)), 0));
  def('СЧЕТЗ COUNTA', 1, a => a.reduce((s, x) => s + (x && x.rng ? flat(x).filter(v => v != null).length : (x != null ? 1 : 0)), 0));
  def('СЧИТАТЬПУСТОТЫ COUNTBLANK', 1, a => flat(R(a[0])).filter(v => v == null || v === '').length);
  def('ПРОИЗВЕД PRODUCT', 1, a => nums(a).reduce((s, x) => s * x, 1));
  def('ОКРУГЛ ROUND', 2, a => rnd(N(a[0]), Math.trunc(N(a[1]))));
  def('ОКРУГЛВВЕРХ ROUNDUP', 2, a => { const x = N(a[0]), p = Math.pow(10, Math.trunc(N(a[1]))); return Math.sign(x) * Math.ceil(+(Math.abs(x) * p).toFixed(9)) / p; });
  def('ОКРУГЛВНИЗ ROUNDDOWN', 2, a => { const x = N(a[0]), p = Math.pow(10, Math.trunc(N(a[1]))); return Math.sign(x) * Math.floor(+(Math.abs(x) * p).toFixed(9)) / p; });
  def('ЦЕЛОЕ INT', 1, a => Math.floor(N(a[0])));
  def('ОСТАТ MOD', 2, a => { const x = N(a[0]), y = N(a[1]); if (y === 0) throw err('div'); return x - y * Math.floor(x / y); });
  def('ABS', 1, a => Math.abs(N(a[0])));
  def('КОРЕНЬ SQRT', 1, a => { const x = N(a[0]); if (x < 0) throw err('num'); return Math.sqrt(x); });
  def('СТЕПЕНЬ POWER', 2, a => Math.pow(N(a[0]), N(a[1])));
  def('ПИ PI', 0, () => Math.PI);
  def('СУММЕСЛИ SUMIF', 2, (a, ast, cx) => { const r = R(a[0]), m = crit(a[1]), s = a[2] ? cx.resize(a[2], r) : r; let t = 0; r.vals.forEach((row, i) => row.forEach((v, j) => { if (m(v)) { const x = s.vals[i] && s.vals[i][j]; if (isE(x)) throw x; if (typeof x === 'number') t += x; } })); return t; });
  def('СЧЕТЕСЛИ COUNTIF', 2, a => { const m = crit(a[1]); return flat(R(a[0])).filter(v => m(v)).length; });
  def('СРЗНАЧЕСЛИ AVERAGEIF', 2, (a, ast, cx) => { const r = R(a[0]), m = crit(a[1]), s = a[2] ? cx.resize(a[2], r) : r; const out = []; r.vals.forEach((row, i) => row.forEach((v, j) => { if (m(v)) { const x = s.vals[i] && s.vals[i][j]; if (typeof x === 'number') out.push(x); } })); if (!out.length) throw err('div'); return sum(out) / out.length; });
  function multi(a, from) { const ms = []; for (let i = from; i < a.length; i += 2) { const r = R(a[i]); ms.push([r, crit(a[i + 1])]); } return ms; }
  const ok = (ms, i, j) => ms.every(([r, m]) => m(r.vals[i] && r.vals[i][j]));
  def('СУММЕСЛИМН SUMIFS', 3, a => { const s = R(a[0]), ms = multi(a, 1); if (ms.some(([r]) => !same(r, s))) throw err('val'); let t = 0; s.vals.forEach((row, i) => row.forEach((v, j) => { if (ok(ms, i, j) && typeof v === 'number') t += v; })); return t; });
  def('СЧЕТЕСЛИМН COUNTIFS', 2, a => { const ms = multi(a, 0), f = ms[0][0]; if (ms.some(([r]) => !same(r, f))) throw err('val'); let t = 0; f.vals.forEach((row, i) => row.forEach((v, j) => { if (ok(ms, i, j)) t++; })); return t; });
  def('СРЗНАЧЕСЛИМН AVERAGEIFS', 3, a => { const s = R(a[0]), ms = multi(a, 1), out = []; s.vals.forEach((row, i) => row.forEach((v, j) => { if (ok(ms, i, j) && typeof v === 'number') out.push(v); })); if (!out.length) throw err('div'); return sum(out) / out.length; });
  def('СУММПРОИЗВ SUMPRODUCT', 1, a => { const rs = a.map(R); if (rs.some(r => !same(r, rs[0]))) throw err('val'); let t = 0; rs[0].vals.forEach((row, i) => row.forEach((v, j) => { t += rs.reduce((p, r) => p * (typeof r.vals[i][j] === 'number' ? r.vals[i][j] : 0), 1); })); return t; });
  def('МЕДИАНА MEDIAN', 1, a => { const n = nums(a).sort((x, y) => x - y); if (!n.length) throw err('num'); const h = n.length >> 1; return n.length % 2 ? n[h] : (n[h - 1] + n[h]) / 2; });
  def('МОДА МОДА.ОДН MODE MODE.SNGL', 1, a => { const n = nums(a), c = new Map(); let best = null, bc = 1; n.forEach(x => { const k = (c.get(x) || 0) + 1; c.set(x, k); if (k > bc) { bc = k; best = x; } }); if (best == null) throw err('na'); return best; });
  def('РАНГ РАНГ.РВ RANK RANK.EQ', 2, a => { const x = N(a[0]), n = nums([R(a[1])]), asc = a[2] != null && N(a[2]) !== 0; if (!n.includes(x)) throw err('na'); return 1 + n.filter(v => asc ? v < x : v > x).length; });
  def('НАИБОЛЬШИЙ LARGE', 2, a => { const n = nums([R(a[0])]).sort((x, y) => y - x), k = Math.trunc(N(a[1])); if (k < 1 || k > n.length) throw err('num'); return n[k - 1]; });
  def('НАИМЕНЬШИЙ SMALL', 2, a => { const n = nums([R(a[0])]).sort((x, y) => x - y), k = Math.trunc(N(a[1])); if (k < 1 || k > n.length) throw err('num'); return n[k - 1]; });
  def('ЕСЛИ IF', 1, (a, ev) => { const c = B(ev(a[0])), br = c ? a[1] : a[2]; if (!br) return c; if (br.t === 'empty') return 0; const r = sc(ev(br)); return r == null ? 0 : r; }, true);
  def('ЕСЛИМН IFS', 2, (a, ev) => { for (let i = 0; i + 1 < a.length; i += 2) if (B(ev(a[i]))) { const r = sc(ev(a[i + 1])); return r == null ? 0 : r; } throw err('na'); }, true);
  def('ЕСЛИОШИБКА IFERROR', 2, (a, ev) => { const v = sc(ev(a[0])); if (isE(v)) { const r = sc(ev(a[1])); return r == null ? 0 : r; } return v == null ? 0 : v; }, true);
  const bools = a => { const out = []; a.forEach(x => flat(x).forEach(v => { if (isE(v)) throw v; if (typeof v === 'boolean') out.push(v); else if (typeof v === 'number') out.push(v !== 0); else if (!(x && x.rng) && v != null) out.push(B(v)); })); if (!out.length) throw err('val'); return out; };
  def('И AND', 1, a => bools(a).every(Boolean));
  def('ИЛИ OR', 1, a => bools(a).some(Boolean));
  def('НЕ NOT', 1, a => !B(a[0]));
  def('ИСТИНА TRUE', 0, () => true);
  def('ЛОЖЬ FALSE', 0, () => false);
  def('ЕОШИБКА ISERROR', 1, (a, ev) => isE(sc(ev(a[0]))), true);
  def('ЕПУСТО ISBLANK', 1, a => sc(a[0]) == null);
  def('ЕЧИСЛО ISNUMBER', 1, a => typeof sc(a[0]) === 'number');
  def('ЕТЕКСТ ISTEXT', 1, a => typeof sc(a[0]) === 'string');
  def('СЦЕПИТЬ CONCATENATE', 1, a => a.map(T).join(''));
  def('СЦЕП CONCAT', 1, a => a.map(x => flat(x).map(v => { if (isE(v)) throw v; return str(v); }).join('')).join(''));
  def('ЛЕВСИМВ LEFT', 1, a => { const n = a[1] == null ? 1 : N(a[1]); if (n < 0) throw err('val'); return T(a[0]).slice(0, n); });
  def('ПРАВСИМВ RIGHT', 1, a => { const n = a[1] == null ? 1 : N(a[1]), s = T(a[0]); if (n < 0) throw err('val'); return n ? s.slice(-n) : ''; });
  def('ПСТР MID', 3, a => { const s = T(a[0]), st = Math.trunc(N(a[1])), n = Math.trunc(N(a[2])); if (st < 1 || n < 0) throw err('val'); return s.substr(st - 1, n); });
  def('ДЛСТР LEN', 1, a => T(a[0]).length);
  def('ПРОПИСН UPPER', 1, a => T(a[0]).toUpperCase());
  def('СТРОЧН LOWER', 1, a => T(a[0]).toLowerCase());
  def('ПРОПНАЧ PROPER', 1, a => T(a[0]).toLowerCase().replace(/(^|[^a-zа-яёўқғҳ])([a-zа-яёўқғҳ])/gi, (m, p, c) => p + c.toUpperCase()));
  def('СЖПРОБЕЛЫ TRIM', 1, a => T(a[0]).replace(/ +/g, ' ').trim());
  def('НАЙТИ FIND', 2, a => { const s = T(a[1]), st = a[2] == null ? 1 : N(a[2]), i = s.indexOf(T(a[0]), st - 1); if (i < 0) throw err('val'); return i + 1; });
  def('ПОИСК SEARCH', 2, a => { const s = T(a[1]).toLowerCase(), st = a[2] == null ? 1 : N(a[2]), i = s.indexOf(T(a[0]).toLowerCase(), st - 1); if (i < 0) throw err('val'); return i + 1; });
  def('ПОДСТАВИТЬ SUBSTITUTE', 3, a => { const s = T(a[0]), o = T(a[1]), n = T(a[2]); if (!o) return s; if (a[3] == null) return s.split(o).join(n); const k = N(a[3]); let i = -1; for (let j = 0; j < k; j++) { i = s.indexOf(o, i + 1); if (i < 0) return s; } return s.slice(0, i) + n + s.slice(i + o.length); });
  def('ЗАМЕНИТЬ REPLACE', 4, a => { const s = T(a[0]), st = N(a[1]), n = N(a[2]); return s.slice(0, st - 1) + T(a[3]) + s.slice(st - 1 + n); });
  def('ПОВТОР REPT', 2, a => T(a[0]).repeat(Math.max(0, Math.trunc(N(a[1])))));
  def('ЗНАЧЕН VALUE', 1, a => { const v = sc(a[0]); if (typeof v === 'number') return v; const n = lit(str(v)); if (typeof n !== 'number') throw err('val'); return n; });
  def('СОВПАД EXACT', 2, a => T(a[0]) === T(a[1]));
  def('ТЕКСТ TEXT', 2, a => {
    const v = sc(a[0]), f = T(a[1]); if (isE(v)) throw v; const x = typeof v === 'number' ? v : num(v); if (isE(x)) return str(v);
    if (/[ДМГDY]/i.test(f) && !/^[#0\s,.%]+$/.test(f)) { const d = fromSerial(x); return f.replace(/ГГГГ|YYYY/gi, d.y).replace(/ГГ|YY/gi, String(d.y).slice(2)).replace(/ММММ|MMMM/gi, MON[d.m - 1]).replace(/ММ|MM/gi, pad(d.m)).replace(/ДД|DD/gi, pad(d.d)).replace(/Д|D/gi, d.d); }
    const pc = /%/.test(f), dec = (/[.,](0+)/.exec(f) || ['', ''])[1].length, sep = /#[\s ]#/.test(f) || /# ##/.test(f);
    return grp(pc ? x * 100 : x, dec, sep) + (pc ? '%' : '');
  });
  def('СЕГОДНЯ TODAY', 0, () => today());
  def('ДАТА DATE', 3, a => { const d = new Date(Date.UTC(N(a[0]), N(a[1]) - 1, N(a[2]))); return Math.round((d - EPOCH) / DAY); });
  def('ГОД YEAR', 1, a => fromSerial(N(a[0])).y);
  def('МЕСЯЦ MONTH', 1, a => fromSerial(N(a[0])).m);
  def('ДЕНЬ DAY', 1, a => fromSerial(N(a[0])).d);
  def('ДЕНЬНЕД WEEKDAY', 1, a => { const w = fromSerial(N(a[0])).wd, t = a[1] == null ? 1 : N(a[1]); return t === 2 ? (w + 6) % 7 + 1 : t === 3 ? (w + 6) % 7 : w + 1; });
  def('ДНИ DAYS', 2, a => Math.floor(N(a[0])) - Math.floor(N(a[1])));
  def('РАЗНДАТ DATEDIF', 3, a => {
    const s = N(a[0]), e = N(a[1]), u = T(a[2]).toUpperCase(); if (e < s) throw err('num');
    if (u === 'D') return Math.floor(e) - Math.floor(s);
    const x = fromSerial(s), y = fromSerial(e); let m = (y.y - x.y) * 12 + (y.m - x.m); if (y.d < x.d) m--;
    if (u === 'M') return m; if (u === 'Y') return Math.floor(m / 12); if (u === 'YM') return m % 12; throw err('num');
  });
  def('ВПР VLOOKUP', 3, a => look(a, false));
  def('ГПР HLOOKUP', 3, a => look(a, true));
  const eqv = (v, x) => typeof x === 'string' ? (v != null && typeof v !== 'number' && crit('=' + x)(v)) : cmpv(v, x) === 0 && rank(v) === rank(x);
  function look(a, hz) {
    const x = sc(a[0]); if (isE(x)) throw x; let t = R(a[1]).vals; if (hz) t = t[0].map((_, j) => t.map(r => r[j]));
    const col = Math.trunc(N(a[2])), apx = a[3] == null ? true : B(a[3]);
    if (col < 1) throw err('val'); if (col > t[0].length) throw err('ref');
    let idx = -1;
    if (!apx) idx = t.findIndex(row => eqv(row[0], x));
    else for (let i = 0; i < t.length; i++) { const v = t[i][0]; if (v == null || rank(v) !== rank(x)) continue; if (cmpv(v, x) <= 0) idx = i; else break; }
    if (idx < 0) throw err('na');
    const r = t[idx][col - 1]; return r == null ? 0 : r;
  }
  def('ПОИСКПОЗ MATCH', 2, a => {
    const x = sc(a[0]), l = flat(R(a[1])), ty = a[2] == null ? 1 : N(a[2]); if (isE(x)) throw x; let idx = -1;
    if (ty === 0) idx = l.findIndex(v => eqv(v, x));
    else for (let i = 0; i < l.length; i++) { const v = l[i]; if (v == null || rank(v) !== rank(x)) continue; const c = cmpv(v, x); if (ty > 0 ? c <= 0 : c >= 0) idx = i; else break; }
    if (idx < 0) throw err('na'); return idx + 1;
  });
  def('ИНДЕКС INDEX', 2, a => {
    const t = R(a[0]).vals; let r = Math.trunc(N(a[1])), c = a[2] == null ? 1 : Math.trunc(N(a[2]));
    if (t.length === 1 && a[2] == null) { c = r; r = 1; }
    if (r < 1 || c < 1 || r > t.length || c > t[0].length) throw err('ref');
    const v = t[r - 1][c - 1]; return v == null ? 0 : v;
  });
  def('ПРОСМОТРX XLOOKUP', 3, (a, ev) => {
    const x = sc(ev(a[0])), l = flat(R(ev(a[1]))), rr = R(ev(a[2])), i = l.findIndex(v => eqv(v, x));
    if (i < 0) { if (a[3] && a[3].t !== 'empty') return sc(ev(a[3])); throw err('na'); }
    const v = rr.vals.length === 1 ? rr.vals[0][i] : rr.vals[i][0]; return v == null ? 0 : v;
  }, true);
  def('ВЫБОР CHOOSE', 2, a => { const i = Math.trunc(N(a[0])); if (i < 1 || i >= a.length) throw err('val'); return sc(a[i]); });
  const DATEFN = ['СЕГОДНЯ', 'ДАТА'];

  /* Funksiyalar katalogi (lenta menyulari va maslahat uchun) */
  const CAT = {
    'Математические': [['СУММ', 'число1; [число2]; …', 'sonlar yig\'indisi'], ['ПРОИЗВЕД', 'число1; [число2]; …', 'sonlar ko\'paytmasi'], ['ОКРУГЛ', 'число; число_разрядов', 'yaxlitlash'], ['ОКРУГЛВВЕРХ', 'число; число_разрядов', 'yuqoriga yaxlitlash'], ['ОКРУГЛВНИЗ', 'число; число_разрядов', 'pastga yaxlitlash'], ['СУММЕСЛИ', 'диапазон; критерий; [диапазон_суммирования]', 'shart bo\'yicha yig\'indi'], ['СУММЕСЛИМН', 'диапазон_суммирования; диапазон_условия1; условие1; …', 'bir nechta shart bo\'yicha yig\'indi'], ['СУММПРОИЗВ', 'массив1; [массив2]; …', 'ko\'paytmalar yig\'indisi'], ['ЦЕЛОЕ', 'число', 'butun qismi'], ['ОСТАТ', 'число; делитель', 'bo\'lishdagi qoldiq'], ['ABS', 'число', 'modul'], ['КОРЕНЬ', 'число', 'kvadrat ildiz'], ['СТЕПЕНЬ', 'число; степень', 'darajaga ko\'tarish']],
    'Статистические': [['СРЗНАЧ', 'число1; [число2]; …', 'o\'rtacha qiymat'], ['МИН', 'число1; [число2]; …', 'eng kichigi'], ['МАКС', 'число1; [число2]; …', 'eng kattasi'], ['СЧЁТ', 'значение1; [значение2]; …', 'sonli kataklar soni'], ['СЧЁТЗ', 'значение1; [значение2]; …', 'bo\'sh bo\'lmagan kataklar soni'], ['СЧИТАТЬПУСТОТЫ', 'диапазон', 'bo\'sh kataklar soni'], ['СЧЁТЕСЛИ', 'диапазон; критерий', 'shartga mos kataklar soni'], ['СЧЁТЕСЛИМН', 'диапазон_условия1; условие1; …', 'bir nechta shart bo\'yicha sanash'], ['СРЗНАЧЕСЛИ', 'диапазон; условие; [диапазон_усреднения]', 'shart bo\'yicha o\'rtacha'], ['МЕДИАНА', 'число1; [число2]; …', 'o\'rta qiymat (mediana)'], ['МОДА', 'число1; [число2]; …', 'eng ko\'p uchraydigan son'], ['РАНГ', 'число; ссылка; [порядок]', 'sonning o\'rni (reyting)'], ['НАИБОЛЬШИЙ', 'массив; k', 'k-chi eng katta son'], ['НАИМЕНЬШИЙ', 'массив; k', 'k-chi eng kichik son']],
    'Логические': [['ЕСЛИ', 'лог_выражение; [значение_если_истина]; [значение_если_ложь]', 'shartga qarab qiymat tanlash'], ['ЕСЛИМН', 'лог_выражение1; значение1; …', 'bir nechta shart'], ['И', 'логическое1; [логическое2]; …', 'hamma shart bajarilsa ИСТИНА'], ['ИЛИ', 'логическое1; [логическое2]; …', 'bittasi bajarilsa ИСТИНА'], ['НЕ', 'логическое', 'teskarisi'], ['ЕСЛИОШИБКА', 'значение; значение_если_ошибка', 'xato o\'rniga boshqa qiymat']],
    'Текстовые': [['СЦЕПИТЬ', 'текст1; [текст2]; …', 'matnlarni birlashtirish'], ['ЛЕВСИМВ', 'текст; [число_знаков]', 'chapdan belgilar'], ['ПРАВСИМВ', 'текст; [число_знаков]', 'o\'ngdan belgilar'], ['ПСТР', 'текст; начальная_позиция; число_знаков', 'o\'rtadan belgilar'], ['ДЛСТР', 'текст', 'matn uzunligi'], ['ПРОПИСН', 'текст', 'KATTA HARFLAR'], ['СТРОЧН', 'текст', 'kichik harflar'], ['ПРОПНАЧ', 'текст', 'Har So\'z Bosh Harf Bilan'], ['СЖПРОБЕЛЫ', 'текст', 'ortiqcha bo\'shliqlarni olib tashlash'], ['НАЙТИ', 'искомый_текст; просматриваемый_текст; [нач_позиция]', 'matn qayerdaligi'], ['ПОДСТАВИТЬ', 'текст; стар_текст; нов_текст; [номер_вхождения]', 'matnni almashtirish'], ['ТЕКСТ', 'значение; формат', 'sonni matn ko\'rinishiga o\'tkazish'], ['ПОВТОР', 'текст; число_повторений', 'matnni takrorlash']],
    'Дата и время': [['СЕГОДНЯ', '', 'bugungi sana'], ['ДАТА', 'год; месяц; день', 'sana yasash'], ['ГОД', 'дата', 'sanadan yil'], ['МЕСЯЦ', 'дата', 'sanadan oy'], ['ДЕНЬ', 'дата', 'sanadan kun'], ['ДЕНЬНЕД', 'дата; [тип]', 'hafta kuni raqami'], ['РАЗНДАТ', 'нач_дата; кон_дата; единица', 'ikki sana orasidagi farq ("y", "m", "d")'], ['ДНИ', 'кон_дата; нач_дата', 'kunlar soni']],
    'Ссылки и массивы': [['ВПР', 'искомое_значение; таблица; номер_столбца; [интервальный_просмотр]', 'jadvaldan qidirish (vertikal)'], ['ГПР', 'искомое_значение; таблица; номер_строки; [интервальный_просмотр]', 'jadvaldan qidirish (gorizontal)'], ['ИНДЕКС', 'массив; номер_строки; [номер_столбца]', 'oraliqdan qiymat olish'], ['ПОИСКПОЗ', 'искомое_значение; просматриваемый_массив; [тип_сопоставления]', 'qiymatning o\'rnini topish'], ['ПРОСМОТРX', 'искомое_значение; просматриваемый_массив; возвращаемый_массив', 'zamonaviy qidirish'], ['ВЫБОР', 'номер_индекса; значение1; …', 'ro\'yxatdan tanlash']]
  };
  const SYN = {}; Object.values(CAT).forEach(l => l.forEach(f => { SYN[f[0].replace(/Ё/g, 'Е')] = f; }));

  /* Formulani nusxalashda havolalarni siljitish ($ bilan qotirilganlari siljimaydi) */
  const REF_RE = /"(?:[^"]|"")*"|(\$?)([A-Z]{1,3})(\$?)(\d+)(?![A-Za-zА-Яа-яЁё0-9_.(])|[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_.]*/g;
  function shift(raw, dc, dr) {
    if (!raw || raw[0] !== '=' || (!dc && !dr)) return raw;
    return raw.replace(REF_RE, (m, d1, c, d2, r) => {
      if (c == null) return m;
      const nc = d1 ? colIdx(c) : colIdx(c) + dc, nr = d2 ? +r - 1 : +r - 1 + dr;
      if (nc < 0 || nr < 0) return '#ССЫЛКА!';
      return d1 + colName(nc) + d2 + (nr + 1);
    });
  }
  function norm(raw) {
    if (raw[0] !== '=') return raw;
    let s = raw.replace(/"(?:[^"]|"")*"?|[^"]+/g, x => x[0] === '"' ? x : x.toUpperCase()), d = 0;
    s.replace(/"(?:[^"]|"")*"?|[()]/g, x => { if (x === '(') d++; else if (x === ')') d--; return x; });
    return d > 0 ? s + ')'.repeat(d) : s;
  }
  const LISTS = [MON.map(m => m[0].toUpperCase() + m.slice(1)), ['Янв', 'Фев', 'Мар', 'Апр', 'Май', 'Июн', 'Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'], ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'], ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс']];
  const PAL = ['#4472C4', '#ED7D31', '#A5A5A5', '#FFC000', '#5B9BD5', '#70AD47', '#264478', '#9E480E'];
  const CF = { red: ['#FFC7CE', '#9C0006', 'Светло-красная заливка и темно-красный текст'], yellow: ['#FFEB9C', '#9C5700', 'Желтая заливка и темно-желтый текст'], green: ['#C6EFCE', '#006100', 'Зеленая заливка и темно-зеленый текст'] };
  const FILLS = ['', '#FFFF00', '#92D050', '#00B0F0', '#FFC000', '#FF0000', '#D9E1F2', '#E2EFDA', '#FCE4D6', '#EDEDED'];
  const FONTS = ['', '#000000', '#C00000', '#FF0000', '#00B050', '#0070C0', '#7030A0', '#FFFFFF'];

  /* ---------- ishchi varaq ---------- */
  function make(host, spec, saved, onChange) {
    spec = spec || {};
    const g0 = spec.grid || [], at0 = P(spec.at || 'A1');
    const ROWS = Math.max(spec.rows || 0, at0.r + g0.length + 8, 20);
    const COLS = Math.min(26, Math.max(spec.cols || 0, at0.c + g0.reduce((m, r) => Math.max(m, r.length), 0) + 3, 9));
    let S, memo = {}, stack = new Set(), undo = [], redo = [], clip = null;
    const each = (rg, f) => { const Q = PR(rg); for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) f(A(c, r), c, r); };
    function initial() {
      const st = { c: {}, w: {}, ch: [], cf: [], flt: null };
      Object.entries(spec.w || {}).forEach(([k, v]) => { st.w[colIdx(k)] = v; });
      g0.forEach((row, i) => row.forEach((v, j) => {
        if (v === '' || v == null) return;
        const k = A(at0.c + j, at0.r + i), raw = typeof v === 'number' ? String(v).replace('.', ',') : String(v);
        st.c[k] = { r: raw }; const lf = litFmt(raw); if (lf) st.c[k].f = { nf: lf };
        if (spec.head && i === 0) st.c[k].f = Object.assign({}, st.c[k].f, { b: 1 });
      }));
      Object.entries(spec.fmt || {}).forEach(([rg, f]) => each(rg, k => { st.c[k] = st.c[k] || { r: '' }; st.c[k].f = Object.assign({}, st.c[k].f, f); }));
      return st;
    }
    S = saved && saved.c ? JSON.parse(JSON.stringify(saved)) : initial();
    S.ch = S.ch || []; S.cf = S.cf || []; S.w = S.w || {};

    /* hisoblash */
    const cell = k => S.c[k];
    const fmtOf = (c, r) => (S.c[A(c, r)] && S.c[A(c, r)].f) || {};
    function val(c, r) {
      const k = A(c, r), x = S.c[k];
      if (!x || x.r == null || x.r === '') return null;
      if (x.r[0] !== '=' || x.r.length < 2) return x.f && x.f.nf === 'txt' ? x.r : lit(x.r);
      if (k in memo) return memo[k];
      if (stack.has(k)) return err('cyc');
      stack.add(k);
      let v;
      try { v = sc(ev(parse(x.r.slice(1)))); } catch (e) { v = isE(e) ? e : err('name'); }
      stack.delete(k);
      if (typeof v === 'number' && !isFinite(v)) v = err('num');
      return (memo[k] = v);
    }
    function rangeV(c1, r1, c2, r2) {
      c1 = Math.max(0, c1); r1 = Math.max(0, r1); c2 = Math.min(c2, COLS - 1); r2 = Math.min(r2, ROWS - 1);
      const vals = []; for (let r = r1; r <= r2; r++) { const row = []; for (let c = c1; c <= c2; c++) row.push(val(c, r)); vals.push(row); }
      if (!vals.length) vals.push([null]);
      return { rng: true, vals, c0: c1, r0: r1 };
    }
    const cx = { resize: (s, r) => s && s.rng ? rangeV(s.c0, s.r0, s.c0 + r.vals[0].length - 1, s.r0 + r.vals.length - 1) : R(s) };
    function ev(n) {
      switch (n.t) {
        case 'n': case 's': case 'b': return n.v;
        case 'empty': return null;
        case 'bad': return err('name');
        case 'ref': return n.c < COLS && n.r < ROWS ? val(n.c, n.r) : null;
        case 'rng': return rangeV(Math.min(n.a.c, n.b.c), Math.min(n.a.r, n.b.r), Math.max(n.a.c, n.b.c), Math.max(n.a.r, n.b.r));
        case 'neg': { const x = num(sc(ev(n.x))); return isE(x) ? x : -x; }
        case 'pct': { const x = num(sc(ev(n.x))); return isE(x) ? x : x / 100; }
        case 'bin': return bin(n.op, sc(ev(n.l)), sc(ev(n.r)));
        case 'fn': return call(n.name, n.args);
      }
      return err('val');
    }
    function bin(op, a, b) {
      if (isE(a)) return a; if (isE(b)) return b;
      if (op === '&') return str(a) + str(b);
      if (['=', '<>', '<', '>', '<=', '>='].includes(op)) return cmpOp(op, cmpv(a, b));
      const x = num(a), y = num(b); if (isE(x)) return x; if (isE(y)) return y;
      switch (op) { case '+': return x + y; case '-': return x - y; case '*': return x * y; case '/': return y === 0 ? err('div') : x / y; case '^': return Math.pow(x, y); }
    }
    function call(name, args) {
      const f = F[name]; if (!f) return err('name');
      if (args.length < f.min) return err('val');
      try {
        if (f.lazy) return f.fn(args, ev);
        const vals = args.map(a => a.t === 'empty' ? null : ev(a));
        return f.fn(vals, args, cx);
      } catch (e) { if (isE(e)) return e; throw e; }
    }
    const dirty = () => { memo = {}; };

    /* holat */
    const snap = () => JSON.stringify(S);
    function save(before) { undo.push(before); if (undo.length > 80) undo.shift(); redo = []; }
    function changed() { dirty(); render(); if (onChange) onChange(); }
    function mutate(fn) { const b = snap(); fn(); if (snap() !== b) { save(b); changed(); } }
    function setRaw(k, raw) {
      const x = S.c[k] || (S.c[k] = { r: '' });
      x.r = raw;
      const lf = litFmt(raw); if (lf && (!x.f || !x.f.nf)) x.f = Object.assign({}, x.f, { nf: lf });
      if (raw[0] === '=') { try { const t = parse(raw.slice(1)); if (t.t === 'fn' && DATEFN.includes(F[t.name] && F[t.name].c) && (!x.f || !x.f.nf)) x.f = Object.assign({}, x.f, { nf: 'date' }); } catch (e) {} }
      if (!x.r && !x.f) delete S.c[k];
    }
    const setFmt = (k, f) => { const x = S.c[k] || (S.c[k] = { r: '' }); x.f = Object.assign({}, x.f, f); Object.keys(x.f).forEach(q => { if (x.f[q] == null || x.f[q] === '') delete x.f[q]; }); if (!Object.keys(x.f).length) delete x.f; if (!x.r && !x.f) delete S.c[k]; };

    /* ---------- UI ---------- */
    let cur = { c: 0, r: 0 }, ext = { c: 0, r: 0 }, editing = null, point = null, tab = 'h';
    const rect = () => ({ c1: Math.min(cur.c, ext.c), r1: Math.min(cur.r, ext.r), c2: Math.max(cur.c, ext.c), r2: Math.max(cur.r, ext.r) });
    const W = c => S.w[c] || 72;
    const btn = (a, label, title, cls) => '<button type="button" class="xl-b' + (cls ? ' ' + cls : '') + '" data-a="' + a + '" title="' + esc(title) + '">' + label + '</button>';
    const grpH = (name, body) => '<div class="xl-grp"><div class="xl-gb">' + body + '</div><span class="xl-gn">' + name + '</span></div>';
    const RIB = {
      h: grpH('Буфер обмена', btn('paste', '<b>📋</b><span>Вставить</span>', 'Вставить (Ctrl+V) — qo\'yish', 'big') + '<div class="xl-col">' + btn('cut', '✂ Вырезать', 'Вырезать (Ctrl+X) — qirqib olish') + btn('copy', '⧉ Копировать', 'Копировать (Ctrl+C) — nusxa olish') + '</div>') +
        grpH('Шрифт', btn('b', '<b>Ж</b>', 'Полужирный (Ctrl+B) — qalin') + btn('i', '<i>К</i>', 'Курсив (Ctrl+I) — qiya') + btn('u', '<u>Ч</u>', 'Подчеркнутый (Ctrl+U) — tagiga chizilgan') + btn('bg', '<span class="xl-sw" style="--sw:#FFFF00">A</span>▾', 'Цвет заливки — katak rangi') + btn('fc', '<span class="xl-sw xl-swt" style="--sw:#C00000">A</span>▾', 'Цвет текста — matn rangi')) +
        grpH('Выравнивание', btn('al-l', '<span class="xl-al l"></span>', 'Выровнять по левому краю — chapga') + btn('al-c', '<span class="xl-al c"></span>', 'По центру — markazga') + btn('al-r', '<span class="xl-al r"></span>', 'Выровнять по правому краю — o\'ngga')) +
        grpH('Число', '<select class="xl-nf" title="Числовой формат — son formati"><option value="">Общий</option><option value="num">Числовой</option><option value="money">Денежный</option><option value="pct">Процентный</option><option value="date">Дата</option><option value="txt">Текстовый</option></select><div class="xl-row">' + btn('pct', '%', 'Процентный формат — foiz') + btn('sep', '000', 'Формат с разделителями — xonalarni ajratish') + btn('dec+', ',0→,00', 'Увеличить разрядность — kasr xonasini ko\'paytirish') + btn('dec-', ',00→,0', 'Уменьшить разрядность — kasr xonasini kamaytirish') + '</div>') +
        grpH('Стили', btn('cf', '<b>▦</b><span>Условное<br>форматирование ▾</span>', 'Условное форматирование — shartli formatlash', 'big')) +
        grpH('Редактирование', btn('sum', '<b>Σ</b><span>Автосумма ▾</span>', 'Автосумма (Alt+=) — avtomatik yig\'indi', 'big') + btn('sortm', '<b>⇅</b><span>Сортировка<br>и фильтр ▾</span>', 'Сортировка и фильтр — saralash va filtr', 'big') + btn('clear', '<b>⌫</b><span>Очистить</span>', 'Очистить — tozalash', 'big')),
      i: grpH('Диаграммы', btn('ch-col', '<b>📊</b><span>Гистограмма</span>', 'Гистограмма — ustunli diagramma', 'big') + btn('ch-line', '<b>📈</b><span>График</span>', 'График — chiziqli diagramma', 'big') + btn('ch-pie', '<b>◔</b><span>Круговая</span>', 'Круговая — doiraviy diagramma', 'big')) + '<p class="xl-hint">Avval ma\'lumotlar oralig\'ini belgilang, keyin diagramma turini tanlang.</p>',
      f: grpH('Библиотека функций', btn('fx', '<b>fx</b><span>Вставить<br>функцию</span>', 'Вставить функцию (Shift+F3)', 'big') + btn('sum', '<b>Σ</b><span>Автосумма ▾</span>', 'Автосумма', 'big') + Object.keys(CAT).map(k => btn('cat:' + k, '<b>' + ({ 'Математические': '∑', 'Статистические': 'x̄', 'Логические': '?', 'Текстовые': 'A', 'Дата и время': '🕒', 'Ссылки и массивы': '🔍' })[k] + '</b><span>' + k.replace(' и ', '<br>и ') + ' ▾</span>', k, 'big')).join('')),
      d: grpH('Сортировка и фильтр', btn('sort-a', '<b>А↓Я</b><span>Сортировка<br>от А до Я</span>', 'Сортировка по возрастанию — o\'sish tartibida', 'big') + btn('sort-z', '<b>Я↓А</b><span>Сортировка<br>от Я до А</span>', 'Сортировка по убыванию — kamayish tartibida', 'big') + btn('flt', '<b>⏷</b><span>Фильтр</span>', 'Фильтр (Ctrl+Shift+L) — filtr', 'big') + btn('flt-x', '<b>⨯</b><span>Очистить</span>', 'Очистить фильтр — filtrni tozalash', 'big'))
    };
    let head = '<tr><th class="xl-c0"><span class="xl-all" title="Выделить все"></span></th>';
    for (let c = 0; c < COLS; c++) head += '<th data-hc="' + c + '">' + colName(c) + '<i class="xl-rz" data-rz="' + c + '"></i></th>';
    let body = '';
    for (let r = 0; r < ROWS; r++) { body += '<tr data-r="' + r + '"><th data-hr="' + r + '">' + (r + 1) + '</th>'; for (let c = 0; c < COLS; c++) body += '<td data-c="' + c + '"><div></div></td>'; body += '</tr>'; }
    host.innerHTML = '<div class="xl"><div class="xl-top"><span class="xl-logo">X</span><span>' + esc(spec.file || 'Книга1') + ' — Excel</span><span class="xl-sv">Avtomatik saqlanadi</span></div>' +
      '<div class="xl-tabs" role="tablist"><span class="xl-tab xl-file">Файл</span>' + [['h', 'Главная'], ['i', 'Вставка'], ['f', 'Формулы'], ['d', 'Данные']].map(t => '<button type="button" class="xl-tab" role="tab" data-tab="' + t[0] + '">' + t[1] + '</button>').join('') + '<span class="xl-sp"></span>' + btn('undo', '↶', 'Отменить (Ctrl+Z) — bekor qilish', 'xl-ur') + btn('redo', '↷', 'Вернуть (Ctrl+Y) — qaytarish', 'xl-ur') + '</div>' +
      '<div class="xl-rib"></div>' +
      '<div class="xl-fb"><input class="xl-nm" aria-label="Имя (katak manzili)" spellcheck="false"><span class="xl-fxi" title="Вставить функцию">fx</span><input class="xl-fx" aria-label="Строка формул" spellcheck="false" autocomplete="off"></div>' +
      '<div class="xl-gw" tabindex="0" aria-label="Excel varag\'i"><table class="xl-g"><colgroup><col style="width:38px">' + Array.from({ length: COLS }, (_, c) => '<col data-cg="' + c + '" style="width:' + W(c) + 'px">').join('') + '</colgroup><thead>' + head + '</thead><tbody>' + body + '</tbody></table>' +
      '<div class="xl-box" hidden><i class="xl-fh" title="Маркер заполнения: torting yoki ikki marta bosing"></i></div><div class="xl-ant" hidden></div><div class="xl-fill" hidden></div><input class="xl-ed" hidden spellcheck="false" autocomplete="off"><textarea class="xl-kb" aria-label="Katak" spellcheck="false" autocomplete="off" rows="1"></textarea><div class="xl-tip" hidden></div><div class="xl-chs"></div></div>' +
      '<div class="xl-sb"><span class="xl-sheet">Лист1</span><span class="xl-sm" role="status">Готово</span><span class="xl-agg"></span></div><div class="xl-pop" hidden></div></div>';
    const $ = s => host.querySelector(s), $$ = s => Array.from(host.querySelectorAll(s));
    const kb = $('.xl-kb'), gw = $('.xl-gw'), tbl = $('.xl-g'), box = $('.xl-box'), ed = $('.xl-ed'), fx = $('.xl-fx'), nm = $('.xl-nm'), pop = $('.xl-pop'), tip = $('.xl-tip'), msg = $('.xl-sm');
    const trs = $$('tbody tr'), tds = trs.map(tr => Array.from(tr.querySelectorAll('td')));
    const say = (t, bad) => { msg.textContent = t || 'Готово'; msg.classList.toggle('bad', !!bad); if (t) { clearTimeout(say.t); say.t = setTimeout(() => { msg.textContent = 'Готово'; msg.classList.remove('bad'); }, 5000); } };
    function setTab(t) { tab = t; $$('.xl-tab[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === t)); $('.xl-rib').innerHTML = RIB[t]; syncRibbon(); }

    /* filtr: yashirin satrlar */
    function hiddenRow(r) {
      const f = S.flt; if (!f) return false; const Q = PR(f.rg);
      if (r <= Q.r1 || r > Q.r2) return false;
      return Object.entries(f.k || {}).some(([c, allow]) => !allow.includes(show(val(+c, r), fmtOf(+c, r))));
    }
    function cfStyle(c, r) {
      const k = A(c, r);
      for (let i = S.cf.length - 1; i >= 0; i--) {
        const R0 = S.cf[i], Q = PR(R0.rg); if (c < Q.c1 || c > Q.c2 || r < Q.r1 || r > Q.r2) continue;
        const v = val(c, r); if (v == null || isE(v)) continue; let hit = false;
        const a = lit(String(R0.a)), b = lit(String(R0.b));
        if (R0.op === 'has') hit = str(v).toLowerCase().includes(String(R0.a).toLowerCase());
        else if (typeof v === 'number' && typeof a === 'number') hit = R0.op === 'gt' ? v > a : R0.op === 'lt' ? v < a : R0.op === 'eq' ? v === a : R0.op === 'bt' ? v >= Math.min(a, b) && v <= Math.max(a, b) : false;
        else if (R0.op === 'eq') hit = str(v).toLowerCase() === String(R0.a).toLowerCase();
        if (hit) return CF[R0.st] || CF.red;
      }
      return k && null;
    }
    function render() {
      for (let r = 0; r < ROWS; r++) {
        trs[r].style.display = hiddenRow(r) ? 'none' : '';
        for (let c = 0; c < COLS; c++) {
          const td = tds[r][c], x = S.c[A(c, r)], f = (x && x.f) || {}, v = val(c, r), d = td.firstChild;
          let t = show(v, f);
          const cf = cfStyle(c, r);
          let al = f.al || (isE(v) || typeof v === 'boolean' ? 'c' : typeof v === 'number' ? 'r' : 'l');
          td.className = 'xa-' + al + (isE(v) ? ' xe' : '');
          td.style.background = cf ? cf[0] : f.bg || '';
          d.style.cssText = (f.b ? 'font-weight:700;' : '') + (f.i ? 'font-style:italic;' : '') + (f.u ? 'text-decoration:underline;' : '') + ((cf && cf[1]) || f.fc ? 'color:' + ((cf && cf[1]) || f.fc) + ';' : '');
          if (typeof v === 'number' && t.length * 7.2 > W(c) - 6) t = fit(v, f, Math.floor((W(c) - 6) / 7.2));
          if (typeof v === 'string' && al === 'l' && v) {
            let w = W(c); for (let j = c + 1; j < COLS && j < c + 8; j++) { const y = S.c[A(j, r)]; if (y && y.r) break; w += W(j); }
            if (w > W(c)) d.style.width = (w - 6) + 'px';
          }
          d.textContent = t;
          while (td.childNodes.length > 1) td.lastChild.remove();
          if (S.flt && PR(S.flt.rg).r1 === r && c >= PR(S.flt.rg).c1 && c <= PR(S.flt.rg).c2) { const b = document.createElement('button'); b.type = 'button'; b.className = 'xl-fbtn' + (S.flt.k && S.flt.k[c] ? ' on' : ''); b.dataset.fc = c; b.textContent = '▾'; b.title = 'Фильтр'; td.appendChild(b); }
        }
      }
      drawCharts(); drawSel();
    }
    function fit(v, f, mx) {
      if (!f.nf && f.dec == null) {
        for (let d = 9; d >= 0; d--) { let t = grp(v, d, false); if (t.includes(',')) t = t.replace(/0+$/, '').replace(/,$/, ''); if (t.length <= mx) return t; }
        if (mx >= 6) return v.toExponential(Math.max(0, mx - 6)).replace('.', ',').replace('e', 'E');
      }
      return '#'.repeat(Math.max(1, mx));
    }
    const tw = () => { let w = 38; for (let c = 0; c < COLS; c++) w += W(c); tbl.style.width = w + 'px'; };
    function cellRect(c, r) { const td = tds[r][c]; return { x: td.offsetLeft, y: td.offsetTop, w: td.offsetWidth, h: td.offsetHeight }; }
    function placeOver(el, Q) {
      const a = cellRect(Q.c1, Q.r1), b = cellRect(Q.c2, Q.r2);
      el.style.left = a.x - 1 + 'px'; el.style.top = a.y - 1 + 'px'; el.style.width = b.x + b.w - a.x + 1 + 'px'; el.style.height = b.y + b.h - a.y + 1 + 'px';
    }
    function drawSel() {
      const Q = rect(); box.hidden = false; placeOver(box, Q);
      $$('.xl-g .in').forEach(td => td.classList.remove('in'));
      $$('.xl-g th.hs').forEach(th => th.classList.remove('hs'));
      for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) if (r !== cur.r || c !== cur.c) tds[r][c].classList.add('in');
      for (let c = Q.c1; c <= Q.c2; c++) tbl.querySelector('th[data-hc="' + c + '"]').classList.add('hs');
      for (let r = Q.r1; r <= Q.r2; r++) tbl.querySelector('th[data-hr="' + r + '"]').classList.add('hs');
      { const a = cellRect(cur.c, cur.r); kb.style.left = a.x + 'px'; kb.style.top = a.y + 'px'; }
      nm.value = RS(Q.c1 === Q.c2 && Q.r1 === Q.r2 ? Q : { c1: cur.c, r1: cur.r, c2: cur.c, r2: cur.r });
      if (!editing) { const x = S.c[A(cur.c, cur.r)]; fx.value = x ? x.r : ''; }
      if (clip) { const ant = $('.xl-ant'); ant.hidden = false; placeOver(ant, clip.Q); } else $('.xl-ant').hidden = true;
      agg(); syncRibbon();
    }
    function agg() {
      const Q = rect(); let n = 0, cnt = 0, s = 0;
      if (Q.c1 !== Q.c2 || Q.r1 !== Q.r2) for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) { if (hiddenRow(r)) continue; const v = val(c, r); if (v != null && v !== '') cnt++; if (typeof v === 'number') { n++; s += v; } }
      $('.xl-agg').innerHTML = cnt > 1 ? (n ? '<span>Среднее: ' + esc(gen(rnd(s / n, 10))) + '</span>' : '') + '<span>Количество: ' + cnt + '</span>' + (n ? '<span>Сумма: ' + esc(gen(rnd(s, 10))) + '</span>' : '') : '';
    }
    function syncRibbon() {
      const f = fmtOf(cur.c, cur.r), sel = $('.xl-nf'); if (sel) sel.value = f.nf || '';
      [['b', f.b], ['i', f.i], ['u', f.u], ['al-l', f.al === 'l'], ['al-c', f.al === 'c'], ['al-r', f.al === 'r'], ['flt', !!S.flt]].forEach(([a, on]) => { const b = host.querySelector('.xl-rib [data-a="' + a + '"]'); if (b) b.classList.toggle('on', !!on); });
    }
    function scrollTo(c, r) {
      const a = cellRect(c, r), hw = 38, hh = 22;
      if (a.x - hw < gw.scrollLeft) gw.scrollLeft = a.x - hw; else if (a.x + a.w > gw.scrollLeft + gw.clientWidth) gw.scrollLeft = a.x + a.w - gw.clientWidth;
      if (a.y - hh < gw.scrollTop) gw.scrollTop = a.y - hh; else if (a.y + a.h > gw.scrollTop + gw.clientHeight) gw.scrollTop = a.y + a.h - gw.clientHeight;
    }
    function go(c, r, keep) {
      c = Math.max(0, Math.min(COLS - 1, c)); r = Math.max(0, Math.min(ROWS - 1, r));
      if (keep) ext = { c, r }; else { cur = { c, r }; ext = { c, r }; }
      drawSel(); scrollTo(c, r);
    }

    /* tahrirlash */
    function startEdit(v, mode) {
      if (editing) return;
      const k = A(cur.c, cur.r), x = S.c[k];
      editing = { k, enter: v != null, orig: x ? x.r : '' };
      ed.value = v != null ? v : (x ? x.r : '');
      const a = cellRect(cur.c, cur.r); ed.hidden = false;
      ed.style.left = a.x + 'px'; ed.style.top = a.y + 'px'; ed.style.minWidth = a.w + 'px'; ed.style.height = a.h + 'px';
      fx.value = ed.value; point = null;
      if (mode === 'fx') { fx.focus(); } else { ed.focus(); ed.setSelectionRange(ed.value.length, ed.value.length); }
      hint();
    }
    const activeIn = () => document.activeElement === fx ? fx : ed;
    function commit(dc, dr) {
      if (!editing) return true;
      let v = activeIn().value;
      if (v[0] === '=' && v.length > 1) { v = norm(v); try { parse(v.slice(1)); } catch (e) { say('Formulada xato: ' + e + '. Qavslar, ";" va qo\'shtirnoqlarni tekshiring.', true); return false; } }
      else if (v === '=') v = '';
      const k = editing.k, before = snap();
      setRaw(k, v);
      editing = null; point = null; ed.hidden = true; tip.hidden = true;
      if (snap() !== before) { save(before); dirty(); }
      render(); if (onChange) onChange();
      const p = P(k); go(p.c + (dc || 0), p.r + (dr || 0));
      kb.focus({ preventScroll: true });
      return true;
    }
    function cancel() { if (!editing) return; editing = null; point = null; ed.hidden = true; tip.hidden = true; drawSel(); kb.focus({ preventScroll: true }); }
    function hint() {
      const inp = activeIn(), v = inp.value.slice(0, inp.selectionStart == null ? inp.value.length : inp.selectionStart);
      if (!editing || v[0] !== '=') { tip.hidden = true; return; }
      let d = 0, name = null;
      for (let i = v.length - 1; i >= 0; i--) { const ch = v[i]; if (ch === ')') d++; else if (ch === '(') { if (d) d--; else { const m = /([A-Za-zА-Яа-яЁё.]+)$/.exec(v.slice(0, i)); name = m && m[1].toUpperCase().replace(/Ё/g, 'Е'); break; } } }
      const s = name && SYN[canon(name)];
      if (!s) { tip.hidden = true; return; }
      const a = cellRect(cur.c, cur.r); tip.hidden = false; tip.style.left = a.x + 'px'; tip.style.top = a.y + a.h + 2 + 'px';
      tip.innerHTML = '<b>' + esc(s[0]) + '</b>(' + esc(s[1]) + ')<small>' + esc(s[2]) + '</small>';
    }
    const canPoint = () => { if (!editing) return false; const inp = activeIn(), v = inp.value; if (v[0] !== '=') return false; if (point && point.inp === inp && inp.selectionStart === point.s + point.len) return true; const b = v.slice(0, inp.selectionStart).replace(/\s+$/, ''); return /[=(+\-*/^&;:,<>]$/.test(b); };
    function putRef(Q) {
      const inp = activeIn(), txt = RS(Q);
      let s = inp.selectionStart, e2 = inp.selectionEnd;
      if (point && point.inp === inp && s === point.s + point.len) s = point.s;
      inp.value = inp.value.slice(0, s) + txt + inp.value.slice(e2);
      point = { inp, s, len: txt.length };
      inp.setSelectionRange(s + txt.length, s + txt.length);
      (inp === fx ? ed : fx).value = inp.value; hint();
      const ant = $('.xl-fill'); ant.hidden = false; ant.className = 'xl-fill pt'; placeOver(ant, Q);
    }
    function insertFn(name) {
      closePop();
      if (editing && activeIn().value[0] === '=') { const inp = activeIn(), s = inp.selectionStart; inp.value = inp.value.slice(0, s) + name + '(' + inp.value.slice(inp.selectionEnd); inp.setSelectionRange(s + name.length + 1, s + name.length + 1); (inp === fx ? ed : fx).value = inp.value; inp.focus(); hint(); return; }
      if (editing) commit(0, 0);
      startEdit('=' + name + '(');
    }

    /* ma'lumot amallari */
    const region = () => {
      const Q = rect(); if (Q.c1 !== Q.c2 || Q.r1 !== Q.r2) return Q;
      const has = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS && S.c[A(c, r)] && S.c[A(c, r)].r;
      let q = { c1: cur.c, r1: cur.r, c2: cur.c, r2: cur.r }, grew = true;
      while (grew) {
        grew = false;
        for (let c = q.c1 - 1; c <= q.c2 + 1; c++) { if (has(c, q.r1 - 1)) { q.r1--; grew = true; break; } }
        for (let c = q.c1 - 1; c <= q.c2 + 1; c++) { if (has(c, q.r2 + 1)) { q.r2++; grew = true; break; } }
        for (let r = q.r1 - 1; r <= q.r2 + 1; r++) { if (has(q.c1 - 1, r)) { q.c1--; grew = true; break; } }
        for (let r = q.r1 - 1; r <= q.r2 + 1; r++) { if (has(q.c2 + 1, r)) { q.c2++; grew = true; break; } }
      }
      return q;
    };
    const isHead = Q => { let txt = 0, all = 0, bold = 0; for (let c = Q.c1; c <= Q.c2; c++) { const v = val(c, Q.r1); if (v == null) continue; all++; if (typeof v === 'string') txt++; if (fmtOf(c, Q.r1).b) bold++; } if (!all || txt !== all) return false; if (bold) return true; for (let c = Q.c1; c <= Q.c2; c++) if (typeof val(c, Q.r1 + 1) === 'number') return true; return false; };
    function sortBy(desc, Q, col) {
      Q = Q || region(); col = col == null ? cur.c : col; if (col < Q.c1 || col > Q.c2) col = Q.c1;
      const h = isHead(Q) ? 1 : 0, rows = [];
      for (let r = Q.r1 + h; r <= Q.r2; r++) { const cells = []; for (let c = Q.c1; c <= Q.c2; c++) cells.push(S.c[A(c, r)] ? JSON.parse(JSON.stringify(S.c[A(c, r)])) : null); rows.push({ r, key: val(col, r), cells }); }
      rows.sort((a, b) => { if (a.key == null) return b.key == null ? 0 : 1; if (b.key == null) return -1; const c = cmpv(a.key, b.key); return desc ? -c : c; });
      mutate(() => rows.forEach((row, i) => { const r = Q.r1 + h + i; row.cells.forEach((x, j) => { const k = A(Q.c1 + j, r); if (x) { x.r = shift(x.r, 0, r - row.r); S.c[k] = x; } else delete S.c[k]; }); }));
      say('Сортировка: ' + colName(col) + ' ustuni bo\'yicha ' + (desc ? 'kamayish' : 'o\'sish') + ' tartibida');
    }
    function autosum(fn) {
      fn = fn || 'СУММ';
      const Q = rect();
      if (Q.r1 !== Q.r2 || Q.c1 !== Q.c2) { mutate(() => { for (let c = Q.c1; c <= Q.c2; c++) setRaw(A(c, Q.r2 + 1), '=' + fn + '(' + RS({ c1: c, r1: Q.r1, c2: c, r2: Q.r2 }) + ')'); }); go(Q.c1, Q.r2 + 1); return; }
      const isN = (c, r) => typeof val(c, r) === 'number';
      let r = cur.r - 1, q = null;
      if (r >= 0 && isN(cur.c, r)) { while (r - 1 >= 0 && isN(cur.c, r - 1)) r--; q = { c1: cur.c, r1: r, c2: cur.c, r2: cur.r - 1 }; }
      else if (cur.c > 0 && isN(cur.c - 1, cur.r)) { let c = cur.c - 1; while (c - 1 >= 0 && isN(c - 1, cur.r)) c--; q = { c1: c, r1: cur.r, c2: cur.c - 1, r2: cur.r }; }
      if (editing) commit(0, 0);
      startEdit('=' + fn + '(' + (q ? RS(q) : '') + ')');
      if (q) { ed.setSelectionRange(ed.value.length - 1 - RS(q).length, ed.value.length - 1); }
    }
    function doCopy(cut) {
      const Q = rect(), cells = [];
      for (let r = Q.r1; r <= Q.r2; r++) { const row = []; for (let c = Q.c1; c <= Q.c2; c++) row.push(S.c[A(c, r)] ? JSON.parse(JSON.stringify(S.c[A(c, r)])) : null); cells.push(row); }
      clip = { Q, cells, cut, tsv: cells.map((row, i) => row.map((x, j) => show(val(Q.c1 + j, Q.r1 + i), x && x.f)).join('\t')).join('\n') };
      drawSel(); say(cut ? 'Вырезано: endi joyni tanlab Ctrl+V bosing' : 'Скопировано: endi joyni tanlab Ctrl+V bosing');
      return clip.tsv;
    }
    function doPaste() {
      if (!clip) return say('Avval nusxa oling (Ctrl+C)', true);
      const Q = rect(), h = clip.cells.length, w = clip.cells[0].length;
      const th = Q.r2 - Q.r1 + 1 > h && (Q.r2 - Q.r1 + 1) % h === 0 ? Q.r2 - Q.r1 + 1 : h, tw = Q.c2 - Q.c1 + 1 > w && (Q.c2 - Q.c1 + 1) % w === 0 ? Q.c2 - Q.c1 + 1 : w;
      mutate(() => {
        if (clip.cut) for (let r = clip.Q.r1; r <= clip.Q.r2; r++) for (let c = clip.Q.c1; c <= clip.Q.c2; c++) delete S.c[A(c, r)];
        for (let i = 0; i < th; i++) for (let j = 0; j < tw; j++) {
          const x = clip.cells[i % h][j % w], c = Q.c1 + j, r = Q.r1 + i; if (c >= COLS || r >= ROWS) continue;
          const k = A(c, r);
          if (!x) { delete S.c[k]; continue; }
          S.c[k] = { r: clip.cut ? x.r : shift(x.r, c - (clip.Q.c1 + j % w), r - (clip.Q.r1 + i % h)) }; if (x.f) S.c[k].f = Object.assign({}, x.f);
        }
      });
      ext = { c: Math.min(COLS - 1, Q.c1 + tw - 1), r: Math.min(ROWS - 1, Q.r1 + th - 1) }; cur = { c: Q.c1, r: Q.r1 };
      if (clip.cut) clip = null;
      drawSel();
    }
    function pasteText(t) {
      const rows = t.replace(/\r/g, '').replace(/\n$/, '').split('\n').map(l => l.split('\t'));
      mutate(() => rows.forEach((row, i) => row.forEach((v, j) => { const c = cur.c + j, r = cur.r + i; if (c < COLS && r < ROWS) setRaw(A(c, r), v.trim()); })));
    }
    function clearRange(all) { const Q = rect(); mutate(() => { for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) { const k = A(c, r); if (all) delete S.c[k]; else if (S.c[k]) { S.c[k].r = ''; if (!S.c[k].f) delete S.c[k]; } } }); }
    function fmtRange(f, toggle) {
      const Q = rect(); let on;
      if (toggle) on = !fmtOf(cur.c, cur.r)[toggle];
      mutate(() => { for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) setFmt(A(c, r), toggle ? { [toggle]: on ? 1 : null } : f); });
    }
    function decStep(d) {
      const Q = rect();
      mutate(() => { for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) {
        const f = fmtOf(c, r), v = val(c, r); let cur0 = f.dec;
        if (cur0 == null) cur0 = f.nf === 'num' || f.nf === 'money' ? 2 : f.nf === 'pct' ? 0 : (typeof v === 'number' ? ((gen(v).split(',')[1] || '').length) : 0);
        setFmt(A(c, r), { dec: Math.max(0, Math.min(10, cur0 + d)) });
      } });
    }
    /* avtoto'ldirish */
    function series(src, n) {
      const raws = src.map(x => (x && x.r) || '');
      const nums0 = raws.map(r => r && r[0] !== '=' ? lit(r) : null);
      const allNum = raws.length > 1 && nums0.every(v => typeof v === 'number');
      if (allNum) { const step = (nums0[nums0.length - 1] - nums0[0]) / (nums0.length - 1); return i => ({ r: gen(rnd(nums0[0] + step * (src.length + i), 10)) }); }
      if (raws.length === 1) {
        const r0 = raws[0];
        for (const L of LISTS) { const j = L.findIndex(x => x.toLowerCase() === r0.toLowerCase()); if (j >= 0) return i => ({ r: L[(j + 1 + i) % L.length] }); }
        const m = /^(.*?)(\d+)$/.exec(r0); if (m && r0[0] !== '=' && typeof lit(r0) !== 'number') return i => ({ r: m[1] + (+m[2] + 1 + i) });
      }
      return null;
    }
    function fill(T2) {
      const Q = rect();
      mutate(() => {
        const down = T2.r2 > Q.r2, up = T2.r1 < Q.r1, right = T2.c2 > Q.c2, left = T2.c1 < Q.c1;
        if (down || up) for (let c = Q.c1; c <= Q.c2; c++) {
          const src = []; for (let r = Q.r1; r <= Q.r2; r++) src.push(S.c[A(c, r)] || null);
          const s = down ? series(src) : null, n = down ? T2.r2 - Q.r2 : Q.r1 - T2.r1;
          for (let i = 0; i < n; i++) {
            const r = down ? Q.r2 + 1 + i : Q.r1 - 1 - i, si = down ? i % src.length : src.length - 1 - (i % src.length), x = src[si], k = A(c, r);
            if (s) { S.c[k] = Object.assign({ r: s(i).r }, x && x.f ? { f: Object.assign({}, x.f) } : {}); continue; }
            if (!x) { delete S.c[k]; continue; }
            S.c[k] = { r: shift(x.r, 0, r - (Q.r1 + si)) }; if (x.f) S.c[k].f = Object.assign({}, x.f);
          }
        }
        if (right || left) for (let r = Q.r1; r <= Q.r2; r++) {
          const src = []; for (let c = Q.c1; c <= Q.c2; c++) src.push(S.c[A(c, r)] || null);
          const s = right ? series(src) : null, n = right ? T2.c2 - Q.c2 : Q.c1 - T2.c1;
          for (let i = 0; i < n; i++) {
            const c = right ? Q.c2 + 1 + i : Q.c1 - 1 - i, si = right ? i % src.length : src.length - 1 - (i % src.length), x = src[si], k = A(c, r);
            if (s) { S.c[k] = Object.assign({ r: s(i).r }, x && x.f ? { f: Object.assign({}, x.f) } : {}); continue; }
            if (!x) { delete S.c[k]; continue; }
            S.c[k] = { r: shift(x.r, c - (Q.c1 + si), 0) }; if (x.f) S.c[k].f = Object.assign({}, x.f);
          }
        }
      });
      cur = { c: Math.min(Q.c1, T2.c1), r: Math.min(Q.r1, T2.r1) }; ext = { c: Math.max(Q.c2, T2.c2), r: Math.max(Q.r2, T2.r2) }; drawSel();
    }
    function fillDbl() {
      const Q = rect(), has = (c, r) => c >= 0 && c < COLS && S.c[A(c, r)] && S.c[A(c, r)].r;
      const side = has(Q.c1 - 1, Q.r2 + 1) ? Q.c1 - 1 : has(Q.c2 + 1, Q.r2 + 1) ? Q.c2 + 1 : -1; if (side < 0) return;
      let r = Q.r2 + 1; while (r + 1 < ROWS && has(side, r + 1)) r++;
      fill({ c1: Q.c1, r1: Q.r1, c2: Q.c2, r2: r });
    }

    /* diagrammalar */
    function chartData(ch) {
      const Q = PR(ch.rg), h = isHead(Q) || val(Q.c1, Q.r1) == null ? 1 : 0;
      const catCol = Q.c2 > Q.c1 && (() => { for (let r = Q.r1 + h; r <= Q.r2; r++) { const v = val(Q.c1, r); if (typeof v === 'string') return true; } return false; })();
      const cats = [], ser = [];
      for (let r = Q.r1 + h; r <= Q.r2; r++) cats.push(catCol ? str(val(Q.c1, r)) : String(r - Q.r1 - h + 1));
      for (let c = Q.c1 + (catCol ? 1 : 0); c <= Q.c2; c++) { const d = []; for (let r = Q.r1 + h; r <= Q.r2; r++) { const v = val(c, r); d.push(typeof v === 'number' ? v : 0); } ser.push({ n: h ? str(val(c, Q.r1)) : 'Ряд' + (ser.length + 1), d }); }
      return { cats, ser };
    }
    function nice(m) { if (m <= 0) return 1; const p = Math.pow(10, Math.floor(Math.log10(m))), f = m / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 5 ? 5 : 10) * p; }
    function chartSvg(ch) {
      const { cats, ser } = chartData(ch), Wd = 520, Ht = 300;
      if (!ser.length || !cats.length) return '<p class="xl-hint">Diagramma uchun sonli ma\'lumot topilmadi.</p>';
      let s = '<svg viewBox="0 0 ' + Wd + ' ' + Ht + '" role="img" aria-label="' + esc(ch.t || 'Диаграмма') + '"><rect width="' + Wd + '" height="' + Ht + '" fill="#fff"/>';
      if (ch.type === 'pie') {
        const d = ser[0].d.map(v => Math.max(0, v)), tot = sum(d) || 1; let a0 = -Math.PI / 2; const cx0 = 170, cy0 = 160, rr = 110;
        d.forEach((v, i) => {
          const a1 = a0 + v / tot * Math.PI * 2, big = a1 - a0 > Math.PI ? 1 : 0, col = PAL[i % PAL.length];
          if (v / tot >= 0.9999) s += '<circle cx="' + cx0 + '" cy="' + cy0 + '" r="' + rr + '" fill="' + col + '"/>';
          else if (v > 0) s += '<path d="M' + cx0 + ' ' + cy0 + 'L' + (cx0 + rr * Math.cos(a0)).toFixed(1) + ' ' + (cy0 + rr * Math.sin(a0)).toFixed(1) + 'A' + rr + ' ' + rr + ' 0 ' + big + ' 1 ' + (cx0 + rr * Math.cos(a1)).toFixed(1) + ' ' + (cy0 + rr * Math.sin(a1)).toFixed(1) + 'Z" fill="' + col + '" stroke="#fff" stroke-width="1.5"/>';
          const am = (a0 + a1) / 2; if (v / tot > 0.04) s += '<text x="' + (cx0 + rr * 0.65 * Math.cos(am)).toFixed(1) + '" y="' + (cy0 + rr * 0.65 * Math.sin(am) + 4).toFixed(1) + '" text-anchor="middle" font-size="12" fill="#fff" font-weight="700">' + Math.round(v / tot * 100) + '%</text>';
          a0 = a1;
        });
        cats.forEach((c, i) => { s += '<rect x="320" y="' + (70 + i * 20) + '" width="11" height="11" fill="' + PAL[i % PAL.length] + '"/><text x="337" y="' + (80 + i * 20) + '" font-size="12" fill="#404040">' + esc(c.slice(0, 22)) + '</text>'; });
      } else {
        const all = [].concat(...ser.map(x => x.d)), mx = nice(Math.max(0, ...all)), mn = Math.min(0, ...all) < 0 ? -nice(-Math.min(...all)) : 0;
        const x0 = 56, x1 = Wd - 16, y0 = 50, y1 = Ht - (ser.length > 1 ? 58 : 40), sy = v => y1 - (v - mn) / (mx - mn) * (y1 - y0);
        for (let k = 0; k <= 5; k++) { const v = mn + (mx - mn) * k / 5, y = sy(v); s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + y + '" y2="' + y + '" stroke="#d9d9d9"/><text x="' + (x0 - 6) + '" y="' + (y + 4) + '" text-anchor="end" font-size="11" fill="#595959">' + esc(gen(rnd(v, 6))) + '</text>'; }
        const bw = (x1 - x0) / cats.length;
        cats.forEach((c, i) => { s += '<text x="' + (x0 + bw * i + bw / 2) + '" y="' + (y1 + 16) + '" text-anchor="middle" font-size="11" fill="#595959">' + esc(c.length > 12 ? c.slice(0, 11) + '…' : c) + '</text>'; });
        ser.forEach((se, k) => {
          const col = PAL[k % PAL.length];
          if (ch.type === 'line') s += '<polyline fill="none" stroke="' + col + '" stroke-width="2.5" points="' + se.d.map((v, i) => (x0 + bw * i + bw / 2).toFixed(1) + ',' + sy(v).toFixed(1)).join(' ') + '"/>' + se.d.map((v, i) => '<circle cx="' + (x0 + bw * i + bw / 2).toFixed(1) + '" cy="' + sy(v).toFixed(1) + '" r="3.5" fill="' + col + '"/>').join('');
          else { const gwid = bw * 0.7, w1 = gwid / ser.length; se.d.forEach((v, i) => { const x = x0 + bw * i + (bw - gwid) / 2 + w1 * k, ya = sy(Math.max(0, v)), yb = sy(Math.min(0, v)); s += '<rect x="' + x.toFixed(1) + '" y="' + ya.toFixed(1) + '" width="' + Math.max(1, w1 - 2).toFixed(1) + '" height="' + Math.max(0, yb - ya).toFixed(1) + '" fill="' + col + '"/>'; }); }
        });
        s += '<line x1="' + x0 + '" x2="' + x1 + '" y1="' + sy(0) + '" y2="' + sy(0) + '" stroke="#bfbfbf"/>';
        if (ser.length > 1) ser.forEach((se, k) => { const x = x0 + k * 120; s += '<rect x="' + x + '" y="' + (Ht - 22) + '" width="11" height="11" fill="' + PAL[k % PAL.length] + '"/><text x="' + (x + 16) + '" y="' + (Ht - 12) + '" font-size="12" fill="#404040">' + esc(se.n.slice(0, 14)) + '</text>'; });
      }
      return s + '<text x="' + Wd / 2 + '" y="28" text-anchor="middle" font-size="16" fill="#404040">' + esc(ch.t || 'Название диаграммы') + '</text></svg>';
    }
    function drawCharts() {
      $('.xl-chs').innerHTML = S.ch.map((ch, i) => '<figure class="xl-chart" data-ch="' + i + '"><div class="xl-cht"><span>' + ({ col: 'Гистограмма', line: 'График', pie: 'Круговая' })[ch.type] + ' · ' + esc(ch.rg) + '</span><button type="button" data-cht="' + i + '" title="Название диаграммы — sarlavhani o\'zgartirish">✎ Название</button><button type="button" data-chx="' + i + '" title="Удалить — o\'chirish">✕</button></div>' + chartSvg(ch) + '</figure>').join('');
    }
    function addChart(type) {
      const Q = region();
      if (Q.c1 === Q.c2 && Q.r1 === Q.r2) return say('Avval diagramma uchun ma\'lumotlarni belgilang', true);
      mutate(() => S.ch.push({ type, rg: RS(Q), t: '' }));
      setTimeout(() => { const f = host.querySelector('.xl-chart:last-child'); if (f) f.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 30);
      say('Диаграмма qo\'shildi: ' + RS(Q));
    }

    /* menyular */
    function openPop(anchor, html, onPick) {
      pop.innerHTML = html; pop.hidden = false;
      const a = anchor.getBoundingClientRect(), h = host.querySelector('.xl').getBoundingClientRect();
      pop.style.left = Math.max(0, Math.min(a.left - h.left, h.width - 280)) + 'px'; pop.style.top = a.bottom - h.top + 2 + 'px';
      pop.onclick = e => { const it = e.target.closest('[data-p]'); if (it) onPick(it.dataset.p, it); };
      const f = pop.querySelector('input,select,button'); if (f && !/^xl-mi/.test(f.className)) f.focus();
    }
    pop.addEventListener('mousedown', e => { if (e.target.closest('.xl-mi')) e.preventDefault(); });
    function closePop() { pop.hidden = true; pop.innerHTML = ''; }
    const mi = (p, label, sub) => '<button type="button" class="xl-mi" data-p="' + esc(p) + '">' + label + (sub ? '<small>' + esc(sub) + '</small>' : '') + '</button>';
    function cfDialog(anchor) {
      openPop(anchor, '<div class="xl-dlg"><b>Условное форматирование</b><p>Belgilangan oraliq: ' + esc(RS(rect())) + '</p><label>Правило<select class="cf-op"><option value="gt">Больше…</option><option value="lt">Меньше…</option><option value="bt">Между…</option><option value="eq">Равно…</option><option value="has">Текст содержит…</option></select></label><label>Значение<input class="cf-a"></label><label class="cf-bl" hidden>и<input class="cf-b"></label><label>Формат<select class="cf-st">' + Object.entries(CF).map(([k, v]) => '<option value="' + k + '">' + v[2] + '</option>').join('') + '</select></label><div class="xl-dlgb"><button type="button" class="xl-ok" data-p="ok">ОК</button><button type="button" data-p="x">Отмена</button><button type="button" data-p="del">Удалить правила</button></div></div>', p => {
        if (p === 'x') return closePop();
        if (p === 'del') { const Q = rect(); mutate(() => { S.cf = S.cf.filter(x => { const q = PR(x.rg); return q.c2 < Q.c1 || q.c1 > Q.c2 || q.r2 < Q.r1 || q.r1 > Q.r2; }); }); return closePop(); }
        const op = pop.querySelector('.cf-op').value, a = pop.querySelector('.cf-a').value.trim(), b = pop.querySelector('.cf-b').value.trim();
        if (!a || (op === 'bt' && !b)) { pop.querySelector('.cf-a').focus(); return; }
        mutate(() => S.cf.push({ rg: RS(rect()), op, a, b, st: pop.querySelector('.cf-st').value })); closePop();
      });
      pop.querySelector('.cf-op').onchange = e => { pop.querySelector('.cf-bl').hidden = e.target.value !== 'bt'; };
    }
    function fxDialog(anchor) {
      openPop(anchor, '<div class="xl-dlg xl-fxd"><b>Вставка функции</b><label>Категория<select class="fx-cat">' + Object.keys(CAT).map(k => '<option>' + k + '</option>').join('') + '</select></label><div class="fx-l"></div></div>', p => insertFn(p));
      const fillL = () => { pop.querySelector('.fx-l').innerHTML = CAT[pop.querySelector('.fx-cat').value].map(f => mi(f[0], '<b>' + esc(f[0]) + '</b>', f[2])).join(''); };
      pop.querySelector('.fx-cat').onchange = fillL; fillL();
    }
    function filterPop(anchor, c) {
      const Q = PR(S.flt.rg), seen = [], cur0 = (S.flt.k || {})[c];
      for (let r = Q.r1 + 1; r <= Q.r2; r++) { const t = show(val(c, r), fmtOf(c, r)); if (!seen.includes(t)) seen.push(t); }
      seen.sort((a, b) => cmpv(lit(a), lit(b)));
      openPop(anchor, '<div class="xl-dlg"><div>' + mi('sa', 'А↓Я Сортировка от А до Я') + mi('sz', 'Я↓А Сортировка от Я до А') + '</div><label class="fl-all"><input type="checkbox" class="fl-a"' + (!cur0 ? ' checked' : '') + '> (Выделить все)</label><div class="fl-l">' + seen.map(t => '<label><input type="checkbox" value="' + esc(t) + '"' + (!cur0 || cur0.includes(t) ? ' checked' : '') + '> ' + esc(t || '(Пустые)') + '</label>').join('') + '</div><div class="xl-dlgb"><button type="button" class="xl-ok" data-p="ok">ОК</button><button type="button" data-p="x">Отмена</button></div></div>', p => {
        if (p === 'sa' || p === 'sz') { sortBy(p === 'sz', Q, c); return closePop(); }
        if (p === 'x') return closePop();
        const on = Array.from(pop.querySelectorAll('.fl-l input')).filter(i => i.checked).map(i => i.value);
        mutate(() => { S.flt.k = S.flt.k || {}; if (on.length === seen.length) delete S.flt.k[c]; else S.flt.k[c] = on; }); closePop();
      });
      pop.querySelector('.fl-a').onchange = e => pop.querySelectorAll('.fl-l input').forEach(i => { i.checked = e.target.checked; });
    }
    function swatches(anchor, kind) {
      const list = kind === 'bg' ? FILLS : FONTS;
      openPop(anchor, '<div class="xl-dlg"><b>' + (kind === 'bg' ? 'Цвет заливки' : 'Цвет текста') + '</b><div class="xl-sws">' + list.map(c => '<button type="button" data-p="' + c + '" class="xl-swb" style="background:' + (c || '#fff') + '" title="' + (c ? c : 'Нет заливки') + '">' + (c ? '' : '∅') + '</button>').join('') + '</div></div>', p => { fmtRange({ [kind]: p }); closePop(); });
    }
    function action(a, b) {
      if (editing && !/^(cat:|fx|sum)/.test(a) && a !== 'sum') commit(0, 0);
      switch (a) {
        case 'b': case 'i': case 'u': return fmtRange(null, a);
        case 'al-l': case 'al-c': case 'al-r': { const v = a.slice(3); return fmtRange({ al: fmtOf(cur.c, cur.r).al === v ? null : v }); }
        case 'bg': case 'fc': return swatches(b, a);
        case 'pct': return fmtRange({ nf: 'pct', dec: null });
        case 'sep': return fmtRange({ nf: 'num', dec: 0 });
        case 'dec+': return decStep(1);
        case 'dec-': return decStep(-1);
        case 'copy': return doCopy(false);
        case 'cut': return doCopy(true);
        case 'paste': return doPaste();
        case 'undo': return doUndo();
        case 'redo': return doRedo();
        case 'clear': return openPop(b, mi('all', 'Очистить все', 'qiymat va formatni o\'chirish') + mi('val', 'Очистить содержимое', 'faqat qiymatni o\'chirish') + mi('fmt', 'Очистить форматы', 'faqat formatni o\'chirish'), p => { closePop(); if (p === 'all') clearRange(true); else if (p === 'val') clearRange(false); else { const Q = rect(); mutate(() => { for (let r = Q.r1; r <= Q.r2; r++) for (let c = Q.c1; c <= Q.c2; c++) { const x = S.c[A(c, r)]; if (x) { delete x.f; if (!x.r) delete S.c[A(c, r)]; } } }); } });
        case 'sum': return openPop(b, [['СУММ', 'Сумма'], ['СРЗНАЧ', 'Среднее'], ['СЧЁТ', 'Число'], ['МАКС', 'Максимум'], ['МИН', 'Минимум']].map(x => mi(x[0], 'Σ ' + x[1], '=' + x[0] + '()')).join(''), p => { closePop(); autosum(p); });
        case 'sortm': return openPop(b, mi('a', 'А↓Я Сортировка от А до Я') + mi('z', 'Я↓А Сортировка от Я до А') + mi('f', '⏷ Фильтр'), p => { closePop(); if (p === 'f') action('flt'); else sortBy(p === 'z'); });
        case 'sort-a': return sortBy(false);
        case 'sort-z': return sortBy(true);
        case 'flt': { if (S.flt) { mutate(() => { S.flt = null; }); return say('Фильтр o\'chirildi'); } const Q = region(); if (Q.r1 === Q.r2) return say('Filtr uchun jadval ichidagi katakni tanlang', true); mutate(() => { S.flt = { rg: RS(Q), k: {} }; }); return say('Фильтр yoqildi: sarlavhadagi ▾ tugmasini bosing'); }
        case 'flt-x': return S.flt && mutate(() => { S.flt.k = {}; });
        case 'cf': return cfDialog(b);
        case 'fx': return fxDialog(b);
        case 'ch-col': return addChart('col');
        case 'ch-line': return addChart('line');
        case 'ch-pie': return addChart('pie');
      }
      if (a.startsWith('cat:')) return openPop(b, CAT[a.slice(4)].map(f => mi(f[0], '<b>' + esc(f[0]) + '</b>', f[2])).join(''), p => insertFn(p));
    }
    function doUndo() { if (editing) cancel(); const u = undo.pop(); if (!u) return say('Bekor qiladigan amal yo\'q'); redo.push(snap()); S = JSON.parse(u); changed(); }
    function doRedo() { const u = redo.pop(); if (!u) return; undo.push(snap()); S = JSON.parse(u); changed(); }

    /* hodisalar */
    $('.xl-tabs').onclick = e => { const t = e.target.closest('[data-tab]'); if (t) setTab(t.dataset.tab); const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a, b); };
    $('.xl-rib').onclick = e => { const b = e.target.closest('[data-a]'); if (b) action(b.dataset.a, b); };
    $('.xl-rib').onmousedown = e => { if (editing && e.target.closest('[data-a^="cat:"],[data-a="fx"],[data-a="sum"]')) e.preventDefault(); };
    $('.xl-rib').onchange = e => { if (e.target.classList.contains('xl-nf')) { if (editing) commit(0, 0); fmtRange({ nf: e.target.value || null, dec: null }); } };
    $('.xl-fxi').onclick = e => action('fx', e.currentTarget);
    document.addEventListener('pointerdown', onDocDown, true);
    function onDocDown(e) { if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.xl-b,.xl-fxi,.xl-fbtn')) closePop(); }
    nm.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); const v = nm.value.trim().toUpperCase(); if (/^\$?[A-Z]{1,3}\$?\d+(:\$?[A-Z]{1,3}\$?\d+)?$/.test(v)) { const Q = PR(v.replace(/\$/g, '')); cur = { c: Q.c1, r: Q.r1 }; go(Q.c2, Q.r2, true); kb.focus({ preventScroll: true }); } else say('Manzil noto\'g\'ri: masalan B5 yoki A1:C4', true); } };
    fx.onfocus = () => { if (!editing) startEdit(null, 'fx'); };
    fx.oninput = () => { ed.value = fx.value; point = null; hint(); };
    ed.oninput = () => { fx.value = ed.value; point = null; hint(); };
    [ed, fx].forEach(inp => {
      inp.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); commit(0, e.shiftKey ? -1 : 1); }
        else if (e.key === 'Tab') { e.preventDefault(); commit(e.shiftKey ? -1 : 1, 0); }
        else if (e.key === 'Escape') { e.preventDefault(); cancel(); }
        else if (inp === ed && editing && editing.enter && /^Arrow/.test(e.key) && ed.value[0] !== '=') { e.preventDefault(); commit(e.key === 'ArrowLeft' ? -1 : e.key === 'ArrowRight' ? 1 : 0, e.key === 'ArrowUp' ? -1 : e.key === 'ArrowDown' ? 1 : 0); }
        else if (e.key === 'F4') { e.preventDefault(); cycleAbs(inp); }
        else setTimeout(hint, 0);
      };
      inp.onclick = hint;
    });
    function cycleAbs(inp) {
      const s = inp.selectionStart, v = inp.value; const re = /\$?[A-Z]{1,3}\$?\d+/gi; let m;
      while ((m = re.exec(v))) { if (s >= m.index && s <= m.index + m[0].length) { const p = /^(\$?)([A-Z]{1,3})(\$?)(\d+)$/i.exec(m[0]); const st = (p[1] ? 2 : 0) + (p[3] ? 1 : 0); const nx = [3, 0, 1, 2][st]; const t = (nx & 2 ? '$' : '') + p[2].toUpperCase() + (nx & 1 ? '$' : '') + p[4]; inp.value = v.slice(0, m.index) + t + v.slice(m.index + m[0].length); inp.setSelectionRange(m.index + t.length, m.index + t.length); (inp === fx ? ed : fx).value = inp.value; return; } }
    }
    let drag = null;
    const cellAt = (x, y) => { const el = document.elementFromPoint(x, y), td = el && el.closest && el.closest('.xl-g td'); if (!td || !host.contains(td)) return null; return { c: +td.dataset.c, r: +td.parentNode.dataset.r }; };
    gw.addEventListener('pointerdown', e => {
      if (e.button) return;
      if (e.target.closest('.xl-chs')) return;
      const fb = e.target.closest('.xl-fbtn'); if (fb) { e.preventDefault(); filterPop(fb, +fb.dataset.fc); return; }
      if (e.target.classList.contains('xl-fh')) { e.preventDefault(); const now = Date.now(); if (now - (gw._fh || 0) < 450) { gw._fh = 0; fillDbl(); return; } gw._fh = now; drag = { fill: true }; gw.setPointerCapture(e.pointerId); return; }
      const rz = e.target.closest('.xl-rz'); if (rz) { e.preventDefault(); const c = +rz.dataset.rz; drag = { rz: c, x: e.clientX, w: W(c) }; gw.setPointerCapture(e.pointerId); return; }
      if (e.target.closest('.xl-all')) { if (editing) commit(0, 0); cur = { c: 0, r: 0 }; ext = { c: COLS - 1, r: ROWS - 1 }; drawSel(); return; }
      const hc = e.target.closest('th[data-hc]'); if (hc) { if (editing) commit(0, 0); const c = +hc.dataset.hc; cur = { c, r: 0 }; ext = { c, r: ROWS - 1 }; drawSel(); kb.focus({ preventScroll: true }); return; }
      const hr = e.target.closest('th[data-hr]'); if (hr) { if (editing) commit(0, 0); const r = +hr.dataset.hr; cur = { c: 0, r }; ext = { c: COLS - 1, r }; drawSel(); kb.focus({ preventScroll: true }); return; }
      const td = e.target.closest('td'); if (!td || e.target === ed) return;
      const p = { c: +td.dataset.c, r: +td.parentNode.dataset.r };
      if (editing && canPoint()) { e.preventDefault(); drag = { point: p }; putRef({ c1: p.c, r1: p.r, c2: p.c, r2: p.r }); if (e.pointerType !== 'touch') gw.setPointerCapture(e.pointerId); return; }
      if (editing) { if (!commit(0, 0)) { e.preventDefault(); return; } }
      e.preventDefault();
      if (e.pointerType === 'touch' && p.c === cur.c && p.r === cur.r && cur.c === ext.c && cur.r === ext.r) { startEdit(null); return; }
      if (e.shiftKey) go(p.c, p.r, true); else go(p.c, p.r);
      kb.focus({ preventScroll: true });
      if (e.pointerType !== 'touch') { drag = { sel: true }; gw.setPointerCapture(e.pointerId); }
    });
    gw.addEventListener('pointermove', e => {
      if (!drag) return;
      if (drag.rz != null) { const w = Math.max(24, drag.w + e.clientX - drag.x); S.w[drag.rz] = w; tbl.querySelector('col[data-cg="' + drag.rz + '"]').style.width = w + 'px'; tw(); drawSel(); return; }
      const p = cellAt(e.clientX, e.clientY); if (!p) return;
      if (drag.sel) { if (p.c !== ext.c || p.r !== ext.r) { ext = p; drawSel(); } }
      else if (drag.point) { const Q = { c1: Math.min(drag.point.c, p.c), r1: Math.min(drag.point.r, p.r), c2: Math.max(drag.point.c, p.c), r2: Math.max(drag.point.r, p.r) }; putRef(Q); }
      else if (drag.fill) {
        const Q = rect(), dr = p.r > Q.r2 ? p.r - Q.r2 : p.r < Q.r1 ? p.r - Q.r1 : 0, dc = p.c > Q.c2 ? p.c - Q.c2 : p.c < Q.c1 ? p.c - Q.c1 : 0;
        let T2 = Q; if (Math.abs(dr) >= Math.abs(dc) && dr) T2 = dr > 0 ? { c1: Q.c1, r1: Q.r1, c2: Q.c2, r2: p.r } : { c1: Q.c1, r1: p.r, c2: Q.c2, r2: Q.r2 }; else if (dc) T2 = dc > 0 ? { c1: Q.c1, r1: Q.r1, c2: p.c, r2: Q.r2 } : { c1: p.c, r1: Q.r1, c2: Q.c2, r2: Q.r2 };
        drag.T = T2; const f = $('.xl-fill'); f.hidden = false; f.className = 'xl-fill'; placeOver(f, T2);
      }
    });
    gw.addEventListener('pointerup', () => {
      if (!drag) return; const d = drag; drag = null;
      if (d.rz != null) { if (onChange) onChange(); return; }
      if (d.fill) { $('.xl-fill').hidden = true; if (d.T) fill(d.T); }
      if (d.point) { $('.xl-fill').hidden = true; activeIn().focus(); }
    });
    gw.addEventListener('dblclick', e => {
      const td = e.target.closest('td'); if (!td || editing) return; startEdit(null);
    });
    $('.xl-chs').onclick = e => {
      const x = e.target.closest('[data-chx]'); if (x) { mutate(() => S.ch.splice(+x.dataset.chx, 1)); return; }
      const t = e.target.closest('[data-cht]'); if (t) { const i = +t.dataset.cht; openPop(t, '<div class="xl-dlg"><b>Название диаграммы</b><input class="ch-t" value="' + esc(S.ch[i].t || '') + '" placeholder="Название диаграммы"><div class="xl-dlgb"><button type="button" class="xl-ok" data-p="ok">ОК</button><button type="button" data-p="x">Отмена</button></div></div>', p => { if (p === 'ok') { const v = pop.querySelector('.ch-t').value.trim(); mutate(() => { S.ch[i].t = v; }); } closePop(); }); const inp = pop.querySelector('.ch-t'); inp.onkeydown = ev => { if (ev.key === 'Enter') pop.querySelector('.xl-ok').click(); }; }
    };
    if (matchMedia('(pointer:coarse)').matches) kb.setAttribute('inputmode', 'none');
    kb.addEventListener('input', () => { const v = kb.value; kb.value = ''; if (v && !editing) startEdit(v); });
    kb.addEventListener('keydown', e => {
      if (e.isComposing || e.keyCode === 229) return;
      const k = e.key, ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && !e.altKey) {
        const lk = k.toLowerCase();
        const map = { b: 'b', и: 'b', i: 'i', ш: 'i', u: 'u', г: 'u', z: 'undo', я: 'undo', y: 'redo', н: 'redo' };
        if (map[lk]) { e.preventDefault(); return action(map[lk]); }
        if (lk === 'a' || lk === 'ф') { e.preventDefault(); cur = { c: 0, r: 0 }; ext = { c: COLS - 1, r: ROWS - 1 }; return drawSel(); }
        if (e.shiftKey && (lk === 'l' || lk === 'д')) { e.preventDefault(); return action('flt'); }
        if (/^Arrow/.test(k)) { e.preventDefault(); return jump(k, e.shiftKey); }
        return;
      }
      if (e.altKey && k === '=') { e.preventDefault(); return autosum(); }
      const mv = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k];
      if (mv) { e.preventDefault(); if (e.shiftKey) go(ext.c + mv[0], ext.r + mv[1], true); else go(cur.c + mv[0], cur.r + mv[1]); return; }
      if (k === 'Enter') { e.preventDefault(); return go(cur.c, cur.r + (e.shiftKey ? -1 : 1)); }
      if (k === 'Tab') { e.preventDefault(); return go(cur.c + (e.shiftKey ? -1 : 1), cur.r); }
      if (k === 'F2') { e.preventDefault(); return startEdit(null); }
      if (k === 'Delete') { e.preventDefault(); return clearRange(false); }
      if (k === 'Backspace') { e.preventDefault(); return startEdit(''); }
      if (k === 'Escape') { if (clip) { clip = null; drawSel(); } return; }
      if (k.length === 1 && !e.altKey && !/\s/.test(k) || k === ' ') { e.preventDefault(); startEdit(k); }
    });
    function jump(k, keep) {
      const d = { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[k], p = keep ? ext : cur, has = (c, r) => S.c[A(c, r)] && S.c[A(c, r)].r;
      let c = p.c, r = p.r; const inb = (c, r) => c >= 0 && r >= 0 && c < COLS && r < ROWS;
      if (has(c, r) && inb(c + d[0], r + d[1]) && has(c + d[0], r + d[1])) { while (inb(c + d[0], r + d[1]) && has(c + d[0], r + d[1])) { c += d[0]; r += d[1]; } }
      else { c += d[0]; r += d[1]; while (inb(c, r) && !has(c, r) && inb(c + d[0], r + d[1])) { c += d[0]; r += d[1]; } }
      go(c, r, keep);
    }
    const onCopy = e => { if (document.activeElement !== kb) return; e.preventDefault(); e.clipboardData.setData('text/plain', doCopy(e.type === 'cut')); };
    const onPaste = e => { if (document.activeElement !== kb) return; e.preventDefault(); const t = e.clipboardData.getData('text/plain'); if (clip && t === clip.tsv) doPaste(); else if (t) { clip = null; pasteText(t); } };
    document.addEventListener('copy', onCopy); document.addEventListener('cut', onCopy); document.addEventListener('paste', onPaste);

    setTab('h'); tw(); render();
    requestAnimationFrame(() => { drawSel(); });
    const ro = window.ResizeObserver ? new ResizeObserver(() => drawSel()) : null; if (ro) ro.observe(gw);

    /* tekshiruv uchun API */
    const api = {
      v: a => { const p = P(a); const x = val(p.c, p.r); return isE(x) ? x.c : x == null ? '' : x; },
      n: a => { const x = api.v(a); return typeof x === 'number' ? x : NaN; },
      t: a => { const p = P(a); return show(val(p.c, p.r), fmtOf(p.c, p.r)); },
      raw: a => (S.c[String(a).toUpperCase()] && S.c[String(a).toUpperCase()].r) || '',
      f: a => { const r = api.raw(a); return r[0] === '=' ? r.replace(/\s+/g, '').toUpperCase().replace(/Ё/g, 'Е') : ''; },
      isF: a => api.raw(a)[0] === '=',
      fns: a => { const r = api.raw(a); if (r[0] !== '=') return []; try { return fnsOf(parse(r.slice(1))).map(canon); } catch (e) { return []; } },
      uses: (a, ...names) => { const f = api.fns(a); return names.some(n => f.includes(canon(n))); },
      has: (a, s) => api.f(a).includes(String(s).toUpperCase()),
      fmt: a => { const p = P(a); return fmtOf(p.c, p.r); },
      all: (rg, fn) => { let ok = true; each(rg, k => { if (!fn(k)) ok = false; }); return ok; },
      charts: () => S.ch.slice(), cf: () => S.cf.slice(), flt: () => S.flt,
      hidden: r => hiddenRow(r - 1),
      near: (x, y, e) => typeof x === 'number' && Math.abs(x - y) <= (e == null ? 0.01 : e),
      sortedBy: (rg, col, desc) => { const Q = PR(rg), c = colIdx(col); for (let r = Q.r1; r < Q.r2; r++) { const a = val(c, r), b = val(c, r + 1); if (a == null || b == null) return false; const k = cmpv(a, b); if (desc ? k < 0 : k > 0) return false; } return true; },
      fill: (a, v) => { const p = P(a); setRaw(A(p.c, p.r), String(v)); changed(); },
      cfOf: a => { const p = P(a), st = cfStyle(p.c, p.r); return st ? Object.keys(CF).find(k => CF[k] === st) : null; },
      _fmt: (rg, f) => { each(rg, k => setFmt(k, f)); changed(); },
      _chart: (type, rg, t) => { S.ch.push({ type, rg, t: t || '' }); changed(); },
      _cf: r => { S.cf.push(r); changed(); },
      _flt: (rg, k) => { S.flt = { rg, k: k || {} }; changed(); },
      _sort: (rg, col, desc) => sortBy(!!desc, PR(rg), colIdx(col)),
      today
    };
    return {
      api, state: () => JSON.parse(snap()),
      reset() { save(snap()); S = initial(); clip = null; cur = { c: 0, r: 0 }; ext = { c: 0, r: 0 }; changed(); },
      stop() { document.removeEventListener('pointerdown', onDocDown, true); document.removeEventListener('copy', onCopy); document.removeEventListener('cut', onCopy); document.removeEventListener('paste', onPaste); if (ro) ro.disconnect(); }
    };
  }
  KM.xl = { make, lit, show, parse, shift, norm, gen, toSerial, CAT, colName, P };
})();
