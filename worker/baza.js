// Wspólne funkcje bazy: dane strony, limity prób i codzienne sprzątanie.

import { stawki as stawkiStartowe } from '../data/content.js';
import { ILE_NA_GLOWNEJ } from '../lib/produktyNaGlownej.js';

const DOBA = 24 * 60 * 60_000;

// Zgodnie z polityką prywatności zapytania trzymamy 2 miesiące
const ZAPYTANIA_MS = 60 * DOBA;

export const naProdukt = ({ ukryty, ...wiersz }) => ({
    ...wiersz,
    zdjecia: JSON.parse(wiersz.zdjecia),
    dostepny: Boolean(wiersz.dostepny),
    kategoria: wiersz.kategoria ?? '', // stara baza nie ma tej kolumny
    ...(ukryty !== undefined && { ukryty: Boolean(ukryty) }),
});

// Stawki netto w złotych: startowe z content.js, nadpisane tym, co zmieniono w panelu
export const polaczStawki = (wiersze) => ({
    ...stawkiStartowe,
    ...Object.fromEntries(wiersze.filter((w) => w.usluga in stawkiStartowe).map((w) => [w.usluga, w.stawka / 100])),
});

// Nazwy kategorii porównujemy i układamy po polsku, bez różnicy między wielkimi i małymi literami
const poPolsku = new Intl.Collator('pl', { sensitivity: 'base', numeric: true });
export const taSamaNazwa = (a, b) => poPolsku.compare(a, b) === 0;

// Lista [{ id, nazwa }] albo null, gdy baza nie ma jeszcze tej tabeli: wtedy sklep i panel działają bez kategorii
export async function pobierzKategorie(env) {
    try {
        const { results } = await env.DB.prepare('SELECT id, nazwa FROM kategorie').all();
        return results.sort((a, b) => poPolsku.compare(a.nazwa, b.nazwa));
    } catch (err) {
        console.error('Kategorie:', err.message);
        return null;
    }
}

// To, co widzi klient
export async function daneStrony(env) {
    const [[produkty, galeria, ceny], kategorie] = await Promise.all([env.DB.batch([
        env.DB.prepare('SELECT * FROM produkty WHERE ukryty = 0 ORDER BY dostepny DESC, utworzono DESC'),
        env.DB.prepare('SELECT id, tytul, przed, po FROM galeria ORDER BY utworzono DESC'),
        env.DB.prepare('SELECT usluga, stawka FROM ceny'),
    ]), pobierzKategorie(env)]);
    return {
        produkty: produkty.results.map(({ ukryty, utworzono, ...produkt }) => naProdukt(produkt)),
        kategorie: kategorie ?? [],
        galeria: galeria.results,
        stawki: polaczStawki(ceny.results),
    };
}

// Wersja dla stron poza sklepem: bez opisów i kategorii, z kilkoma produktami, żeby duży sklep nie spowalniał strony głównej
export const skrocDane = (dane) => ({
    galeria: dane.galeria,
    stawki: dane.stawki,
    skrot: true,
    ileProduktow: dane.produkty.length,
    produkty: dane.produkty.slice(0, ILE_NA_GLOWNEJ).map(({ id, nazwa, cena, dostepny, zdjecia }) => ({ id, nazwa, cena, dostepny, zdjecia: zdjecia.slice(0, 1) })),
});

export function adresIp(request) {
    const ip = request.headers.get('CF-Connecting-IP') || 'lokalnie';
    if (!ip.includes(':')) return ip;
    // Jedno łącze IPv6 ma miliardy adresów, dlatego liczymy całą sieć /64 (pierwsze 4 grupy).
    // „::” to skrót zer, więc najpierw trzeba je dopisać.
    const [poczatek, koniec] = ip.split('::').map((czesc) => (czesc ? czesc.split(':') : []));
    const zera = koniec ? Array(Math.max(0, 8 - poczatek.length - koniec.length)).fill('0') : [];
    return [...poczatek, ...zera, ...(koniec ?? [])].slice(0, 4).join(':');
}

// Zapisuje próbę i sprawdza, czy z tego łącza nie było ich za dużo (hasło, formularze).
// Liczenie i zapis to jedno zapytanie, więc równoległe próby nie ominą limitu. Próba ponad limit niczego
// nie zapisuje, a stare wpisy kasuje dopiero `posprzataj`: inaczej zalewanie strony zużyłoby dzienny limit bazy.
export async function zaDuzoProb(env, klucz, limit, okres) {
    const teraz = Date.now();
    const { meta } = await env.DB.prepare(
        'INSERT INTO proby (klucz, czas) SELECT ?1, ?2 WHERE (SELECT COUNT(*) FROM proby WHERE klucz = ?1 AND czas > ?3) < ?4'
    ).bind(klucz, teraz, teraz - okres, limit).run();
    return meta.changes === 0;
}

// Uruchamiane raz dziennie (triggers.crons w wrangler.jsonc)
export async function posprzataj(env) {
    const teraz = Date.now();
    await env.DB.batch([
        env.DB.prepare('DELETE FROM zapytania WHERE utworzono < ?').bind(teraz - ZAPYTANIA_MS),
        env.DB.prepare('DELETE FROM proby WHERE czas < ?').bind(teraz - DOBA),
    ]);
}
