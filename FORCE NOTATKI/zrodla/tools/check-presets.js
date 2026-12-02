// Validates parts/presets.js against CONTRACT 4.2. Usage: node tools/check-presets.js [path]
'use strict';
const fs = require('fs'), vm = require('vm'), path = require('path');
const file = process.argv[2] || path.join(__dirname, '..', 'parts', 'presets.js');
const win = {}; vm.runInNewContext(fs.readFileSync(file, 'utf8'), { window: win });
const P = win.FN_PRESETS, errs = [], coll = new Intl.Collator('pl');
const IDS = ['miasta', 'filmy', 'karty', 'przedmioty', 'zwierzeta'];
const NAMES = ['Miasta świata', 'Filmy i seriale', 'Karty do gry', 'Przedmioty', 'Zwierzęta'];
const PICTO = /[\p{Extended_Pictographic}️]/u;
const RANKS = ['As', 'Król', 'Dama', 'Walet', '10', '9', '8', '7', '6', '5', '4', '3', '2'], SUITS = ['pik', 'kier', 'karo', 'trefl'];
const CARDS = new Set(); SUITS.forEach(s => RANKS.forEach(r => CARDS.add(r + ' ' + s)));
if (!Array.isArray(P) || P.length !== 5) errs.push('FN_PRESETS must be an array of 5');
(P || []).forEach((p, i) => {
  const tag = p.id || ('#' + i);
  if (p.id !== IDS[i]) errs.push(tag + ': id should be ' + IDS[i]);
  if (p.name !== NAMES[i]) errs.push(tag + ': name should be ' + NAMES[i]);
  if (!p.title || typeof p.title !== 'string') errs.push(tag + ': missing title');
  const items = Array.isArray(p.items) ? p.items : [];
  if (items.length !== 100) errs.push(tag + ': items must be exactly 100 (got ' + items.length + ')');
  items.forEach((s, j) => {
    if (typeof s !== 'string' || !s.trim() || s !== s.trim()) errs.push(tag + '[' + j + ']: empty/untrimmed');
    else {
      if (s.length > 28) errs.push(tag + '[' + j + ']: too long "' + s + '"');
      if (PICTO.test(s)) errs.push(tag + '[' + j + ']: pictographic char');
    }
  });
  if (!items.includes(p.force)) errs.push(tag + ': force "' + p.force + '" not in items');
  const counts = new Map(); items.forEach(s => { const k = String(s).toLocaleLowerCase('pl'); counts.set(k, (counts.get(k) || 0) + 1); });
  if (p.id === 'karty') {
    items.forEach(s => { if (!CARDS.has(s)) errs.push('karty: invalid card "' + s + '"'); });
    counts.forEach((c, k) => { if (c > 2) errs.push('karty: "' + k + '" appears ' + c + 'x'); });
  } else counts.forEach((c, k) => { if (c > 1) errs.push(tag + ': duplicate "' + k + '"'); });
  let run = 1, best = 1;
  for (let j = 1; j < items.length; j++) { run = coll.compare(items[j - 1], items[j]) < 0 ? run + 1 : 1; best = Math.max(best, run); }
  if (best >= 6) errs.push(tag + ': sorted run of ' + best);
});
if (errs.length) { console.log('PRESETS FAIL\n  ' + errs.join('\n  ')); process.exit(1); }
console.log('PRESETS OK: ' + P.map(p => p.id + '(' + p.items.length + ', force ' + p.force + ')').join(', '));
