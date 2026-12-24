// Worker Cloudflare: formularze, panel (/admin) i strony z danymi z panelu.
// Pozostałe pliki Cloudflare podaje sam z folderu `out` (patrz `run_worker_first` w wrangler.jsonc).

import { daneStrony, posprzataj, skrocDane } from './baza.js';
import { obsluzFormularz } from './formularz.js';
import { obsluzLicznik, sprzatnijLicznik } from './licznik.js';
import { zNaglowkami } from './naglowki.js';
import { obsluzPanel } from './panel.js';
import { mapaStrony, stronaHtml, zdjecie } from './strona.js';

// Podgląd na własnym komputerze nie ma https://
const LOKALNY = /^(localhost|[\d.]+|\[.*\])$/;

// Hasło i dane klientów nie mogą iść bez szyfrowania, nawet gdy ktoś wpisze adres z http://.
// Stronę przenosimy na https://, a danych wysłanych otwartym tekstem nie przyjmujemy.
function wymusHttps(request) {
    const adres = new URL(request.url);
    if (adres.protocol !== 'http:' || LOKALNY.test(adres.hostname)) return null;
    if (!['GET', 'HEAD'].includes(request.method)) return new Response('Wymagane https://', { status: 403 });
    adres.protocol = 'https:';
    return new Response(null, { status: 301, headers: { Location: adres.href } });
}

async function obsluz(request, env, ctx) {
    const { pathname, searchParams } = new URL(request.url);

    // Panel to zwykły plik; przez Workera idzie tylko po to, żeby zadziałało wymusHttps()
    if (pathname === '/admin') return env.ASSETS.fetch(request);
    if (pathname.startsWith('/api/panel/')) return obsluzPanel(request, env, ctx, pathname);
    if (pathname === '/api/wycena') {
        if (request.method !== 'POST') return new Response(null, { status: 405, headers: { Allow: 'POST' } });
        return obsluzFormularz(request, env, ctx);
    }
    if (pathname === '/api/licznik') return obsluzLicznik(request, env, ctx);

    try {
        if (pathname === '/api/strona') {
            const dane = await daneStrony(env);
            return Response.json(searchParams.has('skrot') ? skrocDane(dane) : dane, { headers: { 'Cache-Control': 'no-store' } });
        }
        if (pathname.startsWith('/media/')) return await zdjecie(request, env, pathname);
        if (pathname === '/sitemap.xml') return await mapaStrony(request, env);
        // Pozostałe adresy /api/* nie istnieją: zwracamy stronę 404
        if (!pathname.startsWith('/api/')) return await stronaHtml(request, env, pathname);
    } catch (err) {
        // Awaria bazy nie może wyłączyć strony: klient dostaje wersję z domyślną treścią
        console.error('Strona:', err.message);
        if (pathname === '/api/strona') return Response.json({ blad: true }, { status: 503 });
    }
    return env.ASSETS.fetch(request);
}

const worker = {
    async fetch(request, env, ctx) {
        return zNaglowkami(wymusHttps(request) ?? await obsluz(request, env, ctx), request.url);
    },

    async scheduled(_zdarzenie, env) {
        await posprzataj(env); // osobno i najpierw: kasowanie zapytań obiecuje polityka prywatności
        await sprzatnijLicznik(env);
    },
};

export default worker;
