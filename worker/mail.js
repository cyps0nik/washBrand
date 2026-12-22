import { firma } from '../data/content.js';

// Mail wychodzi przez wiązanie EMAIL (Cloudflare Email Routing, patrz wrangler.jsonc). Odbiorca musi być
// zweryfikowanym adresem docelowym na koncie Cloudflare, a domena nadawcy mieć włączony Email Routing.

// Adres nadawcy musi być w domenie z włączonym Email Routing. Nie musi istnieć jako skrzynka.
const NADAWCA = { name: 'Eco-Power – formularz', email: 'formularz@ecopoweruniejow.pl' };

// Zamienia znaki specjalne HTML, żeby tekst od klienta nie wstawił do maila linków ani kodu
const escapeHtml = (tekst) =>
    String(tekst).replace(/[&<>"']/g, (znak) => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    })[znak]);

// Zwraca true, gdy Cloudflare przyjął mail. Do logów nie trafiają dane klienta, tylko kod błędu.
export async function wyslijMail(env, { produkt, imie, telefon, miejscowosc, metraz, opis }) {
    if (!env.EMAIL) {
        console.error('Formularz: brak wiązania EMAIL');
        return false;
    }
    const naglowek = produkt ? 'Pytanie o produkt' : 'Nowe zapytanie o wycenę';
    const pola = produkt
        ? [['Produkt', produkt], ['Klient', imie || 'Nie podano'], ['Telefon', telefon], ['Wiadomość', opis || 'Brak']]
        : [
            ['Klient', imie || 'Nie podano'],
            ['Telefon', telefon],
            ['Miejscowość', miejscowosc || 'Nie podano'],
            ['Metraż lub liczba paneli', metraz || 'Brak'],
            ['Opis', opis || 'Brak uwag'],
        ];
    try {
        await env.EMAIL.send({
            from: NADAWCA,
            to: firma.email,
            subject: produkt ? `Pytanie o produkt: ${produkt}` : `Nowy lead: ${imie || telefon} (${miejscowosc || 'Brak miasta'})`,
            text: [naglowek, ...pola.map(([nazwa, wartosc]) => `${nazwa}: ${wartosc}`)].join('\n'),
            html: `<h2>${naglowek}</h2>` + pola.map(([nazwa, wartosc]) => {
                const tresc = nazwa === 'Telefon'
                    ? `<a href="tel:${escapeHtml(wartosc.replace(/\s/g, ''))}">${escapeHtml(wartosc)}</a>`
                    : escapeHtml(wartosc).replace(/\n/g, '<br>');
                return `<p><strong>${nazwa}:</strong> ${tresc}</p>`;
            }).join(''),
        });
        return true;
    } catch (err) {
        // Sam kod błędu: treść wyjątku mogłaby zawierać adresy
        console.error(`Formularz: wysyłka nieudana (${err.code || 'bez kodu'}). Sprawdź Email Routing i zweryfikowany adres odbiorcy.`);
        return false;
    }
}
