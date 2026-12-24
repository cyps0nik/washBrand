// =====================================================================
// data/content.js – JEDNO miejsce z treścią strony Eco-Power.
// Zmieniasz tekst w cudzysłowach. Nie usuwaj przecinków, nawiasów ani nazw
// przed dwukropkiem (np. "nazwa:"), bo strona przestanie działać.
// Pola z "TODO" to dane przykładowe – trzeba je podmienić na prawdziwe.
//
// Produktów, zdjęć realizacji i cen usług NIE zmienia się tutaj, tylko w panelu: /admin
// =====================================================================

export const firma = {
    nazwa: "Eco-Power",
    telefon: "+48 609 447 056",
    email: "arti19-89@o2.pl",                         // na ten adres przychodzą też zgłoszenia z formularza
    miasto: "ul. Targowa 29 lok. 25, 99-210 Uniejów", // UWAGA: to pełny adres (nazwa pola historyczna)
    miejscowosc: "Uniejów",                           // do SEO i nagłówków
    ulica: "ul. Targowa 29 lok. 25",                  // do danych dla Google (sama ulica i numer)
    kodPocztowy: "99-210",                            // do danych dla Google
    zasiegKm: 70,                                     // promień dojazdu; zgodny z FAQ
    // Miejscowości w zasięgu – do opisu w Google i danych o obszarze działania
    obszar: ["Uniejów", "Turek", "Koło", "Poddębice", "Dąbie", "Łęczyca", "Konin", "Sieradz"],
    adresStrony: "",                                  // TODO: po potwierdzeniu zakupu domeny wpisać "https://ecopoweruniejow.pl"
    nip: "8281383349",
    wlasciciel: "Artur Tomczyk",                      // administrator danych w polityce prywatności
    facebook: "https://www.facebook.com/profile.php?id=100048712626636",
    instagram: "https://www.instagram.com/ecopower2023/"
};

// Link dla osób używających klawiatury i czytników ekranu (widoczny po naciśnięciu Tab)
export const dostepnosc = {
    przejdzDoTresci: "Przejdź do treści"
};

// Włączniki części strony: true = widać, false = ukryte (nic nie trzeba kasować).
// Włączaj dopiero, gdy niżej w tym pliku są PRAWDZIWE dane, bo teraz są tam przykłady.
// Produkty i galeria nie mają włącznika: pokazują się same, gdy coś dodasz w panelu (/admin).
export const widocznosc = {
    wspolpraca: false,  // podstrona /wspolpraca (dane: `zaufaliNam`); wyłączona = „nie znaleziono"
    // Podstrony usług (dane: `podstrona` w `uslugi`). Każdą włączasz osobno, gdy ma prawdziwą treść.
    // Bez wpisanego pola "wstep" podstrona i tak się nie pojawi.
    podstronyUslug: {
        kostka: false,
        elewacja: false,
        panele: false,
        wspolnoty: false
    }
};

// Statystyki odwiedzin (Cloudflare Web Analytics). Włączane w dniu startu, patrz docs/START.md.
export const analityka = {
    wlaczona: false,    // true = polityka prywatności opisuje statystyki
    token: ""           // tylko jeśli Cloudflare nie wstawi skryptu sam: token z panelu Web Analytics
};

// Menu na górze strony. "link" z # prowadzi do sekcji na stronie głównej, bez # – do podstrony.
export const menu = [
    { id: "uslugi", nazwa: "Usługi", link: "/#uslugi" },
    { id: "kalkulator", nazwa: "Kalkulator", link: "/#kalkulator" },
    { id: "wycena", nazwa: "Wycena", link: "/#formularz" },
    // „Produkty" pokażą się, gdy w panelu jest widoczny produkt, a „Współpraca" po włączeniu w `widocznosc`
    { id: "produkty", nazwa: "Produkty", link: "/produkty", tylkoGdy: "produkty" },
    { id: "wspolpraca", nazwa: "Współpraca", link: "/wspolpraca", tylkoGdy: "wspolpraca" },
    { id: "kontakt", nazwa: "Kontakt", link: "/#kontakt" }
];

// Opis strony dla Google i przy udostępnianiu linku (Facebook, Messenger, WhatsApp).
// Tytuł najlepiej do ~60 znaków, opis do ~155 znaków.
export const seo = {
    tytul: "Eco-Power Uniejów – mycie kostki, elewacji i paneli PV",
    opis: "Eco-Power: mycie kostki, elewacji i paneli fotowoltaicznych oraz sprzątanie wspólnot. Uniejów, Turek, Koło, Poddębice i okolice do 70 km. Bezpłatna wycena.",
    // Obrazek przy udostępnianiu linku (1200×630 px), na razie rysunek.
    // TODO: podmienić na zdjęcie realizacji, np. "/zdjecia/udostepnianie.jpg"
    obrazek: "/udostepnianie.jpg"
};

// Sekcja „Kontakt" na dole strony głównej
export const kontakt = {
    naglowek: "Chcesz odświeżyć kostkę, elewację albo panele?",
    opis: "Zadzwoń do nas lub napisz, aby umówić się na bezpłatną wycenę.",
    // Opcjonalne dodatkowe zdanie. Poprzedni tekst:
    // "Zakup naszych produktów możliwy jest również bezpośrednio przez telefon."
    dopisek: "",
    przyciskEmail: "Napisz do nas"
};

// Strona „nie znaleziono" (błąd 404)
export const strona404 = {
    naglowek: "Nie znaleziono strony",
    opis: "Ta strona nie istnieje albo została przeniesiona.",
    przycisk: "Wróć na stronę główną"
};

// Stopka (na każdej podstronie)
export const stopka = {
    opis: "Profesjonalne mycie kostki brukowej, elewacji i paneli fotowoltaicznych oraz sprzątanie wspólnot mieszkaniowych.",
    obszarNaglowek: "Obszar działania:"      // pod spodem strona pokazuje miejscowości z firma.obszar
};

// Pasek z przyciskami przyklejony do dołu ekranu (widoczny tylko na telefonach).
export const pasekMobilny = {
    opis: "Szybki kontakt",                  // nazwa paska dla czytników ekranu
    zadzwon: "Zadzwoń",
    wycena: "Bezpłatna wycena"
};

export const hero = {
    naglowek: "Mycie elewacji, kostki brukowej i paneli fotowoltaicznych w Uniejowie i okolicach",
    podtytul: "Usuwamy mech, glony i zabrudzenia z podjazdów, ścian i paneli. Pracujemy przy domach i we wspólnotach mieszkaniowych.",
    przyciskGlosny: "Zadzwoń teraz",
    przyciskCichy: "Oblicz cenę",           // prowadzi do kalkulatora
    // Krótkie atuty pod przyciskami. Pisz tylko prawdę; zasięg trzymaj zgodny z firma.zasiegKm.
    atuty: ["Bezpłatna wycena", "Dojazd do 70 km", "Własny sprzęt"]
};

// Pole "podstrona" w każdej usłudze to treść jej osobnej strony. Wzór wypełnienia:
//   opisSeo: "Jedno zdanie do wyników Google, do ~155 znaków.",
//   wstep: "Kilka zdań o usłudze własnymi słowami.",
//   kroki: ["Pierwszy krok", "Drugi krok"],             a tak samo wCenie i czegoNieRobimy
//   informacje: ["Minimalne zlecenie: ...", "Typowy czas pracy: ...", "Najlepszy termin: ..."],
//   miejscowosci: ["Turek", "Koło"],                    tylko tam, gdzie naprawdę to robiliśmy
//   pytania: [{ id: "p1", pytanie: "...", odpowiedz: "..." }],
//   zdjecia: [{ id: "z1", plik: "/zdjecia/podjazd-po.jpg", opis: "Czysty podjazd po myciu" }]
// Zmieniając "adres", zmieniasz link do podstrony: same małe litery, cyfry i myślniki.
//
// Rysunek przy usłudze strona dobiera sama po "id" (components/Powierzchnia.jsx).
//
// Usługi z kalkulatora (kostka, elewacja, panele) mają cenę z panelu, dlatego nie ma jej tutaj.
// Pole "cena" wpisuj tylko przy usłudze bez stawki, np. „wycena indywidualna".
export const uslugi = [
    {
        id: "kostka",
        nazwa: "Mycie kostki brukowej",
        opis: "Usuwamy mech, glony i ciężkie zabrudzenia z chodników, podjazdów i placów.",
        // TODO: treść od właściciela. Puste pola nie pokazują się na stronie.
        podstrona: {
            adres: "mycie-kostki-brukowej",
            opisSeo: "",
            wstep: "",
            kroki: [],
            wCenie: [],
            czegoNieRobimy: [],
            informacje: [],
            miejscowosci: [],
            pytania: [],
            zdjecia: []
        },
    },
    {
        id: "elewacja",
        nazwa: "Czyszczenie elewacji",
        opis: "Mycie ciśnieniowe i chemiczne elewacji budynków jedno i wielorodzinnych.",
        // TODO: treść od właściciela. Puste pola nie pokazują się na stronie.
        podstrona: {
            adres: "czyszczenie-elewacji",
            opisSeo: "",
            wstep: "",
            kroki: [],
            wCenie: [],
            czegoNieRobimy: [],
            informacje: [],
            miejscowosci: [],
            pytania: [],
            zdjecia: []
        },
    },
    {
        id: "panele",
        nazwa: "Mycie paneli fotowoltaicznych",
        opis: "Myjemy panele wodą demineralizowaną, która ogranicza powstawanie smug. Czyste panele lepiej wykorzystują słońce.",
        // TODO: treść od właściciela. Puste pola nie pokazują się na stronie.
        podstrona: {
            adres: "mycie-paneli-fotowoltaicznych",
            opisSeo: "",
            wstep: "",
            kroki: [],
            wCenie: [],
            czegoNieRobimy: [],
            informacje: [],
            miejscowosci: [],
            pytania: [],
            zdjecia: []
        },
    },
    {
        id: "wspolnoty",
        nazwa: "Sprzątanie wspólnot mieszkaniowych",
        opis: "Regularne sprzątanie i utrzymanie czystości terenów wspólnot oraz części wspólnych.",
        cena: "wycena indywidualna",
        // TODO: treść od właściciela. Puste pola nie pokazują się na stronie.
        podstrona: {
            adres: "sprzatanie-wspolnot-mieszkaniowych",
            opisSeo: "",
            wstep: "",
            kroki: [],
            wCenie: [],
            czegoNieRobimy: [],
            informacje: [],
            miejscowosci: [],
            pytania: [],
            zdjecia: []
        },
    }
];

// Stałe napisy na podstronach usług
export const podstronyUslugTeksty = {
    wrocDoUslug: "Wszystkie usługi",
    kroki: "Jak wygląda praca",
    wCenie: "Co jest w cenie",
    czegoNieRobimy: "Czego nie obejmuje usługa",
    informacje: "Warto wiedzieć",
    miejscowosci: "Gdzie już pracowaliśmy",
    zdjecia: "Zdjęcia z realizacji",
    pytania: "Częste pytania",
    wycena: "Zamów bezpłatną wycenę"
};

// Nagłówek sekcji usług
export const uslugiSekcja = {
    naglowek: "Usługi Eco-Power w Uniejowie i okolicach",
    opis: "Ceny są orientacyjne. Dokładną kwotę poznasz w bezpłatnej wycenie."
};

// Przyciski na kartach usług. „Wyceń" pokazuje się przy usługach, które mają suwak w kalkulatorze;
// pozostałe (np. wspólnoty) dostają przycisk prowadzący do formularza.
export const uslugiPrzyciski = {
    wycen: "Wyceń w kalkulatorze",
    zapytaj: "Zapytaj o wycenę",
    wiecej: "Więcej o usłudze",  // link na karcie, widoczny po włączeniu podstrony
    // Wzór ceny na karcie. Kwoty i jednostkę strona wstawia sama w miejsce nawiasów { }.
    cenaWzor: "od {brutto} zł/{jednostka} brutto ({netto} zł netto)"
};

// Teksty podstrony „Produkty". Same produkty dodaje się w panelu (/admin);
// bez widocznego produktu podstrony nie ma („nie znaleziono").
// Nagłówek i opis są też nad paskiem z najnowszymi produktami na stronie głównej.
export const produktySekcja = {
    naglowek: "Nasze produkty",
    opis: "Środki do mycia, impregnaty i inne rzeczy, które możesz u nas kupić. Zadzwoń albo zapytaj o wybrany produkt.",
    opisSeo: "Środki czyszczące, impregnaty i inne produkty dostępne w Eco-Power w Uniejowie. Sprawdź zdjęcia i ceny, zamów przez telefon.",
    zobaczWszystkie: "Zobacz wszystkie produkty",  // przycisk na stronie głównej; liczbę produktów strona dopisuje sama
    // Kategorie wymyśla się w panelu. Te dwa przyciski strona dodaje sama:
    kategorie: "Kategorie produktów",  // czytane przez czytniki ekranu
    wszystkie: "Wszystkie",
    pozostale: "Pozostałe",            // produkty bez kategorii
    jakZamawiac: "Jak zamawiać?",
    jakZamawiacOpis: "Zadzwoń albo otwórz produkt i wybierz „Zapytaj o produkt”. Oddzwonimy i przygotujemy zamówienie do odbioru lub ustalimy szczegóły dostawy.",
    dostepny: "Dostępny",
    niedostepny: "Chwilowo brak",
    zadzwon: "Zadzwoń",
    zapytaj: "Zapytaj o produkt",
    blad: "Nie udało się wczytać produktów. Odśwież stronę albo zadzwoń:",
    // Krótki formularz w oknie produktu
    poleWiadomosc: "Wiadomość (opcjonalnie)",
    przykladWiadomosc: "np. potrzebuję 2 sztuki, odbiór w Uniejowie",
    wyslij: "Wyślij pytanie"
};

// Sekcja „Dlaczego warto nas wybrać?". Pisz tak, żeby niczego nie gwarantować: klient może Cię za to rozliczyć.
export const dlaczegoMySekcja = {
    naglowek: "Dlaczego warto nas wybrać?"
};

export const dlaczegoMy = [
    {
        id: "szybko",
        tytul: "Sprawna realizacja",
        opis: "Szanujemy Twój czas. Ustalamy dogodny termin i sprawnie bierzemy się do pracy.",
    },
    {
        id: "sprzet",
        tytul: "Własny sprzęt",
        opis: "Korzystamy z profesjonalnych myjek ciśnieniowych i sprawdzonych środków czyszczących.",
    },
    {
        id: "gwarancja",
        tytul: "Dbałość o efekt",
        opis: "Zależy nam na dobrym efekcie, dlatego sposób mycia dobieramy do powierzchni.",
    },
    {
        id: "doswiadczenie",
        tytul: "Doświadczenie",
        opis: "Na co dzień myjemy kostkę, elewacje i panele. Wiemy, jak podejść do różnych zabrudzeń.",
    },
];

// Teksty sekcji ze zdjęciami przed/po. Zdjęcia dodaje się w panelu (/admin);
// bez nich sekcja się nie pokazuje.
export const galeriaSekcja = {
    naglowek: "Nasze realizacje",
    opis: "Najlepszym dowodem naszej skuteczności są efekty. Zobacz różnicę.",
    przed: "Przed",                          // podpisy na zdjęciach
    po: "Po"
};

// Częste pytania na stronie głównej
export const faqSekcja = {
    naglowek: "Często zadawane pytania"
};

export const faq = [
    {
        id: "f1",
        pytanie: "Czy wyjeżdżacie poza miasto?",
        odpowiedz: "Tak, obsługujemy Uniejów oraz teren w promieniu do 70 km od miasta.",
    },
    {
        id: "f2",
        pytanie: "Czy muszę przygotować dostęp do prądu i wody?",
        odpowiedz: "Wymagamy jedynie dostępu do ujęcia wody (kranu zewnętrznego). Posiadamy długie węże, więc odległość zazwyczaj nie jest problemem. O prąd zapytamy w zależności od używanego sprzętu.",
    },
    {
        id: "f3",
        pytanie: "Czy wycena usługi kosztuje?",
        odpowiedz: "Nie, wycena usługi jest w pełni bezpłatna.",
    }
];

// TODO: to są NIEPRAWDZIWE nazwy przykładowe, dlatego podstrona jest wyłączona w `widocznosc`.
// Włączyć dopiero z realnymi klientami, za ich zgodą – fałszywe referencje to ryzyko prawne i wizerunkowe.
export const zaufaliNam = [
    { id: "z1", nazwa: "Wspólnota Mieszkaniowa 'Słoneczna'" },
    { id: "z2", nazwa: "Firma Budowlana Kowalbud" },
    { id: "z3", nazwa: "Urząd Gminy w XYZ" },
    { id: "z4", nazwa: "Osiedle Zielone Tarasy" },
    { id: "z5", nazwa: "Zarząd Dróg i Zieleni" }
];

// Film z YouTube. Dopóki "youtube" jest puste, sekcji nie ma na stronie.
// YouTube ładuje się dopiero po kliknięciu „Odtwórz", dlatego podgląd to własne zdjęcie z public/zdjecia/.
export const film = {
    youtube: "",        // TODO: wkleić link do filmu z drona, np. "https://www.youtube.com/watch?v=abc123def45"
    podglad: "",        // opcjonalnie zdjęcie podglądu, np. "/zdjecia/film.jpg" (puste = ciemne tło z przyciskiem)
    naglowek: "Mycie elewacji bloku z lotu drona",
    opis: "Zobacz, jak wygląda nasza praca na dużym budynku.",
    przycisk: "Odtwórz film",
    informacja: "Po kliknięciu film wczyta się z YouTube."
};

// Opinie klientów. Sekcja pojawi się na stronie dopiero, gdy dodasz tu pierwszą opinię.
// Dodawaj tylko PRAWDZIWE opinie, najlepiej za zgodą klienta. "ocena" to liczba gwiazdek od 1 do 5. Wzór:
// { id: "o1", imie: "Anna K.", miejscowosc: "Uniejów", tresc: "Kostka jak nowa, polecam!", ocena: 5 },
export const opinie = [];

// Teksty sekcji opinii. "link" (np. do opinii w Google) jest opcjonalny – zostaw "" jeśli go nie ma.
export const opinieSekcja = {
    naglowek: "Co mówią nasi klienci",
    opis: "Opinie osób, dla których pracowaliśmy.",
    link: "",          // TODO: link do opinii w Google lub na Facebooku, jeśli firma je zbiera
    linkTekst: "Zobacz więcej opinii"
};

// Stawki startowe: klucz = id usługi, wartość = zł NETTO za m² (panele: za sztukę).
// Obowiązują, dopóki nikt nie zmieni ceny w panelu (/admin). Potem na karcie usługi i w kalkulatorze
// liczy się cena z panelu. VAT strona dolicza sama (`vatProcent` niżej).
export const stawki = {
    kostka: 8,
    elewacja: 12,
    panele: 12
};

// Teksty kalkulatora ceny (sekcja z suwakami). Ceny zmienia się w panelu (/admin).
export const kalkulator = {
    naglowek: "Oblicz szacunkowy koszt usługi",
    opis: "Przesuń suwaki, aby poznać orientacyjną cenę czyszczenia Twojej posesji.",
    vatProcent: 23,                          // stawka VAT doliczana do cen netto ze `stawki`
    podpisSumy: "Szacunkowy koszt brutto:",
    podpisNetto: "netto + VAT",              // pod sumą, np. „ok. 800 zł netto + VAT 23%"
    podpisStawki: "netto",                   // przy stawce nad suwakiem
    przyciskFormularz: "Przekaż do wyceny",
    pokazWhatsApp: true,                     // false = przycisk znika
    przyciskWhatsApp: "Wyślij na WhatsApp",
    dopisekWhatsApp: "Możesz wysłać nam zdjęcie miejsca do wyceny.", // pokazuje się razem z przyciskiem WhatsApp
    wiadomoscWhatsApp: "Dzień dobry, interesuje mnie wycena:",
    // Gdy ktoś wpisze więcej niż "max" suwaka, pod suwakiem pojawi się np. „Powyżej 500 m² – wycena indywidualna"
    ponadMax: "wycena indywidualna",
    // Ten opis trafia do pola „Metraż lub liczba paneli" w formularzu po kliknięciu „Przekaż do wyceny"
    podpisWFormularzu: "szacunek brutto z kalkulatora",
    // Suwaki: "id" musi być takie samo jak nazwa w `stawki` (np. kostka). Bez stawki suwak się nie pokaże.
    // jednostka = w czym liczymy, opisPola = opis pola dla czytników ekranu,
    // max = największa wartość, krok = o ile przeskakuje suwak, start = wartość na początku.
    suwaki: [
        { id: "kostka", nazwa: "Kostka brukowa", jednostka: "m²", opisPola: "metraż w m²", max: 500, krok: 10, start: 100 },
        { id: "elewacja", nazwa: "Czyszczenie elewacji", jednostka: "m²", opisPola: "metraż w m²", max: 500, krok: 10, start: 0 },
        { id: "panele", nazwa: "Panele fotowoltaiczne", jednostka: "szt.", opisPola: "liczba paneli", max: 200, krok: 1, start: 0 }
    ]
};

// Teksty formularza „Zamów bezpłatną wycenę".
export const formularz = {
    naglowek: "Zamów bezpłatną wycenę",
    opis: "Zostaw numer, a oddzwonimy i przygotujemy bezpłatną wycenę.",
    poleImie: "Imię (opcjonalnie)",
    przykladImie: "np. Jan Kowalski",
    poleTelefon: "Numer telefonu *",
    przykladTelefon: "np. 609 000 000",
    poleMiejscowosc: "Miejscowość",          // strona sama dopisze zasięg, np. „(do 70 km)"
    przykladMiejscowosc: "np. Uniejów, Turek, Koło",
    poleMetraz: "Metraż lub liczba paneli",
    przykladMetraz: "np. 150 m² kostki lub 20 paneli",
    poleOpis: "Dodatkowe uwagi (opcjonalnie)",
    przykladOpis: "Głębokie zabrudzenia olejowe, stary mech, dostęp do kranu na zewnątrz...",
    przycisk: "Wyślij zapytanie o bezpłatną wycenę",
    przyciskWysylanie: "Wysyłanie zgłoszenia...",
    sukcesNaglowek: "Dziękujemy za kontakt!",
    sukcesOpis: "Otrzymaliśmy Twoje zapytanie. Oddzwonimy, gdy tylko będzie to możliwe.",
    sukcesPilne: "Pilne? Zadzwoń:",
    kolejne: "Wyślij kolejne zapytanie",
    klauzulaRodo: "Administratorem Twoich danych jest Eco-Power. Podane dane wykorzystamy tylko do odpowiedzi na zapytanie i kontaktu w tej sprawie. Szczegóły i Twoje prawa:",
    linkPolityka: "polityka prywatności",
    bladBrakDanych: "Podaj numer telefonu, żebyśmy mogli oddzwonić.",
    bladTelefon: "Numer telefonu wygląda na niepełny albo błędny. Sprawdź go, proszę.",
    bladZaDlugie: "Wpisany tekst jest za długi. Skróć go, proszę.",
    bladZaDuzo: "Wysłano już kilka zgłoszeń z tego łącza. Zadzwoń do nas, chętnie pomożemy:",
    bladZaSzybko: "Sprawdź dane i kliknij przycisk wysyłania jeszcze raz.",
    // Pod tym komunikatem (i pod „Wysłano już kilka zgłoszeń") strona sama pokazuje przycisk z numerem telefonu
    bladWysylki: "Nie udało się wysłać zgłoszenia. Zadzwoń do nas, chętnie pomożemy:"
};

// Polityka prywatności (podstrona /polityka-prywatnosci).
// Dane administratora (nazwa, właściciel, adres, NIP, e-mail, telefon) strona bierze sama z `firma`.
// Każdy akapit to osobny tekst w cudzysłowie, oddzielony przecinkiem.
// UWAGA: to wzór, a nie porada prawna. Przy zmianie sposobu działania strony (np. analityka, nowy
// dostawca maili) trzeba zaktualizować treść.
export const politykaPrywatnosci = {
    tytul: "Polityka prywatności",
    aktualizacja: "22 grudnia 2026", // data ostatniej zmiany tej polityki
    wstep: "Poniżej wyjaśniamy, jakie dane osobowe zbieramy przez tę stronę, w jakim celu i jakie masz prawa. Stosujemy przepisy RODO (rozporządzenie UE 2016/679).",
    sekcje: [
        {
            id: "zakres",
            naglowek: "Jakie dane zbieramy",
            akapity: [
                "Przez formularz wyceny i pytania o produkty zbieramy numer telefonu oraz – jeśli je podasz – imię lub imię i nazwisko, miejscowość, orientacyjny metraż, nazwę produktu i treść wiadomości.",
                "Jeśli dzwonisz, piszesz e-mail lub wiadomość (np. przez WhatsApp), przetwarzamy dane, które sam nam przekażesz w tej rozmowie.",
                "Serwer, na którym działa strona, automatycznie zapisuje techniczne dane o wizytach (np. adres IP, rodzaj przeglądarki, czas wejścia) w celu zapewnienia bezpieczeństwa i działania strony. Przy wysłaniu formularza zapisujemy adres IP osobno, najdłużej na dwie doby, żeby chronić stronę przed spamem."
            ]
        },
        {
            id: "cel",
            naglowek: "W jakim celu i na jakiej podstawie",
            akapity: [
                "Przygotowanie wyceny i kontakt w sprawie zapytania – na Twoje żądanie, przed zawarciem umowy (art. 6 ust. 1 lit. b RODO).",
                "Realizacja zamówionej usługi i rozliczenia – wykonanie umowy oraz obowiązki prawne, np. podatkowe (art. 6 ust. 1 lit. b i c RODO).",
                "Bezpieczeństwo strony oraz ewentualne dochodzenie lub obrona roszczeń – nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).",
                "Podanie danych jest dobrowolne, ale bez numeru telefonu nie możemy odpowiedzieć na zapytanie z formularza."
            ]
        },
        {
            id: "odbiorcy",
            naglowek: "Komu przekazujemy dane",
            akapity: [
                "Nie sprzedajemy danych i nie przekazujemy ich innym firmom w celach marketingowych.",
                "Dane mogą trafić do dostawców usług, z których korzystamy przy prowadzeniu strony i kontaktu: Cloudflare, Inc. (hosting strony, baza, w której zapisujemy zapytania, i wysyłka wiadomości z formularza na naszą skrzynkę) oraz dostawca naszej poczty e-mail. Przetwarzają one dane wyłącznie na nasze zlecenie.",
                "Cloudflare ma siedzibę w USA, więc dane mogą być przekazywane poza Europejski Obszar Gospodarczy. Odbywa się to na podstawie mechanizmów przewidzianych w RODO, takich jak standardowe klauzule umowne zatwierdzone przez Komisję Europejską.", // TODO: sprawdzić w umowie powierzenia (DPA) Cloudflare
                "Jeśli piszesz do nas przez WhatsApp, Facebooka lub Instagram, dane przetwarza także operator tej usługi (Meta) na własnych zasadach.",
                "Jeśli odtworzysz film na stronie, dane techniczne otrzymuje Google (YouTube) – szczegóły w sekcji o plikach cookies."
            ]
        },
        {
            id: "okres",
            naglowek: "Jak długo przechowujemy dane",
            akapity: [
                "Dane z zapytania przechowujemy przez 2 miesiące. Jeśli zamówisz usługę – przez czas jej realizacji, a potem przez okres wymagany przepisami (np. podatkowymi) lub do przedawnienia ewentualnych roszczeń."
            ]
        },
        {
            id: "prawa",
            naglowek: "Twoje prawa",
            akapity: [
                "Masz prawo do: dostępu do swoich danych, ich sprostowania, usunięcia, ograniczenia przetwarzania, przeniesienia danych oraz wniesienia sprzeciwu wobec przetwarzania opartego na prawnie uzasadnionym interesie.",
                "Aby skorzystać z tych praw, napisz lub zadzwoń do nas – dane kontaktowe są powyżej.",
                "Masz też prawo złożyć skargę do Prezesa Urzędu Ochrony Danych Osobowych (ul. Stawki 2, 00-193 Warszawa, uodo.gov.pl)."
            ]
        },
        {
            id: "cookies",
            naglowek: "Pliki cookies i analityka",
            akapity: [
                "Strona nie używa plików cookies do śledzenia i nie wyświetla reklam. Jedyny własny plik cookie służy do logowania właściciela do panelu i nie jest zapisywany u odwiedzających.",
                "Liczymy, ile razy dziennie użyto przycisków na stronie (telefon, e-mail, WhatsApp, kalkulator, formularz). Zapisujemy samą sumę z danego dnia, bez adresu IP i innych informacji o osobie, która kliknęła.",
                "Linki do Facebooka, Instagrama i WhatsAppa prowadzą do zewnętrznych serwisów, które mają własne polityki prywatności.",
                "Film na stronie pochodzi z YouTube i jest osadzony w trybie o podwyższonej prywatności (youtube-nocookie.com). Wczytuje się dopiero po kliknięciu przycisku odtwarzania; wcześniej strona nie łączy się z YouTube. Po kliknięciu Google (operator YouTube) otrzymuje dane techniczne, np. adres IP, może zapisać informacje na Twoim urządzeniu i przetwarza te dane na własnych zasadach."
            ],
            // Strona pokazuje jeden z tych zestawów, zależnie od `analityka.wlaczona`
            akapityBezAnalityki: [
                "Strona nie korzysta z zewnętrznych narzędzi analitycznych."
            ],
            akapityZAnalityka: [
                "Do zbiorczych statystyk odwiedzin (np. liczby wejść, oglądanych podstron, stron, z których trafiają odwiedzający, i czasu ładowania) używamy Cloudflare Web Analytics. Korzystamy z nich, żeby sprawdzać, jak działa strona – to nasz prawnie uzasadniony interes (art. 6 ust. 1 lit. f RODO).",
                "Według dostawcy to narzędzie nie zapisuje w Twojej przeglądarce plików cookies ani innych danych i nie tworzy „odcisku” urządzenia. Adres IP dociera do Cloudflare jak przy każdym połączeniu, ale na potrzeby tych statystyk jest odrzucany w najbliższym centrum danych i nie jest zapisywany."
            ]
        }
    ]
};
