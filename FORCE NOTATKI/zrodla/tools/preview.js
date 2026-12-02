// Generic screenshot of a local HTML file in mobile emulation.
// Usage: node tools/preview.js <file.html> <out.png> [iphone15|iphoneSE|pixel7] [--full] [--wait ms]
'use strict';
const H = require('./harness');
(async () => {
  const a = process.argv.slice(2);
  const file = a[0], out = a[1];
  const device = ['iphone15', 'iphoneSE', 'pixel7'].includes(a[2]) ? a[2] : 'iphone15';
  const full = a.includes('--full');
  const wi = a.indexOf('--wait'); const wait = wi > -1 ? +a[wi + 1] : 500;
  if (!file || !out) { console.error('usage: node tools/preview.js <file.html> <out.png> [device] [--full] [--wait ms]'); process.exit(1); }
  const { browser, page, errors } = await H.launch({ device, url: H.fileUrl(file) });
  await H.sleep(wait);
  await H.shot(page, out, { fullPage: full });
  console.log(JSON.stringify({ out, device, errors }));
  await browser.close();
})().catch(e => { console.error(e); process.exit(1); });
