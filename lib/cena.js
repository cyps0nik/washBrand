import { kalkulator, uslugiPrzyciski } from '../data/content.js';

// Ceny w bazie są w groszach. Te funkcje działają i w przeglądarce, i w Workerze.

// „89”, „89,50”, „1 299 zł” → grosze. Zwraca null, gdy tekst nie jest poprawną ceną.
export function naGrosze(tekst) {
    const czysty = String(tekst ?? '').replace(/zł/i, '').replace(/\s/g, '').replace(',', '.');
    if (!/^\d{1,6}(\.\d{1,2})?$/.test(czysty)) return null;
    const grosze = Math.round(Number(czysty) * 100);
    return grosze > 0 ? grosze : null;
}

// 129900 → „1 299”, 8950 → „89,50”
export function kwota(grosze) {
    const zlote = String(Math.floor(grosze / 100)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0');
    const reszta = grosze % 100;
    return reszta ? `${zlote},${String(reszta).padStart(2, '0')}` : zlote;
}

// Dolicza VAT do kwoty netto w groszach
export const brutto = (grosze) => Math.round((grosze * (100 + kalkulator.vatProcent)) / 100);

// Cena na karcie usługi, np. „od 9,84 zł/m² brutto (8 zł netto)”. Stawka netto w złotych.
export function cenaUslugi(id, stawka) {
    const netto = Math.round(stawka * 100);
    const { jednostka } = kalkulator.suwaki.find((suwak) => suwak.id === id);
    return uslugiPrzyciski.cenaWzor
        .replace('{brutto}', kwota(brutto(netto)))
        .replace('{netto}', kwota(netto))
        .replace('{jednostka}', jednostka);
}
