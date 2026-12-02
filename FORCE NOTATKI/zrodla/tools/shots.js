'use strict';
// FORCE NOTATKI - standard screenshot set (every device session starts with fresh storage), v1.1 contract
// (CONTRACT.md + CONTRACT_v11.md): Notes opens on the list view, the force list is the "main" note.
// Usage: node shots.js <path/to/index.html> <outDir>
// Produces 01..25 PNGs (iPhone 15 at 3x unless the name says otherwise) and prints the file list.
// A step that cannot be completed is reported as WARN and the script exits 1 after producing the rest.
const fs = require('fs');
const path = require('path');
const H = require(path.join(__dirname, 'harness.js'));
const { qaLib, poll, UA_IOS, UA_ANDROID, DESKTOP } = require(path.join(__dirname, 'e2e.js'));

const [TARGET, OUTDIR] = process.argv.slice(2);
if (!TARGET || !OUTDIR || !fs.existsSync(TARGET)) {
  console.error('usage: node shots.js <path/to/index.html> <outDir>');
  process.exit(2);
}
const URL_ = H.fileUrl(TARGET);
let browser = null;
const made = [];
const problems = [];

async function session(device) {
  const dev = device === 'desktop' ? DESKTOP : H.DEVICES[device];
  const ctx = await browser.createBrowserContext();
  const page = await ctx.newPage();
  await page.setViewport(dev);
  if (device !== 'desktop') await page.setUserAgent(device === 'pixel7' ? UA_ANDROID : UA_IOS);
  const cdp = await page.createCDPSession();
  const s = { ctx, page, cdp, dev, device, vw: dev.width, vh: dev.height, errors: [], base0: 0 };
  page.on('pageerror', e => s.errors.push('pageerror: ' + (e && e.message ? e.message : e)));
  page.on('console', m => { if (m.type() === 'error') s.errors.push('console.error: ' + m.text()); });
  page.on('dialog', d => { d.dismiss().catch(() => {}); });
  await page.evaluateOnNewDocument(qaLib);
  await page.goto(URL_, { waitUntil: 'load' });
  await ready(s);
  return s;
}
async function ready(s) {
  const r = await poll(s.page, () => !!(window.FN && typeof window.FN.state === 'function' && document.getElementById('fn-home') &&
    document.querySelectorAll('.fn-page .fn-app').length >= 24), v => v === true, 6000);
  if (!r.ok) throw new Error('app not ready (window.FN.state / #fn-home / 24 icons missing)');
  await s.page.evaluate(() => new Promise(res => requestAnimationFrame(() => requestAnimationFrame(res))));
  await H.sleep(700); // widgets, badges and battery settle
  const off = await s.page.evaluate(() => __qa.homeOff(0));
  s.base0 = typeof off === 'number' ? off : 0;
}
async function done(s) {
  if (!s) return;
  if (s.errors.length) console.log(`WARN ${s.device}: ${s.errors.length} console/page error(s): ${s.errors.slice(0, 3).join(' | ')}`);
  try { await s.ctx.close(); } catch (e) { /* ignore */ }
}
async function step(name, fn) {
  try { await fn(); } catch (e) { problems.push(`${name}: ${e.message}`); console.log(`WARN ${name}: ${e.message}`); }
}
async function shot(s, name) {
  const file = path.join(OUTDIR, name);
  await s.page.screenshot({ path: file });
  made.push(file);
}
const st = s => s.page.evaluate(() => __qa.st());
const rectOf = (s, sel) => s.page.evaluate(sel => __qa.r(sel), sel);
const iconRect = (s, pg, pos) => s.page.evaluate((pg, pos) => __qa.r(__qa.icon(pg, pos)), pg, pos);

async function settle(s, pg, timeout = 3000) {
  let prev = null;
  const res = await poll(s.page, pg => { const z = __qa.st(); return { page: z && z.page, off: __qa.homeOff(pg) }; }, v => {
    const ok = v.page === pg && typeof v.off === 'number' && Math.abs(v.off - s.base0) < 1 && prev !== null && Math.abs(prev - v.off) < 0.25;
    prev = v.off; return ok;
  }, timeout, pg);
  if (!res.ok) throw new Error(`pager did not rest on page index ${pg} (state ${JSON.stringify(res.v)})`);
}
async function swipeFrom(s, pg, pos) {
  const r = await iconRect(s, pg, pos);
  if (!r) throw new Error(`icon page ${pg} pos ${pos} missing`);
  await H.swipe(s.cdp, r.cx, r.cy, Math.max(2, r.cx - 200), r.cy, { steps: 12, durationMs: 200 });
}
async function enter(s, a, b) { await swipeFrom(s, 0, a); await settle(s, 1); await swipeFrom(s, 1, b); await settle(s, 2); }
async function waitScreen(s, screen, timeout = 3000) {
  let prev = null;
  const r = await poll(s.page, () => { const n = document.getElementById('fn-notes'); return { z: __qa.st(), r: __qa.r(n), anims: __qa.anims() }; }, v => {
    const ok = v.z && v.z.screen === screen && v.z.ds === screen && v.anims === 0 && prev && v.r && Math.abs(prev.w - v.r.w) < 0.3 && Math.abs(prev.x - v.r.x) < 0.3;
    prev = v.r; return ok;
  }, timeout);
  if (!r.ok) throw new Error(`screen "${screen}" not reached (${JSON.stringify(r.v && r.v.z)})`);
}
// Notes view 'list' (#fn-nlist) or 'note' (#fn-note, html[data-note] = note) open, in place and not animating
async function waitView(s, view, note, timeout = 3000) {
  let prev = null;
  const r = await poll(s.page, view => __qa.view(view), v => {
    const z = v.z;
    const ok = !!z && z.screen === 'notes' && z.nview === view && (view === 'list' ? z.note === null : z.note === note) && v.anims === 0 &&
      typeof v.vdx === 'number' && Math.abs(v.vdx) < 1.5 && !!prev && Math.abs(prev.vdx - v.vdx) < 0.3;
    prev = typeof v.vdx === 'number' ? v : null; return ok;
  }, timeout, view);
  if (!r.ok) throw new Error(`Notes ${view}${note ? ' "' + note + '"' : ''} not reached (state ${JSON.stringify(r.v && r.v.z)}, x-offset ${r.v && r.v.vdx})`);
}
async function tapNotes(s) {
  const r = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'notes')));
  if (!r) throw new Error('notes icon missing');
  await H.tap(s.cdp, r.cx, r.cy, 50);
}
// Notes icon -> list view
async function openList(s) { await tapNotes(s); await waitScreen(s, 'notes'); await waitView(s, 'list'); }
async function openRow(s, id) { await tapEl(s, `#fn-nlist .fn-nrow[data-note="${id}"]`); await waitView(s, 'note', id); }
async function backToList(s) { await tapEl(s, '#fn-note-back'); await waitView(s, 'list'); }
// from anywhere in Notes back to home (note -> list -> Foldery)
async function leaveNotes(s) {
  const z = await st(s);
  if (!z || z.screen !== 'notes') return;
  if (z.nview === 'note') await backToList(s);
  await tapEl(s, '#fn-nlist-back'); await waitScreen(s, 'home');
}
async function waitSecret(s, open, timeout = 3000) {
  let prev = null;
  const r = await poll(s.page, () => ({ z: __qa.st(), r: __qa.r('#fn-secret'), anims: __qa.anims() }), v => {
    const ok = v.z && v.z.secretOpen === open && v.anims === 0 && (!open || (prev && v.r && Math.abs(prev.y - v.r.y) < 0.3));
    prev = v.r; return ok;
  }, timeout);
  if (!r.ok) throw new Error(`secret menu did not ${open ? 'open' : 'close'}`);
}
// open the menu from home: three quick taps on #fn-sb-hot, falling back to holding #fn-dots
async function openMenu(s) {
  try {
    const h = await rectOf(s, '#fn-sb-hot'); if (!h) throw new Error('#fn-sb-hot missing');
    for (let i = 0; i < 3; i++) { await H.tap(s.cdp, h.cx, h.cy, 50); if (i < 2) await H.sleep(150); }
    await waitSecret(s, true, 1500);
  } catch (e) {
    const d = await rectOf(s, '#fn-dots'); if (!d) throw new Error('#fn-dots missing');
    await H.longPress(s.cdp, d.cx, d.cy, 1600); await waitSecret(s, true);
  }
}
async function tapEl(s, sel) {
  await s.page.evaluate(sel => { const el = document.querySelector(sel); if (el) el.scrollIntoView({ block: 'center', behavior: 'instant' }); }, sel);
  const r = await rectOf(s, sel);
  if (!r) throw new Error(`${sel} missing`);
  await H.tap(s.cdp, r.cx, r.cy, 50);
}
async function setCheck(s, sel, want) {
  const ok = await s.page.evaluate((sel, want) => { const el = document.querySelector(sel); if (!el) return false; if (el.checked !== want) el.click(); return el.checked === want; }, sel, want);
  if (!ok) throw new Error(`could not set ${sel} to ${want}`);
}
async function setSelectText(s, sel, text) {
  const ok = await s.page.evaluate((sel, text) => {
    const el = document.querySelector(sel); if (!el) return false;
    const o = [...el.options].find(x => x.textContent.trim().toLowerCase() === text.toLowerCase()); if (!o) return false;
    el.value = o.value; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); return true;
  }, sel, text);
  if (!ok) throw new Error(`could not select "${text}" in ${sel}`);
}
const scrollList = (s, how) => s.page.evaluate(how => {
  const box = __qa.scrollBox('#fn-notes-list'); if (!box) return false;
  if (how === 'top') box.scrollTop = 0;
  else if (how === 'bottom') box.scrollTop = box.scrollHeight;
  else { const li = document.querySelectorAll('#fn-notes-list li.fn-row')[how - 1]; if (!li) return false; const r = li.getBoundingClientRect(); box.scrollTop += (r.top + r.height / 2) - innerHeight / 2; }
  return true;
}, how);

async function main() {
  fs.mkdirSync(OUTDIR, { recursive: true });
  const L0 = await H.launch({ device: 'iphone15' });
  browser = L0.browser;
  try { await L0.page.close(); } catch (e) { /* ignore */ }

  // ---- iPhone 15, fresh storage: home pages, mid-swipe, main note, secret menu, training
  let s = null;
  await step('session iphone15', async () => { s = await session('iphone15'); });
  if (s) {
    await step('01-home-p1', () => shot(s, '01-home-p1.png'));
    await step('02-home-p2', async () => { await swipeFrom(s, 0, 6); await settle(s, 1); await H.sleep(200); await shot(s, '02-home-p2.png'); });
    await step('03-home-p3', async () => { await swipeFrom(s, 1, 6); await settle(s, 2); await H.sleep(200); await shot(s, '03-home-p3.png'); });
    await step('04-midswipe', async () => {
      await s.page.reload({ waitUntil: 'load' }); await ready(s);
      const r = await iconRect(s, 0, 8); const x0 = r.cx, x1 = r.cx - s.vw / 2;
      await H.touch(s.cdp, 'touchStart', x0, r.cy);
      for (let i = 1; i <= 10; i++) { await H.sleep(16); await H.touch(s.cdp, 'touchMove', x0 + (x1 - x0) * i / 10, r.cy); }
      let prev = null;
      const off = await poll(s.page, () => __qa.homeOff(0), v => { const ok = prev !== null && Math.abs(v - prev) < 0.2; prev = v; return ok; }, 800);
      const z = await st(s);
      console.log(`04-midswipe: finger moved ${Math.round(x1 - x0)}px, page offset ${Math.round(off.v - s.base0)}px (half page = ${-s.vw / 2}px), state page ${z && z.page}`);
      await shot(s, '04-midswipe.png');
      await H.touch(s.cdp, 'touchEnd', x1, r.cy);
      await settle(s, 1);
    });
    await step('05-notes-42-top', async () => {
      await s.page.reload({ waitUntil: 'load' }); await ready(s);
      await enter(s, 4, 2); await openList(s); await openRow(s, 'main'); await H.sleep(150);
      await shot(s, '05-notes-42-top.png');
    });
    await step('06-notes-42-row', async () => { if (!(await scrollList(s, 42))) throw new Error('main note list not scrollable'); await H.sleep(350); await shot(s, '06-notes-42-row.png'); });
    await step('07-notes-bottom', async () => { if (!(await scrollList(s, 'bottom'))) throw new Error('main note list not scrollable'); await H.sleep(350); await shot(s, '07-notes-bottom.png'); });
    await step('08-secret-top', async () => {
      await scrollList(s, 'top'); await H.sleep(150);
      const r = await rectOf(s, '#fn-notes-done'); if (!r) throw new Error('#fn-notes-done missing');
      await H.longPress(s.cdp, r.cx, r.cy, 1300); await waitSecret(s, true); await H.sleep(150);
      await shot(s, '08-secret-top.png');
    });
    await step('09-secret-bottom', async () => {
      const ok = await s.page.evaluate(() => {
        const sec = document.getElementById('fn-secret'); if (!sec) return 'no #fn-secret';
        const box = [sec, ...sec.querySelectorAll('*')].find(e => /(auto|scroll)/.test(getComputedStyle(e).overflowY) && e.scrollHeight > e.clientHeight + 1);
        if (box) box.scrollTop = box.scrollHeight;
        return 'ok';
      });
      if (ok !== 'ok') throw new Error(ok);
      await H.sleep(300); await shot(s, '09-secret-bottom.png');
    });
    await step('10-training-p1', async () => {
      await setCheck(s, '#fn-set-training', true);
      await tapEl(s, '#fn-secret-close'); await waitSecret(s, false);
      await leaveNotes(s);
      await settle(s, 0); await H.sleep(300);
      await shot(s, '10-training-p1.png');
    });
  }
  await done(s); s = null;

  // ---- iPhone 15, fresh storage: Notes list, the four other notes, home page 2 (folders + badges)
  await step('session notes', async () => { s = await session('iphone15'); });
  if (s) {
    await step('16-nlist', async () => { await enter(s, 4, 2); await openList(s); await H.sleep(150); await shot(s, '16-nlist.png'); });
    for (const [id, name] of [['shopping', '17-note-shopping.png'], ['hours', '18-note-hours.png'], ['pubcrawl', '19-note-pubcrawl.png'], ['animals', '20-note-animals.png']]) {
      await step(name, async () => {
        const z = await st(s);
        if (!z || z.screen !== 'notes') throw new Error(`Notes is not open (${JSON.stringify(z)})`);
        if (z.nview === 'note') await backToList(s);
        await openRow(s, id); await H.sleep(150); await shot(s, name);
        await backToList(s);
      });
    }
    await step('21-home-p2', async () => {
      await leaveNotes(s);
      await settle(s, 0); await swipeFrom(s, 0, 6); await settle(s, 1); await H.sleep(250);
      await shot(s, '21-home-p2.png');
    });
  }
  await done(s); s = null;

  // ---- iPhone 15, fresh storage: dark main note
  await step('13-notes-dark', async () => {
    s = await session('iphone15');
    await openMenu(s);
    await setSelectText(s, '#fn-set-theme', 'Ciemny');
    await tapEl(s, '#fn-secret-close'); await waitSecret(s, false); await settle(s, 0);
    await enter(s, 4, 2); await openList(s); await openRow(s, 'main'); await H.sleep(150);
    await shot(s, '13-notes-dark.png');
  });
  await done(s); s = null;

  // ---- iPhone 15, fresh storage: Notes opening animation ~150ms after the tap
  await step('14-notes-opening', async () => {
    s = await session('iphone15');
    await enter(s, 4, 2);
    const r = await s.page.evaluate(() => __qa.r(__qa.keyIcon(2, 'notes')));
    if (!r) throw new Error('notes icon missing');
    await H.tap(s.cdp, r.cx, r.cy, 40);
    const t0 = Date.now();
    await H.sleep(Math.max(0, 150 - (Date.now() - t0)));
    await shot(s, '14-notes-opening.png');
  });
  await done(s); s = null;

  // ---- iPhone 15, fresh storage: home page 1 with each built-in wallpaper (swatches in the secret menu)
  await step('session walls', async () => { s = await session('iphone15'); });
  if (s) {
    for (const [w, name] of [['navy', '22-wall-navy.png'], ['oled', '23-wall-oled.png'], ['aurora', '24-wall-aurora.png'], ['sunset', '25-wall-sunset.png']]) {
      await step(name, async () => {
        await openMenu(s);
        await tapEl(s, `#fn-secret button[data-wall="${w}"]`);
        const r = await poll(s.page, w => { try { return window.FN.settings().wall === w; } catch (e) { return false; } }, v => v === true, 1500, w);
        await tapEl(s, '#fn-secret-close'); await waitSecret(s, false); await settle(s, 0); await H.sleep(300);
        await shot(s, name);
        if (!r.ok) throw new Error(`settings.wall did not become "${w}" after tapping its swatch (screenshot taken anyway)`);
      });
    }
  }
  await done(s); s = null;

  // ---- other devices, fresh storage
  for (const [device, name] of [['iphoneSE', '11-se-home-p1.png'], ['pixel7', '12-pixel-home-p1.png'], ['desktop', '15-desktop.png']]) {
    await step(name, async () => { s = await session(device); await shot(s, name); });
    await done(s); s = null;
  }

  try { await browser.close(); } catch (e) { /* ignore */ }
  made.sort();
  console.log(`\n${made.length} screenshot(s) in ${path.resolve(OUTDIR)}:`);
  made.forEach(f => console.log(`  ${f}  (${(fs.statSync(f).size / 1024).toFixed(0)} KB)`));
  if (problems.length) { console.log(`\n${problems.length} step(s) failed:\n  ${problems.join('\n  ')}`); process.exit(1); }
}

main().catch(async e => {
  console.log('shots crashed: ' + (e && e.stack ? e.stack : e));
  try { if (browser) await browser.close(); } catch (x) { /* ignore */ }
  process.exit(1);
});
