// Assembles parts/*.js + parts/core.html into ONE self-contained index.html.
// Usage: node build.js [--out <path/to/index.html>]   (default: dist/index.html)
// Fails (exit 1) on: missing placeholder, "</script" inside assets, emoji/pictographic chars,
// external http(s) references in src/href/url(), or missing core.
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PARTS = path.join(ROOT, 'parts');
const ORDER = ['icons-p1.js', 'icons-p2.js', 'icons-p3dock.js', 'icons-brands.js', 'icons-mini.js', 'wallpaper.js', 'presets.js', 'widgets.js'];
const outArg = process.argv.indexOf('--out');
const OUT = outArg > -1 ? path.resolve(process.argv[outArg + 1]) : path.join(ROOT, 'dist', 'index.html');

function fail(msg) { console.error('BUILD FAILED: ' + msg); process.exit(1); }

const corePath = path.join(PARTS, 'core.html');
if (!fs.existsSync(corePath)) fail('parts/core.html missing');
const core = fs.readFileSync(corePath, 'utf8');
const PH = '/*@@ASSETS@@*/';
if (core.split(PH).length !== 2) fail('core.html must contain the placeholder ' + PH + ' exactly once');

const missing = [];
const assets = ORDER.map(f => {
  const p = path.join(PARTS, f);
  if (!fs.existsSync(p)) { missing.push(f); return '/* ==== ' + f + ' (missing) ==== */'; }
  return '/* ==== ' + f + ' ==== */\n' + fs.readFileSync(p, 'utf8').replace(/^﻿/, '');
}).join('\n;\n');
if (/<\/script/i.test(assets)) fail('an asset part contains "</script"');

const out = core.replace(PH, () => assets);

// ---- validations on the final document ----
const problems = [];
const lines = out.split('\n');
lines.forEach((ln, i) => {
  const m = ln.match(/[\p{Extended_Pictographic}️]/u);
  if (m) problems.push(`emoji/pictographic char U+${m[0].codePointAt(0).toString(16).toUpperCase()} at line ${i + 1}: ${ln.trim().slice(0, 90)}`);
});
const ext = out.match(/(?:src|href)\s*=\s*["']https?:\/\/[^"']+|url\(\s*["']?https?:\/\/[^)]+\)|@import\s+["']?https?:/gi);
if (ext) {
  // xmlns declarations are fine; anything that would load from the network is not
  ext.filter(x => !/w3\.org\/(2000\/svg|1999\/xlink)/.test(x)).forEach(x => problems.push('external reference: ' + x.slice(0, 120)));
}
if (problems.length) fail('\n  ' + problems.join('\n  '));

fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out, 'utf8');

// Optional offline service worker next to the page (index.html registers it only on http/https).
// Cache name = hash of the built page, so every new build refreshes the offline cache.
const HASH = require('crypto').createHash('sha256').update(out).digest('hex').slice(0, 12);
const SW = `// Optional: offline cache for the hosted app. index.html works without this file.
const C = 'pulpit-${HASH}';
self.addEventListener('install', e => { e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html']).catch(() => {}))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(n => n !== C).map(n => caches.delete(n))))); self.clients.claim(); });
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => { const cp = r.clone(); caches.open(C).then(c => c.put(e.request, cp)).catch(() => {}); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
});
`;
fs.writeFileSync(path.join(path.dirname(OUT), 'sw.js'), SW, 'utf8');

const kb = (Buffer.byteLength(out, 'utf8') / 1024).toFixed(1);
console.log(`BUILD OK -> ${OUT} (${kb} KB)` + (missing.length ? `  [missing parts: ${missing.join(', ')}]` : ''));
