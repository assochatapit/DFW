// Core smoke test: real CDP touches on the built page. Usage: node core-smoke.js [shots]
'use strict';
const H = require('./harness');
const path = require('path');
const FN = path.resolve(__dirname, '..');
const URL = H.fileUrl(path.join(FN, 'dist-core/index.html'));
const OUT = path.join(FN, 'tmp/core');
const SHOTS = process.argv.includes('shots');
let fails = 0;
function ok(c, msg) { if (!c) { fails++; console.log('FAIL ' + msg); } else console.log('ok   ' + msg); }
async function st(page) { return page.evaluate(() => window.FN.state()); }
async function iconC(page, pg, pos) {
  return page.evaluate((pg, pos) => { const e = document.querySelector('.fn-page[data-page="' + pg + '"] .fn-app[data-pos="' + pos + '"] .fn-icon'); const r = e.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; }, pg, pos);
}
async function swipeFrom(s, pg, pos, dist = 200) {
  const c = await iconC(s.page, pg, pos);
  await H.swipe(s.cdp, c.x, c.y, c.x - dist, c.y + 4, { steps: 10, durationMs: 180 });
  await H.sleep(620);
}
async function enter(s, n) {
  const t = n === 100 ? 0 : Math.floor(n / 10), u = n === 100 ? 0 : n % 10;
  const pos = d => (d === 0 ? 10 : d);
  await swipeFrom(s, 0, pos(t));
  await swipeFrom(s, 1, pos(u));
}
async function openNotes(s) {
  const c = await iconC(s.page, 2, 1);
  await H.tap(s.cdp, c.x, c.y, 50);
  await H.sleep(700);
}
async function back(s) {
  const c = await H.center(s.page, '#fn-notes-back');
  await H.tap(s.cdp, c.x, c.y, 50);
  await H.sleep(600);
}
(async () => {
  const s = await H.launch({ url: URL, clearStorage: true });
  await H.sleep(400);
  const set = await s.page.evaluate(() => window.FN.settings());
  ok(set.items.length === 100 && set.force === 'Paryż', 'default settings');
  if (SHOTS) await H.shot(s.page, path.join(OUT, 'p1.png'), { clip: { x: 0, y: 0, width: 393, height: 852, scale: 0.6 } });
  for (const n of [42, 7, 100, 10, 61, 1, 99, 50, 13, 88, 39, 25]) {
    await enter(s, n);
    let a = await st(s.page);
    ok(a.page === 2 && a.number === n, `enter ${n}: page ${a.page} number ${a.number} d ${a.d1},${a.d2}`);
    await openNotes(s);
    const r = await s.page.evaluate(() => { const rows = [...document.querySelectorAll('#fn-notes-list li.fn-row')]; return { n: rows.length, txt: rows.map(r => r.querySelector('.fn-txt').textContent), title: document.getElementById('fn-notes-title').textContent, scr: document.documentElement.dataset.screen }; });
    const idx = r.txt.indexOf(set.force);
    ok(r.scr === 'notes' && r.n === 100 && idx === n - 1 && r.txt.filter(x => x === set.force).length === 1 && r.title === set.title, `notes for ${n}: screen ${r.scr} rows ${r.n} forceAt ${idx + 1}`);
    if (SHOTS && n === 42) await H.shot(s.page, path.join(OUT, 'notes.png'), { clip: { x: 0, y: 0, width: 393, height: 852, scale: 0.6 } });
    await back(s);
    a = await st(s.page);
    ok(a.screen === 'home' && a.page === 0 && a.d1 === null && a.d2 === null && a.number === null, `back after ${n}: ${JSON.stringify(a)}`);
  }
  // pos 11/12 = 0
  await swipeFrom(s, 0, 11); await swipeFrom(s, 1, 12);
  let a = await st(s.page); ok(a.number === 100, 'pos 11+12 -> 100: ' + a.number);
  // corrections
  await H.swipe(s.cdp, 100, 500, 300, 500, { steps: 10, durationMs: 180 }); await H.sleep(600);
  a = await st(s.page); ok(a.page === 1 && a.d1 === 0 && a.d2 === null, 'right swipe to page 2 clears d2: ' + JSON.stringify(a));
  await H.swipe(s.cdp, 100, 500, 300, 500, { steps: 10, durationMs: 180 }); await H.sleep(600);
  a = await st(s.page); ok(a.page === 0 && a.d1 === null, 'right swipe to page 1 clears d1: ' + JSON.stringify(a));
  // threshold
  await H.swipe(s.cdp, 200, 500, 180, 500, { steps: 10, durationMs: 1000 }); await H.sleep(600);
  a = await st(s.page); ok(a.page === 0, 'slow 20px drag stays');
  await H.touch(s.cdp, 'touchStart', 250, 500);
  for (let i = 1; i <= 8; i++) { await H.sleep(40); await H.touch(s.cdp, 'touchMove', 250 - i * 5, 500); }
  await H.sleep(60);
  const tf = await s.page.evaluate(() => getComputedStyle(document.getElementById('fn-pager')).transform);
  await H.touch(s.cdp, 'touchEnd', 210, 500); await H.sleep(600);
  a = await st(s.page); ok(a.page === 1, '40px drag pages; mid transform ' + tf);
  await s.page.evaluate(() => window.FN.reset());
  // tap non-notes icon
  const wc = await iconC(s.page, 0, 1); await H.tap(s.cdp, wc.x, wc.y, 50); await H.sleep(300);
  a = await st(s.page); ok(a.screen === 'home', 'tap weather stays home');
  // secret triggers
  const hot = await H.center(s.page, '#fn-sb-hot');
  for (let i = 0; i < 3; i++) { await H.tap(s.cdp, hot.x, hot.y, 40); await H.sleep(120); }
  await H.sleep(600);
  a = await st(s.page); ok(a.secretOpen && document_secret(await s.page.evaluate(() => document.documentElement.dataset.secret)), 'triple tap opens secret');
  if (SHOTS) await H.shot(s.page, path.join(OUT, 'secret.png'), { clip: { x: 0, y: 0, width: 393, height: 852, scale: 0.6 } });
  const cl = await H.center(s.page, '#fn-secret-close'); await H.tap(s.cdp, cl.x, cl.y, 50); await H.sleep(600);
  a = await st(s.page); ok(!a.secretOpen, 'close secret');
  const dots = await H.center(s.page, '#fn-dots'); await H.longPress(s.cdp, dots.x, dots.y, 1600); await H.sleep(600);
  a = await st(s.page); ok(a.secretOpen, 'hold dots opens secret');
  await s.page.evaluate(() => document.getElementById('fn-secret-close').click()); await H.sleep(600);
  await swipeFrom(s, 0, 4); await swipeFrom(s, 1, 2); await openNotes(s);
  const dn = await H.center(s.page, '#fn-notes-done');
  await H.tap(s.cdp, dn.x, dn.y, 200); await H.sleep(300);
  a = await st(s.page); ok(!a.secretOpen, 'short tap Gotowe does not open');
  await H.longPress(s.cdp, dn.x, dn.y, 1300); await H.sleep(600);
  a = await st(s.page); ok(a.secretOpen, 'hold Gotowe opens secret');
  // training
  await s.page.evaluate(() => { const t = document.getElementById('fn-set-training'); t.click(); });
  await s.page.evaluate(() => document.getElementById('fn-secret-close').click()); await H.sleep(600);
  await back(s);
  const b = await s.page.evaluate(() => [...document.querySelectorAll('.fn-badge')].filter(b => b.offsetParent && getComputedStyle(b).display !== 'none').map(b => b.textContent).join(''));
  ok(b === '123456789000123456789000', 'badges ' + b);
  if (SHOTS) await H.shot(s.page, path.join(OUT, 'training.png'), { clip: { x: 0, y: 0, width: 393, height: 852, scale: 0.6 } });
  console.log('errors:', JSON.stringify(s.errors));
  console.log(fails ? fails + ' FAILURES' : 'ALL OK');
  await s.browser.close();
})().catch(e => { console.error('CRASH', e); process.exit(1); });
function document_secret(v) { return v === 'open'; }
