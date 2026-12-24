# Start strony Eco-Power

Strona czeka na domenę `ecopoweruniejow.pl` i zdjęcia. Nazwy w panelach Hostido, Cloudflare i Google
mogą się nieco różnić od opisanych.

## Wersja próbna (działa od 24.12.2026)

Strona stoi na Cloudflare pod adresem `eco-power.<subdomena konta>.workers.dev`, bez domeny i bez maili (zapytania widać
w panelu). Google jej nie pokazuje, bo ten adres ma `noindex`, ale wejdzie na nią każdy, kto zna link.

- **Nowa wersja kodu:** `npm run deploy` w folderze projektu. Po dodaniu pliku w `migrations/` najpierw `npm run baza`.
- **Logowanie Wranglera** tylko z potrzebnymi uprawnieniami (bez dostępu do płatności):
  ```bash
  npx wrangler login --device --scopes account:read user:read workers_scripts:write workers_kv:write d1:write
  ```
- **Szyfrowanie włącza się samo:** nawet po wpisaniu adresu z `http://` strona i panel otwierają się przez `https://`.
- **Przed prawdziwym startem** usuń w panelu próbne produkty, zdjęcia i zapytania oraz ustaw nowe hasło, jeśli próbne znał ktoś jeszcze.

## Wiadomość do wujka: panel

Wyślij ją po uruchomieniu strony. Hasło podaj przez telefon albo osobiście, nie w tej samej wiadomości.

> Masz już panel, w którym sam dodasz produkty i zdjęcia: **ecopoweruniejow.pl/admin**
>
> 1. Otwórz adres w telefonie i wpisz hasło. Telefon może je zapamiętać.
> 2. Dodaj panel do ekranu głównego, będzie działał jak aplikacja. Android (Chrome): trzy kropki → „Dodaj do ekranu
>    głównego”. iPhone (Safari): przycisk udostępniania → „Do ekranu początkowego”.
> 3. **Produkty:** „Dodaj”, zrób zdjęcie albo wybierz z galerii, wpisz nazwę, cenę i opis, zapisz. Produkt od razu jest na
>    stronie. Gdy się skończy, wyłącz „Dostępny”.
>    Produkty możesz pogrupować: **Produkty → Kategorie**. Nazwy wymyślasz sam, a klient wybiera je w sklepie.
> 4. **Galeria:** zdjęcia przed i po, z tego samego miejsca.
> 5. **Ceny:** wpisujesz netto, VAT dolicza się sam. Kalkulator na stronie też się zmieni.
> 6. **Zapytania:** wiadomości ze strony. Jednym dotknięciem oddzwaniasz.
> 7. **Maile:** panel sam kasuje zapytania po 2 miesiącach, bo tak obiecujemy klientom. Kopie w poczcie kasuj sam,
>    razem z koszem. Zostaw tylko sprawy, które skończyły się zleceniem.
> 8. **Zgubiony telefon:** zadzwoń do mnie od razu, zmienię hasło do panelu.

## Wiadomość do wujka: zdjęcia

> Potrzebuję zdjęć na stronę:
>
> 1. **Przed i po:** kilka par, najlepiej 3–6. Każda para z tego samego miejsca i pod tym samym kątem.
> 2. **Jedno ładne zdjęcie poziome** z pracy. Będzie widoczne przy udostępnianiu linku do strony.
>
> Telefon trzymaj poziomo, rób zdjęcia w dzień. Pokazuj tylko efekt pracy: bez twarzy, tablic
> rejestracyjnych i numerów domów. Na zdjęcia cudzych posesji i budynków zapytaj właściciela o zgodę.
>
> Wyślij **oryginały jako pliki** (Google Drive, WeTransfer albo mail), nie przez Messengera ani WhatsAppa,
> bo te je psują. Przy każdej parze napisz, co to za praca, np. „mycie podjazdu, Turek”. Nie musisz niczego
> zmniejszać. Jeśli masz iPhone'a, ustaw Aparat → Formaty → Najbardziej zgodne, żeby zdjęcia były w JPG.

## Wiadomość do wujka: opisy usług

> Przygotowuję osobne strony dla każdej usługi, żeby łatwiej znajdowano Cię w Google. Pisz swoimi słowami,
> tak jak mówisz klientowi. Może być nagranie głosowe albo punkty, ja to uporządkuję. Podawaj tylko to,
> co naprawdę robisz. Jeśli na coś nie masz odpowiedzi, pomiń to pytanie.
>
> Odpowiedz osobno dla każdej usługi: **mycie kostki brukowej, czyszczenie elewacji, mycie paneli
> fotowoltaicznych, sprzątanie wspólnot**.
>
> 1. Jak wygląda praca krok po kroku, od przyjazdu do końca?
> 2. Jakich środków i sprzętu używasz?
> 3. Co jest w cenie, a za co płaci się dodatkowo?
> 4. Czego nie robisz albo w jakich sytuacjach odmawiasz?
> 5. Czy jest minimalne zlecenie? Jeśli tak, jakie?
> 6. Ile trwa typowe zlecenie, np. 100 m² kostki albo 20 paneli?
> 7. Kiedy najlepiej to zamówić? Czy jest pora roku, w której tego nie robisz?
> 8. O co klienci pytają najczęściej przez telefon? Napisz 2–3 pytania i swoje odpowiedzi.
> 9. W których miejscowościach już to robiłeś?
> 10. Masz zdjęcia z tej usługi? Dołącz je tak samo jak pozostałe.

## Włączanie podstron usług

1. Wpisz odpowiedzi do pola `podstrona` tej usługi w `uslugi` w `data/content.js` (wzór jest nad listą usług).
   Nie dopisuj nic od siebie i nie twórz stron pod poszczególne miasta.
2. W `widocznosc.podstronyUslug` ustaw tę usługę na `true`.
3. `npm run lint`, `npm run build`. Podstrona pojawi się razem z linkiem na karcie usługi i w mapie strony.

Bez pola `wstep` podstrona się nie pojawi, nawet przy `true`. Pozostałe puste pola są po prostu pomijane,
ale podstrona z samym wstępem będzie zbyt uboga, więc włączaj ją dopiero z pełną odpowiedzią.

## Przygotowanie zdjęć

Pary przed/po i produkty dodaje się w panelu, który sam je zmniejsza. Poniższe kroki są potrzebne tylko dla zdjęcia
podglądu linku i zdjęć na podstronach usług.

1. Utwórz w projekcie folder `zdjecia-surowe/` (nie trafia do repozytorium) i wrzuć do niego pliki.
2. Zdjęcie do podglądu linku nazwij `udostepnianie.jpg`, a zdjęcia do podstron usług dowolnie.
3. Uruchom `npm run zdjecia`. Gotowe pliki trafią do `public/zdjecia/`: do 1600 px, JPG, bez danych GPS.
   Plik `udostepnianie` zostanie wykadrowany do 1200×630 px.
4. Pliki HEIC trzeba wcześniej zamienić na JPG. Skrypt je pomija i wypisuje na końcu.

## Zgubiony telefon albo hasło, które ktoś poznał

„Wyloguj” działa tylko na jednym telefonie. Wszystkich wylogowuje dopiero zmiana hasła:

1. `npx wrangler secret put HASLO_PANELU` i nowe hasło (albo Worker → **Settings → Variables and Secrets**).
2. Wejdź na `/admin` na swoim telefonie: ma poprosić o hasło.
3. Podaj nowe hasło wujkowi przez telefon albo osobiście.
4. Jeśli na zgubionym telefonie była poczta o2.pl, zmień też hasło do niej.

## Lista na dzień startu

### 0. Zabezpieczenie kont
Kto przejmie konto GitHub lub Cloudflare, może podmienić stronę i zobaczyć zapytania klientów.
- [ ] Włącz logowanie dwuetapowe (2FA) na GitHubie i w Cloudflare. Kody zapasowe trzymaj poza telefonem.
- [ ] To samo w Hostido i na skrzynce o2.pl, jeśli to oferują. Na każdym koncie inne hasło.

### 1. Zakup domeny (wujek)
- [ ] Kup `ecopoweruniejow.pl` w Hostido **na dane wujka lub firmy**. Sprawdź cenę odnowienia i włącz przypomnienie.
      Zrób to jak najszybciej, nawet gdy reszta nie jest gotowa.
- [ ] Napisz „domena kupiona”. Dopiero wtedy wpisujemy ją do `firma.adresStrony`.

### 2. Domena w Cloudflare
- [ ] Cloudflare → **Add a domain** → `ecopoweruniejow.pl` → plan **Free**.
- [ ] Skopiuj dwa serwery nazw, które poda Cloudflare.
- [ ] Hostido → domena → **serwery DNS** → wpisz te dwa adresy. Wyłącz DNSSEC, jeśli jest włączony.
- [ ] Poczekaj na status **Active** i maila od Cloudflare. Zwykle kilka godzin, czasem do 48 godzin.

### 3. Email Routing
- [ ] Cloudflare → domena → **Email → Email Routing** → **Get started**.
- [ ] Dodaj adres docelowy `arti19-89@o2.pl`.
- [ ] Wujek otwiera maila od Cloudflare (sprawdź też spam w o2.pl) i klika **Verify email address**.
- [ ] Utwórz adres, np. `kontakt@ecopoweruniejow.pl` → `arti19-89@o2.pl`.
- [ ] Zatwierdź rekordy DNS, które doda Cloudflare (MX, SPF, DKIM). Status ma być **Enabled**.

### 4. Publikacja kodu i Worker
- [ ] Wpisz `firma.adresStrony: "https://ecopoweruniejow.pl"` w `data/content.js`.
- [ ] Wgraj zdjęcie podglądu linku i ustaw `seo.obrazek: "/zdjecia/udostepnianie.jpg"`.
- [ ] Wklej link do filmu w `film.youtube`. Opcjonalnie dodaj podgląd `film.podglad`.
- [ ] Włącz podstrony usług, które mają już treść (patrz wyżej). Pozostałe mogą dojść później.
- [ ] `npm run lint`, `npm run build`, obejrzyj stronę przez `npm run preview` w widoku telefonu.
- [x] Baza `eco-power` (w Unii Europejskiej, `--jurisdiction eu`) i magazyn zdjęć `ZDJECIA` założone, numery wpisane
      w `wrangler.jsonc`. Na innym koncie Cloudflare trzeba je założyć od nowa i podmienić numery:
      ```bash
      npx wrangler d1 create eco-power --jurisdiction eu
      npx wrangler kv namespace create ZDJECIA
      npm run baza
      ```
- [ ] Połącz zmiany z `main` i wypchnij:
      ```bash
      git switch main
      git merge --ff-only panel-admina
      git push origin main
      ```
- [ ] Cloudflare → **Workers & Pages** → `eco-power` → **Settings → Builds → Connect** → repozytorium `washBrand`:
      gałąź `main`, budowanie `npm run build`, wdrożenie `npx wrangler deploy`. Zrób to dopiero po połączeniu zmian z `main`,
      bo starsza wersja z `main` nadpisałaby obecną. Od tej pory strona aktualizuje się sama po `git push`.
- [ ] Worker → **Settings → Variables and Secrets → Add → Secret**: nazwa `HASLO_PANELU`, wartość to hasło do panelu
      (co najmniej 12 znaków, najlepiej kilka przypadkowych słów). Bez niego panel się nie otworzy.
- [ ] Zaloguj się na `/admin`, dodaj próbny produkt ze zdjęciem, sprawdź go na stronie i usuń.
- [ ] Na telefonie wujka (Chrome): panel → menu → **Dodaj do ekranu głównego**, potem **Zapytania** → włącz powiadomienia
  i kliknij **Wyślij próbne powiadomienie** przy zablokowanym ekranie. Jeśli przychodzi z opóźnieniem, wyłącz oszczędzanie
  baterii dla Chrome (Ustawienia → Aplikacje → Chrome → Bateria → bez ograniczeń).

### 5. Podpięcie domeny
- [ ] Worker `eco-power` → **Settings → Domains & Routes → Add → Custom Domain** → `ecopoweruniejow.pl`.
- [ ] To samo dla `www.ecopoweruniejow.pl`, a w **Rules** dodaj przekierowanie z `www` na adres bez `www`.
- [ ] Cloudflare → domena → **SSL/TLS → Edge Certificates** → włącz **Always Use HTTPS**. Panel, stronę główną, sklep
      i formularze Worker i tak sam przenosi na `https://`; ten przełącznik obejmuje też pozostałe pliki.
- [ ] Otwórz `http://ecopoweruniejow.pl/admin` (bez „s”): adres ma sam zmienić się na `https://`, a kłódka ma być prawidłowa.
- [ ] Cloudflare → domena → **Security** → reguły limitu żądań (**Rate limiting rules**) → dodaj regułę.
      Darmowy plan daje jedną, tylko po ścieżce, z okresem 10 s:
      - warunek: ścieżka równa się `/` **lub** równa się `/produkty` **lub** zaczyna się od `/uslugi/` **lub** zaczyna się od `/api/`,
        czyli w edytorze wyrażeń:
        `(http.request.uri.path eq "/") or (http.request.uri.path eq "/produkty") or (starts_with(http.request.uri.path, "/uslugi/")) or (starts_with(http.request.uri.path, "/api/"))`
      - limit: 20 żądań na 10 s z jednego adresu IP, akcja **Block** na 10 s.

      Reguła chroni darmowy limit 100 tys. żądań Workera na dobę: po jego przekroczeniu te adresy przestają działać do północy
      UTC. Utrudnia zalewanie strony, ale go nie wyklucza. `/media/*` jest poza regułą, bo lista produktów pobiera
      naraz wiele zdjęć.
- [ ] Zapisz w panelu produkt z 5 zdjęciami. Jeśli pojawi się błąd, podnieś limit do 30.
- [ ] Gdy domena działa, wyłącz adres testowy `workers.dev` i adresy podglądu, bo reguła limitu ich nie obejmuje.
      W `wrangler.jsonc` pod `"main"` dopisz i wypchnij:
      ```jsonc
      "workers_dev": false,
      "preview_urls": false,
      ```
      Potem Worker → **Settings → Build → Branch control** → wyłącz **Enable Preview Builds** i sprawdź,
      że stary adres `workers.dev` już się nie otwiera. Samo wyłączenie w panelu Cloudflare nie wystarczy: wróciłoby przy wdrożeniu.
- [ ] Po tygodniu bez problemów z kłódką wydłuż HSTS w `public/_headers` **i** `worker/naglowki.js`
      z `max-age=86400` (doba) na `max-age=31536000` (rok). Bez `includeSubDomains` i `preload`.

### 6. Web Analytics
- [ ] Cloudflare → **Web Analytics** → włącz dla `ecopoweruniejow.pl` (przy domenie w Cloudflare to automatyczna konfiguracja).
- [ ] W `data/content.js` ustaw `analityka.wlaczona: true`, zmień `politykaPrywatnosci.aktualizacja` na dzisiejszą datę
      i wypchnij zmianę. Polityka prywatności sama pokaże opis statystyk.
- [ ] Otwórz stronę, a po chwili sprawdź, czy wejście widać w panelu Web Analytics. W konsoli przeglądarki nie może być
      błędów „Content Security Policy” (adresy statystyk są już dozwolone w `public/_headers`).
- [ ] Jeśli po kilku godzinach nic nie widać: skopiuj token z panelu (**Manage site**) do `analityka.token`
      i wypchnij zmianę. Dokumentacja Cloudflare nie potwierdza automatycznego wstawiania skryptu dla Workers.
- [ ] Narzędzia przeglądarki → **Application → Cookies**: sprawdź, czy strona nie zapisuje ciasteczek.
      Jeśli pojawi się ciasteczko Cloudflare, np. `__cf_bm`, wyłącz funkcję, która je ustawia, albo dopisz je do polityki.

Analityka nie liczy kliknięć w telefon. Wujek powinien pytać klientów, skąd znaleźli firmę.

### 7. Test na telefonie
- [ ] Przejdź kalkulator: kostka w m², panele w sztukach, przycisk „Przekaż do wyceny”, przycisk WhatsApp.
- [ ] Wyślij formularz prawdziwym numerem i sprawdź, czy strona pokazuje podziękowanie.
- [ ] Sprawdź skrzynkę o2.pl **i spam**. Jeśli mail jest w spamie: oznacz „to nie spam” i dodaj nadawcę do kontaktów.
- [ ] W źródle maila sprawdź, czy SPF i DKIM mają wynik `pass`.
- [ ] Wyślij 2–3 kolejne zgłoszenia w różnych porach i sprawdź, czy wszystkie dochodzą.
- [ ] Worker → logi: nie ma błędów `1102`, `Panel:`, `Strona:` ani `Formularz: wysyłka nieudana`.
- [ ] Sprawdź, czy zgłoszenie widać też w panelu w „Zapytaniach” i czy telefon wujka otwiera panel z ekranu głównego.
- [ ] Sprawdź `/wspolpraca` i, dopóki nie ma produktów, `/produkty` (mają dać 404), `/robots.txt`, `/sitemap.xml` i politykę prywatności.
- [ ] Odtwórz film i podziel się linkiem na Messengerze, żeby zobaczyć podgląd.

Panel Email Routing pokazuje wysłane maile jako „dropped” nawet po dostarczeniu, więc o wyniku decyduje skrzynka.
Zgłoszenia są zawsze w panelu, więc nawet gdy mail nie dojdzie, nic nie ginie.
Jeśli maile nie dochodzą, przejdź do planu awaryjnego poniżej.

#### Plan awaryjny: maile w spamie lub niedochodzące

Zgłoszenia nie giną, bo są w panelu. Na ten czas wujek powinien zaglądać do „Zapytań” kilka razy dziennie,
żeby żadne zapytanie nie przepadło.

**Co sprawdzić, po kolei:**
- [ ] **Logi Workera:** czy jest `Formularz: wysyłka nieudana (kod)`. Kod `E_SENDER_NOT_VERIFIED` lub
      `E_SENDER_DOMAIN_NOT_AVAILABLE` oznacza problem z domeną nadawcy, `E_RECIPIENT_NOT_ALLOWED` z adresem odbiorcy.
      Pełna lista kodów jest w dokumentacji Cloudflare Email Service.
- [ ] **Email Routing:** status domeny to **Enabled**, a `arti19-89@o2.pl` ma status zweryfikowanego.
- [ ] **Nagłówki maila** (o2.pl → wiadomość → pokaż źródło), linia `Authentication-Results`:
      - `spf=pass`: serwer miał prawo wysłać mail,
      - `dkim=pass` z `d=ecopoweruniejow.pl`: podpis pasuje do naszej domeny,
      - `dmarc=pass`: SPF lub DKIM zgadza się z domeną w polu „Od”.
- [ ] **DNS w Cloudflare** (domena → DNS → Records):
      - MX na `route1/2/3.mx.cloudflare.net`,
      - TXT `@`: `v=spf1 include:_spf.mx.cloudflare.net ~all`,
      - TXT `cf2024-1._domainkey` (DKIM).
      Brakujące rekordy dodaje przycisk naprawy w ustawieniach Email Routing. Na domenie ma być tylko jeden rekord SPF.
- [ ] **DMARC:** jeśli go nie ma, dodaj TXT `_dmarc` o treści `v=DMARC1; p=none`. Tryb `none` tylko obserwuje
      i niczego nie blokuje. Ostrzejszy `quarantine` lub `reject` włączaj dopiero, gdy SPF i DKIM mają wynik `pass`.
- [ ] **Skrzynka o2.pl:** dodaj `formularz@ecopoweruniejow.pl` do kontaktów, oznacz maile „to nie spam”,
      a jeśli panel o2.pl na to pozwala, ustaw regułę przenoszącą je do odebranych.
- [ ] **Test z innej skrzynki:** dodaj w Email Routing zweryfikowany adres Gmail i wyślij na niego próbny mail.
      Jeśli w Gmailu nagłówki są poprawne, a w o2.pl mail nie dochodzi, problem leży po stronie o2.pl.

**Opcje zapasowe, od najprostszej (żadnej nie wdrażamy teraz):**
1. **Inna skrzynka odbiorcza:** zgłoszenia na zweryfikowany adres Gmail, a publiczny adres na stronie bez zmian.
   Darmowe. Wymaga osobnego pola z adresem odbiorcy i Gmaila sprawdzanego przez wujka.
2. **Dwóch odbiorców:** to samo, ale kopia idzie też na o2.pl. Darmowe, chroni przed awarią jednej skrzynki.
3. **Resend z własną domeną:** powrót do poprzedniego rozwiązania, wymaga konta, klucza i rekordów DNS.
   Przed wyborem sprawdź aktualne limity darmowego planu.
4. **Cloudflare Email Sending:** pełna wysyłka z domeną nadawczą. Wymaga płatnego planu Workers
   i mieści się w budżecie, ale to usługa w wersji beta. Przed wyborem sprawdź aktualną cenę.

### 8. Google Search Console (darmowe, to nie Profil Firmy)
- [ ] Wejdź na [search.google.com/search-console](https://search.google.com/search-console) i zaloguj się kontem Google.
- [ ] Wybierz typ **Domena** i wpisz `ecopoweruniejow.pl`.
- [ ] Skopiuj rekord TXT od Google i dodaj go w Cloudflare → DNS (typ TXT, nazwa `@`). Kliknij **Zweryfikuj**.
- [ ] **Mapy witryn** → dodaj `https://ecopoweruniejow.pl/sitemap.xml`.
- [ ] **Sprawdzanie adresu URL** → adres strony głównej → **Poproś o zindeksowanie**.
- [ ] Po kilku dniach zajrzyj do **Strony** i **Skuteczność**. Indeksacja bywa kwestią dni lub tygodni.
