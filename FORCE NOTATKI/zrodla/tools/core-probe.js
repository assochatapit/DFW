'use strict';
const H = require('./harness');
const path = require('path');
const FN = path.resolve(__dirname, '..');
(async () => {
  const s = await H.launch({ url: H.fileUrl(path.join(FN, 'dist-core/index.html')), clearStorage: true });
  await H.sleep(400);
  await H.swipe(s.cdp, 300, 500, 100, 500); await H.sleep(600);
  await H.swipe(s.cdp, 300, 500, 100, 500); await H.sleep(600);
  const c = await H.center(s.page, '.fn-page[data-page="2"] .fn-app[data-key="notes"] .fn-icon');
  await H.tap(s.cdp, c.x, c.y, 40);
  const t0 = Date.now(); const samples = [];
  for (let i = 0; i < 12; i++) {
    samples.push(await s.page.evaluate(t0 => { const r = document.getElementById('fn-notes').getBoundingClientRect(); const h = document.getElementById('fn-home').getBoundingClientRect(); return [Date.now() - t0, Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height), +getComputedStyle(document.getElementById('fn-notes-art')).opacity, Math.round(h.width)].join(','); }, t0));
    await H.sleep(45);
  }
  console.log(samples.join('\n'));
  await H.sleep(600);
  await H.shot(s.page, path.join(FN, 'tmp/core/edge.png'), { clip: { x: 360, y: 280, width: 33, height: 60, scale: 2 } });
  const info = await s.page.evaluate(() => { const e = document.elementFromPoint(392, 300); return e.id + '|' + e.className; });
  console.log('at edge:', info, JSON.stringify(s.errors));
  await s.browser.close();
})();
