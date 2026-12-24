// Powiadomienia na telefon o nowym zapytaniu (Web Push). Wysyłamy sam sygnał, bez treści:
// napis dodaje public/panel-sw.js, więc przez serwery Google nie przechodzą żadne dane klienta.

import { firma } from '../data/content.js';

const MAKS_URZADZEN = 10;
const WAZNE_MS = 12 * 60 * 60_000; // ważność podpisu; standard pozwala na najwyżej 24 godziny

const naBase64Url = (bajty) => btoa(String.fromCharCode(...bajty)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const zBase64Url = (tekst) => Uint8Array.from(atob(tekst.replace(/-/g, '+').replace(/_/g, '/')), (znak) => znak.charCodeAt(0));
const koder = new TextEncoder();
const ALGORYTM = { name: 'ECDSA', namedCurve: 'P-256' };

// Adresy usług powiadomień przeglądarek. Bez tej listy Worker dałoby się skierować pod dowolny adres.
const USLUGI = /^(fcm\.googleapis\.com|[a-z0-9-]+\.google\.com|[a-z0-9.-]+\.push\.services\.mozilla\.com|[a-z0-9.-]+\.notify\.windows\.com|[a-z0-9-]+\.push\.apple\.com)$/;

export function poprawnyAdres(adres) {
    if (typeof adres !== 'string' || adres.length > 1000 || !URL.canParse(adres)) return false;
    const { protocol, hostname, port, username } = new URL(adres);
    return protocol === 'https:' && !port && !username && USLUGI.test(hostname);
}

// Para kluczy powstaje raz i zostaje w bazie. Zmiana klucza oznaczałaby ponowne włączanie na każdym telefonie.
async function klucze(env) {
    const odczytaj = () => env.DB.prepare("SELECT wartosc FROM ustawienia WHERE nazwa = 'klucz-powiadomien'").first('wartosc');
    let zapisany = await odczytaj();
    if (!zapisany) {
        const para = await crypto.subtle.generateKey(ALGORYTM, true, ['sign', 'verify']);
        const jwk = await crypto.subtle.exportKey('jwk', para.privateKey);
        // Gdyby dwa żądania trafiły tu naraz, wygrywa pierwszy zapis i oba czytają ten sam klucz
        await env.DB.prepare("INSERT OR IGNORE INTO ustawienia (nazwa, wartosc) VALUES ('klucz-powiadomien', ?)")
            .bind(JSON.stringify({ kty: jwk.kty, crv: jwk.crv, x: jwk.x, y: jwk.y, d: jwk.d })).run();
        zapisany = await odczytaj();
    }
    const jwk = JSON.parse(zapisany);
    return {
        publiczny: naBase64Url([4, ...zBase64Url(jwk.x), ...zBase64Url(jwk.y)]),
        prywatny: await crypto.subtle.importKey('jwk', jwk, ALGORYTM, false, ['sign']),
    };
}

export const kluczPubliczny = async (env) => (await klucze(env)).publiczny;

// Podpis VAPID (RFC 8292): mówi usłudze powiadomień, kto wysyła
async function podpis({ prywatny, publiczny }, adres) {
    const czesc = (dane) => naBase64Url(koder.encode(JSON.stringify(dane)));
    const tresc = `${czesc({ typ: 'JWT', alg: 'ES256' })}.${czesc({
        aud: new URL(adres).origin,
        exp: Math.floor((Date.now() + WAZNE_MS) / 1000),
        sub: firma.adresStrony || `mailto:${firma.email}`,
    })}`;
    const bajty = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, prywatny, koder.encode(tresc));
    return `vapid t=${tresc}.${naBase64Url(new Uint8Array(bajty))}, k=${publiczny}`;
}

async function wyslij(env, para, adres) {
    try {
        const odpowiedz = await fetch(adres, {
            method: 'POST',
            // Doba na dostarczenie, gdy telefon jest poza zasięgiem; „high” budzi uśpiony ekran
            headers: { TTL: '86400', Urgency: 'high', 'Content-Length': '0', Authorization: await podpis(para, adres) },
        });
        await odpowiedz.body?.cancel();
        // Telefon odinstalował przeglądarkę albo cofnął zgodę: adres jest już martwy
        if (odpowiedz.status === 404 || odpowiedz.status === 410) await usunUrzadzenie(env, adres);
        if (!odpowiedz.ok) console.error('Powiadomienia: odmowa', new URL(adres).hostname, odpowiedz.status);
        return odpowiedz.ok;
    } catch (err) {
        console.error('Powiadomienia:', err.message);
        return false;
    }
}

export async function wyslijProbne(env, adres) {
    return wyslij(env, await klucze(env), adres);
}

// Wywoływane po zapisaniu zgłoszenia. Mail i panel działają niezależnie, więc błąd trafia tylko do logów.
export async function powiadomTelefony(env) {
    try {
        const { results } = await env.DB.prepare('SELECT adres FROM powiadomienia').all();
        if (results.length === 0) return;
        const para = await klucze(env);
        await Promise.all(results.map(({ adres }) => wyslij(env, para, adres)));
    } catch (err) {
        console.error('Powiadomienia:', err.message);
    }
}

export const dodajUrzadzenie = (env, adres) => env.DB.batch([
    env.DB.prepare('INSERT INTO powiadomienia (adres, utworzono) VALUES (?, ?) ON CONFLICT (adres) DO UPDATE SET utworzono = excluded.utworzono').bind(adres, Date.now()),
    // Zostaje kilka ostatnio używanych urządzeń, starsze wypadają same
    env.DB.prepare('DELETE FROM powiadomienia WHERE adres NOT IN (SELECT adres FROM powiadomienia ORDER BY utworzono DESC LIMIT ?)').bind(MAKS_URZADZEN),
]);

export const usunUrzadzenie = (env, adres) => env.DB.prepare('DELETE FROM powiadomienia WHERE adres = ?').bind(adres).run();
