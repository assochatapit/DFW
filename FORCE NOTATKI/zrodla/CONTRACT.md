# FORCE NOTATKI - build contract (single source of truth)

FN = C:/Users/adams/AppData/Local/Temp/claude/a3791bfe0ab4c44c/005e32f3-ed14-4fec-91a5-6c74968d45cc/scratchpad/fn

## 0. Product

A single-file PWA `index.html` (HTML + CSS + vanilla JS, nothing external) for a mentalist/illusionist,
launched full-screen from a phone's home screen. It shows a hyper-realistic FAKE smartphone home screen
("Cupertino minimalism / glassmorphism" look of a modern flagship phone) - but with NO trademarks,
NO company/brand names, NO logos, and NO emoji anywhere (every glyph is SVG).

The trick ("digital force bag"):
1. A spectator names a number 1-100.
2. The performer secretly enters it by WHERE their finger starts two left swipes: page 1 = tens digit,
   page 2 = units digit (icon positions 1-9 = digits 1-9, position 10 = 0, positions 11-12 = 0 too).
   `0`+`0` = 100, `0`+`7` = 7, `4`+`2` = 42.
3. On page 3 the spectator taps the Notes icon. A pixel-perfect notes app opens (zoom animation) with a
   numbered list of 100 items; at the spectator's number sits the pre-configured FORCE word (removed from
   everywhere else so it appears exactly once).
4. A hidden settings menu (localStorage) configures everything.

All user-visible text is Polish. Code comments: English or Polish, but no emoji/pictographs.

## 1. Files, build, tools

Parts directory `FN/parts/` - each agent owns exactly its file(s):

| file | owner | defines |
|---|---|---|
| `icons-p1.js` | icons agent 1 | page-1 icons (FN_ICONS keys in section 3.1) |
| `icons-p2.js` | icons agent 2 | page-2 icons (3.2) |
| `icons-p3dock.js` | icons agent 3 | page-3 + dock + launcher icons (3.3) |
| `wallpaper.js` | wallpaper agent | `window.FN_WALLPAPER` (4.1) |
| `presets.js` | presets agent | `window.FN_PRESETS` (4.2) |
| `widgets.js` | widgets agent | `window.FN_WIDGETS` (section 6) |
| `core.html` | core agent | the whole document + app logic (section 5) |

Every `.js` part is a classic script wrapped in an IIFE with `'use strict'`; it only touches its own
global, e.g. `(function(){ 'use strict'; var I = window.FN_ICONS = window.FN_ICONS || {}; I.weather = '<svg ...>'; })();`
No top-level `let/const/class` declarations (they would collide in the shared script).

`core.html` contains exactly once: `<script id="fn-assets">/*@@ASSETS@@*/</script>` placed BEFORE
`<script id="fn-core">...</script>`. Build: `node FN/build.js [--out <path>]` (default `FN/dist/index.html`;
ALWAYS pass your own `--out FN/dist-<yourname>/index.html` while developing, `FN/dist/` is reserved for the
integrator). Build inlines the parts (missing parts become comments, so the core must tolerate
absent globals with graceful placeholders) and FAILS on: emoji/pictographic chars (regex
`[\p{Extended_Pictographic}\uFE0F]` - this includes (c) (r) TM hearts/suits/check-marks/arrows like U+2194,
so never type such characters), any `</script` inside parts, any external http(s) src/href/url()/@import.
It also writes an optional `sw.js` next to the page.

Tools (Node 24, puppeteer-core 23 already installed in `FN/tools/node_modules`):
- `FN/tools/harness.js` - `launch({url, device:'iphone15'|'iphoneSE'|'pixel7', clearStorage})` returns
  `{browser, page, cdp, errors}` (iPhone 15 = 393x852 @3x, touch, iOS UA; `errors` collects page errors and
  console.error); `swipe(cdp,x1,y1,x2,y2,{steps,durationMs})`, `tap(cdp,x,y,holdMs)`, `longPress(cdp,x,y,ms)`,
  `touch(cdp,type,x,y)` (type 'touchStart'|'touchMove'|'touchEnd'), `shot(page,file,opts)`,
  `center(page,selector)` returns `{x,y,w,h}`, `sleep(ms)`, `fileUrl(path)`. These are REAL CDP touch events (touchstart/move/end fire).
- `node FN/tools/sheet.js <out.png> <part.js>...` - icon validator + contact sheet (60px on dark and light
  backgrounds + 170px detail; the clock gets preview hands). Exit 2 on validation errors.
- `node FN/tools/preview.js <file.html> <out.png> [device] [--full] [--wait ms]` - screenshot any local page.
- Screenshots: use the Read tool on a PNG to SEE it. Look at your own output critically and iterate.
Run node scripts from `FN/tools` (so `require('./harness')` resolves) or require it by absolute path.

## 2. Global rules (everyone)

- No network at runtime: no CDN, web fonts, remote images, analytics.
- NO emoji / pictographic characters anywhere. NO trademarks, brand names or logos; do not replicate any
  specific company's icon artwork - original designs in that premium style.
- Font stack: `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", "Helvetica Neue", "Segoe UI", Roboto, sans-serif`;
  UI letter-spacing about -0.3px; weights 400/500/600/700 only.
- Motion curve: `cubic-bezier(0.22, 1, 0.36, 1)`.
- Target browsers: iOS Safari 15+ (incl. home-screen standalone mode), Chrome Android, desktop Chrome
  (for preview). Always add `-webkit-backdrop-filter` next to `backdrop-filter`.

## 3. Icons - `window.FN_ICONS`

Format: `FN_ICONS[key] = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">...</svg>'`
- FULL-BLEED square artwork: the background fills all 120x120 (no rounded corners, no outer shadow, no
  transparent margin). The core clips it with `border-radius: 22.5%` (60x60 px on screen) and adds
  `box-shadow: inset 0 1px 1px rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.25)`.
- The core uses each SVG as a CSS background-image data URI, but every `id` MUST still be prefixed with `<key>-`.
- Forbidden: `<text>`, `<image>`, `<foreignObject>`, `<script>`, `<style>`, external refs. Allowed: shapes, paths,
  g, defs, linear/radialGradient, clipPath, mask, light filters (feGaussianBlur, feOffset, feFlood,
  feComposite, feMerge, feColorMatrix) - max 2 filters per icon, prefer gradients for softness.
- Use double quotes inside the SVG (JS strings are single-quoted); max 1 decimal place; each icon < 9000 chars.
- STYLE GUIDE (shared by all three icon agents so the set looks like one family):
  * Lighting from the top: backgrounds are vertical (or slightly diagonal) multi-stop gradients, lighter at
    the top, about 12-20 percent lightness difference; optional soft radial highlight near the top at 8-15 percent white.
  * Glyphs optically centred, occupying about 55-68 percent of the tile; geometry on a clean grid; consistent
    stroke widths across the set (thin detail 3-4 units, main strokes 7-9 units at 120 scale) and rounded joins.
  * White glyphs get a subtle vertical gradient (#FFFFFF to about #EEF0F5) plus a very soft drop shadow
    (offset about 1.5, blur about 1.5, rgba(0,0,0,0.18)) so they look embossed, not flat.
  * Multi-colour, polished, "photographic" premium quality - avoid flat single-colour clip-art; but stay
    crisp and legible at 60 px (no hairline details under 2 units).
  * Every icon must read instantly at 60 px.
- Labels are rendered by the core, not in the SVG.

### 3.1 Page 1 - `icons-p1.js` (mnemonic digit cues REQUIRED, but the icon must still look like a normal app)
| pos | key | label | digit | design |
|---|---|---|---|---|
| 1 | `weather` | Pogoda | 1 | blue sky gradient; exactly ONE large golden sun with rays (nothing else competing) |
| 2 | `messages` | Wiadomości | 2 | vivid green gradient; TWO overlapping speech bubbles |
| 3 | `gallery` | Galeria | 3 | white background; multicolour rosette of THREE petals/discs in red, green, blue with blended overlaps |
| 4 | `camera` | Aparat | 4 | metallic graphite gradient; realistic camera body + glass lens; FOUR viewfinder corner brackets |
| 5 | `music` | Muzyka | 5 | coral-red gradient; beamed double eighth note on a FIVE-line staff |
| 6 | `maps` | Mapy | 6 | multicolour navigation map (roads, green park, water), blue navigation arrow; highlighted route curls like a 6 |
| 7 | `calendar` | Kalendarz | 7 | NOT drawn by icon agents - rendered live by the core in HTML (5.5) |
| 8 | `settings` | Ustawienia | 8 | steel gradient; precise mechanical gear with EXACTLY 8 teeth |
| 9 | `cloud` | Chmura | 9 | light-blue to white gradient; fluffy cloud with NINE subtle dots |
| 10 | `browser` | Przeglądarka | 0 | white/blue; round compass dial with graduation ticks (the ring = zero), red/white needle |
| 11 | `clock` | Zegar | (0) | black icon; white dial centred at (60,60), radius 50, hour + minute ticks; NO HANDS (core overlays live hands, centre must stay clear) |
| 12 | `wallet` | Portfel | (0) | dark icon; layered colourful payment cards (no brand marks) |

### 3.2 Page 2 - `icons-p2.js` (same zones 1-9,0; subtle count cues welcome where natural, realism first)
| pos | key | label | design hint |
|---|---|---|---|
| 1 | `translate` | Tłumacz | language/translation glyphs drawn as paths |
| 2 | `voice` | Dyktafon | dark icon, red sound waveform |
| 3 | `books` | Książki | warm orange; open book or 3 spines |
| 4 | `health` | Zdrowie | white; red/pink heart |
| 5 | `files` | Pliki | white; blue folder |
| 6 | `stocks` | Giełda | dark; line/candle chart with grid |
| 7 | `calculator` | Kalkulator | dark; keypad keys with orange operator keys |
| 8 | `measure` | Miarka | dark; ruler/level with ticks |
| 9 | `compass` | Kompas | dark; compass rose/dial |
| 10 | `contacts` | Kontakty | grey gradient; person silhouette (round head) |
| 11 | `podcasts` | Podcasty | purple gradient; broadcast rings/microphone |
| 12 | `home` | Dom | orange/yellow; white house glyph |

### 3.3 Page 3 + dock + launcher - `icons-p3dock.js`
Page 3: `notes` Notatki (white, warm yellow-gold top band, grey separator line, lines of handwriting -
ultra-realistic), `reminders` Przypomnienia, `shortcuts` Skróty, `scanner` Skaner, `radar` Radar (weather
radar), `magnifier` Lupa.
Dock (no labels): `phone` (Telefon, green, handset), `mail` (Poczta, blue, envelope), `dockMessages`
(single bubble - must look clearly different from page-1 `messages`), `dockMusic` (must look clearly
different from page-1 `music`).
Launcher: `appIcon` - the icon of the PWA itself on the performer's real home screen; neutral and
elegant, not a copy of any icon above.

## 4. Other assets

### 4.1 `window.FN_WALLPAPER = { svg: '<svg ... viewBox="0 0 1179 2556" preserveAspectRatio="xMidYMid slice">...</svg>', average: '#rrggbb' }`
Deep, multicolour abstract wallpaper in the style of modern flagship phones: smooth flowing waves/ribbons
of light. White icon labels must stay legible everywhere icons sit. No text, no logos. Cheap to render
(prefer layered gradients; at most 2 light filters). `average` = representative dark colour (used as the
page background behind it).

### 4.2 `window.FN_PRESETS = [{ id, name, title, force, items }]` in this order:
`miasta` (Miasta świata), `filmy` (Filmy i seriale), `karty` (Karty do gry), `przedmioty` (Przedmioty),
`zwierzeta` (Zwierzęta). `items`: exactly 100 non-empty trimmed Polish strings, natural shuffled order
(NEVER alphabetical or otherwise sorted - an inserted force word must not break a visible ordering);
unique case-insensitively, except `karty` = two independently shuffled 52-card decks concatenated, first 100.
`title`: natural personal note title. `force`: a good suggested force item that IS in `items`.

### 4.3 `window.FN_WIDGETS` - section 6.

## 5. Core - `core.html`

### 5.1 Head
`<meta charset="utf-8">`; viewport `width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover`;
`apple-mobile-web-app-capable`=yes; `mobile-web-app-capable`=yes; `apple-mobile-web-app-status-bar-style`=black-translucent;
`apple-mobile-web-app-title`=Pulpit; `theme-color`=#000000; `format-detection`=telephone=no; `<title>Pulpit</title>`;
`<link rel="manifest" id="fn-manifest">` and `<link rel="apple-touch-icon" id="fn-touch-icon">` filled at
runtime: manifest = `data:application/manifest+json,...` with ABSOLUTE start_url/scope (from location),
display "fullscreen", orientation "portrait", background/theme #000, icons 192+512 PNG rasterised from
`FN_ICONS.appIcon` via canvas (skip gracefully if missing). Register `./sw.js` only when protocol is http(s); swallow errors.

### 5.2 Global feel
html/body fixed to the viewport, overflow hidden, `overscroll-behavior: none`, `user-select: none`,
`-webkit-user-select: none`, `-webkit-touch-callout: none`, `-webkit-tap-highlight-color: transparent`,
`touch-action: manipulation` (the pager itself uses `touch-action: none`); block `contextmenu`,
`gesturestart`/`gesturechange` (iOS pinch), `dragstart`, `selectstart` (except inside the secret menu
inputs, which must stay editable/selectable with font-size >= 16px so iOS does not zoom).
Use `env(safe-area-inset-*)` everywhere. If the viewport is wider than 600px (desktop preview), render the
phone UI centred in a 393x852 rounded "device" frame.

### 5.3 Layout (reference iPhone 15 393x852; must adapt 320-430 wide, 568-932 tall)
- `#fn-wall` wallpaper layer (default `FN_WALLPAPER.svg` as background-image data URI, or the custom
  JPEG from localStorage; background-size cover). Never transform it during swipes.
- `#fn-statusbar` (height `max(env(safe-area-inset-top), 46px)`): left `#fn-sb-time` (15px, 600, live
  HH:MM, 24h, tabular numerals, horizontally centred in the left ~30% "ear"); right group centred in the
  right ~30% ear: signal (4 bars of rising height), Wi-Fi (3 arcs), battery (rounded frame + proportional
  fill + cap). White on the home screen, black over light Notes. `#fn-sb-hot`: invisible hotspot covering
  the time area (exists even when the fake bar is hidden).
- `#fn-home` > `#fn-pager` (`touch-action:none`) > 3 x `.fn-page[data-page="0|1|2"]`, laid side by side,
  moved with translate3d.
- Grid per page: 4 equal columns, 3 rows; cell `.fn-app[data-key][data-pos="1..12"]` containing
  `.fn-icon` (60x60, radius 22.5%, the spec shadow, background-image = icon data URI) and `.fn-label`
  (12px, weight 400-500, white, single line with ellipsis, very soft text-shadow). Row pitch about 100px.
- Pages 1 and 2 have a medium widget ABOVE the grid (`.fn-widget-slot` with `.fn-label` under it:
  "Kalendarz" on page 1 using type 'calendar', "Zegar światowy" on page 2 using type 'worldclock'),
  width = grid width (from the first icon's left edge to the last icon's right edge), height about 158px
  at 393 width. Setting `widgets` (default true) toggles them; auto-hidden when vertical space is
  insufficient (e.g. iPhone SE). The grid sits under the widget, so it is comfortable for the thumb.
- Page 3: icons only, starting at the top: pos1 `notes`, then reminders, shortcuts, scanner, radar, magnifier.
- `#fn-dots`: elegant translucent capsule above the dock with 3 dots (active white, others ~45% white).
- `#fn-dock`: floating glass dock, `border-radius: 30px`, `background: rgba(255,255,255,0.22)`,
  `backdrop-filter: blur(28px) saturate(180%)` (+ -webkit-), side margins ~12px, sits above the home
  indicator area; 4 icons (phone, mail, dockMessages, dockMusic) WITHOUT labels.
- `#fn-homebar`: fake home indicator (134x5, radius 3) shown together with the fake status bar.

### 5.4 System UI mode - setting `sysui`: 'auto' | 'show' | 'hide'
auto: hide the fake status bar + fake home indicator when `navigator.standalone === true` (iOS home-screen
app: iOS itself draws the real status bar over the top safe area), otherwise show them (Android fullscreen,
browser preview). Layout always reserves the status-bar height.

### 5.5 Live elements
- Status-bar clock updates every second (DOM text changes only when the minute changes).
- Battery: `navigator.getBattery()` when available (level + charging), else 80%.
- Calendar icon `.fn-app[data-key="calendar"] .fn-icon` = HTML: white background, red (#FF3B30) weekday
  abbreviation from `['ND','PN','WT','ŚR','CZ','PT','SB'][date.getDay()]` (600, ~10.5px at 60px), big
  black day-of-month number (~33px, light weight 300, tight tracking). Sizes relative to the icon. Rolls over at midnight.
- Clock icon = `FN_ICONS.clock` face + inline SVG hands overlay (viewBox 0 0 120 120, centre 60,60, round
  caps): hour len 25 w 5.5 #1c1c1e; minute len 37 w 4 #1c1c1e; second len 41 + tail 9, w 1.6, #FF9500;
  centre dot r 3.2 #FF9500 + r 1.2 white. Updated every second (transform rotate only).
- Widgets: `FN_WIDGETS.update(now)` every second.

### 5.6 Pager physics
Touch events (`touchstart/touchmove/touchend/touchcancel`, `{passive:false}`) plus mouse events for desktop.
Track the first touch only. Axis lock after ~8px. Horizontal drag follows the finger 1:1 in real time
(rAF); rubber-band resistance beyond the first/last page. On release: go to the next/previous page if
|dx| >= 35px OR |velocity| >= 0.35 px/ms in that direction, otherwise snap back. Animate with
`transform 0.5s cubic-bezier(0.22,1,0.36,1)` (duration may shorten with velocity). A new touch during an
animation grabs the pager at its current visual position. Touches that START on the dock never page.
Vertical gestures do nothing. `#fn-dots` updates with the page.

### 5.7 Digit capture (THE TRICK - must be exact)
On every touchstart (and mousedown) while the logical page is 0 or 1, compute the candidate:
`col = clamp(floor(x / (pageWidth/4)), 0, 3)` with x relative to the left edge of the VISIBLE page area
(`#fn-home`'s bounding rect - not the 3-page-wide translated pager; this also holds inside the desktop frame);
`row` = the grid row (0..2) whose icon-centre Y is nearest to the touch Y (so touches on the widget map to
row 0, touches below the grid map to row 2); `pos = row*4 + col + 1`; `digit = pos <= 9 ? pos : 0`.
Commit ONLY when that same gesture moves the pager LEFT to the next page: from page 0 -> `d1 = candidate`;
from page 1 -> `d2 = candidate`; then haptic tick if the `haptics` setting is on (`navigator.vibrate(12)` if
available, else the iOS 18 fallback: programmatically click a hidden `<label>` wrapping
`<input type="checkbox" switch>`; all in try/catch).
Right swipe arriving at page 0 clears d1 and d2; right swipe arriving at page 1 clears d2.
`number = (d1 === null || d2 === null) ? null : ((d1*10 + d2) || 100)`.
Taps, failed swipes and vertical moves never commit. Page 3 swipes never touch d1/d2 except right-swipe-clear.

### 5.8 Icon taps
Tap = movement < 10px and duration < 700ms. Press feedback on every icon (darken to about brightness .7,
~120ms). Tap on `notes` opens Notes. Other icons: feedback only.

### 5.9 Notes screen `#fn-notes`
- Opens with an app-launch zoom: from the tapped icon's exact rect (and corner radius) to full screen in
  about 450-550ms with the motion curve; the home screen behind scales up slightly and dims; the icon
  artwork cross-fades into the Notes UI. After the open animation `document.documentElement.dataset.screen === 'notes'`
  (and `'home'` once closed). Scroll position resets to top on every open.
- Light theme (default, iOS-like): white background; status bar text black.
  * Top nav bar: left `#fn-notes-back` = chevron SVG + "Foldery" in #E4AF0A (17px); right: share SVG
    (square with up arrow), ellipsis-in-circle SVG, then `#fn-notes-done` "Gotowe" (17px, 600), all #E4AF0A.
    When content scrolls under it, the bar gets a translucent blurred background + hairline.
  * Centred grey (#8E8E93, ~13px) `#fn-notes-date`: "Dzisiaj o HH:MM" where the time is
    (app load time - `noteAge` minutes); if that falls on the previous calendar day: "Wczoraj o HH:MM";
    older: "D miesiąca RRRR o HH:MM" (Polish genitive month names).
  * `#fn-notes-title`: 28px, 700, black, tight tracking.
  * `ol#fn-notes-list` with exactly 100 `li.fn-row`, each `span.fn-num` ("1." ... "100.", grey,
    `font-variant-numeric: tabular-nums`, right-aligned fixed width) + `span.fn-txt` (17px, black);
    separators `0.5px solid #f2f2f7`; smooth momentum vertical scroll (`-webkit-overflow-scrolling: touch`,
    `overscroll-behavior: contain`, `touch-action: pan-y`).
  * Bottom translucent blurred toolbar (safe-area aware) with #E4AF0A SVG icons: checklist, camera,
    highlighter/markup pen, and compose/new note at the far right.
- Dark theme (setting `theme: 'dark'`): same layout, black background, white text, dark separators.
- List content = `FN.buildList(settings.items, settings.force, state.number)` (5.10), re-rendered on every open
  and after the secret menu closes.
- `#fn-notes-back` tap: reset d1/d2/number, close Notes smoothly (shrink + fade, home scales back from
  ~1.06 to 1), and the home screen is on page index 0 (switch the pager instantly while Notes still covers it).
- `#fn-notes-done` short tap: highlight only. Press-and-hold 1200ms: open the secret menu.

### 5.10 buildList(items, force, n) - exact
```
norm(s) = s.trim().toLocaleLowerCase('pl-PL')
base = items.map(trim).filter(non-empty)
f = (force || '').trim()
if (f) base = base.filter(s => norm(s) !== norm(f))
need = (f && n) ? 99 : 100
if (base.length < need) pad by cycling through base (if base is empty, cycle through FN_PRESETS[0].items minus f)
base = base.slice(0, need)
if (f && n) base.splice(n - 1, 0, f)
return base   // always exactly 100 strings
```

### 5.11 Secret menu `#fn-secret`
Full-screen iOS-Settings-style sheet (grouped inset sections, slides up with the motion curve) over
everything; `document.documentElement.dataset.secret = 'open'` while open (remove the attribute when
closed). Triggers: (a) hold `#fn-notes-done` 1200ms; (b) three quick taps (each <= 400ms apart) on
`#fn-sb-hot`; (c) hold `#fn-dots` 1500ms (fallback for iOS, where the real status bar may swallow taps).
A hold is cancelled by > 10px movement. Contents, Polish labels, in this order:
1. `#fn-set-force` text input - "Słowo / informacja do wymuszenia (Force)".
2. `#fn-set-title` text input - "Tytuł notatki".
3. Five preset buttons `button[data-preset="miasta|filmy|karty|przedmioty|zwierzeta"]` - one tap loads the
   100 items into the editor (and the preset's title into the title field if the current title is empty or
   equals any preset's title; and the preset's suggested force into the force field if the force field is
   empty).
4. `#fn-set-list` textarea, one item per line, + live counter `#fn-set-count` ("100 pozycji", warning style if not 100).
5. Wallpaper: `#fn-set-wall` (`<input type="file" accept="image/*">`): decode, draw to canvas with long edge
   <= min(2560, max(screen.width, screen.height) * min(devicePixelRatio, 3)), JPEG quality 0.85, store in
   localStorage `fn.wall.v1`; on QuotaExceededError retry at lower quality/size; apply immediately; show the
   saved size. `#fn-set-wall-reset` restores the default wallpaper.
6. `#fn-set-training` switch "Tryb treningowy (pokaż numerki na ikonach)": toggles `html.fn-training`;
   then every page-1/page-2 `.fn-app` shows a `.fn-badge` in its top-right corner with its digit
   (pos 1-9 -> 1-9, pos 10 -> 0, pos 11-12 -> 0 dimmed), styled clearly (e.g. yellow #FFD60A, black bold
   digit - deliberately different from red notification badges), plus a small HUD `#fn-hud` that shows
   the captured digits and the resulting number live.
Extras (after the six above): `#fn-set-widgets` switch, `#fn-set-sysui` select (Auto / Pokaż / Ukryj),
`#fn-set-haptics` switch, `#fn-set-theme` select (Jasny / Ciemny), `#fn-set-age` number input (minutes, the
note's apparent age), `#fn-set-last` (read-only text: last captured digits and number), `#fn-set-fullscreen`
button (Fullscreen API for Android; explain the iPhone way if unsupported), a short Polish how-to
(how to enter numbers, all three menu triggers, how to install on iPhone/Android), and `#fn-secret-close`
("Gotowe") which saves and closes (back to Notes if opened from Notes, else to home).
iOS-style switches are `<input type="checkbox">` elements (styled). Changes persist immediately
(debounce <= 300ms) to localStorage `fn.settings.v1` and on close. Everything in try/catch; corrupt JSON or
unavailable storage falls back to defaults without errors.
Defaults: items/title/force from `FN_PRESETS[0]` ('miasta'), presetId 'miasta', training false, widgets
true, sysui 'auto', haptics true, theme 'light', noteAge 150.

### 5.12 Test hooks (required)
`window.FN = { version, state(), settings(), buildList(items, force, n), reset() }`;
`state()` returns `{ page, d1, d2, number, screen, secretOpen }` (screen = 'home' | 'notes').

### 5.13 Quality bar
Zero console errors. Transforms/opacity only for animation (will-change on pager/notes), no layout
thrash in touchmove. Robust from file:// and https://. The code must be complete - no TODOs, no stubs.

## 6. Widgets - `window.FN_WIDGETS = { css, mount(el, type), update(now) }`
- `css`: a string of CSS; every selector prefixed `.fnw-`. The core injects it once into a `<style>`.
- `mount(el, type)`: `el` is an empty block whose width/height the core sets in px (about 339x158 at 393
  width; may vary 280-380 wide, 130-175 tall). Build the widget inside, filling it (radius ~22px), scale
  internal sizes from el's size (e.g. a CSS variable computed at mount). Types:
  * `'calendar'` (page 1): white card; red uppercase weekday ("WTOREK"), big day number, Polish month in
    genitive ("grudnia"); a mini month grid with today highlighted by a red circle; "Brak wydarzeń na dziś"
    (no invented events).
  * `'worldclock'` (page 2): dark card, 4 analog clocks in a row: Warszawa (Europe/Warsaw), Londyn
    (Europe/London), Nowy Jork (America/New_York), Tokio (Asia/Tokyo) via `Intl.DateTimeFormat` with
    `timeZone`; light face 06:00-17:59 local to that city, dark face otherwise; under each: city name and
    "Dzisiaj/Wczoraj/Jutro" + offset vs the device ("+0 godz.", "-6 godz.", "+8 godz.").
- `update(now)`: refresh every mounted instance cheaply (rotate hands / change text only when needed;
  never rebuild DOM per second). Must not throw if nothing is mounted.
- Only live, verifiable data (date, time). No weather, no fake events.

## 7. Acceptance (E2E, iPhone 15 emulation, real CDP touches)
1. Fresh load: no console errors; page 1 keys in order weather, messages, gallery, camera, music, maps,
   calendar, settings, cloud, browser, clock, wallet (data-pos 1..12); page 2 translate, voice, books, health,
   files, stocks, calculator, measure, compass, contacts, podcasts, home; page 3 has notes; dock has phone,
   mail, dockMessages, dockMusic without visible labels.
2. Status bar time = device HH:MM; calendar icon weekday abbreviation + date correct.
3. For numbers covering every digit in both positions (e.g. 42, 7, 100, 10, 1, 99, 50, 13, 61, 88, 39, 25) and
   also pos 11/12 as zero: swipe left starting on the icon of the tens digit (page 1), then the units digit
   (page 2), tap Notes on page 3 -> screen 'notes', 100 rows, row N text == force, force appears exactly once,
   numbers 1..100, title == settings title; tap Foldery -> screen 'home', page 0, d1/d2/number null.
4. Correction: right swipe from page 2 clears d1 and allows redoing it; right swipe from page 3 clears d2.
5. Threshold: a slow 20px drag does not change page; a 40px drag does. During touchmove (before touchend)
   the pager transform follows the finger.
6. Tap on a non-notes icon does not change screen.
7. Secret menu: hold Gotowe 1300ms opens it; 200ms tap does not; triple tap on `#fn-sb-hot` opens it; hold
   `#fn-dots` 1600ms opens it; `#fn-secret-close` closes it.
8. Settings: force "Zegarek", title "Test", preset 'zwierzeta' -> 100 lines in the editor; close; enter 42 ->
   row 42 "Zegarek", title "Test"; reload -> settings persisted.
9. Training mode on -> 24 visible `.fn-badge` (texts 1..9,0,0,0 per page) + `#fn-hud`; off -> none visible.
10. Wallpaper upload via the file input -> `fn.wall.v1` starts with `data:image/jpeg`, applied; reset removes it.
11. buildList unit cases: force present/absent/case-insensitive, n = 1 and n = 100, n = null (no force anywhere),
    short list padding, always length 100.
12. No emoji in the DOM text or attributes; no external requests.
