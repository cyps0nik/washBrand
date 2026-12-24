// Działa w tle w telefonie właściciela i pokazuje powiadomienie o nowym zapytaniu.
// Powiadomienie nie zawiera danych klienta: te widać dopiero w panelu, po zalogowaniu.

const PANEL = '/admin';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (zdarzenie) => zdarzenie.waitUntil(self.clients.claim()));

const otwartePanele = async () => {
    const okna = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    return okna.filter((okno) => new URL(okno.url).pathname.startsWith(PANEL));
};

self.addEventListener('push', (zdarzenie) => {
    zdarzenie.waitUntil((async () => {
        await self.registration.showNotification('Nowe zapytanie ze strony', {
            body: 'Dotknij, żeby otworzyć panel i oddzwonić.',
            icon: '/android-chrome-192x192.png',
            badge: '/powiadomienie.png',
            lang: 'pl',
            tag: 'zapytanie', // kilka zapytań to jedno powiadomienie na ekranie…
            renotify: true, // …ale telefon odzywa się przy każdym
        });
        // Otwarty panel sam pokaże nowe zapytanie
        (await otwartePanele()).forEach((okno) => okno.postMessage('nowe-zapytanie'));
    })());
});

self.addEventListener('notificationclick', (zdarzenie) => {
    zdarzenie.notification.close();
    zdarzenie.waitUntil((async () => {
        const [okno] = await otwartePanele();
        if (!okno) return self.clients.openWindow(`${PANEL}#zapytania`);
        okno.postMessage('pokaz-zapytania');
        return okno.focus();
    })());
});
