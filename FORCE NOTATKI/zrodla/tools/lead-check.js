// Quick lead self-check of the v1.1 flow (real CDP touches). Usage: node tools/lead-check.js <index.html> [shotDir]
'use strict';
const H = require('./harness');
const path = require('path');
const file = process.argv[2], dir = process.argv[3];
const ok = [], bad = [];
const check = (name, cond, info) => (cond ? ok : bad).push(name + (cond ? '' : '  -> ' + JSON.stringify(info)));
async function waitFor(page, fn, ms = 3000, arg) {
  const t0 = Date.now();
  while (Date.now() - t0 < ms) { if (await page.evaluate(fn, arg)) return true; await H.sleep(50); }
  return false;
}
async function swipeFrom(page, cdp, pageIdx, pos) {
  const c = await H.center(page, `.fn-page[data-page="${pageIdx}"] .fn-app[data-pos="${pos}"] .fn-icon`);
  await H.swipe(cdp, c.x, c.y, Math.max(2, c.x - 200), c.y, { steps: 12, durationMs: 200 });
  await waitFor(page, p => window.FN.state().page === p, 2000, pageIdx + 1);
  await H.sleep(560);
}
async function tapSel(page, cdp, sel) { const c = await H.center(page, sel); await H.tap(cdp, c.x, c.y, 60); }
(async () => {
  const { browser, page, cdp, errors } = await H.launch({ url: H.fileUrl(file), clearStorage: true });
  await H.sleep(400);
  const keys = await page.evaluate(() => [0, 1, 2].map(p => [...document.querySelectorAll(`.fn-page[data-page="${p}"] .fn-app`)].map(a => a.dataset.key)));
  check('page1 keys', keys[0].join() === 'youtube,messenger,instagram,camera,spotify,maps,calendar,settings,tiktok,browser,whatsapp,wallet', keys[0]);
  check('page2 keys', keys[1].join() === 'netflix,revolut,inpost,health,files,allegro,calculator,bolt,x,telegram,folder-finanse,folder-podroze', keys[1]);
  check('page3 keys', keys[2].join() === 'notes,voice,translate,shortcuts,folder-narzedzia,reminders', keys[2]);
  const notifs = await page.evaluate(() => [...document.querySelectorAll('.fn-notif')].map(n => n.closest('.fn-app').dataset.key + '=' + n.textContent));
  check('notif badges', notifs.sort().join() === 'mail=12,messenger=3,settings=1,whatsapp=5', notifs);
  const minis = await page.evaluate(() => [...document.querySelectorAll('.fn-folder')].map(f => f.querySelectorAll('.fn-mini').length));
  check('folders 3x9', minis.join() === '9,9,9', minis);
  if (dir) await H.shot(page, path.join(dir, 'lc-p1.png'));
  await swipeFrom(page, cdp, 0, 4);
  if (dir) await H.shot(page, path.join(dir, 'lc-p2.png'));
  await swipeFrom(page, cdp, 1, 2);
  const s = await page.evaluate(() => window.FN.state());
  check('number 42', s.number === 42, s);
  await tapSel(page, cdp, '.fn-page[data-page="2"] .fn-app[data-key="notes"] .fn-icon');
  check('list view open', await waitFor(page, () => document.documentElement.dataset.nview === 'list', 3000));
  const list = await page.evaluate(() => [...document.querySelectorAll('.fn-nsec')].map(s => s.querySelector('.fn-nsec-h').textContent + ': ' +
    [...s.querySelectorAll('.fn-nrow')].map(r => r.dataset.note + '[' + r.querySelector('.fn-nrow-date').textContent + '] ' + r.querySelector('.fn-nrow-prev').textContent.slice(0, 40)).join(' | ')));
  console.log(list.join('\n'));
  check('5 rows', list.join('').split('[').length - 1 === 5, list);
  if (dir) await H.shot(page, path.join(dir, 'lc-list.png'));
  await tapSel(page, cdp, '.fn-nrow[data-note="main"]');
  check('main note open', await waitFor(page, () => document.documentElement.dataset.note === 'main', 3000));
  const main = await page.evaluate(() => ({ date: document.getElementById('fn-notes-date').textContent, title: document.getElementById('fn-notes-title').textContent,
    rows: document.querySelectorAll('#fn-notes-list li.fn-row').length, r42: document.querySelectorAll('#fn-notes-list .fn-txt')[41].textContent, force: window.FN.settings().force }));
  console.log('main:', JSON.stringify(main));
  check('force at 42', main.rows === 100 && main.r42 === main.force, main);
  if (dir) await H.shot(page, path.join(dir, 'lc-main.png'));
  await tapSel(page, cdp, '#fn-note-back');
  check('back to list', await waitFor(page, () => document.documentElement.dataset.nview === 'list', 3000));
  await tapSel(page, cdp, '.fn-nrow[data-note="shopping"]');
  check('shopping open', await waitFor(page, () => document.documentElement.dataset.note === 'shopping', 3000));
  const ch0 = await page.evaluate(() => [...document.querySelectorAll('.fn-check-item')].map(i => (i.classList.contains('is-checked') ? '+' : '-') + i.textContent).join(','));
  await tapSel(page, cdp, '.fn-check-item:nth-child(4)');
  await H.sleep(150);
  const ch1 = await page.evaluate(() => document.querySelectorAll('.fn-check-item')[3].classList.contains('is-checked'));
  check('checklist toggle', ch0 === '+mleko,+jajka,+woda gazowana,-kurczak,-banany,-kawa ziarnista,-masło,-chleb' && ch1 === true, { ch0, ch1 });
  if (dir) await H.shot(page, path.join(dir, 'lc-shopping.png'));
  for (const id of ['hours', 'pubcrawl', 'animals']) {
    await tapSel(page, cdp, '#fn-note-back');
    await waitFor(page, () => document.documentElement.dataset.nview === 'list', 3000);
    await tapSel(page, cdp, `.fn-nrow[data-note="${id}"]`);
    const okv = await waitFor(page, i => document.documentElement.dataset.note === i, 3000, id);
    const info = await page.evaluate(() => document.getElementById('fn-notes-date').textContent + ' | ' + document.getElementById('fn-notes-title').textContent + ' | ' + document.getElementById('fn-note-body').innerText.replace(/\n+/g, ' / ').slice(0, 90));
    console.log(id + ': ' + info);
    check(id + ' open', okv, info);
    if (dir) await H.shot(page, path.join(dir, 'lc-' + id + '.png'));
  }
  await tapSel(page, cdp, '#fn-note-back');
  await waitFor(page, () => document.documentElement.dataset.nview === 'list', 3000);
  await tapSel(page, cdp, '#fn-nlist-back');
  check('Foldery -> home p0 reset', await waitFor(page, () => { const s = window.FN.state(); return s.screen === 'home' && s.page === 0 && s.number === null && s.nview === null; }, 3000));
  check('no console errors', errors.length === 0, errors);
  console.log('\nOK ' + ok.length + ', BAD ' + bad.length + (bad.length ? '\n  ' + bad.join('\n  ') : ''));
  await browser.close();
  process.exit(bad.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
