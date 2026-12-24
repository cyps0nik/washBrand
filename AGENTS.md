<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# AGENTS.md – Eco-Power (repo `washBrand`)

Instrukcje dla agentów AI i osób wchodzących w projekt. Blok powyżej jest generowany przez Next.js
i zostaje bez zmian. Poniżej zasady specyficzne dla tego projektu.

## Czym jest projekt

Strona-wizytówka firmy **Eco-Power** (Uniejów, zasięg do ~70 km): mycie kostki brukowej, elewacji,
paneli fotowoltaicznych, sprzątanie wspólnot. Cel strony: **telefon i zapytania o wycenę**.
Język strony: polski. Odbiorcy: klienci lokalni, głównie z telefonów.

Właściciel firmy **nie programuje**. Produkty, zdjęcia przed/po, ceny usług i zapytania obsługuje sam w panelu
`/admin`, zwykle z telefonu (Android). Pozostałe teksty są w `data/content.js`; ten plik musi zostać prosty i odporny na pomyłki.

## Stack (zweryfikowany w `package.json`)

- **Next.js 16.5.3**, App Router (`app/`), **React 19.2**, JavaScript/JSX bez TypeScriptu.
- **Tailwind CSS v4** (`@import "tailwindcss"` w `app/globals.css`, plugin `@tailwindcss/postcss`).
- Czcionka **Rubik** przez `next/font/google` (`latin` + `latin-ext`) w `app/layout.jsx`, podpięta jako `--font-sans`.
  Strona ma tylko jasny motyw (bez trybu ciemnego). Kolory z logo mają polskie nazwy w `@theme` w `globals.css`
  (`woda`, `lisc`, `grafit`, `kostka`, `fuga`); panel `/admin` używa zwykłych kolorów Tailwinda.
  Brak `tailwind.config.js`; ustawienia idą przez `@theme` w CSS. Nie dodawaj konfiguracji w stylu v3.
- ESLint 9 flat config (`eslint-config-next/core-web-vitals`).
- Hosting: **Cloudflare Workers (darmowy plan)**, eksport statyczny Next.js (`output: 'export'`, folder `out/`)
  plus Worker (`worker/`, `wrangler.jsonc`) na formularze i panel, z bazą **D1** i magazynem zdjęć **KV**. **Działa tylko wersja próbna** na `workers.dev`
  (od 24.12.2026), wgrywana ręcznie: `npm run deploy`. Właściwy start po zakupie domeny i dostaniu zdjęć (`docs/START.md`);
  wtedy deploy po `git push` na `main` (Workers Builds, jeszcze niepodłączone).
  **Nie używamy Vercela** (darmowy plan tylko niekomercyjnie). Bez SSR, Server Actions i optymalizacji zdjęć.
- Zanim użyjesz API Next.js (metadata, `next/image`, sitemap, route handlers), przeczytaj odpowiedni
  przewodnik w `node_modules/next/dist/docs/` (patrz blok powyżej).

## Komendy

```bash
npm install
npm run dev      # http://localhost:3000 (bez Workera: formularz pokaże błąd z prośbą o telefon)
npm run preview  # build + lokalny Cloudflare z bazą, http://localhost:8787 (mail tylko symulowany, zapis w .wrangler/)
                 # panel /admin wymaga hasła w .dev.vars (wzór: .dev.vars.example)
npm run lint
npm run build    # uruchom przed uznaniem zmiany za gotową
npm run deploy   # build + wgranie na Cloudflare (publiczne od razu; tylko na prośbę)
npm run baza     # zakłada lub aktualizuje tabele w bazie na Cloudflare (po dodaniu pliku w migrations/)
npm run zdjecia  # zmniejsza zdjęcia z zdjecia-surowe/ do public/zdjecia/ (sharp z Next.js)
```

## Mapa repozytorium

| Ścieżka | Rola |
|---|---|
| `data/content.js` | **Cała treść**: firma, dostepnosc, widocznosc, analityka, menu, seo, kontakt, strona404, stopka, pasekMobilny, hero, uslugi, podstronyUslugTeksty, uslugiSekcja, uslugiPrzyciski, produktySekcja, dlaczegoMySekcja, dlaczegoMy, galeriaSekcja, faqSekcja, faq, zaufaliNam, film, opinie, opinieSekcja, stawki, kalkulator, formularz, politykaPrywatnosci |
| `app/layout.jsx` | Wspólny szkielet HTML i `metadata` (metadataBase, szablon tytułu, opis, Open Graph, ikony, manifest – z `seo` i `firma`) |
| `app/sitemap.js`, `app/robots.js` | Mapa strony (bez wyłączonych podstron) i robots.txt |
| `app/not-found.jsx` | Polska strona 404 (`strona404`); w eksporcie to `out/404.html` |
| `lib/adresStrony.js` | Adres strony: `firma.adresStrony` → `http://localhost:3000` |
| `lib/limityFormularza.js` | Limity długości pól, wspólne dla formularzy i Workera |
| `lib/daneStrony.js` | Hooki z danymi z panelu: `useDaneStrony()` (stawki, galeria, skrót produktów) i `usePelneDane()` (wszystkie produkty z opisami, tylko sklep) |
| `lib/useHash.js` | Tekst po `#` w adresie (ekrany panelu, otwarty produkt w sklepie) |
| `lib/liczone.js`, `components/Licznik.jsx` | Lista liczonych kliknięć i skrypt, który je wysyła |
| `lib/cena.js` | Ceny w groszach: odczyt, zapis słowny, VAT i napis na karcie usługi (wspólne dla strony i Workera) |
| `lib/tekst.js` | `bezSierotek()`: jednoliterowe słowa nie zostają na końcu wiersza; `odmien()`: „1 produkt, 2 produkty, 5 produktów” |
| `components/klasy.js` | Wspólny wygląd przycisków, pól i nagłówków strony (panel ma własny w `components/admin/wspolne.jsx`) |
| `components/Podjazd.jsx`, `WzorKostki.jsx`, `Powierzchnia.jsx`, `Ikona.jsx` | Rysunki SVG: podjazd w trakcie mycia w hero, powierzchnia przy każdej usłudze (dobierana po `id`), ikony. Bez emoji |
| `lib/apiPanelu.js`, `lib/zdjecia.js`, `lib/powiadomienia.js` | Tylko panel: połączenie z API, zmniejszanie zdjęć w przeglądarce (JPG do 1400 px i miniatura 720 px, bez GPS), włączanie powiadomień |
| `public/panel-sw.js` | Service worker panelu: pokazuje powiadomienie o zapytaniu, także przy zamkniętym panelu |
| `app/admin/`, `components/admin/` | Panel właściciela (client). Ekran jest w adresie, np. `#produkty/nowy`, żeby działał przycisk „wstecz”. Napisy panelu są w komponentach |
| `migrations/` | Tabele bazy D1. Nigdy nie zmieniaj istniejącego pliku, dodawaj kolejny (`0002_…sql`) |
| `app/(strona)/page.jsx` | Strona główna: Hero, Uslugi, KalkulatorWyceny, FormularzWyceny, Galeria, Film, ProduktyNaGlownej, DlaczegoMy, Opinie, FAQ, Kontakt; JSON-LD firmy (`HomeAndConstructionBusiness`, podtyp `LocalBusiness`) |
| `worker/` | Worker: formularze (`POST /api/wycena`), API panelu (`/api/panel/*`), zdjęcia (`/media/*`) i dane wstawiane do stron. Do logów nie trafiają dane klienta |
| `wrangler.jsonc`, `.node-version` | Konfiguracja Cloudflare (pliki z `out/`, trasy Workera, baza, magazyn zdjęć, codzienne sprzątanie) i wersja Node do builda |
| `app/(strona)/produkty/page.jsx` | Podstrona `/produkty` (sklep bez koszyka): siatka zdjęć z ceną i „Zadzwoń”, szczegóły w oknie pod adresem `#produkt-<id>`, wybrana kategoria w `?kategoria=<id>`; teksty z `produktySekcja` |
| `app/(strona)/wspolpraca/page.wspolpraca.jsx` | Podstrona `/wspolpraca` (dane: `zaufaliNam`) – **wyłączona** w `widocznosc`: nie powstaje w buildzie, 404 |
| `app/(strona)/uslugi/[adres]/page.uslugi.jsx` | Podstrony usług (dane: `podstrona` w `uslugi`, napisy: `podstronyUslugTeksty`) – **wyłączone**; plik budowany tylko, gdy włączona jest choć jedna |
| `lib/podstronyUslug.js` | Lista włączonych podstron usług (włącznik w `widocznosc.podstronyUslug` i niepusty `wstep`) |
| `app/(strona)/polityka-prywatnosci/page.jsx` | Podstrona `/polityka-prywatnosci` (dane: `politykaPrywatnosci` + administrator z `firma`; akapity o statystykach zależne od `analityka.wlaczona`); link w stopce i pod formularzem |
| `components/` | PrzyciskWycen (client, „Wyceń" na kartach usług), Navbar (client, sticky, pozycje z `menu`, numer telefonu na komputerach, poniżej `lg` menu rozwijane), PasekMobilny (przyklejony do dołu, telefony i tablety: „Zadzwoń" i wycena), Opinie (ukryta, gdy `opinie` puste), Hero, Uslugi, KalkulatorWyceny (client, suwaki na `stawki`), DlaczegoMy, Film (client, YouTube po kliknięciu), Galeria (client, widoczna, gdy w panelu są zdjęcia), ProduktyNaGlownej (4 najnowsze dostępne produkty; bez produktów ukryta), ListaProduktow + KategorieSklepu + OknoProduktu + ZdjeciaProduktu (podstrona produktów), CenaUslugi, UkladStrony (menu, stopka, pasek), FAQ, FormularzWyceny (client), Kontakt, Footer |
| `public/` | Ikony/favicony i `site.webmanifest`; zdjęcia strony w `public/zdjecia/` |
| `public/_headers`, `worker/naglowki.js` | Nagłówki bezpieczeństwa (CSP, HSTS i inne): pierwszy dla plików, drugi dla odpowiedzi Workera. **Zawsze zmieniaj oba** |
| `scripts/zmniejsz-zdjecia.mjs` | Przygotowanie zdjęć (`npm run zdjecia`) |
| `docs/START.md` | Lista na dzień startu, wiadomości do właściciela (zdjęcia, opisy usług), włączanie podstron |

Kotwice na stronie głównej: `#uslugi`, `#kalkulator`, `#formularz`, `#film`, `#galeria`, `#opinie`, `#faq`, `#kontakt`.
`<html>` ma `scroll-pt-20`, żeby sticky Navbar nie zasłaniał nagłówków po skoku do kotwicy.

Kalkulator przekazuje metraż do formularza zdarzeniem `window` o nazwie `kalkulator:metraz`
(`detail` = gotowy tekst). Przycisk „Wyceń" na karcie usługi (`components/PrzyciskWycen.jsx`)
wysyła `kalkulator:wybierz` z `id` usługi; kalkulator przewija do wiersza `wiersz-<id>` i daje fokus
polu `pole-<id>`.

Formularze (wycena i „Zapytaj o produkt”) wysyłają JSON na `/api/wycena` i wymagają JavaScriptu. Zgłoszenie trafia
do bazy (widać je w panelu) i na mail; limit to 5 na 10 minut z jednego łącza. Wymagany tylko telefon (9–15 cyfr),
ukryte pole-pułapka `strona_www` na boty, pułapka czasowa (min. 3 s, człowiek dostaje prośbę o ponowne
wysłanie), po błędzie wpisane dane wracają z `wartosci`, a wynik dostaje fokus. Kolory pól formularzy
są wymuszone w `@layer base` w `globals.css`.

Włączniki: `widocznosc` w `content.js` steruje `/wspolpraca` i każdą podstroną usługi
(`podstronyUslug`). Podstrony mają własne rozszerzenia plików, a `pageExtensions` w `next.config.mjs` buduje je
tylko po włączeniu. Eksport nie przyjmuje też trasy dynamicznej bez żadnej strony. Podstrony usług: po jednej
na usługę, bez stron pod miasta (zasady Google o doorway pages). Linki trafiają tylko na karty i do sitemap.
Nie zastępuj tego `notFound()`: w eksporcie powstałby plik z kodem 200 zamiast prawdziwego 404.

Kalkulator: panele liczone za sztukę; jednostkę i opis pola ma każdy suwak w `kalkulator.suwaki`.

Film: `film.youtube` puste = brak sekcji. Do kliknięcia nie ma żadnych żądań do YouTube ani Google,
dlatego podgląd to własny plik (`film.podglad`), a nie miniatura z YouTube.

Końce linii: `.gitattributes` wymusza LF w repozytorium. Nie zmieniaj tego w edytorze.

## Panel i dane z bazy

- **Skąd strona bierze dane:** `run_worker_first` w `wrangler.jsonc` kieruje `/`, `/produkty`, `/uslugi/*` i `/sitemap.xml`
  przez Workera. Ten bierze gotowy HTML z `out/`, wpisuje ceny w elementy z `data-cena` i dokleja
  `<script id="dane-strony">` z JSON-em, który czyta `useDaneStrony()`. Bez tego skryptu hook pyta `/api/strona`.
- **Dużo produktów:** pełną listę z opisami dostaje tylko `/produkty`. Inne strony i `/api/strona?skrot` mają `skrocDane()`:
  4 produkty bez opisów i `ileProduktow`. Nowy komponent poza sklepem nie może zakładać, że `produkty` to cała lista.
- **Kategorie** wymyśla właściciel w panelu (`#produkty/kategorie` albo pole przy produkcie); nie wpisuj ich w kodzie ani w `content.js`.
  Produkt ma najwyżej jedną, trzyma jej `id` w kolumnie `kategoria`. Sklep pokazuje tylko kategorie z widocznymi produktami, alfabetycznie,
  a produkty bez kategorii pod „Pozostałe”. Przy jednej grupie wyboru nie ma. „Wszystkie” i „Pozostałe” to nazwy zastrzeżone.
- **Awaria bazy nie wyłącza strony:** klient dostaje HTML ze stawkami startowymi z `content.js`.
- **Brak widocznych produktów** = `/produkty` daje prawdziwe 404, bez pozycji w menu i w mapie strony.
  Galeria bez zdjęć się nie pokazuje.
- **Zdjęcia produktów:** `/media/<id>.jpg` i miniatura `/media/<id>-m.jpg` (lista). Bez miniatury Worker podaje duże zdjęcie.
- **Powiadomienia:** Web Push bez treści (napis jest w `public/panel-sw.js`), więc dane klienta nie idą przez Google.
  Klucz VAPID Worker tworzy sam i trzyma w tabeli `ustawienia`; jej skasowanie wymaga ponownego włączenia na telefonach,
  co panel robi sam przy otwarciu „Zapytań”. Martwe adresy (404/410) kasują się same. Działa tylko przez HTTPS lub localhost.
- **Licznik:** tabela `klikniecia` to dzienne sumy bez danych o osobie; każdy rodzaj raz na wejście. Nowy rodzaj dopisz
  w `lib/liczone.js` i w polityce prywatności.
- **Brak nowych tabel i kolumn** (wdrożony kod przed `npm run baza`) nie psuje strony, formularza ani panelu. Dlatego zapytania
  o produkty biorą `SELECT *`, a kategoria zapisuje się osobnym poleceniem, tylko gdy panel ją przyśle.
- **Ceny:** w bazie zawsze w groszach. Usługi netto (VAT dolicza strona), produkty brutto.
- **Logowanie:** jedno hasło dla dwóch osób, podpisane ciasteczko na 60 dni, blokada po 8 błędnych próbach na 15 minut.
  Zmiana hasła wylogowuje wszystkich. Każda zmiana w API wymaga nagłówka `X-Panel: 1` (ochrona przed CSRF).
- **Tylko HTTPS:** `wymusHttps()` w `worker/index.js` przenosi strony z `http://` na `https://`, a danych wysłanych bez szyfrowania
  nie przyjmuje (403). Dlatego `/admin` jest w `run_worker_first`, choć to zwykły plik. Wyjątek: localhost i adresy IP (podgląd).
  Lokalny Wrangler podmienia `https` w nagłówku `Location`, więc tego przekierowania nie sprawdzisz przez `npm run preview`.
- **Limit prób** (`zaDuzoProb` w `worker/baza.js`): liczenie i zapis w jednym zapytaniu, wynik z `meta.changes`. Próba ponad
  limit niczego nie zapisuje, a stare wpisy kasuje tylko nocne sprzątanie. Nie dodawaj tam kasowania ani zapisu przy każdym żądaniu:
  darmowa baza ma dzienny limit odczytów i zapisów, a po nim odmawia pracy do północy UTC.
- **Formularz** przyjmuje zgłoszenia tylko z własnej strony (`Sec-Fetch-Site`).
- **CSP:** nowe zewnętrzne źródło (skrypt, ramka, obraz) trzeba dopisać w obu plikach z nagłówkami, inaczej przeglądarka je zablokuje.
  `'unsafe-inline'` w `script-src` zostaje, bo eksport statyczny Next.js wstawia skrypty w HTML; dlatego CSP to tylko druga linia obrony.
- **Adres próbny** `*.workers.dev` ma `X-Robots-Tag: noindex` (oba pliki z nagłówkami), żeby Google nie pokazywał go zamiast domeny.
  Na domenie tej blokady nie ma.
- **Zapytania** kasują się po 60 dniach (`scheduled` w `worker/index.js`), bo tyle obiecuje polityka prywatności.
- **Worker:** `index.js` (trasy), `strona.js`, `formularz.js`, `mail.js`, `panel.js`, `sesja.js`, `baza.js`, `powiadomienia.js`, `licznik.js`.

## Kluczowe zasady

1. **Treść tylko w `data/content.js`.** Nie wpisuj nowych tekstów, cen, telefonów ani linków na sztywno
   w komponentach. Wyjątki: panel (`components/admin/`), teksty `/wspolpraca` oraz drobne napisy w Navbar,
   DlaczegoMy, Footer i polityce prywatności (przy okazji zmian przenoś je do `content.js`).
2. **Nie zmieniaj nazw eksportów ani pól** w `content.js` bez aktualizacji komponentów
   (`grep -r "nazwaPola" app components`). `firma.miasto` zawiera **pełny adres**;
   do nazwy miejscowości służy `firma.miejscowosc`.
3. **`content.js` ma być przyjazny laikowi:** same dane, bez logiki i importów, komentarze po polsku,
   unikalne `id` w tablicach. Dane przykładowe oznaczaj `// TODO`.
4. **Mobile-first.** Numer telefonu zawsze jako `tel:${firma.telefon.replace(/\s/g, '')}`
   (tak jest w istniejących komponentach; trzymaj ten wzorzec).
5. **Zdjęcia:** `next/image` z `images.unoptimized`, więc nic ich nie zmniejsza przy wyświetlaniu.
   Oryginały z `zdjecia-surowe/` przepuść przez `npm run zdjecia` (do 1600 px, JPG, bez GPS; `udostepnianie.*`
   kadrowane do 1200×630). Wynik trafia do `public/zdjecia/`. Zawsze sensowny `alt` po polsku.
6. **Interfejs po polsku**, z poprawnymi znakami diakrytycznymi.
7. **Żadnych sekretów w repo.** Klucze API tylko w zmiennych środowiskowych (lokalnie `.dev.vars`
   w `.gitignore`; w Cloudflare: Worker → Settings → Variables and Secrets). Jedyny sekret to `HASLO_PANELU` (min. 12 znaków).
8. **Nie wymyślaj faktów o firmie** (referencje, liczby realizacji, ceny, certyfikaty, godziny)
   i **nie dodawaj obietnic** (terminy, gwarancje, „100%”); decyzja z grudnia 2026.
   Braki zostaw jako `TODO` i zapytaj właściciela.
9. **Uważaj na wklejane „fragmenty" w JSX.** Komentarze typu `// ...` wewnątrz JSX wyświetlają się
   na stronie jako tekst. W JSX używaj `{/* ... */}`.
10. Małe kroki: jeden krok, `lint` + `build`, potem następny.

## Znane problemy (stan na grudzień 2026)

- **Czekamy na:** zakup domeny `ecopoweruniejow.pl` (właściciel, Hostido, na swoje dane), zdjęcia, link do filmu
  i opisy usług. Komunikat sezonowy: po starcie, gdy właściciel poda prawdziwą treść i termin.
- `zaufaliNam` to **dane przykładowe** (wymyślone nazwy klientów). `widocznosc` je wyłącza i nie trafiają do `out/`.
  Nikt nie zgodził się na podanie nazwy firmy jako referencji.
- Wersja próbna sprawdzona na żywo: strona, nagłówki, kalkulator i zapis formularza w bazie. Na prawdziwym koncie
  nie sprawdzono jeszcze panelu po zalogowaniu, zdjęć i powiadomień (wymagają `HASLO_PANELU`).
- Lokalne dane `wrangler dev` są przypisane do `database_id`: po jego zmianie podgląd zaczyna z pustą bazą.
- Brak domeny: `firma.adresStrony` jest puste (`TODO`), więc canonical/OG/sitemap wskazują `localhost`.
  Domenę wpisz dopiero po potwierdzeniu zakupu. Budżet: najwyżej 50 zł/mies. na wszystko.
- Bez Profilu Firmy w Google (decyzja właściciela): widoczność opiera się na samej stronie i Search Console.
- Obrazek Open Graph to tymczasowo rysunek z logo (`public/udostepnianie.jpg`, `TODO`: zdjęcie realizacji 1200×630).
  Numer telefonu jest na nim wpisany na stałe, więc po zmianie `firma.telefon` trzeba go podmienić.
- `README.md` to opis projektu po angielsku (portfolio); osobnej instrukcji dla właściciela nie robimy.
  Brakuje w nim linku do działającej strony (`TODO`, po starcie). Zrzuty góry strony są w `docs/desktop.png` i `docs/mobile.png`:
  po zmianie hero, menu albo telefonu trzeba je zrobić od nowa, bez przykładowych produktów na obrazku.
- JSON-LD (w `app/(strona)/page.jsx`) bierze wszystko z `content.js` (adres, `obszar`, usługi, social media).
- Kalkulator celowo pokazuje „ok." (decyzja właściciela), a ceny pokazują brutto z netto obok.
  Stawki są netto, VAT 23% dolicza strona (`kalkulator.vatProcent`). `stawki` w `content.js` to tylko wartości startowe.
- Formularz dziękuje klientowi, gdy zgłoszenie jest w bazie albo mail wyszedł. Gdy zawiodą obie drogi, prosi o telefon.
- **Maile przez Cloudflare Email Routing** (Free): odbiorca `firma.email` musi być zweryfikowanym adresem
  docelowym na koncie Cloudflare, nadawca `formularz@ecopoweruniejow.pl` (stała `NADAWCA` w `worker/mail.js`)
  musi być w domenie z włączonym Email Routing, a domena używać DNS Cloudflare. Bez domeny mail nie wyjdzie, ale zgłoszenie i tak będzie w panelu.
  Nowy adres w `firma.email` trzeba najpierw zweryfikować w Cloudflare. Wysyłka do dowolnych adresów wymagałaby
  płatnego planu, ale nie jest potrzebna. Wysłane maile panel pokazuje jako „dropped" nawet po dostarczeniu.
- **Do zrobienia po podpięciu domeny** (`docs/START.md`, krok 5): Always Use HTTPS, reguła limitu żądań, `workers_dev: false`
  i `preview_urls: false`, a po tygodniu dłuższy HSTS (teraz doba). Do tego czasu adres `workers.dev` służy do testów.
- „Wyloguj” kasuje ciasteczko tylko w tej przeglądarce. Po zgubieniu telefonu trzeba zmienić `HASLO_PANELU` (`docs/START.md`).
- Maile ze zgłoszeniami zostają w skrzynce właściciela: po 2 miesiącach kasuje je sam, żeby zgadzało się z polityką prywatności.
- Dostarczalność do o2.pl jest niepotwierdzona (dokumentacja Cloudflare o tym milczy): sprawdź w dniu startu,
  także folder spam. Worker wie tylko, że Cloudflare przyjął mail, a nie że trafił do skrzynki.
- Limity Cloudflare Free: Worker 100 tys. żądań dziennie (potem `/` i `/produkty` nie działają; chroni reguła limitu z START.md) i 10 ms CPU (błąd 1102), KV 1 GB i 1000 zapisów dziennie,
  D1 500 MB na bazę, statyczne pliki bez limitu.
- Polityka prywatności to wzór, nie porada prawna. Do sprawdzenia DPA Cloudflare (`TODO`). Nowe
  cookies lub narzędzia trzeba w niej opisać. Film z YouTube i Web Analytics są opisane; Cloudflare podaje, że
  statystyki nie używają cookies, a IP odrzuca przy zbieraniu. Skrypt ręczny wymaga `analityka.token`.
- Sekcja opinii jest gotowa, ale niewidoczna, dopóki `opinie` jest puste (brak prawdziwych opinii).
- Lighthouse lokalnie (mobile, 2 przebiegi, grudzień 2026): `/` wynik 80 i 89, dostępność 100, BP 100, SEO 100.
  Porównuj wyniki tylko z tego samego dnia i maszyny. Wydajność na hostingu sprawdź po wdrożeniu.

## Plan prac

- [x] Sticky przycisk „Zadzwoń" (na komputerach w Navbarze, na telefonach i tabletach na dolnym pasku)
- [x] Galeria przed/po (obok siebie), FAQ, Kontakt, „Dlaczego my"
- [x] Panel właściciela `/admin`: produkty, zdjęcia przed/po, ceny usług, zapytania
- [x] Powiadomienia na telefon o nowym zapytaniu, licznik kliknięć w panelu, nowy sklep, teksty bez obietnic (grudzień 2026)
- [x] Pasek z najnowszymi produktami na stronie głównej, link do sklepu (grudzień 2026)
- [x] Kategorie produktów dodawane w panelu, wybór kategorii w sklepie (grudzień 2026)
- [ ] Powiadomienie sprawdzone na prawdziwym telefonie (dopiero po wdrożeniu, wymaga HTTPS)
- [ ] Naprawa wszystkich `TODO` w danych; zdjęcia i produkty dodaje właściciel w panelu
- [~] Formularz wyceny (Worker, Cloudflare Email Routing) – przetestowany na symulatorze, z klauzulą RODO; do włączenia po zakupie domeny
- [x] Kalkulator orientacyjnej ceny (na `stawki`, suwaki)
- [x] Sekcja opinii (`opinie`; pokaże się po dodaniu prawdziwych opinii)
- [x] Pasek „Zadzwoń / Bezpłatna wycena" na dole ekranu telefonu, menu z kalkulatorem i wyceną, formularz zaraz po kalkulatorze
- [x] UX etap 1: metraż z kalkulatora do formularza, wymagany tylko telefon, „Pilne? Zadzwoń" po wysłaniu,
      pole liczbowe przy suwakach (+ „powyżej max – wycena indywidualna"), honeypot, atuty pod hero, Inter + sprzątnięty `globals.css`
- [x] UX etap 2: „Wyceń" na kartach usług (wybiera usługę w kalkulatorze), kontrast WhatsApp (`emerald-700`),
      klikalny telefon/e-mail w stopce, `aria-label`/`aria-expanded` + Esc/klik obok w menu, focus-visible
      i `prefers-reduced-motion` w `globals.css`, FAQ z `id="faq"` i JSON-LD `FAQPage`
- [x] SEO lokalne: `metadata` + Open Graph, JSON-LD (areaServed, sameAs, usługi), `sitemap`, `robots`
- [x] Ukrycie `/wspolpraca` (włącznik `widocznosc`, prawdziwe 404), siatka usług 2×2 / 4, manifest, teksty Footer/Kontakt w `content.js`
- [x] Migracja na Cloudflare (eksport statyczny + Worker), walidacja i pułapki w Workerze, dostępność, polska 404, `next/image`
- [x] Film z YouTube po kliknięciu (`film`), panele za sztukę w kalkulatorze, lokalne SEO w tytule i nagłówkach
- [x] Nowy wygląd (grudzień 2026): kolory i logo firmy, hero z myjką na kostce, usługi jako cennik, formularz z telefonem na początku
- [ ] Start według `docs/START.md`: domena, Email Routing, wdrożenie, zdjęcia, film, test formularza
- [x] Polityka prywatności i klauzula RODO pod formularzem (do uzupełnienia `TODO`)
- [ ] Po starcie: Google Search Console (`docs/START.md`; to nie Profil Firmy)
- [ ] Web Analytics w dniu startu (`docs/START.md`, kod gotowy, włącznik `analityka.wlaczona`)
- [ ] Po starcie: komunikat sezonowy z prawdziwą treścią i terminem

Odłożone (grudzień 2026): podstrony usług (kod gotowy, wyłączony), opinie dodawane w panelu oraz prostsze ceny usług:
jedna cena brutto na liście i w kalkulatorze (dziś lista pokazuje brutto, a suwak netto), suma „od ok.”, netto małym drukiem,
w panelu wpisywanie brutto. Przed wdrożeniem zapytać właściciela o okrągłe ceny brutto i minimalną kwotę zlecenia.

Odrzucone: suwak przed/po i zdjęcie w formularzu (zamiast tego dopisek o wysłaniu zdjęcia przez WhatsApp).

## Przed zakończeniem zadania

- `npm run lint` i `npm run build` przechodzą.
- Wygląd sprawdzony na wąskim ekranie.
- Edycja `content.js` przez laika nadal jest bezpieczna.
- Zmiany w panelu lub Workerze sprawdzone przez `npm run preview`.
- Zaktualizuj „Znane problemy" i „Plan prac", jeśli coś domknąłeś.

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
