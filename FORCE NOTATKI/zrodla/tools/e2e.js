'use strict';
// FORCE NOTATKI - acceptance E2E suite (independent oracle written from CONTRACT.md sections 5, 6 and 7 plus the
// v1.1 addendum CONTRACT_v11.md, which wins where they differ: brand home screen, notification badges, folders,
// Notes list view -> 5 notes, wallpaper swatches, noteTime, sw.js cache name). Never derived from core.html.
// Usage: node e2e.js <path/to/index.html> [--only <substring>]
// Real CDP touch events via harness.js, iPhone 15 emulation unless a test says otherwise, ONE browser and a
// fresh browser context (= fresh localStorage) per independent scenario group. Each test prints PASS/FAIL with
// the precise reason(s); the last line is "E2E: <passed>/<total> passed"; exit code 0 only if all pass.
const fs = require('fs');
const path = require('path');
const H = require(path.join(__dirname, 'harness.js'));

// When required as a module (shots.js reuses qaLib/poll) nothing runs and argv is ignored.
const IS_MAIN = require.main === module;
const argv = IS_MAIN ? process.argv.slice(2) : [];
const LIST = argv.includes('--list');
const oi = argv.indexOf('--only');
const ONLY = oi > -1 ? String(argv[oi + 1] || '').toLowerCase() : '';
const POSARGS = argv.filter((a, i) => a !== '--only' && a !== '--list' && !(oi > -1 && i === oi + 1));
const TARGET = POSARGS[0];
if (IS_MAIN && !LIST && (!TARGET || !fs.existsSync(TARGET))) {
  console.error('usage: node e2e.js <path/to/index.html> [--only <substring>]   (or: node e2e.js --list)');
  process.exit(2);
}
const URL_ = TARGET ? H.fileUrl(TARGET) : null;
const TMP = path.join(__dirname, '..', 'tmp', 'qa-e2e');

const UA_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const UA_ANDROID = 'Mozilla/5.0 (Linux; Android 14; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Mobile Safari/537.36';
const DESKTOP = { width: 1280, height: 800, deviceScaleFactor: 1, isMobile: false, hasTouch: false };

// CONTRACT_v11 1 (pos 1..12 in order)
const PAGE1 = [['youtube', 'YouTube'], ['messenger', 'Messenger'], ['instagram', 'Instagram'], ['camera', 'Aparat'], ['spotify', 'Spotify'], ['maps', 'Mapy'],
  ['calendar', 'Kalendarz'], ['settings', 'Ustawienia'], ['tiktok', 'TikTok'], ['browser', 'Przeglądarka'], ['whatsapp', 'WhatsApp'], ['wallet', 'Portfel']];
const PAGE2 = [['netflix', 'Netflix'], ['revolut', 'Revolut'], ['inpost', 'InPost'], ['health', 'Zdrowie'], ['files', 'Pliki'], ['allegro', 'Allegro'],
  ['calculator', 'Kalkulator'], ['bolt', 'Bolt'], ['x', 'X'], ['telegram', 'Telegram'], ['folder-finanse', 'Finanse'], ['folder-podroze', 'Podróże']];
const PAGE3 = [['notes', 'Notatki'], ['voice', 'Dyktafon'], ['translate', 'Tłumacz'], ['shortcuts', 'Skróty'], ['folder-narzedzia', 'Narzędzia'], ['reminders', 'Przypomnienia']];
const DOCK = ['phone', 'mail', 'dockMessages', 'dockMusic'];
// notification badges: [data-key, text, page index or 'dock']
const NOTIF = [['messenger', '3', '0'], ['settings', '1', '0'], ['whatsapp', '5', '0'], ['mail', '12', 'dock']];
// folders: [data-key, page index, data-pos, the 9 .fn-mini icons in order]
const FOLDERS = [
  ['folder-finanse', '1', '11', ['finBank', 'finCard', 'finCoins', 'finChart', 'finPiggy', 'finReceipt', 'finPercent', 'finExchange', 'finSafe']],
  ['folder-podroze', '1', '12', ['trvPlane', 'trvTrain', 'trvHotel', 'trvSuitcase', 'trvPassport', 'trvPin', 'trvTicket', 'trvCar', 'trvGlobe']],
  ['folder-narzedzia', '2', '5', ['compass', 'measure', 'magnifier', 'scanner', 'radar', 'contacts', 'books', 'podcasts', 'home']]];
// Notes (CONTRACT_v11 2): list row order, titles and the fixed note contents
const NOTE_IDS = ['shopping', 'main', 'hours', 'pubcrawl', 'animals'];
const NOTE_TITLES = { shopping: 'co kupic', hours: 'Godziny', pubcrawl: 'pubcrawl', animals: '13 animals' };
const SHOP_CHECKED = ['mleko', 'jajka', 'woda gazowana'];
const SHOP_OPEN = ['kurczak', 'banany', 'kawa ziarnista', 'masło', 'chleb'];
const HOURS = ['pon 14:00 - 22:00 (8h)', 'wt 16:00 - 00:00 (8h)', 'śr wolne', 'czw 14:00 - 22:00 (8h)', 'pt 18:00 - 02:00 (8h)', 'sob 18:00 - 03:00 (9h)', 'razem: 41h'];
const PUBCRAWL = ['Pijalnia', 'BaniaLuka', 'Prozac 2.0', 'Four', 'Szpitalna 1'];
const ANIMALS = ['lew', 'tygrys', 'słoń', 'wilk', 'niedźwiedź', 'orzeł', 'rekin', 'delfin', 'lis', 'sowa', 'gepard', 'pingwin', 'krokodyl'];
// joined note contents a list preview must be a prefix of (the shopping checklist order is not fixed by the contract)
const NOTE_FULL = {
  shopping: [[...SHOP_CHECKED, ...SHOP_OPEN].join(', '), [...SHOP_OPEN, ...SHOP_CHECKED].join(', ')],
  hours: [HOURS.join(', ')], pubcrawl: [PUBCRAWL.map((x, i) => `${i + 1}. ${x}`).join(', ')], animals: [ANIMALS.join(', ')] };
// wallpaper swatches (CONTRACT_v11 3)
const WALLS = [['default', 'Fale - domyślna'], ['navy', 'Ciemny granat'], ['oled', 'Czerń OLED'], ['aurora', 'Zorza'], ['sunset', 'Zachód słońca']];
const WALL_IDS = WALLS.map(w => w[0]);
const GOLD = { r: 228, g: 175, b: 10 };
const WEEKDAYS = ['NIEDZIELA', 'PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA'];
const MONTHS_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];

// ---------------------------------------------------------------- small utils (node side)
const norm = s => String(s == null ? '' : s).trim().toLocaleLowerCase('pl-PL');
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const dig = pos => (pos <= 9 ? pos : 0);
const numOf = (a, b) => (dig(a) * 10 + dig(b)) || 100;
const lines = t => String(t || '').split('\n').map(x => x.trim()).filter(Boolean);
const f1 = v => (typeof v === 'number' && isFinite(v) ? v.toFixed(1) : String(v));
const J = v => JSON.stringify(v);
const near = (c, ref, tol) => c && Math.abs(c.r - ref.r) <= tol && Math.abs(c.g - ref.g) <= tol && Math.abs(c.b - ref.b) <= tol;
const lum = c => (c ? c.r + c.g + c.b : -1);
// dash variants and any whitespace (incl. NBSP) normalised, trimmed
const nz = s => String(s == null ? '' : s).replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ').trim();
const stripEll = s => String(s).replace(/\s*(…|\.\.\.)$/, '');
// grey = neither black nor white when composited over white
const greyish = col => { if (!col) return false; const e = ch => col[ch] * col.a + 255 * (1 - col.a); const g = e('r') + e('g') + e('b'); return g > 250 && g < 650; };
// CONTRACT_v11 1: box-shadow: inset 0 0.5px 0.5px rgba(255,255,255,0.4), 0 4px 10px rgba(0,0,0,0.22)
function shadowOk(sh) {
  const layers = String(sh || '').split(/,(?![^(]*\))/).map(x => x.trim()).filter(Boolean);
  const P = layers.map(L => {
    const m = /rgba?\(([^)]+)\)/.exec(L); const col = m ? m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat) : null;
    const nums = (L.replace(/rgba?\([^)]+\)/, '').match(/-?[\d.]+px|(^|\s)0(?=\s|$)/g) || []).map(x => parseFloat(x));
    return { inset: /\binset\b/.test(L), col, nums };
  });
  const is = (p, inset, v, a, want) => p.inset === inset && p.col && p.col[0] === v && p.col[1] === v && p.col[2] === v &&
    Math.abs((p.col.length > 3 ? p.col[3] : 1) - a) <= 0.011 && want.every((x, i) => Math.abs((p.nums[i] || 0) - x) <= 0.05);
  return P.length === 2 && P.some(p => is(p, true, 255, 0.4, [0, 0.5, 0.5, 0])) && P.some(p => is(p, false, 0, 0.22, [0, 4, 10, 0]));
}
const SHADOW_TXT = 'inset 0 0.5px 0.5px rgba(255,255,255,0.4), 0 4px 10px rgba(0,0,0,0.22)';

// Reference implementation of CONTRACT 5.10 (the oracle for every rendered list).
function refBuild(items, force, n, fallback0) {
  const nm = s => String(s).trim().toLocaleLowerCase('pl-PL');
  let base = (items || []).map(s => String(s).trim()).filter(s => s.length);
  const f = String(force || '').trim();
  if (f) base = base.filter(s => nm(s) !== nm(f));
  const need = (f && n) ? 99 : 100;
  if (base.length < need) {
    const src = base.length ? base.slice() : (fallback0 || []).map(s => String(s).trim()).filter(s => s && !(f && nm(s) === nm(f)));
    const out = base.slice();
    for (let i = 0; out.length < need && src.length; i++) out.push(src[i % src.length]);
    base = out;
  }
  base = base.slice(0, need);
  if (f && n) base.splice(n - 1, 0, f);
  return base;
}

// ---------------------------------------------------------------- in-page helper library (window.__qa)
function qaLib() {
  const Q = window.__qa = {};
  Q.el = s => (typeof s === 'string' ? document.querySelector(s) : s);
  Q.vis = function (s) {
    const el = Q.el(s);
    if (!el || !el.isConnected) return false;
    for (let e = el; e && e.nodeType === 1; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (c.display === 'none' || parseFloat(c.opacity) < 0.05) return false;
    }
    if (getComputedStyle(el).visibility === 'hidden') return false;
    const r = el.getBoundingClientRect();
    return r.width > 1.5 && r.height > 1.5;
  };
  Q.op = function (s) { let o = 1; for (let e = Q.el(s); e && e.nodeType === 1; e = e.parentElement) o *= parseFloat(getComputedStyle(e).opacity); return o; };
  Q.r = function (s) {
    const el = Q.el(s); if (!el) return null;
    const b = el.getBoundingClientRect();
    return { x: b.left, y: b.top, w: b.width, h: b.height, cx: b.left + b.width / 2, cy: b.top + b.height / 2, r: b.right, b: b.bottom };
  };
  // element really in front at its centre and mostly inside the viewport
  Q.front = function (s) {
    const el = Q.el(s); if (!Q.vis(el)) return false;
    const r = el.getBoundingClientRect();
    const cx = Math.min(Math.max(r.left + r.width / 2, 1), innerWidth - 1), cy = Math.min(Math.max(r.top + r.height / 2, 1), innerHeight - 1);
    const w = Math.min(r.right, innerWidth) - Math.max(r.left, 0), h = Math.min(r.bottom, innerHeight) - Math.max(r.top, 0);
    if (w <= 0 || h <= 0 || (w * h) / Math.max(1, r.width * r.height) < 0.5) return false;
    const t = document.elementFromPoint(cx, cy);
    return !!t && (t === el || el.contains(t));
  };
  Q.app = (pg, pos) => document.querySelector('.fn-page[data-page="' + pg + '"] .fn-app[data-pos="' + pos + '"]');
  Q.icon = (pg, pos) => { const a = Q.app(pg, pos); return a && (a.querySelector('.fn-icon') || a); };
  Q.keyIcon = (pg, key) => { const a = document.querySelector('.fn-page[data-page="' + pg + '"] .fn-app[data-key="' + key + '"]'); return a && (a.querySelector('.fn-icon') || a); };
  Q.st = function () {
    let s = null;
    try { s = window.FN && typeof window.FN.state === 'function' ? window.FN.state() : null; } catch (e) { return { err: String(e && e.message) }; }
    const de = document.documentElement;
    return s && { page: s.page, d1: s.d1, d2: s.d2, number: s.number, screen: s.screen, secretOpen: s.secretOpen, nview: s.nview, note: s.note,
      ds: de.dataset.screen || null, dsSecret: de.hasAttribute('data-secret') ? de.getAttribute('data-secret') : null,
      dsNview: de.getAttribute('data-nview'), dsNote: de.getAttribute('data-note') };
  };
  // visible text under s; text inside elements matching excl (e.g. '.fn-notif') is skipped
  Q.text = function (s, excl) {
    const root = Q.el(s); if (!root) return '';
    const out = []; const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let n;
    while ((n = w.nextNode())) { const t = n.nodeValue.trim(); if (t && n.parentElement && Q.vis(n.parentElement) && !(excl && n.parentElement.closest(excl))) out.push(t); }
    return out.join(' ');
  };
  Q.rgb = function (c) {
    const m = String(c || '').match(/rgba?\(([^)]+)\)/); if (!m) return null;
    const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  };
  Q.scrollBox = function (s) {
    for (let e = Q.el(s); e && e !== document.documentElement; e = e.parentElement) {
      const c = getComputedStyle(e);
      if (/(auto|scroll)/.test(c.overflowY) && e.scrollHeight > e.clientHeight + 1) return e;
    }
    return null;
  };
  Q.hit = function (s) {
    const el = Q.el(s); if (!el) return null;
    const b = el.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2;
    const t = document.elementFromPoint(x, y); const lab = t && t.closest ? t.closest('label') : null;
    const ok = !!t && (t === el || el.contains(t) || (!!lab && lab.control === el));
    const top = t ? t.tagName.toLowerCase() + (t.id ? '#' + t.id : '') + (typeof t.className === 'string' && t.className.trim() ? '.' + t.className.trim().split(/\s+/).join('.') : '') : 'nothing';
    return { x, y, ok, top, inView: x >= 0 && y >= 0 && x <= innerWidth && y <= innerHeight };
  };
  // running finite animations on #fn-notes/#fn-secret (and their subtrees), #fn-home/#fn-wall and their ancestors
  Q.anims = function () {
    try {
      const rel = ['fn-notes', 'fn-secret', 'fn-home', 'fn-wall'].map(id => document.getElementById(id)).filter(Boolean);
      return document.getAnimations().filter(a => {
        if (a.playState !== 'running' || !a.effect) return false;
        const t = a.effect.target; if (!t || t.nodeType !== 1) return false;
        if (a.effect.getComputedTiming().endTime === Infinity) return false;
        return rel.some(r => r === t || t.contains(r) || ((r.id === 'fn-notes' || r.id === 'fn-secret') && r.contains(t)));
      }).length;
    } catch (e) { return 0; }
  };
  Q.homeOff = function (pg) {
    const h = document.getElementById('fn-home'), p = document.querySelector('.fn-page[data-page="' + pg + '"]');
    if (!h || !p) return null;
    return p.getBoundingClientRect().left - h.getBoundingClientRect().left;
  };
  Q.dots = function () {
    const d = document.getElementById('fn-dots'); if (!d) return null;
    const leaves = [...d.querySelectorAll('*')].filter(e => {
      if (e.children.length || !Q.vis(e)) return false;
      const r = e.getBoundingClientRect(); return r.width <= 14 && r.height <= 14 && Math.abs(r.width - r.height) <= 3; // dot-sized
    });
    const w = leaves.map(e => {
      const c = getComputedStyle(e);
      let m = Q.rgb(c.backgroundColor), k = 1;
      if (/^(circle|rect|path|ellipse)$/i.test(e.tagName)) { m = Q.rgb(c.fill); k = parseFloat(c.fillOpacity) || 1; }
      let op = 1; for (let x = e; x && x !== d.parentElement; x = x.parentElement) op *= parseFloat(getComputedStyle(x).opacity);
      return m ? +(m.a * k * op).toFixed(3) : 0;
    });
    const mx = Math.max(...w); const idx = w.indexOf(mx);
    const active = w.filter(x => x >= mx - 0.02).length === 1 && w.every((x, i) => i === idx || x <= mx * 0.85) ? idx : -1;
    return { n: leaves.length, w, active };
  };
  Q.emoji = function () {
    const html = document.documentElement.outerHTML;
    const m = html.match(/[\p{Extended_Pictographic}\uFE0F]/u);
    if (!m) return null;
    return 'U+' + m[0].codePointAt(0).toString(16).toUpperCase() + ' near "' + html.slice(Math.max(0, m.index - 70), m.index + 10).replace(/\s+/g, ' ') + '"';
  };
  Q.badges = function () {
    return [...document.querySelectorAll('.fn-badge')].filter(b => Q.vis(b)).map(b => {
      const a = b.closest('.fn-app'); const pg = b.closest('.fn-page'); const ic = a && (a.querySelector('.fn-icon') || a);
      const br = b.getBoundingClientRect(), ir = ic ? ic.getBoundingClientRect() : br;
      const c = getComputedStyle(b);
      return { page: pg ? pg.getAttribute('data-page') : null, dock: !!b.closest('#fn-dock'), pos: a ? a.getAttribute('data-pos') : null, t: b.textContent.trim(),
        dx: (br.left + br.width / 2) - (ir.left + ir.width / 2), dy: (br.top + br.height / 2) - (ir.top + ir.height / 2),
        op: Q.op(b), bg: c.backgroundColor, color: c.color, filter: c.filter,
        br: { x: br.left, y: br.top, r: br.right, b: br.bottom }, ir: { x: ir.left, y: ir.top, r: ir.right, b: ir.bottom } };
    });
  };
  // ---------------- v1.1 probes (CONTRACT_v11.md)
  Q.nz = s => String(s == null ? '' : s).replace(/[‐-―−]/g, '-').replace(/\s+/g, ' ').trim();
  Q.own = e => Q.nz([...e.childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join(''));
  Q.isGold = v => { const m = Q.rgb(v); return !!m && m.a > 0.5 && Math.abs(m.r - 228) <= 3 && Math.abs(m.g - 175) <= 3 && Math.abs(m.b - 10) <= 3; };
  Q.goldIn = el => [el, ...el.querySelectorAll('*')].some(e => { const c = getComputedStyle(e); return (c.stroke !== 'none' && Q.isGold(c.stroke)) || (c.fill !== 'none' && Q.isGold(c.fill)); });
  // SVG source of a computed background-image data URI (percent-encoded or base64), else null
  Q.decodeBg = function (bgi) {
    const m = /url\("((?:[^"\\]|\\.)*)"\)/.exec(String(bgi || '')); if (!m) return null;
    const u = m[1].replace(/\\(.)/g, '$1'); const i = u.indexOf(',');
    if (i < 0 || !/^data:image\/svg\+xml/i.test(u)) return null;
    const meta = u.slice(0, i), data = u.slice(i + 1);
    try { return /;base64/i.test(meta) ? decodeURIComponent(escape(atob(data))) : decodeURIComponent(data); } catch (e) { return data; }
  };
  // which FN_ICONS entry an element shows as background image: the key, '?' (an SVG that is no FN_ICONS entry) or null (no SVG)
  Q.artKey = function (el) {
    const svg = el ? Q.decodeBg(getComputedStyle(el).backgroundImage) : null; if (!svg) return null;
    const n = s => String(s).replace(/\s+/g, ' ').replace(/'/g, '"').trim();
    const I = window.FN_ICONS || {}; const t = n(svg); const ks = Object.keys(I).filter(k => typeof I[k] === 'string');
    for (const k of ks) if (n(I[k]) === t) return k;
    for (const k of ks) { const ref = n(I[k]); if (ref.length > 260 && t.includes(ref.slice(90, 250))) return k; }
    return '?';
  };
  // operating-system names in UI text: text nodes outside script/style plus text-bearing attributes
  Q.osNames = function () {
    const re = /\b(iOS|iPadOS|iPhone|iPad|Apple|Android|macOS|Windows)\b/i; const hits = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let x;
    while ((x = w.nextNode())) {
      const p = x.parentElement; if (!p || p.closest('script, style, noscript')) continue;
      const m = re.exec(x.nodeValue); if (m) hits.push(m[0] + ' in "' + Q.nz(x.nodeValue).slice(0, 70) + '"');
    }
    for (const e of document.body.querySelectorAll('[placeholder], [aria-label], [title], [alt]')) {
      for (const a of ['placeholder', 'aria-label', 'title', 'alt']) { const v = e.getAttribute(a); const m = v ? re.exec(v) : null; if (m) hits.push(m[0] + ' in ' + a + '="' + v.slice(0, 70) + '"'); }
    }
    return hits;
  };
  // notification badges .fn-notif with geometry relative to their app icon
  Q.notifs = function () {
    return [...document.querySelectorAll('.fn-notif')].map(b => {
      const a = b.closest('.fn-app') || b.closest('[data-key]'), pg = b.closest('.fn-page'); const ic = a ? (a.querySelector('.fn-icon') || a) : null;
      const br = b.getBoundingClientRect(), ir = ic ? ic.getBoundingClientRect() : br, c = getComputedStyle(b);
      const rg = document.createRange(); rg.selectNodeContents(b); const tr = rg.getBoundingClientRect();
      const cx = br.left + br.width / 2, cy = br.top + br.height / 2;
      const t = (cx >= 0 && cy >= 0 && cx < innerWidth && cy < innerHeight) ? document.elementFromPoint(cx, cy) : null;
      return { key: a ? a.getAttribute('data-key') : null, page: pg ? pg.getAttribute('data-page') : null, dock: !!b.closest('#fn-dock'),
        t: Q.nz(b.textContent), vis: Q.vis(b), op: Q.op(b), front: !!t && (t === b || b.contains(t)),
        bg: Q.rgb(c.backgroundColor), col: Q.rgb(c.color), fs: c.fontSize, fw: c.fontWeight, minW: c.minWidth, rad: c.borderTopLeftRadius,
        pl: c.paddingLeft, pr: c.paddingRight, w: br.width, h: br.height,
        tdx: tr.width ? (tr.left + tr.width / 2) - cx : 99, tdy: tr.height ? (tr.top + tr.height / 2) - cy : 99,
        r: { x: br.left, y: br.top, r: br.right, b: br.bottom }, ir: { x: ir.left, y: ir.top, r: ir.right, b: ir.bottom } };
    });
  };
  Q.folders = function () {
    return [...document.querySelectorAll('.fn-app.fn-folder')].map(a => {
      const ic = a.querySelector('.fn-icon'), pg = a.closest('.fn-page');
      const base = { key: a.getAttribute('data-key'), pos: a.getAttribute('data-pos'), page: pg ? pg.getAttribute('data-page') : null, icon: !!ic };
      if (!ic) return base;
      const c = getComputedStyle(ic), ir = ic.getBoundingClientRect(), grid = ic.querySelector('.fn-folder-grid');
      const minis = [...a.querySelectorAll('.fn-mini')].map(m => {
        const r = m.getBoundingClientRect(), mc = getComputedStyle(m);
        return { x: r.left - ir.left, y: r.top - ir.top, w: r.width, h: r.height, rad: mc.borderTopLeftRadius,
          svg: /^url\("data:image\/svg\+xml/.test(mc.backgroundImage), art: Q.artKey(m), inGrid: !!grid && grid.contains(m) };
      });
      return Object.assign(base, { w: ir.width, h: ir.height, rad: c.borderTopLeftRadius, sh: c.boxShadow, bg: Q.rgb(c.backgroundColor),
        bf: (c.backdropFilter || '') + ' ' + (c.webkitBackdropFilter || ''), grid: !!grid, minis });
    });
  };
  // preview text of a list row (a nested .fn-nrow-date is not part of it)
  Q.prevText = function (p) { if (!p) return null; const k = p.cloneNode(true); k.querySelectorAll('.fn-nrow-date').forEach(x => x.remove()); return Q.nz(k.textContent); };
  // the Notes list view #fn-nlist
  Q.nlist = function () {
    const L = document.getElementById('fn-nlist'); if (!L) return null;
    const cs = e => getComputedStyle(e), R = e => (e ? e.getBoundingClientRect() : null);
    const secs = [...L.querySelectorAll('.fn-nsec')].map(sec => {
      const h = sec.querySelector('.fn-nsec-h'), card = sec.querySelector('.fn-ncard'), rows = [...sec.querySelectorAll('.fn-nrow[data-note]')];
      return { h: h ? Q.nz(h.textContent) : null, hvis: h ? Q.vis(h) : false, card: !!card, cvis: card ? Q.vis(card) : false,
        rad: card ? cs(card).borderTopLeftRadius : null, cbg: card ? Q.rgb(cs(card).backgroundColor) : null,
        rows: rows.map(r => r.getAttribute('data-note')), inCard: !!card && rows.length > 0 && rows.every(r => card.contains(r)),
        hAbove: !!(h && card) && R(h).bottom <= R(card).top + 1 };
    });
    const rows = [...L.querySelectorAll('.fn-nrow[data-note]')].map(r => {
      const d = r.querySelector('.fn-nrow-date'), p = r.querySelector('.fn-nrow-prev');
      const tEl = [r, ...r.querySelectorAll('*')].find(e => Q.own(e) && !e.closest('.fn-nrow-date') && !e.closest('.fn-nrow-prev'));
      const title = !tEl ? null : (tEl.querySelector('.fn-nrow-date, .fn-nrow-prev') ? Q.own(tEl) : Q.nz(tEl.textContent));
      let ell = false;
      for (let e = p; e && e !== r.parentElement; e = e.parentElement) { const c = cs(e); if (c.textOverflow === 'ellipsis' && /hidden|clip/.test(c.overflowX) && c.whiteSpace === 'nowrap') { ell = true; break; } }
      const tr = R(tEl), dr = R(d), pr = R(p), tc = tEl && cs(tEl);
      return { id: r.getAttribute('data-note'), vis: Q.vis(r), title, date: d ? Q.nz(d.textContent) : null, prev: Q.prevText(p),
        tfs: tc && tc.fontSize, tfw: tc && tc.fontWeight, tcol: tc && Q.rgb(tc.color), dcol: d && Q.rgb(cs(d).color), pcol: p && Q.rgb(cs(p).color),
        ell, ph: pr ? pr.height : null, pfs: p ? parseFloat(cs(p).fontSize) : null,
        line2: !!(tr && dr && pr) && dr.top >= tr.bottom - 2 && Math.abs((dr.top + dr.height / 2) - (pr.top + pr.height / 2)) < 4 && pr.left >= dr.right - 1 };
    });
    const all = [...L.querySelectorAll('*')].filter(e => Q.vis(e));
    const big = all.find(e => Q.own(e) === 'Notatki' && parseFloat(cs(e).fontSize) >= 30);
    const back = document.getElementById('fn-nlist-back'), cnt = document.getElementById('fn-nlist-count');
    const svgs = [...L.querySelectorAll('svg')].filter(x => Q.vis(x)).map(x => ({ r: Q.r(x), gold: Q.goldIn(x), inBack: !!back && back.contains(x) }));
    let bg = null;
    for (let e = document.elementFromPoint(3, innerHeight * 0.6); e; e = e.parentElement) { const m = Q.rgb(cs(e).backgroundColor); if (m && m.a > 0.5) { bg = m; break; } }
    return { secs, rows, nrows: L.querySelectorAll('.fn-nrow').length, big: big ? { fs: cs(big).fontSize, fw: cs(big).fontWeight } : null,
      search: all.some(e => Q.own(e) === 'Szukaj') || !!L.querySelector('input[placeholder="Szukaj"]'),
      back: back ? { t: Q.nz(back.textContent), svg: !!back.querySelector('svg'), col: Q.rgb(cs(back).color), fs: cs(back).fontSize, r: Q.r(back), inList: L.contains(back) } : null,
      count: cnt ? { t: Q.nz(cnt.textContent), r: Q.r(cnt), vis: Q.vis(cnt) } : null, svgs, bg, vw: innerWidth, vh: innerHeight };
  };
  // the open note #fn-note: title, date and the visible body
  Q.noteBody = function () {
    const n = document.getElementById('fn-note'); if (!n) return null;
    const V = e => Q.vis(e);
    const goldFill = el => [el, ...el.querySelectorAll('*')].some(e => [null, '::before', '::after'].some(ps => {
      const c = getComputedStyle(e, ps); if (ps && (c.content === 'none' || c.content === 'normal')) return false;
      if (Q.isGold(c.backgroundColor)) return true;
      return !ps && e instanceof SVGElement && c.fill !== 'none' && Q.isGold(c.fill);
    }));
    const t = document.getElementById('fn-notes-title'), d = document.getElementById('fn-notes-date');
    return { title: t ? Q.nz(t.textContent) : null, tvis: t ? V(t) : false, date: d ? Q.nz(d.textContent) : null, dvis: d ? V(d) : false,
      lines: [...n.querySelectorAll('.fn-line')].filter(V).map(e => Q.nz(e.textContent)),
      checks: [...n.querySelectorAll('ul.fn-check li.fn-check-item')].filter(V).map(li => ({ t: Q.nz(li.textContent), on: li.classList.contains('is-checked'), gold: goldFill(li) })),
      rows: [...n.querySelectorAll('ol li.fn-row')].filter(V).map(li => ({ num: Q.nz((li.querySelector('.fn-num') || {}).textContent), txt: Q.nz((li.querySelector('.fn-txt') || {}).textContent) })) };
  };
  // Notes view geometry/state for waits: view = 'list' (#fn-nlist) | 'note' (#fn-note)
  Q.view = function (view) {
    const n = document.getElementById('fn-notes'), el = document.getElementById(view === 'note' ? 'fn-note' : 'fn-nlist');
    const nr = n ? n.getBoundingClientRect() : null, er = el ? el.getBoundingClientRect() : null;
    return { z: Q.st(), r: Q.r(n), op: n ? Q.op(n) : 0, front: n ? Q.front(n) : false, anims: Q.anims(), has: !!el,
      vfront: el ? Q.front(el) : false, vdx: nr && er ? er.left - nr.left : null };
  };
  Q.hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(16) + ':' + s.length; };
  // computed wallpaper of #fn-wall (own background + rendered ::before/::after) as a signature
  Q.wall = function () {
    const w = document.getElementById('fn-wall'); if (!w) return null;
    const parts = [null, '::before', '::after'].map(p => { const c = getComputedStyle(w, p); return (p && (c.content === 'none' || c.content === 'normal')) ? '' : c.backgroundImage + ' ' + c.backgroundColor; });
    const own = getComputedStyle(w).backgroundImage, all = parts.join(' | ');
    return { sig: Q.hash(all), head: own.slice(0, 60), svg: /^url\("data:image\/svg\+xml/.test(own), jpeg: /data:image\/jpeg|blob:/.test(own), grad: (all.match(/gradient\(/g) || []).length };
  };
  // expected date-derived texts (CONTRACT_v11 2.2) for every minute from page load to now (robust across minute/day changes)
  Q.exp = function (noteTime) {
    const MG = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia', 'września', 'października', 'listopada', 'grudnia'];
    const MN = ['Styczeń', 'Luty', 'Marzec', 'Kwiecień', 'Maj', 'Czerwiec', 'Lipiec', 'Sierpień', 'Wrzesień', 'Październik', 'Listopad', 'Grudzień'];
    const WD = ['Niedziela', 'Poniedziałek', 'Wtorek', 'Środa', 'Czwartek', 'Piątek', 'Sobota'];
    const p2 = v => String(v).padStart(2, '0'), hm = d => p2(d.getHours()) + ':' + p2(d.getMinutes());
    const full = d => d.getDate() + ' ' + MG[d.getMonth()] + ' ' + d.getFullYear() + ' o ' + hm(d);
    const dmy = d => p2(d.getDate()) + '.' + p2(d.getMonth() + 1) + '.' + d.getFullYear();
    const tm = /^(\d{1,2}):(\d{2})$/.exec(String(noteTime == null ? '' : noteTime).trim());
    const TH = tm ? +tm[1] : 20, TM = tm ? +tm[2] : 14;
    const refs = []; const t1 = Date.now();
    for (let t = performance.timeOrigin; t < t1 && refs.length < 600; t += 60000) refs.push(t);
    refs.push(t1);
    return refs.map(ref => {
      const r = new Date(ref), Y = r.getFullYear(), M = r.getMonth(), D = r.getDate();
      const at = (k, h, mi) => new Date(Y, M, D - k, h, mi);
      let shop = new Date(ref - 185 * 60000); const fl = new Date(Y, M, D, 0, 5); if (shop < fl) shop = fl;
      const dt = { shopping: shop, main: at(1, TH, TM), hours: at(2, 11, 20), pubcrawl: at(10, 20, 5), animals: at(35, 14, 50) };
      const mh = d => MN[d.getMonth()] + (d.getFullYear() !== Y ? ' ' + d.getFullYear() : '');
      const P = dt.pubcrawl, A = dt.animals;
      const secs = [['Dzisiaj', ['shopping']], ['Ostatnie 30 dni', ['main', 'hours']]];
      if (P.getFullYear() === A.getFullYear() && P.getMonth() === A.getMonth()) secs.push([mh(P), ['pubcrawl', 'animals']]);
      else secs.push([mh(P), ['pubcrawl']], [mh(A), ['animals']]);
      const fl5 = {}; Object.keys(dt).forEach(k => { fl5[k] = full(dt[k]); });
      return { secs: JSON.stringify(secs), labels: { shopping: hm(shop), main: 'Wczoraj', hours: WD[dt.hours.getDay()], pubcrawl: dmy(P), animals: dmy(A) }, full: fl5 };
    });
  };
}

// in-page probes (serialised by puppeteer)
function seedLS(key, val) { try { if (!sessionStorage.getItem('__qa_seeded')) { sessionStorage.setItem('__qa_seeded', '1'); localStorage.setItem(key, val); } } catch (e) { /* ignore */ } }
function noStorage() { try { Object.defineProperty(window, 'localStorage', { configurable: true, get() { throw new DOMException('The operation is insecure.', 'SecurityError'); } }); } catch (e) { /* ignore */ } }
function fakeStandalone() { try { Object.defineProperty(Navigator.prototype, 'standalone', { configurable: true, get() { return true; } }); } catch (e) { /* ignore */ } }
function recordVibrate() {
  window.__vib = [];
  try { Object.defineProperty(Navigator.prototype, 'vibrate', { configurable: true, writable: true, value: function (p) { window.__vib.push(JSON.stringify(p)); return true; } }); } catch (e) { /* ignore */ }
}
function noVibrateRecordLabel() {
  window.__lab = { hook: [], ev: [] };
  try { delete Navigator.prototype.vibrate; } catch (e) { /* ignore */ }
  const info = l => { const i = l.control || l.querySelector('input'); const r = l.getBoundingClientRect(); const cs = getComputedStyle(l);
    return { sw: !!(i && i.type === 'checkbox' && i.hasAttribute('switch')), wraps: !!(i && l.contains(i)), attached: l.isConnected,
      visible: l.isConnected && cs.display !== 'none' && cs.visibility !== 'hidden' && parseFloat(cs.opacity) > 0.05 && r.width > 2 && r.height > 2 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight }; };
  const oc = HTMLElement.prototype.click;
  HTMLElement.prototype.click = function () { if (this.tagName === 'LABEL') window.__lab.hook.push(info(this)); return oc.apply(this, arguments); };
  document.addEventListener('click', e => { const t = e.target; if (t && t.tagName === 'LABEL') window.__lab.ev.push(info(t)); }, true);
}

// ---------------------------------------------------------------- browser / sessions
let browser = null;
const EXTERNAL = [];

async function openSession(opts = {}) {
  const dev = opts.device === 'desktop' ? DESKTOP : H.DEVICES[opts.device || 'iphone15'];
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport(dev);
  if (opts.device !== 'desktop') await page.setUserAgent(opts.ua || (opts.device === 'pixel7' ? UA_ANDROID : UA_IOS));
  const cdp = await page.createCDPSession();
  const s = { ctx, page, cdp, dev, vw: dev.width, vh: dev.height, errors: [], reqs: [], dialogs: [], opts, errMark: 0, base0: 0, dead: false };
  page.on('dialog', d => { s.dialogs.push(d.type() + ': ' + d.message()); d.dismiss().catch(() => {}); });
  page.on('pageerror', e => s.errors.push('pageerror: ' + (e && e.message ? e.message : e)));
  page.on('console', m => { if (m.type() === 'error') s.errors.push('console.error: ' + m.text()); });
  page.on('request', r => { const u = r.url(); if (!/^(file|data|blob):/i.test(u)) { s.reqs.push(u); EXTERNAL.push(u); } });
  await page.evaluateOnNewDocument(qaLib);
  for (const it of opts.init || []) {
    if (typeof it === 'function') await page.evaluateOnNewDocument(it);
    else await page.evaluateOnNewDocument(it.fn, ...(it.args || []));
  }
  await page.goto(URL_, { waitUntil: 'load' });
  await ready(s);
  return s;
}

async function closeSession(s) { if (!s) return; s.dead = true; try { await s.ctx.close(); } catch (e) { /* ignore */ } }

async function ready(s, timeout = 6000) {
  const r = await poll(s.page, () => ({ FN: !!window.FN, state: typeof (window.FN || {}).state, home: !!document.getElementById('fn-home'),
    apps: document.querySelectorAll('.fn-page .fn-app').length }), v => v.FN && v.state === 'function' && v.home && v.apps >= 24, timeout);
  if (!r.ok) throw new Error(`app not ready within ${timeout}ms (need window.FN.state, #fn-home and 24+ ".fn-page .fn-app"); found ${J(r.v)}` +
    (s.errors.length ? `; page errors: ${s.errors.slice(0, 2).join(' | ')}` : ''));
  await s.page.evaluate(() => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res))));
  await H.sleep(120);
  const off = await s.page.evaluate(() => __qa.homeOff(0));
  s.base0 = typeof off === 'number' ? off : 0;
}

async function reload(s) { await s.page.reload({ waitUntil: 'load' }); await ready(s); }

// Poll an in-page probe until the node-side predicate holds. Returns {ok, v}.
async function poll(page, probe, pred, timeout = 3000, ...args) {
  const t0 = Date.now(); let v;
  for (;;) {
    try { v = await page.evaluate(probe, ...args); } catch (e) { v = { __evalError: String(e && e.message || e).slice(0, 200) }; }
    let ok = false;
    try { ok = !(v && v.__evalError) && !!pred(v); } catch (e) { ok = false; }
    if (ok) return { ok: true, v };
    if (Date.now() - t0 >= timeout) return { ok: false, v };
    await H.sleep(30);
  }
}

// ---------------------------------------------------------------- interaction helpers
const st = s => s.page.evaluate(() => __qa.st());
const rectOf = (s, sel) => s.page.evaluate(sel => __qa.r(sel), sel);
const iconRect = (s, pg, pos) => s.page.evaluate((pg, pos) => __qa.r(__qa.icon(pg, pos)), pg, pos);
const fmtSt = z => (z ? `page=${z.page} d1=${z.d1} d2=${z.d2} number=${z.number} screen=${z.screen} nview=${z.nview} note=${z.note} secretOpen=${z.secretOpen} ` +
  `data-screen=${z.ds} data-nview=${z.dsNview} data-note=${z.dsNote} data-secret=${z.dsSecret}` : 'FN.state() unavailable');

async function swipeH(s, x, y, dx, o = {}) {
  const x2 = dx < 0 ? Math.max(2, x + dx) : Math.min(s.vw - 2, x + dx);
  await H.swipe(s.cdp, x, y, x2, y, { steps: o.steps || 12, durationMs: o.ms || 200 });
}
async function swipeFromIcon(s, pg, pos) {
  const r = await iconRect(s, pg, pos);
  if (!r) throw new Error(`no .fn-app[data-pos="${pos}"] .fn-icon on .fn-page[data-page="${pg}"]`);
  await swipeH(s, r.cx, r.cy, -200);
}
async function swipeRightOnPage(s, pg) {
  const r = await iconRect(s, pg, 6);
  if (!r) throw new Error(`no icon pos 6 on page ${pg}`);
  await swipeH(s, r.cx, r.cy, 200);
}
// touchStart + moves, finger stays down
async function dragHold(s, x, y, dx, steps = 8, ms = 130) {
  await H.touch(s.cdp, 'touchStart', x, y);
  for (let i = 1; i <= steps; i++) { await H.sleep(ms / steps); await H.touch(s.cdp, 'touchMove', x + dx * i / steps, y); }
}
async function stableOff(s, pg, timeout = 1000) {
  let prev = null;
  const r = await poll(s.page, pg => __qa.homeOff(pg), v => { const ok = prev !== null && typeof v === 'number' && Math.abs(v - prev) < 0.2; prev = v; return ok; }, timeout, pg);
  return typeof r.v === 'number' ? r.v - s.base0 : NaN;
}
// wait until FN.state().page === pg and that page is at rest in the visible area
async function settle(s, pg, timeout = 3000) {
  let prev = null;
  const res = await poll(s.page, pg => { const z = __qa.st(); return { page: z && z.page, off: __qa.homeOff(pg) }; }, v => {
    const ok = v.page === pg && typeof v.off === 'number' && Math.abs(v.off - s.base0) < 1 && prev !== null && Math.abs(prev - v.off) < 0.25;
    prev = v.off; return ok;
  }, timeout, pg);
  if (!res.ok) throw new Error(`pager did not come to rest on page index ${pg} within ${timeout}ms (FN.state().page=${res.v && res.v.page}, page offset=${res.v ? f1(res.v.off) : 'n/a'}px)`);
}
// enter tens/units by real swipes starting on icon positions a (page 1) and b (page 2)
async function enter(s, a, b, c) {
  await swipeFromIcon(s, 0, a); await settle(s, 1);
  const z1 = await st(s);
  if (c) c(z1 && z1.d1 === dig(a) && z1.d2 === null && z1.number === null, `after the swipe starting on page-1 pos ${a}: expected d1=${dig(a)} d2=null number=null, got ${fmtSt(z1)}`);
  await swipeFromIcon(s, 1, b); await settle(s, 2);
  const z2 = await st(s); const n = numOf(a, b);
  if (c) c(z2 && z2.d1 === dig(a) && z2.d2 === dig(b) && z2.number === n, `after the swipe starting on page-2 pos ${b}: expected d1=${dig(a)} d2=${dig(b)} number=${n}, got ${fmtSt(z2)}`);
  return n;
}
async function backToPage0(s) {
  for (let i = 0; i < 3; i++) {
    const z = await st(s); if (!z || z.page === 0) break;
    await swipeRightOnPage(s, z.page); await settle(s, z.page - 1);
  }
}
async function ensureHome(s) {
  let z = null; try { z = await st(s); } catch (e) { z = null; }
  const clean = z && z.page === 0 && z.d1 === null && z.d2 === null && z.number === null && z.screen === 'home' && z.ds === 'home' && !z.secretOpen && !z.dsSecret;
  if (clean) { const off = await s.page.evaluate(() => __qa.homeOff(0)); if (typeof off === 'number' && Math.abs(off - s.base0) < 1) return; }
  await reload(s);
}
async function tapSel(s, sel, hold = 60) {
  await s.page.evaluate(sel => { const el = document.querySelector(sel); if (el && el.closest('#fn-secret')) el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); }, sel);
  let h = await s.page.evaluate(sel => __qa.hit(sel), sel);
  if (h && (!h.ok || !h.inView)) { // a Notes row/item hidden under a bar or below the fold: scroll it into view once
    const moved = await s.page.evaluate(sel => { const el = document.querySelector(sel); if (!el || !el.closest('#fn-nlist, #fn-note')) return false; el.scrollIntoView({ block: 'center', inline: 'nearest', behavior: 'instant' }); return true; }, sel);
    if (moved) { await H.sleep(80); h = await s.page.evaluate(sel => __qa.hit(sel), sel); }
  }
  if (!h) throw new Error(`${sel} not found`);
  if (!h.inView) throw new Error(`${sel} centre (${f1(h.x)},${f1(h.y)}) is outside the viewport`);
  if (!h.ok) throw new Error(`${sel} is covered at its centre by <${h.top}> (a real tap would not reach it)`);
  await H.tap(s.cdp, h.x, h.y, hold);
}
// Notes (CONTRACT_v11 2): wait until the app is open, settled and showing view 'list' (#fn-nlist, no note) or
// 'note' (#fn-note with html[data-note]=note): FN.state().screen/nview/note, html[data-screen/-nview/-note], the view
// element in front at offset 0 inside #fn-notes, no running animation, geometry stable.
async function waitNotes(s, view = 'list', note = null, timeout = 3000) {
  let prev = null;
  const res = await poll(s.page, view => __qa.view(view), v => {
    const z = v.z;
    const ok = !!z && z.screen === 'notes' && z.ds === 'notes' && z.nview === view && z.dsNview === view &&
      (view === 'note' ? z.note === note && z.dsNote === note : z.note === null && z.dsNote === null) &&
      !!v.r && v.op > 0.98 && v.front && v.vfront && typeof v.vdx === 'number' && Math.abs(v.vdx) < 1.5 && v.anims === 0 &&
      !!prev && Math.abs(prev.r.x - v.r.x) < 0.3 && Math.abs(prev.r.w - v.r.w) < 0.3 && Math.abs(prev.vdx - v.vdx) < 0.3;
    prev = v.r ? v : null; return ok;
  }, timeout, view);
  if (!res.ok) {
    const v = res.v || {}; const el = view === 'note' ? '#fn-note' : '#fn-nlist';
    throw new Error(`Notes ${view === 'note' ? `note "${note}"` : 'list view'} did not open and settle within ${timeout}ms: ${fmtSt(v.z)}, #fn-notes opacity=${f1(v.op)} in-front=${v.front}, ` +
      `${el} ${v.has ? `in-front=${v.vfront} x-offset=${f1(v.vdx)}` : 'missing'}, running-animations=${v.anims}`);
  }
}
// tap the Notes icon on page 3 -> the LIST view
async function openApp(s) {
  const r = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'notes')));
  if (!r) throw new Error('notes icon (.fn-page[data-page="2"] .fn-app[data-key="notes"]) not found');
  await H.tap(s.cdp, r.cx, r.cy, 60);
  await waitNotes(s, 'list');
}
// from the list view tap .fn-nrow[data-note=id] -> that note
async function openNote(s, id) {
  await tapSel(s, `#fn-nlist .fn-nrow[data-note="${id}"]`);
  await waitNotes(s, 'note', id);
}
// THE helper of every force-list flow: Notes icon -> list view -> the main note (id null: stay on the list)
async function openNotes(s, id = 'main') { await openApp(s); if (id) await openNote(s, id); }
async function backToList(s) { await tapSel(s, '#fn-note-back'); await waitNotes(s, 'list'); }
async function ensureList(s) {
  let z = null; try { z = await st(s); } catch (e) { z = null; }
  if (z && z.screen === 'notes' && !z.secretOpen && z.nview === 'list') return;
  if (z && z.screen === 'notes' && !z.secretOpen && z.nview === 'note') { await backToList(s); return; }
  await ensureHome(s); await enter(s, 4, 2); await openApp(s);
}
async function ensureNote(s, id = 'main') {
  let z = null; try { z = await st(s); } catch (e) { z = null; }
  if (z && z.screen === 'notes' && !z.secretOpen && z.nview === 'note' && z.note === id) return;
  await ensureList(s); await openNote(s, id);
}
// list view: the main row preview must be "1. A, 2. B, 3. C" = the first 12 items of the real force list for number n
async function checkMainPreview(s, c, n) {
  const v = await s.page.evaluate(() => {
    const r = document.querySelector('#fn-nlist .fn-nrow[data-note="main"]'); let set = null; try { set = window.FN.settings(); } catch (e) { set = null; }
    return { row: !!r, prev: r ? __qa.prevText(r.querySelector('.fn-nrow-prev')) : null, set, p0: (window.FN_PRESETS && window.FN_PRESETS[0]) ? window.FN_PRESETS[0].items : [] };
  });
  if (!c(v.row, 'no #fn-nlist .fn-nrow[data-note="main"] on the list view')) return null;
  if (!c(v.prev !== null, 'the main row has no .fn-nrow-prev')) return null;
  if (!c(v.set && Array.isArray(v.set.items), 'FN.settings().items is not an array')) return null;
  const exp = refBuild(v.set.items, v.set.force, n, v.p0).slice(0, 12).map((x, i) => `${i + 1}. ${x}`).join(', ');
  c(nz(v.prev) === nz(exp), `main preview on the list "${v.prev}", expected "${exp}" (first 12 items of the force list for number ${n})`);
  return v.prev;
}
async function waitHome(s, timeout = 3000) {
  const res = await poll(s.page, () => { const n = document.getElementById('fn-notes'); return { z: __qa.st(), front: n ? __qa.front(n) : false, anims: __qa.anims() }; },
    v => v.z && v.z.screen === 'home' && v.z.ds === 'home' && !v.front && v.anims === 0, timeout);
  if (!res.ok) { const v = res.v || {}; throw new Error(`home screen did not come back within ${timeout}ms: ${fmtSt(v.z)}, #fn-notes still in front=${v.front}, running-animations=${v.anims}`); }
}
// leave Notes: from a note first Notatki (#fn-note-back) back to the list, then Foldery (#fn-nlist-back) -> home page 0
async function closeNotes(s) {
  const z = await st(s);
  if (z && z.nview === 'note') await backToList(s);
  await tapSel(s, '#fn-nlist-back'); await waitHome(s);
}
async function readNotes(s) {
  return s.page.evaluate(() => {
    const ol = document.getElementById('fn-notes-list');
    const lis = ol ? [...ol.querySelectorAll('li.fn-row')] : [];
    let set = null; try { set = window.FN.settings(); } catch (e) { set = null; }
    const tEl = document.getElementById('fn-notes-title');
    return { tag: ol ? ol.tagName : null, n: lis.length,
      nums: lis.map(li => { const e = li.querySelector('.fn-num'); return e ? e.textContent.trim() : null; }),
      txts: lis.map(li => { const e = li.querySelector('.fn-txt'); return e ? e.textContent.trim() : null; }),
      title: tEl ? tEl.textContent.trim() : null, set, p0: (window.FN_PRESETS && window.FN_PRESETS[0]) ? window.FN_PRESETS[0].items : [] };
  });
}
// verify a rendered Notes list against the contract (n = number or null)
function checkList(c, L, n, force, title) {
  if (!c(L && L.tag === 'OL', `ol#fn-notes-list missing (found ${L && L.tag})`)) return;
  c(L.n === 100, `expected exactly 100 li.fn-row, found ${L.n}`);
  const bad = L.nums.findIndex((t, i) => t !== (i + 1) + '.');
  c(bad === -1, () => `row ${bad + 1}: .fn-num is "${L.nums[bad]}", expected "${bad + 1}."`);
  const nf = norm(force);
  const hits = L.txts.map((t, i) => (t !== null && nf && norm(t) === nf ? i + 1 : 0)).filter(Boolean);
  if (n) {
    c(L.txts[n - 1] === String(force).trim(), `row ${n} is "${L.txts[n - 1]}", expected the force "${String(force).trim()}"`);
    c(hits.length === 1, `force "${String(force).trim()}" appears ${hits.length} times (rows ${hits.join(',') || '-'}), expected exactly once`);
  } else {
    c(hits.length === 0, `force "${String(force).trim()}" appears in rows ${hits.join(',')} although number is null`);
  }
  if (title !== undefined) c(L.title === title, `#fn-notes-title is "${L.title}", expected "${title}"`);
  if (L.set && Array.isArray(L.set.items)) {
    const exp = refBuild(L.set.items, L.set.force, n, L.p0);
    const i = exp.findIndex((x, k) => x !== L.txts[k]);
    c(i === -1, () => `list differs from buildList(settings.items, settings.force, ${n}) at row ${i + 1}: "${L.txts[i]}" vs expected "${exp[i]}"`);
  } else c(false, 'FN.settings().items is not an array');
}
// secret menu
async function waitSecret(s, open, timeout = 3000) {
  let prev = null;
  const res = await poll(s.page, () => { const el = document.getElementById('fn-secret'); return { z: __qa.st(), r: __qa.r(el), front: el ? __qa.front(el) : false, anims: __qa.anims() }; }, v => {
    let ok;
    if (open) ok = v.z && v.z.secretOpen === true && v.z.dsSecret === 'open' && v.front && v.anims === 0 && v.r && prev && Math.abs(prev.y - v.r.y) < 0.3;
    else ok = v.z && v.z.secretOpen === false && v.z.dsSecret === null && !v.front && v.anims === 0;
    prev = v.r; return ok;
  }, timeout);
  if (!res.ok) { const v = res.v || {}; throw new Error(`secret menu did not ${open ? 'open' : 'close'} within ${timeout}ms: ${fmtSt(v.z)}, #fn-secret in-front=${v.front}, running-animations=${v.anims}`); }
}
async function openSecretDots(s) {
  const r = await rectOf(s, '#fn-dots'); if (!r) throw new Error('#fn-dots missing');
  await H.longPress(s.cdp, r.cx, r.cy, 1600); await waitSecret(s, true);
}
async function openSecretDone(s) {
  const r = await rectOf(s, '#fn-notes-done'); if (!r) throw new Error('#fn-notes-done missing');
  await H.longPress(s.cdp, r.cx, r.cy, 1300); await waitSecret(s, true);
}
// open the menu from home quickly (triple tap); the hold on #fn-dots is the fallback. The triggers themselves
// are tested separately in the "secret" group.
async function openSecret(s) {
  try { await tripleTapHot(s); await waitSecret(s, true, 1500); } catch (e) { await openSecretDots(s); }
}
async function tripleTapHot(s, gap = 150) {
  const r = await rectOf(s, '#fn-sb-hot'); if (!r) throw new Error('#fn-sb-hot missing');
  for (let i = 0; i < 3; i++) { await H.tap(s.cdp, r.cx, r.cy, 50); if (i < 2) await H.sleep(gap); }
}
async function closeSecret(s) { await tapSel(s, '#fn-secret-close'); await waitSecret(s, false); }
async function setInput(s, sel, text) {
  const ok = await s.page.evaluate(sel => {
    const el = document.querySelector(sel); if (!el) return false;
    el.scrollIntoView({ block: 'center', behavior: 'instant' }); el.focus(); el.value = '';
    el.dispatchEvent(new Event('input', { bubbles: true })); return true;
  }, sel);
  if (!ok) throw new Error(`${sel} not found`);
  if (text) await s.page.keyboard.type(text);
  await s.page.evaluate(sel => document.querySelector(sel).dispatchEvent(new Event('change', { bubbles: true })), sel);
}
async function setValue(s, sel, value) {
  const ok = await s.page.evaluate((sel, value) => {
    const el = document.querySelector(sel); if (!el) return false;
    el.value = value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, sel, value);
  if (!ok) throw new Error(`${sel} not found`);
}
async function setCheck(s, sel, want) {
  const r = await s.page.evaluate((sel, want) => {
    const el = document.querySelector(sel); if (!el) return 'missing';
    if (el.type !== 'checkbox') return `is not a checkbox (type=${el.type})`;
    el.scrollIntoView({ block: 'center', behavior: 'instant' });
    if (el.checked !== want) el.click();
    return el.checked === want ? 'ok' : 'click() did not toggle it';
  }, sel, want);
  if (r !== 'ok') throw new Error(`${sel} ${r}`);
}
async function setSelectText(s, sel, text) {
  const r = await s.page.evaluate((sel, text) => {
    const el = document.querySelector(sel); if (!el) return 'missing';
    const o = [...el.options].find(o => o.textContent.trim().toLowerCase() === text.toLowerCase());
    if (!o) return `has no option "${text}" (options: ${[...el.options].map(o => o.textContent.trim()).join(' | ')})`;
    el.value = o.value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true }));
    return 'ok';
  }, sel, text);
  if (r !== 'ok') throw new Error(`${sel} ${r}`);
}
const editor = s => s.page.evaluate(() => {
  const v = id => { const e = document.getElementById(id); return e ? e.value : null; };
  const cnt = document.getElementById('fn-set-count');
  return { force: v('fn-set-force'), title: v('fn-set-title'), list: v('fn-set-list'), count: cnt ? cnt.textContent.trim() : null };
});
const presetsOf = s => s.page.evaluate(() => (window.FN_PRESETS || []).map(p => ({ id: p.id, title: p.title, force: p.force, items: p.items })));
const settingsOf = s => s.page.evaluate(() => { try { return window.FN.settings(); } catch (e) { return { __err: String(e && e.message) }; } });
const emojiCheck = async (s, c, where) => { const e = await s.page.evaluate(() => __qa.emoji()); c(!e, `pictographic/emoji character in the DOM (${where}): ${e}`); };

function checkDefaults(c, set, p0) {
  if (!c(set && !set.__err, `FN.settings() failed: ${set && set.__err}`)) return;
  c(Array.isArray(set.items) && same(set.items, p0.items), 'default settings.items differ from FN_PRESETS[0].items');
  c(set.title === p0.title, `default title "${set.title}", expected "${p0.title}"`);
  c(set.force === p0.force, `default force "${set.force}", expected "${p0.force}"`);
  c(set.presetId === 'miasta', `default presetId "${set.presetId}", expected "miasta"`);
  c(set.training === false, `default training ${J(set.training)}, expected false`);
  c(set.widgets === true, `default widgets ${J(set.widgets)}, expected true`);
  c(set.sysui === 'auto', `default sysui ${J(set.sysui)}, expected "auto"`);
  c(set.haptics === true, `default haptics ${J(set.haptics)}, expected true`);
  c(set.theme === 'light', `default theme ${J(set.theme)}, expected "light"`);
  c(set.noteTime === '20:14', `default noteTime ${J(set.noteTime)}, expected "20:14" (CONTRACT_v11 4)`);
  c(set.wall === 'default', `default wall ${J(set.wall)}, expected "default" (CONTRACT_v11 3)`);
}

// ---------------------------------------------------------------- test registry
const TESTS = [];
function T(group, name, fn, opts) { TESTS.push({ group, name, fn, opts: opts || {} }); }

// ================================================================= GROUP load (fresh iPhone 15)
async function installMut(s) {
  await s.page.evaluate(() => {
    if (window.__mut) return;
    const el = document.getElementById('fn-sb-time');
    window.__mut = { n: 0, t0: Date.now(), text0: el ? el.textContent : null, min0: new Date().getMinutes() };
    if (el) new MutationObserver(m => { window.__mut.n += m.length; }).observe(el, { childList: true, characterData: true, subtree: true, attributes: false });
  });
}

T('load', '1 fresh load: no console errors, FN test hooks, initial state, default settings', async (s, c) => {
  await installMut(s);
  const v = await s.page.evaluate(() => {
    const F = window.FN || {}; let set = null, z = null, err = null;
    try { set = F.settings(); z = F.state(); } catch (e) { err = String(e && e.message); }
    const p = window.FN_PRESETS || [];
    return { ver: F.version, fns: ['state', 'settings', 'buildList', 'reset'].map(k => k + ':' + typeof F[k]), set, z, err,
      ds: document.documentElement.dataset.screen, sec: document.documentElement.hasAttribute('data-secret'),
      p0: p[0] ? { title: p[0].title, force: p[0].force, items: p[0].items } : null, ids: p.map(x => x.id) };
  });
  c(!v.err, `FN.settings()/FN.state() threw: ${v.err}`);
  c(v.ver === '1.1.0', `FN.version ${J(v.ver)}, expected "1.1.0"`);
  c(v.fns.every(f => f.endsWith(':function')), `FN hooks not all functions: ${v.fns.join(', ')}`);
  const z = v.z || {};
  c(z.page === 0 && z.d1 === null && z.d2 === null && z.number === null && z.screen === 'home' && z.secretOpen === false,
    `initial FN.state() ${J(z)}, expected {page:0,d1:null,d2:null,number:null,screen:"home",secretOpen:false}`);
  c('nview' in z && 'note' in z && z.note === null && (z.nview === null || z.nview === 'list'),
    `initial FN.state() must also return nview (null or "list" while Notes is closed) and note (null): got nview=${J(z.nview)} note=${J(z.note)}`);
  c(v.ds === 'home', `documentElement.dataset.screen is "${v.ds}", expected "home"`);
  c(!v.sec, 'data-secret attribute present on a fresh load');
  c(same(v.ids, ['miasta', 'filmy', 'karty', 'przedmioty', 'zwierzeta']), `FN_PRESETS ids ${J(v.ids)}`);
  if (v.p0) checkDefaults(c, v.set, v.p0); else c(false, 'FN_PRESETS[0] missing');
  await H.sleep(1200); // let the per-second timers (clock, widgets, status bar) run at least once
});

function checkGrid(c, info, spec, name, o = {}) {
  if (!c(info, `${name}: .fn-page[data-page] element missing`)) return;
  const apps = info.apps;
  c(apps.length === spec.length, `${name}: ${apps.length} .fn-app elements, expected ${spec.length}`);
  c(apps.map(a => a.pos).join(',') === spec.map((_, i) => i + 1).join(','), `${name}: data-pos in DOM order is ${apps.map(a => a.pos).join(',')}`);
  spec.forEach(([key, label], i) => {
    const a = apps.find(x => x.pos === String(i + 1));
    if (!c(a, `${name}: no .fn-app[data-pos="${i + 1}"]`)) return;
    c(a.key === key, `${name} pos ${i + 1}: data-key "${a.key}", expected "${key}"`);
    c(a.label === label, `${name} pos ${i + 1}: label "${a.label}", expected "${label}"`);
    if (!c(a.ic, `${name} ${key}: .fn-icon missing`)) return;
    if (o.size) c(Math.abs(a.ic.w - 60) <= 0.6 && Math.abs(a.ic.h - 60) <= 0.6, `${name} ${key}: icon ${f1(a.ic.w)}x${f1(a.ic.h)}px, expected 60x60`);
    const rad = String(a.rad || '');
    c(rad === '22.5%' || (rad.endsWith('px') && Math.abs(parseFloat(rad) - 0.225 * a.ic.w) <= 0.7), `${name} ${key}: border-radius "${rad}", expected 22.5%`);
    c(shadowOk(a.sh), `${name} ${key}: box-shadow "${a.sh}", expected ${SHADOW_TXT}`);
    const folder = key.startsWith('folder-');
    if (folder) c(a.folder, `${name} ${key}: the .fn-app lacks the class fn-folder`);
    if (key !== 'calendar' && !folder) {
      c(a.bg.startsWith('url("data:image/svg+xml'), `${name} ${key}: background-image is not an SVG data URI ("${a.bg}...")`);
      c(a.art === key, `${name} pos ${i + 1}: the icon artwork is ${a.art === '?' ? 'an SVG that is no FN_ICONS entry' : a.art ? 'FN_ICONS.' + a.art : 'not an SVG'}, expected FN_ICONS.${key}` +
        (a.hasArt ? '' : ` (FN_ICONS.${key} is not defined - icon part missing?)`));
    }
    c(a.lvis, `${name} ${key}: label not visible`);
    c(a.lfs === '12px', `${name} ${key}: label font-size ${a.lfs}, expected 12px`);
    c(a.lfw === '400' || a.lfw === '500', `${name} ${key}: label font-weight ${a.lfw}, expected 400-500`);
    c(o.labelColor ? true : near(a.lcol, { r: 255, g: 255, b: 255 }, 2), `${name} ${key}: label colour ${J(a.lcol)}, expected white`);
    c(a.lws === 'nowrap' && a.lto === 'ellipsis', `${name} ${key}: label must be single line with ellipsis (white-space ${a.lws}, text-overflow ${a.lto})`);
    if (a.lr) c(a.lr.h <= 20, `${name} ${key}: label height ${f1(a.lr.h)}px (wraps?)`);
  });
  const P = p => { const a = apps.find(x => x.pos === String(p)); return a && a.ic ? { cx: a.ic.x + a.ic.w / 2, cy: a.ic.y + a.ic.h / 2, x: a.ic.x, y: a.ic.y, r: a.ic.x + a.ic.w, b: a.ic.y + a.ic.h } : null; };
  for (let p = 1; p <= spec.length; p++) {
    const q = P(p); if (!q) continue;
    const row = Math.floor((p - 1) / 4), col = (p - 1) % 4; const first = P(row * 4 + 1), top = P(col + 1);
    if (first) c(Math.abs(q.cy - first.cy) < 1.5, `${name} pos ${p} is not on the row of pos ${row * 4 + 1} (dy ${f1(q.cy - first.cy)})`);
    if (top) c(Math.abs(q.cx - top.cx) < 1.5, `${name} pos ${p} is not in the column of pos ${col + 1} (dx ${f1(q.cx - top.cx)})`);
    c(q.x >= -0.5 && q.r <= info.pw + 0.5, `${name} pos ${p} icon sticks out of the page horizontally`);
  }
  const p1 = P(1), p2 = P(2), p3 = P(3), p4 = P(4);
  if (p1 && p2 && p3 && p4) {
    const d = [p2.cx - p1.cx, p3.cx - p2.cx, p4.cx - p3.cx];
    c(d.every(x => x > 50) && Math.max(...d) - Math.min(...d) < 1.5, `${name}: column pitch not equal: ${d.map(f1).join(', ')}`);
    const L = p1.x, R = info.pw - p4.r;
    c(Math.abs(L - R) < 2.5, `${name}: grid not horizontally centred (left margin ${f1(L)}, right margin ${f1(R)})`);
  }
  if (p1 && P(5)) { const rp = P(5).cy - p1.cy; c(rp >= 80 && rp <= 125, `${name}: row pitch ${f1(rp)}px, expected about 100px`); }
  // all icons + labels above the page dots and the dock
  if (info.limit) apps.forEach(a => { if (a.lr) c(info.py + a.lr.y + a.lr.h <= info.limit + 1, `${name} ${a.key}: label bottom ${f1(info.py + a.lr.y + a.lr.h)} overlaps #fn-dots/#fn-dock (top ${f1(info.limit)})`); });
  if (o.widget) {
    const w = info.w;
    if (c(w, `${name}: .fn-widget-slot missing`)) {
      c(w.vis, `${name}: widget slot not visible`);
      c(w.label === o.widget && w.lvis, `${name}: widget label "${w.label}" (visible ${w.lvis}), expected "${o.widget}"`);
      if (p1 && p4) {
        c(Math.abs(w.x - p1.x) <= 3 && Math.abs(w.x + w.w - p4.r) <= 3, `${name}: widget spans x ${f1(w.x)}..${f1(w.x + w.w)}, the grid spans ${f1(p1.x)}..${f1(p4.r)} (must match)`);
        c(w.bottom <= p1.y + 1, `${name}: widget (with its label) bottom ${f1(w.bottom)} overlaps the first icon row (top ${f1(p1.y)})`);
      }
      if (o.size) c(w.h >= 138 && w.h <= 178, `${name}: widget height ${f1(w.h)}px, expected about 158px`);
    }
  } else if (o.noWidget) {
    c(!info.w || !info.w.vis, `${name}: has a visible widget, expected icons only`);
  }
}
async function pageInfo(s, pg) {
  return s.page.evaluate(pg => {
    const page = document.querySelector('.fn-page[data-page="' + pg + '"]');
    if (!page) return null;
    const pr = page.getBoundingClientRect();
    const rgb = c => window.__qa.rgb(c);
    const apps = [...page.querySelectorAll('.fn-app')].map(a => {
      const ic = a.querySelector('.fn-icon'), lb = a.querySelector('.fn-label');
      const ics = ic && getComputedStyle(ic), lcs = lb && getComputedStyle(lb);
      const r = ic && ic.getBoundingClientRect(), lr = lb && lb.getBoundingClientRect();
      const key = a.getAttribute('data-key');
      return { key, pos: a.getAttribute('data-pos'), folder: a.classList.contains('fn-folder'),
        art: ic ? window.__qa.artKey(ic) : null, hasArt: !!(window.FN_ICONS && typeof window.FN_ICONS[key] === 'string'),
        ic: r ? { x: r.left - pr.left, y: r.top - pr.top, w: r.width, h: r.height } : null,
        bg: ics ? ics.backgroundImage.slice(0, 40) : '', rad: ics ? ics.borderTopLeftRadius : '', sh: ics ? ics.boxShadow : '',
        label: lb ? lb.textContent.trim() : null, lr: lr ? { x: lr.left - pr.left, y: lr.top - pr.top, w: lr.width, h: lr.height } : null,
        lfs: lcs && lcs.fontSize, lfw: lcs && lcs.fontWeight, lcol: lcs && rgb(lcs.color), lws: lcs && lcs.whiteSpace, lto: lcs && lcs.textOverflow,
        lvis: lb ? window.__qa.vis(lb) : false };
    });
    const slot = page.querySelector('.fn-widget-slot');
    let w = null;
    if (slot) {
      const lab = slot.querySelector('.fn-label');
      const body = [...slot.children].find(ch => ch !== lab && !ch.contains(lab)) || slot;
      const br = body.getBoundingClientRect(), sr = slot.getBoundingClientRect();
      w = { vis: window.__qa.vis(slot) && window.__qa.vis(body), label: lab ? lab.textContent.trim() : null, lvis: lab ? window.__qa.vis(lab) : false,
        x: br.left - pr.left, y: br.top - pr.top, w: br.width, h: br.height,
        bottom: Math.max(sr.bottom, lab ? lab.getBoundingClientRect().bottom : 0) - pr.top, text: body.innerText };
    }
    const dots = document.getElementById('fn-dots'), dock = document.getElementById('fn-dock');
    const tops = [dots, dock].filter(e => e && window.__qa.vis(e)).map(e => e.getBoundingClientRect().top);
    return { apps, w, pw: pr.width, ph: pr.height, py: pr.top, limit: tops.length ? Math.min(...tops) : null };
  }, pg);
}

T('load', 'v1.1 1 page 1: 12 icons youtube..wallet (data-pos 1..12) showing their FN_ICONS art, labels, icon shadow, 4x3 grid, Kalendarz widget above the grid', async (s, c) => {
  const info = await pageInfo(s, 0);
  checkGrid(c, info, PAGE1, 'page 1', { size: true, widget: 'Kalendarz' });
  const a1 = info && info.apps.find(a => a.pos === '1');
  if (a1 && a1.ic) REF.y1 = info.py + a1.ic.y;
  const wall = await s.page.evaluate(() => { const w = document.getElementById('fn-wall'); if (!w) return null; const cs = getComputedStyle(w); return { bg: cs.backgroundImage.slice(0, 30), size: cs.backgroundSize, r: __qa.r(w), vw: innerWidth, vh: innerHeight }; });
  if (c(wall, '#fn-wall missing')) {
    c(wall.bg.startsWith('url("data:image/svg+xml'), `#fn-wall default background is not the SVG wallpaper data URI ("${wall.bg}")`);
    c(wall.size === 'cover', `#fn-wall background-size ${wall.size}, expected cover`);
    c(wall.r.x <= 0.5 && wall.r.y <= 0.5 && wall.r.r >= wall.vw - 0.5 && wall.r.b >= wall.vh - 0.5, `#fn-wall does not cover the screen (${J(wall.r)})`);
  }
});
T('load', 'v1.1 1 page 2: netflix..telegram + folders Finanse/Podróże at pos 11/12, labels, same grid as page 1, Zegar światowy widget', async (s, c) => {
  const i1 = await pageInfo(s, 1);
  checkGrid(c, i1, PAGE2, 'page 2', { size: true, widget: 'Zegar światowy' });
  const i0 = await pageInfo(s, 0);
  if (i0 && i1) for (let p = 1; p <= 12; p++) {
    const a = i0.apps.find(x => x.pos === String(p)), b = i1.apps.find(x => x.pos === String(p));
    if (a && b && a.ic && b.ic) c(Math.abs(a.ic.x - b.ic.x) < 0.6 && Math.abs(a.ic.y - b.ic.y) < 0.6, `pos ${p}: page 2 icon is not at the same place as on page 1 (dx ${f1(b.ic.x - a.ic.x)}, dy ${f1(b.ic.y - a.ic.y)})`);
  }
});
T('load', 'v1.1 1 page 3: notes at pos 1 then voice, translate, shortcuts, folder Narzędzia, reminders; icons only', async (s, c) => {
  checkGrid(c, await pageInfo(s, 2), PAGE3, 'page 3', { size: true, noWidget: true });
});
T('load', '1 dock: phone, mail, dockMessages, dockMusic without visible labels (only the mail badge), their FN_ICONS art, icon shadow; glass styling', async (s, c) => {
  const v = await s.page.evaluate(() => {
    const d = document.getElementById('fn-dock'); if (!d) return null;
    const cs = getComputedStyle(d);
    const hb = document.getElementById('fn-homebar');
    return { keys: [...d.querySelectorAll('[data-key]')].map(e => e.getAttribute('data-key')), text: window.__qa.text(d, '.fn-notif'),
      icons: [...d.querySelectorAll('[data-key]')].map(e => { const i = e.querySelector('.fn-icon') || e; return { bg: getComputedStyle(i).backgroundImage.slice(0, 30), r: window.__qa.r(i), art: window.__qa.artKey(i), sh: getComputedStyle(i).boxShadow }; }),
      r: window.__qa.r(d), rad: cs.borderTopLeftRadius, bg: cs.backgroundColor, bf: cs.backdropFilter || '', wbf: cs.webkitBackdropFilter || '',
      hb: hb && window.__qa.vis(hb) ? window.__qa.r(hb) : null, vw: innerWidth, vh: innerHeight };
  });
  if (!c(v, '#fn-dock missing')) return;
  c(same(v.keys, DOCK), `dock data-key order ${J(v.keys)}, expected ${J(DOCK)}`);
  c(v.text === '', `dock shows visible text "${v.text}" besides the .fn-notif badge (labels must not be visible)`);
  v.icons.forEach((i, k) => {
    c(i.bg.startsWith('url("data:image/svg+xml'), `dock icon ${v.keys[k]} has no SVG background image`);
    c(i.art === v.keys[k], `dock icon ${v.keys[k]} shows ${i.art === '?' ? 'an SVG that is no FN_ICONS entry' : i.art ? 'FN_ICONS.' + i.art : 'no SVG'}, expected FN_ICONS.${v.keys[k]}`);
    c(shadowOk(i.sh), `dock icon ${v.keys[k]}: box-shadow "${i.sh}", expected ${SHADOW_TXT}`);
  });
  c(v.rad === '30px', `dock border-radius ${v.rad}, expected 30px`);
  const bg = (v.bg.match(/[\d.]+/g) || []).map(Number);
  c(bg.length === 4 && bg[0] === 255 && bg[1] === 255 && bg[2] === 255 && Math.abs(bg[3] - 0.22) < 0.011, `dock background ${v.bg}, expected rgba(255,255,255,0.22)`);
  c(/blur\(28px\)/.test(v.bf + ' ' + v.wbf), `dock backdrop-filter "${v.bf || v.wbf}", expected blur(28px) saturate(180%)`);
  c(v.r.x >= 6 && v.r.x <= 20 && v.vw - v.r.r >= 6 && v.vw - v.r.r <= 20, `dock side margins ${f1(v.r.x)} / ${f1(v.vw - v.r.r)}px, expected about 12px`);
  c(v.r.b <= v.vh, 'dock extends below the viewport');
  if (v.hb) c(v.r.b <= v.hb.y + 0.5, `dock (bottom ${f1(v.r.b)}) overlaps the home indicator (top ${f1(v.hb.y)})`);
});
T('load', '6 widgets: calendar shows today (weekday, day, genitive month, mini grid, no events); world clock 4 cities with offsets', async (s, c) => {
  const v = await s.page.evaluate((WEEKDAYS, MONTHS) => {
    const body = pg => { const slot = document.querySelector('.fn-page[data-page="' + pg + '"] .fn-widget-slot'); if (!slot) return null; const lab = slot.querySelector('.fn-label'); return [...slot.children].find(ch => ch !== lab && !ch.contains(lab)) || slot; };
    const cal = body(0), wc = body(1); const d = new Date();
    let redToday = false;
    if (cal) for (const e of cal.querySelectorAll('*')) {
      if (e.children.length || e.textContent.trim() !== String(d.getDate())) continue;
      for (const x of [e, e.parentElement]) for (const pseudo of [null, '::before', '::after']) {
        const c = window.__qa.rgb(getComputedStyle(x, pseudo).backgroundColor);
        if (c && c.a > 0.5 && c.r > 200 && c.g < 100 && c.b < 100) redToday = true;
      }
    }
    const off = tz => { const parts = new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(d);
      const g = k => +parts.find(p => p.type === k).value; const asUTC = Date.UTC(g('year'), g('month') - 1, g('day'), g('hour') % 24, g('minute'), g('second'));
      return { off: Math.round((asUTC - Math.floor(d.getTime() / 1000) * 1000) / 60000), ymd: g('year') * 10000 + g('month') * 100 + g('day') }; };
    const devOff = -d.getTimezoneOffset(); const devYmd = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    const cities = [['Warszawa', 'Europe/Warsaw'], ['Londyn', 'Europe/London'], ['Nowy Jork', 'America/New_York'], ['Tokio', 'Asia/Tokyo']].map(([n, tz]) => {
      const o = off(tz); const h = (o.off - devOff) / 60;
      return { n, h, day: o.ymd === devYmd ? 'Dzisiaj' : (o.ymd < devYmd ? 'Wczoraj' : 'Jutro') };
    });
    const dim = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
    return { cal: cal ? cal.innerText : null, wc: wc ? wc.innerText : null, wd: WEEKDAYS[d.getDay()], day: d.getDate(), month: MONTHS[d.getMonth()], dim, redToday, cities };
  }, WEEKDAYS, MONTHS_GEN);
  if (c(v.cal !== null, 'calendar widget (page 1 .fn-widget-slot) missing')) {
    c(v.cal.includes(v.wd), `calendar widget lacks the uppercase weekday "${v.wd}" (text: ${J(v.cal.slice(0, 120))})`);
    c(new RegExp('(^|\\D)' + v.day + '(\\D|$)').test(v.cal), `calendar widget lacks today's day number ${v.day}`);
    c(v.cal.toLowerCase().includes(v.month), `calendar widget lacks the genitive month "${v.month}"`);
    c(v.cal.includes('Brak wydarzeń na dziś'), 'calendar widget lacks "Brak wydarzeń na dziś"');
    const toks = new Set((v.cal.match(/\d+/g) || []).map(Number));
    const miss = []; for (let i = 1; i <= v.dim; i++) if (!toks.has(i)) miss.push(i);
    c(!miss.length, `calendar mini month grid lacks days ${miss.slice(0, 8).join(',')}`);
    c(v.redToday, 'calendar mini grid: today is not highlighted with a red circle');
  }
  if (c(v.wc !== null, 'world clock widget (page 2 .fn-widget-slot) missing')) {
    const t = v.wc.replace(/−/g, '-');
    v.cities.forEach(ci => {
      c(t.includes(ci.n), `world clock lacks the city "${ci.n}"`);
      const exp = (ci.h < 0 ? '-' : '+') + Math.abs(ci.h) + ' godz.';
      c(t.includes(exp), `world clock lacks the offset "${exp}" for ${ci.n}`);
      c(t.includes(ci.day), `world clock lacks the day label "${ci.day}" for ${ci.n}`);
    });
  }
});
T('load', '5.3 page dots: 3 dots in a capsule above the dock, first active, centred', async (s, c) => {
  const v = await s.page.evaluate(() => ({ d: window.__qa.dots(), r: window.__qa.r('#fn-dots'), dock: window.__qa.r('#fn-dock'), vw: innerWidth }));
  if (!c(v.d, '#fn-dots missing')) return;
  c(v.d.n === 3, `#fn-dots has ${v.d.n} visible dot elements, expected 3`);
  c(v.d.active === 0, `active dot index ${v.d.active} (alphas ${J(v.d.w)}), expected 0 with the others dimmer`);
  if (v.dock) c(v.r.b <= v.dock.y + 2, `#fn-dots (bottom ${f1(v.r.b)}) is not above the dock (top ${f1(v.dock.y)})`);
  c(Math.abs(v.r.cx - v.vw / 2) <= 2, `#fn-dots not horizontally centred (cx ${f1(v.r.cx)})`);
});
T('load', '2 status bar: #fn-sb-time = device HH:MM (15px/600/tabular), DOM changes only on minute change, hotspot, home indicator', async (s, c) => {
  await installMut(s);
  const left = await s.page.evaluate(() => 1300 - (Date.now() - window.__mut.t0));
  if (left > 0) await H.sleep(left);
  const v = await s.page.evaluate(() => {
    const el = document.getElementById('fn-sb-time'); const p = n => String(n).padStart(2, '0');
    const d = new Date(), d2 = new Date(Date.now() - 2000); const cs = el && getComputedStyle(el);
    const sb = document.getElementById('fn-statusbar');
    const right = sb ? [...sb.querySelectorAll('*')].filter(e => window.__qa.vis(e) && e.getBoundingClientRect().left > innerWidth * 0.6 && (e.tagName.toLowerCase() === 'svg' || !e.children.length)).length : 0;
    return { text: el ? el.textContent.trim() : null, exp: [p(d.getHours()) + ':' + p(d.getMinutes()), p(d2.getHours()) + ':' + p(d2.getMinutes())],
      fs: cs && cs.fontSize, fw: cs && cs.fontWeight, fvn: cs && cs.fontVariantNumeric, col: cs && window.__qa.rgb(cs.color),
      tr: window.__qa.r(el), hot: window.__qa.r('#fn-sb-hot'), sb: window.__qa.r(sb), sbVis: window.__qa.vis(sb), right,
      hb: window.__qa.r('#fn-homebar'), hbVis: window.__qa.vis('#fn-homebar'), hbRad: (document.getElementById('fn-homebar') ? getComputedStyle(document.getElementById('fn-homebar')).borderTopLeftRadius : null),
      mut: window.__mut, minNow: d.getMinutes(), vw: innerWidth, vh: innerHeight };
  });
  if (!c(v.text !== null, '#fn-sb-time missing')) return;
  c(v.exp.includes(v.text), `#fn-sb-time shows "${v.text}", expected device time "${v.exp[0]}" (HH:MM, 24h, zero-padded)`);
  c(v.fs === '15px' && v.fw === '600', `#fn-sb-time font ${v.fs}/${v.fw}, expected 15px/600`);
  c(/tabular-nums/.test(v.fvn || ''), `#fn-sb-time font-variant-numeric "${v.fvn}", expected tabular-nums`);
  c(near(v.col, { r: 255, g: 255, b: 255 }, 3), `status bar time colour ${J(v.col)} on the home screen, expected white`);
  if (v.tr) c(v.tr.cx > v.vw * 0.06 && v.tr.cx < v.vw * 0.27, `#fn-sb-time centre x=${f1(v.tr.cx)} is not in the left ~30% ear`);
  c(v.hot && v.tr && v.hot.x <= v.tr.cx && v.hot.r >= v.tr.cx && v.hot.y <= v.tr.cy && v.hot.b >= v.tr.cy, '#fn-sb-hot does not cover the time area');
  c(v.sbVis && v.sb && Math.abs(v.sb.h - 46) <= 1, `#fn-statusbar visible=${v.sbVis} height=${v.sb && f1(v.sb.h)}, expected visible and 46px (max(env(safe-area-inset-top),46px))`);
  c(v.right >= 3, `status bar right group: only ${v.right} visible glyph elements in the right ear (signal, Wi-Fi, battery expected)`);
  c(v.hbVis && v.hb && Math.abs(v.hb.w - 134) <= 0.6 && Math.abs(v.hb.h - 5) <= 0.6, `#fn-homebar visible=${v.hbVis} size=${v.hb && f1(v.hb.w) + 'x' + f1(v.hb.h)}, expected 134x5`);
  c(v.hbRad === '3px', `#fn-homebar border-radius ${v.hbRad}, expected 3px`);
  if (v.mut && v.mut.min0 === v.minNow) c(v.mut.n === 0, `#fn-sb-time DOM mutated ${v.mut.n} times within the same minute (must change only when the minute changes)`);
});
T('load', '2 calendar icon: red weekday abbreviation + big light day number on white', async (s, c) => {
  const v = await s.page.evaluate(() => {
    const ic = document.querySelector('.fn-page[data-page="0"] .fn-app[data-key="calendar"] .fn-icon');
    if (!ic) return null;
    const d = new Date();
    const leaves = [...ic.querySelectorAll('*')].filter(e => !e.children.length && e.textContent.trim());
    return { abbr: ['ND', 'PN', 'WT', 'ŚR', 'CZ', 'PT', 'SB'][d.getDay()], day: String(d.getDate()), w: ic.getBoundingClientRect().width,
      bg: window.__qa.rgb(getComputedStyle(ic).backgroundColor), bgi: getComputedStyle(ic).backgroundImage.slice(0, 40), all: ic.innerText.replace(/\s+/g, ' ').trim(),
      info: leaves.map(e => { const cs = getComputedStyle(e); return { t: e.innerText.trim(), col: window.__qa.rgb(cs.color), fs: parseFloat(cs.fontSize), fw: cs.fontWeight }; }) };
  });
  if (!c(v, 'calendar .fn-icon missing')) return;
  const wd = v.info.find(i => i.t === v.abbr), dn = v.info.find(i => i.t === v.day);
  if (c(wd, `calendar icon has no element showing the weekday "${v.abbr}" (text: "${v.all}")`)) {
    c(near(wd.col, { r: 255, g: 59, b: 48 }, 3), `weekday colour ${J(wd.col)}, expected #FF3B30`);
    const k = v.w / 60; c(wd.fs >= 8.5 * k && wd.fs <= 12.5 * k, `weekday font-size ${wd.fs}px, expected about 10.5px at 60px`);
  }
  if (c(dn, `calendar icon has no element showing the day "${v.day}" (text: "${v.all}")`)) {
    c(lum(dn.col) >= 0 && lum(dn.col) < 120, `day number colour ${J(dn.col)}, expected black`);
    const k = v.w / 60; c(dn.fs >= 28 * k && dn.fs <= 38 * k, `day number font-size ${dn.fs}px, expected about 33px at 60px`);
    c(dn.fw === '300', `day number font-weight ${dn.fw}, expected 300`);
  }
  c((v.bg && v.bg.a > 0.9 && lum(v.bg) > 750) || /gradient|svg/.test(v.bgi), `calendar icon background ${J(v.bg)} is not white`);
});
T('load', 'v1.1 1 notification badges: exactly 4 .fn-notif (messenger 3, settings 1, whatsapp 5, dock mail 12): #FF3B30, white 12px/600, 20px high, min-width 20px, padding 0 6px, radius 10px, centred, over the icon top-right corner', async (s, c) => {
  const N = await s.page.evaluate(() => __qa.notifs());
  c(N.length === 4, `${N.length} .fn-notif elements in the document, expected exactly 4 (${J(N.map(n => n.key + ':' + n.t))})`);
  for (const [key, txt, where] of NOTIF) {
    const n = N.find(x => x.key === key);
    if (!c(n, `no .fn-notif inside the app [data-key="${key}"]`)) continue;
    c(n.t === txt, `${key}: badge text "${n.t}", expected "${txt}"`);
    c(where === 'dock' ? n.dock : (!n.dock && n.page === where), `${key}: badge is ${n.dock ? 'in the dock' : 'on page index ' + n.page}, expected ${where === 'dock' ? 'in the dock' : 'on page index ' + where}`);
    c(n.vis && n.op > 0.95, `${key}: badge not visible (opacity ${f1(n.op)})`);
    c(n.front, `${key}: badge is covered at its centre by another element (it must sit on top of the icon)`);
    c(near(n.bg, { r: 255, g: 59, b: 48 }, 2) && n.bg.a > 0.99, `${key}: badge background ${J(n.bg)}, expected #FF3B30`);
    c(near(n.col, { r: 255, g: 255, b: 255 }, 2), `${key}: badge text colour ${J(n.col)}, expected white`);
    c(n.fs === '12px' && n.fw === '600', `${key}: badge font ${n.fs}/${n.fw}, expected 12px/600`);
    c(Math.abs(n.h - 20) <= 0.6 && n.w >= 19.4, `${key}: badge ${f1(n.w)}x${f1(n.h)}px, expected 20px high and at least 20px wide`);
    c(n.minW === '20px', `${key}: min-width ${n.minW}, expected 20px`);
    c(n.pl === '6px' && n.pr === '6px', `${key}: horizontal padding ${n.pl}/${n.pr}, expected 0 6px`);
    c(/px$/.test(n.rad) && Math.abs(parseFloat(n.rad) - 10) <= 0.5, `${key}: border-radius ${n.rad}, expected 10px`);
    c(Math.abs(n.tdx) <= 1.5 && Math.abs(n.tdy) <= 2.5, `${key}: badge text is not centred (offset ${f1(n.tdx)}, ${f1(n.tdy)} px)`);
    const dr = n.r.r - n.ir.r, dt = n.ir.y - n.r.y;
    c(dr >= 1 && dr <= 13 && dt >= 1 && dt <= 13 && n.r.x < n.ir.r - 2 && n.r.b > n.ir.y + 2,
      `${key}: badge is not over the icon's top-right corner (its right edge ${f1(dr)}px right of the icon, its top ${f1(dt)}px above it; expected about 7px / 7px, overlapping the icon)`);
  }
  const stray = N.filter(n => !NOTIF.some(x => x[0] === n.key)).map(n => n.key + ':' + n.t);
  c(!stray.length, `unexpected notification badges: ${stray.join(', ')}`);
});
T('load', 'v1.1 1 folders: 3 .fn-app.fn-folder (Finanse p2/11, Podróże p2/12, Narzędzia p3/5): glass .fn-icon (60px, 22.5%, icon shadow, rgba(255,255,255,0.22) + backdrop blur) with a 3x3 .fn-folder-grid of 9 .fn-mini in the contract order', async (s, c) => {
  const F = await s.page.evaluate(() => __qa.folders());
  c(F.length === 3, `${F.length} .fn-app.fn-folder elements, expected 3 (${J(F.map(f => f.key))})`);
  for (const [key, page, pos, minis] of FOLDERS) {
    const f = F.find(x => x.key === key);
    if (!c(f, `no .fn-app.fn-folder[data-key="${key}"]`)) continue;
    c(f.page === page && f.pos === pos, `${key}: on page index ${f.page} pos ${f.pos}, expected page index ${page} pos ${pos}`);
    if (!c(f.icon, `${key}: .fn-icon missing`)) continue;
    c(Math.abs(f.w - 60) <= 0.6 && Math.abs(f.h - 60) <= 0.6, `${key}: glass square ${f1(f.w)}x${f1(f.h)}px, expected 60x60 like the icons`);
    c(f.rad === '22.5%' || (/px$/.test(f.rad) && Math.abs(parseFloat(f.rad) - 13.5) <= 0.7), `${key}: border-radius ${f.rad}, expected 22.5%`);
    c(shadowOk(f.sh), `${key}: box-shadow "${f.sh}", expected ${SHADOW_TXT}`);
    c(f.bg && f.bg.r === 255 && f.bg.g === 255 && f.bg.b === 255 && Math.abs(f.bg.a - 0.22) <= 0.011, `${key}: background ${J(f.bg)}, expected rgba(255,255,255,0.22)`);
    c(/blur\(/.test(f.bf), `${key}: no backdrop-filter blur on the glass square ("${f.bf.trim()}")`);
    c(f.grid, `${key}: no .fn-folder-grid inside its .fn-icon`);
    if (!c(f.minis.length === 9, `${key}: ${f.minis.length} .fn-mini tiles, expected exactly 9`)) continue;
    const M = f.minis;
    c(M.every(m => m.inGrid), `${key}: some .fn-mini are outside .fn-folder-grid`);
    const bad = [];
    for (let i = 0; i < 9; i++) { const m = M[i], col0 = M[i % 3], row0 = M[Math.floor(i / 3) * 3]; if (Math.abs(m.x - col0.x) > 1 || Math.abs(m.y - row0.y) > 1) bad.push(i + 1); }
    c(!bad.length && M[0].x < M[1].x - 3 && M[1].x < M[2].x - 3 && M[0].y < M[3].y - 3 && M[3].y < M[6].y - 3,
      `${key}: the 9 .fn-mini are not a 3x3 grid in row order (misplaced: ${bad.join(',') || 'rows/columns not increasing'})`);
    c(M.every(m => m.x >= -0.5 && m.y >= -0.5 && m.x + m.w <= 60.5 && m.y + m.h <= 60.5), `${key}: .fn-mini tiles stick out of the glass square`);
    const ws = M.map(m => m.w);
    c(Math.max(...ws) - Math.min(...ws) < 0.6 && M.every(m => Math.abs(m.w - m.h) < 0.6) && ws[0] >= 9 && ws[0] <= 18,
      `${key}: .fn-mini sizes ${[...new Set(ws.map(f1))].join('/')}px, expected equal squares of about 13px`);
    c(M.every(m => m.rad === '22.5%' || (/px$/.test(m.rad) && Math.abs(parseFloat(m.rad) - 0.225 * m.w) <= 0.6)), `${key}: .fn-mini border-radius ${[...new Set(M.map(m => m.rad))].join('/')}, expected 22.5%`);
    c(M.every(m => m.svg), `${key}: some .fn-mini have no SVG data URI background`);
    const arts = M.map(m => m.art);
    c(same(arts, minis), `${key}: mini icons ${J(arts)}, expected ${J(minis)} (null = no SVG, "?" = an SVG that is no FN_ICONS entry)`);
  }
  const miss = await s.page.evaluate(keys => keys.filter(k => !(window.FN_ICONS && typeof window.FN_ICONS[k] === 'string')), FOLDERS.flatMap(f => f[3]));
  c(!miss.length, `FN_ICONS lacks the folder icons ${miss.join(', ')} (icon part missing?)`);
});
T('load', 'v1.1 no operating-system names in the UI text or text attributes (whole DOM incl. the closed menu and notes)', async (s, c) => {
  const h = await s.page.evaluate(() => __qa.osNames());
  c(!h.length, `operating-system name(s) in the UI: ${h.slice(0, 4).join(' | ')}`);
});
T('load', 'v1.1 4 sw.js next to the page: cache name "pulpit-" + 12 hex characters (hash of the build)', async (s, c) => {
  const f = path.join(path.dirname(path.resolve(TARGET)), 'sw.js');
  if (!c(fs.existsSync(f), `${f} does not exist (the build writes sw.js next to index.html)`)) return;
  const src = fs.readFileSync(f, 'utf8');
  const m = src.match(/['"`](pulpit-[^'"`]*)['"`]/);
  c(m && /^pulpit-[0-9a-f]{12}$/i.test(m[1]), `sw.js cache name ${m ? '"' + m[1] + '"' : 'not found'}, expected "pulpit-" followed by exactly 12 hex characters`);
  c(/caches\.open\(/.test(src), 'sw.js never opens a cache');
});
T('load', '5.1 head metas, title Pulpit, runtime data: manifest (absolute start_url/scope, fullscreen, 192+512 PNG icons), touch icon', async (s, c) => {
  const r = await poll(s.page, () => {
    const m = n => { const e = document.querySelector('meta[name="' + n + '"]'); return e ? e.getAttribute('content') : null; };
    const man = document.getElementById('fn-manifest'), ti = document.getElementById('fn-touch-icon'), cs = document.querySelector('meta[charset]');
    let manifest = null, perr = null; const href = man ? man.getAttribute('href') || '' : '';
    if (href.startsWith('data:application/manifest+json')) {
      try { const i = href.indexOf(','); const meta = href.slice(0, i), data = href.slice(i + 1); manifest = JSON.parse(/;base64/.test(meta) ? decodeURIComponent(escape(atob(data))) : decodeURIComponent(data)); } catch (e) { perr = String(e.message); }
    }
    return { charset: cs ? cs.getAttribute('charset') : null, viewport: m('viewport'), amwac: m('apple-mobile-web-app-capable'), mwac: m('mobile-web-app-capable'),
      sbs: m('apple-mobile-web-app-status-bar-style'), amwt: m('apple-mobile-web-app-title'), theme: m('theme-color'), fd: m('format-detection'), title: document.title,
      manRel: man && man.getAttribute('rel'), manHref: href.slice(0, 40), manifest, perr, tiRel: ti && ti.getAttribute('rel'), tiHref: ti ? (ti.getAttribute('href') || '') : null };
  }, v => v.manifest && Array.isArray(v.manifest.icons) && v.manifest.icons.length >= 2 && v.tiHref && v.tiHref.startsWith('data:image/png'), 4000);
  const v = r.v || {};
  c(/^utf-8$/i.test(v.charset || ''), `meta charset "${v.charset}"`);
  const vp = String(v.viewport || '').replace(/\s+/g, '');
  ['width=device-width', 'initial-scale=1', 'maximum-scale=1', 'user-scalable=no', 'viewport-fit=cover'].forEach(k => c(vp.split(',').includes(k), `viewport meta lacks "${k}" (${v.viewport})`));
  c(v.amwac === 'yes', `apple-mobile-web-app-capable=${v.amwac}`);
  c(v.mwac === 'yes', `mobile-web-app-capable=${v.mwac}`);
  c(v.sbs === 'black-translucent', `apple-mobile-web-app-status-bar-style=${v.sbs}`);
  c(v.amwt === 'Pulpit', `apple-mobile-web-app-title=${v.amwt}`);
  c(String(v.theme).toLowerCase() === '#000000', `theme-color=${v.theme}`);
  c(v.fd === 'telephone=no', `format-detection=${v.fd}`);
  c(v.title === 'Pulpit', `<title> "${v.title}"`);
  c(v.manRel === 'manifest', `#fn-manifest rel="${v.manRel}"`);
  c(v.tiRel === 'apple-touch-icon', `#fn-touch-icon rel="${v.tiRel}"`);
  c(String(v.tiHref || '').startsWith('data:image/png'), `#fn-touch-icon href not a PNG data URI ("${String(v.tiHref).slice(0, 30)}")`);
  if (c(v.manifest, `#fn-manifest href is not a parseable data:application/manifest+json (${v.manHref}${v.perr ? '; ' + v.perr : ''})`)) {
    const M = v.manifest; const abs = u => /^[a-z][a-z0-9+.-]*:/i.test(String(u || ''));
    c(abs(M.start_url) && abs(M.scope), `manifest start_url/scope must be absolute (got ${M.start_url} / ${M.scope})`);
    c(M.display === 'fullscreen', `manifest display "${M.display}"`);
    c(M.orientation === 'portrait', `manifest orientation "${M.orientation}"`);
    c(/^#0{3}(0{3})?$/.test(M.background_color || '') && /^#0{3}(0{3})?$/.test(M.theme_color || ''), `manifest background/theme ${M.background_color}/${M.theme_color}, expected #000`);
    const icons = M.icons || [];
    ['192x192', '512x512'].forEach(sz => {
      const ic = icons.find(i => i.sizes === sz);
      if (c(ic, `manifest has no ${sz} icon`)) c(ic.type === 'image/png' && String(ic.src || '').startsWith('data:image/png'), `manifest ${sz} icon is not a PNG data URI (type ${ic.type})`);
    });
    const dims = await s.page.evaluate(srcs => Promise.all(srcs.map(src => new Promise(res => { const im = new Image(); im.onload = () => res(im.naturalWidth + 'x' + im.naturalHeight); im.onerror = () => res('error'); im.src = src; }))),
      ['192x192', '512x512'].map(sz => (icons.find(i => i.sizes === sz) || {}).src).filter(Boolean));
    c(dims.length === 2 && dims[0] === '192x192' && dims[1] === '512x512', `manifest icon PNGs decode to ${J(dims)}, expected 192x192 and 512x512`);
  }
});
T('load', '5.2 global feel: overflow hidden, no overscroll, user-select none, touch-action, blocked contextmenu/gesture/drag/selectstart, font stack', async (s, c) => {
  const v = await s.page.evaluate(() => {
    const h = getComputedStyle(document.documentElement), b = getComputedStyle(document.body);
    const pager = document.getElementById('fn-pager');
    const ev = (type, target, Ctor) => { const e = new (Ctor || Event)(type, { bubbles: true, cancelable: true }); target.dispatchEvent(e); return e.defaultPrevented; };
    const icon = document.querySelector('.fn-app .fn-icon') || document.body; const lab = document.querySelector('.fn-app .fn-label') || document.body;
    return { ov: [h.overflow, b.overflow], osb: [h.overscrollBehaviorY, b.overscrollBehaviorY], us: [h.userSelect, b.userSelect], ta: [h.touchAction, b.touchAction],
      pagerTA: pager ? getComputedStyle(pager).touchAction : null, pagerWC: pager ? getComputedStyle(pager).willChange : null,
      ctx: ev('contextmenu', icon, MouseEvent), gs: ev('gesturestart', document.body), gc: ev('gesturechange', document.body), drag: ev('dragstart', icon), sel: ev('selectstart', lab),
      font: b.fontFamily, thc: b.webkitTapHighlightColor, bodyBg: window.__qa.rgb(b.backgroundColor), sw: document.documentElement.scrollWidth, vw: innerWidth };
  });
  c(v.ov[1] === 'hidden', `html/body overflow ${J(v.ov)}, expected hidden`);
  c(v.osb.includes('none'), `overscroll-behavior ${J(v.osb)}, expected none`);
  c(v.us[1] === 'none', `user-select ${J(v.us)} (html, body), expected none`);
  c(v.ta.includes('manipulation'), `touch-action ${J(v.ta)}, expected manipulation`);
  c(v.pagerTA === 'none', `#fn-pager touch-action "${v.pagerTA}", expected none`);
  c(/transform/.test(v.pagerWC || ''), `#fn-pager will-change "${v.pagerWC}", expected transform`);
  c(v.ctx && v.gs && v.gc && v.drag && v.sel, `not blocked: ${['contextmenu', 'gesturestart', 'gesturechange', 'dragstart', 'selectstart'].filter((_, i) => ![v.ctx, v.gs, v.gc, v.drag, v.sel][i]).join(', ')}`);
  c(/^-apple-system,\s*BlinkMacSystemFont,\s*"SF Pro Display",\s*"SF Pro Text"/.test(v.font), `body font-family "${v.font}" is not the contract stack`);
  c(!v.thc || /rgba\(0, 0, 0, 0\)|transparent/.test(v.thc), `-webkit-tap-highlight-color ${v.thc}, expected transparent`);
  c(v.bodyBg && v.bodyBg.a > 0, 'body has no explicit background colour');
  c(v.sw <= v.vw, `page scrolls horizontally (scrollWidth ${v.sw} > ${v.vw})`);
});
T('load', '12 no emoji/pictographic characters in the DOM text or attributes (home)', async (s, c) => { await emojiCheck(s, c, 'home screen'); });

// ================================================================= GROUP numbers (one session, performer repeats the trick)
// [number, page-1 pos, page-2 pos]; page-2 pos 11/12 are the folders Finanse/Podróże (digit 0)
const NUMS = [[42, 4, 2], [7, 10, 7], [100, 10, 10], [10, 1, 10], [1, 10, 1], [2, 10, 2], [99, 9, 9], [50, 5, 10], [13, 1, 3], [61, 6, 1], [88, 8, 8], [39, 3, 9], [25, 2, 5],
  [74, 7, 4], [56, 5, 6], [4, 11, 4], [60, 6, 12], [30, 3, 11], [100, 12, 11]];
for (const [n, a, b] of NUMS) {
  T('numbers', `3 number ${n}: swipe from page-1 pos ${a}, page-2 pos ${b}${b >= 11 ? ' (folder)' : ''}, Notes -> list (main preview) -> main note: row ${n} = force; Notatki keeps ${n}; Foldery resets`, async (s, c) => {
    await ensureHome(s);
    const got = await enter(s, a, b, c);
    if (got !== n) c(false, `test table error ${got} != ${n}`);
    await openApp(s);
    await checkMainPreview(s, c, n);
    await openNote(s, 'main');
    const L = await readNotes(s);
    checkList(c, L, n, L.set ? L.set.force : '', L.set ? L.set.title : undefined);
    await backToList(s);
    const zl = await st(s);
    c(zl && zl.number === n && zl.note === null, `after Notatki (#fn-note-back): ${fmtSt(zl)}, expected the list view with number ${n} kept`);
    await closeNotes(s);
    const z = await st(s);
    c(z && z.page === 0 && z.d1 === null && z.d2 === null && z.number === null && z.screen === 'home' && z.ds === 'home', `after tapping Foldery (#fn-nlist-back): expected page 0, d1/d2/number null, screen home; got ${fmtSt(z)}`);
    const off = await s.page.evaluate(() => __qa.homeOff(0));
    c(typeof off === 'number' && Math.abs(off - s.base0) < 1, `after Foldery page index 0 is not the visible page (offset ${f1(off)})`);
  });
}

// ================================================================= GROUP gestures (one session)
T('gestures', '6 taps on non-notes icons and folders (pages 1-3, dock) never change the screen; 5.8 press feedback darkens the icon (also a folder)', async (s, c) => {
  await ensureHome(s);
  const pressProbe = (pg, pos) => {
    const ic = __qa.icon(pg, pos), app = __qa.app(pg, pos);
    const br = el => { const m = /brightness\(([\d.]+)\)/.exec(getComputedStyle(el).filter || ''); return m ? parseFloat(m[1]) : 1; };
    let overlay = 0;
    for (const el of [ic, app]) for (const p of ['::before', '::after']) {
      const cs = getComputedStyle(el, p); if (!cs.content || cs.content === 'none' || cs.content === 'normal') continue;
      const col = __qa.rgb(cs.backgroundColor); if (col && col.r + col.g + col.b < 150) overlay = Math.max(overlay, col.a * parseFloat(cs.opacity));
    }
    return { b: Math.min(br(ic), br(app)), op: Math.min(parseFloat(getComputedStyle(ic).opacity), parseFloat(getComputedStyle(app).opacity)), overlay };
  };
  const pressed = v => v.b <= 0.85 || v.overlay >= 0.15 || v.op <= 0.85;
  const r5 = await iconRect(s, 0, 5);
  await H.touch(s.cdp, 'touchStart', r5.cx, r5.cy);
  const p1 = await poll(s.page, pressProbe, pressed, 400, 0, 5);
  await H.touch(s.cdp, 'touchEnd', r5.cx, r5.cy);
  c(p1.ok, `no press feedback while touching an icon (filter brightness ${p1.v && p1.v.b}, overlay ${p1.v && p1.v.overlay}, opacity ${p1.v && p1.v.op}); expected darkening to about brightness .7`);
  const p2 = await poll(s.page, pressProbe, v => !pressed(v), 900, 0, 5);
  c(p2.ok, 'press feedback did not go away after the finger lifted');
  const idle = async (what, pg) => {
    await H.sleep(650);
    const z = await st(s); const nf = await s.page.evaluate(() => __qa.front('#fn-notes'));
    c(z && z.screen === 'home' && z.ds === 'home' && z.page === pg && !nf && !z.secretOpen, `${what}: ${fmtSt(z)}, Notes in front=${nf}`);
  };
  const w = await iconRect(s, 0, 1); await H.tap(s.cdp, w.cx, w.cy, 60); await idle('tap on youtube (page 1 pos 1)', 0);
  const z0 = await st(s); c(z0.d1 === null, `a tap committed a digit: ${fmtSt(z0)}`);
  const ph = await s.page.evaluate(() => __qa.r(document.querySelector('#fn-dock [data-key="phone"] .fn-icon') || document.querySelector('#fn-dock [data-key="phone"]')));
  if (c(ph, 'dock phone icon missing')) { await H.tap(s.cdp, ph.cx, ph.cy, 60); await idle('tap on the dock phone icon', 0); }
  await swipeFromIcon(s, 0, 1); await settle(s, 1);
  const ff = await s.page.evaluate(() => __qa.r(__qa.keyIcon(1, 'folder-finanse')));
  if (c(ff, 'folder-finanse icon missing on page 2')) { await H.tap(s.cdp, ff.cx, ff.cy, 60); await idle('tap on the Finanse folder (page 2)', 1); }
  const z1 = await st(s); c(z1.d1 === 1 && z1.d2 === null, `a folder tap changed the digits: ${fmtSt(z1)} (expected d1=1 d2=null)`);
  await swipeFromIcon(s, 1, 1); await settle(s, 2);
  const rm = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'reminders')));
  if (c(rm, 'reminders icon missing on page 3')) { await H.tap(s.cdp, rm.cx, rm.cy, 60); await idle('tap on reminders (page 3)', 2); }
  const fz = await iconRect(s, 2, 5);
  if (c(fz, 'folder Narzędzia (page 3 pos 5) missing')) {
    await H.touch(s.cdp, 'touchStart', fz.cx, fz.cy);
    const pf = await poll(s.page, pressProbe, pressed, 400, 2, 5);
    await H.touch(s.cdp, 'touchEnd', fz.cx, fz.cy);
    c(pf.ok, `no press feedback while touching the Narzędzia folder (brightness ${pf.v && pf.v.b}, overlay ${pf.v && pf.v.overlay}, opacity ${pf.v && pf.v.op})`);
    await idle('tap on the Narzędzia folder (page 3)', 2);
  }
  await backToPage0(s);
});
T('gestures', '5 threshold: a slow 20px drag does not change the page and commits nothing', async (s, c) => {
  await ensureHome(s);
  const r = await iconRect(s, 0, 6);
  await H.swipe(s.cdp, r.cx, r.cy, r.cx - 20, r.cy, { steps: 10, durationMs: 600 });
  await H.sleep(120); await settle(s, 0);
  const z = await st(s);
  c(z.page === 0 && z.d1 === null && z.d2 === null, `after a slow 20px drag: ${fmtSt(z)}, expected page 0 and nothing committed`);
});
T('gestures', '5 threshold: a slow 40px drag changes the page and commits the tens digit; right swipe back clears it', async (s, c) => {
  await ensureHome(s);
  const r = await iconRect(s, 0, 6);
  await H.swipe(s.cdp, r.cx, r.cy, r.cx - 40, r.cy, { steps: 10, durationMs: 600 });
  await settle(s, 1);
  const z = await st(s); c(z.d1 === 6 && z.d2 === null, `after a slow 40px drag from pos 6: ${fmtSt(z)}, expected d1=6`);
  await backToPage0(s);
  const z2 = await st(s); c(z2.d1 === null && z2.d2 === null, `right swipe arriving at page 1 did not clear d1/d2: ${fmtSt(z2)}`);
});
T('gestures', '5 the pager follows the finger 1:1 during touchmove (before touchend); wallpaper never moves', async (s, c) => {
  await ensureHome(s);
  const r = await iconRect(s, 0, 6); const wall0 = await rectOf(s, '#fn-wall');
  await dragHold(s, r.cx, r.cy, -60, 6, 100);
  const o1 = await stableOff(s, 0);
  for (let i = 1; i <= 6; i++) { await H.sleep(16); await H.touch(s.cdp, 'touchMove', r.cx - 60 - 10 * i, r.cy); }
  const o2 = await stableOff(s, 0);
  const wall1 = await rectOf(s, '#fn-wall'); const z = await st(s);
  await H.touch(s.cdp, 'touchEnd', r.cx - 120, r.cy);
  c(o1 <= -50 && o1 >= -62, `while holding a 60px drag the page moved ${f1(o1)}px (expected about -60, following the finger)`);
  c(Math.abs((o2 - o1) + 60) <= 2.5, `a further 60px of finger travel moved the page ${f1(o2 - o1)}px (expected -60, i.e. 1:1)`);
  c(z && z.page === 0 && z.d1 === null, `state changed before touchend: ${fmtSt(z)}`);
  c(wall0 && wall1 && Math.abs(wall0.x - wall1.x) < 0.5 && Math.abs(wall0.w - wall1.w) < 0.5, `#fn-wall moved/scaled during the drag (${J(wall0)} -> ${J(wall1)})`);
  await settle(s, 1);
  const z2 = await st(s); c(z2.d1 === 6, `after release d1=${z2.d1}, expected 6`);
  await backToPage0(s);
});
T('gestures', '5.6 rubber band: a 100px right drag on the first page moves it less than the finger, then snaps back', async (s, c) => {
  await ensureHome(s);
  const r = await iconRect(s, 0, 6);
  await dragHold(s, r.cx - 50, r.cy, 100, 8, 160);
  const o = await stableOff(s, 0);
  await H.touch(s.cdp, 'touchEnd', r.cx + 50, r.cy);
  c(o > 1 && o < 90, `first page moved ${f1(o)}px for a 100px right drag (expected rubber-band resistance: 0 < offset < 90)`);
  await settle(s, 0);
  const z = await st(s); c(z.page === 0 && z.d1 === null && z.d2 === null, `after the rubber band: ${fmtSt(z)}`);
});
T('gestures', '5.6 velocity: a fast 32px flick (under 35px, >= 0.35 px/ms) changes the page and commits', async (s, c) => {
  await ensureHome(s);
  const r = await iconRect(s, 0, 7);
  await H.swipe(s.cdp, r.cx, r.cy, r.cx - 32, r.cy, { steps: 2, durationMs: 16 });
  await settle(s, 1);
  const z = await st(s); c(z.d1 === 7, `after a fast 32px flick from pos 7: ${fmtSt(z)}, expected page 1 and d1=7`);
  await backToPage0(s);
});
T('gestures', '5.7 taps, vertical swipes and swipes starting on the dock never commit or change the page', async (s, c) => {
  await ensureHome(s);
  let expD1 = null;
  const chk = async (what, pg) => { await H.sleep(120); await settle(s, pg); const z = await st(s); c(z.page === pg && z.d1 === expD1 && z.d2 === null, `${what}: ${fmtSt(z)} (expected page ${pg}, d1=${expD1}, d2=null)`); };
  const r4 = await iconRect(s, 0, 4);
  await H.tap(s.cdp, r4.cx, r4.cy, 60); await chk('tap on page-1 pos 4', 0);
  await H.swipe(s.cdp, r4.cx, r4.cy + 30, r4.cx, r4.cy - 170, { steps: 12, durationMs: 200 }); await chk('vertical swipe up from pos 4', 0);
  await H.swipe(s.cdp, r4.cx, r4.cy - 30, r4.cx, r4.cy + 170, { steps: 12, durationMs: 200 }); await chk('vertical swipe down from pos 4', 0);
  const r4b = await iconRect(s, 0, 4);
  c(Math.abs(r4b.y - r4.y) < 0.5, `vertical swipes moved the page vertically (${f1(r4.y)} -> ${f1(r4b.y)})`);
  const dk = await s.page.evaluate(() => __qa.r(document.querySelector('#fn-dock [data-key="dockMusic"]') || document.querySelector('#fn-dock [data-key]:last-child')));
  if (c(dk, 'dock icon missing')) { await swipeH(s, dk.cx, dk.cy, -200); await chk('left swipe starting on the dock', 0); }
  await swipeFromIcon(s, 0, 3); expD1 = 3; await chk('left swipe from page-1 pos 3 after the non-committing gestures', 1);
  const r5 = await iconRect(s, 1, 5);
  await H.tap(s.cdp, r5.cx, r5.cy, 60); await chk('tap on page-2 pos 5', 1);
  await H.swipe(s.cdp, r5.cx, r5.cy, r5.cx - 15, r5.cy, { steps: 8, durationMs: 500 }); await chk('slow 15px drag on page 2', 1);
  if (dk) { await swipeH(s, dk.cx, dk.cy, -200); await chk('left swipe starting on the dock while on page 2', 1); }
  await backToPage0(s);
});
T('gestures', '4 correction: right swipe from page 2 clears d1 and lets the tens digit be redone (-> 73)', async (s, c) => {
  await ensureHome(s);
  await swipeFromIcon(s, 0, 4); await settle(s, 1);
  let z = await st(s); c(z.d1 === 4, `d1=${z.d1} after swiping from pos 4, expected 4`);
  await swipeRightOnPage(s, 1); await settle(s, 0);
  z = await st(s); c(z.d1 === null && z.d2 === null && z.number === null, `right swipe arriving at page 1: ${fmtSt(z)}, expected d1/d2/number null`);
  await enter(s, 7, 3, c);
  await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 73, (L.set || {}).force || '', (L.set || {}).title);
  await closeNotes(s);
});
T('gestures', '4 correction: right swipe from page 3 clears d2 only and lets the units digit be redone (28 -> 29)', async (s, c) => {
  await ensureHome(s);
  await enter(s, 2, 8, c);
  await swipeRightOnPage(s, 2); await settle(s, 1);
  let z = await st(s); c(z.d1 === 2 && z.d2 === null && z.number === null, `right swipe arriving at page 2: ${fmtSt(z)}, expected d1=2 d2=null number=null`);
  await swipeFromIcon(s, 1, 9); await settle(s, 2);
  z = await st(s); c(z.d1 === 2 && z.d2 === 9 && z.number === 29, `after redoing the units digit: ${fmtSt(z)}, expected 29`);
  await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 29, (L.set || {}).force || '', (L.set || {}).title);
  await closeNotes(s);
});
T('gestures', '5.7 page 3: left swipe changes nothing, rubber band at the last page, right swipes clear d2 then d1; dots follow the page', async (s, c) => {
  await ensureHome(s);
  const dotsAt = async pg => { const r = await poll(s.page, () => __qa.dots(), v => v && v.active === pg, 900); c(r.ok, `#fn-dots active index ${r.v && r.v.active} while on page index ${pg} (alphas ${J(r.v && r.v.w)})`); };
  await dotsAt(0);
  await enter(s, 5, 5, c); await dotsAt(2);
  await swipeFromIcon(s, 2, 6); await H.sleep(100); await settle(s, 2);
  let z = await st(s); c(z.d1 === 5 && z.d2 === 5 && z.number === 55, `left swipe on page 3 changed the state: ${fmtSt(z)}`);
  const r = await iconRect(s, 2, 6);
  await dragHold(s, r.cx + 50, r.cy, -100, 8, 160);
  const o = await stableOff(s, 2);
  await H.touch(s.cdp, 'touchEnd', r.cx - 50, r.cy);
  c(o < -1 && o > -90, `last page moved ${f1(o)}px for a 100px left drag (expected rubber band: -90 < offset < 0)`);
  await settle(s, 2);
  await swipeRightOnPage(s, 2); await settle(s, 1); await dotsAt(1);
  z = await st(s); c(z.d1 === 5 && z.d2 === null && z.number === null, `right swipe arriving at page 2: ${fmtSt(z)}, expected d1=5 d2=null`);
  await swipeRightOnPage(s, 1); await settle(s, 0); await dotsAt(0);
  z = await st(s); c(z.d1 === null && z.d2 === null && z.number === null, `right swipe arriving at page 1: ${fmtSt(z)}, expected all null`);
});
T('gestures', '5.7 a touch on the widget counts as row 0, below the grid as row 2 (widget col 2 + below-grid col 4 -> 20)', async (s, c) => {
  await ensureHome(s);
  const g = await s.page.evaluate(() => {
    const slot = document.querySelector('.fn-page[data-page="0"] .fn-widget-slot'); const lab = slot && slot.querySelector('.fn-label');
    const body = slot && ([...slot.children].find(ch => ch !== lab && !ch.contains(lab)) || slot);
    return { h: __qa.r('#fn-home'), w: body && __qa.vis(body) ? __qa.r(body) : null };
  });
  if (!c(g.w, 'page-1 widget not visible on iPhone 15 (cannot test the widget zone)')) return;
  await swipeH(s, g.h.x + g.h.w * 1.5 / 4, g.w.cy, -200); await settle(s, 1);
  let z = await st(s); c(z.d1 === 2, `swipe starting on the widget in the 2nd column: d1=${z.d1}, expected 2 (row 0, col 1)`);
  const b = await s.page.evaluate(() => ({ h: __qa.r('#fn-home'), i9: __qa.r(__qa.icon(1, 9)), dots: __qa.r('#fn-dots'), dock: __qa.r('#fn-dock') }));
  let yb = Math.min(b.i9.cy + 70, (b.dots ? b.dots.y : 1e9) - 8, (b.dock ? b.dock.y : 1e9) - 8);
  if (yb < b.i9.cy + 12) yb = b.i9.cy + 25;
  await swipeH(s, b.h.x + b.h.w * 3.5 / 4, yb, -200); await settle(s, 2);
  z = await st(s); c(z.d2 === 0 && z.number === 20, `swipe starting below the grid (y=${f1(yb)}) in the 4th column: ${fmtSt(z)}, expected d2=0 (pos 12) and number 20`);
  await backToPage0(s);
});
T('gestures', '5.7 columns are quarters of the visible page, rows the nearest icon centre (touches 2-3px from the boundaries)', async (s, c) => {
  await ensureHome(s);
  const G = pg => s.page.evaluate(pg => { const h = __qa.r('#fn-home'); const y = p => __qa.r(__qa.icon(pg, p)).cy; return { x: h.x, q: h.w / 4, r0: y(1), r1: y(5), r2: y(9) }; }, pg);
  const go = async (pg, qx, yf) => { const g = await G(pg); await swipeH(s, g.x + qx(g.q), yf(g), -200); await settle(s, pg + 1); };
  await go(0, q => q - 2, g => g.r1);
  await go(1, q => 3 * q + 2, g => g.r1);
  let z = await st(s); c(z.d1 === 5 && z.d2 === 8 && z.number === 58, `touches (q-2, row 1) then (3q+2, row 1): ${fmtSt(z)}, expected 5,8 -> 58`);
  await swipeRightOnPage(s, 2); await settle(s, 1);
  await go(1, q => 3 * q - 2, g => (g.r1 + g.r2) / 2 - 3);
  z = await st(s); c(z.d2 === 7 && z.number === 57, `touch (3q-2, 3px above the row1/row2 midpoint): ${fmtSt(z)}, expected d2=7 -> 57`);
  await backToPage0(s);
  await go(0, q => q + 2, g => (g.r0 + g.r1) / 2 + 3);
  await go(1, q => 2 * q + 2, g => (g.r1 + g.r2) / 2 + 3);
  z = await st(s); c(z.d1 === 6 && z.d2 === 0 && z.number === 60, `touches (q+2, 3px below row0/row1 midpoint) then (2q+2, 3px below row1/row2 midpoint): ${fmtSt(z)}, expected 6,0 (pos 11) -> 60`);
  await swipeRightOnPage(s, 2); await settle(s, 1);
  await go(1, q => q - 2, g => (g.r0 + g.r1) / 2 - 3);
  z = await st(s); c(z.d2 === 1 && z.number === 61, `touch (q-2, 3px above row0/row1 midpoint): ${fmtSt(z)}, expected d2=1 -> 61`);
  await backToPage0(s);
});
T('gestures', '5.6 quick successive swipes: the second starts 300ms after the first (pager still animating) -> 42', async (s, c) => {
  await ensureHome(s);
  await swipeFromIcon(s, 0, 4);
  await H.sleep(300);
  const r = await iconRect(s, 1, 2);
  await swipeH(s, r.cx, r.cy, -200);
  await settle(s, 2);
  const z = await st(s); c(z.d1 === 4 && z.d2 === 2 && z.number === 42, `${fmtSt(z)}, expected d1=4 d2=2 number=42`);
  await backToPage0(s);
});

// ================================================================= GROUP notes (one session)
T('notes', '5.9 Notes opens with an app-launch zoom from the icon onto the LIST view (v1.1 2); home scales up behind; status bar turns black', async (s, c) => {
  await ensureHome(s);
  await enter(s, 4, 2, c);
  const ir = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'notes')));
  const probe = () => { const n = document.getElementById('fn-notes'); return { r: __qa.r(n), op: n ? __qa.op(n) : 0, cp: n ? getComputedStyle(n).clipPath : 'none',
    anims: document.getAnimations().filter(a => a.playState === 'running').length, vw: innerWidth, vh: innerHeight }; };
  await H.tap(s.cdp, ir.cx, ir.cy, 40);
  const t0 = Date.now();
  const m1 = await s.page.evaluate(probe);
  await H.sleep(Math.max(0, 150 - (Date.now() - t0)));
  const m2 = await s.page.evaluate(probe);
  const full = m => m.r && Math.abs(m.r.x) < 2 && Math.abs(m.r.y) < 2 && Math.abs(m.r.w - m.vw) < 2 && Math.abs(m.r.h - m.vh) < 2;
  const prog = m => !full(m) || m.op < 0.98 || (m.cp && m.cp !== 'none') || m.anims > 0;
  c(prog(m2), `150ms after the tap Notes is already full-screen and opaque with nothing animating (no app-launch zoom): ${J(m2.r)}`);
  if (m1.r && !full(m1) && m1.r.w > 4 && m1.op > 0.05) {
    const dI = Math.hypot(m1.r.cx - ir.cx, m1.r.cy - ir.cy), dS = Math.hypot(m1.r.cx - m1.vw / 2, m1.r.cy - m1.vh / 2);
    c(dI < dS, `the zoom does not start from the Notes icon (early rect centre ${f1(m1.r.cx)},${f1(m1.r.cy)}; icon centre ${f1(ir.cx)},${f1(ir.cy)})`);
  }
  await waitNotes(s, 'list');
  const dt = Date.now() - t0;
  c(dt <= 1500, `Notes took ${dt}ms to open (expected an animation of about 450-550ms)`);
  const a = await s.page.evaluate(() => ({ iw: __qa.r(__qa.keyIcon(2, 'notes')).w, r: __qa.r('#fn-notes'), vw: innerWidth, vh: innerHeight }));
  c(a.r && Math.abs(a.r.x) < 1.5 && Math.abs(a.r.y) < 1.5 && Math.abs(a.r.w - a.vw) < 1.5 && Math.abs(a.r.h - a.vh) < 1.5, `open Notes does not exactly cover the screen (${J(a.r)})`);
  c(a.iw >= 61 && a.iw <= 70, `home icons behind open Notes are ${f1(a.iw)}px wide: the home screen should stay scaled up slightly (~1.06)`);
  const sb = await poll(s.page, () => __qa.rgb(getComputedStyle(document.getElementById('fn-sb-time')).color), v => lum(v) >= 0 && lum(v) < 100, 1000);
  c(sb.ok, `status bar time colour over the light Notes list is ${J(sb.v)}, expected black`);
});
T('notes', 'v1.1 2.1/2.2 list view: sections in order with date-derived headers, 5 rows (shopping, main, hours, pubcrawl, animals), titles, date labels, previews, "5 notatek"', async (s, c) => {
  await ensureList(s);
  const V = await s.page.evaluate(() => __qa.nlist());
  if (!c(V, '#fn-nlist missing')) return;
  const set = await settingsOf(s), z = await st(s), P = await presetsOf(s);
  const E = await s.page.evaluate(nt => __qa.exp(nt), set.noteTime);
  const last = E[E.length - 1];
  const got = J(V.secs.map(x => [x.h, x.rows]));
  c(E.some(e => e.secs === got), `sections [header, rows] ${got}, expected ${last.secs}`);
  V.secs.forEach((x, i) => {
    c(x.hvis, `section ${i + 1} ("${x.h}"): .fn-nsec-h missing or not visible`);
    if (!c(x.card && x.cvis, `section ${i + 1}: .fn-ncard missing or not visible`)) return;
    c(x.inCard, `section ${i + 1}: its rows are not inside its .fn-ncard`);
    c(x.rad === '10px', `section ${i + 1}: .fn-ncard border-radius ${x.rad}, expected 10px`);
    c(x.cbg && x.cbg.a > 0.9 && lum(x.cbg) > 750, `section ${i + 1}: card background ${J(x.cbg)}, expected white`);
    c(x.hAbove, `section ${i + 1}: the header is not above its card`);
  });
  c(V.nrows === 5, `${V.nrows} .fn-nrow elements, expected 5`);
  c(same(V.rows.map(r => r.id), NOTE_IDS), `row data-note order ${J(V.rows.map(r => r.id))}, expected ${J(NOTE_IDS)}`);
  for (const r of V.rows) {
    if (!NOTE_IDS.includes(r.id)) continue;
    const exTitle = r.id === 'main' ? set.title : NOTE_TITLES[r.id];
    c(r.vis, `row ${r.id} is not visible`);
    c(r.title === exTitle, `row ${r.id}: title "${r.title}", expected "${exTitle}"`);
    c(E.some(e => e.labels[r.id] === r.date), `row ${r.id}: date label (.fn-nrow-date) "${r.date}", expected "${last.labels[r.id]}"`);
    if (r.id === 'main') continue;
    const p = stripEll(nz(r.prev));
    c(NOTE_FULL[r.id].some(f => p.length >= Math.min(f.length, 10) && nz(f).startsWith(p)),
      `row ${r.id}: preview (.fn-nrow-prev) "${r.prev}" is not the note content joined with ", " ("${NOTE_FULL[r.id][0].slice(0, 70)}...")`);
  }
  const mainRow = V.rows.find(r => r.id === 'main');
  if (c(mainRow, 'no main row')) {
    const exp = refBuild(set.items || [], set.force, z.number, P[0] ? P[0].items : []).slice(0, 12).map((x, i) => `${i + 1}. ${x}`).join(', ');
    c(nz(mainRow.prev) === nz(exp), `main preview "${mainRow.prev}", expected "${exp}" (first 12 items of the force list for number ${z.number})`);
  }
  c(V.count && V.count.vis && V.count.t === '5 notatek', `#fn-nlist-count ${V.count ? `"${V.count.t}" (visible ${V.count.vis})` : 'missing'}, expected "5 notatek"`);
});
T('notes', 'v1.1 2.1 list view UI: #F2F2F7 background, Foldery (#fn-nlist-back, chevron, #E4AF0A) top left, ellipsis icon top right, title "Notatki" 34px/700, "Szukaj" field, rows 17px/600 black, grey one-line ellipsised date + preview, centred "5 notatek" + compose', async (s, c) => {
  await ensureList(s);
  const V = await s.page.evaluate(() => __qa.nlist());
  if (!c(V, '#fn-nlist missing')) return;
  c(V.bg && near(V.bg, { r: 242, g: 242, b: 247 }, 3), `list background ${J(V.bg)}, expected #F2F2F7`);
  if (c(V.back, '#fn-nlist-back missing')) {
    c(V.back.inList, '#fn-nlist-back is not inside #fn-nlist');
    c(V.back.t === 'Foldery' && V.back.svg, `#fn-nlist-back must be a chevron SVG + "Foldery" (text "${V.back.t}", svg ${V.back.svg})`);
    c(near(V.back.col, GOLD, 3) && V.back.fs === '17px', `#fn-nlist-back colour ${J(V.back.col)} / ${V.back.fs}, expected #E4AF0A / 17px`);
    c(V.back.r.cx < V.vw / 2 && V.back.r.cy < 110, `#fn-nlist-back is not at the top left (${J(V.back.r)})`);
  }
  const tr = V.svgs.filter(o => !o.inBack && o.r.cy < 110 && o.r.cx > V.vw / 2);
  c(tr.some(o => o.gold), `no #E4AF0A ellipsis-in-circle icon at the top right of the list (found ${tr.length} SVGs there)`);
  c(V.big && V.big.fs === '34px' && V.big.fw === '700', `large title "Notatki" ${V.big ? V.big.fs + '/' + V.big.fw : 'missing'}, expected 34px/700`);
  c(V.search, 'search field "Szukaj" missing');
  for (const r of V.rows) {
    c(r.tfs === '17px' && r.tfw === '600' && lum(r.tcol) >= 0 && lum(r.tcol) < 60, `row ${r.id}: title ${r.tfs}/${r.tfw} colour ${J(r.tcol)}, expected 17px/600 black`);
    c(greyish(r.dcol) && greyish(r.pcol), `row ${r.id}: date/preview colours ${J(r.dcol)} / ${J(r.pcol)}, expected grey`);
    c(r.ell, `row ${r.id}: the preview is not a single line with CSS ellipsis (white-space nowrap + overflow hidden + text-overflow ellipsis)`);
    c(r.ph !== null && r.ph <= r.pfs * 1.6 + 1, `row ${r.id}: preview is ${f1(r.ph)}px high (wraps?)`);
    c(r.line2, `row ${r.id}: date label + preview are not side by side on one line under the title`);
  }
  if (c(V.count, '#fn-nlist-count missing')) {
    c(Math.abs(V.count.r.cx - V.vw / 2) <= 3 && V.count.r.cy > V.vh - 100, `#fn-nlist-count not centred in the bottom toolbar (${J(V.count.r)})`);
  }
  c(V.svgs.some(o => o.gold && o.r.cx > V.vw - 70 && o.r.cy > V.vh - 110), 'no #E4AF0A compose icon at the far right of the bottom toolbar');
  const sb = await poll(s.page, () => __qa.rgb(getComputedStyle(document.getElementById('fn-sb-time')).color), v => lum(v) >= 0 && lum(v) < 100, 1000);
  c(sb.ok, `status bar time colour over the list ${J(sb.v)}, expected black`);
});
T('notes', 'v1.1 2.1 main preview = first 12 items of the real force list for the entered number (3 -> the force is 3rd) and matches rows 1-12 of the main note', async (s, c) => {
  const z0 = await st(s);
  if (z0 && z0.screen === 'notes' && !z0.secretOpen) await closeNotes(s);
  await ensureHome(s);
  await enter(s, 10, 3, c);
  await openApp(s);
  const prev = await checkMainPreview(s, c, 3);
  const set = await settingsOf(s);
  if (prev !== null) c(nz(prev).split(', ')[2] === '3. ' + nz(set.force), `main preview "${prev}" does not have "3. ${set.force}" as its 3rd item (the force at number 3)`);
  await openNote(s, 'main');
  const L = await readNotes(s);
  checkList(c, L, 3, set.force, set.title);
  if (prev !== null) c(nz(prev) === nz(L.txts.slice(0, 12).map((t, i) => `${i + 1}. ${t}`).join(', ')), `main preview "${prev}" != rows 1-12 of the note (${J(L.txts.slice(0, 12))})`);
  await backToList(s);
  const again = await s.page.evaluate(() => __qa.prevText(document.querySelector('#fn-nlist .fn-nrow[data-note="main"] .fn-nrow-prev')));
  c(again === prev, `main preview changed after visiting the note ("${prev}" -> "${again}")`);
});
for (const id of NOTE_IDS) {
  T('notes', `v1.1 2.3 note "${id}": push from the list, title, full date "D miesiąca RRRR o HH:MM", body; Notatki (#fn-note-back) pops back to the list keeping the number`, async (s, c) => {
    await ensureList(s);
    const z0 = await st(s);
    const row = ((await s.page.evaluate(() => __qa.nlist())) || { rows: [] }).rows.find(r => r.id === id) || null;
    const tr = () => s.page.evaluate(() => { const v = __qa.view('note'); return { anims: v.anims, dx: v.vdx }; });
    await tapSel(s, `#fn-nlist .fn-nrow[data-note="${id}"]`, 50);
    const t0 = Date.now();
    await H.sleep(90);
    const m = await tr();
    c(m.anims > 0 || (typeof m.dx === 'number' && m.dx > 2), `about 100ms after tapping the row nothing animates and #fn-note is already in place (expected a ~400ms push from the right; x-offset ${f1(m.dx)})`);
    await waitNotes(s, 'note', id);
    c(Date.now() - t0 <= 1500, `the note took ${Date.now() - t0}ms to open`);
    const B = await s.page.evaluate(() => __qa.noteBody());
    if (!c(B, '#fn-note missing')) return;
    const set = await settingsOf(s);
    const E = await s.page.evaluate(nt => __qa.exp(nt), set.noteTime);
    const exTitle = id === 'main' ? set.title : NOTE_TITLES[id];
    c(B.tvis && B.title === exTitle, `#fn-notes-title "${B.title}" (visible ${B.tvis}), expected "${exTitle}"`);
    c(B.dvis && E.some(e => e.full[id] === B.date), `#fn-notes-date "${B.date}" (visible ${B.dvis}), expected "${E[E.length - 1].full[id]}"`);
    let content = [];
    if (id === 'main') {
      const L = await readNotes(s);
      checkList(c, L, z0.number, set.force, set.title);
      content = L.txts.map((t, i) => `${i + 1}. ${t}`);
      c(!B.lines.length && !B.checks.length, `the main note also shows ${B.lines.length} .fn-line / ${B.checks.length} .fn-check-item elements`);
    } else if (id === 'shopping') {
      const texts = B.checks.map(x => x.t);
      c(same(texts, [...SHOP_CHECKED, ...SHOP_OPEN]) || same(texts, [...SHOP_OPEN, ...SHOP_CHECKED]), `checklist ul.fn-check li.fn-check-item texts ${J(texts)}, expected ${J([...SHOP_CHECKED, ...SHOP_OPEN])}`);
      const wrong = B.checks.filter(x => x.on !== SHOP_CHECKED.includes(x.t)).map(x => x.t);
      c(!wrong.length, `wrong .is-checked state for ${J(wrong)} (checked must be exactly ${J(SHOP_CHECKED)})`);
      const g1 = B.checks.filter(x => x.on && !x.gold).map(x => x.t), g2 = B.checks.filter(x => !x.on && x.gold).map(x => x.t);
      c(!g1.length, `checked items without a filled #E4AF0A circle: ${J(g1)}`);
      c(!g2.length, `unchecked items with a filled #E4AF0A circle: ${J(g2)}`);
      c(!B.rows.length && !B.lines.length, `the shopping note also shows ${B.rows.length} li.fn-row / ${B.lines.length} .fn-line elements`);
      content = texts;
    } else if (id === 'pubcrawl') {
      c(same(B.rows.map(r => r.txt), PUBCRAWL), `numbered list .fn-txt ${J(B.rows.map(r => r.txt))}, expected ${J(PUBCRAWL)}`);
      c(same(B.rows.map(r => r.num), PUBCRAWL.map((_, i) => `${i + 1}.`)), `numbered list .fn-num ${J(B.rows.map(r => r.num))}, expected 1. .. 5.`);
      c(!B.lines.length && !B.checks.length, `the pubcrawl note also shows ${B.lines.length} .fn-line / ${B.checks.length} .fn-check-item elements`);
      content = B.rows.map(r => `${r.num} ${r.txt}`);
    } else {
      const exp = id === 'hours' ? HOURS : ANIMALS;
      c(same(B.lines, exp), `.fn-line texts ${J(B.lines)}, expected ${J(exp)}`);
      c(!B.rows.length && !B.checks.length, `the ${id} note also shows ${B.rows.length} li.fn-row / ${B.checks.length} .fn-check-item elements`);
      content = B.lines;
    }
    if (c(row, `no list row for "${id}" to compare the preview with`)) {
      const fullText = nz(content.join(', '));
      if (id === 'main') c(nz(row.prev) === nz(content.slice(0, 12).join(', ')), `main preview "${row.prev}" != the first 12 rows "${content.slice(0, 3).join(', ')}"`);
      else { const p = stripEll(nz(row.prev)); c(p.length >= Math.min(fullText.length, 10) && fullText.startsWith(p), `list preview "${row.prev}" is not generated from the note content ("${fullText.slice(0, 70)}...")`); }
    }
    await tapSel(s, '#fn-note-back', 50);
    await H.sleep(90);
    const m2 = await tr();
    c(m2.anims > 0 || (typeof m2.dx === 'number' && m2.dx > 2), `about 100ms after Notatki nothing animates (expected a ~400ms pop back to the list; x-offset ${f1(m2.dx)})`);
    await waitNotes(s, 'list');
    const z1 = await st(s);
    c(z1.number === z0.number && z1.d1 === z0.d1 && z1.d2 === z0.d2 && z1.page === z0.page, `Notatki (#fn-note-back) changed the captured state: ${fmtSt(z0)} -> ${fmtSt(z1)}`);
  });
}
T('notes', 'v1.1 2.3 shopping checklist: a tap toggles .is-checked (on and off); kept after back + reopen; a reload restores the defaults', async (s, c) => {
  await ensureNote(s, 'shopping');
  const items = () => s.page.evaluate(() => (__qa.noteBody() || { checks: [] }).checks);
  const tapItem = async t => {
    const h = await s.page.evaluate(t => { const li = [...document.querySelectorAll('#fn-note ul.fn-check li.fn-check-item')].find(x => __qa.vis(x) && __qa.nz(x.textContent) === t); return li ? __qa.hit(li) : null; }, t);
    if (!h) throw new Error(`checklist item "${t}" not found`);
    if (!h.ok || !h.inView) throw new Error(`checklist item "${t}" is covered by <${h.top}> or off-screen`);
    await H.tap(s.cdp, h.x, h.y, 60);
  };
  const want = async (t, on, what) => {
    const r = await poll(s.page, t => { const x = ((__qa.noteBody() || { checks: [] }).checks).find(i => i.t === t); return x ? x.on : null; }, v => v === on, 1200, t);
    c(r.ok, `${what}: "${t}" .is-checked=${r.v}, expected ${on}`);
  };
  await tapItem('kurczak'); await want('kurczak', true, 'tap on an unchecked item');
  await tapItem('mleko'); await want('mleko', false, 'tap on a checked item');
  const after = await items();
  const others = after.filter(x => x.t !== 'kurczak' && x.t !== 'mleko' && x.on !== SHOP_CHECKED.includes(x.t)).map(x => x.t);
  c(!others.length, `other items changed state too: ${J(others)}`);
  const z = await st(s);
  c(z.screen === 'notes' && z.nview === 'note' && z.note === 'shopping' && !z.secretOpen, `tapping checklist items left the note: ${fmtSt(z)}`);
  await backToList(s); await openNote(s, 'shopping');
  const kept = await items(); const k = t => (kept.find(x => x.t === t) || {}).on;
  c(k('kurczak') === true && k('mleko') === false, `after back + reopen: kurczak ${k('kurczak')}, mleko ${k('mleko')} (expected the toggled states to be kept until reload)`);
  await reload(s); await enter(s, 4, 2); await openNotes(s, 'shopping');
  const fresh = await items(); const bad = fresh.filter(x => x.on !== SHOP_CHECKED.includes(x.t)).map(x => x.t);
  c(fresh.length === 8 && !bad.length, `after a reload the checklist is not back to its defaults (${fresh.length} items, wrong: ${J(bad)})`);
});
T('notes', 'v1.1 2.3 holding #fn-notes-done 1300ms in a non-main note (hours) opens the secret menu; closing returns to that note', async (s, c) => {
  await ensureNote(s, 'hours');
  await openSecretDone(s);
  await closeSecret(s);
  const z = await st(s);
  c(z.screen === 'notes' && z.ds === 'notes' && z.nview === 'note' && z.note === 'hours', `after closing the menu: ${fmtSt(z)}, expected the hours note`);
  c(await s.page.evaluate(() => __qa.front('#fn-note')), '#fn-note is not in front after closing the menu');
});
T('notes', '5.9 main note UI (light): Notatki back (#fn-note-back, chevron) / share / more / Gotowe in #E4AF0A, grey centred date, title 28/700, list styling, toolbar, blurred bars when scrolled', async (s, c) => {
  await ensureNote(s, 'main');
  const v = await s.page.evaluate(() => {
    const q = id => document.getElementById(id); const cs = el => getComputedStyle(el);
    const back = q('fn-note-back'), done = q('fn-notes-done'), date = q('fn-notes-date'), title = q('fn-notes-title'), list = q('fn-notes-list'), note = q('fn-note');
    let bar = back; while (bar && done && !bar.contains(done)) bar = bar.parentElement;
    const rows = list ? [...list.querySelectorAll('li.fn-row')] : [];
    const nums = rows.map(li => li.querySelector('.fn-num')).filter(Boolean);
    const txt = rows[0] && rows[0].querySelector('.fn-txt');
    const sb = list && __qa.scrollBox(list);
    let sep = false;
    for (const li of rows.slice(0, 3)) for (const el of [li, li.querySelector('.fn-txt')]) {
      if (!el) continue;
      for (const p of [null, '::before', '::after']) {
        const c = getComputedStyle(el, p);
        for (const [col, w, sty] of [[c.borderBottomColor, c.borderBottomWidth, c.borderBottomStyle], [c.borderTopColor, c.borderTopWidth, c.borderTopStyle]]) {
          const m = __qa.rgb(col); if (m && sty !== 'none' && parseFloat(w) > 0 && Math.abs(m.r - 242) <= 3 && Math.abs(m.g - 242) <= 3 && Math.abs(m.b - 247) <= 3) sep = true;
        }
        const bg = __qa.rgb(c.backgroundColor);
        if (p && c.content !== 'none' && bg && bg.a > 0.5 && Math.abs(bg.r - 242) <= 3 && Math.abs(bg.g - 242) <= 3 && Math.abs(bg.b - 247) <= 3) sep = true;
      }
    }
    let bgc = null; for (let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e; e = e.parentElement) { const m = __qa.rgb(getComputedStyle(e).backgroundColor); if (m && m.a > 0.5) { bgc = m; break; } }
    const svgsIn = root => root ? [...root.querySelectorAll('svg')].filter(x => __qa.vis(x)).map(x => ({ r: __qa.r(x), gold: __qa.goldIn(x) })) : [];
    return {
      back: back && { t: __qa.nz(back.textContent), svg: !!back.querySelector('svg'), col: __qa.rgb(cs(back).color), fs: cs(back).fontSize, r: __qa.r(back) },
      done: done && { t: done.textContent.trim(), col: __qa.rgb(cs(done).color), fs: cs(done).fontSize, fw: cs(done).fontWeight, r: __qa.r(done) },
      barSvgs: svgsIn(bar), date: date && { t: date.textContent.trim(), col: __qa.rgb(cs(date).color), fs: parseFloat(cs(date).fontSize), r: __qa.r(date) },
      title: title && { fs: cs(title).fontSize, fw: cs(title).fontWeight, col: __qa.rgb(cs(title).color) },
      nums: nums.length ? { fvn: cs(nums[0]).fontVariantNumeric, ta: cs(nums[0]).textAlign, col: __qa.rgb(cs(nums[0]).color), ws: nums.map(n => n.getBoundingClientRect().width) } : null,
      txt: txt && { fs: cs(txt).fontSize, col: __qa.rgb(cs(txt).color) },
      sb: sb ? { osb: cs(sb).overscrollBehaviorY, ta: cs(sb).touchAction } : null,
      bottom: svgsIn(note).filter(o => o.r.cy > innerHeight - 110), sep, bgc, vw: innerWidth, vh: innerHeight };
  });
  const G = GOLD;
  if (c(v.back, '#fn-note-back missing')) {
    c(v.back.t === 'Notatki' && v.back.svg, `#fn-note-back must be a chevron SVG + "Notatki" (text "${v.back.t}", svg ${v.back.svg})`);
    c(near(v.back.col, G, 3) && v.back.fs === '17px', `#fn-note-back colour ${J(v.back.col)} / ${v.back.fs}, expected #E4AF0A / 17px`);
    c(v.back.r.cx < v.vw / 2, '#fn-note-back is not on the left');
  }
  if (c(v.done, '#fn-notes-done missing')) {
    c(v.done.t === 'Gotowe', `#fn-notes-done text "${v.done.t}"`);
    c(near(v.done.col, G, 3) && v.done.fs === '17px' && (v.done.fw === '600' || v.done.fw === '700'), `#fn-notes-done ${J(v.done.col)} ${v.done.fs}/${v.done.fw}, expected #E4AF0A 17px bold`);
    c(v.done.r.r > v.vw - 40, '#fn-notes-done is not at the right edge');
    const mid = v.barSvgs.filter(o => o.r.cx > v.vw / 2 && o.r.cx < v.done.r.x);
    c(mid.length >= 2 && mid.every(o => o.gold), `expected share + ellipsis SVGs in #E4AF0A left of "Gotowe" (found ${mid.length}, gold ${mid.map(o => o.gold).join(',')})`);
  }
  if (c(v.date, '#fn-notes-date missing')) {
    c(near(v.date.col, { r: 142, g: 142, b: 147 }, 3), `date colour ${J(v.date.col)}, expected #8E8E93`);
    c(v.date.fs >= 12 && v.date.fs <= 14, `date font-size ${v.date.fs}px, expected about 13px`);
    c(Math.abs(v.date.r.cx - v.vw / 2) <= 3, `date not centred (cx ${f1(v.date.r.cx)})`);
  }
  if (c(v.title, '#fn-notes-title missing')) c(v.title.fs === '28px' && v.title.fw === '700' && lum(v.title.col) < 60, `title ${v.title.fs}/${v.title.fw} colour ${J(v.title.col)}, expected 28px/700 black`);
  if (c(v.nums, 'no .fn-num elements')) {
    c(/tabular-nums/.test(v.nums.fvn), `.fn-num font-variant-numeric "${v.nums.fvn}", expected tabular-nums`);
    c(v.nums.ta === 'right' || v.nums.ta === 'end', `.fn-num text-align ${v.nums.ta}, expected right`);
    c(Math.max(...v.nums.ws) - Math.min(...v.nums.ws) <= 0.5, `.fn-num widths vary ${f1(Math.min(...v.nums.ws))}..${f1(Math.max(...v.nums.ws))} (expected a fixed width)`);
    c(greyish(v.nums.col), `.fn-num colour ${J(v.nums.col)}, expected grey`);
  }
  if (c(v.txt, 'no .fn-txt')) c(v.txt.fs === '17px' && lum(v.txt.col) < 60, `.fn-txt ${v.txt.fs} colour ${J(v.txt.col)}, expected 17px black`);
  c(v.sep, 'no #f2f2f7 row separators found');
  if (c(v.sb, 'the main note list is not inside a vertically scrollable container')) {
    c(v.sb.osb === 'contain', `list scroller overscroll-behavior ${v.sb.osb}, expected contain`);
    c(/pan-y/.test(v.sb.ta), `list scroller touch-action ${v.sb.ta}, expected pan-y`);
  }
  c(v.bgc && lum(v.bgc) > 750, `note background ${J(v.bgc)}, expected white`);
  c(v.bottom.length >= 4 && v.bottom.filter(o => o.gold).length >= 4, `note bottom toolbar: ${v.bottom.length} SVG icons (${v.bottom.filter(o => o.gold).length} in #E4AF0A), expected checklist, camera, markup, compose`);
  if (v.bottom.length) c(Math.max(...v.bottom.map(o => o.r.cx)) > v.vw - 70, 'compose icon is not at the far right of the note toolbar');
  // translucent blurred bars of the note once content scrolls under the nav bar
  await s.page.evaluate(() => { const b = __qa.scrollBox('#fn-notes-list'); if (b) b.scrollTop = 400; });
  const bars = await poll(s.page, () => {
    const n = document.getElementById('fn-note'); const out = [];
    if (n) for (const e of [n, ...n.querySelectorAll('*')]) for (const p of [null, '::before', '::after']) {
      const cs = getComputedStyle(e, p); if (p && (!cs.content || cs.content === 'none' || cs.content === 'normal')) continue;
      if (!/blur/.test((cs.backdropFilter || '') + ' ' + (cs.webkitBackdropFilter || ''))) continue;
      const r = e.getBoundingClientRect(); const bg = __qa.rgb(cs.backgroundColor);
      out.push({ top: r.top, bottom: r.bottom, h: r.height, a: bg ? bg.a : 0, op: __qa.op(e) * parseFloat(cs.opacity) / Math.max(0.001, parseFloat(getComputedStyle(e).opacity)) });
    }
    return { out, vh: innerHeight };
  }, v => v.out.some(o => o.top < 60 && o.h < 170 && o.a > 0.05 && o.a < 0.99 && o.op > 0.5) && v.out.some(o => o.bottom > v.vh - 5 && o.h < 170), 800);
  c(bars.ok, `expected a translucent blurred nav bar (top) after scrolling and a blurred bottom toolbar inside #fn-note; blurred elements: ${J(bars.v && bars.v.out)}`);
  await s.page.evaluate(() => { const b = __qa.scrollBox('#fn-notes-list'); if (b) b.scrollTop = 0; });
});
T('notes', 'v1.1 2.2 main note #fn-notes-date = yesterday at settings.noteTime ("D miesiąca RRRR o HH:MM", default 20:14); #fn-set-time changes it; the row label stays "Wczoraj"', async (s, c) => {
  await ensureNote(s, 'main');
  let set = await settingsOf(s);
  c(set.noteTime === '20:14', `settings.noteTime ${J(set.noteTime)}, expected "20:14" by default`);
  const chk = async (t, what) => {
    const v = await s.page.evaluate(t => ({ d: (__qa.noteBody() || {}).date, E: __qa.exp(t).map(e => e.full.main) }), t);
    c(v.E.includes(v.d), `${what}: #fn-notes-date "${v.d}", expected "${v.E[v.E.length - 1]}"`);
  };
  await chk('20:14', 'default noteTime');
  for (const t of ['07:05', '23:59']) {
    await openSecretDone(s);
    const iv = await s.page.evaluate(() => { const e = document.getElementById('fn-set-time'); return e ? { v: e.value, type: e.type } : null; });
    if (!c(iv, '#fn-set-time missing in the secret menu')) { await closeSecret(s); break; }
    await setValue(s, '#fn-set-time', t);
    await closeSecret(s);
    const z = await st(s);
    c(z.screen === 'notes' && z.nview === 'note' && z.note === 'main', `closing the menu opened from the main note did not return to it (${fmtSt(z)})`);
    set = await settingsOf(s);
    c(set.noteTime === t, `settings.noteTime ${J(set.noteTime)} after setting #fn-set-time to "${t}"`);
    await chk(t, `noteTime ${t}`);
  }
  await backToList(s);
  const lab = await s.page.evaluate(() => { const r = ((__qa.nlist() || { rows: [] }).rows).find(x => x.id === 'main'); return r ? r.date : null; });
  c(lab === 'Wczoraj', `main row date label "${lab}" after changing noteTime, expected "Wczoraj"`);
});
T('notes', '5.9 dark theme via #fn-set-theme "Ciemny": black note background, white text, white status bar', async (s, c) => {
  await ensureNote(s, 'main');
  await openSecretDone(s);
  await setSelectText(s, '#fn-set-theme', 'Ciemny');
  await closeSecret(s);
  const r = await poll(s.page, () => {
    let bgc = null; for (let e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); e; e = e.parentElement) { const m = __qa.rgb(getComputedStyle(e).backgroundColor); if (m && m.a > 0.5) { bgc = m; break; } }
    const t = document.querySelector('#fn-notes-list .fn-txt'), ti = document.getElementById('fn-notes-title');
    let theme = null; try { theme = window.FN.settings().theme; } catch (e) { /* ignore */ }
    return { bgc, txt: t && __qa.rgb(getComputedStyle(t).color), title: ti && __qa.rgb(getComputedStyle(ti).color), sb: __qa.rgb(getComputedStyle(document.getElementById('fn-sb-time')).color), theme };
  }, v => lum(v.bgc) >= 0 && lum(v.bgc) < 60 && lum(v.txt) > 690 && lum(v.title) > 690 && lum(v.sb) > 690, 1500);
  const v = r.v || {};
  c(v.theme === 'dark', `settings.theme ${J(v.theme)}, expected "dark"`);
  c(lum(v.bgc) >= 0 && lum(v.bgc) < 60, `dark note background ${J(v.bgc)}, expected black`);
  c(lum(v.txt) > 690 && lum(v.title) > 690, `dark note text ${J(v.txt)} / title ${J(v.title)}, expected white`);
  c(lum(v.sb) > 690, `status bar over the dark note ${J(v.sb)}, expected white`);
});
T('notes', 'v1.1 2.1 Foldery (#fn-nlist-back) on the list closes smoothly: pager on page index 0 instantly behind Notes, home scales back to 1, state reset, status bar white', async (s, c) => {
  await ensureList(s);
  const b = await rectOf(s, '#fn-nlist-back');
  if (!c(b, '#fn-nlist-back missing')) return;
  await H.tap(s.cdp, b.cx, b.cy, 50);
  const t0 = Date.now();
  await H.sleep(140);
  const m = await s.page.evaluate(() => { const n = document.getElementById('fn-notes'); const h = __qa.r('#fn-home'); const p0 = __qa.r('.fn-page[data-page="0"]');
    return { vis: n ? __qa.vis(n) : false, onP0: !!(h && p0 && p0.x <= h.cx && p0.r >= h.cx) }; });
  c(m.vis, '140ms after tapping Foldery Notes is already gone (expected a smooth shrink + fade)');
  c(m.onP0, '140ms after tapping Foldery the pager is not on page index 0 (must switch instantly while Notes still covers it)');
  await waitHome(s);
  c(Date.now() - t0 <= 1500, `closing took ${Date.now() - t0}ms`);
  const z = await st(s);
  c(z.page === 0 && z.d1 === null && z.d2 === null && z.number === null && z.note === null, `after Foldery: ${fmtSt(z)}, expected page 0, d1/d2/number null, no open note`);
  const a = await s.page.evaluate(() => ({ iw: __qa.r(__qa.icon(0, 1)).w }));
  c(Math.abs(a.iw - 60) <= 0.6, `home icons are ${f1(a.iw)}px after closing (home must scale back to 1)`);
  const sb = await poll(s.page, () => __qa.rgb(getComputedStyle(document.getElementById('fn-sb-time')).color), v => lum(v) > 740, 1000);
  c(sb.ok, `status bar time colour on home after Notes ${J(sb.v)}, expected white`);
});
T('notes', 'edge: open/close Notes twice - the main note scroll resets to top, the list is re-rendered for the new number (42 then 7)', async (s, c) => {
  await ensureHome(s);
  await enter(s, 4, 2, c); await openNotes(s);
  let L = await readNotes(s); checkList(c, L, 42, (L.set || {}).force || '', (L.set || {}).title);
  const sc = await s.page.evaluate(() => { const b = __qa.scrollBox('#fn-notes-list'); if (!b) return -1; b.scrollTop = 2000; return b.scrollTop; });
  c(sc > 100, `could not scroll the main note list (scrollTop ${sc})`);
  await H.sleep(120);
  await closeNotes(s);
  await enter(s, 10, 7, c); await openNotes(s);
  const top = await s.page.evaluate(() => { const b = __qa.scrollBox('#fn-notes-list'); return b ? b.scrollTop : -1; });
  c(top >= 0 && top <= 1, `scroll position not reset to the top on re-open (scrollTop ${top})`);
  L = await readNotes(s); checkList(c, L, 7, (L.set || {}).force || '', (L.set || {}).title);
  await closeNotes(s);
});

// ================================================================= GROUP secret (one session)
T('secret', '7 hold Gotowe 1300ms opens the full-screen secret menu (not yet at 1000ms); #fn-secret-close returns to Notes', async (s, c) => {
  await ensureHome(s); await enter(s, 4, 2); await openNotes(s);
  const r = await rectOf(s, '#fn-notes-done');
  await H.touch(s.cdp, 'touchStart', r.cx, r.cy);
  await H.sleep(1000);
  const early = await st(s);
  await H.sleep(300);
  await H.touch(s.cdp, 'touchEnd', r.cx, r.cy);
  c(early && !early.secretOpen && early.dsSecret === null, `secret menu already open after holding Gotowe for 1000ms (${fmtSt(early)})`);
  await waitSecret(s, true);
  const v = await s.page.evaluate(() => ({ r: __qa.r('#fn-secret'), vw: innerWidth, vh: innerHeight }));
  c(v.r && v.r.x <= 1 && v.r.y <= 1 && v.r.w >= v.vw - 1 && v.r.h >= v.vh - 1, `#fn-secret is not full-screen (${J(v.r)})`);
  await closeSecret(s);
  const z = await st(s); c(z.screen === 'notes' && z.ds === 'notes' && z.nview === 'note' && z.note === 'main', `after closing the menu opened from the main note: ${fmtSt(z)}, expected screen notes on the main note`);
  c(await s.page.evaluate(() => __qa.front('#fn-notes')), 'Notes is not visible after closing the menu');
});
T('secret', '7 a 200ms tap on Gotowe does not open the secret menu', async (s, c) => {
  let z = await st(s); if (!z || z.screen !== 'notes') { await ensureHome(s); await enter(s, 4, 2); await openNotes(s); }
  const r = await rectOf(s, '#fn-notes-done');
  await H.tap(s.cdp, r.cx, r.cy, 200);
  await H.sleep(1500);
  z = await st(s); c(z && !z.secretOpen && z.dsSecret === null && z.screen === 'notes', `after a 200ms tap on Gotowe: ${fmtSt(z)}`);
});
T('secret', '5.11 a hold on Gotowe is cancelled by >10px finger movement', async (s, c) => {
  let z = await st(s); if (!z || z.screen !== 'notes') { await ensureHome(s); await enter(s, 4, 2); await openNotes(s); }
  const r = await rectOf(s, '#fn-notes-done');
  await H.touch(s.cdp, 'touchStart', r.cx, r.cy); await H.sleep(300);
  for (let i = 1; i <= 4; i++) { await H.touch(s.cdp, 'touchMove', r.cx - 5 * i, r.cy); await H.sleep(20); }
  await H.sleep(1300);
  await H.touch(s.cdp, 'touchEnd', r.cx - 20, r.cy); await H.sleep(250);
  z = await st(s); c(z && !z.secretOpen && z.dsSecret === null, `a hold that moved 20px still opened the menu: ${fmtSt(z)}`);
  if (z && z.secretOpen) await closeSecret(s);
});
T('secret', '7 three quick taps on #fn-sb-hot open the menu from home; #fn-secret-close returns home', async (s, c) => {
  let z = await st(s); if (z && z.screen === 'notes' && !z.secretOpen) await closeNotes(s);
  await ensureHome(s);
  await tripleTapHot(s, 150);
  await waitSecret(s, true);
  await closeSecret(s);
  z = await st(s); c(z.screen === 'home' && z.ds === 'home', `after closing: ${fmtSt(z)}, expected home`);
  c(!(await s.page.evaluate(() => __qa.front('#fn-notes'))), 'Notes visible after closing the menu opened from home');
});
T('secret', '5.11 two quick taps, or three slow taps (600ms apart), on #fn-sb-hot do not open the menu', async (s, c) => {
  await ensureHome(s);
  const r = await rectOf(s, '#fn-sb-hot');
  await H.tap(s.cdp, r.cx, r.cy, 50); await H.sleep(150); await H.tap(s.cdp, r.cx, r.cy, 50);
  await H.sleep(900);
  let z = await st(s); c(!z.secretOpen && z.dsSecret === null, `two taps opened the menu: ${fmtSt(z)}`);
  if (z.secretOpen) await closeSecret(s);
  for (let i = 0; i < 3; i++) { await H.tap(s.cdp, r.cx, r.cy, 50); await H.sleep(600); }
  z = await st(s); c(!z.secretOpen && z.dsSecret === null, `three slow taps opened the menu: ${fmtSt(z)}`);
  if (z.secretOpen) await closeSecret(s);
});
T('secret', '7 hold #fn-dots 1600ms opens the menu (800ms does not); #fn-set-last shows 42; state kept after close', async (s, c) => {
  await ensureHome(s);
  const r = await rectOf(s, '#fn-dots');
  await H.longPress(s.cdp, r.cx, r.cy, 800); await H.sleep(900);
  let z = await st(s); c(!z.secretOpen, 'an 800ms hold on #fn-dots opened the menu');
  if (z.secretOpen) await closeSecret(s);
  await enter(s, 4, 2, c);
  await openSecretDots(s);
  const last = await s.page.evaluate(() => {
    const e = document.getElementById('fn-set-last'); if (!e) return null;
    const isField = e.tagName === 'INPUT' || e.tagName === 'TEXTAREA';
    return { t: isField ? e.value : e.textContent, ro: isField ? (e.readOnly || e.disabled) : !e.isContentEditable };
  });
  if (c(last, '#fn-set-last missing')) { c(/42/.test(last.t), `#fn-set-last "${last.t}" does not show the captured number 42`); c(last.ro, '#fn-set-last is editable (must be read-only)'); }
  await closeSecret(s);
  z = await st(s); c(z.screen === 'home' && z.page === 2 && z.number === 42, `after closing the menu opened from home: ${fmtSt(z)}, expected home, page index 2, number 42 kept`);
  await backToPage0(s);
});
T('secret', '5.11 + v1.1 menu contents: ids, types, order, Polish labels, 5 wallpaper swatches, #fn-set-time (no #fn-set-age), values = settings, inputs >= 16px and selectable', async (s, c) => {
  await ensureHome(s);
  await openSecret(s);
  const v = await s.page.evaluate(() => {
    const sec = document.getElementById('fn-secret'); const q = id => document.getElementById(id);
    const ids = ['fn-set-force', 'fn-set-title', 'fn-set-list', 'fn-set-count', 'fn-set-wall', 'fn-set-wall-reset', 'fn-set-training', 'fn-set-widgets', 'fn-set-sysui', 'fn-set-haptics', 'fn-set-theme', 'fn-set-time', 'fn-set-last', 'fn-set-fullscreen', 'fn-secret-close'];
    const info = {};
    ids.forEach(id => { const e = q(id); info[id] = e ? { tag: e.tagName, type: e.type || null, inSec: !!sec && sec.contains(e), fs: parseFloat(getComputedStyle(e).fontSize), accept: e.getAttribute('accept'),
      value: e.value, checked: e.checked, text: e.textContent.trim(), opts: e.options ? [...e.options].map(o => o.textContent.trim()) : null,
      sel: e.options && e.selectedIndex >= 0 ? e.options[e.selectedIndex].textContent.trim() : null } : null; });
    const presets = [...document.querySelectorAll('#fn-secret button[data-preset]')].map(b => b.getAttribute('data-preset'));
    const get = k => q(k) || document.querySelector(k);
    const seq = ['fn-set-force', 'fn-set-title', '#fn-secret button[data-preset]', 'fn-set-list', 'fn-set-wall', 'fn-set-training', 'fn-set-widgets', 'fn-set-sysui', 'fn-set-haptics', 'fn-set-theme', 'fn-set-time', 'fn-set-last', 'fn-set-fullscreen'];
    const bad = []; for (let i = 0; i + 1 < seq.length; i++) { const a = get(seq[i]), b = get(seq[i + 1]); if (!a || !b || !(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)) bad.push(seq[i] + ' before ' + seq[i + 1]); }
    // the swatches belong to the wallpaper section: after the list editor, before the training switch
    for (const [x, y] of [['fn-set-list', '#fn-secret button[data-wall]'], ['#fn-secret button[data-wall]', 'fn-set-training']]) { const a = get(x), b = get(y); if (!a || !b || !(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING)) bad.push(x + ' before ' + y); }
    const walls = [...document.querySelectorAll('#fn-secret button[data-wall]')].map(b => ({ w: b.getAttribute('data-wall'), on: b.classList.contains('is-active') }));
    const ev = (el, type) => { if (!el) return null; const e = new Event(type, { bubbles: true, cancelable: true }); el.dispatchEvent(e); return e.defaultPrevented; };
    let set = null; try { set = window.FN.settings(); } catch (e) { /* ignore */ }
    return { info, presets, bad, walls, age: !!q('fn-set-age'), text: sec ? __qa.nz(sec.textContent).toLowerCase() : '', selForce: ev(q('fn-set-force'), 'selectstart'), selList: ev(q('fn-set-list'), 'selectstart'), set };
  });
  const I = v.info;
  Object.keys(I).forEach(id => c(I[id] && I[id].inSec, `#${id} ${I[id] ? 'is not inside #fn-secret' : 'missing'}`));
  const is = (id, tag, type) => I[id] && I[id].tag === tag && (!type || I[id].type === type);
  c(is('fn-set-force', 'INPUT', 'text') && is('fn-set-title', 'INPUT', 'text'), '#fn-set-force/#fn-set-title must be text inputs');
  c(is('fn-set-list', 'TEXTAREA'), '#fn-set-list must be a textarea');
  c(is('fn-set-wall', 'INPUT', 'file') && I['fn-set-wall'].accept === 'image/*', '#fn-set-wall must be <input type="file" accept="image/*">');
  ['fn-set-training', 'fn-set-widgets', 'fn-set-haptics'].forEach(id => c(is(id, 'INPUT', 'checkbox'), `#${id} must be an <input type="checkbox"> switch`));
  c(is('fn-set-time', 'INPUT', 'time') || is('fn-set-time', 'INPUT', 'text'), `#fn-set-time must be an <input> (time or text), found ${I['fn-set-time'] ? I['fn-set-time'].tag + ' type=' + I['fn-set-time'].type : 'nothing'}`);
  c(!v.age, '#fn-set-age still exists (CONTRACT_v11 4: replaced by #fn-set-time)');
  c(same(v.walls.map(w => w.w), WALL_IDS), `wallpaper swatches button[data-wall] ${J(v.walls.map(w => w.w))}, expected ${J(WALL_IDS)}`);
  c(same(v.walls.filter(w => w.on).map(w => w.w), ['default']), `.is-active swatches ${J(v.walls.filter(w => w.on).map(w => w.w))}, expected only "default" on a fresh start`);
  WALLS.forEach(([w, label]) => c(v.text.includes(nz(label).toLowerCase()), `swatch label "${label}" (${w}) missing from the menu`));
  c(is('fn-set-sysui', 'SELECT') && same((I['fn-set-sysui'].opts || []).map(o => o.toLowerCase()), ['auto', 'pokaż', 'ukryj']), `#fn-set-sysui options ${J(I['fn-set-sysui'] && I['fn-set-sysui'].opts)}, expected Auto / Pokaż / Ukryj`);
  c(is('fn-set-theme', 'SELECT') && same((I['fn-set-theme'].opts || []).map(o => o.toLowerCase()), ['jasny', 'ciemny']), `#fn-set-theme options ${J(I['fn-set-theme'] && I['fn-set-theme'].opts)}, expected Jasny / Ciemny`);
  c(I['fn-secret-close'] && I['fn-secret-close'].text === 'Gotowe', `#fn-secret-close text "${I['fn-secret-close'] && I['fn-secret-close'].text}", expected "Gotowe"`);
  c(same(v.presets, ['miasta', 'filmy', 'karty', 'przedmioty', 'zwierzeta']), `preset buttons ${J(v.presets)}`);
  c(!v.bad.length, `order violated: ${v.bad.join('; ')}`);
  ['Słowo / informacja do wymuszenia (Force)', 'Tytuł notatki', 'Tryb treningowy (pokaż numerki na ikonach)'].forEach(l => c(v.text.includes(l.toLowerCase()), `label "${l}" missing`));
  const S = v.set || {};
  if (I['fn-set-force']) c(I['fn-set-force'].value === S.force, `#fn-set-force "${I['fn-set-force'].value}" != settings.force "${S.force}"`);
  if (I['fn-set-title']) c(I['fn-set-title'].value === S.title, `#fn-set-title "${I['fn-set-title'].value}" != settings.title "${S.title}"`);
  if (I['fn-set-list']) c(same(lines(I['fn-set-list'].value), (S.items || []).map(x => String(x).trim())), '#fn-set-list lines != settings.items');
  if (I['fn-set-count']) c(/\b100\b/.test(I['fn-set-count'].text) && /pozycji/.test(I['fn-set-count'].text), `#fn-set-count "${I['fn-set-count'].text}", expected "100 pozycji"`);
  c(I['fn-set-training'] && I['fn-set-training'].checked === false && I['fn-set-widgets'] && I['fn-set-widgets'].checked === true && I['fn-set-haptics'] && I['fn-set-haptics'].checked === true, 'switch states differ from the defaults (training off, widgets on, haptics on)');
  c(I['fn-set-sysui'] && I['fn-set-sysui'].sel === 'Auto' && I['fn-set-theme'] && I['fn-set-theme'].sel === 'Jasny', 'selects do not show the defaults Auto / Jasny');
  c(I['fn-set-time'] && I['fn-set-time'].value === '20:14', `#fn-set-time "${I['fn-set-time'] && I['fn-set-time'].value}", expected "20:14"`);
  ['fn-set-force', 'fn-set-title', 'fn-set-list', 'fn-set-time', 'fn-set-sysui', 'fn-set-theme'].forEach(id => { if (I[id]) c(I[id].fs >= 16, `#${id} font-size ${I[id].fs}px < 16px (the browser would zoom)`); });
  c(v.selForce === false && v.selList === false, 'selectstart is blocked inside the secret menu inputs (they must stay selectable)');
  await closeSecret(s);
});
T('secret', '5.11 #fn-set-count is live and turns into a warning style when the editor does not have exactly 100 lines', async (s, c) => {
  await ensureHome(s); await openSecret(s);
  const look = () => s.page.evaluate(() => { const e = document.getElementById('fn-set-count'); const cs = getComputedStyle(e); return { t: e.textContent.trim(), sig: [cs.color, cs.backgroundColor, cs.fontWeight, e.className, [...e.attributes].map(a => a.name + '=' + a.value).join(',')].join('|') }; });
  const orig = (await editor(s)).list;
  const a = await look();
  c(/\b100\b/.test(a.t) && /pozycji/.test(a.t), `count "${a.t}" for 100 lines, expected "100 pozycji"`);
  await setValue(s, '#fn-set-list', lines(orig).slice(0, 99).join('\n'));
  const r = await poll(s.page, () => document.getElementById('fn-set-count').textContent.trim(), t => /\b99\b/.test(t), 1000);
  c(r.ok, `count did not update live to 99 (shows "${r.v}")`);
  const b = await look();
  c(b.sig !== a.sig, `count style for 99 lines is identical to the 100-line style (expected a warning style): ${b.sig}`);
  await setValue(s, '#fn-set-list', orig);
  const r2 = await poll(s.page, () => document.getElementById('fn-set-count').textContent.trim(), t => /\b100\b/.test(t), 1000);
  c(r2.ok, `count did not return to 100 ("${r2.v}")`);
  await closeSecret(s);
});
T('secret', '12 + v1.1 no emoji and no operating-system names in the DOM with the Notes list, a note and the secret menu open', async (s, c) => {
  await ensureHome(s); await enter(s, 4, 2); await openNotes(s, null);
  await emojiCheck(s, c, 'Notes list open');
  await openNote(s, 'main');
  await emojiCheck(s, c, 'main note open');
  await openSecretDone(s);
  await emojiCheck(s, c, 'secret menu open');
  const h = await s.page.evaluate(() => __qa.osNames());
  c(!h.length, `operating-system name(s) in the UI with the menu open: ${h.slice(0, 4).join(' | ')}`);
  await closeSecret(s); await closeNotes(s);
});
T('secret', '5.11 #fn-set-fullscreen: tap enters fullscreen or explains the home-screen way (no operating-system names), without errors', async (s, c) => {
  await ensureHome(s); await openSecret(s);
  const before = await s.page.evaluate(() => ({ len: document.getElementById('fn-secret').innerText.length }));
  const d0 = s.dialogs.length;
  await tapSel(s, '#fn-set-fullscreen');
  await H.sleep(700);
  const v = await s.page.evaluate(() => ({ fs: !!document.fullscreenElement, len: document.getElementById('fn-secret').innerText.length, os: __qa.osNames() }));
  c(v.fs || v.len !== before.len || s.dialogs.length > d0, 'tapping #fn-set-fullscreen had no effect (no fullscreen, no explanation shown)');
  const osd = s.dialogs.slice(d0).filter(d => /\b(iOS|iPadOS|iPhone|iPad|Apple|Android|macOS|Windows)\b/i.test(d));
  c(!v.os.length && !osd.length, `operating-system name(s) in the fullscreen explanation: ${[...v.os, ...osd].slice(0, 3).join(' | ')}`);
  if (v.fs) await s.page.evaluate(() => document.exitFullscreen().catch(() => {}));
});

// ================================================================= GROUP settings (one session, chained: storage persists across reloads)
T('settings', '8 presets fill title/force only when empty or a preset title; force Zegarek + title Test + preset zwierzeta -> 100 lines; saved before close', async (s, c) => {
  await ensureHome(s);
  const P = await presetsOf(s); const by = id => P.find(p => p.id === id) || { items: [] };
  const ed = () => s.page.evaluate(() => { const v = id => (document.getElementById(id) || {}).value; return { force: v('fn-set-force'), title: v('fn-set-title'), list: v('fn-set-list') }; });
  const loaded = async id => { const r = await poll(s.page, () => (document.getElementById('fn-set-list') || {}).value, v => same(lines(v), by(id).items), 1500); c(r.ok, `preset "${id}" did not load its 100 items into #fn-set-list (${lines(r.v).length} lines)`); return ed(); };
  await tripleTapHot(s); await waitSecret(s, true);
  await setInput(s, '#fn-set-force', ''); await setInput(s, '#fn-set-title', '');
  await tapSel(s, '#fn-secret button[data-preset="filmy"]');
  let e = await loaded('filmy');
  c(e.title === by('filmy').title, `empty title not filled from preset filmy (got "${e.title}")`);
  c(e.force === by('filmy').force, `empty force not filled from preset filmy (got "${e.force}")`);
  await tapSel(s, '#fn-secret button[data-preset="karty"]');
  e = await loaded('karty');
  c(e.title === by('karty').title, `a title equal to a preset title was not replaced by the karty title (got "${e.title}")`);
  c(e.force === by('filmy').force, `a non-empty force was overwritten by the preset (got "${e.force}")`);
  await setInput(s, '#fn-set-force', 'Zegarek'); await setInput(s, '#fn-set-title', 'Test');
  await tapSel(s, '#fn-secret button[data-preset="zwierzeta"]');
  e = await loaded('zwierzeta');
  c(e.title === 'Test' && e.force === 'Zegarek', `custom title/force changed by the preset tap ("${e.title}" / "${e.force}")`);
  c(lines(e.list).length === 100, `editor has ${lines(e.list).length} lines, expected 100`);
  const cnt = (await editor(s)).count; c(/\b100\b/.test(cnt || ''), `#fn-set-count "${cnt}"`);
  await H.sleep(450);
  const raw = await s.page.evaluate(() => { try { return localStorage.getItem('fn.settings.v1'); } catch (x) { return null; } });
  let parsed = false; try { JSON.parse(raw); parsed = true; } catch (x) { parsed = false; }
  c(parsed && raw.includes('"Zegarek"') && raw.includes('"Test"') && raw.includes(JSON.stringify(by('zwierzeta').items[0])),
    `fn.settings.v1 not updated within ~300ms while the menu is still open (${raw ? raw.slice(0, 90) : raw})`);
});
T('settings', '8 close the menu; enter 42 -> row 42 "Zegarek", title "Test", list built from zwierzeta', async (s, c) => {
  const z0 = await st(s);
  if (!z0.secretOpen) { c(false, 'precondition failed: the secret menu is not open (previous test failed)'); await openSecret(s); }
  await closeSecret(s);
  const set = await settingsOf(s); const P = await presetsOf(s); const zw = P.find(p => p.id === 'zwierzeta');
  c(set.force === 'Zegarek' && set.title === 'Test' && same(set.items, zw.items), `FN.settings() after close: force "${set.force}", title "${set.title}", items ${same(set.items, zw.items) ? '= zwierzeta' : '!= zwierzeta'}`);
  await ensureHome(s);
  await enter(s, 4, 2, c); await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 42, 'Zegarek', 'Test');
  c(same(L.txts, refBuild(zw.items, 'Zegarek', 42, P[0].items)), 'rendered list != buildList(zwierzeta.items, "Zegarek", 42)');
  await closeNotes(s);
});
T('settings', '8 reload -> settings persisted (FN.settings and the editor fields)', async (s, c) => {
  await reload(s);
  const set = await settingsOf(s); const P = await presetsOf(s); const zw = P.find(p => p.id === 'zwierzeta');
  c(set.force === 'Zegarek', `force after reload "${set.force}"`);
  c(set.title === 'Test', `title after reload "${set.title}"`);
  c(same(set.items, zw.items), 'items after reload are not the zwierzeta list');
  await openSecret(s);
  const ed = await editor(s);
  c(ed.force === 'Zegarek' && ed.title === 'Test' && same(lines(ed.list), zw.items), `editor after reload: force "${ed.force}", title "${ed.title}", ${lines(ed.list).length} lines`);
  await closeSecret(s);
});
T('settings', 'edge: force typed in another case with spaces replaces the matching list item and appears exactly once (row 7)', async (s, c) => {
  await ensureHome(s);
  const P = await presetsOf(s); const zw = P.find(p => p.id === 'zwierzeta');
  const item = zw.items[10]; const typed = '  ' + item.toLocaleUpperCase('pl-PL') + '  ';
  await openSecret(s); await setInput(s, '#fn-set-force', typed); await closeSecret(s);
  await enter(s, 10, 7, c); await openNotes(s);
  const L = await readNotes(s);
  c(L.txts[6] === typed.trim(), `row 7 "${L.txts[6]}", expected "${typed.trim()}"`);
  const hits = L.txts.filter(t => norm(t) === norm(item)).length;
  c(hits === 1, `"${item}" appears ${hits} times case-insensitively, expected once`);
  c(L.n === 100, `${L.n} rows`);
  await closeNotes(s);
});
T('settings', '5.9 Notes re-renders after the menu closes: the new title shows, the number is kept', async (s, c) => {
  await ensureHome(s); await enter(s, 4, 2, c); await openNotes(s);
  await openSecretDone(s); await setInput(s, '#fn-set-title', 'Nowy tytuł'); await closeSecret(s);
  const z = await st(s); c(z.screen === 'notes' && z.note === 'main' && z.number === 42, `after closing the menu: ${fmtSt(z)}, expected the main note with number 42`);
  const L = await readNotes(s); checkList(c, L, 42, (L.set || {}).force || '', 'Nowy tytuł');
  await backToList(s);
  const t = await s.page.evaluate(() => { const r = ((__qa.nlist() || { rows: [] }).rows).find(x => x.id === 'main'); return r ? r.title : null; });
  c(t === 'Nowy tytuł', `main row title on the list "${t}" after renaming, expected "Nowy tytuł"`);
  await closeNotes(s);
});
T('settings', '5.3 #fn-set-widgets off hides both widgets; digit capture still works in that layout (36)', async (s, c) => {
  await ensureHome(s); await openSecret(s); await setCheck(s, '#fn-set-widgets', false); await closeSecret(s);
  const v = await s.page.evaluate(() => [0, 1].map(pg => { const sl = document.querySelector('.fn-page[data-page="' + pg + '"] .fn-widget-slot'); return sl ? __qa.vis(sl) : false; }));
  c(!v[0] && !v[1], `widget slots still visible with widgets off: ${J(v)}`);
  const set = await settingsOf(s); c(set.widgets === false, `settings.widgets ${J(set.widgets)}, expected false`);
  await enter(s, 3, 6, c);
  await backToPage0(s);
});
T('settings', '5.4 #fn-set-sysui "Ukryj" hides the fake status bar + home indicator, keeps the layout and the #fn-sb-hot trigger; "Pokaż" shows them', async (s, c) => {
  await ensureHome(s);
  const y0 = (await iconRect(s, 0, 1)).y;
  await openSecret(s); await setSelectText(s, '#fn-set-sysui', 'Ukryj'); await closeSecret(s);
  const r = await poll(s.page, () => ({ t: __qa.vis('#fn-sb-time'), hb: __qa.vis('#fn-homebar'), hot: !!document.getElementById('fn-sb-hot'),
    exist: !!document.getElementById('fn-sb-time') && !!document.getElementById('fn-homebar') }), v => !v.t && !v.hb, 1000);
  c(r.v.exist, '#fn-sb-time or #fn-homebar missing from the DOM');
  c(r.ok, `sysui hide: fake time visible=${r.v.t}, home indicator visible=${r.v.hb}`);
  c(r.v.hot, '#fn-sb-hot missing while the fake bar is hidden');
  const y1 = (await iconRect(s, 0, 1)).y;
  c(Math.abs(y1 - y0) <= 1, `layout moved when hiding the bar (first icon top ${f1(y0)} -> ${f1(y1)}); the status-bar height must stay reserved`);
  await tripleTapHot(s); await waitSecret(s, true);
  await setSelectText(s, '#fn-set-sysui', 'Pokaż'); await closeSecret(s);
  const r2 = await poll(s.page, () => ({ t: __qa.vis('#fn-sb-time'), hb: __qa.vis('#fn-homebar') }), v => v.t && v.hb, 1000);
  c(r2.ok, `sysui show: fake time visible=${r2.v.t}, home indicator visible=${r2.v.hb}`);
});

// ================================================================= GROUP training (fresh)
T('training', '9 + v1.1 training on: html.fn-training, 24 visible .fn-badge (1..9,0,0,0 per page, TOP-LEFT, 11/12 dimmed), the 4 .fn-notif stay visible and never overlap them, #fn-hud live', async (s, c) => {
  await ensureHome(s);
  await openSecret(s); await setCheck(s, '#fn-set-training', true);
  c(await s.page.evaluate(() => document.documentElement.classList.contains('fn-training')), 'html.fn-training not set after switching training on');
  await closeSecret(s);
  const B = await s.page.evaluate(() => __qa.badges());
  c(B.length === 24, `${B.length} visible .fn-badge elements, expected 24`);
  const out = B.filter(b => !(b.page === '0' || b.page === '1') || b.dock);
  c(!out.length, `badges outside pages 1-2: ${J(out.map(b => (b.dock ? 'dock' : 'page ' + b.page) + '/' + b.pos))}`);
  const exp = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '0', '0'];
  for (const pg of ['0', '1']) {
    const at = p => B.find(x => x.page === pg && x.pos === String(p));
    const got = exp.map((_, i) => (at(i + 1) ? at(i + 1).t : '-'));
    c(same(got, exp), `page ${+pg + 1} badge texts by pos: ${got.join(',')}, expected ${exp.join(',')}`);
    const b10 = at(10), b11 = at(11), b12 = at(12);
    const sig = b => [b.op.toFixed(2), b.bg, b.color, b.filter].join('|');
    if (b10 && b11 && b12) c(sig(b11) !== sig(b10) && sig(b12) !== sig(b10), `page ${+pg + 1}: pos 11/12 zero badges look identical to pos 10 (must be dimmed)`);
    const corner = b => Math.abs((b.br.x + b.br.r) / 2 - b.ir.x) <= 16 && Math.abs((b.br.y + b.br.b) / 2 - b.ir.y) <= 16;
    const bad = B.filter(b => b.page === pg && !(b.dx < -5 && b.dy < -5 && corner(b))).map(b => b.pos);
    c(!bad.length, `page ${+pg + 1}: training badges not at the icon's TOP-LEFT corner (CONTRACT_v11 1) for pos ${bad.join(',')}`);
  }
  const N = await s.page.evaluate(() => __qa.notifs());
  c(N.length === 4 && N.every(n => n.vis && n.op > 0.95), `notification badges in training mode: ${N.filter(n => n.vis && n.op > 0.95).length} visible of ${N.length}, expected all 4 visible`);
  const ov = [];
  for (const b of B) for (const n of N) if (b.br.x < n.r.r - 0.5 && n.r.x < b.br.r - 0.5 && b.br.y < n.r.b - 0.5 && n.r.y < b.br.b - 0.5) ov.push(`${n.key} badge / page ${+b.page + 1} pos ${b.pos} training badge`);
  c(!ov.length, `training badges overlap notification badges: ${ov.join(', ')}`);
  c(await s.page.evaluate(() => __qa.vis('#fn-hud')), '#fn-hud not visible in training mode');
  const hud = () => s.page.evaluate(() => (document.getElementById('fn-hud') || {}).textContent || '');
  await swipeFromIcon(s, 0, 4); await settle(s, 1);
  let h = await hud(); c(/4/.test(h), `#fn-hud "${h}" does not show the captured tens digit 4`);
  await swipeFromIcon(s, 1, 2); await settle(s, 2);
  h = await hud(); c(/42/.test(h), `#fn-hud "${h}" does not show the number 42`);
  await emojiCheck(s, c, 'training mode');
  await backToPage0(s);
  h = await hud(); c(!/42/.test(h), `#fn-hud "${h}" still shows 42 after the right swipes cleared the digits`);
});
T('training', '9 training off: no visible badges, no #fn-hud, html.fn-training removed', async (s, c) => {
  await ensureHome(s); await openSecret(s); await setCheck(s, '#fn-set-training', false); await closeSecret(s);
  const v = await s.page.evaluate(() => ({ n: __qa.badges().length, hud: __qa.vis('#fn-hud'), cls: document.documentElement.classList.contains('fn-training') }));
  c(v.n === 0, `${v.n} badges still visible`);
  c(!v.hud, '#fn-hud still visible');
  c(!v.cls, 'html.fn-training still set');
});

// ================================================================= GROUP wallpaper (fresh)
// in-page probe: settings.wall, the swatch buttons (+ .is-active) and the computed #fn-wall background signature
const wallProbe = () => {
  let w = null; try { w = window.FN.settings().wall; } catch (e) { w = null; }
  return { wall: w, btn: [...document.querySelectorAll('#fn-secret button[data-wall]')].map(b => ({ w: b.getAttribute('data-wall'), on: b.classList.contains('is-active') })), bg: __qa.wall() };
};
const activeOf = v => v.btn.filter(b => b.on).map(b => b.w);
T('wallpaper', 'v1.1 3 swatches: 5 button[data-wall] (default, navy, oled, aurora, sunset); a tap applies it at once (#fn-wall computed background changes, .is-active moves, settings.wall); the choice persists across a reload', async (s, c) => {
  await ensureHome(s); await openSecret(s);
  let v = await s.page.evaluate(wallProbe);
  c(same(v.btn.map(b => b.w), WALL_IDS), `swatch buttons ${J(v.btn.map(b => b.w))}, expected ${J(WALL_IDS)}`);
  c(v.wall === 'default', `settings.wall ${J(v.wall)} on a fresh start, expected "default"`);
  c(same(activeOf(v), ['default']), `.is-active on ${J(activeOf(v))} on a fresh start, expected only "default"`);
  if (!c(v.bg, '#fn-wall missing')) return;
  c(v.bg.svg, `the default wallpaper is not the SVG data URI (${v.bg.head})`);
  const sig = { default: v.bg.sig };
  for (const w of ['navy', 'oled', 'aurora', 'sunset', 'default']) {
    if (!v.btn.some(b => b.w === w)) { c(false, `no button[data-wall="${w}"]`); continue; }
    const prev = v.bg ? v.bg.sig : null;
    await tapSel(s, `#fn-secret button[data-wall="${w}"]`);
    const r = await poll(s.page, wallProbe, x => x.wall === w && !!x.bg && x.bg.sig !== prev && same(activeOf(x), [w]), 1500);
    v = r.v && r.v.btn ? r.v : v;
    c(r.ok, `after tapping the "${w}" swatch: settings.wall ${J(v.wall)}, .is-active ${J(activeOf(v))}, #fn-wall background ${v.bg && v.bg.sig !== prev ? 'changed' : 'UNCHANGED'} (expected wall "${w}", only "${w}" active, background changed)`);
    if (w === 'default') { c(v.bg && v.bg.svg && v.bg.sig === sig.default, `tapping "default" again does not restore the identical default SVG wallpaper (${v.bg && v.bg.head})`); continue; }
    c(v.bg && !v.bg.svg && !v.bg.jpeg && v.bg.grad >= 1, `the "${w}" wallpaper is not a CSS gradient (#fn-wall background "${v.bg && v.bg.head}")`);
    sig[w] = v.bg ? v.bg.sig : null;
  }
  c(new Set(Object.values(sig)).size === 5, `the five wallpapers are not all different (${J(sig)})`);
  await tapSel(s, '#fn-secret button[data-wall="aurora"]');
  await poll(s.page, wallProbe, x => x.wall === 'aurora', 1500);
  await closeSecret(s);
  let bg = await s.page.evaluate(() => __qa.wall());
  c(bg && bg.sig === sig.aurora, `"aurora" is not shown after closing the menu (${bg && bg.head})`);
  await reload(s);
  const set = await settingsOf(s);
  c(set.wall === 'aurora', `settings.wall after a reload ${J(set.wall)}, expected "aurora"`);
  bg = await s.page.evaluate(() => __qa.wall());
  c(bg && bg.sig === sig.aurora, `after a reload #fn-wall is not the aurora background (${bg && bg.head})`);
  await openSecret(s);
  v = await s.page.evaluate(wallProbe);
  c(same(activeOf(v), ['aurora']), `after a reload .is-active is on ${J(activeOf(v))}, expected ["aurora"]`);
  await closeSecret(s);
});
T('wallpaper', '10 upload via #fn-set-wall: fn.wall.v1 is a JPEG data URL, long edge = min(2560, screen long edge x dpr), applied at once, size shown', async (s, c) => {
  await ensureHome(s);
  const file = path.join(TMP, 'wall-1500x3000.jpg');
  if (!fs.existsSync(file)) {
    const b64 = await s.page.evaluate(() => {
      const cv = document.createElement('canvas'); cv.width = 1500; cv.height = 3000; const g = cv.getContext('2d');
      const gr = g.createLinearGradient(0, 0, 1500, 3000); gr.addColorStop(0, '#c2410c'); gr.addColorStop(0.5, '#4338ca'); gr.addColorStop(1, '#047857');
      g.fillStyle = gr; g.fillRect(0, 0, 1500, 3000); g.fillStyle = 'rgba(255,255,255,0.45)';
      for (let i = 0; i < 40; i++) { g.beginPath(); g.arc((i * 377) % 1500, (i * 613) % 3000, 60 + (i % 5) * 20, 0, 7); g.fill(); }
      return cv.toDataURL('image/jpeg', 0.9).split(',')[1];
    });
    fs.writeFileSync(file, Buffer.from(b64, 'base64'));
  }
  await openSecret(s);
  const inp = await s.page.$('#fn-set-wall');
  if (!c(inp, '#fn-set-wall missing')) return;
  await inp.uploadFile(file);
  const r = await poll(s.page, () => { let v = null; try { v = localStorage.getItem('fn.wall.v1'); } catch (e) { v = null; } return v ? v.slice(0, 30) : null; }, v => !!v && v.startsWith('data:image/jpeg'), 8000);
  c(r.ok, `fn.wall.v1 = ${J(r.v)}, expected "data:image/jpeg..."`);
  const a = await poll(s.page, () => getComputedStyle(document.getElementById('fn-wall')).backgroundImage.slice(0, 40), v => /data:image\/jpeg|blob:/.test(v), 2000);
  c(a.ok, `#fn-wall background-image is not the uploaded JPEG ("${a.v}")`);
  const d = await s.page.evaluate(() => new Promise(res => {
    let src = null; try { src = localStorage.getItem('fn.wall.v1'); } catch (e) { src = null; }
    if (!src) { res(null); return; }
    const im = new Image();
    im.onload = () => res({ w: im.naturalWidth, h: im.naturalHeight, lim: Math.min(2560, Math.max(screen.width, screen.height) * Math.min(devicePixelRatio, 3)) });
    im.onerror = () => res({ err: true }); im.src = src;
  }));
  if (c(d && !d.err, 'stored wallpaper does not decode')) {
    const L = Math.max(d.w, d.h), exp = Math.min(3000, d.lim);
    c(Math.abs(L - exp) <= 2, `stored wallpaper ${d.w}x${d.h}: long edge ${L}, expected ${exp} (= min(source 3000, min(2560, screen long edge x min(dpr,3))))`);
    c(Math.abs(d.w / d.h - 0.5) < 0.01, `aspect ratio changed (${d.w}x${d.h})`);
  }
  const txt = await s.page.evaluate(() => document.getElementById('fn-secret').textContent);
  c(/\d[\d\s.,]*\s?(?:[kKmM]?B|bajt)/.test(txt), 'no saved size shown in the menu after the upload (e.g. "245 KB")');
  const wv = await poll(s.page, wallProbe, x => x.wall === 'custom', 1500);
  c(wv.ok, `settings.wall ${J(wv.v && wv.v.wall)} after the upload, expected "custom" (CONTRACT_v11 3)`);
  c(wv.v && wv.v.btn && !activeOf(wv.v).length, `a built-in swatch is still marked .is-active with the custom image (${J(wv.v && wv.v.btn && activeOf(wv.v))})`);
  await closeSecret(s);
  const a2 = await s.page.evaluate(() => getComputedStyle(document.getElementById('fn-wall')).backgroundImage.slice(0, 40));
  c(/data:image\/jpeg|blob:/.test(a2), 'custom wallpaper not applied after closing the menu');
});
T('wallpaper', '10 custom wallpaper persists after reload; #fn-set-wall-reset removes fn.wall.v1 and restores the default SVG', async (s, c) => {
  await reload(s);
  const a = await poll(s.page, () => getComputedStyle(document.getElementById('fn-wall')).backgroundImage.slice(0, 40), v => /data:image\/jpeg|blob:/.test(v), 2000);
  c(a.ok, `after reload #fn-wall shows "${a.v}" instead of the saved JPEG`);
  await openSecret(s);
  await tapSel(s, '#fn-set-wall-reset');
  const r = await poll(s.page, () => { let v = 'ERR'; try { v = localStorage.getItem('fn.wall.v1'); } catch (e) { v = 'ERR'; } return { v: v && v.slice(0, 20), bg: getComputedStyle(document.getElementById('fn-wall')).backgroundImage.slice(0, 40) }; },
    v => v.v === null && /data:image\/svg\+xml/.test(v.bg), 2000);
  c(r.ok, `after reset: fn.wall.v1=${J(r.v && r.v.v)}, #fn-wall background "${r.v && r.v.bg}" (expected removed + default SVG)`);
  const wv = await poll(s.page, wallProbe, x => x.wall === 'default' && same(activeOf(x), ['default']), 1500);
  c(wv.ok, `after reset settings.wall ${J(wv.v && wv.v.wall)}, .is-active ${J(wv.v && wv.v.btn && activeOf(wv.v))}, expected "default" and only the default swatch active`);
  await closeSecret(s);
});

// ================================================================= GROUP buildlist (unit cases via window.FN.buildList)
const BL = [
  ['force present in the list (default miasta + its force, n=42)', P => [P[0].items, P[0].force, 42]],
  ['force absent from the list (n=42)', P => [P[0].items, 'Zegarek', 42]],
  ['force in another case with whitespace (n=42)', P => [P[0].items, '  ' + P[0].items[5].toLocaleUpperCase('pl-PL') + ' ', 42]],
  ['force with Polish letters matched case-insensitively (n=13)', P => { const it = P[0].items.find(x => /[ąćęłńóśźżĄĆĘŁŃÓŚŹŻ]/.test(x)) || P[0].items[7]; return [P[0].items, it.toLocaleUpperCase('pl-PL'), 13]; }],
  ['n = 1 puts the force first', P => [P[0].items, P[0].items[50], 1]],
  ['n = 100 puts the force last', P => [P[0].items, P[0].items[50], 100]],
  ['n = null: force nowhere, still 100 items', P => [P[0].items, P[0].force, null]],
  ['n = null and no force: the items unchanged', P => [P[0].items, '', null]],
  ['empty force with n = 42: nothing inserted', P => [P[0].items, '', 42]],
  ['short list padded by cycling (blank lines ignored)', () => [['Alfa', ' Beta ', '', 'Gamma', '   '], 'Delta', 5]],
  ['empty list falls back to FN_PRESETS[0].items minus the force', P => [[], P[0].items[3], 10]],
  ['blank-only list falls back too (n=null)', P => [['', '  '], P[0].items[3], null]],
  ['every duplicate of the force is removed (karty has repeats)', P => {
    const k = P.find(p => p.id === 'karty') || P[0]; const cnt = {}; k.items.forEach(x => { cnt[norm(x)] = (cnt[norm(x)] || 0) + 1; });
    return [k.items, k.items.find(x => cnt[norm(x)] > 1) || k.items[0], 77];
  }],
  ['long list (150) truncated, n=100', () => [Array.from({ length: 150 }, (_, i) => 'Pozycja ' + (i + 1)), 'Wybrana', 100]],
];
for (const [name, mk] of BL) {
  T('buildlist', `11 buildList: ${name}`, async (s, c) => {
    const P = await presetsOf(s);
    const [items, force, n] = mk(P);
    const got = await s.page.evaluate((items, force, n) => {
      try { const r = window.FN.buildList(items.slice(), force, n); return { r: Array.isArray(r) ? r.slice() : String(r) }; } catch (e) { return { err: String(e && e.message) }; }
    }, items, force, n);
    if (!c(!got.err, `buildList threw: ${got.err}`)) return;
    const r = got.r;
    if (!c(Array.isArray(r), `buildList returned ${J(r)}`)) return;
    c(r.length === 100, `length ${r.length}, expected 100`);
    c(r.every(x => typeof x === 'string' && x.trim().length > 0), 'contains non-string or empty entries');
    const f = String(force || '').trim();
    const hits = f ? r.filter(x => norm(x) === norm(f)).length : 0;
    if (f && n) { c(r[n - 1] === f, `item ${n} is "${r[n - 1]}", expected "${f}"`); c(hits === 1, `force appears ${hits} times, expected once`); }
    else if (f) c(hits === 0, `force "${f}" appears ${hits} times with n=null`);
    const exp = refBuild(items, force, n, P[0].items);
    const i = exp.findIndex((x, k) => x !== r[k]);
    c(i === -1, () => `differs from the contract algorithm at index ${i}: "${r[i]}" vs "${exp[i]}"`);
  });
}

// ================================================================= GROUP robust (each test in its own fresh session)
const CORRUPT = [['broken JSON', '{"items": [broken', true], ['JSON null', 'null', true],
  ['valid JSON with wrong types', '{"items":"oops","force":12,"title":null,"noteTime":"abc","wall":7,"training":"yes","widgets":"no","theme":7,"sysui":[]}', false]];
for (const [label, val, strict] of CORRUPT) {
  T('robust', `edge: corrupt fn.settings.v1 (${label}) -> no errors, ${strict ? 'defaults' : 'usable settings'}, 42 still works`, async (s, c) => {
    const v = await s.page.evaluate(() => { let set = null; try { set = window.FN.settings(); } catch (e) { set = { __err: String(e.message) }; } const p = window.FN_PRESETS[0]; return { set, p0: { title: p.title, force: p.force, items: p.items } }; });
    if (strict) checkDefaults(c, v.set, v.p0);
    else c(v.set && Array.isArray(v.set.items) && v.set.items.length > 0, `FN.settings().items is ${J(v.set && v.set.items)} (expected a usable list)`);
    await enter(s, 4, 2, c); await openNotes(s);
    const L = await readNotes(s);
    if (strict) checkList(c, L, 42, v.p0.force, v.p0.title);
    else { c(L.n === 100 && L.txts.every(t => typeof t === 'string' && t.length > 0), `${L.n} rows / empty rows present`); }
    const dt = await s.page.evaluate(() => (__qa.noteBody() || {}).date);
    c(/^\d{1,2} [a-ząćęłńóśźż]+ \d{4} o \d{2}:\d{2}$/.test(dt || ''), `#fn-notes-date "${dt}" is not a valid "D miesiąca RRRR o HH:MM" date`);
    const wl = await s.page.evaluate(() => __qa.wall());
    c(wl && (wl.svg || wl.grad >= 1), `no usable wallpaper on #fn-wall (${wl && wl.head})`);
    await closeNotes(s);
  }, { fresh: true, session: { init: [{ fn: seedLS, args: ['fn.settings.v1', val] }] } });
}
T('robust', 'v1.1 3 settings.wall "custom" without a stored image falls back to the default wallpaper, without errors', async (s, c) => {
  const v = await s.page.evaluate(() => __qa.wall());
  c(v && v.svg, `#fn-wall shows "${v && v.head}", expected the default SVG wallpaper`);
}, { fresh: true, session: { init: [{ fn: seedLS, args: ['fn.settings.v1', '{"wall":"custom"}'] }] } });
T('robust', 'edge: localStorage unavailable (access throws) -> no errors, defaults, 42 works, menu edit + close works', async (s, c) => {
  const v = await s.page.evaluate(() => { let set = null; try { set = window.FN.settings(); } catch (e) { set = { __err: String(e.message) }; } const p = window.FN_PRESETS[0]; return { set, p0: { title: p.title, force: p.force, items: p.items } }; });
  checkDefaults(c, v.set, v.p0);
  await enter(s, 4, 2, c); await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 42, v.p0.force, v.p0.title);
  await openSecretDone(s); await setInput(s, '#fn-set-title', 'Bez pamięci'); await closeSecret(s);
  const t = await s.page.evaluate(() => document.getElementById('fn-notes-title').textContent.trim());
  c(t === 'Bez pamięci', `title "${t}" after editing it without storage`);
  await closeNotes(s);
}, { fresh: true, session: { init: [noStorage] } });
T('robust', '5.4 sysui auto + navigator.standalone === true: fake status bar and home indicator hidden, layout unchanged, hotspot opens the menu', async (s, c) => {
  const v = await s.page.evaluate(() => ({ sa: navigator.standalone, t: __qa.vis('#fn-sb-time'), hb: __qa.vis('#fn-homebar'), hot: !!document.getElementById('fn-sb-hot'), y1: __qa.r(__qa.icon(0, 1)).y }));
  c(v.sa === true, 'test setup: navigator.standalone could not be faked');
  c(!v.t && !v.hb, `standalone: fake time visible=${v.t}, fake home indicator visible=${v.hb}; both must be hidden`);
  c(v.hot, '#fn-sb-hot missing');
  if (REF.y1 !== null) c(Math.abs(v.y1 - REF.y1) <= 1, `first icon top ${f1(v.y1)} differs from the browser layout ${f1(REF.y1)} (the status-bar height must stay reserved)`);
  await tripleTapHot(s); await waitSecret(s, true); await closeSecret(s);
}, { fresh: true, session: { init: [fakeStandalone] } });
T('robust', '5.7 haptics: navigator.vibrate(12) once per committed digit; none for taps, failed or right swipes; none when switched off', async (s, c) => {
  const V = () => s.page.evaluate(() => window.__vib.slice());
  const r4 = await iconRect(s, 0, 4);
  await H.tap(s.cdp, r4.cx, r4.cy, 60); await H.sleep(150);
  await H.swipe(s.cdp, r4.cx, r4.cy, r4.cx - 20, r4.cy, { steps: 10, durationMs: 600 }); await H.sleep(100); await settle(s, 0);
  let v = await V(); c(v.length === 0, `vibrate called for a tap / failed swipe: ${J(v)}`);
  await swipeFromIcon(s, 0, 4); await settle(s, 1);
  v = await V(); c(v.length === 1 && (v[0] === '12' || v[0] === '[12]'), `after the first commit vibrate calls ${J(v)}, expected exactly one call with 12`);
  await swipeFromIcon(s, 1, 2); await settle(s, 2);
  v = await V(); c(v.length === 2, `after the second commit ${v.length} vibrate calls, expected 2`);
  await backToPage0(s);
  v = await V(); c(v.length === 2, `right swipes (clearing digits) added vibrate calls: ${J(v)}`);
  await openSecret(s); await setCheck(s, '#fn-set-haptics', false); await closeSecret(s);
  await swipeFromIcon(s, 0, 3); await settle(s, 1);
  v = await V(); c(v.length === 2, `with haptics off vibrate was still called (${v.length} calls)`);
  await backToPage0(s);
}, { fresh: true, session: { init: [recordVibrate] } });
T('robust', '5.7 haptics fallback without navigator.vibrate: a hidden <label> wrapping <input type="checkbox" switch> is clicked per commit', async (s, c) => {
  await swipeFromIcon(s, 0, 4); await settle(s, 1);
  const r = await poll(s.page, () => window.__lab, v => v.hook.length + v.ev.length > 0, 1000);
  const all = r.v ? [...r.v.hook, ...r.v.ev] : [];
  c(all.length > 0, 'no <label> click after a committed digit (iOS 18 switch haptic fallback missing)');
  if (all.length) {
    c(all.every(x => x.sw && x.wraps), `the clicked label does not wrap an <input type="checkbox" switch>: ${J(all[0])}`);
    c(all.every(x => !x.visible), 'the haptic label is visible on screen (must be hidden)');
  }
  await backToPage0(s);
}, { fresh: true, session: { init: [noVibrateRecordLabel] } });

// ================================================================= GROUP devices
T('se', '5.3 iPhone SE (375x667): widgets auto-hidden, grid + labels above dots/dock, dock inside the screen, 58 works', async (s, c) => {
  const v = await s.page.evaluate(() => [0, 1].map(pg => { const sl = document.querySelector('.fn-page[data-page="' + pg + '"] .fn-widget-slot'); return sl ? __qa.vis(sl) : false; }));
  c(!v[0] && !v[1], `widgets visible on iPhone SE (${J(v)}); they must auto-hide when vertical space is insufficient`);
  checkGrid(c, await pageInfo(s, 0), PAGE1, 'SE page 1', {});
  const d = await s.page.evaluate(() => ({ dock: __qa.r('#fn-dock'), vh: innerHeight, vw: innerWidth }));
  c(d.dock && d.dock.b <= d.vh && d.dock.x >= 0 && d.dock.r <= d.vw, `dock outside the viewport ${J(d.dock)}`);
  await enter(s, 5, 8, c); await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 58, (L.set || {}).force || '', (L.set || {}).title);
  await closeNotes(s);
}, { session: { device: 'iphoneSE' } });
T('pixel', '5.3 Pixel 7 (412x915): widgets visible, grid fits, 36 works', async (s, c) => {
  checkGrid(c, await pageInfo(s, 0), PAGE1, 'Pixel page 1', { widget: 'Kalendarz' });
  await enter(s, 3, 6, c); await openNotes(s);
  const L = await readNotes(s); checkList(c, L, 36, (L.set || {}).force || '', (L.set || {}).title);
  await closeNotes(s);
}, { session: { device: 'pixel7' } });
T('desktop', '5.2 desktop 1280x800: phone UI centred in a device frame; mouse drags enter 42; click Notes -> list -> main note; click Notatki; click Foldery', async (s, c) => {
  const v = await s.page.evaluate(() => ({ h: __qa.r('#fn-home'), vw: innerWidth, sw: document.documentElement.scrollWidth }));
  c(v.h && Math.abs(v.h.cx - v.vw / 2) <= 2, `#fn-home not horizontally centred (cx ${v.h && f1(v.h.cx)}, viewport ${v.vw})`);
  c(v.h && v.h.w >= 250 && v.h.w <= 400, `#fn-home width ${v.h && f1(v.h.w)}px, expected the 393px phone frame (or a scaled-down one)`);
  c(v.sw <= v.vw, 'desktop page scrolls horizontally');
  const mdrag = async (pg, pos) => { const r = await iconRect(s, pg, pos); await s.page.mouse.move(r.cx, r.cy); await s.page.mouse.down(); await s.page.mouse.move(r.cx - 200, r.cy, { steps: 12 }); await s.page.mouse.up(); };
  await mdrag(0, 4); await settle(s, 1);
  await mdrag(1, 2); await settle(s, 2);
  const z = await st(s); c(z.d1 === 4 && z.d2 === 2 && z.number === 42, `mouse drags: ${fmtSt(z)}, expected 42`);
  const n = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'notes')));
  await s.page.mouse.click(n.cx, n.cy, { delay: 60 });
  await waitNotes(s, 'list');
  const mr = await rectOf(s, '#fn-nlist .fn-nrow[data-note="main"]');
  if (!c(mr, 'no main row on the list view')) return;
  await s.page.mouse.click(mr.cx, mr.cy, { delay: 60 });
  await waitNotes(s, 'note', 'main');
  const L = await readNotes(s); checkList(c, L, 42, (L.set || {}).force || '', (L.set || {}).title);
  const nb = await rectOf(s, '#fn-note-back'); if (!c(nb, '#fn-note-back missing')) return;
  await s.page.mouse.click(nb.cx, nb.cy, { delay: 60 });
  await waitNotes(s, 'list');
  const b = await rectOf(s, '#fn-nlist-back'); if (!c(b, '#fn-nlist-back missing')) return;
  await s.page.mouse.click(b.cx, b.cy, { delay: 60 });
  await waitHome(s);
  const z2 = await st(s); c(z2.page === 0 && z2.number === null, `after Foldery: ${fmtSt(z2)}`);
}, { session: { device: 'desktop' } });

// ================================================================= final
T('zz', '12 no requests other than file:, data:, blob: during the whole run', async (s, c) => {
  c(!EXTERNAL.length, `${EXTERNAL.length} external request(s): ${[...new Set(EXTERNAL)].slice(0, 5).join(', ')}`);
});

const GROUP_OPTS = {};
const REF = { y1: null };

// ---- end of test definitions ----

// ---------------------------------------------------------------- runner
function withTimeout(p, ms, what) {
  let t; const to = new Promise((_, rej) => { t = setTimeout(() => rej(new Error(`${what} timed out after ${ms}ms`)), ms); });
  return Promise.race([p, to]).finally(() => clearTimeout(t));
}

// Two lanes of independent groups run concurrently (separate browser contexts of the same browser) to keep the
// run under ~4 minutes; --serial runs everything in one lane. Groups not listed (the final network check) run last.
const LANES = [['gestures', 'notes', 'secret', 'settings'], ['load', 'numbers', 'buildlist', 'training', 'wallpaper', 'robust', 'se', 'pixel', 'desktop']];
let passed = 0, total = 0;

async function main() {
  const t0 = Date.now();
  const sel = TESTS.filter(t => !ONLY || t.name.toLowerCase().includes(ONLY) || t.group.toLowerCase() === ONLY);
  fs.mkdirSync(TMP, { recursive: true });
  const L0 = await H.launch({ device: 'iphone15' });
  browser = L0.browser;
  try { await L0.page.close(); } catch (e) { /* ignore */ }
  const laneGroups = argv.includes('--serial') ? [LANES.flat()] : LANES;
  const lanes = laneGroups.map(gs => sel.filter(t => gs.includes(t.group)));
  await Promise.all(lanes.map(runLane));
  await runLane(sel.filter(t => !LANES.flat().includes(t.group)));
  try { await browser.close(); } catch (e) { /* ignore */ }
  if (!total) console.log(`no test matches --only "${ONLY}"`);
  console.log(`(${((Date.now() - t0) / 1000).toFixed(1)}s, target ${TARGET})`);
  console.log(`E2E: ${passed}/${total} passed`);
  process.exit(total && passed === total ? 0 : 1);
}

async function runLane(tests) {
  let cur = null, curKey = null, deadKey = null, deadMsg = '';
  for (const t of tests) {
    total++;
    const tt = Date.now();
    const key = t.opts.fresh ? t.name : t.group;
    const fails = [];
    const c = (cond, msg) => { if (!cond) fails.push(typeof msg === 'function' ? msg() : msg); return !!cond; };
    if (key === deadKey) fails.push(deadMsg + ' (same group session; not retried)');
    else if (!cur || cur.dead || key !== curKey) {
      await closeSession(cur); cur = null; curKey = key;
      try { cur = await withTimeout(openSession(t.opts.session || GROUP_OPTS[t.group] || {}), 20000, 'session start'); }
      catch (e) { fails.push('session start failed: ' + e.message); deadKey = key; deadMsg = 'session start failed: ' + e.message; }
    }
    if (cur) {
      const s = cur; const e0 = s.errMark, r0 = s.reqs.length;
      try { await withTimeout(t.fn(s, c), t.opts.timeout || 45000, 'test'); }
      catch (e) { fails.push('aborted: ' + (e && e.message ? e.message : String(e))); if (/timed out/.test(String(e && e.message))) await closeSession(s); }
      const errs = s.errors.slice(e0); s.errMark = s.errors.length;
      if (errs.length) fails.push(`${errs.length} console/page error(s): ${errs.slice(0, 3).join(' | ')}`);
      const ext = s.reqs.slice(r0); if (ext.length) fails.push(`external request(s): ${ext.slice(0, 3).join(', ')}`);
    }
    const secs = ((Date.now() - tt) / 1000).toFixed(1);
    if (!fails.length) { passed++; console.log(`PASS ${t.name} (${secs}s)`); }
    else console.log(`FAIL ${t.name} (${secs}s)\n     - ${fails.join('\n     - ')}`);
  }
  await closeSession(cur);
}

module.exports = { qaLib, poll, refBuild, UA_IOS, UA_ANDROID, DESKTOP };

if (IS_MAIN && LIST) {
  TESTS.forEach(t => console.log(`[${t.group}] ${t.name}`));
  console.log(`${TESTS.length} tests`);
} else if (IS_MAIN) {
  process.on('unhandledRejection', e => { console.error('unhandled rejection: ' + (e && e.message ? e.message : e)); });
  main().catch(async e => {
    console.log('FAIL suite crashed: ' + (e && e.stack ? e.stack : e));
    try { if (browser) await browser.close(); } catch (x) { /* ignore */ }
    console.log('E2E: 0/1 passed');
    process.exit(1);
  });
}
