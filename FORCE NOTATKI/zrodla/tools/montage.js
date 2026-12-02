// Joins screenshots side by side (each scaled to --w CSS px wide), N per row, at DPR 1.
// Usage: node tools/montage.js <out.png> [--w 393] [--cols 4] <in1.png> <in2.png> ...
'use strict';
const fs = require('fs'), path = require('path');
const H = require('./harness');
(async () => {
  const a = process.argv.slice(2); const out = a.shift();
  let w = 393, cols = 4; const files = [];
  for (let i = 0; i < a.length; i++) { if (a[i] === '--w') w = +a[++i]; else if (a[i] === '--cols') cols = +a[++i]; else files.push(path.resolve(a[i])); }
  const cells = files.map(f => '<figure><img src="data:image/png;base64,' + fs.readFileSync(f).toString('base64') + '"><figcaption>' + path.basename(f) + '</figcaption></figure>').join('');
  const html = '<!doctype html><html><body style="margin:0;background:#888;font:12px sans-serif">' +
    '<style>main{display:grid;grid-template-columns:repeat(' + cols + ',' + w + 'px);gap:6px;padding:6px}figure{margin:0}img{width:' + w + 'px;display:block}figcaption{color:#fff;padding:2px 0}</style><main>' + cells + '</main></body></html>';
  const { browser, page } = await H.launch();
  await page.setViewport({ width: cols * (w + 6) + 6, height: 400, deviceScaleFactor: 1 });
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: out, fullPage: true });
  await browser.close();
  console.log('montage -> ' + out);
})().catch(e => { console.error(e); process.exit(1); });
