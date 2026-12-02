const H = require('./harness');
(async () => {
  const { browser, page, cdp, errors } = await H.launch({ url: H.fileUrl('C:/Users/adams/Desktop/index.html') });
  await H.sleep(500);
  await H.shot(page, '../shots/_smoke_before.png');
  const evs = await page.evaluate(() => { window.__ev = []; ['touchstart','touchmove','touchend'].forEach(t => document.addEventListener(t, e => window.__ev.push(t), {capture:true, passive:true})); return 'ok'; });
  await H.swipe(cdp, 300, 300, 60, 310);
  await H.sleep(700);
  const got = await page.evaluate(() => { const c = {}; window.__ev.forEach(t => c[t] = (c[t]||0)+1); return c; });
  await H.shot(page, '../shots/_smoke_after.png');
  console.log('touch events seen:', JSON.stringify(got), 'errors:', errors.length, 'chrome:', H.CHROME);
  await browser.close();
})().catch(e => { console.error('FAIL', e); process.exit(1); });
