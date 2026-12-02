/* icons-mini.js - folder mini icons for window.FN_ICONS (CONTRACT_v11 section 1).
   18 small "third-party app" tiles shown only inside home-screen folders (13px mini tiles, 3x3):
   Finanse = fin*, Podroze = trv*. Full-bleed 120x120 squares (the core clips them), every id is
   prefixed with "<key>-". Original artwork: one bold glyph on a saturated tile so it reads at 13px.
   Holes are even-odd cut-outs or shapes painted with the tile gradient itself (userSpaceOnUse, so
   they match the background exactly). */
(function () {
  'use strict';
  var I = window.FN_ICONS = window.FN_ICONS || {};
  var H = 'fill="url(#K-bg)"';      // paint = tile colour (a "hole")
  var HS = 'stroke="url(#K-bg)"';   // stroke = tile colour
  // k: key, t/b: tile gradient top/bottom, g: glyph markup (#K- = id prefix), dark: dark glyph on a light tile
  function tile(k, t, b, g, dark) {
    var p = k + '-';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs>' +
      '<linearGradient id="' + p + 'bg" gradientUnits="userSpaceOnUse" x2="0" y2="120"><stop stop-color="' + t + '"/><stop offset="1" stop-color="' + b + '"/></linearGradient>' +
      '<linearGradient id="' + p + 'w" gradientUnits="userSpaceOnUse" y1="20" x2="0" y2="100"><stop stop-color="' + (dark ? '#3A3324' : '#fff') + '"/><stop offset="1" stop-color="' + (dark ? '#1C180F' : '#E6EAF2') + '"/></linearGradient>' +
      '<filter id="' + p + 'sh" filterUnits="userSpaceOnUse" x="0" y="0" width="120" height="120" color-interpolation-filters="sRGB"><feGaussianBlur in="SourceAlpha" stdDeviation="1.5"/><feOffset dy="1.5" result="o"/><feFlood flood-opacity="' + (dark ? '.12' : '.22') + '"/><feComposite in2="o" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>' +
      '<rect width="120" height="120" fill="url(#' + p + 'bg)"/>' +
      '<g fill="url(#' + p + 'w)" stroke="url(#' + p + 'w)" stroke-width="0" stroke-linecap="round" stroke-linejoin="round" filter="url(#' + p + 'sh)">' +
      g.replace(/#K-/g, '#' + p) + '</g></svg>';
  }

  /* ---------- Finanse ---------- */
  // bank building: pediment, three columns, base
  I.finBank = tile('finBank', '#3563D1', '#1A3384',
    '<path d="M60 23L95 42.5V48H25v-5.5z" stroke-width="4"/><circle cx="60" cy="38" r="4.5" ' + H + '/>' +
    '<rect x="29" y="54" width="12" height="26" rx="2"/><rect x="54" y="54" width="12" height="26" rx="2"/><rect x="79" y="54" width="12" height="26" rx="2"/>' +
    '<rect x="23" y="85" width="74" height="11" rx="3"/>');

  // payment card with a magnetic stripe
  I.finCard = tile('finCard', '#22CDBA', '#0A8B80',
    '<path d="M31 33h58a9 9 0 0 1 9 9v2H22v-2a9 9 0 0 1 9-9z"/>' +
    '<path fill-rule="evenodd" d="M22 55h76v23a9 9 0 0 1-9 9H31a9 9 0 0 1-9-9zM36 67.5a3.5 3.5 0 0 0 0 7h16a3.5 3.5 0 0 0 0-7z"/>');

  // stack of coins + one coin in front
  I.finCoins = tile('finCoins', '#FFB23E', '#F2760A',
    '<ellipse cx="48" cy="33" rx="22" ry="8"/>' +
    '<path d="M26 38v8a22 8 0 0 0 44 0v-8a22 8 0 0 1-44 0zM26 50v8a22 8 0 0 0 44 0v-8a22 8 0 0 1-44 0zM26 62v8a22 8 0 0 0 44 0v-8a22 8 0 0 1-44 0z"/>' +
    '<circle cx="74" cy="70" r="21" ' + HS + ' stroke-width="5"/><circle cx="74" cy="70" r="11.5" fill="none" ' + HS + ' stroke-width="3.5"/>');

  // rising bars + trend arrow
  I.finChart = tile('finChart', '#46D96E', '#13A03D',
    '<rect x="35" y="68" width="14" height="27" rx="3"/><rect x="58" y="57" width="14" height="38" rx="3"/><rect x="81" y="48" width="14" height="47" rx="3"/>' +
    '<path d="M27 60L90 27M78.4 24L90 27l-4.2 11.3" fill="none" stroke-width="9"/>');

  // piggy bank facing right (body, snout, ear, legs, tail, slot, eye)
  I.finPiggy = tile('finPiggy', '#FF7DB0', '#E8387D',
    '<g transform="matrix(.92 0 0 .92 7.6 5.3)"><ellipse cx="55" cy="62" rx="31" ry="24"/><rect x="82" y="53" width="14" height="17" rx="5"/>' +
    '<path d="M63 43L70.5 27.5L79 46z" stroke-width="5"/><rect x="33" y="76" width="12" height="18" rx="4"/><rect x="63" y="76" width="12" height="18" rx="4"/>' +
    '<path d="M25 59c-6 0-9-5-5-9" fill="none" stroke-width="4.5"/>' +
    '<rect x="45" y="45" width="19" height="5.5" rx="2.75" ' + H + '/><circle cx="77" cy="55" r="3.5" ' + H + '/></g>');

  // receipt with a torn zigzag edge and text lines
  I.finReceipt = tile('finReceipt', '#9C74FF', '#5F35D6',
    '<path fill-rule="evenodd" d="M34 20h52a4 4 0 0 1 4 4v72l-10-8-10 8-10-8-10 8-10-8-10 8V24a4 4 0 0 1 4-4z' +
    'M46.5 33a3.5 3.5 0 0 0 0 7h27a3.5 3.5 0 0 0 0-7zM46.5 47a3.5 3.5 0 0 0 0 7h27a3.5 3.5 0 0 0 0-7zM46.5 61a3.5 3.5 0 0 0 0 7h13a3.5 3.5 0 0 0 0-7z"/>');

  // percent sign
  I.finPercent = tile('finPercent', '#FF6C5F', '#DE281D',
    '<g fill="none"><circle cx="39" cy="39" r="10.5" stroke-width="9"/><circle cx="81" cy="81" r="10.5" stroke-width="9"/><path d="M81 30L39 90" stroke-width="10"/></g>');

  // exchange: two curved arrows chasing each other
  I.finExchange = tile('finExchange', '#52C7FF', '#0A8BE4',
    '<path d="M33.7 50.4A28 28 0 0 1 81.4 42M86.3 69.6A28 28 0 0 1 38.6 78" fill="none" stroke-width="10"/>' +
    '<path d="M90.6 34.3L89.8 52L72.2 49.7zM29.4 85.7L30.2 68L47.8 70.3z" stroke-width="3"/>');

  // safe: dark body on gold, door outline, dial, handle, feet
  I.finSafe = tile('finSafe', '#FFDD5E', '#F4B60C',
    '<rect x="24" y="22" width="72" height="66" rx="10"/><rect x="31" y="84" width="13" height="10" rx="3"/><rect x="76" y="84" width="13" height="10" rx="3"/>' +
    '<g fill="none" ' + HS + '><rect x="31.5" y="29.5" width="57" height="51" rx="5" stroke-width="3"/><circle cx="56" cy="55" r="12" stroke-width="6"/><path d="M56 45v20M46 55h20" stroke-width="4"/></g>' +
    '<rect x="78" y="45" width="5.5" height="20" rx="2.75" ' + H + '/>', true);

  /* ---------- Podroze ---------- */
  // airplane, top view, flying up-right
  I.trvPlane = tile('trvPlane', '#5CCBFF', '#1288EA',
    '<path transform="translate(3.2 -3.2) rotate(45 60 60)" stroke-width="3" d="M60 16c4.4 0 7 5 7 10v21l31 18v9l-31-8v17l9 7v7l-16-4-16 4v-7l9-7v-17l-31 8v-9l31-18v-21c0-5 2.6-10 7-10z"/>');

  // train front: windshield, two lights, rails
  I.trvTrain = tile('trvTrain', '#FF6459', '#D6261C',
    '<path fill-rule="evenodd" d="M43 20h34a15 15 0 0 1 15 15v35a10 10 0 0 1-10 10H38a10 10 0 0 1-10-10V35a15 15 0 0 1 15-15z' +
    'M42 31a4 4 0 0 0-4 4v15a4 4 0 0 0 4 4h36a4 4 0 0 0 4-4V35a4 4 0 0 0-4-4zM42.5 61.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11zM77.5 61.5a5.5 5.5 0 1 0 0 11a5.5 5.5 0 1 0 0-11z"/>' +
    '<path d="M44 84l-8 10M76 84l8 10" fill="none" stroke-width="7"/>');

  // hotel: bed with a sleeper and blanket
  I.trvHotel = tile('trvHotel', '#B575FF', '#7A33DF',
    '<path d="M22 33a5.5 5.5 0 0 1 11 0v39h25V52a6 6 0 0 1 6-6h22a12 12 0 0 1 12 12v32a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4v-6H33v6a4 4 0 0 1-4 4h-3a4 4 0 0 1-4-4z"/>' +
    '<circle cx="45.5" cy="58" r="9"/>');

  // rolling suitcase: handle, body with two straps, wheels
  I.trvSuitcase = tile('trvSuitcase', '#FFAF3F', '#EF6A0B',
    '<path d="M48 36V27a3 3 0 0 1 3-3h18a3 3 0 0 1 3 3v9" fill="none" stroke-width="7"/>' +
    '<path fill-rule="evenodd" d="M40 36h40a10 10 0 0 1 10 10v30a10 10 0 0 1-10 10H40a10 10 0 0 1-10-10V46a10 10 0 0 1 10-10z' +
    'M47 45a3 3 0 0 0-3 3v26a3 3 0 0 0 6 0V48a3 3 0 0 0-3-3zM73 45a3 3 0 0 0-3 3v26a3 3 0 0 0 6 0V48a3 3 0 0 0-3-3z"/>' +
    '<circle cx="43" cy="91" r="5.5"/><circle cx="77" cy="91" r="5.5"/>');

  // passport: booklet with a globe emblem and a text bar
  I.trvPassport = tile('trvPassport', '#365FCB', '#192F7C',
    '<rect x="33" y="21" width="54" height="76" rx="8"/>' +
    '<g fill="none" ' + HS + ' stroke-width="4"><circle cx="60" cy="52" r="15" stroke-width="5.5"/><ellipse cx="60" cy="52" rx="6.5" ry="15"/><path d="M45 52h30"/><path d="M47 80h26" stroke-width="6"/></g>');

  // map pin
  I.trvPin = tile('trvPin', '#FF72A6', '#E1306F',
    '<path fill-rule="evenodd" d="M60 97S34 71 34 46a26 26 0 0 1 52 0c0 25-26 51-26 51zM60 36a10 10 0 1 0 0 20a10 10 0 1 0 0-20z"/>');

  // ticket: stub notches, perforation, star
  I.trvTicket = tile('trvTicket', '#48D874', '#119E3D',
    '<path fill-rule="evenodd" d="M28 36H69a7 7 0 0 0 14 0H92a6 6 0 0 1 6 6V78a6 6 0 0 1-6 6H83a7 7 0 0 0-14 0H28a6 6 0 0 1-6-6V42a6 6 0 0 1 6-6z' +
    'M73.5 47h5v6h-5zM73.5 57h5v6h-5zM73.5 67h5v6h-5zM46 48L48.9 56L57.4 56.3L50.8 61.5L53.1 69.7L46 65L38.9 69.7L41.2 61.5L34.6 56.3L43.1 56z"/>');

  // car front: dark glyph on gold (cabin + windshield, body, lights, grille, wheels, mirrors)
  I.trvCar = tile('trvCar', '#FFDB52', '#F5B400',
    '<path fill-rule="evenodd" d="M46 26h28c2.6 0 4.9 1.7 5.7 4.1L87 52H33l7.3-21.9C41.1 27.7 43.4 26 46 26zM48 33h24l4.5 15h-33z"/>' +
    '<rect x="22" y="50" width="76" height="30" rx="10"/><rect x="27" y="76" width="15" height="16" rx="4"/><rect x="78" y="76" width="15" height="16" rx="4"/>' +
    '<rect x="23" y="42" width="12" height="7" rx="3.5"/><rect x="85" y="42" width="12" height="7" rx="3.5"/>' +
    '<circle cx="35" cy="64" r="6.5" ' + H + '/><circle cx="85" cy="64" r="6.5" ' + H + '/><rect x="47" y="67" width="26" height="6" rx="3" ' + H + '/>', true);

  // globe: outline, meridian, two parallels
  I.trvGlobe = tile('trvGlobe', '#2AD2C0', '#0A9286',
    '<g fill="none"><circle cx="60" cy="60" r="31" stroke-width="8"/><ellipse cx="60" cy="60" rx="12.5" ry="31" stroke-width="6"/><path d="M33 48h54M33 72h54" stroke-width="6"/></g>');
})();
