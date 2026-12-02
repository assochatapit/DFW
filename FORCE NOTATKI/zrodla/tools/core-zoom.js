'use strict';
// node core-zoom.js <name> <x> <y> <w> <h> [scale] [prep]
const H = require('./harness');
const path = require('path');
const FN = path.resolve(__dirname, '..');
(async () => {
  const [name, x, y, w, h, sc, prep] = process.argv.slice(2);
  const s = await H.launch({ url: H.fileUrl(path.join(FN, 'dist-core/index.html')), clearStorage: true });
  await H.sleep(400);
  if (prep === 'secret') { await s.page.evaluate(() => { const t = document.getElementById('fn-sb-hot'); }); const hot = await H.center(s.page, '#fn-sb-hot'); for (let i = 0; i < 3; i++) { await H.tap(s.cdp, hot.x, hot.y, 30); await H.sleep(100); } await H.sleep(700); }
  if (prep === 'p3') { await s.page.evaluate(() => {}); await H.swipe(s.cdp, 300, 500, 100, 500); await H.sleep(600); await H.swipe(s.cdp, 300, 500, 100, 500); await H.sleep(600); }
  await H.shot(s.page, path.join(FN, 'tmp/core/z-' + name + '.png'), { clip: { x: +x, y: +y, width: +w, height: +h, scale: +(sc || 1) } });
  console.log(JSON.stringify(s.errors));
  await s.browser.close();
})();
