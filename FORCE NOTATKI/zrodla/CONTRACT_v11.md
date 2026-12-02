# FORCE NOTATKI v1.1 - addendum to CONTRACT.md (this file WINS where they differ)

Owner request (2026-12-02): make the home screen and the Notes app look like a real, everyday phone.
Everything in CONTRACT.md stays valid unless changed here: pager physics, digit capture by POSITION
(pos 1-9 = digits 1-9, pos 10-12 = 0, page 1 = tens, page 2 = units, 0+0 = 100), buildList, the three
secret-menu triggers, training mode, settings persistence, PWA bits, test hooks.
Brand names are now ALLOWED as app labels and brand-look icons (owner's explicit choice for a private
stage prop) - icons are drawn from scratch as SVG approximations, not copied assets. Still: no emoji,
no operating-system names (no iOS/Apple/iPhone/Android in UI text).

## 1. Home screen
Page 1 (pos: key - label [notification badge]):
1 `youtube` YouTube | 2 `messenger` Messenger [3] | 3 `instagram` Instagram | 4 `camera` Aparat |
5 `spotify` Spotify | 6 `maps` Mapy | 7 `calendar` Kalendarz (live HTML) | 8 `settings` Ustawienia [1] |
9 `tiktok` TikTok | 10 `browser` Przeglądarka | 11 `whatsapp` WhatsApp [5] | 12 `wallet` Portfel

Page 2:
1 `netflix` Netflix | 2 `revolut` Revolut | 3 `inpost` InPost | 4 `health` Zdrowie | 5 `files` Pliki |
6 `allegro` Allegro | 7 `calculator` Kalkulator | 8 `bolt` Bolt | 9 `x` X | 10 `telegram` Telegram |
11 `folder-finanse` Finanse (folder) | 12 `folder-podroze` Podróże (folder)

Page 3 (naturally incomplete grid, from the top): 1 `notes` Notatki | 2 `voice` Dyktafon |
3 `translate` Tłumacz | 4 `shortcuts` Skróty | 5 `folder-narzedzia` Narzędzia (folder) | 6 `reminders` Przypomnienia

Dock (no labels): `phone`, `mail` [12], `dockMessages`, `dockMusic`.
Widgets (calendar above page 1, world clock above page 2) unchanged.

Icon shadow (all `.fn-icon`, folders included): `box-shadow: inset 0 0.5px 0.5px rgba(255,255,255,0.4), 0 4px 10px rgba(0,0,0,0.22)`.

Notification badges: element `.fn-notif` inside the `.fn-app` (dock apps too), text = the number,
top-right corner overlapping the icon (about -7px/-7px), min-width 20px, height 20px, padding 0 6px,
radius 10px, background #FF3B30, white 12px text, weight 600, centred. Exactly these four:
messenger 3, settings 1, whatsapp 5, mail 12. Always visible (also in training mode).
Training badges `.fn-badge` move to the TOP-LEFT corner (so they never overlap `.fn-notif`).

Folders: `.fn-app.fn-folder[data-key="folder-..."]`; its `.fn-icon` is a translucent glass square
(same size/radius/shadow as icons, background rgba(255,255,255,0.22) + backdrop-filter blur) containing
`.fn-folder-grid` with exactly 9 `.fn-mini` tiles (3x3, rounded 22.5%, background-image = icon data URI):
- folder-finanse: finBank, finCard, finCoins, finChart, finPiggy, finReceipt, finPercent, finExchange, finSafe
- folder-podroze: trvPlane, trvTrain, trvHotel, trvSuitcase, trvPassport, trvPin, trvTicket, trvCar, trvGlobe
- folder-narzedzia: compass, measure, magnifier, scanner, radar, contacts, books, podcasts, home
Tapping a folder = press feedback only. Folders count as positions 11/12 (digit 0) like any icon.

New icon part files (same SVG rules as CONTRACT section 3: full-bleed 120x120, ids prefixed with the key,
no <text>/<image>/<style>, letters as paths):
- `parts/icons-brands.js`: youtube, messenger, instagram, spotify, tiktok, whatsapp, netflix, revolut,
  inpost, allegro, bolt, x, telegram (13).
- `parts/icons-mini.js`: the 18 fin*/trv* keys above (simple bold glyph on a coloured tile; must read at 13px).

## 2. Notes = list first, then a note
Tapping the Notes icon opens the Notes app (same app-launch zoom; `html[data-screen="notes"]`) on the
LIST view. Views: `#fn-nlist` (list) and `#fn-note` (an open note), both inside `#fn-notes`.
`html[data-nview]` = 'list' | 'note'; `html[data-note]` = id of the open note (absent on the list).
`FN.state()` additionally returns `{ nview: 'list'|'note'|null, note: id|null }`.

### 2.1 List view `#fn-nlist` (iOS-like, background #F2F2F7)
- Nav bar: `#fn-nlist-back` = chevron + "Foldery" (#E4AF0A). Tap = reset d1/d2/number and close the app to
  home page 0 (this is the old "Foldery" behaviour). Right: ellipsis-in-circle icon (#E4AF0A).
- Large title "Notatki" (34px, 700), then a search field "Szukaj" (non-functional, magnifier + mic glyphs).
- Sections `.fn-nsec` in this order, each = grey header `.fn-nsec-h` + white card `.fn-ncard`
  (border-radius 10px) with rows `.fn-nrow[data-note]` (title 17px 600 black; second line = date label
  `.fn-nrow-date` + preview `.fn-nrow-prev` in grey, one line, ellipsis); inset hairline separators:
  1. "Dzisiaj": `shopping` - title "co kupic"; date label = its time "HH:MM".
  2. "Ostatnie 30 dni": `main` - title = settings.title; date label "Wczoraj"; preview = the first 12
     items of the CURRENT force list as "1. A, 2. B, 3. C, ..." (CSS cuts the line with an ellipsis); then `hours` - title "Godziny"; date label =
     weekday of its date, capitalised Polish ("Poniedziałek").
  3. Month section of the `pubcrawl` date: `pubcrawl` - title "pubcrawl"; date label "DD.MM.RRRR".
  4. Month section of the `animals` date: `animals` - title "13 animals"; date label "DD.MM.RRRR".
  Month header = Polish nominative month, capitalised ("Listopad", "Październik"); append " RRRR" when the
  year differs from the current year; if both notes fall in the same month, one section holds both.
- Previews are generated from the note's real content: lines joined with ", " (numbered notes as
  "1. A, 2. B, ..."), single line, CSS ellipsis.
- Bottom toolbar: centred `#fn-nlist-count` "5 notatek" (small grey) and a compose icon at the far right.

### 2.2 Dates (all relative to the device clock, so they stay plausible on any day)
Let today = local date. Polish genitive months for full dates. Inside a note `#fn-notes-date` shows the full
format "D miesiąca RRRR o HH:MM" (e.g. "1 grudnia 2026 o 20:14").
- shopping: today at (now - 3h05m), never earlier than 00:05 today.
- main: yesterday at settings.noteTime (default "20:14").
- hours: today - 2 days at 11:20.
- pubcrawl: today - 10 days at 20:05.
- animals: today - 35 days at 14:50.
(On 2026-12-02 this yields 30.11 / 22.11 / 28.10.2026 - the owner's example dates.)

### 2.3 Note view `#fn-note`
Push transition from the right (list slides ~30% left and dims), pop on back - motion curve, ~400ms.
- Nav bar: `#fn-note-back` = chevron + "Notatki" (#E4AF0A) -> back to the list. Right: share glyph,
  ellipsis-in-circle glyph, `#fn-notes-done` "Gotowe" (bold). Holding `#fn-notes-done` 1200ms opens the
  secret menu (in every note); a short tap does nothing visible except highlight.
- `#fn-notes-date` (centred grey), `#fn-notes-title` (28px 700), then the body:
  * main: `ol#fn-notes-list` with exactly 100 `li.fn-row` (`span.fn-num` "N." grey tabular-nums +
    `span.fn-txt`), separators 0.5px #f2f2f7 - force at the entered number exactly as in v1.0.
  * shopping: checklist `ul.fn-check` of `li.fn-check-item` (circle + text). Checked (`.is-checked`, filled
    #E4AF0A circle with white tick): mleko, jajka, woda gazowana. Unchecked: kurczak, banany,
    kawa ziarnista, masło, chleb. Tapping an item toggles `.is-checked` (kept until reload).
  * hours: plain lines `.fn-line`: "pon 14:00 - 22:00 (8h)", "wt 16:00 - 00:00 (8h)", "śr wolne",
    "czw 14:00 - 22:00 (8h)", "pt 18:00 - 02:00 (8h)", "sob 18:00 - 03:00 (9h)", "razem: 41h".
  * pubcrawl: numbered `ol` (`li.fn-row` like main): Pijalnia, BaniaLuka, Prozac 2.0, Four, Szpitalna 1.
  * animals: plain lines `.fn-line`: lew, tygrys, słoń, wilk, niedźwiedź, orzeł, rekin, delfin, lis, sowa,
    gepard, pingwin, krokodyl.
- Bottom toolbar as before (checklist, camera, markup, compose).

## 3. Wallpapers (secret menu)
Setting `wall`: 'default' | 'navy' | 'oled' | 'aurora' | 'sunset' | 'custom' (default 'default').
Menu: five one-tap swatch buttons `button[data-wall="default|navy|oled|aurora|sunset"]` (Fale -
domyślna, Ciemny granat, Czerń OLED, Zorza, Zachód słońca), the active one marked `.is-active`; the file
input `#fn-set-wall` (compress to localStorage `fn.wall.v1`, then wall = 'custom'); `#fn-set-wall-reset`
(remove the custom image, wall = 'default'). 'custom' without a stored image falls back to 'default'.
navy/oled/aurora/sunset are polished multi-layer CSS gradients (OLED = near pure black with a very faint glow).

## 4. Misc
- Setting `noteTime` ("HH:MM", default "20:14") with input `#fn-set-time` replaces `noteAge`/`#fn-set-age`.
- `FN.version = '1.1.0'`.
- build.js now also inlines icons-brands.js and icons-mini.js; dist/sw.js gets a cache name derived from a
  hash of the built index.html, so every new build refreshes the offline cache.
