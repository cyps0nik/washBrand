import { formularz } from '../data/content.js';
import { limityFormularza } from '../lib/limityFormularza.js';
import { adresIp, zaDuzoProb } from './baza.js';
import { policz } from './licznik.js';
import { wyslijMail } from './mail.js';
import { powiadomTelefony } from './powiadomienia.js';

// Formularz wyceny i „Zapytaj o produkt” (POST /api/wycena). Zgłoszenie trafia do panelu i na mail firmy.

const odpowiedz = (dane, status = 200) => Response.json(dane, { status });

// Formularza nie da się wypełnić szybciej (milisekundy od jego wczytania); tak robią boty
const MIN_CZAS_MS = 3000;

// Prawdziwe zgłoszenie mieści się w tym rozmiarze (bajty)
const MAKS_ROZMIAR = 16 * 1024;

// Najwyżej tyle zgłoszeń z jednego łącza w ciągu 10 minut
const MAKS_ZGLOSZEN = 5;
const OKRES_MS = 10 * 60_000;

// Boty mogą przysłać cokolwiek, więc liczą się tylko teksty
const tekst = (wartosc) => (typeof wartosc === 'string' ? wartosc.trim() : '');

// Pola jednowierszowe: bez znaków nowej linii (trafiają m.in. do tematu maila)
const wiersz = (wartosc) => tekst(wartosc).replace(/\s+/g, ' ');

async function zapisz(env, pola) {
    try {
        await env.DB.prepare(
            'INSERT INTO zapytania (id, produkt, imie, telefon, miejscowosc, metraz, opis, utworzono) VALUES (?, ?, ?, ?, ?, ?, ?, ?)'
        ).bind(crypto.randomUUID(), pola.produkt, pola.imie, pola.telefon, pola.miejscowosc, pola.metraz, pola.opis, Date.now()).run();
        return true;
    } catch (err) {
        console.error('Formularz: zapis do bazy nieudany', err.message);
        return false;
    }
}

export async function obsluzFormularz(request, env, ctx) {
    // Obca strona nie może wysyłać zgłoszeń przez przeglądarki swoich gości. Bardzo stare przeglądarki nie podają
    // tego nagłówka, więc jego brak nie blokuje klienta.
    if ((request.headers.get('Sec-Fetch-Site') ?? 'same-origin') !== 'same-origin') {
        return odpowiedz({ success: false, error: formularz.bladWysylki, zadzwon: true }, 403);
    }
    if (Number(request.headers.get('content-length')) > MAKS_ROZMIAR) {
        return odpowiedz({ success: false, error: formularz.bladZaDlugie }, 413);
    }

    let dane;
    try {
        dane = await request.json();
    } catch {
        dane = null;
    }
    if (!dane || typeof dane !== 'object') {
        return odpowiedz({ success: false, error: formularz.bladWysylki, zadzwon: true }, 400);
    }

    // Pułapka na boty: ukryte pole, którego człowiek nie widzi. Jeśli jest wypełnione,
    // udajemy sukces i nic nie wysyłamy.
    if (dane.strona_www) return odpowiedz({ success: true, error: null });

    const pola = {
        produkt: wiersz(dane.produkt),
        imie: wiersz(dane.imie),
        telefon: wiersz(dane.telefon),
        miejscowosc: wiersz(dane.miejscowosc),
        metraz: wiersz(dane.metraz),
        opis: tekst(dane.opis),
    };

    if (!pola.telefon) {
        return odpowiedz({ success: false, error: formularz.bladBrakDanych, pole: 'telefon' }, 400);
    }
    if (Object.entries(limityFormularza).some(([nazwa, limit]) => pola[nazwa].length > limit)) {
        return odpowiedz({ success: false, error: formularz.bladZaDlugie }, 400);
    }
    // Polski numer to 9 cyfr, z kierunkowym więcej (najwięcej 15 w numeracji międzynarodowej)
    const cyfry = pola.telefon.replace(/\D/g, '').length;
    if (!/^[+\d\s()./-]+$/.test(pola.telefon) || cyfry < 9 || cyfry > 15) {
        return odpowiedz({ success: false, error: formularz.bladTelefon, pole: 'telefon' }, 400);
    }

    // Człowieka też może to spotkać (np. autouzupełnianie), więc zamiast udawać sukces prosimy o ponowne wysłanie
    if (!(Number(dane.czas_ms) >= MIN_CZAS_MS)) {
        return odpowiedz({ success: false, error: formularz.bladZaSzybko }, 400);
    }

    // Awaria bazy nie może zatrzymać zgłoszenia, bo zostaje jeszcze mail
    const zaDuzo = await zaDuzoProb(env, `formularz:${adresIp(request)}`, MAKS_ZGLOSZEN, OKRES_MS).catch(() => false);
    if (zaDuzo) return odpowiedz({ success: false, error: formularz.bladZaDuzo, zadzwon: true }, 429);

    const zapisane = await zapisz(env, pola);
    const mail = wyslijMail(env, pola);
    if (zapisane) {
        // Zgłoszenie jest już w panelu, klient nie musi czekać na mail ani powiadomienie
        ctx.waitUntil(Promise.all([mail, powiadomTelefony(env)]));
    } else if (!(await mail)) {
        // Ani panel, ani mail: nie udajemy sukcesu, tylko prosimy o telefon
        return odpowiedz({ success: false, error: formularz.bladWysylki, zadzwon: true }, 502);
    }
    ctx.waitUntil(policz(env, 'formularz'));
    return odpowiedz({ success: true, error: null });
}
