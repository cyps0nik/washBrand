-- Ceny trzymamy w groszach (liczby całkowite), daty jako liczbę milisekund.

CREATE TABLE produkty (
    id TEXT PRIMARY KEY,
    nazwa TEXT NOT NULL,
    opis TEXT NOT NULL DEFAULT '',
    cena INTEGER NOT NULL,
    zdjecia TEXT NOT NULL DEFAULT '[]', -- lista id zdjęć (JSON), pierwsze jest główne
    dostepny INTEGER NOT NULL DEFAULT 1,
    ukryty INTEGER NOT NULL DEFAULT 0,
    utworzono INTEGER NOT NULL
);

CREATE TABLE galeria (
    id TEXT PRIMARY KEY,
    tytul TEXT NOT NULL,
    przed TEXT NOT NULL,
    po TEXT NOT NULL,
    utworzono INTEGER NOT NULL
);

-- Stawki za m² zmienione w panelu. Brak wiersza = stawka domyślna z data/content.js
CREATE TABLE ceny (
    usluga TEXT PRIMARY KEY,
    stawka INTEGER NOT NULL
);

CREATE TABLE zapytania (
    id TEXT PRIMARY KEY,
    produkt TEXT NOT NULL DEFAULT '', -- nazwa produktu; puste = formularz wyceny
    imie TEXT NOT NULL DEFAULT '',
    telefon TEXT NOT NULL,
    miejscowosc TEXT NOT NULL DEFAULT '',
    metraz TEXT NOT NULL DEFAULT '',
    opis TEXT NOT NULL DEFAULT '',
    zalatwione INTEGER NOT NULL DEFAULT 0,
    utworzono INTEGER NOT NULL
);

CREATE INDEX zapytania_utworzono ON zapytania (utworzono);

-- Ochrona przed zgadywaniem hasła i zalewaniem formularza. Wpisy starsze niż doba są kasowane.
CREATE TABLE proby (
    klucz TEXT NOT NULL,
    czas INTEGER NOT NULL
);

CREATE INDEX proby_klucz ON proby (klucz, czas);
