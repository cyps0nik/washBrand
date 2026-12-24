-- Kategorie produktów. Nazwy wymyśla właściciel w panelu, w kodzie nie ma żadnej listy.
CREATE TABLE kategorie (
    id TEXT PRIMARY KEY,
    nazwa TEXT NOT NULL
);

-- id kategorii; puste = produkt bez kategorii (w sklepie trafia do „Pozostałe”)
ALTER TABLE produkty ADD COLUMN kategoria TEXT NOT NULL DEFAULT '';
