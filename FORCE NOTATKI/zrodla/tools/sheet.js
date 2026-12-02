// Icon contact sheet + validator.
// Usage: node tools/sheet.js <out.png> <part1.js> [part2.js ...]
// Renders every string icon in window.FN_ICONS at 60px (as the home screen will: squircle
// border-radius 22.5% + the spec shadow) on a dark and a light background, plus large 170px
// renders for detail inspection. The clock face gets preview hands (10:09:30) exactly as the
// core will draw them. Prints JSON {keys, errs}; exit code 2 if validation errors exist.
'use strict';
const fs = require('fs');
const path = require('path');
const H = require('./harness');

function renderSheet() {
  var I = window.FN_ICONS || {};
  var keys = Object.keys(I).filter(function (k) { return typeof I[k] === 'string'; });
  var errs = [];
  var PICTO = new RegExp('[\\p{Extended_Pictographic}\\uFE0F]', 'u');
  function uri(s) { return 'url("data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s) + '")'; }
  keys.forEach(function (k) {
    var s = I[k];
    if (s.trim().indexOf('<svg') !== 0) errs.push(k + ': must start with <svg');
    var doc = new DOMParser().parseFromString(s, 'image/svg+xml');
    if (doc.getElementsByTagName('parsererror').length) errs.push(k + ': XML parse error: ' + doc.getElementsByTagName('parsererror')[0].textContent.slice(0, 160));
    if (s.indexOf('viewBox="0 0 120 120"') < 0) errs.push(k + ': viewBox must be exactly 0 0 120 120');
    if (s.indexOf('xmlns="http://www.w3.org/2000/svg"') < 0) errs.push(k + ': missing xmlns');
    if (/<text|<image|<foreignObject|<script|<style|@import|href="http/i.test(s)) errs.push(k + ': forbidden element/reference (text/image/foreignObject/script/style/external)');
    (s.match(/\bid="([^"]+)"/g) || []).forEach(function (m) { var id = m.slice(4, -1); if (id.indexOf(k + '-') !== 0) errs.push(k + ': id not prefixed with "' + k + '-": ' + id); });
    if (PICTO.test(s)) errs.push(k + ': emoji/pictographic character');
    if (s.length > 9000) errs.push(k + ': too large (' + s.length + ' chars, keep < 9000)');
  });
  var HANDS = '<svg viewBox="0 0 120 120" style="position:absolute;inset:0;width:100%;height:100%">' +
    '<g stroke-linecap="round"><line x1="60" y1="60" x2="60" y2="35" stroke="#1c1c1e" stroke-width="5.5" transform="rotate(304.75 60 60)"/>' +
    '<line x1="60" y1="60" x2="60" y2="23" stroke="#1c1c1e" stroke-width="4" transform="rotate(57 60 60)"/>' +
    '<line x1="60" y1="69" x2="60" y2="19" stroke="#FF9500" stroke-width="1.6" transform="rotate(180 60 60)"/></g>' +
    '<circle cx="60" cy="60" r="3.2" fill="#FF9500"/><circle cx="60" cy="60" r="1.2" fill="#fff"/></svg>';
  function tile(k, size) {
    var d = document.createElement('div'); d.className = 'cell';
    var ic = document.createElement('div'); ic.className = 'ic'; ic.style.width = ic.style.height = size + 'px';
    ic.style.backgroundImage = uri(I[k]); ic.style.position = 'relative';
    if (k === 'clock') ic.innerHTML = HANDS;
    var lb = document.createElement('div'); lb.className = 'lb'; lb.textContent = k;
    d.appendChild(ic); d.appendChild(lb); return d;
  }
  var root = document.getElementById('root');
  function section(cls, size, title) {
    var s = document.createElement('div'); s.className = 'sec ' + cls;
    var h = document.createElement('div'); h.className = 'h'; h.textContent = title; s.appendChild(h);
    var g = document.createElement('div'); g.className = size > 100 ? 'bigg' : 'grid';
    keys.forEach(function (k) { g.appendChild(tile(k, size)); });
    s.appendChild(g); root.appendChild(s);
  }
  section('dark', 60, 'Na ciemnej tapecie (60px, jak na pulpicie)');
  section('light', 60, 'Na jasnej tapecie (60px)');
  section('mid', 170, 'Detal (170px)');
  if (errs.length) { var e = document.createElement('div'); e.className = 'err'; e.textContent = errs.join('\n'); root.insertBefore(e, root.firstChild); }
  return { keys: keys, errs: errs };
}

(async () => {
  const [out, ...parts] = process.argv.slice(2);
  if (!out || !parts.length) { console.error('usage: node tools/sheet.js <out.png> <part.js>...'); process.exit(1); }
  const scripts = parts.map(p => fs.readFileSync(p, 'utf8')).join('\n;\n');
  const css = [
    'body{margin:0;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif;background:#111;color:#fff}',
    '.sec{padding:14px 14px 20px}.h{font-size:11px;opacity:.75;margin:0 0 12px}',
    '.dark{background:linear-gradient(160deg,#141a4a,#3d1a63 45%,#0b4d6e)}',
    '.light{background:linear-gradient(160deg,#f7dccb,#d4e6f8)}.light .lb,.light .h{color:#222;text-shadow:none}',
    '.mid{background:#232326}',
    '.grid{display:grid;grid-template-columns:repeat(4,1fr);row-gap:16px}',
    '.bigg{display:grid;grid-template-columns:repeat(2,1fr);row-gap:18px}',
    '.cell{display:flex;flex-direction:column;align-items:center}',
    '.ic{border-radius:22.5%;background-size:100% 100%;overflow:hidden;box-shadow:inset 0 1px 1px rgba(255,255,255,.35),0 4px 12px rgba(0,0,0,.25)}',
    '.lb{font-size:11px;margin-top:5px;letter-spacing:-.2px;text-shadow:0 1px 2px rgba(0,0,0,.45)}',
    '.err{color:#ff8080;background:#300;font:12px/1.4 monospace;padding:10px 14px;white-space:pre-wrap}',
  ].join('');
  const html = '<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>' + css +
    '</style></head><body><div id="root"></div><script>' + scripts + '<' + '/script></body></html>';
  const { browser, page, errors } = await H.launch();
  await page.setContent(html, { waitUntil: 'load' });
  const info = await page.evaluate(renderSheet);
  await H.sleep(400);
  fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
  await page.screenshot({ path: out, fullPage: true });
  if (errors.length) info.pageErrors = errors;
  console.log(JSON.stringify(info, null, 1));
  await browser.close();
  process.exit(info.errs.length || errors.length ? 2 : 0);
})().catch(e => { console.error(e); process.exit(1); });
