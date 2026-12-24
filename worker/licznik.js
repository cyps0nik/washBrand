// Licznik kliknięć (telefon, WhatsApp, kalkulator…). W bazie jest tylko dzienna suma:
// bez adresu IP, ciasteczek i czegokolwiek o odwiedzającym.

import { LICZONE } from '../lib/liczone.js';

const DOBA = 24 * 60 * 60_000;
const TRZYMAMY_DNI = 400;

const formatDnia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Warsaw' }); // 2026-12-22
const dzien = (ileDniTemu = 0) => formatDnia.format(Date.now() - ileDniTemu * DOBA);

// Licznik nigdy nie może zepsuć niczego innego, dlatego błąd trafia tylko do logów
export async function policz(env, co) {
    try {
        await env.DB.prepare('INSERT INTO klikniecia (dzien, co, ile) VALUES (?, ?, 1) ON CONFLICT (dzien, co) DO UPDATE SET ile = ile + 1')
            .bind(dzien(), co).run();
    } catch (err) {
        console.error('Licznik:', err.message);
    }
}

// POST /api/licznik: przeglądarka wysyła samą nazwę, np. „telefon”
export async function obsluzLicznik(request, env, ctx) {
    if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
    if (request.headers.get('Sec-Fetch-Site') !== 'same-origin' || Number(request.headers.get('Content-Length')) > 20) {
        return new Response(null, { status: 403 });
    }
    const co = await request.text();
    // Formularze liczy Worker, gdy zgłoszenie naprawdę dotrze
    if (!Object.hasOwn(LICZONE, co) || co === 'formularz') return new Response(null, { status: 400 });
    ctx.waitUntil(policz(env, co));
    return new Response(null, { status: 204 });
}

// { telefon: { tydzien, miesiac, rok }, … } albo null, gdy baza nie ma jeszcze tej tabeli
export async function statystyki(env) {
    try {
        const { results } = await env.DB.prepare(
            `SELECT co, SUM(ile) AS rok,
                SUM(CASE WHEN dzien > ? THEN ile ELSE 0 END) AS miesiac,
                SUM(CASE WHEN dzien > ? THEN ile ELSE 0 END) AS tydzien
             FROM klikniecia WHERE dzien > ? GROUP BY co`
        ).bind(dzien(30), dzien(7), dzien(365)).all();
        return Object.fromEntries(results.map(({ co, ...sumy }) => [co, sumy]));
    } catch (err) {
        console.error('Licznik:', err.message);
        return null;
    }
}

export const sprzatnijLicznik = (env) => env.DB.prepare('DELETE FROM klikniecia WHERE dzien < ?').bind(dzien(TRZYMAMY_DNI)).run();
