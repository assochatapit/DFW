/* FORCE NOTATKI - home screen widgets: 'calendar' (page 1) and 'worldclock' (page 2).
   window.FN_WIDGETS = { css, mount(el, type), update(now) }  (CONTRACT section 6)
   - every CSS selector is prefixed .fnw-
   - all sizes derive from the mounted element (custom property --fnw-u = scale vs 339x158)
   - update(now) only rotates hands and swaps text when a value really changes */
(function () {
  'use strict';

  var REF_W = 339, REF_H = 158;
  var FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", "Segoe UI", Roboto, sans-serif';

  var WEEKDAYS = ['NIEDZIELA', 'PONIEDZIAŁEK', 'WTOREK', 'ŚRODA', 'CZWARTEK', 'PIĄTEK', 'SOBOTA'];
  var MONTHS_GEN = ['stycznia', 'lutego', 'marca', 'kwietnia', 'maja', 'czerwca', 'lipca', 'sierpnia',
    'września', 'października', 'listopada', 'grudnia'];
  var HEAD = ['P', 'W', 'Ś', 'C', 'P', 'S', 'N'];
  var NO_EVENTS = 'Brak wydarzeń na dziś';
  var CITIES = [
    { name: 'Warszawa', tz: 'Europe/Warsaw' },
    { name: 'Londyn', tz: 'Europe/London' },
    { name: 'Nowy Jork', tz: 'America/New_York' },
    { name: 'Tokio', tz: 'Asia/Tokyo' }
  ];

  /* ------------------------------------------------------------------ CSS */
  function u(n) { return 'calc(var(--fnw-u) * ' + n + 'px)'; }

  var CSS = [
    '.fnw-root{--fnw-u:1;position:relative;display:block;box-sizing:border-box;width:100%;height:100%;margin:0;',
    'overflow:hidden;border-radius:' + u(22) + ';font-family:' + FONT + ';font-weight:400;font-style:normal;',
    'line-height:1.2;letter-spacing:normal;text-align:left;text-transform:none;white-space:normal;',
    '-webkit-font-smoothing:antialiased;-moz-osx-font-smoothing:grayscale;-webkit-text-size-adjust:100%;',
    '-webkit-user-select:none;user-select:none;-webkit-touch-callout:none;isolation:isolate}',
    '.fnw-root *{box-sizing:border-box;margin:0;padding:0}',

    /* calendar */
    '.fnw-cal{display:flex;background:#fff;color:#000;box-shadow:0 4px 14px rgba(0,0,0,0.22);',
    'padding:' + u(15) + ' ' + u(13) + ' ' + u(14) + ' ' + u(16) + '}',
    '.fnw-cal-l{flex:1 1 auto;min-width:0;display:flex;flex-direction:column}',
    '.fnw-cal-wd{color:#ff3b30;font-size:' + u(12) + ';font-weight:600;letter-spacing:' + u(0.3) + ';line-height:1.2;',
    'white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fnw-cal-dn{font-size:' + u(46) + ';font-weight:400;letter-spacing:' + u(-1.6) + ';line-height:1;',
    'margin-top:' + u(1) + ';white-space:nowrap}',
    '.fnw-cal-mo{font-size:' + u(15) + ';font-weight:600;letter-spacing:' + u(-0.3) + ';line-height:1.2;',
    'margin-top:' + u(1) + ';white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fnw-cal-ev{margin-top:auto;color:#8e8e93;font-size:' + u(12.5) + ';font-weight:500;letter-spacing:' + u(-0.2) + ';',
    'line-height:1.25;max-height:2.5em;overflow:hidden}',
    '.fnw-cal-g{flex:0 0 48%;display:flex;flex-direction:column;margin-left:' + u(10) + '}',
    '.fnw-cal-r{flex:1 1 0;min-height:0;max-height:' + u(22) + ';display:flex}',
    '.fnw-cal-c{flex:1 1 0;min-width:0;display:flex;align-items:center;justify-content:center}',
    '.fnw-cal-h .fnw-cal-c{color:#8e8e93;font-size:' + u(9.5) + ';font-weight:700}',
    '.fnw-cal-n{display:flex;align-items:center;justify-content:center;flex:0 0 auto;width:' + u(18.5) + ';',
    'height:' + u(18.5) + ';border-radius:50%;font-size:' + u(10.5) + ';font-weight:600;color:#1c1c1e;',
    'font-variant-numeric:tabular-nums;line-height:1}',
    '.fnw-cal-we .fnw-cal-n{color:#8e8e93}',
    '.fnw-cal-today .fnw-cal-n{background:#ff3b30;color:#fff;font-weight:700}',
    '.fnw-cal-hide{display:none}',

    /* world clock */
    '.fnw-wc{display:flex;align-items:center;background:#1c1c1e;color:#fff;box-shadow:0 4px 14px rgba(0,0,0,0.22);',
    'padding:0 ' + u(12) + '}',
    '.fnw-wc-col{flex:1 1 0;min-width:0;display:flex;flex-direction:column;align-items:center;text-align:center}',
    '.fnw-wc-face{position:relative;flex:0 0 auto;width:var(--fnw-d,66px);height:var(--fnw-d,66px);border-radius:50%}',
    '.fnw-wc-svg{display:block;width:100%;height:100%;overflow:visible}',
    '.fnw-wc-disc{fill:#fff}',
    '.fnw-wc-nums{fill:#000;font-size:13px;font-weight:600;letter-spacing:-0.4px}',
    '.fnw-wc-hand{stroke:#000;stroke-linecap:round;fill:none}',
    '.fnw-wc-hub{fill:#000}',
    '.fnw-wc-sec{stroke:#ff9500;stroke-linecap:round;fill:none}',
    '.fnw-wc-cap{fill:#ff9500}',
    '.fnw-wc-pin{fill:#fff}',
    '.fnw-wc-night .fnw-wc-disc{fill:#000}',
    '.fnw-wc-night .fnw-wc-nums{fill:#fff}',
    '.fnw-wc-night .fnw-wc-hand{stroke:#fff}',
    '.fnw-wc-night .fnw-wc-hub{fill:#fff}',
    '.fnw-wc-city{max-width:100%;margin-top:' + u(7) + ';font-size:' + u(12.5) + ';font-weight:600;',
    'letter-spacing:' + u(-0.2) + ';line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.fnw-wc-sub{max-width:100%;color:rgba(235,235,245,0.6);font-size:' + u(11) + ';font-weight:500;',
    'letter-spacing:' + u(-0.1) + ';line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
  ].join('');

  /* ------------------------------------------------------------ helpers */
  function node(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function setText(e, s) { if (e.textContent !== s) e.textContent = s; }
  function setClass(e, cls, on) {
    if (e.classList.contains(cls) !== !!on) { if (on) e.classList.add(cls); else e.classList.remove(cls); }
  }
  function toDate(now) {
    var d = now instanceof Date ? now : (typeof now === 'number' ? new Date(now) : new Date());
    return isNaN(d.getTime()) ? new Date() : d;
  }
  function dayKey(y, m, d) { return y * 10000 + m * 100 + d; }

  /* ------------------------------------------------- time zone offsets */
  var fmtCache = {};
  function zoneFormatter(tz) {
    if (!Object.prototype.hasOwnProperty.call(fmtCache, tz)) {
      var f = null;
      try {
        f = new Intl.DateTimeFormat('en-US', {
          timeZone: tz, hour12: false, year: 'numeric', month: 'numeric', day: 'numeric',
          hour: 'numeric', minute: 'numeric', second: 'numeric'
        });
        if (typeof f.formatToParts !== 'function') f = null;
      } catch (e) { f = null; }
      fmtCache[tz] = f;
    }
    return fmtCache[tz];
  }

  /* Fallback rules (used only when Intl has no time zone support). */
  function lastSundayUTC(y, m) { var d = new Date(Date.UTC(y, m + 1, 0)); return d.getUTCDate() - d.getUTCDay(); }
  function nthSundayUTC(y, m, n) { var f = new Date(Date.UTC(y, m, 1)).getUTCDay(); return 1 + (7 - f) % 7 + (n - 1) * 7; }
  function ruleOffset(tz, ms) {
    var y = new Date(ms).getUTCFullYear();
    if (tz === 'Asia/Tokyo') return 540;
    if (tz === 'America/New_York') {
      var us = Date.UTC(y, 2, nthSundayUTC(y, 2, 2), 7), ue = Date.UTC(y, 10, nthSundayUTC(y, 10, 1), 6);
      return ms >= us && ms < ue ? -240 : -300;
    }
    var es = Date.UTC(y, 2, lastSundayUTC(y, 2), 1), ee = Date.UTC(y, 9, lastSundayUTC(y, 9), 1);
    var dst = ms >= es && ms < ee;
    if (tz === 'Europe/London') return dst ? 60 : 0;
    return dst ? 120 : 60;
  }

  /* Minutes east of UTC for zone tz at instant ms. */
  function zoneOffset(tz, ms) {
    var f = zoneFormatter(tz);
    if (f) {
      try {
        var parts = f.formatToParts(new Date(ms)), v = {};
        for (var i = 0; i < parts.length; i++) v[parts[i].type] = parts[i].value;
        var asUTC = Date.UTC(+v.year, +v.month - 1, +v.day, (+v.hour) % 24, +v.minute, +v.second);
        var off = Math.round((asUTC - (ms - ((ms % 1000) + 1000) % 1000)) / 60000);
        if (isFinite(off) && Math.abs(off) <= 1080) return off;
      } catch (e) { /* fall through */ }
    }
    return ruleOffset(tz, ms);
  }

  /* All city offsets for the current minute (transitions happen on whole minutes). */
  var offMinute = null, offValues = [];
  function cityOffsets(ms) {
    var k = Math.floor(ms / 60000);
    if (k !== offMinute) {
      offMinute = k;
      offValues = [];
      for (var i = 0; i < CITIES.length; i++) offValues.push(zoneOffset(CITIES[i].tz, ms));
    }
    return offValues;
  }

  function fmtOffset(min) {
    var a = Math.abs(min), h = Math.floor(a / 60), r = a % 60, s;
    if (r === 0) s = String(h);
    else if (r === 30) s = h + ',5';
    else s = h + ':' + (r < 10 ? '0' : '') + r;
    return (min < 0 ? '-' : '+') + s + ' godz.';
  }

  /* ------------------------------------------------------- calendar */
  function buildCalendar() {
    var root = node('div', 'fnw-root fnw-cal');
    var left = node('div', 'fnw-cal-l');
    var wd = node('div', 'fnw-cal-wd'), dn = node('div', 'fnw-cal-dn'), mo = node('div', 'fnw-cal-mo');
    left.appendChild(wd); left.appendChild(dn); left.appendChild(mo);
    left.appendChild(node('div', 'fnw-cal-ev', NO_EVENTS));
    root.appendChild(left);

    var grid = node('div', 'fnw-cal-g');
    var head = node('div', 'fnw-cal-r fnw-cal-h');
    for (var i = 0; i < 7; i++) head.appendChild(node('span', 'fnw-cal-c' + (i > 4 ? ' fnw-cal-we' : ''), HEAD[i]));
    grid.appendChild(head);
    var rows = [], cells = [];
    for (var r = 0; r < 6; r++) {
      var row = node('div', 'fnw-cal-r');
      for (var c = 0; c < 7; c++) {
        var cell = node('span', 'fnw-cal-c' + (c > 4 ? ' fnw-cal-we' : ''));
        var num = node('span', 'fnw-cal-n');
        cell.appendChild(num); row.appendChild(cell);
        cells.push({ c: cell, n: num });
      }
      rows.push(row); grid.appendChild(row);
    }
    root.appendChild(grid);
    return { root: root, wd: wd, dn: dn, mo: mo, rows: rows, cells: cells, key: null, refresh: refreshCalendar };
  }

  function refreshCalendar(w, d) {
    var y = d.getFullYear(), m = d.getMonth(), day = d.getDate();
    var key = dayKey(y, m, day);
    if (w.key === key) return;
    w.key = key;
    setText(w.wd, WEEKDAYS[d.getDay()]);
    setText(w.dn, String(day));
    setText(w.mo, MONTHS_GEN[m]);
    var lead = (new Date(y, m, 1).getDay() + 6) % 7;
    var dim = new Date(y, m + 1, 0).getDate();
    var rows = Math.ceil((lead + dim) / 7);
    for (var i = 0; i < 42; i++) {
      var n = i - lead + 1, cell = w.cells[i];
      setText(cell.n, n >= 1 && n <= dim ? String(n) : '');
      setClass(cell.c, 'fnw-cal-today', n === day);
    }
    for (var r = 0; r < 6; r++) setClass(w.rows[r], 'fnw-cal-hide', r >= rows);
  }

  /* ----------------------------------------------------- world clock */
  var NUM_R = 37;
  function faceSVG() {
    var s = '<svg class="fnw-wc-svg" viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<circle class="fnw-wc-disc" cx="50" cy="50" r="50"/><g class="fnw-wc-nums" text-anchor="middle">';
    for (var i = 1; i <= 12; i++) {
      var a = i * Math.PI / 6;
      s += '<text x="' + (50 + NUM_R * Math.sin(a)).toFixed(2) + '" y="' + (50 - NUM_R * Math.cos(a)).toFixed(2) +
        '" dy="0.36em">' + i + '</text>';
    }
    s += '</g>' +
      '<g class="fnw-wc-hh" transform="rotate(0 50 50)">' +
        '<line class="fnw-wc-hand" x1="50" y1="50" x2="50" y2="43" stroke-width="1.8"/>' +
        '<line class="fnw-wc-hand" x1="50" y1="43" x2="50" y2="26" stroke-width="4.6"/></g>' +
      '<g class="fnw-wc-mm" transform="rotate(0 50 50)">' +
        '<line class="fnw-wc-hand" x1="50" y1="50" x2="50" y2="43" stroke-width="1.8"/>' +
        '<line class="fnw-wc-hand" x1="50" y1="43" x2="50" y2="13" stroke-width="3.4"/></g>' +
      '<circle class="fnw-wc-hub" cx="50" cy="50" r="3.4"/>' +
      '<g class="fnw-wc-ss" transform="rotate(0 50 50)">' +
        '<line class="fnw-wc-sec" x1="50" y1="59" x2="50" y2="8" stroke-width="1.2"/></g>' +
      '<circle class="fnw-wc-cap" cx="50" cy="50" r="2.4"/><circle class="fnw-wc-pin" cx="50" cy="50" r="0.9"/></svg>';
    return s;
  }

  function buildClock() {
    var root = node('div', 'fnw-root fnw-wc');
    var faces = [];
    for (var i = 0; i < CITIES.length; i++) {
      var col = node('div', 'fnw-wc-col');
      var face = node('div', 'fnw-wc-face');
      face.innerHTML = faceSVG();
      col.appendChild(face);
      col.appendChild(node('div', 'fnw-wc-city', CITIES[i].name));
      var day = node('div', 'fnw-wc-sub'), off = node('div', 'fnw-wc-sub');
      col.appendChild(day); col.appendChild(off);
      root.appendChild(col);
      faces.push({
        face: face, day: day, off: off, night: null,
        h: face.querySelector('.fnw-wc-hh'), m: face.querySelector('.fnw-wc-mm'), s: face.querySelector('.fnw-wc-ss'),
        hv: '', mv: '', sv: ''
      });
    }
    return { root: root, faces: faces, refresh: refreshClock };
  }

  function rotate(f, k, deg) {
    var v = 'rotate(' + (Math.round(deg * 100) / 100) + ' 50 50)';
    if (f[k + 'v'] !== v) { f[k + 'v'] = v; f[k].setAttribute('transform', v); }
  }

  function refreshClock(w, d) {
    var ms = d.getTime();
    var offs = cityOffsets(ms);
    var dev = -d.getTimezoneOffset();
    var devKey = dayKey(d.getFullYear(), d.getMonth(), d.getDate());
    for (var i = 0; i < w.faces.length; i++) {
      var f = w.faces[i], local = ms + offs[i] * 60000;
      var sec = Math.floor(local / 1000);
      var sod = ((sec % 86400) + 86400) % 86400;
      var hh = Math.floor(sod / 3600), mm = Math.floor(sod / 60) % 60, ss = sod % 60;
      var night = hh < 6 || hh >= 18;
      if (f.night !== night) { f.night = night; setClass(f.face, 'fnw-wc-night', night); }
      rotate(f, 'h', (hh % 12) * 30 + mm * 0.5 + ss / 120);
      rotate(f, 'm', mm * 6 + ss * 0.1);
      rotate(f, 's', ss * 6);
      var cd = new Date(local);
      var ck = dayKey(cd.getUTCFullYear(), cd.getUTCMonth(), cd.getUTCDate());
      setText(f.day, ck === devKey ? 'Dzisiaj' : (ck < devKey ? 'Wczoraj' : 'Jutro'));
      setText(f.off, fmtOffset(offs[i] - dev));
    }
  }

  /* ------------------------------------------------------- registry */
  var instances = [];
  var RO = typeof window.ResizeObserver === 'function' ? window.ResizeObserver : null;

  function measure(el) {
    var w = el.clientWidth, h = el.clientHeight;
    if (!(w > 0 && h > 0)) {
      w = parseFloat(el.style.width) || REF_W;
      h = parseFloat(el.style.height) || REF_H;
    }
    return { w: w, h: h };
  }

  function applySize(w) {
    var s = measure(w.el);
    if (w.w === s.w && w.h === s.h) return;
    w.w = s.w; w.h = s.h;
    var k = Math.min(s.w / REF_W, s.h / REF_H);
    w.root.style.setProperty('--fnw-u', k.toFixed(4));
    if (w.type === 'worldclock') {
      var col = (s.w - 24 * k) / 4;
      var d = Math.min(col * 0.85, s.h - 26 * k - 49 * k);
      w.root.style.setProperty('--fnw-d', (Math.max(20, d)).toFixed(2) + 'px');
    }
  }

  function destroy(w) {
    if (w.ro) { try { w.ro.disconnect(); } catch (e) { /* ignore */ } }
    if (w.root.parentNode) w.root.parentNode.removeChild(w.root);
  }

  function mount(el, type) {
    if (!el || typeof el.appendChild !== 'function') return null;
    for (var i = instances.length - 1; i >= 0; i--) {
      if (instances[i].el === el) { destroy(instances[i]); instances.splice(i, 1); }
    }
    var w = type === 'calendar' ? buildCalendar() : (type === 'worldclock' ? buildClock() : null);
    if (!w) return null;
    w.el = el; w.type = type; w.w = 0; w.h = 0;
    el.appendChild(w.root);
    applySize(w);
    if (RO) {
      try { w.ro = new RO(function () { applySize(w); }); w.ro.observe(el); } catch (e) { w.ro = null; }
    }
    instances.push(w);
    try { w.refresh(w, new Date()); } catch (e) { /* never break the host */ }
    return w.root;
  }

  function update(now) {
    if (!instances.length) return;
    var d = toDate(now);
    for (var i = 0; i < instances.length; i++) {
      var w = instances[i];
      try {
        if (!w.ro) applySize(w);
        w.refresh(w, d);
      } catch (e) { /* never break the host */ }
    }
  }

  window.FN_WIDGETS = { css: CSS, mount: mount, update: update };
})();
