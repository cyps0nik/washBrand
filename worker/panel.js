// API panelu (/admin): logowanie, produkty, kategorie, galeria, ceny i zapytania.

import { produktySekcja, stawki as stawkiStartowe } from '../data/content.js';
import { adresIp, naProdukt, pobierzKategorie, polaczStawki, taSamaNazwa, zaDuzoProb } from './baza.js';
import { statystyki } from './licznik.js';
import { dodajUrzadzenie, kluczPubliczny, poprawnyAdres, usunUrzadzenie, wyslijProbne } from './powiadomienia.js';
import { ciasteczkoSesji, czyZalogowany, hasloPoprawne, hasloUstawione, usunCiasteczko } from './sesja.js';

const MAKS_ZDJECIE = 3 * 1024 * 1024;
const MAKS_JSON = 64 * 1024;
const ID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

// Błąd, którego treść można pokazać w panelu
class Blad extends Error {
    constructor(status, tresc) {
        super(tresc);
        this.status = status;
    }
}

const json = (dane, status = 200, naglowki = {}) =>
    Response.json(dane, { status, headers: { 'Cache-Control': 'no-store', ...naglowki } });

export async function obsluzPanel(request, env, ctx, pathname) {
    try {
        return await trasy(request, env, ctx, pathname);
    } catch (err) {
        if (err instanceof Blad) return json({ blad: err.message }, err.status);
        console.error('Panel:', err);
        // Nowa wersja kodu bez nowych tabel (nowy plik w migrations/)
        if (/no such table/i.test(err.message)) return json({ blad: 'Baza wymaga aktualizacji: „npm run baza” (na komputerze: ponownie „npm run preview”).' }, 503);
        return json({ blad: 'Coś poszło nie tak. Spróbuj ponownie za chwilę.' }, 500);
    }
}

async function trasy(request, env, ctx, pathname) {
    // Własny nagłówek blokuje zmiany wysłane z obcej strony (przeglądarka go tam nie przepuści)
    if (request.method !== 'GET' && request.headers.get('X-Panel') !== '1') throw new Blad(403, 'Niedozwolone żądanie.');

    if (pathname === '/api/panel/logowanie' && request.method === 'POST') return logowanie(request, env);
    if (pathname === '/api/panel/wylogowanie' && request.method === 'POST') {
        return json({ ok: true }, 200, { 'Set-Cookie': usunCiasteczko() });
    }
    if (!(await czyZalogowany(request, env))) throw new Blad(401, 'Zaloguj się ponownie.');

    const [, , , zasob, id, reszta] = pathname.split('/');
    if (reszta !== undefined || (id !== undefined && !ID.test(id))) throw new Blad(404, 'Nie ma takiego adresu.');

    switch (`${request.method} ${zasob}${id ? '/:id' : ''}`) {
        case 'GET stan':
            // Każde otwarcie panelu przedłuża logowanie
            return json(await stan(env), 200, { 'Set-Cookie': await ciasteczkoSesji(env) });

        case 'POST zdjecia':
            return json({ id: await zapiszZdjecie(request, env, crypto.randomUUID()) });
        case 'PUT zdjecia/:id': // miniatura do listy produktów
            await zapiszZdjecie(request, env, `${id}-m`);
            return json({ ok: true });

        case 'POST produkty': {
            const dane = await cialo(request);
            const p = sprawdzProdukt(dane);
            const nowyId = crypto.randomUUID();
            await env.DB.batch([
                env.DB.prepare(
                    'INSERT INTO produkty (id, nazwa, opis, cena, zdjecia, dostepny, ukryty, utworzono) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
                ).bind(nowyId, p.nazwa, p.opis, p.cena, JSON.stringify(p.zdjecia), p.dostepny, p.ukryty, Date.now()),
                ...(await zapisKategorii(env, nowyId, dane)),
            ]);
            break;
        }
        case 'PUT produkty/:id': {
            const dane = await cialo(request);
            const p = sprawdzProdukt(dane);
            const stary = await znajdz(env, 'produkty', id);
            await env.DB.batch([
                env.DB.prepare(
                    'UPDATE produkty SET nazwa = ?, opis = ?, cena = ?, zdjecia = ?, dostepny = ?, ukryty = ? WHERE id = ?'
                ).bind(p.nazwa, p.opis, p.cena, JSON.stringify(p.zdjecia), p.dostepny, p.ukryty, id),
                ...(await zapisKategorii(env, id, dane)),
            ]);
            usunZdjecia(env, ctx, JSON.parse(stary.zdjecia).filter((z) => !p.zdjecia.includes(z)));
            break;
        }
        case 'DELETE produkty/:id': {
            const stary = await znajdz(env, 'produkty', id);
            await env.DB.prepare('DELETE FROM produkty WHERE id = ?').bind(id).run();
            usunZdjecia(env, ctx, JSON.parse(stary.zdjecia));
            break;
        }

        case 'POST kategorie':
        case 'PUT kategorie/:id': {
            const dane = await cialo(request);
            const nazwa = nazwaKategorii(dane.nazwa);
            if (!nazwa) throw new Blad(400, 'Podaj nazwę kategorii.');
            if (id) await znajdz(env, 'kategorie', id);
            const zajeta = (await pobierzKategorie(env))?.find((k) => k.id !== id && taSamaNazwa(k.nazwa, nazwa));
            if (zajeta) throw new Blad(409, `Masz już kategorię „${zajeta.nazwa}”.`);

            const kategoria = id ?? crypto.randomUUID();
            const produkty = JSON.stringify(Array.isArray(dane.produkty) ? dane.produkty.filter(toId) : []);
            await env.DB.batch([
                env.DB.prepare('INSERT INTO kategorie (id, nazwa) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET nazwa = excluded.nazwa').bind(kategoria, nazwa),
                // Zaznaczone produkty trafiają do kategorii, odznaczone z niej wypadają
                env.DB.prepare("UPDATE produkty SET kategoria = '' WHERE kategoria = ?1 AND id NOT IN (SELECT value FROM json_each(?2))").bind(kategoria, produkty),
                env.DB.prepare('UPDATE produkty SET kategoria = ?1 WHERE id IN (SELECT value FROM json_each(?2))').bind(kategoria, produkty),
            ]);
            break;
        }
        case 'DELETE kategorie/:id': // produkty zostają, tylko bez kategorii
            await env.DB.batch([
                env.DB.prepare("UPDATE produkty SET kategoria = '' WHERE kategoria = ?").bind(id),
                env.DB.prepare('DELETE FROM kategorie WHERE id = ?').bind(id),
            ]);
            break;

        case 'POST galeria': {
            const g = sprawdzRealizacje(await cialo(request));
            await env.DB.prepare('INSERT INTO galeria (id, tytul, przed, po, utworzono) VALUES (?, ?, ?, ?, ?)')
                .bind(crypto.randomUUID(), g.tytul, g.przed, g.po, Date.now()).run();
            break;
        }
        case 'PUT galeria/:id': {
            const g = sprawdzRealizacje(await cialo(request));
            const stara = await znajdz(env, 'galeria', id);
            await env.DB.prepare('UPDATE galeria SET tytul = ?, przed = ?, po = ? WHERE id = ?').bind(g.tytul, g.przed, g.po, id).run();
            usunZdjecia(env, ctx, [stara.przed, stara.po].filter((z) => z !== g.przed && z !== g.po));
            break;
        }
        case 'DELETE galeria/:id': {
            const stara = await znajdz(env, 'galeria', id);
            await env.DB.prepare('DELETE FROM galeria WHERE id = ?').bind(id).run();
            usunZdjecia(env, ctx, [stara.przed, stara.po]);
            break;
        }

        case 'PUT ceny': {
            const dane = await cialo(request);
            const zmiany = Object.keys(stawkiStartowe).filter((usluga) => usluga in dane);
            if (zmiany.length === 0) throw new Blad(400, 'Brak cen do zapisania.');
            await env.DB.batch(
                zmiany.map((usluga) =>
                    env.DB.prepare('INSERT INTO ceny (usluga, stawka) VALUES (?, ?) ON CONFLICT (usluga) DO UPDATE SET stawka = excluded.stawka')
                        .bind(usluga, sprawdzCene(dane[usluga]))
                )
            );
            break;
        }

        case 'GET powiadomienia':
            return json({ klucz: await kluczPubliczny(env) });
        case 'POST powiadomienia':
            await dodajUrzadzenie(env, sprawdzAdres(await cialo(request)));
            return json({ ok: true });
        case 'DELETE powiadomienia':
            await usunUrzadzenie(env, sprawdzAdres(await cialo(request)));
            return json({ ok: true });
        case 'POST proba-powiadomienia':
            if (!(await wyslijProbne(env, sprawdzAdres(await cialo(request))))) {
                throw new Blad(502, 'Nie udało się wysłać powiadomienia. Wyłącz je i włącz ponownie.');
            }
            return json({ ok: true });

        case 'PUT zapytania/:id': {
            const { zalatwione } = await cialo(request);
            await env.DB.prepare('UPDATE zapytania SET zalatwione = ? WHERE id = ?').bind(zalatwione ? 1 : 0, id).run();
            break;
        }
        case 'DELETE zapytania/:id':
            await env.DB.prepare('DELETE FROM zapytania WHERE id = ?').bind(id).run();
            break;

        default:
            throw new Blad(404, 'Nie ma takiego adresu.');
    }
    return json(await stan(env)); // po każdej zmianie panel dostaje aktualny stan
}

async function logowanie(request, env) {
    if (!hasloUstawione(env)) {
        throw new Blad(503, 'Panel nie ma jeszcze hasła. Ustaw sekret HASLO_PANELU (co najmniej 12 znaków).');
    }
    const klucz = `logowanie:${adresIp(request)}`;
    if (await zaDuzoProb(env, klucz, 8, 15 * 60_000)) {
        throw new Blad(429, 'Za dużo prób logowania. Odczekaj 15 minut i spróbuj ponownie.');
    }
    const { haslo } = await cialo(request);
    if (!(await hasloPoprawne(env, haslo))) throw new Blad(401, 'Nieprawidłowe hasło.');

    await env.DB.prepare('DELETE FROM proby WHERE klucz = ?').bind(klucz).run();
    return json({ ok: true }, 200, { 'Set-Cookie': await ciasteczkoSesji(env) });
}

async function stan(env) {
    const [[produkty, galeria, ceny, zapytania], kategorie, liczby] = await Promise.all([env.DB.batch([
        env.DB.prepare('SELECT * FROM produkty ORDER BY utworzono DESC'),
        env.DB.prepare('SELECT * FROM galeria ORDER BY utworzono DESC'),
        env.DB.prepare('SELECT usluga, stawka FROM ceny'),
        env.DB.prepare('SELECT * FROM zapytania ORDER BY zalatwione, utworzono DESC LIMIT 200'),
    ]), pobierzKategorie(env), statystyki(env)]);
    return {
        produkty: produkty.results.map(naProdukt),
        kategorie,
        galeria: galeria.results,
        stawki: polaczStawki(ceny.results),
        zapytania: zapytania.results.map((z) => ({ ...z, zalatwione: Boolean(z.zalatwione) })),
        statystyki: liczby,
    };
}

// Zapytania do bazy, które przypisują produkt do kategorii: wybranej z listy albo wpisanej jako nowa
async function zapisKategorii(env, produkt, dane) {
    const nowa = nazwaKategorii(dane.nowaKategoria);
    if (!nowa && dane.kategoria === undefined) return []; // baza bez kategorii: panel nic nie wysyła
    const przypisz = env.DB.prepare("UPDATE produkty SET kategoria = COALESCE((SELECT id FROM kategorie WHERE id = ?), '') WHERE id = ?");
    if (!nowa) return [przypisz.bind(toId(dane.kategoria) ? dane.kategoria : '', produkt)];

    const istnieje = (await pobierzKategorie(env))?.find((k) => taSamaNazwa(k.nazwa, nowa));
    if (istnieje) return [przypisz.bind(istnieje.id, produkt)];
    const id = crypto.randomUUID();
    return [env.DB.prepare('INSERT INTO kategorie (id, nazwa) VALUES (?, ?)').bind(id, nowa), przypisz.bind(id, produkt)];
}

async function znajdz(env, tabela, id) {
    // `tabela` pochodzi wyłącznie z kodu powyżej, nigdy z żądania
    const wiersz = await env.DB.prepare(`SELECT * FROM ${tabela} WHERE id = ?`).bind(id).first();
    if (!wiersz) throw new Blad(404, 'Tego wpisu już nie ma. Odśwież panel.');
    return wiersz;
}

async function zapiszZdjecie(request, env, id) {
    if (Number(request.headers.get('Content-Length')) > MAKS_ZDJECIE) throw new Blad(413, 'Zdjęcie jest za duże.');
    const dane = await request.arrayBuffer();
    if (dane.byteLength > MAKS_ZDJECIE) throw new Blad(413, 'Zdjęcie jest za duże.');
    // Panel zawsze wysyła JPEG; sprawdzamy początek pliku, a nie deklarację przeglądarki
    const [a, b, c] = new Uint8Array(dane.slice(0, 3));
    if (a !== 0xff || b !== 0xd8 || c !== 0xff) throw new Blad(415, 'To nie jest zdjęcie JPG.');
    await env.ZDJECIA.put(id, dane);
    return id;
}

function usunZdjecia(env, ctx, lista) {
    ctx.waitUntil(Promise.all(lista.flatMap((id) => [id, `${id}-m`]).map((klucz) => env.ZDJECIA.delete(klucz))));
}

// ------------------------------------------------ sprawdzanie danych

const tekst = (wartosc, maks) => (typeof wartosc === 'string' ? wartosc.trim().slice(0, maks) : '');
const toId = (wartosc) => typeof wartosc === 'string' && ID.test(wartosc);

// „Wszystkie” i „Pozostałe” sklep pokazuje sam, więc druga taka nazwa tylko myliłaby klienta
function nazwaKategorii(wartosc) {
    const nazwa = tekst(wartosc, 40).replace(/\s+/g, ' ');
    if ([produktySekcja.wszystkie, produktySekcja.pozostale].some((zajeta) => taSamaNazwa(zajeta, nazwa))) {
        throw new Blad(400, `Nazwę „${nazwa}” sklep dodaje sam. Wybierz inną.`);
    }
    return nazwa;
}

async function cialo(request) {
    const surowe = await request.text();
    if (surowe.length > MAKS_JSON) throw new Blad(413, 'Za dużo danych.');
    let dane = null;
    try {
        dane = JSON.parse(surowe);
    } catch {
        // komunikat poniżej
    }
    if (!dane || typeof dane !== 'object' || Array.isArray(dane)) throw new Blad(400, 'Nieprawidłowe dane.');
    return dane;
}

function sprawdzCene(grosze) {
    if (!Number.isInteger(grosze) || grosze < 1 || grosze > 99_999_999) throw new Blad(400, 'Podaj poprawną cenę, np. 89 albo 89,50.');
    return grosze;
}

function sprawdzAdres({ adres }) {
    if (!poprawnyAdres(adres)) throw new Blad(400, 'Ta przeglądarka nie obsługuje powiadomień. Spróbuj w Chrome.');
    return adres;
}

function sprawdzProdukt(dane) {
    const nazwa = tekst(dane.nazwa, 120);
    if (!nazwa) throw new Blad(400, 'Podaj nazwę produktu.');
    const zdjecia = Array.isArray(dane.zdjecia) ? [...new Set(dane.zdjecia)] : [];
    if (zdjecia.length < 1 || zdjecia.length > 5 || !zdjecia.every(toId)) throw new Blad(400, 'Dodaj od 1 do 5 zdjęć.');
    return {
        nazwa,
        opis: tekst(dane.opis, 2000),
        cena: sprawdzCene(dane.cena),
        zdjecia,
        dostepny: dane.dostepny === false ? 0 : 1,
        ukryty: dane.ukryty === true ? 1 : 0,
    };
}

function sprawdzRealizacje(dane) {
    const tytul = tekst(dane.tytul, 120);
    if (!tytul) throw new Blad(400, 'Podaj krótki tytuł, np. „Podjazd w Turku”.');
    if (!toId(dane.przed) || !toId(dane.po)) throw new Blad(400, 'Dodaj oba zdjęcia: przed i po.');
    return { tytul, przed: dane.przed, po: dane.po };
}
