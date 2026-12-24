// Strony, na których widać dane z panelu: ceny, produkty i galerię. Plik HTML pochodzi z `out`,
// a Worker dokleja do niego aktualne dane, żeby były od razu, bez dodatkowego pobierania.

import { cenaUslugi } from '../lib/cena.js';
import { daneStrony, skrocDane } from './baza.js';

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

// Opis produktów dla Google: nazwa, cena i dostępność
function daneProduktow({ produkty, kategorie }, adres) {
    const nazwyKategorii = Object.fromEntries(kategorie.map((k) => [k.id, k.nazwa]));
    return {
        '@context': 'https://schema.org',
        '@type': 'ItemList',
        itemListElement: produkty.map((p, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            item: {
                '@type': 'Product',
                name: p.nazwa,
                ...(nazwyKategorii[p.kategoria] && { category: nazwyKategorii[p.kategoria] }),
                ...(p.opis && { description: p.opis.slice(0, 300) }),
                image: p.zdjecia.map((id) => `${adres}/media/${id}.jpg`),
                offers: {
                    '@type': 'Offer',
                    price: (p.cena / 100).toFixed(2),
                    priceCurrency: 'PLN',
                    availability: `https://schema.org/${p.dostepny ? 'InStock' : 'OutOfStock'}`,
                    url: `${adres}/produkty#produkt-${p.id}`,
                },
            },
        })),
    };
}

// `<` w opisie nie może zamknąć znacznika <script>
const doSkryptu = (dane) => JSON.stringify(dane).replace(/</g, '\\u003c');

function naglowekProduktow(dane, { origin, searchParams }) {
    // Pierwsze zdjęcia zaczynają się pobierać, zanim wczyta się reszta strony. W wybranej kategorii pierwsze są inne.
    const zdjecia = dane.produkty.slice(0, searchParams.has('kategoria') ? 0 : 2).map((p) => `<link rel="preload" as="image" href="/media/${p.zdjecia[0]}-m.jpg" fetchpriority="high">`);
    return `${zdjecia.join('')}<script type="application/ld+json">${doSkryptu(daneProduktow(dane, origin))}</script>`;
}

export async function stronaHtml(request, env, pathname) {
    const odpowiedz = await plik(request, env);
    if (odpowiedz.status !== 200 || !odpowiedz.headers.get('Content-Type')?.includes('text/html')) return odpowiedz;

    const dane = await daneStrony(env);
    // Bez widocznych produktów podstrony nie ma: prawdziwe 404, a nie pusta strona w Google
    if (pathname === '/produkty' && dane.produkty.length === 0) {
        await odpowiedz.body?.cancel();
        return plik(request, env, new URL('/nie-ma-produktow', request.url));
    }

    const sklep = pathname === '/produkty';
    return new HTMLRewriter()
        .on('head', {
            element(head) {
                head.append(`<script type="application/json" id="dane-strony">${doSkryptu(sklep ? dane : skrocDane(dane))}</script>`, { html: true });
                if (sklep) head.append(naglowekProduktow(dane, new URL(request.url)), { html: true });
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

// Zdjęcia dodane w panelu: /media/<id>.jpg oraz miniatury /media/<id>-m.jpg
export async function zdjecie(request, env, pathname) {
    const [, id, mala = ''] = pathname.match(/^\/media\/([0-9a-f-]{36})(-m)?\.jpg$/) || [];
    const dozwolone = id && ['GET', 'HEAD'].includes(request.method);
    let obraz = dozwolone ? await env.ZDJECIA.get(id + mala, 'stream') : null;
    const zastepcze = !obraz && dozwolone && mala; // zdjęcie bez miniatury: podajemy duże
    if (zastepcze) obraz = await env.ZDJECIA.get(id, 'stream');
    if (!obraz) return new Response('Nie znaleziono', { status: 404 });
    return new Response(obraz, {
        headers: {
            'Content-Type': 'image/jpeg',
            // Każde zdjęcie ma własny, niezmienny adres, więc może leżeć w pamięci przeglądarki
            'Cache-Control': zastepcze ? 'public, max-age=300' : 'public, max-age=31536000, immutable',
            'X-Content-Type-Options': 'nosniff',
        },
    });
}
