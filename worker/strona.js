// Strony, na których widać dane z panelu: ceny, produkty i galerię. Plik HTML pochodzi z `out`,
// a Worker dokleja do niego aktualne dane, żeby były od razu, bez dodatkowego pobierania.

import { cenaUslugi } from '../lib/cena.js';
import { daneStrony } from './baza.js';

// Bez „304 Not Modified”: treść zależy też od bazy, a nie tylko od pliku
function plik(request, env, adres = request.url) {
    const naglowki = new Headers(request.headers);
    naglowki.delete('If-None-Match');
    naglowki.delete('If-Modified-Since');
    return env.ASSETS.fetch(new Request(adres, { method: request.method, headers: naglowki }));
}

const bezPamieci = (odpowiedz) => {
    const naglowki = new Headers(odpowiedz.headers);
    naglowki.delete('ETag');
    naglowki.set('Cache-Control', 'no-cache');
    return naglowki;
};

export async function stronaHtml(request, env, pathname) {
    const odpowiedz = await plik(request, env);
    if (odpowiedz.status !== 200 || !odpowiedz.headers.get('Content-Type')?.includes('text/html')) return odpowiedz;

    const dane = await daneStrony(env);
    // Bez widocznych produktów podstrony nie ma: prawdziwe 404, a nie pusta strona w Google
    if (pathname === '/produkty' && dane.produkty.length === 0) {
        await odpowiedz.body?.cancel();
        return plik(request, env, new URL('/nie-ma-produktow', request.url));
    }

    const tekst = JSON.stringify(dane).replace(/</g, '\\u003c');
    return new HTMLRewriter()
        .on('head', {
            element(head) {
                head.append(`<script type="application/json" id="dane-strony">${tekst}</script>`, { html: true });
            },
        })
        .on('[data-cena]', {
            element(pole) {
                const id = pole.getAttribute('data-cena');
                if (dane.stawki[id]) pole.setInnerContent(cenaUslugi(id, dane.stawki[id]));
            },
        })
        .transform(new Response(odpowiedz.body, { status: 200, headers: bezPamieci(odpowiedz) }));
}

// Podstrona z produktami trafia do mapy strony dopiero, gdy jest na niej co pokazać
export async function mapaStrony(request, env) {
    const odpowiedz = await plik(request, env);
    if (odpowiedz.status !== 200) return odpowiedz;
    const { ile } = await env.DB.prepare('SELECT COUNT(*) AS ile FROM produkty WHERE ukryty = 0').first();
    let xml = await odpowiedz.text();
    const adres = xml.match(/<loc>(https?:\/\/[^/<]+)/)?.[1];
    if (ile > 0 && adres) {
        xml = xml.replace('</urlset>', `<url>\n<loc>${adres}/produkty</loc>\n<changefreq>weekly</changefreq>\n<priority>0.8</priority>\n</url>\n</urlset>`);
    }
    return new Response(xml, { headers: bezPamieci(odpowiedz) });
}

// Zdjęcia dodane w panelu: /media/<id>.jpg
export async function zdjecie(request, env, pathname) {
    const id = pathname.match(/^\/media\/([0-9a-f-]{36})\.jpg$/)?.[1];
    const obraz = id && ['GET', 'HEAD'].includes(request.method) ? await env.ZDJECIA.get(id, 'stream') : null;
    if (!obraz) return new Response('Nie znaleziono', { status: 404 });
    return new Response(obraz, {
        headers: {
            'Content-Type': 'image/jpeg',
            // Każde zdjęcie ma własny, niezmienny adres, więc może leżeć w pamięci przeglądarki
            'Cache-Control': 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
        },
    });
}
