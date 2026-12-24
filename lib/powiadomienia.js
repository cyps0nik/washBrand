// Włączanie powiadomień o zapytaniach na tym telefonie (tylko panel). Wysyła je worker/powiadomienia.js,
// a pokazuje public/panel-sw.js, także gdy panel jest zamknięty.

import { api } from './apiPanelu';

const PLIK = '/panel-sw.js';
const ZASIEG = '/admin';

const naBajty = (tekst) => Uint8Array.from(atob(tekst.replace(/-/g, '+').replace(/_/g, '/')), (znak) => znak.charCodeAt(0));

function tenSamKlucz(zgoda, klucz) {
    if (!zgoda.options?.applicationServerKey) return true;
    const uzyty = new Uint8Array(zgoda.options.applicationServerKey);
    const aktualny = naBajty(klucz);
    return uzyty.length === aktualny.length && uzyty.every((bajt, i) => bajt === aktualny[i]);
}

async function zapisz(rejestracja) {
    const { klucz } = await api('GET', 'powiadomienia');
    let zgoda = await rejestracja.pushManager.getSubscription();
    if (zgoda && !tenSamKlucz(zgoda, klucz)) {
        await zgoda.unsubscribe();
        zgoda = null;
    }
    if (!zgoda) {
        try {
            zgoda = await rejestracja.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: naBajty(klucz) });
        } catch {
            throw new Error('Ta przeglądarka nie włączyła powiadomień. Spróbuj w Chrome.');
        }
    }
    await api('POST', 'powiadomienia', { adres: zgoda.endpoint });
}

const obecnaZgoda = async () => (await navigator.serviceWorker.getRegistration(ZASIEG))?.pushManager.getSubscription();

// Zwraca: 'brak' (przeglądarka nie potrafi), 'zablokowane', 'wylaczone' albo 'wlaczone'
export async function sprawdzPowiadomienia() {
    if (!('serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window)) return 'brak';
    if (Notification.permission === 'denied') return 'zablokowane';
    const rejestracja = await navigator.serviceWorker.getRegistration(ZASIEG);
    if (Notification.permission !== 'granted' || !(await rejestracja?.pushManager.getSubscription())) return 'wylaczone';
    // Przy okazji odświeżamy wpis w bazie: przeglądarka co jakiś czas sama zmienia adres telefonu
    await zapisz(rejestracja).catch((err) => console.warn('Powiadomienia:', err.message));
    return 'wlaczone';
}

export async function wlaczPowiadomienia() {
    const odpowiedz = await Notification.requestPermission();
    if (odpowiedz !== 'granted') return odpowiedz === 'denied' ? 'zablokowane' : 'wylaczone';
    await navigator.serviceWorker.register(PLIK, { scope: ZASIEG });
    await zapisz(await navigator.serviceWorker.ready);
    return 'wlaczone';
}

export async function wylaczPowiadomienia() {
    const zgoda = await obecnaZgoda();
    if (zgoda) {
        await api('DELETE', 'powiadomienia', { adres: zgoda.endpoint });
        await zgoda.unsubscribe();
    }
    return 'wylaczone';
}

export async function wyslijProbne() {
    const zgoda = await obecnaZgoda();
    if (!zgoda) throw new Error('Powiadomienia są wyłączone. Włącz je jeszcze raz.');
    await api('POST', 'proba-powiadomienia', { adres: zgoda.endpoint });
}
