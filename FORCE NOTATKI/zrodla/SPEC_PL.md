# Oryginalna specyfikacja od użytkownika (verbatim)

Stwórz kompletną, jednoplikową aplikację webową (PWA) w pliku `index.html` (HTML + CSS + czysty JavaScript w jednym pliku) przeznaczoną dla iluzjonisty / mentalisty na smartfon (uruchamianą z ekranu głównego w trybie pełnoekranowym).

### ZASADA NADRZĘDNA (BRAK OGRANICZEŃ WIZUALNYCH):
Zaprojektuj autorski, hiper-realistyczny mobilny interfejs użytkownika w estetyce nowoczesnego flagowego smartfona (styl *Cupertino Minimalism / Glassmorphism*). Nie używaj żadnych zastrzeżonych nazw firm ani znaków towarowych innych podmiotów, ale odwzoruj z fotograficzną precyzją:
- **Typografię:** `-apple-system, BlinkMacSystemFont, "SF Pro Display", "SF Pro Text", sans-serif` z perfekcyjnym kerningiem (`letter-spacing: -0.3px`) i grubościami czcionek (`400`, `500`, `600`, `700`).
- **Geometrię ikon:** zaokrąglenia typu `squircle` (`border-radius: 22.5%`, `60px × 60px`), wielowarstwowe gradienty, subtelne wewnętrzne rozświetlenia (`box-shadow: inset 0 1px 1px rgba(255,255,255,0.35), 0 4px 12px rgba(0,0,0,0.25)`) oraz **wyłącznie wielokolorowe, dopracowane grafiki wektorowe SVG** (całkowity zakaz używania emoji!).
- **Fizykę ruchu:** płynne przejścia z bezwładnością (`cubic-bezier(0.22, 1, 0.36, 1)`), śledzenie palca w czasie rzeczywistym podczas przesuwania (`touchmove`), brak opóźnień dotyku (`touch-action: manipulation`), obsługa `env(safe-area-inset-top)` i `env(safe-area-inset-bottom)` oraz całkowita blokada zaznaczania tekstu i gumowego odbicia strony (`overscroll-behavior: none`).

---

### 1. EKRAN 1: HIPER-REALISTYCZNY PULPIT (4 KOLUMNY, 3 STRONY + DOCK)

#### A. Górny pasek statusu (Status Bar):
- Po lewej: aktualna godzina pobierana na żywo z urządzenia (np. `21:37`, font `15px`, `font-weight: 600`).
- Po prawej: precyzyjne wektorowe ikony SVG zasięgu sieci (4 słupki o rosnącej wysokości), Wi-Fi oraz baterii z zaokrągloną ramką i wypełnieniem.

#### B. Tapeta tła:
- Domyślnie głęboka, wielobarwna abstrakcyjna tapeta w stylu nowoczesnych smartfonów (płynne fale światła), z możliwością wgrania własnego zdjęcia tła z galerii telefonu w sekretnym menu (`localStorage` + kompresja Canvas).

#### C. Siatka 4 kolumny × 3 rzędy (12 ikon na stronę) z mnemonicznym układem cyfr:
Na **Stronie 1** i **Stronie 2** pierwsze 10 pozycji w siatce 4×3 dyskretnie odpowiada cyfrom **`1, 2, 3, 4, 5, 6, 7, 8, 9, 0`** poprzez naturalną symbolikę ikon SVG (dzięki czemu iluzjonista od razu widzi cyfrę bez liczenia), a pozycje 11–12 uzupełniają siatkę jako neutralne (również rejestrują `0` w razie dotknięcia):

- **Strona 1 (4×3):**
  1. **Pozycja 1 (Cyfra 1):** *Pogoda* — niebieski gradient nieba + 1 duże złote słońce z promieniami SVG.
  2. **Pozycja 2 (Cyfra 2):** *Wiadomości* — żywy zielony gradient + 2 nakładające się dymki rozmowy SVG.
  3. **Pozycja 3 (Cyfra 3):** *Galeria* — białe tło + wielokolorowa rozeta złożona z płatków / 3 głównych barw RGB SVG.
  4. **Pozycja 4 (Cyfra 4):** *Aparat* — metaliczny grafitowy gradient + realistyczny korpus aparatu z 4 narożnikami i soczewką SVG.
  5. **Pozycja 5 (Cyfra 5):** *Muzyka* — koralowo-czerwony gradient + podwójna nuta / pięciolinia SVG.
  6. **Pozycja 6 (Cyfra 6):** *Mapy* — wielokolorowa mapa nawigacyjna z drogami, zielonym parkiem i niebieską strzałką SVG.
  7. **Pozycja 7 (Cyfra 7):** *Kalendarz* — śnieżnobiała ikona wyświetlająca na żywo czerwony skrót aktualnego dnia tygodnia (np. `WT`) i dużą czarną aktualną datę dzienną z `new Date()`.
  8. **Pozycja 8 (Cyfra 8):** *Ustawienia* — stalowy gradient + precyzyjny mechanizm z 8-zębnym kołem zębatym SVG.
  9. **Pozycja 9 (Cyfra 9):** *Chmura* — błękitno-biały gradient + puszysta chmura z subtelnymi punktami SVG.
  10. **Pozycja 10 (Cyfra 0):** *Przeglądarka* — biało-niebieska ikona okrągłego kompasu z podziałką (kształt zera) i biało-czerwoną igłą SVG.
  11. **Pozycja 11 (neutralna -> 0):** *Zegar* — czarna ikona z białą tarczą i ruchomymi wskazówkami pokazującymi aktualną godzinę i minutę na żywo!
  12. **Pozycja 12 (neutralna -> 0):** *Portfel* — ciemna ikona z ułożonymi warstwowo kolorowymi kartami płatniczymi SVG.

- **Strona 2 (4×3 — ten sam układ stref 1–9 i 0):**
  - *Tłumacz* (1), *Dyktafon* z czerwoną falą dźwiękową (2), *Książki* (3), *Zdrowie* z czerwonym sercem (4), *Pliki* z niebieskim folderem (5), *Giełda* z wykresem (6), *Kalkulator* z klawiszami (7), *Miarka* (8), *Kompas* (9), *Kontakty* z sylwetką (0), *Podcasty* (0), *Dom* (0).

- **Strona 3 (4×3):**
  - Zawiera ultra-realistyczną ikonę **Notatki** (biała ikona z ciepłym żółto-złotym górnym paskiem, szarą linią oddzielającą i liniami pisma SVG) oraz 4–5 innych ikon użytkowych (*Przypomnienia*, *Skróty*, *Skaner*, *Pogoda*).

#### D. Wskaźnik stron i Dock:
- Nad Dockiem: elegancka półprzezroczysta kapsułka / kropki stron (aktywna biała, pozostałe półprzezroczyste).
- **Dock na dole ekranu:** pływający prostokąt o mocno zaokrąglonych rogach (`border-radius: 30px`) z efektem szkła (`background: rgba(255,255,255,0.22); backdrop-filter: blur(28px) saturate(180%)`), zawierający 4 ikony bez podpisów (*Telefon*, *Poczta*, *Wiadomości*, *Muzyka*).

---

### 2. SEKRETNA MECHANIKA WPROWADZANIA LICZBY (2× SWIPE W LEWO)
- **Interaktywne śledzenie palca:** Podczas przesuwania palcem w poziomie (`touchmove`) strony podążają za palcem widza/iluzjonisty w czasie rzeczywistym, a po puszczeniu (`touchend`) płynnie wskakują na kolejną stronę.
- **Rejestracja cyfr:**
  1. Na **Stronie 1** miejsce pierwszego dotknięcia palcem (`touchstart`) przed przesunięciem w lewo (min. 35px) zapisuje **pierwszą cyfrę** (1–9 lub 0).
  2. Na **Stronie 2** miejsce pierwszego dotknięcia palcem (`touchstart`) przed przesunięciem w lewo zapisuje **drugą cyfrę** (1–9 lub 0).
  3. Przesunięcie w prawo cofa na poprzednią stronę i pozwala poprawić cyfrę.
  4. Kombinacja `0` + `0` daje liczbę **100**; `0` + `7` daje **7**; `4` + `2` daje **42**.
  5. Opcjonalna subtelna mikrowibracja (`navigator.vibrate(12)`) potwierdzająca zapisanie cyfry.

---

### 3. EKRAN 2: ULTRA-REALISTYCZNY NOTATNIK (DIGITAL FORCE BAG)
- Otwiera się z płynną animacją powiększenia po stuknięciu ikony **Notatki** na Stronie 3 (widz może kliknąć ją samodzielnie!).
- **Wygląd 1:1 jak natywna aplikacja Notatki:**
  - Górny pasek nawigacyjny: po lewej ciepły złoto-żółty przycisk powrotu z wektorową strzałką `‹ Foldery` (`#E4AF0A`), po prawej złoto-żółte ikony SVG (udostępnij, wielokropek w kółku) oraz pogrubiony napis `Gotowe`.
  - Wyśrodkowana szara data utworzenia notatki pobierana z bieżącego dnia (np. `Dzisiaj o 19:42`).
  - Duży, czarny, pogrubiony tytuł notatki (`28px`, `font-weight: 700`).
  - Ponumerowana lista 100 pozycji (`1.`, `2.`, `3.` ... `100.`) z subtelnymi szarymi numerami (`font-variant-numeric: tabular-nums`), delikatnymi liniami podziału (`0.5px solid #f2f2f7`) i płynnym przewijaniem pionowym.
  - Dolny półprzezroczysty pasek narzędzi notatnika z wektorowymi ikonami SVG (lista kontrolna, aparat, zakreślacz, nowa notatka w prawym dolnym rogu).
- **Mechanizm Force:**
  - Pod numerem odpowiadającym sekretnie wczytanej liczbie aplikacja wstawia skonfigurowane wcześniej **słowo/informację Force** (usuwając je z reszty listy, aby nie wystąpiło dwa razy).
  - Kliknięcie `‹ Foldery` resetuje licznik i płynnie wraca na Stronę 1 pulpitu.

---

### 4. EKRAN 3: SEKRETNE MENU KONFIGURACJI (`localStorage`)
- Otwierane dyskretnie po **przytrzymaniu przez 1,2 sekundy napisu `Gotowe`** w Notatniku LUB po **potrójnym szybkim stuknięciu w zegar** na górnym pasku pulpitu.
- Panel ustawień zawiera:
  1. **Słowo / informacja do wymuszenia (Force)** (pole tekstowe).
  2. **Tytuł notatki** (pole tekstowe).
  3. **Gotowe presety list po 100 pozycji (1 kliknięcie):** *Miasta świata*, *Filmy i seriale*, *Karty do gry*, *Przedmioty*, *Zwierzęta*.
  4. **Edytor listy** (`textarea`, każda pozycja w nowej linii).
  5. **Własna tapeta pulpitu:** `<input type="file" accept="image/*">` z automatyczną kompresją do `localStorage` + przycisk przywrócenia domyślnej tapety.
  6. **Przełącznik „Tryb treningowy (pokaż numerki na ikonach)”:** wyświetla w rogach ikon Strony 1 i Strony 2 wyraźne plakietki z cyframi `1–9` i `0`, aby w 2 minuty opanować układ, a przed występem wyłączyć jednym kliknięciem.

Napisz cały, kompletny kod bez żadnych skrótów ani komentarzy typu „uzupełnij resztę” w jednym pliku `index.html`.

---

## Świadome odstępstwa / uzupełnienia przyjęte przez zespół (do oceny w review)
- Strona 3: zamiast drugiej ikony „Pogoda” (duplikat ze Strony 1) jest „Radar” (radar pogodowy) + „Lupa”.
- Strony 1–2: nad siatką ikon dodano widżety (Kalendarz / Zegar światowy) - wyłączalne w menu; tylko dane na żywo.
- Dock: ikony Wiadomości/Muzyka w Docku mają inne grafiki niż ikony ze Strony 1 (realizm - ta sama aplikacja nie występuje dwa razy).
- iOS standalone: systemowy pasek statusu jest rysowany przez iOS, więc w trybie „Auto” sztuczny pasek jest ukryty (inaczej byłyby dwa paski).
- Dodatkowe wyzwalacze menu: przytrzymanie kropek stron 1,5 s (iOS może przechwytywać stuknięcia w pasek statusu).
- Opcjonalny `sw.js` (offline po hostingu) - aplikacja działa bez niego.
