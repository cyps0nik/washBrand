// Nagłówki bezpieczeństwa dla odpowiedzi Workera. Plikom z `out` (np. /admin) dodaje je Cloudflare
// z public/_headers, dlatego każdą zmianę wpisz w OBU miejscach.

// Skąd strona może wczytywać rzeczy. 'unsafe-inline' jest potrzebne, bo Next.js wstawia skrypty prosto w HTML.
// blob: to podgląd zdjęć w panelu, youtube-nocookie.com to film, a cloudflareinsights.com to statystyki.
const CSP = [
    "default-src 'self'",
    "script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "connect-src 'self' https://cloudflareinsights.com",
    'frame-src https://www.youtube-nocookie.com',
    "object-src 'none'",
    "base-uri 'none'",
    "form-action 'self'",
    "frame-ancestors 'none'",
].join('; ');

const NAGLOWKI = {
    'Content-Security-Policy': CSP,
    // Tylko HTTPS. Na początek doba; kiedy wydłużyć, mówi docs/START.md
    'Strict-Transport-Security': 'max-age=86400',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'DENY',
};

export function zNaglowkami(odpowiedz, adres) {
    const nowa = new Response(odpowiedz.body, odpowiedz); // nagłówków oryginału nie zawsze da się zmienić
    for (const [nazwa, wartosc] of Object.entries(NAGLOWKI)) nowa.headers.set(nazwa, wartosc);
    // Adres próbny z Cloudflare nie może trafić do Google, bo konkurowałby z prawdziwą domeną
    if (new URL(adres).hostname.endsWith('.workers.dev')) nowa.headers.set('X-Robots-Tag', 'noindex');
    return nowa;
}
