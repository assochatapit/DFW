// Reusable headless mobile test harness (puppeteer-core + installed Chrome/Edge).
// Usage: const H = require('./harness'); const {browser, page, cdp} = await H.launch(); ...
const puppeteer = require('puppeteer-core');
const path = require('path');
const fs = require('fs');

const CHROME = fs.existsSync('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe')
  ? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe'
  : 'C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe';

const DEVICES = {
  iphone15: { width: 393, height: 852, deviceScaleFactor: 3, isMobile: true, hasTouch: true },
  iphoneSE: { width: 375, height: 667, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
  pixel7:   { width: 412, height: 915, deviceScaleFactor: 2.625, isMobile: true, hasTouch: true },
};
const UA_IOS = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';

function fileUrl(p) { return require('url').pathToFileURL(path.resolve(p)).href; }

async function launch(opts = {}) {
  const device = DEVICES[opts.device || 'iphone15'];
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu-sandbox', '--hide-scrollbars', '--force-color-profile=srgb', '--allow-file-access-from-files'],
    defaultViewport: device,
  });
  const page = await browser.newPage();
  await page.setUserAgent(opts.ua || UA_IOS);
  const cdp = await page.createCDPSession();
  const errors = [];
  page.on('pageerror', e => errors.push('pageerror: ' + (e && e.message)));
  page.on('console', m => { if (m.type() === 'error') errors.push('console.error: ' + m.text()); });
  if (opts.url) await page.goto(opts.url, { waitUntil: 'load' });
  if (opts.clearStorage) { await page.evaluate(() => { try { localStorage.clear(); } catch (e) {} }); await page.reload({ waitUntil: 'load' }); }
  return { browser, page, cdp, errors, device };
}

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function touch(cdp, type, x, y) {
  await cdp.send('Input.dispatchTouchEvent', {
    type, touchPoints: type === 'touchEnd' ? [] : [{ x, y, radiusX: 4, radiusY: 4, force: 1, id: 1 }],
  });
}

// Real finger swipe: touchStart at (x1,y1), N touchMoves, touchEnd. durationMs total.
async function swipe(cdp, x1, y1, x2, y2, { steps = 12, durationMs = 220 } = {}) {
  await touch(cdp, 'touchStart', x1, y1);
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    await sleep(durationMs / steps);
    await touch(cdp, 'touchMove', x1 + (x2 - x1) * t, y1 + (y2 - y1) * t);
  }
  await touch(cdp, 'touchEnd', x2, y2);
}

async function tap(cdp, x, y, holdMs = 60) {
  await touch(cdp, 'touchStart', x, y);
  await sleep(holdMs);
  await touch(cdp, 'touchEnd', x, y);
}

async function longPress(cdp, x, y, ms = 1400) { return tap(cdp, x, y, ms); }

async function shot(page, file, opts = {}) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  await page.screenshot({ path: file, ...opts });
  return file;
}

// Center of an element (CSS px) by selector, or null.
async function center(page, selector) {
  return page.evaluate(sel => {
    const el = document.querySelector(sel); if (!el) return null;
    const r = el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, w: r.width, h: r.height };
  }, selector);
}

module.exports = { launch, swipe, tap, longPress, shot, center, sleep, touch, fileUrl, DEVICES, CHROME };
