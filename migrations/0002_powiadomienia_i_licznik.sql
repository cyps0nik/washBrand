-- Urządzenia, na które wysyłamy powiadomienie o nowym zapytaniu (adres nadaje przeglądarka telefonu)
CREATE TABLE powiadomienia (
    adres TEXT PRIMARY KEY,
    utworzono INTEGER NOT NULL
);

-- Klucz do podpisywania powiadomień. Worker tworzy go sam przy pierwszym użyciu.
CREATE TABLE ustawienia (
    nazwa TEXT PRIMARY KEY,
    wartosc TEXT NOT NULL
);

-- Kliknięcia na stronie: tylko dzienna suma, bez żadnych danych o odwiedzających
CREATE TABLE klikniecia (
    dzien TEXT NOT NULL, -- np. 2026-12-22
    co TEXT NOT NULL,
    ile INTEGER NOT NULL,
    PRIMARY KEY (dzien, co)
);
