// Logowanie do panelu: jedno wspólne hasło (sekret HASLO_PANELU) i podpisane ciasteczko.
// Zmiana hasła automatycznie wylogowuje wszystkich, bo hasło jest też kluczem podpisu.

const NAZWA = 'panel';
const DNI = 60;
const MIN_DLUGOSC = 12;

const koder = new TextEncoder();
const naHex = (bufor) => [...new Uint8Array(bufor)].map((b) => b.toString(16).padStart(2, '0')).join('');
const zHex = (hex) => new Uint8Array((hex.match(/../g) || []).map((b) => parseInt(b, 16)));

const kluczPodpisu = (env) =>
    crypto.subtle.importKey('raw', koder.encode(env.HASLO_PANELU), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign', 'verify']);

const trescPodpisu = (wygasa) => koder.encode(`sesja-panelu.${wygasa}`);

export const hasloUstawione = (env) => typeof env.HASLO_PANELU === 'string' && env.HASLO_PANELU.length >= MIN_DLUGOSC;

export async function hasloPoprawne(env, haslo) {
    if (typeof haslo !== 'string' || haslo.length > 200) return false;
    // Porównujemy skróty w stałym czasie, żeby czas odpowiedzi nic nie zdradzał
    const [a, b] = await Promise.all([haslo, env.HASLO_PANELU].map((t) => crypto.subtle.digest('SHA-256', koder.encode(t))));
    return crypto.subtle.timingSafeEqual(a, b);
}

export async function ciasteczkoSesji(env) {
    const wygasa = Date.now() + DNI * 86_400_000;
    const podpis = naHex(await crypto.subtle.sign('HMAC', await kluczPodpisu(env), trescPodpisu(wygasa)));
    return `${NAZWA}=${wygasa}.${podpis}; Path=/api; Max-Age=${DNI * 86_400}; HttpOnly; Secure; SameSite=Strict`;
}

export const usunCiasteczko = () => `${NAZWA}=; Path=/api; Max-Age=0; HttpOnly; Secure; SameSite=Strict`;

export async function czyZalogowany(request, env) {
    if (!hasloUstawione(env)) return false;
    const [, wygasa, podpis] = (request.headers.get('Cookie') || '').match(/(?:^|;\s*)panel=(\d{1,15})\.([0-9a-f]{64})(?:;|$)/) || [];
    if (!wygasa || Number(wygasa) < Date.now()) return false;
    return crypto.subtle.verify('HMAC', await kluczPodpisu(env), zHex(podpis), trescPodpisu(wygasa));
}
